// То немногое из стандартной библиотеки Java, чем пользуется код поиска. Имена и поведение те же, лишнего нет.
// Порядок обхода HashMap и HashSet повторяет настоящий: от него местами зависит, какой из равных вариантов встретится первым.

export const $f = Math.fround;
/** (int) от дробного: за краями упирается в край, а не заворачивается. */
export const $int = x => x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : x | 0;
export const $long = x => Math.trunc(x) || 0;
/** Math.round. Прибавленный ноль убирает минус у нуля. */
export const $round = x => Math.round(x) + 0 || 0;
export const $ch = c => String.fromCharCode(c);
export const $cmp = (a, b) => a < b ? -1 : a > b ? 1 : a === b && a !== 0 ? 0 : order(a) - order(b);
const order = x => Number.isNaN(x) ? 2 : Object.is(x, -0) ? -1 : 0;
export const $nano = () => performance.now() * 1e6;

export function $bits(x) {
  let n = 0;
  for (let v = BigInt.asUintN(64, x); v; v >>= 32n) {
    let w = Number(v & 0xffffffffn);
    w -= w >>> 1 & 0x55555555;
    w = (w & 0x33333333) + (w >>> 2 & 0x33333333);
    n += Math.imul(w + (w >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24;
  }
  return n;
}

export function $rows(n, m, Kind) {
  const all = new Array(n);
  for (let i = 0; i < n; i++) all[i] = Kind ? new Kind(m) : new Array(m).fill(null);
  return all;
}

export function $copy(from, a, to, b, n) {
  if (from.subarray) to.set(from.subarray(a, a + n), b);
  else for (let i = 0, part = from.slice(a, a + n); i < n; i++) to[b + i] = part[i];
}

export function $resize(from, n) {
  if (!from.subarray) return Array.from({length: n}, (_, i) => i < from.length ? from[i] : null);
  const to = new from.constructor(n);
  to.set(n < from.length ? from.subarray(0, n) : from);
  return to;
}

/** Методы описания, которых у класса своих нет. */
export function $mix(type, from) {
  for (const k of Object.getOwnPropertyNames(from.prototype)) if (!(k in type.prototype)) type.prototype[k] = from.prototype[k];
}

/** Проверочная сборка: выход за край массива виден сразу, а не через сотню действий. */
export function $ix(a, i) {
  if (!(i >= 0 && i < a.length)) throw new RangeError('номер ' + i + ' из ' + a.length);
  return i;
}
export const $at = (a, i) => a[$ix(a, i)];

// --- Числа словами ---------------------------------------------------------

/** Double.toString. */
export function $d(x) {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : x > 0 ? 'Infinity' : '-Infinity';
  return plain(x, String(x));
}

/** Float.toString: самая короткая запись, которая читается обратно в то же число. */
export function $fl(x) {
  if (!Number.isFinite(x)) return $d(x);
  for (let n = 1; n < 10; n++) {
    const s = x.toPrecision(n);
    if (Math.fround(+s) === x) return plain(x, String(+s));
  }
  return plain(x, String(x));
}

function plain(x, short) {
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const size = Math.abs(x);
  if (size >= 1e-3 && size < 1e7) return short.includes('.') ? short : short + '.0';
  let [m, e] = Number(short).toExponential().split('e');
  if (!m.includes('.')) m += '.0';
  return m + 'E' + Number(e);
}

/** Arrays.toString. */
export const $show = (a, real) => '[' + Array.from(a, x => real ? $d(x) : $str(x)).join(', ') + ']';

export function $str(x) {
  return x == null ? 'null' : typeof x === 'number' && !Number.isInteger(x) ? $d(x) : String(x);
}

/** Округление образца %.2f: половина вверх по десятичной записи числа, а не по двоичной. */
function fixed(x, n) {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : x > 0 ? 'Infinity' : '-Infinity';
  let [m, e] = Math.abs(x).toExponential().split('e');
  const digits = m.replace('.', ''), point = Number(e) + 1, keep = point + n;
  let all = keep <= 0 ? '0' : digits.slice(0, keep).padEnd(keep, '0');
  if (keep >= 0 && (digits[keep] ?? '0') >= '5') all = String(BigInt(all) + 1n).padStart(Math.max(keep, 1), '0');
  all = all.padStart(n + 1, '0');
  const s = n ? all.slice(0, -n) + '.' + all.slice(-n) : all;
  return (x < 0 || Object.is(x, -0) ? '-' : '') + s;
}

export const $S = {
  trim: s => {
    let a = 0, b = s.length;
    while (a < b && s.charCodeAt(a) <= 32) a++;
    while (b > a && s.charCodeAt(b - 1) <= 32) b--;
    return s.slice(a, b);
  },
  of: chars => {
    let s = '';
    for (let i = 0; i < chars.length; i += 8192) s += String.fromCharCode.apply(null, chars.subarray(i, i + 8192));
    return s;
  },
  chars: s => {
    const to = new Uint16Array(s.length);
    for (let i = 0; i < to.length; i++) to[i] = s.charCodeAt(i);
    return to;
  },
  at: (s, i) => {
    if (!(i >= 0 && i < s.length)) throw new RangeError('буква ' + i + ' из ' + s.length);
    return s.charCodeAt(i);
  },
  int: s => {
    if (!/^[+-]?[0-9]+$/.test(s)) throw new $Wrong('не целое число');
    return Number(s) | 0;
  },
  real: s => {
    const x = Number(s);
    if (Number.isNaN(x) || !s.trim()) throw new $Wrong('не число');
    return x;
  },
  /** Пустые куски в конце Java отбрасывает, если не попросить иначе. */
  split: (s, pattern, limit = 0) => {
    if (limit > 0) throw new $Wrong('split с числом кусков');
    const re = new RegExp(pattern, 'gu'), all = [];
    let from = 0;
    for (const m of s.matchAll(re)) {
      if (m[0] === '' && (m.index === 0 || m.index === s.length)) continue;
      if (m.index === 0 && m[0].length > 0 && from === 0 && m[0] === '') continue;
      all.push(s.slice(from, m.index));
      from = m.index + m[0].length;
    }
    if (!all.length) return [s];
    all.push(s.slice(from));
    if (limit === 0) while (all.length > 1 && all[all.length - 1] === '') all.pop();
    return limit === 0 && all.length === 1 && all[0] === '' ? [] : all;
  },
  replace: (s, a, b) => s.split(a).join(b),
  replaceAll: (s, pattern, to) => s.replace(new RegExp(pattern, 'gu'), to),
  join: (by, list) => (Array.isArray(list) ? list : list.toArray()).join(by),
  format: (pattern, args) => {
    let i = 0;
    return pattern.replace(/%(?:\.([0-9]+))?([sdf%n])/g, (_, n, kind) => {
      if (kind === '%') return '%';
      if (kind === 'n') return '\n';
      const x = args[i++];
      return kind === 'f' ? fixed(x, n === undefined ? 6 : Number(n)) : $str(x);
    });
  },
};

// Свойства букв спрашиваем у образца один раз на знак: этих вопросов тысячи на страницу.
const LETTER = /^\p{L}$/u, DIGIT = /^\p{Nd}$/u, ROMAN = /^\p{Nl}$/u, OTHER = /^\p{No}$/u, kinds = new Map();
function kind(c) {
  let k = kinds.get(c);
  if (k === undefined) {
    const s = String.fromCodePoint(c);
    // Номера видов как в java.lang.Character. Виды букв коду не нужны, поэтому у всех букв один.
    kinds.set(c, k = LETTER.test(s) ? 1 : DIGIT.test(s) ? 9 : ROMAN.test(s) ? 10 : OTHER.test(s) ? 11 : 0);
  }
  return k;
}
export const $C = {
  isLetter: c => kind(c) === 1,
  isDigit: c => kind(c) === 9,
  getType: kind,
  charCount: c => c > 0xffff ? 2 : 1,
};

// --- Ошибки ----------------------------------------------------------------

/** Своя ошибка Java. Стек не собираем: Stop бросают часто, это обычный ход дела. */
export class $Fault {
  constructor(text = '') {
    this.message = text;
    this.name = this.constructor.name;
  }
  getMessage() { return this.message; }
  toString() { return this.name + ': ' + this.message; }
}
export class $Wrong extends Error {}

// --- Строка по частям ------------------------------------------------------

export class $Text {
  constructor(start) { this.s = typeof start === 'string' ? start : ''; }
  append(s) { this.s += s; return this; }
  substring(a, b) { return this.s.substring(a, b); }
  appendCodePoint(c) { this.s += String.fromCodePoint(c); return this; }
  length() { return this.s.length; }
  charAt(i) { return this.s.charCodeAt(i); }
  setLength(n) { this.s = this.s.slice(0, n); }
  toString() { return this.s; }
}

// --- Образцы ---------------------------------------------------------------

export class $Pattern {
  constructor(source) {
    this.source = source;
    this.any = new RegExp(source, 'gu');
    this.all = new RegExp('^(?:' + source + ')$', 'u');
  }
  matcher(s) { return new $Matcher(this, s); }
}

class $Matcher {
  constructor(pattern, s) {
    this.pattern = pattern;
    this.s = s;
    this.from = 0;
    this.m = null;
  }
  find() {
    const re = this.pattern.any;
    re.lastIndex = this.from;
    this.m = this.from > this.s.length ? null : re.exec(this.s);
    if (this.m) this.from = this.m.index + this.m[0].length + (this.m[0] ? 0 : 1);
    return this.m !== null;
  }
  matches() { return (this.m = this.pattern.all.exec(this.s)) !== null; }
  group(n = 0) {
    if (!this.m) throw new $Wrong('совпадения нет');
    return this.m[n] ?? null;
  }
  start() { return this.m.index; }
  end() { return this.m.index + this.m[0].length; }
}

// --- Списки и наборы -------------------------------------------------------

const same = (a, b) => a === b || Number.isNaN(a) && Number.isNaN(b) || a != null && typeof a === 'object' && typeof a.equals === 'function' && a.equals(b);

export class $List {
  constructor(items) { this.a = Array.isArray(items) ? items : []; }
  static from(all) { return new $List([...all]); }
  [Symbol.iterator]() { return this.a[Symbol.iterator](); }
  size() { return this.a.length; }
  isEmpty() { return this.a.length === 0; }
  get(i) { return this.a[$ix(this.a, i)]; }
  set(i, x) { const old = this.a[$ix(this.a, i)]; this.a[i] = x; return old; }
  add(x) { this.a.push(x); return true; }
  insert(i, x) {
    if (!(i >= 0 && i <= this.a.length)) throw new RangeError('номер ' + i + ' из ' + this.a.length);
    this.a.splice(i, 0, x);
  }
  addAll(all) { for (const x of [...all]) this.a.push(x); return true; }
  removeAt(i) { return this.a.splice($ix(this.a, i), 1)[0]; }
  remove(x) {
    const i = this.indexOf(x);
    if (i >= 0) this.a.splice(i, 1);
    return i >= 0;
  }
  removeIf(test) {
    const n = this.a.length;
    this.a = this.a.filter(x => !test(x));
    return this.a.length < n;
  }
  indexOf(x) { return this.a.findIndex(y => same(y, x)); }
  contains(x) { return this.indexOf(x) >= 0; }
  clear() { this.a.length = 0; }
  sort(by) { this.a.sort(by ?? $cmp); }
  /** Копия, а не окно: через кусок список здесь нигде не меняют. */
  subList(from, to) {
    if (!(from >= 0 && from <= to && to <= this.a.length)) throw new RangeError('кусок ' + from + '-' + to + ' из ' + this.a.length);
    return new $List(this.a.slice(from, to));
  }
  toArray() { return this.a.slice(); }
  equals(o) { return o === this || o instanceof $List && o.a.length === this.a.length && this.a.every((x, i) => same(x, o.a[i])); }
  iterator() {
    const list = this.a;
    let i = 0;
    return {hasNext: () => i < list.length, next: () => list[$ix(list, i++)], remove: () => { list.splice(--i, 1); }};
  }
  toString() { return '[' + this.a.map($str).join(', ') + ']'; }
}

export class $Deque {
  constructor() { this.a = []; }
  [Symbol.iterator]() { return this.a[Symbol.iterator](); }
  size() { return this.a.length; }
  isEmpty() { return this.a.length === 0; }
  add(x) { this.a.push(x); return true; }
  addFirst(x) { this.a.unshift(x); }
  removeLast() {
    if (!this.a.length) throw new $Wrong('пусто');
    return this.a.pop();
  }
}

class Entry {
  constructor(map, key, value) { this.map = map; this.key = key; this.value = value; }
  getKey() { return this.key; }
  getValue() { return this.value; }
  setValue(v) { this.map.set(this.key, v); return this.value = v; }
}

/** Порядок вставки. Он же основа для остальных. */
export class $LinkedHashMap {
  constructor(room, load, touched = false) {
    this.m = new Map();
    this.touched = touched;
  }
  static from(all) { const m = new this(); m.putAll(all); return m; }
  with(k, v) { this.put(k, v); return this; }
  removeEldestEntry() { return false; }
  size() { return this.m.size; }
  isEmpty() { return this.m.size === 0; }
  containsKey(k) { return this.m.has(k); }
  get(k) {
    const v = this.m.get(k);
    if (v === undefined) return null;
    if (this.touched) { this.m.delete(k); this.m.set(k, v); }
    return v;
  }
  getOrDefault(k, other) { return this.m.has(k) ? this.get(k) : other; }
  put(k, v) {
    const old = this.m.get(k);
    if (this.touched && old !== undefined) this.m.delete(k);
    this.m.set(k, v);
    if (old !== undefined) return old;
    this.grown();
    for (const [a, b] of this.m) {
      if (this.removeEldestEntry(new Entry(this.m, a, b))) this.m.delete(a);
      break;
    }
    return null;
  }
  grown() {}
  putAll(all) { for (const e of all.entrySet()) this.put(e.getKey(), e.getValue()); }
  remove(k) {
    const old = this.m.get(k);
    this.m.delete(k);
    return old === undefined ? null : old;
  }
  merge(k, v, join) {
    const old = this.m.get(k), now = old === undefined ? v : join(old, v);
    this.put(k, now);
    return now;
  }
  computeIfAbsent(k, make) {
    let v = this.get(k);
    if (v === null) this.put(k, v = make(k));
    return v;
  }
  clear() { this.m.clear(); }
  keys() { return [...this.m.keys()]; }
  keySet() { return new Keys(this); }
  values() { return new $List(this.keys().map(k => this.m.get(k))); }
  entrySet() { return new $List(this.keys().map(k => new Entry(this.m, k, this.m.get(k)))); }
  [Symbol.iterator]() { return this.entrySet()[Symbol.iterator](); }
}

/** Ключи без копии: можно и обойти, и спросить. */
class Keys {
  constructor(map) { this.map = map; }
  [Symbol.iterator]() { return this.map.keys()[Symbol.iterator](); }
  size() { return this.map.size(); }
  isEmpty() { return this.map.isEmpty(); }
  contains(k) { return this.map.containsKey(k); }
}

function hash(k) {
  let h = 0;
  if (typeof k === 'string') for (let i = 0; i < k.length; i++) h = Math.imul(h, 31) + k.charCodeAt(i) | 0;
  else if (typeof k === 'number') {
    if (Number.isInteger(k)) h = k | 0;
    else { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, k); h = v.getInt32(0) ^ v.getInt32(4); }
  } else if (typeof k === 'boolean') h = k ? 1231 : 1237;
  else return null;
  return h ^ h >>> 16;
}
const power = n => { let c = 1; while (c < n) c *= 2; return c; };

/** Порядок как у настоящего HashMap: по ячейкам таблицы, внутри ячейки по времени вставки. */
export class $HashMap extends $LinkedHashMap {
  constructor(room = 16) {
    super();
    this.cap = power(room);
  }
  static from(all) {
    const m = new this(Math.ceil(all.size() / .75));
    m.putAll(all);
    return m;
  }
  grown() { while (this.m.size > this.cap * .75) this.cap *= 2; }
  keys() {
    const keys = [...this.m.keys()], at = keys.map(hash);
    // У объектов номера случайные и в самой Java, полагаться на их порядок код не может.
    if (at.includes(null)) return keys;
    return keys.map((k, i) => i).sort((a, b) => (at[a] & this.cap - 1) - (at[b] & this.cap - 1) || a - b).map(i => keys[i]);
  }
}

export class $IdentityMap extends $LinkedHashMap {}

export class $LinkedHashSet {
  constructor() { this.m = this.table(16); }
  table() { return new $LinkedHashMap(); }
  static from(all) {
    const set = new this(), list = [...all];
    set.m = set.table(Math.max((list.length / .75 | 0) + 1, 16));
    for (const x of list) set.add(x);
    return set;
  }
  [Symbol.iterator]() { return this.m.keys()[Symbol.iterator](); }
  size() { return this.m.size(); }
  isEmpty() { return this.m.isEmpty(); }
  contains(x) { return this.m.containsKey(x); }
  add(x) {
    if (this.m.containsKey(x)) return false;
    this.m.put(x, true);
    return true;
  }
  addAll(all) {
    let any = false;
    for (const x of [...all]) any = this.add(x) || any;
    return any;
  }
  remove(x) { return this.m.remove(x) !== null; }
  removeIf(test) {
    let any = false;
    for (const x of [...this]) if (test(x)) any = this.remove(x) || any;
    return any;
  }
  clear() { this.m.clear(); }
  equals(o) { return o === this || o.size() === this.size() && [...o].every(x => this.contains(x)); }
  toArray() { return [...this]; }
  toString() { return '[' + [...this].map($str).join(', ') + ']'; }
}

export class $HashSet extends $LinkedHashSet {
  table(room) { return new $HashMap(room); }
}

/** Строки и числа по возрастанию. Строки Java сравнивает по кодам, как и знак «меньше» здесь. */
export class $TreeSet extends $LinkedHashSet {
  [Symbol.iterator]() { return this.m.keys().sort($cmp)[Symbol.iterator](); }
}

// --- Память для сетей ------------------------------------------------------

export const $ByteOrder = {nativeOrder: () => null};
export const $ByteBuffer = {allocateDirect: size => ({order: () => ({asFloatBuffer: () => new Floats(new Float32Array(size / 4))})})};
class Floats {
  constructor(data) { this.data = data; this.n = data.length; }
  capacity() { return this.data.length; }
  clear() { this.n = 0; return this; }
  put(from, at, size) { this.data.set(from.subarray(at, at + size), this.n); this.n += size; return this; }
  flip() { return this; }
  hasArray() { return true; }
  arrayOffset() { return 0; }
  remaining() { return this.data.length; }
  array() { return this.data; }
}

/** Вместо ONNX Runtime работает своя сеть из ios/ocr. Для кода чтения она выглядит так же. */
export const $OnnxTensor = {createTensor: (env, buffer, shape) => new Tensor(buffer.data, shape)};
class Tensor {
  constructor(data, shape) { this.data = data; this.shape = shape; }
  getFloatBuffer() { return new Floats(this.data); }
  getInfo() { return {getShape: () => this.shape}; }
  close() {}
}
export class Session {
  /** pause: отдать ход остальным между действиями сети. Нужна только без отдельного потока. */
  constructor(net, pause) { this.net = net; this.pause = pause; }
  getInputNames() { return new $List(['x']); }
  async run(inputs) {
    const x = inputs.get('x'), {data, shape} = await this.net.run(x.data.subarray(0, x.shape[1] * x.shape[2] * x.shape[3]), x.shape[2], x.shape[3], this.pause);
    return {get: () => new Tensor(data, shape), close() {}};
  }
}
