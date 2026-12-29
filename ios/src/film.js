import {Bounds_Stop, Scan_Page} from '../out/engine.js';
import {Frames} from '../video/frames.js';
import {high} from '../video/tiny.js';
import {Bell, now} from './util.js';
import {Task} from './reader.js';

/** Сколько отложенных кадров держать. В ролике не длиннее SHORT помещаются все, по два на секунду. */
const SPARE = 230, SHORT = SPARE / 2 - 1, PATIENCE = 20_000, CLOSE = .12;
/** Очередь чтения: этого кадра уже ждут, этот попросят следующим. */
const NOW = -2, SOON = -1;

const mark = t => Math.floor(t * 30 + .01);
const middle = mark => (mark + .5) / 30;

/**
 * Скачанный ролик, который просматривается наперёд: то же, что Film в моде. Кадры декодируются подряд, каждый уменьшается для
 * монтажа, а те, на которых может понадобиться текст, откладываются сжатыми. Чтение начинается, только когда Scan попросит страницу.
 */
export class Film {
  /** Уже разобранные кадры. В длинном ролике соседние делят одну картинку. */
  #small;
  #every;
  #length;
  #pages = new Map();
  #spare = new Map();
  #bell = new Bell();
  #pass;
  #spot = null;
  #reached = 0;
  /** Декодер споткнулся в самом конце: с этого номера стоит последний удачный кадр, а настоящих нет. */
  #whole = Infinity;
  #closed = false;
  #since = now();
  passed = false;
  broken = '';
  /** Для журнала: сколько кадров доставали отдельно и сколько мс занял просмотр подряд. */
  spots = 0;
  took = 0;

  /** length: длина по данным сайта, если в файле её нет. room: сколько памяти можно занять. may, decodes: можно ли сейчас читать и декодировать. */
  static async open({data, length, room, reader, clip, may, decodes, software}) {
    const pass = await Frames.open(data, {software});
    return new Film(pass, data, length, room, reader, clip, may, decodes, software);
  }

  constructor(pass, data, length, room, reader, clip, may, decodes, software) {
    Object.assign(this, {data, reader, clip, may, decodes, software});
    this.#pass = pass;
    this.#length = pass.duration > 0 ? pass.duration : length;
    this.#small = new Array(Math.max(1, Math.ceil(this.#length * 30) + 2)).fill(null);
    this.#every = Math.max(1, Math.ceil(this.#small.length * (40 * high(pass.width, pass.height) * 4 + 16) / room));
    this.#run();
  }

  duration() {
    return this.#length;
  }

  // --- Просмотр подряд -------------------------------------------------

  /** Кадры, на которых могут попросить текст: середина каждой секунды, последний кадр, а в коротком ролике ещё и начало секунды. */
  #page(m) {
    const d = this.#length;
    return m % 30 === 15 || m === mark(d - CLOSE) || m === mark(Math.min(.5, d / 2)) || m % 30 === 0 && m > 0 && d <= SHORT;
  }

  async #run() {
    const small = this.#small, pass = this.#pass, shots = new Map();
    let image = null, next = 0, gap = 1 / 30, last = -1;
    try {
      while (await this.#hold() && await pass.next()) {
        const t = pass.at;
        if (last >= 0 && t > last) gap = Math.min(.1, gap * .7 + (t - last) * .3);
        last = t;
        if (image && middle(next) < t) next = this.#put(next, t, image, shots);
        // До середины нужной доли выйдет ещё один кадр: на экране тогда будет он.
        if (image && t + gap * .95 < middle(next)) continue;
        let need = !image, full = false;
        for (let m = next; m < small.length && middle(m) < t + gap * 1.2; m++) {
          full ||= this.#page(m);
          need ||= m % this.#every === 0;
        }
        if (!need && !full) continue;
        image = await pass.load(full);
        if (!full) continue;
        const shot = await pass.packed();
        for (let m = next; m < small.length && middle(m) < t + gap * 1.2; m++) if (this.#page(m)) shots.set(m, shot);
      }
      if (image) this.#put(next, this.#length + 1, image, shots);
    } catch (e) {
      if (!this.#closed) this.fault?.('просмотр ролика', e);
      // Споткнулся в самом конце: ради одной секунды качать другой файл незачем, пусть до конца стоит последний кадр.
      if (image && middle(next) > this.#length - 1.5) {
        this.#whole = next;
        this.#put(next, this.#length + 1, image, shots);
      } else this.broken = e.name;
    }
    this.passed = true;
    this.took = Math.round(now() - this.#since);
    this.name = pass.name;
    this.#pass = null;
    pass.close();
    this.#bell.ring();
  }

  /** Ждёт, пока ролику снова можно работать. false: ролик закрыт. */
  async #hold() {
    while (!this.#closed && !this.decodes()) await this.#bell.rest(30);
    return !this.#closed;
  }

  #put(next, until, image, shots) {
    for (; next < this.#small.length && middle(next) < until; next++) {
      this.#small[next] = image;
      const shot = shots.get(next);
      if (!shot) continue;
      shots.delete(next);
      this.#keep(next, shot);
    }
    this.#reached = next;
    this.#bell.ring();
    return next;
  }

  /** Откладывает сжатый кадр. Если их накопилось много, забывает самый далёкий: его можно достать снова. */
  #keep(m, shot) {
    this.#spare.set(m, shot);
    if (this.#spare.size <= SPARE) return;
    let far = m;
    for (const k of this.#spare.keys()) if (Math.abs(k - m) > Math.abs(far - m)) far = k;
    this.#spare.delete(far);
  }

  #ask(m, shot, order) {
    const task = new Task(shot, this.clip, order);
    this.#pages.set(m, task);
    this.reader.add(task);
    return task;
  }

  #take(m) {
    const shot = this.#spare.get(m);
    this.#spare.delete(m);
    return shot;
  }

  // --- Ответы для Scan -------------------------------------------------

  #turn() {
    if (this.#closed || !this.may()) throw new Bounds_Stop(false);
  }

  async reach(least) {
    let until = now() + PATIENCE, was = this.#reached;
    while (true) {
      this.#turn();
      if (this.passed || this.#reached >= least) return this.#reached;
      if (this.#reached > was) {
        was = this.#reached;
        until = now() + PATIENCE;
      } else if (now() > until) throw new Bounds_Stop(true);
      await this.#bell.rest(100);
    }
  }

  at(m) {
    return this.#small[Math.max(0, Math.min(this.#reached - 1, m))];
  }

  async read(m) {
    if (m < 0 || m >= this.#small.length || m >= this.#whole) return null;
    let task = this.#pages.get(m);
    if (task) this.reader.first(task, NOW);
    else {
      const shot = this.#take(m) ?? await this.#fetch(m);
      if (!shot) return null;
      task = this.#pages.get(m) ?? this.#ask(m, shot, NOW);
    }
    for (const until = now() + PATIENCE; !await task.wait(100); ) {
      this.#turn();
      if (now() > until) throw new Bounds_Stop(true);
    }
    this.#pages.delete(m);
    if (task.lines) return new Scan_Page(task.lines);
    // Кадр ещё понадобится: не прочитался или чтение закрыли на время.
    if (task.shot) this.#spare.set(m, task.shot);
    throw new Bounds_Stop(true);
  }

  soon(m) {
    if (this.#closed || this.#pages.has(m)) return;
    const shot = this.#take(m);
    if (shot) this.#ask(m, shot, SOON);
  }

  /** Достаёт один кадр вторым декодером: тот, что стоит на экране в середине доли m. */
  async #fetch(m) {
    this.#turn();
    try {
      this.#spot ??= await Frames.open(this.data, {software: this.software});
      const spot = this.#spot;
      this.spots++;
      // Кадр держится до следующего. Начинаем раньше, чтобы не пропустить тот, что уже на экране.
      spot.seek(middle(m) - .12);
      let out = null;
      while (await spot.next() && (!out || spot.at <= middle(m))) {
        this.#turn();
        await spot.load(true);
        out = spot.shot();
      }
      return out;
    } catch (e) {
      if (e instanceof Bounds_Stop) throw e;
      if (!this.#closed) this.fault?.('отдельный кадр', e);
      this.#spot?.close();
      this.#spot = null;
      throw new Bounds_Stop(true);
    }
  }

  close() {
    if (this.#closed) return;
    this.#closed = true;
    this.#pages.clear();
    this.#spare.clear();
    this.#bell.ring();
    this.reader.forget(this.clip);
    this.#spot?.close();
    this.#spot = null;
    // Прочитанное у последних роликов помним, а вместе с ним и этот объект. Сам файл больше не нужен.
    this.data = null;
    this.#small.fill(null);
  }
}
