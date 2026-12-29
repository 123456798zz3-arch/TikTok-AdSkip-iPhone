import {Clip, Clip_Source, Report, Scan, Speech, Verdict, Words} from '../out/engine.js';
import {$List} from '../out/jre.js';
import {Bell, Plain, breathe, now, why} from './util.js';
import {Film} from './film.js';
import {Unfit} from '../video/frames.js';

/** Сколько роликов помним и у скольких последних храним прочитанное. */
const REMEMBER = 200, WARM = 12;
/** Столько файлов качаем сразу: для экрана и для следующего. */
const LOADERS = 2;
/** Столько раз пробуем просмотреть ролик, если не получается, и через сколько мс. */
const TRIES = 3, PAUSE = 30_000;
/** Сколько мс держать открытым ролик, с которого ушли, и через сколько мс без работы отпускать сети. */
const STAY = 30_000, IDLE = 20_000;
/** Память на уменьшенные кадры одного ролика. */
const ROOM = 24 << 20;
/** Сколько мс подряд работать, не отдавая ход. */
const SLICE = 8;
/** За сколько секунд до непрочитанного места ролик на экране снова становится самым срочным. */
const MARGIN = 14;

/**
 * Очередь просмотра, та же, что Watch в моде. Сначала у каждого нужного ролика разбирается монтаж и читаются подозрительные места,
 * это быстро, и следующий ролик успевает подготовиться до показа. Обход остальных секунд идёт потом.
 * Всё работает в одном потоке по очереди, поэтому замков здесь нет, а вместо потоков бесконечные async-методы.
 */
export class Watch {
  #bell = new Bell();
  #clips = new Map();
  #wanted = [];
  #open = [];
  #warm = [];
  #told = [];
  #words = null;
  /** С какого ролика ушли и когда. */
  #past = null;
  #left = 0;
  #count = 0;
  #bytes = 0;
  #broken = 0;
  #started = false;
  /** Чей ход сейчас. stale: появилось что-то важнее, пора выбрать снова. */
  #turn = null;
  #stale = false;
  #asked = null;
  /** Страница закрыта другой вкладкой или телефон погашен. */
  hidden = false;
  /** Бережём заряд: у следующих роликов смотрим только монтаж и подозрительные места. */
  light = false;

  /** net: {file(source, patient, needed), text(urls)}. say, fault: журнал. told: ролик изменился. */
  constructor({reader, net, say, fault, told}) {
    Object.assign(this, {reader, net, say, fault, told});
  }

  clip(id) {
    return this.#clips.get(id);
  }

  /** Просмотренный или начатый ролик. Ссылки живут недолго: если просмотр не удался, берём свежие. */
  #known(id) {
    const c = this.#clips.get(id);
    if (!c) return null;
    this.#clips.delete(id);
    this.#clips.set(id, c);
    return c._over && c._failures > 0 && c._failures < TRIES && now() >= c._later ? null : c;
  }

  #add({id, length, files, paid, voice, link}) {
    const old = this.#clips.get(id), c = new Clip(id, ++this.#count, length, files.map(f => new Clip_Source(f.urls, f.size)), paid, $List.from(voice));
    c._link = link;
    c.position = 0;
    if (old) c.follow(old);
    this.#clips.delete(id);
    this.#clips.set(id, c);
    for (const [k, o] of this.#clips) {
      if (this.#clips.size <= REMEMBER) break;
      if (!this.#wanted.includes(o)) this.#clips.delete(k);
    }
    return c;
  }

  /** Кого просматривать, самый нужный первым. */
  want(list, light) {
    this.light = light;
    const next = list.map(x => this.#known(x.id) ?? this.#add(x)), was = this.#wanted;
    if (next.length === was.length && next.every((c, i) => c === was[i])) return;
    if (was.length && next[0] !== was[0]) {
      this.#past = was[0];
      this.#left = now();
    }
    this.#wanted = next;
    if (next.length && !next[0]._shown) next[0]._shown = Math.max(1, next[0].age());
    if (!this.#started) {
      this.#started = true;
      // Сети открываются не сразу, поэтому не ждём первого файла.
      this.reader.open().then(() => this.say(`сети открыты за ${Math.round(now() - this.#left0)} мс`), e => this.fault('сети не открылись', e));
      for (let i = 0; i < LOADERS; i++) this.#load();
      this.#listen();
      this.#scan();
    }
    this.#hurry();
    this.#bell.ring();
    for (const c of next) this.told(c);
  }
  #left0 = now();

  hide(on) {
    if (this.hidden === on) return;
    this.hidden = on;
    this.#bell.ring();
  }

  /** Начатый ролик больше не нужен, или ролик на экране ждёт разбора, а работаем над другим: пусть тот уступит. */
  #hurry() {
    const first = this.#wanted[0], turn = this.#turn, s = first?._scan;
    if (turn && !this.#wanted.includes(turn) || first && first !== turn && !first._over && first._data && !(s && s.rough())) this.#stale = true;
  }

  /**
   * Весь текст отчёта о ролике. Разбора ждём не дольше ms. clip: что о нём знает страница, на случай, если мы его не смотрели.
   * at: где он стоял. skips, undone: что пропущено и что человек вернул.
   */
  async report({clip, refused, at, what, skips, undone, facts, video, log, ms}) {
    let c = this.#clips.get(clip.id);
    if (c) await this.#explain(c, ms);
    else {
      c = new Clip(clip.id, 0, clip.length, [], clip.paid, $List.from(clip.voice));
      c._link = clip.link;
      c._refused = refused || 'очередь до него не дошла';
    }
    c._skips = $List.from(skips);
    c._undone = $List.from(undone);
    return Report.text(c, what, at, facts, video, log);
  }

  async #explain(c, ms) {
    if (c._scan) {
      this.#asked = c;
      this.#stale = true;
      this.#bell.ring();
      for (const until = now() + ms; this.#asked === c && now() < until; ) await this.#bell.rest(until - now());
      if (this.#asked === c) this.#asked = null;
    }
  }

  #explained() {
    if (!this.#asked) return;
    this.#describe(this.#asked);
    this.#asked = null;
    this.#bell.ring();
  }

  /** Отчёт нужен редко. Ошибка в нём не должна мешать просмотру. */
  #describe(c) {
    try {
      if (c._scan) c._report = Report.details(c._scan);
    } catch (e) {
      this.fault('разбор для отчёта', e);
    }
  }

  // --- Загрузка --------------------------------------------------------

  /** Самый срочный ролик без файла, который ещё никто не качает. */
  #lacking() {
    let seen = 0;
    if (!this.hidden) for (const c of this.#wanted) {
      if (!c.lacks(now())) continue;
      if (seen++ >= LOADERS) break;
      if (c._loading) continue;
      c._loading = true;
      return c;
    }
    return null;
  }

  /** Файл всё ещё среди самых срочных. */
  #urgent(c) {
    let before = 0;
    if (this.hidden) return false;
    for (const o of this.#wanted) {
      if (o === c) return before < LOADERS;
      if (o.lacks(now())) before++;
    }
    return false;
  }

  async #load() {
    while (true) {
      const c = this.#lacking();
      if (!c) {
        await this.#bell.rest(400);
        continue;
      }
      try {
        await this.#fetch(c);
      } catch (e) {
        this.fault('загрузка', e);
        this.#give(c, 'файл не поместился в память');
      }
      c._loading = false;
    }
  }

  async #fetch(c) {
    if (c._source >= c._sources.length) {
      // Виновата сеть, а не файл: такая неудача не считается, иначе после долгого обрыва ролик не взяли бы никогда.
      if (c._lost > 6) c._failures = Math.max(0, c._failures - 1);
      this.#give(c, 'нет рабочей версии файла');
      return;
    }
    let data;
    try {
      data = await this.net.file(c._sources[c._source], c._lost > 0, () => this.#urgent(c));
    } catch (e) {
      this.say(`ролик ${c._number}: файл не скачан, ${why(e)}`);
      c._source++;
      // Сеть пропала: файл ни при чём, пробуем позже и всё реже.
      const lost = !(e instanceof Plain);
      if (lost && c._source >= c._sources.length && c._lost++ < 6) c._source = 0;
      c._later = now() + (lost ? Math.min(8000, 500 << c._lost) : 300);
      return;
    }
    if (!data) return;
    this.#bytes += data.length;
    this.say(`ролик ${c._number}: ${Math.round(c._length)} с, файл ${data.length >> 10} КБ за ${c.age()} мс, всего ${this.#bytes >> 20} МБ`);
    c._lost = 0;
    if (this.#wanted.includes(c)) c._data = data;
    this.#hurry();
    this.#bell.ring();
  }

  // --- Субтитры --------------------------------------------------------

  /** Речь помогает решить, но ждать её никто не должен. */
  async #listen() {
    while (true) {
      const c = this.hidden ? null : this.#wanted.find(c => !c._asked && !c._over && !c._voice.isEmpty());
      if (!c) {
        await this.#bell.rest(400);
        continue;
      }
      c._asked = true;
      try {
        const cues = Speech.parse(await this.net.text([...c._voice]));
        if (!cues.isEmpty()) c._speech = new Speech(cues, Verdict.ready()._voice);
        this.say(`ролик ${c._number}: фраз ${cues.size()} через ${c.age()} мс`);
      } catch (e) {
        this.say(`субтитры не скачаны, ${why(e)}`);
      }
    }
  }

  // --- Просмотр --------------------------------------------------------

  #ready(c) {
    return !c._over && c._data && now() >= c._later;
  }

  /** Кому сейчас работать. */
  #pick() {
    if (this.hidden) return null;
    const all = this.#wanted;
    for (const [i, c] of all.entries()) if (this.#ready(c) && (!c._scan || !c._scan.rough() || i === 0 && c._scan.pressing(c.position, MARGIN))) return c;
    for (const [i, c] of all.entries()) if (this.#ready(c) && (i === 0 || !this.light)) return c;
    return null;
  }

  /** Работаем над этим роликом, а более нужный ждёт. */
  #pressed(c) {
    for (const [i, o] of this.#wanted.entries()) {
      if (o === c) return false;
      if (this.#ready(o) && (!o._scan || !o._scan.rough() || i === 0 && o._scan.pressing(o.position, MARGIN / 2))) return true;
    }
    return false;
  }

  /** Декодирует всегда один ролик: самый нужный из тех, у кого разобраны не все кадры. Чтение другого ролика этому не мешает. */
  #decodes(c) {
    if (this.hidden) return false;
    for (const o of this.#wanted) {
      if (o === c) return true;
      const f = o._film, s = o._scan;
      // Разобранный, но закрытый ролик декодера не ждёт.
      if (this.#ready(o) && (f ? !f.passed : !(s && s.rough()))) return false;
    }
    return false;
  }

  /** Пока у этого ролика идёт только чтение, следующий может начать декодироваться. */
  async #overlap(c) {
    if (!c._film || !c._film.passed) return;
    for (const o of [...this.#wanted]) if (o !== c && this.#ready(o) && !(o._scan && o._scan.rough())) {
      if (!o._film) await this.#start(o);
      if (o._film && !o._film.passed) return;
    }
  }

  async #scan() {
    let quiet = 0, rested = now();
    while (true) {
      let c = null;
      try {
        // Шаги поиска могут идти подряд, ничего не ожидая. Без передышки сообщения страницы ждали бы конца ролика.
        if (now() - rested > SLICE) {
          await breathe();
          rested = now();
        }
        this.#tidy(quiet);
        // Сначала сбрасываем: просьба, которая придёт позже, поднимет признак снова.
        this.#stale = false;
        this.#explained();
        this.#turn = c = this.#pick();
        if (!c) {
          await this.#bell.rest(200);
          quiet += 200;
          if (quiet >= IDLE && this.reader.opened) this.reader.close();
          continue;
        }
        quiet = 0;
        if (!await this.#eyes() || !c._film && !await this.#start(c)) continue;
        const more = await c._scan.step(this.#wanted[0] === c ? c.position + .15 : 0);
        if (!c._rough && c._scan.rough()) c._rough = c.age();
        if (!c._first && !c._scan.found().isEmpty()) c._first = c.age();
        this.told(c);
        if (more) await this.#overlap(c);
        else this.#finish(c);
      } catch (e) {
        // Беда одного ролика не выключает остальные.
        this.fault(c ? `ролик ${c._number}` : 'просмотр', e);
        if (c) {
          this.#close(c);
          c._found = c.segments();
          c._scan = null;
          this.#fail(c);
        } else await this.#bell.rest(1000);
      }
    }
  }

  /** Отпускает память тех, кто больше не нужен. Прочитанное у последних роликов остаётся: к ним возвращаются. */
  #tidy(quiet) {
    const all = this.#wanted, gone = this.hidden && quiet >= IDLE;
    if (now() - this.#left > STAY) this.#past = null;
    for (const c of [...this.#open]) if (gone || !all.includes(c) && c !== this.#past) this.#close(c);
    while (this.#told.length > WARM) this.#told.shift()._report = '';
    while (this.#warm.length > WARM) {
      const c = this.#warm.shift();
      if (all.includes(c) || !c._scan) continue;
      c._found = c.segments();
      c._scan = null;
    }
    for (const c of this.#clips.values()) if (c._data && !c._film && (gone || c._over || !all.includes(c) && c !== this.#past)) c._data = null;
  }

  /** Сети. Одна неудача мод не выключает: пробуем снова всё реже. */
  async #eyes() {
    if (this.reader.opened) return true;
    try {
      await this.reader.open();
      this.#broken = 0;
      return true;
    } catch (e) {
      this.fault('сети не открылись', e);
      this.#broken++;
      await this.#bell.rest(Math.min(15_000, 2000 * this.#broken ** 2));
      return false;
    }
  }

  async #start(c) {
    try {
      const film = await Film.open({
        data: c._data, length: c._length, room: ROOM, reader: this.reader, clip: c._number, software: c._tries >= 2,
        may: () => this.#turn === c && !this.#stale && !this.hidden && !this.#pressed(c), decodes: () => this.#decodes(c),
      });
      film.fault = (what, e) => this.fault(`ролик ${c._number}, ${what}`, e);
      // Пока файл открывался, ролик мог стать ненужным.
      if (!c._data) {
        film.close();
        return false;
      }
      c._film = film;
    } catch (e) {
      this.fault(`ролик ${c._number} не открылся`, e);
      // Файл с такой картинкой телефон не откроет никогда. Но видеоблок мог быть и просто занят: пробуем позже, напоследок программным декодером.
      if (!(e instanceof Unfit) && ++c._tries < 3) c._later = now() + 1500;
      else {
        c._tries = 0;
        this.#next(c);
      }
      return false;
    }
    if (!c._begun) c._begun = c.age();
    this.#open.push(c);
    this.#warm = [...this.#warm.filter(o => o !== c), c];
    this.#words ??= new Words();
    if (c._scan) c._scan.resume(c._film);
    else c._scan = new Scan(this.#words, Verdict.ready(), c._film, () => c._speech, c._paid);
    return true;
  }

  /** Эта версия файла не подошла. */
  #next(c) {
    c._found = c.segments();
    c._data = null;
    c._scan = null;
    if (++c._source >= c._sources.length) this.#give(c, 'ни одна версия не открылась');
  }

  /** Просмотр не удался. Через полминуты попробуем снова, но не больше трёх раз. */
  #give(c, reason) {
    this.say(`ролик ${c._number}: ${reason}`);
    this.#fail(c);
  }

  #fail(c) {
    c._failures++;
    c._later = now() + PAUSE;
    c._over = true;
    c._data = null;
    this.told(c);
  }

  #finish(c) {
    const bad = c._film.broken, failed = c._scan.failed(), found = c.segments(), fail = Boolean(failed || bad);
    let text = `ролик ${c._number}: ${Math.round(c._film.duration())} с, на экране через ${c._shown} мс, начат ${c._begun}, монтаж ${c._rough}, всё ${c.age()}, вставок ${found.size()}`;
    if (c._first) text += `, первая через ${c._first}`;
    for (const s of found) text += ` [${s._start.toFixed(2)}-${s._end.toFixed(2)} ${s._score.toFixed(1)}]`;
    text += `, страниц ${c._scan.samples().size()}, кадры за ${c._film.took} мс (${c._film.name})`;
    if (c._film.spots) text += `, отдельных кадров ${c._film.spots}`;
    // В среднем на кадр с прошлого ролика.
    if (this.reader.frames) text += `, чтение ${Math.round(this.reader.spent / this.reader.frames)} мс`;
    this.reader.spent = this.reader.frames = 0;
    if (fail) text += `, сбой ${failed} ${bad}`;
    this.say(text);
    c._took = c.age();
    this.#describe(c);
    this.#told = [...this.#told.filter(o => o !== c), c];
    this.#close(c);
    // Просмотр оборвался на середине: найденное остаётся, а остальное досмотрим по другой версии файла или позже.
    if (fail && c._source + 1 < c._sources.length) {
      this.#next(c);
      return;
    }
    c._found = found;
    c._scan = null;
    if (fail) this.#fail(c);
    else {
      c._failures = 0;
      c._over = true;
      this.told(c);
    }
  }

  #close(c) {
    this.#open = this.#open.filter(o => o !== c);
    c._scan?.rest();
    c._film?.close();
    c._film = null;
    c._data = null;
  }
}
