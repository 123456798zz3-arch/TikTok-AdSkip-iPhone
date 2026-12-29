// Где в mp4 лежит каждый кадр видео и когда его показывать. Сдвиги и округление времени как у MediaExtractor из Android: по нему
// считает секунды Frames.java. Испорченный и оборванный файл даёт Error, а не тихо укороченный ролик.

const MOST = 500_000, KNOWN = /^(avc1|avc3|hvc1|hev1)$/;
/** Сколько блоков 16x16 помещается в память кадров на каждом уровне H.264, таблица A-1. */
const ROOM = {9: 396, 10: 396, 11: 900, 12: 2376, 13: 2376, 20: 2376, 21: 4752, 22: 8100, 30: 8100, 31: 18000, 32: 20480, 40: 32768,
  41: 32768, 42: 34816, 50: 110400, 51: 184320, 52: 184320, 60: 696320, 61: 696320, 62: 696320};

const broken = why => new Error('mp4 испорчен: ' + why);
const hex = v => v.toString(16).padStart(2, '0');
const name = (v, p) => String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3));
const long = (v, p) => v.getUint32(p) * 2 ** 32 + v.getUint32(p + 4);
const rest = (v, p) => new DataView(v.buffer, v.byteOffset + p, v.byteLength - p);

/** Вложенные части. У каждой своё окно в файл: чтение за её край сразу даёт ошибку, а не соседние данные. */
function* boxes(v) {
  for (let p = 0; v.byteLength - p >= 8;) {
    const wide = v.getUint32(p) === 1, head = wide ? 16 : 8, size = wide ? long(v, p + 8) : v.getUint32(p);
    if (size < head || size > v.byteLength - p) throw broken(`часть ${name(v, p + 4)} длиной ${size}`);
    yield {type: name(v, p + 4), v: new DataView(v.buffer, v.byteOffset + p + head, size - head)};
    p += size;
  }
}

/** Первая часть по пути из имён или null. */
function inside(v, ...path) {
  for (const type of path) {
    let next = null;
    for (const b of boxes(v)) {
      if (b.type !== type) continue;
      next = b.v;
      break;
    }
    if (!next) return null;
    v = next;
  }
  return v;
}

function need(v, ...path) {
  const found = inside(v, ...path);
  if (!found) throw broken('нет части ' + path.at(-1));
  return found;
}

/** Биты подряд. Байты 3, вставленные в поток после двух нулей, пропущены. */
class Bits {
  #data = [];
  #at = 0;

  constructor(data) {
    for (let i = 0, zeros = 0; i < data.length; i++) {
      if (zeros >= 2 && data[i] === 3) {
        zeros = 0;
        continue;
      }
      zeros = data[i] ? 0 : zeros + 1;
      this.#data.push(data[i]);
    }
  }

  take(n) {
    let v = 0;
    for (; n > 0; n--, this.#at++) {
      if (this.#at >= this.#data.length * 8) throw new RangeError('описание потока кончилось');
      v = v * 2 + (this.#data[this.#at >> 3] >> 7 - (this.#at & 7) & 1);
    }
    return v;
  }

  ue() {
    let n = 0;
    while (!this.take(1)) if (++n > 32) throw new RangeError('слишком длинное число');
    return 2 ** n - 1 + this.take(n);
  }

  se() {
    const v = this.ue();
    return v % 2 ? (v + 1) / 2 : -v / 2;
  }
}

/** SPS из H.264, раздел 7.3.2.1.1 и приложение E. out.full: яркость 0..255. out.delay: сколько кадров декодер вправе придержать. */
function advanced(data, out) {
  const b = new Bits(data.subarray(1)), profile = b.take(8), flags = b.take(8), level = b.take(8);
  b.ue();
  if ([100, 110, 122, 244, 44, 83, 86, 118, 128, 138, 139, 134, 135].includes(profile)) {
    const chroma = b.ue();
    if (chroma === 3) b.take(1);
    b.ue();
    b.ue();
    b.take(1);
    if (b.take(1)) for (let i = 0; i < (chroma === 3 ? 12 : 8); i++) {
      if (!b.take(1)) continue;
      for (let k = 0, last = 8, next = 8; k < (i < 6 ? 16 : 64); k++) {
        if (next) next = last + b.se() & 255;
        last = next || last;
      }
    }
  }
  b.ue();
  const order = b.ue();
  if (order === 0) b.ue();
  else if (order === 1) {
    b.take(1);
    b.se();
    b.se();
    for (let i = b.ue(); i > 0; i--) b.se();
  }
  b.ue();
  b.take(1);
  const blocks = (b.ue() + 1) * (b.ue() + 1), whole = b.take(1);
  if (!whole) b.take(1);
  b.take(1);
  if (b.take(1)) for (let i = 0; i < 4; i++) b.ue();
  // Safari придерживает столько же: без явного числа берёт всё, что допускает уровень.
  const only = flags & 16 && [44, 86, 100, 110, 122, 244].includes(profile);
  out.delay = order === 2 || only ? 0 : Math.min(16, Math.floor((ROOM[level] ?? 696320) / (blocks * (2 - whole))));
  if (!b.take(1)) return;
  if (b.take(1) && b.take(8) === 255) b.take(32);
  if (b.take(1)) b.take(1);
  if (b.take(1)) {
    b.take(3);
    out.full = b.take(1) === 1;
    if (b.take(1)) b.take(24);
  }
  if (b.take(1)) {
    b.ue();
    b.ue();
  }
  if (b.take(1)) b.take(65);
  let timed = 0;
  for (let i = 0; i < 2; i++) {
    if (!b.take(1)) continue;
    timed = 1;
    const count = b.ue();
    b.take(8);
    for (let k = 0; k <= count; k++) {
      b.ue();
      b.ue();
      b.take(1);
    }
    b.take(20);
  }
  b.take(timed + 1);
  if (!b.take(1)) return;
  b.take(1);
  for (let i = 0; i < 4; i++) b.ue();
  if (order !== 2) out.delay = Math.min(out.delay, b.ue());
}

/** То же для H.265, раздел 7.3.2.2. */
function efficient(data, out) {
  const b = new Bits(data.subarray(2)), layers = (b.take(4), b.take(3)), has = [];
  b.take(1 + 96);
  for (let i = 0; i < layers; i++) has.push(b.take(1) * 88 + b.take(1) * 8);
  if (layers) b.take(2 * (8 - layers));
  for (const n of has) b.take(n);
  b.ue();
  if (b.ue() === 3) b.take(1);
  b.ue();
  b.ue();
  if (b.take(1)) for (let i = 0; i < 4; i++) b.ue();
  b.ue();
  b.ue();
  const order = b.ue() + 4;
  for (let i = b.take(1) ? 0 : layers; i <= layers; i++) {
    b.ue();
    out.delay = Math.min(16, b.ue());
    b.ue();
  }
  for (let i = 0; i < 6; i++) b.ue();
  if (b.take(1) && b.take(1)) for (let s = 0; s < 4; s++) for (let m = 0; m < 6; m += s === 3 ? 3 : 1) {
    if (!b.take(1)) {
      b.ue();
      continue;
    }
    for (let k = Math.min(64, 1 << 4 + 2 * s) + (s > 1); k > 0; k--) b.se();
  }
  b.take(2);
  if (b.take(1)) {
    b.take(8);
    b.ue();
    b.ue();
    b.take(1);
  }
  for (let i = 0, n = b.ue(), count = 0; i < n; i++) {
    if (i && b.take(1)) {
      b.take(1);
      b.ue();
      let next = 0;
      for (let k = 0; k <= count; k++) if (b.take(1) || b.take(1)) next++;
      count = next;
    } else {
      count = b.ue() + b.ue();
      for (let k = 0; k < count; k++) {
        b.ue();
        b.take(1);
      }
    }
  }
  if (b.take(1)) for (let i = b.ue(); i > 0; i--) b.take(order + 1);
  b.take(2);
  if (!b.take(1)) return;
  if (b.take(1) && b.take(8) === 255) b.take(32);
  if (b.take(1)) b.take(1);
  if (b.take(1)) {
    b.take(3);
    out.full = b.take(1) === 1;
  }
}

/** Приметы потока из его описания. Непонятное описание не ошибка: декодер прочтёт его сам, нам хватит обычных значений. */
function traits(read, data) {
  const out = {full: false, delay: 0};
  try {
    read(data, out);
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;
  }
  return out;
}

/** Строка кодека для VideoDecoder и приметы потока. d: содержимое avcC или hvcC. */
function codec(type, d) {
  if (type === 'avc1' || type === 'avc3') {
    if (d.length < 7 || d[0] !== 1) throw broken('описание avcC');
    const size = d[5] & 31 && d.length > 8 ? d[6] << 8 | d[7] : 0;
    return {codec: `${type}.${hex(d[1])}${hex(d[2])}${hex(d[3])}`, ...traits(advanced, d.subarray(8, 8 + size))};
  }
  if (d.length < 23 || d[0] !== 1) throw broken('описание hvcC');
  let flags = 0, last = 11, sps = d.subarray(0, 0);
  for (let i = 0; i < 32; i++) flags = flags * 2 + (d[5 - (i >> 3)] >> (i & 7) & 1);
  while (last > 5 && !d[last]) last--;
  for (let i = 0, p = 23; i < d[22] && p + 3 <= d.length; i++) {
    const kind = d[p] & 63;
    let count = d[p + 1] << 8 | d[p + 2];
    for (p += 3; count > 0 && p + 2 <= d.length; count--) {
      const size = d[p] << 8 | d[p + 1];
      if (kind === 33 && !sps.length) sps = d.subarray(p + 2, p + 2 + size);
      p += 2 + size;
    }
  }
  const limits = Array.from(d.subarray(6, last + 1), v => '.' + v.toString(16).toUpperCase()).join('');
  return {codec: `${type}.${['', 'A', 'B', 'C'][d[1] >> 6]}${d[1] & 31}.${flags.toString(16).toUpperCase()}.${d[1] & 32 ? 'H' : 'L'}${d[12]}${limits}`,
    ...traits(efficient, sps)};
}

/** На сколько делений сдвинуты все кадры дорожки. Список правки длиннее двух записей Android не учитывает. */
function shift(trak, common, scale) {
  const v = inside(trak, 'edts', 'elst'), count = v ? v.getUint32(4) : 0, wide = v && v.getUint8(0) === 1;
  if (!count || count > 2) return 0;
  const start = i => wide ? v.getInt32(16 + i * 20) * 2 ** 32 + v.getUint32(20 + i * 20) : v.getInt32(12 + i * 12);
  if (start(0) !== -1) return -Math.max(0, start(0));
  // Пустая запись: картинка появляется позже начала. Её длина в делениях всего ролика, а не дорожки.
  const empty = Math.floor(((wide ? long(v, 8) : v.getUint32(8)) * scale + Math.floor(common / 2)) / common);
  return empty - (count > 1 ? Math.max(0, start(1)) : 0);
}

function rotation(v) {
  const p = v.getUint8(0) === 1 ? 52 : 40, key = [0, 4, 12, 16].map(i => v.getInt32(p + i) / 65536).join();
  return {'0,1,-1,0': 90, '-1,0,0,-1': 180, '0,-1,1,0': 270}[key] ?? 0;
}

/** Кадры из общих таблиц. add(деление показа, длина, место, размер, опорный). */
function tables(stbl, size, add) {
  const sizes = need(stbl, 'stsz'), same = sizes.getUint32(4), n = sizes.getUint32(8);
  if (!n) return;
  // Одинаковый размер записан один раз, поэтому неверное число кадров ничем больше не ограничено.
  if (n > MOST || same * n > size) throw broken(`кадров ${n}`);
  const times = need(stbl, 'stts'), late = inside(stbl, 'ctts'), keys = inside(stbl, 'stss');
  const when = new Float64Array(n), steps = new Float64Array(n), places = new Float64Array(n), main = new Uint8Array(n);
  let i = 0;
  for (let e = 0, t = 0, all = times.getUint32(4); e < all && i < n; e++) {
    const step = times.getUint32(12 + e * 8);
    for (let k = times.getUint32(8 + e * 8); k > 0 && i < n; k--, t += step) {
      when[i] = t;
      steps[i++] = step;
    }
  }
  if (i < n) throw broken('время есть не у всех кадров');
  i = 0;
  // Знак сдвига Android учитывает и в старой записи, хотя по стандарту там только положительные.
  for (let e = 0, all = late ? late.getUint32(4) : 0; e < all && i < n; e++) {
    const by = late.getInt32(12 + e * 8);
    for (let k = late.getUint32(8 + e * 8); k > 0 && i < n; k--) when[i++] += by;
  }
  const groups = need(stbl, 'stsc'), runs = groups.getUint32(4), short = inside(stbl, 'stco'), chunks = short ?? need(stbl, 'co64');
  i = 0;
  for (let c = 0, r = 0, all = chunks.getUint32(4); c < all && i < n; c++) {
    while (r + 1 < runs && c + 1 >= groups.getUint32(20 + r * 12)) r++;
    let place = short ? chunks.getUint32(8 + c * 4) : long(chunks, 8 + c * 8);
    for (let k = groups.getUint32(12 + r * 12); k > 0 && i < n; k--) {
      places[i] = place;
      place += same || sizes.getUint32(12 + i * 4);
      i++;
    }
  }
  if (i < n) throw broken('место есть не у всех кадров');
  if (!keys) main.fill(1);
  else for (let k = keys.getUint32(4); k > 0; k--) {
    const at = keys.getUint32(4 + k * 4) - 1;
    if (at < n) main[at] = 1;
  }
  for (i = 0; i < n; i++) add(when[i], steps[i], places[i], same || sizes.getUint32(12 + i * 4), main[i] === 1);
}

/** Кадры из файла, записанного кусками. */
function fragments(movie, pieces, id, add, count) {
  let base = {step: 0, size: 0, flags: 0}, next = 0;
  for (const b of boxes(need(movie, 'mvex'))) if (b.type === 'trex' && b.v.getUint32(4) === id)
    base = {step: b.v.getUint32(12), size: b.v.getUint32(16), flags: b.v.getUint32(20)};
  for (const piece of pieces) for (const part of boxes(piece.v)) {
    const head = part.type === 'traf' ? need(part.v, 'tfhd') : null;
    if (!head || head.getUint32(4) !== id) continue;
    const flags = head.getUint32(0) & 0xffffff, own = {...base}, clock = inside(part.v, 'tfdt');
    let p = 8, from = piece.at;
    if (flags & 1) {
      from = long(head, p);
      p += 8;
    }
    if (flags & 2) p += 4;
    for (const [bit, key] of [[8, 'step'], [16, 'size'], [32, 'flags']]) if (flags & bit) {
      own[key] = head.getUint32(p);
      p += 4;
    }
    if (clock) next = clock.getUint8(0) === 1 ? long(clock, 4) : clock.getUint32(4);
    let place = from;
    for (const {type, v} of boxes(part.v)) {
      if (type !== 'trun') continue;
      const has = v.getUint32(0) & 0xffffff, n = v.getUint32(4);
      if (count() + n > MOST) throw broken(`кадров ${n}`);
      let q = 8, first = own.flags;
      if (has & 1) {
        place = from + v.getInt32(q);
        q += 4;
      }
      if (has & 4) {
        first = v.getUint32(q);
        q += 4;
      }
      for (let i = 0; i < n; i++) {
        const take = (bit, usual) => has & bit ? v.getUint32((q += 4) - 4) : usual;
        const step = take(256, own.step), size = take(512, own.size), mark = take(1024, i ? own.flags : first), by = take(2048, 0) | 0;
        add(next + by, step, place, size, !(mark & 65536));
        next += step;
        place += size;
      }
    }
  }
}

function track(bytes, movie, trak, pieces) {
  const media = need(trak, 'mdia'), head = need(media, 'mdhd'), stbl = need(media, 'minf', 'stbl'), title = need(trak, 'tkhd');
  const wide = head.getUint8(0) === 1, scale = head.getUint32(wide ? 20 : 12), all = need(movie, 'mvhd');
  const common = all.getUint32(all.getUint8(0) === 1 ? 20 : 12), entries = [...boxes(rest(need(stbl, 'stsd'), 8))];
  const kind = inside(media, 'hdlr'), entry = entries.find(e => KNOWN.test(e.type)) ?? entries[0];
  if (!entry || !KNOWN.test(entry.type)) return kind && name(kind, 8) === 'vide' ? {codec: '', name: entry ? entry.type : 'без описания'} : null;
  if (!scale || !common) throw broken('нет делений времени');
  // Второе описание значит другой декодер с середины ролика. В роликах TikTok такого нет.
  if (entries.length > 1) return {codec: '', name: 'из нескольких видов видео'};
  const setup = need(rest(entry.v, 78), entry.type.startsWith('avc') ? 'avcC' : 'hvcC'), samples = [], by = shift(trak, common, scale);
  const description = new Uint8Array(setup.buffer, setup.byteOffset, setup.byteLength).slice();
  const add = (at, step, offset, size, key) => {
    if (size && offset + size > bytes.length) throw new Error(`файл обрезан: нет кадра ${samples.length + 1}`);
    samples.push({time: Math.trunc((at + by) * 1e6 / scale) / 1e6, duration: step / scale, offset, size, key});
  };
  tables(stbl, bytes.length, add);
  if (pieces.length) fragments(movie, pieces, title.getUint32(title.getUint8(0) === 1 ? 20 : 12), add, () => samples.length);
  if (!samples.length) throw broken('нет ни одного кадра');
  const length = wide ? long(head, 24) : head.getUint32(16), known = length > 0 && length < (wide ? 2 ** 63 : 2 ** 32 - 1);
  return {name: entry.type, ...codec(entry.type, description), description, width: entry.v.getUint16(24), height: entry.v.getUint16(26), rotation: rotation(title),
    duration: known ? Math.trunc(length * 1e6 / scale) / 1e6 : samples.reduce((far, s) => Math.max(far, s.time + s.duration), 0), samples};
}

function read(bytes) {
  const all = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), pieces = [];
  let movie = null, other = null;
  for (let p = 0; all.byteLength - p >= 8;) {
    const wide = all.getUint32(p) === 1 && all.byteLength - p >= 16, head = wide ? 16 : 8, type = name(all, p + 4);
    // Ноль у данных значит «до конца файла». В записи кусками так не бывает: дальше идут следующие куски, и они бы потерялись.
    const size = wide ? long(all, p + 8) : all.getUint32(p) || (type === 'mdat' && !pieces.length ? all.byteLength - p : 0);
    if (size < head || size > all.byteLength - p) {
      // Когда описание уже есть, дальше идут только сами кадры. Каких из них не хватает, покажет проверка мест.
      if (movie && !pieces.length && type !== 'moof') break;
      throw p ? broken(`часть ${type} длиной ${size}, а в файле осталось ${all.byteLength - p}`) : new Error('это не mp4');
    }
    const v = new DataView(all.buffer, all.byteOffset + p + head, size - head);
    if (type === 'moov') movie ??= v;
    else if (type === 'moof') pieces.push({at: p, v});
    p += size;
  }
  if (!movie) throw broken('нет описания ролика');
  for (const b of boxes(movie)) {
    if (b.type !== 'trak') continue;
    const found = track(bytes, movie, b.v, pieces);
    if (found && found.codec) return found;
    other ??= found;
  }
  return other;
}

/**
 * Дорожка видео: {codec, description, name, width, height, rotation, duration, full, delay, samples}. samples идут в порядке файла:
 * {time, duration, offset, size, key}, time это секунда показа. full: яркость в файле 0..255, а не 16..235. delay: сколько кадров
 * декодер вправе придержать. null: видео в файле нет. Пустой codec: видео есть, но не H.264 и не H.265, вид назван в name.
 */
export function parse(bytes) {
  try {
    return read(bytes);
  } catch (e) {
    if (e instanceof RangeError) throw broken('запись выходит за свои границы');
    throw e;
  }
}
