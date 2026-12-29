// Кадры скачанного ролика по порядку, без показа на экране. То же, что Frames.java, только декодер берётся у браузера (WebCodecs).
// Работает и в странице, и в Worker. next только переходит к кадру, картинку забирает load.

import {parse} from './mp4.js';
import {Tiny, high} from './tiny.js';

/** Самый большой кадр, который берёт чтение текста. */
const WIDEST = 1280, HIGHEST = 2048;
/** Молчание считаем короткими отрезками, а не по часам: пока iPhone усыпил страницу, они стоят вместе с декодером. */
const TICK = 250, STUCK = 16;
/** Сколько кадров вперёд сверх тех, что декодер придерживает сам. Готовый кадр занимает память видеоблока, поэтому мало. */
const AHEAD = 4, FARTHEST = 32;

/** Этот файл здесь не покажется никогда, нужен другой. */
export class Unfit extends Error {}

/** Обрезка до 0..255 по таблице, на треть быстрее сравнений. Сдвиг не даёт номеру стать отрицательным. */
const EDGE = 384, LIMIT = Uint8Array.from({length: 1024}, (_, i) => Math.max(0, Math.min(255, i - EDGE)));

/** Ответ браузера или ошибка через 4 с: завершения обещания, которое потерялось вместе с видеоблоком, ждать нельзя. */
function patient(work) {
  return new Promise((done, fail) => {
    let left = STUCK, timer = 0;
    const tick = () => {
      if (left-- > 0) timer = setTimeout(tick, TICK);
      else fail(new Error('браузер не отвечает'));
    };
    tick();
    work.then(v => {
      clearTimeout(timer);
      done(v);
    }, e => {
      clearTimeout(timer);
      fail(e);
    });
  });
}

/** Порядок показа. rank: место кадра файла в показе, index: наоборот, times: секунды по порядку показа. */
class Order {
  constructor({samples, delay}) {
    const n = samples.length;
    this.samples = samples;
    this.index = Array.from(samples, (_, i) => i).sort((a, b) => samples[a].time - samples[b].time || a - b);
    this.rank = new Int32Array(n);
    this.times = Float64Array.from(this.index, i => samples[i].time);
    this.index.forEach((i, r) => { this.rank[i] = r; });
    // Сколько кадров лежит в файле раньше своей очереди. Декодер может придержать и больше, если так записано в потоке.
    const seen = new Uint8Array(n);
    let most = 0;
    for (let i = 0, out = 0; i < n; i++) {
      seen[this.rank[i]] = 1;
      while (seen[out]) out++;
      most = Math.max(most, i + 1 - out);
    }
    this.delay = Math.max(most, delay);
  }

  /** С какого места файла раскодировать, чтобы получить кадр r. */
  key(r) {
    let i = this.index[r];
    // Кадры, которые показываются раньше своего опорного, без предыдущих не раскодировать.
    while (i > 0 && !(this.samples[i].key && this.rank[i] <= r)) i--;
    return i;
  }
}

/** Один запуск декодера с опорного кадра. После перехода заводится новый, поэтому опоздавшие кадры прежнего ни с чем не спутать. */
class Run {
  made = 0;
  error = null;
  flushed = false;
  #bytes;
  #order;
  #wake;
  #need;
  #decoder;
  #dead = false;
  #ending = false;
  /** Отданы декодеру и ещё не вышли: место в показе и место в файле. */
  #sent = new Map();
  /** Вышли, но их очередь не подошла. */
  #ready = new Map();

  /** first: с какого места файла начать. need: первый кадр показа, который нужен. */
  constructor(bytes, order, config, first, need, limit, wake) {
    this.#bytes = bytes;
    this.#order = order;
    this.#need = need;
    this.#wake = wake;
    this.limit = limit;
    this.next = this.first = first;
    this.#decoder = new VideoDecoder({output: f => this.#put(f), error: e => this.#fail(e)});
    try {
      this.#decoder.configure(config);
    } catch (e) {
      this.#fail(e);
    }
  }

  /** Декодер получил всё, что ему положено, следующий ход за ним. */
  get full() {
    return this.#sent.size + this.#ready.size >= this.limit;
  }

  feed() {
    const {samples, rank} = this.#order;
    while (this.next < samples.length && !this.full && !this.error) {
      const i = this.next++, s = samples[i];
      // Пустой кадр Safari считает ошибкой. Те, что показываются раньше опорного, здесь не нужны, а раскодировать их не из чего.
      if (!s.size || this.first && rank[i] < rank[this.first]) continue;
      this.#sent.set(rank[i], i);
      try {
        // Вместо времени место в показе: оно не повторяется и не портится от округления.
        this.#decoder.decode(new EncodedVideoChunk({type: s.key || i === this.first ? 'key' : 'delta', timestamp: rank[i] * 1000,
          data: this.#bytes.subarray(s.offset, s.offset + s.size)}));
      } catch (e) {
        this.#fail(e);
      }
    }
    if (this.next < samples.length || this.#ending || this.error) return;
    this.#ending = true;
    // Последние кадры декодер держит у себя, пока не попросят.
    this.#decoder.flush().then(() => {
      this.flushed = true;
      this.#wake();
    }, e => this.#fail(e));
  }

  #put(frame) {
    const r = Math.round(frame.timestamp / 1000), i = this.#sent.get(r);
    if (this.#dead || i === undefined) {
      frame.close();
      return;
    }
    this.made++;
    this.#sent.delete(r);
    // Порядок выхода не обещан: Safari до 17.4 отдаёт кадры как в файле. Но если вышел тот, что позже и в файле, и в показе,
    // то более ранних уже не будет.
    for (const [rank, index] of this.#sent) if (rank < r && index < i) this.#sent.delete(rank);
    if (r < this.#need) frame.close();
    else this.#ready.set(r, frame);
    this.feed();
    this.#wake();
  }

  #fail(e) {
    // Закрытый нами декодер обрывает незаконченное тоже через ошибку. Это не поломка.
    if (this.#dead) return;
    this.error ??= e;
    this.#wake();
  }

  /** Кадры раньше need больше не нужны. */
  skip(need) {
    this.#need = need;
    for (const [r, frame] of this.#ready) {
      if (r >= need) continue;
      frame.close();
      this.#ready.delete(r);
    }
  }

  take(r) {
    const frame = this.#ready.get(r);
    this.#ready.delete(r);
    if (frame) this.#need = r + 1;
    return frame;
  }

  /** Кадр r ещё может выйти. */
  waits(r) {
    return this.#sent.has(r) || this.#order.index[r] >= this.next;
  }

  /** Декодер всё отдал и молчит: остальных кадров не будет. */
  forget() {
    this.#sent.clear();
  }

  stop() {
    this.#dead = true;
    for (const frame of this.#ready.values()) frame.close();
    this.#ready.clear();
    this.#sent.clear();
    if (this.#decoder.state !== 'closed') this.#decoder.close();
  }
}

/** Настройки декодера по порядку: как записано в файле, потом под обычным именем и с обычным уровнем. */
function plans({codec, description, width, height}, software) {
  const kinds = [{codec, description}], order = ['prefer-hardware', 'no-preference', 'prefer-software'];
  if (software) order.reverse();
  if (codec.startsWith('avc')) {
    // Уровень в файлах TikTok бывает завышен: обычный 720p объявлен как 6.2, а Safari берёт не выше 5.2. Имя avc3 он не знает.
    const level = Math.min(52, description[3]), usual = description.slice();
    usual[3] = level;
    for (let i = usual[5] & 31, p = 6; i > 0 && p + 6 <= usual.length; i--) {
      usual[p + 5] = level;
      p += 2 + (usual[p] << 8 | usual[p + 1]);
    }
    kinds.push({codec: 'avc1' + codec.slice(4, -2) + level.toString(16).padStart(2, '0'), description: usual});
  } else kinds.push({codec: codec.replace(/^hev1/, 'hvc1').replace(/([LH])(\d+)/, (_, tier, level) => tier + Math.min(153, level)), description});
  if (kinds[1].codec === codec) kinds.pop();
  return kinds.flatMap(kind => order.map(hardwareAcceleration => ({...kind, codedWidth: width, codedHeight: height, hardwareAcceleration})));
}

async function able(config) {
  try {
    return (await patient(VideoDecoder.isConfigSupported(config))).supported === true;
  } catch (e) {
    // Safari 16 на незнакомый кодек отвечает ошибкой, а не отказом.
    if (e instanceof TypeError || e.name === 'NotSupportedError') return false;
    throw e;
  }
}

/** Холст один на всех: память холстов на iPhone ограничена и освобождается не сразу. Каждое обращение кончается до следующего. */
let desk = null, pen = null;

function sheet(width, height) {
  if (!pen) {
    if (typeof OffscreenCanvas === 'function') desk = new OffscreenCanvas(width, height);
    else if (typeof document === 'object') desk = document.createElement('canvas');
    pen = desk && desk.getContext('2d', {willReadFrequently: true});
    if (!pen) throw new Error('браузер не дал холст');
  }
  if (desk.width !== width || desk.height !== height) {
    desk.width = width;
    desk.height = height;
  }
  return pen;
}

/** Копия кадра для чтения текста: {width, height, bytes, rgba}. bytes: сколько занимает в памяти. */
class Shot {
  #data;
  #at;

  /** at: где в data лежат плоскости. null: там готовые цвета. */
  constructor(width, height, data, at) {
    this.width = width;
    this.height = height;
    this.bytes = data.length;
    this.#data = data;
    this.#at = at;
  }

  /** Точки по порядку: красный, зелёный, синий, непрозрачность. Массив to берётся повторно, если подходит. */
  async rgba(to) {
    return this.paint(to);
  }

  /** Тот же пересчёт, что Frames.paint в Java. */
  paint(to) {
    const {width, height} = this, n = width * height, data = this.#data;
    const out = to && to.length === n * 4 && !(to.byteOffset & 3) ? to : new Uint8ClampedArray(n * 4);
    if (!this.#at) {
      out.set(data);
      return out;
    }
    const words = new Int32Array(out.buffer, out.byteOffset, n), {y, yStride, u, v, uvStride, uvStep, full} = this.#at;
    // Растянутой яркости умножение на 1.164 уже не нужно, а цветным долям нужны обычные числа.
    const [light, dark, red, dim, dull, blue] = full ? [256, 0, 403, 48, 120, 475] : [298, 298 * 16, 459, 55, 136, 541], base = 128 - dark + EDGE * 256;
    for (let j = 0, o = 0; j < height; j++) {
      const c = (j >> 1) * uvStride;
      for (let i = 0, p = y + j * yStride, b = u + c, r = v + c; i < width; i += 2, b += uvStep, r += uvStep) {
        const cb = data[b] - 128, cr = data[r] - 128, first = red * cr, second = -dim * cb - dull * cr, third = blue * cb;
        let l = light * data[p++] + base;
        words[o++] = -16777216 | LIMIT[l + third >> 8] << 16 | LIMIT[l + second >> 8] << 8 | LIMIT[l + first >> 8];
        if (i + 1 === width) break;
        l = light * data[p++] + base;
        words[o++] = -16777216 | LIMIT[l + third >> 8] << 16 | LIMIT[l + second >> 8] << 8 | LIMIT[l + first >> 8];
      }
    }
    return out;
  }
}

/** Сжатый кадр: занимает в десять раз меньше. Нужен, если читать его, скорее всего, не придётся. */
class Packed {
  #blob;

  constructor(width, height, blob) {
    this.width = width;
    this.height = height;
    this.bytes = blob.size;
    this.#blob = blob;
  }

  /** Массив каждый раз новый: холст отдаёт только так. */
  async rgba() {
    const {width, height} = this, image = await patient(createImageBitmap(this.#blob));
    try {
      const to = sheet(width, height);
      to.drawImage(image, 0, 0);
      return to.getImageData(0, 0, width, height).data;
    } finally {
      image.close();
    }
  }
}

export class Frames {
  /** Секунда текущего кадра. */
  at = -1;
  /** Длина в секундах, 0 неизвестна. */
  duration = 0;
  width = 0;
  height = 0;
  /** Время первого кадра, если файл начинается не с нуля. На столько at меньше времени в файле. */
  start = 0;
  /** Сколько кадров декодер так и не отдал. */
  lost = 0;
  /** Кодек, настройка и вид кадров, для журнала. */
  name = '';
  /** Почему кадры не сжимаются, если не сжимаются. */
  trouble = null;
  #full;
  #bytes;
  #order;
  #tiny = new Tiny();
  #tall = 0;
  #plans;
  #plan = null;
  #works = false;
  #limit;
  #run = null;
  #wake = () => {};
  #need = 0;
  /** Сколько кадров отдано всего, сколько было к последней неудаче и какая это неудача на том же месте. */
  #given = 0;
  #fell = -1;
  #tries = 0;
  #closed = false;
  /** Кадр декодера до load, потом его точки. */
  #frame = null;
  #view = null;
  #small = null;
  #room = new ArrayBuffer(0);
  /** Холсту можно верить: первый сжатый кадр вернулся таким же. */
  #trusted = false;
  #loose = false;
  #ink = null;

  constructor(bytes, track, software) {
    this.#bytes = bytes;
    this.#order = new Order(track);
    this.#limit = this.#order.delay + AHEAD;
    this.#plans = plans(track, software);
    this.duration = track.duration;
    this.#size(track.width, track.height);
    const begin = track.samples[0].time;
    // Большой сдвиг значит другое: сначала звук, картинка позже. Его не трогаем.
    if (begin > 0 && begin < .2) this.start = begin;
    this.#full = track.full;
  }

  static async open(bytes, {software = false} = {}) {
    const track = parse(bytes);
    if (!track) throw new Unfit('нет видео в файле');
    if (!track.codec) throw new Unfit(`видео ${track.name} здесь не читается`);
    if (track.rotation) throw new Unfit('повёрнутое видео');
    if (typeof VideoDecoder !== 'function') throw new Error('браузер не умеет разбирать видео по кадрам, нужен Safari 16.4 или новее');
    const made = new Frames(bytes, track, software);
    if (!await made.#choose()) throw new Unfit(`браузер не читает ${track.codec} ${track.width}x${track.height}`);
    return made;
  }

  /** Слишком большой кадр чтение не принимает. Берём каждую вторую точку, буквы там всё равно крупные. */
  #size(width, height) {
    const thin = width > WIDEST || height > HIGHEST ? 2 : 1;
    this.width = Math.floor(width / thin);
    this.height = Math.floor(height / thin);
    return thin;
  }

  /** Переходит к следующей настройке, которую браузер принимает. */
  async #choose() {
    this.#works = false;
    while (this.#plans.length) {
      this.#plan = this.#plans.shift();
      if (!await able(this.#plan)) continue;
      this.name = `${this.#plan.codec} ${this.#plan.hardwareAcceleration}`;
      return true;
    }
    return false;
  }

  /** Следующий кадр. false, когда ролик закончился. */
  async next() {
    this.#letGo();
    for (let idle = 0; ;) {
      if (this.#closed) throw new Error('кадры закрыты');
      if (this.#need >= this.#order.times.length) break;
      this.#run ??= this.#begin(this.#order.key(this.#need));
      const run = this.#run, frame = run.take(this.#need);
      run.feed();
      if (frame) {
        this.#works = true;
        this.#given++;
        this.#frame = frame;
        this.at = this.#order.times[this.#need++] - this.start;
        return true;
      }
      if (run.error) {
        await this.#recover(run);
        idle = 0;
        continue;
      }
      if (!run.waits(this.#need)) {
        // Не вышел кадр сразу за опорным, с которого начали: часть декодеров узнаёт порядок кадров только по ходу дела. Один раз
        // заходим с предыдущего опорного.
        if (run.first && this.#order.key(this.#need) === run.first) {
          this.#drop();
          this.#run = this.#begin(this.#order.key(this.#order.rank[run.first] - 1));
          continue;
        }
        this.#need++;
        this.lost++;
        continue;
      }
      if (await this.#pause()) {
        idle = 0;
        run.limit = this.#limit;
        continue;
      }
      idle++;
      if (run.flushed) run.forget();
      // Всё положенное отдано, а кадра нет: декодер придерживает больше, чем записано в потоке, или молча пропускает кадры до
      // следующего опорного. Даём ещё. Первого кадра ждём дольше: запуск видеоблока тоже занимает время.
      else if (run.full && (run.made || idle > 3)) {
        this.#limit = Math.min(FARTHEST, this.#limit + 8);
        run.limit += 8;
      }
      if (idle < STUCK) continue;
      this.#drop();
      throw new Error('декодер не отвечает');
    }
    const empty = this.#run && !this.#run.made;
    this.#drop();
    if (empty) throw new Error('декодер не отдал ни одного кадра');
    return false;
  }

  #begin(first) {
    return new Run(this.#bytes, this.#order, this.#plan, first, this.#need, this.#limit, () => this.#wake());
  }

  /** Ждёт вестей от декодера. false: за это время ничего не произошло. */
  #pause(time = TICK) {
    return new Promise(done => {
      const end = news => {
        clearTimeout(timer);
        this.#wake = () => {};
        done(news);
      };
      const timer = setTimeout(end, time, false);
      this.#wake = () => end(true);
    });
  }

  /** Любая неудача закрывает декодер насовсем, даже когда Safari просто уходил в фон. Новый продолжает с того же места. */
  async #recover(run) {
    this.#drop();
    if (this.#works) {
      this.#tries = this.#given > this.#fell ? 0 : this.#tries + 1;
      this.#fell = this.#given;
      // В фоне видеоблок не дают. Таймер там стоит, поэтому последняя попытка придётся уже на возвращение.
      if (this.#tries === 1) await this.#pause(1000);
      if (this.#tries < 2) return;
    } else if (await this.#choose()) return;
    throw new Error('декодер остановился: ' + run.error.message, {cause: run.error});
  }

  #letGo() {
    this.#frame?.close();
    this.#frame = this.#view = this.#small = null;
  }

  #drop() {
    this.#run?.stop();
    this.#run = null;
  }

  /** Следующий вызов next вернёт первый кадр не раньше секунды t. */
  seek(t) {
    if (this.#closed) throw new Error('кадры закрыты');
    this.#letGo();
    const {times} = this.#order, from = Math.max(0, t), run = this.#run;
    let need = 0;
    for (let to = times.length; need < to;) {
      const middle = need + to >> 1;
      if (times[middle] - this.start < from) need = middle + 1;
      else to = middle;
    }
    // Если нужный кадр впереди и декодер уже идёт к нему от того же опорного или дальше, читаем без сброса.
    if (run && need >= this.#need && need < times.length && this.#order.key(need) <= run.next) run.skip(need);
    else this.#drop();
    this.#need = need;
  }

  /**
   * Уменьшенная картинка текущего кадра: 40 точек в ширину, в числе красный, зелёный и синий по десять бит. Весь кадр при этом тоже
   * забирается, после load работают shot и packed.
   */
  async load() {
    if (this.#small) return this.#small;
    const frame = this.#frame;
    if (!frame) throw new Error('нет текущего кадра');
    const box = frame.visibleRect, kind = ` ${frame.format} ${frame.colorSpace?.fullRange ? '0..255' : '16..235'}`;
    const view = await this.#copy(frame, box) ?? this.#draw(frame, box);
    if (this.#frame !== frame) throw new Error('кадр сменился раньше, чем его забрали');
    // Память видеоблока возвращаем сразу, не дожидаясь следующего кадра.
    frame.close();
    this.#frame = null;
    if (!this.#tall) this.name += kind;
    this.#size(box.width, box.height);
    // Высота картинки одна на весь ролик, даже если посередине придёт кадр другого размера: сравнивают их точка в точку.
    this.#tall ||= high(box.width, box.height);
    this.#view = view;
    return this.#small = view.at ? this.#tiny.make(view.data, view.at, this.#tall) : this.#tiny.mix(view.data, view.width, view.height, view.swap, this.#tall);
  }

  /** Точки кадра в нашу память. null: браузер не отдаёт их напрямую. */
  async #copy(frame, box) {
    const {format} = frame, {width, height} = box, planes = format === 'I420' || format === 'NV12';
    if (!planes && !/^(RGB|BGR)[AX]$/.test(format ?? '')) return null;
    // Плоскости цвета вдвое меньше, поэтому копировать можно только с чётной точки.
    const left = planes ? box.x % 2 : 0, top = planes ? box.y % 2 : 0;
    const w = left ? Math.min(width + 2 & ~1, frame.codedWidth - box.x + 1) : width, h = top ? Math.min(height + 2 & ~1, frame.codedHeight - box.y + 1) : height;
    const wide = w + 15 & ~15, half = wide * h, cut = h + 1 >> 1, view = {width, height, at: null, swap: format?.[0] === 'B'};
    let layout = [{offset: 0, stride: width * 4}], size = width * height * 4;
    if (planes) {
      const nv = format === 'NV12', stride = nv ? wide : wide / 2, u = half, v = nv ? half + 1 : half + stride * cut;
      layout = nv ? [{offset: 0, stride: wide}, {offset: u, stride}] : [{offset: 0, stride: wide}, {offset: u, stride}, {offset: v, stride}];
      size = half + wide * cut;
      // iPhone отдаёт яркость растянутой до 0..255, хотя в файле она 16..235. Если она такая и в файле, всё как в Java: без поправки.
      view.at = {y: 0, yStride: wide, u, v, uvStride: stride, uvStep: nv ? 2 : 1, left, top, width, height, full: frame.colorSpace?.fullRange === true && !this.#full};
    }
    if (this.#room.byteLength < size) this.#room = new ArrayBuffer(size + 7 & ~7);
    view.data = new Uint8Array(this.#room, 0, size);
    try {
      await patient(frame.copyTo(view.data, left || top ? {rect: {x: box.x - left, y: box.y - top, width: w, height: h}, layout} : {layout}));
      return view;
    } catch (e) {
      // Раскладку браузер назвал, а отдать не смог. Холст ещё может сработать, а если и он нет, ошибка выйдет оттуда.
      if (this.#frame !== frame || e.message === 'браузер не отвечает') throw e;
      return null;
    }
  }

  /** Обходной путь: нарисовать кадр и забрать готовые цвета. */
  #draw(frame, {width, height}) {
    const to = sheet(width, height);
    to.drawImage(frame, 0, 0, width, height);
    return {width, height, at: null, swap: false, data: to.getImageData(0, 0, width, height).data};
  }

  /** Своя копия текущего кадра: её можно отложить, разбор пойдёт дальше. */
  shot() {
    if (!this.#view) throw new Error('кадр не забран');
    const {data, at, width, height, swap} = this.#view, thin = this.#size(width, height), w = this.width, h = this.height;
    if (!at) {
      const out = new Uint8ClampedArray(w * h * 4), [red, blue] = swap ? [2, 0] : [0, 2];
      for (let y = 0, o = 0; y < h; y++) for (let x = 0, p = y * thin * width * 4; x < w; x++, o += 4, p += thin * 4) {
        out[o] = data[p + red];
        out[o + 1] = data[p + 1];
        out[o + 2] = data[p + blue];
        out[o + 3] = 255;
      }
      return new Shot(w, h, out, null);
    }
    if (thin === 1 && !at.left && !at.top) return new Shot(w, h, data.slice(), at);
    const cw = w + 1 >> 1, ch = h + 1 >> 1, n = w * h, out = new Uint8Array(n + 2 * cw * ch);
    const thinned = (from, stride, step, wide, tall, o) => {
      for (let y = 0; y < tall; y++) for (let x = 0, p = from + y * thin * stride; x < wide; x++, p += thin * step) out[o++] = data[p];
    };
    // Как в Java, начало цвета это половина начала яркости с отброшенным остатком.
    thinned(at.y + at.top * at.yStride + at.left, at.yStride, 1, w, h, 0);
    thinned(at.u, at.uvStride, at.uvStep, cw, ch, n);
    thinned(at.v, at.uvStride, at.uvStep, cw, ch, n + cw * ch);
    return new Shot(w, h, out, {y: 0, yStride: w, u: n, v: n + cw * ch, uvStride: cw, uvStep: 1, full: at.full});
  }

  /** То же, но сжато. Если сжать не выходит, кадр остаётся как есть. */
  async packed() {
    const own = this.shot(), {width, height} = own;
    if (this.#loose || typeof OffscreenCanvas !== 'function') return own;
    try {
      const to = sheet(width, height), again = this.#trusted && this.#ink?.width === width && this.#ink.height === height;
      const image = again ? this.#ink : to.createImageData(width, height);
      own.paint(image.data);
      to.putImageData(image, 0, 0);
      const made = new Packed(width, height, await patient(desk.convertToBlob({type: 'image/jpeg', quality: .9})));
      if (this.#trusted || await this.#same(image.data, made)) {
        this.#ink = image;
        return made;
      }
      this.trouble = new Error('холст вернул другую картинку');
    } catch (e) {
      // Память холстов кончилась или Safari не даёт их читать. Несжатый кадр годится не хуже, только занимает больше.
      this.trouble = e;
    }
    this.#loose = true;
    return own;
  }

  /** Safari подменяет картинку холста, если принял нас за слежку. Один раз сверяем, та ли она вернулась. */
  async #same(data, made) {
    const back = await made.rgba();
    let far = 0, n = 0;
    for (let i = 0; i < data.length; i += 4 * 101, n += 3) for (let k = 0; k < 3; k++) far += Math.abs(data[i + k] - back[i + k]);
    return this.#trusted = far / n < 12;
  }

  /** Освобождает всё. Незаконченный next завершится ошибкой: ролик не кончился, его бросили. */
  close() {
    this.#closed = true;
    this.#letGo();
    this.#drop();
    this.#wake();
    this.#room = new ArrayBuffer(0);
    this.#bytes = this.#order = this.#ink = null;
  }
}
