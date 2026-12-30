(() => {
'use strict';
const $make = () => {
'use strict';
const $util$src = (() => {
const now = () => performance.now();
class Bell {
#asleep = new Set();
ring() {
for (const wake of [...this.#asleep]) wake();
}
rest(ms) {
return new Promise(done => {
const wake = () => {
clearTimeout(timer);
this.#asleep.delete(wake);
done();
};
const timer = setTimeout(wake, ms);
this.#asleep.add(wake);
});
}
}
const breathe = (() => {
const waiting = [], {port1, port2} = new MessageChannel();
port1.onmessage = () => waiting.shift()();
return () => new Promise(done => {
waiting.push(done);
port2.postMessage(0);
});
})();
function why(e) {
if (e instanceof Plain) return e.message;
return e && e.name ? e.name : '\u043d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u0430\u044f \u043e\u0448\u0438\u0431\u043a\u0430';
}
class Plain extends Error {
constructor(text) {
super(text);
this.name = 'Plain';
}
}
async function through(stream, data) {
const to = stream.writable.getWriter();
const [out] = await Promise.all([new Response(stream.readable).arrayBuffer(), to.write(data), to.close()]);
return new Uint8Array(out);
}
return {now, Bell, breathe, why, Plain, through};
})();
const $jre$out = (() => {
const $f = Math.fround;
const $int = x => x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : x | 0;
const $long = x => Math.trunc(x) || 0;
const $round = x => Math.round(x) + 0 || 0;
const $ch = c => String.fromCharCode(c);
const $cmp = (a, b) => a < b ? -1 : a > b ? 1 : a === b && a !== 0 ? 0 : order(a) - order(b);
const order = x => Number.isNaN(x) ? 2 : Object.is(x, -0) ? -1 : 0;
const $nano = () => performance.now() * 1e6;
function $bits(x) {
let n = 0;
for (let v = BigInt.asUintN(64, x); v; v >>= 32n) {
let w = Number(v & 0xffffffffn);
w -= w >>> 1 & 0x55555555;
w = (w & 0x33333333) + (w >>> 2 & 0x33333333);
n += Math.imul(w + (w >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24;
}
return n;
}
function $rows(n, m, Kind) {
const all = new Array(n);
for (let i = 0; i < n; i++) all[i] = Kind ? new Kind(m) : new Array(m).fill(null);
return all;
}
function $copy(from, a, to, b, n) {
if (from.subarray) to.set(from.subarray(a, a + n), b);
else for (let i = 0, part = from.slice(a, a + n); i < n; i++) to[b + i] = part[i];
}
function $resize(from, n) {
if (!from.subarray) return Array.from({length: n}, (_, i) => i < from.length ? from[i] : null);
const to = new from.constructor(n);
to.set(n < from.length ? from.subarray(0, n) : from);
return to;
}
function $mix(type, from) {
for (const k of Object.getOwnPropertyNames(from.prototype)) if (!(k in type.prototype)) type.prototype[k] = from.prototype[k];
}
function $ix(a, i) {
if (!(i >= 0 && i < a.length)) throw new RangeError('\u043d\u043e\u043c\u0435\u0440 ' + i + ' \u0438\u0437 ' + a.length);
return i;
}
const $at = (a, i) => a[$ix(a, i)];
function $d(x) {
if (!Number.isFinite(x)) return Number.isNaN(x) ? 'NaN' : x > 0 ? 'Infinity' : '-Infinity';
return plain(x, String(x));
}
function $fl(x) {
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
const $show = (a, real) => '[' + Array.from(a, x => real ? $d(x) : $str(x)).join(', ') + ']';
function $str(x) {
return x == null ? 'null' : typeof x === 'number' && !Number.isInteger(x) ? $d(x) : String(x);
}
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
const $S = {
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
if (!(i >= 0 && i < s.length)) throw new RangeError('\u0431\u0443\u043a\u0432\u0430 ' + i + ' \u0438\u0437 ' + s.length);
return s.charCodeAt(i);
},
int: s => {
if (!/^[+-]?[0-9]+$/.test(s)) throw new $Wrong('\u043d\u0435 \u0446\u0435\u043b\u043e\u0435 \u0447\u0438\u0441\u043b\u043e');
return Number(s) | 0;
},
real: s => {
const x = Number(s);
if (Number.isNaN(x) || !s.trim()) throw new $Wrong('\u043d\u0435 \u0447\u0438\u0441\u043b\u043e');
return x;
},
split: (s, pattern, limit = 0) => {
if (limit > 0) throw new $Wrong('split \u0441 \u0447\u0438\u0441\u043b\u043e\u043c \u043a\u0443\u0441\u043a\u043e\u0432');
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
const LETTER = /^\p{L}$/u, DIGIT = /^\p{Nd}$/u, ROMAN = /^\p{Nl}$/u, OTHER = /^\p{No}$/u, kinds = new Map();
function kind(c) {
let k = kinds.get(c);
if (k === undefined) {
const s = String.fromCodePoint(c);
kinds.set(c, k = LETTER.test(s) ? 1 : DIGIT.test(s) ? 9 : ROMAN.test(s) ? 10 : OTHER.test(s) ? 11 : 0);
}
return k;
}
const $C = {
isLetter: c => kind(c) === 1,
isDigit: c => kind(c) === 9,
getType: kind,
charCount: c => c > 0xffff ? 2 : 1,
};
class $Fault {
constructor(text = '') {
this.message = text;
this.name = this.constructor.name;
}
getMessage() { return this.message; }
toString() { return this.name + ': ' + this.message; }
}
class $Wrong extends Error {}
class $Text {
constructor(start) { this.s = typeof start === 'string' ? start : ''; }
append(s) { this.s += s; return this; }
substring(a, b) { return this.s.substring(a, b); }
appendCodePoint(c) { this.s += String.fromCodePoint(c); return this; }
length() { return this.s.length; }
charAt(i) { return this.s.charCodeAt(i); }
setLength(n) { this.s = this.s.slice(0, n); }
toString() { return this.s; }
}
class $Pattern {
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
if (!this.m) throw new $Wrong('\u0441\u043e\u0432\u043f\u0430\u0434\u0435\u043d\u0438\u044f \u043d\u0435\u0442');
return this.m[n] ?? null;
}
start() { return this.m.index; }
end() { return this.m.index + this.m[0].length; }
}
const same = (a, b) => a === b || Number.isNaN(a) && Number.isNaN(b) || a != null && typeof a === 'object' && typeof a.equals === 'function' && a.equals(b);
class $List {
constructor(items) { this.a = Array.isArray(items) ? items : []; }
static from(all) { return new $List([...all]); }
[Symbol.iterator]() { return this.a[Symbol.iterator](); }
size() { return this.a.length; }
isEmpty() { return this.a.length === 0; }
get(i) { return this.a[$ix(this.a, i)]; }
set(i, x) { const old = this.a[$ix(this.a, i)]; this.a[i] = x; return old; }
add(x) { this.a.push(x); return true; }
insert(i, x) {
if (!(i >= 0 && i <= this.a.length)) throw new RangeError('\u043d\u043e\u043c\u0435\u0440 ' + i + ' \u0438\u0437 ' + this.a.length);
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
subList(from, to) {
if (!(from >= 0 && from <= to && to <= this.a.length)) throw new RangeError('\u043a\u0443\u0441\u043e\u043a ' + from + '-' + to + ' \u0438\u0437 ' + this.a.length);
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
class $Deque {
constructor() { this.a = []; }
[Symbol.iterator]() { return this.a[Symbol.iterator](); }
size() { return this.a.length; }
isEmpty() { return this.a.length === 0; }
add(x) { this.a.push(x); return true; }
addFirst(x) { this.a.unshift(x); }
removeLast() {
if (!this.a.length) throw new $Wrong('\u043f\u0443\u0441\u0442\u043e');
return this.a.pop();
}
}
class Entry {
constructor(map, key, value) { this.map = map; this.key = key; this.value = value; }
getKey() { return this.key; }
getValue() { return this.value; }
setValue(v) { this.map.set(this.key, v); return this.value = v; }
}
class $LinkedHashMap {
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
class $HashMap extends $LinkedHashMap {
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
if (at.includes(null)) return keys;
return keys.map((k, i) => i).sort((a, b) => (at[a] & this.cap - 1) - (at[b] & this.cap - 1) || a - b).map(i => keys[i]);
}
}
class $IdentityMap extends $LinkedHashMap {}
class $LinkedHashSet {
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
class $HashSet extends $LinkedHashSet {
table(room) { return new $HashMap(room); }
}
class $TreeSet extends $LinkedHashSet {
[Symbol.iterator]() { return this.m.keys().sort($cmp)[Symbol.iterator](); }
}
const $ByteOrder = {nativeOrder: () => null};
const $ByteBuffer = {allocateDirect: size => ({order: () => ({asFloatBuffer: () => new Floats(new Float32Array(size / 4))})})};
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
const $OnnxTensor = {createTensor: (env, buffer, shape) => new Tensor(buffer.data, shape)};
class Tensor {
constructor(data, shape) { this.data = data; this.shape = shape; }
getFloatBuffer() { return new Floats(this.data); }
getInfo() { return {getShape: () => this.shape}; }
close() {}
}
class Session {
constructor(net, pause) { this.net = net; this.pause = pause; }
getInputNames() { return new $List(['x']); }
async run(inputs) {
const x = inputs.get('x'), {data, shape} = await this.net.run(x.data.subarray(0, x.shape[1] * x.shape[2] * x.shape[3]), x.shape[2], x.shape[3], this.pause);
return {get: () => new Tensor(data, shape), close() {}};
}
}
return {$f, $int, $long, $round, $ch, $cmp, $nano, $bits, $rows, $copy, $resize, $mix, $ix, $at, $d, $fl, $show, $str, $S, $C, $Fault, $Wrong, $Text, $Pattern, $List, $Deque, $LinkedHashMap, $HashMap, $IdentityMap, $LinkedHashSet, $HashSet, $TreeSet, $ByteOrder, $ByteBuffer, $OnnxTensor, Session};
})();
const $engine$out = (() => {
const {$ByteBuffer, $ByteOrder, $C, $Deque, $Fault, $HashMap, $HashSet, $IdentityMap, $LinkedHashMap, $LinkedHashSet, $List, $OnnxTensor, $Pattern, $S, $Text, $TreeSet, $Wrong, $bits, $ch, $cmp, $copy, $d, $f, $int, $long, $mix, $nano, $resize, $round, $rows, $show, $str} = $jre$out;
class Words_Hit {
constructor(kind, id, weight, key) {
this._kind = null;
this._id = null;
this._key = null;
this._weight = 0;
this._kind = kind;
this._id = id;
this._weight = weight;
this._key = key;
}
}
class Words_Score {
constructor(sum, hits, brand, kinds) {
this._sum = 0;
this._hits = null;
this._brand = null;
this._kinds = null;
this._sum = sum;
this._hits = hits;
this._brand = brand;
this._kinds = kinds;
}
}
class Words_Known {
constructor(text) {
this._key = null;
this._asked = false;
this._weighed = false;
this._hit = null;
this._name = null;
this._verb = null;
this._strange = null;
this._parts = null;
this._key = Words$skeleton(text);
}
}
class Words {
constructor() {
this._brands = new $List();
this._strong = Words$prepare(Words$STRONG);
this._action = Words$prepare(Words$ACTION);
this._topic = Words$prepare(Words$TOPIC);
this._known = (($o1) => new (class extends $LinkedHashMap {
removeEldestEntry(old) {
return (this.size() > 3000);
}
})(512, 0.75, true))(this);
for (let $a1 = Words$BRANDS, $i1 = 0; $i1 < $a1.length; $i1++) {
let b = $a1[$i1];
for (let i = 1; (i < b.length); i++) {
this._brands.add([b[0], Words$skeleton(b[i])]);
}
}
}
line(s) {
let k = this.know(s);
if (!k._asked) {
k._hit = this.find(s, k._key);
k._asked = true;
}
return k._hit;
}
know(s) {
let k = this._known.get(s);
if ((k == null)) {
this._known.put(s, (k = new Words_Known(s)));
}
return k;
}
find(s, t) {
let size = t.length;
if ((size < 2)) {
return null;
}
let f = Words$fold(s);
let own = Words$own(f);
if ((((size >= 5) && !own) && !Words$trim(s).startsWith("@"))) {
let pure = null;
for (let b of this._brands) {
let key = b[1];
let hit;
if ((key.length < 7)) {
if ((pure == null)) {
pure = Words$letters(t);
}
hit = (((t === key) || (pure === key)) || (t.includes(key) && (size <= (key.length + 3 | 0))));
}
else {
hit = (t.includes(key) || ((size <= (key.length + 4 | 0)) && Words$near(t, key)));
}
if (hit) {
return new Words_Hit("brand", b[0], 3, key);
}
}
}
if (Words$BOT.matcher(f).find()) {
return new Words_Hit("bot", "", 2, "bot");
}
for (let $a2 = this._strong, $i2 = 0; $i2 < $a2.length; $i2++) {
let key = $a2[$i2];
if (Words$near(t, key)) {
return new Words_Hit("strong", "", 2, key);
}
}
if (!own) {
let m = Words$SITE.matcher(f);
if ((m.find() && !Words$own(m.group(1)))) {
return new Words_Hit("site", "", 1.5, m.group(1));
}
}
for (let $a3 = this._action, $i3 = 0; $i3 < $a3.length; $i3++) {
let key = $a3[$i3];
if ((t.includes(key) && (size <= (key.length + 4 | 0)))) {
return new Words_Hit("action", "", 1, key);
}
}
if ((size <= 34)) {
for (let $a4 = this._topic, $i4 = 0; $i4 < $a4.length; $i4++) {
let key = $a4[$i4];
if (t.includes(key)) {
return new Words_Hit("topic", "", 0.8, key);
}
}
}
if (((s.length <= 30) && Words$PRICE.matcher(f).find())) {
return new Words_Hit("price", "", 0.5, "price");
}
return null;
}
score$1(texts) {
let seen = new $LinkedHashMap();
for (let s of texts) {
let hit = this.line(s);
if (((hit != null) && !seen.containsKey((hit._kind + hit._key)))) {
seen.put((hit._kind + hit._key), hit);
}
}
let hits = $List.from(seen.values());
let total = new $LinkedHashMap();
let brand = null;
for (let h of hits) {
let old = total.get(h._kind);
total.put(h._kind, (((old == null) ? 0 : old) + h._weight));
if (((brand == null) && (h._kind === "brand"))) {
brand = h._id;
}
}
let sum = 0;
for (let e of total.entrySet()) {
sum = (sum + Math.min(Words$cap(e.getKey()), e.getValue()));
}
return new Words_Score(sum, hits, ((brand == null) ? "" : brand), $List.from(total.keySet()));
}
telling$List(texts) {
for (let s of texts) {
if (this.telling$String(s)) {
return true;
}
}
return false;
}
telling$String(s) {
let h = this.line(s);
return ((h != null) && !(h._kind === "price"));
}
weak(s, handles) {
let k = this.know(s);
if (!k._weighed) {
let t = Words$trim(s);
let f = Words$fold(t);
if ((((((Words$name(t) && (t.length >= 5)) && !Words$own(f)) && !Words$PLAIN.contains(f)) && !Words$twin(t)) && !Words$english(f))) {
(k._name = new Words_Hit("name", "", 1.5, Words$skeleton(t)));
}
k._verb = Words$verb(t);
k._weighed = true;
}
return (((k._name != null) && !Words$watermark(Words$fold(Words$trim(s)), handles)) ? k._name : k._verb);
}
score$2(texts, plate) {
let own = this.score$1(texts);
if (plate.isEmpty()) {
return own;
}
let hits = $List.from(own._hits);
let action = own._kinds.contains("action");
let named = false;
let sum = own._sum;
for (let s of texts) {
let h = plate.get(Words$skeleton(s));
if ((((h == null) || (this.line(s) != null)) || ((h._kind === "name") ? named : action))) {
continue;
}
if ((h._kind === "name")) {
named = true;
}
else {
action = true;
}
hits.add(h);
sum = (sum + h._weight);
}
let kinds = new $List();
for (let h of hits) {
if (!kinds.contains(h._kind)) {
kinds.add(h._kind);
}
}
return new Words_Score(sum, hits, own._brand, kinds);
}
strange(s) {
let k = this.know(s);
if ((!k._strange === !null)) {
let t = Words$trim(s);
let f = Words$fold(t);
(k._strange = (((((Words$name(t) && !Words$own(f)) && !Words$PLAIN.contains(f)) && !Words$twin(t)) && !Words$english(f)) && (Words$distance(f, "tiktok") > 2)));
}
return k._strange;
}
tokens(lines) {
let out = new $LinkedHashSet();
let count = 0;
for (let l of lines) {
let k = this.know(l._text);
if ((k._parts == null)) {
k._parts = this.parts(l._text);
}
let n = (k._parts.length - 1 | 0);
out.addAll(new $List(k._parts.slice()).subList(0, n));
if (((($f(l._y1 - l._y0) >= 0.045) && (n > 0)) && (k._parts[n - 1 | 0] === "#name"))) {
out.add("#bigname");
}
count = (count + $S.int(k._parts[n]) | 0);
}
out.add(((count <= 4) ? "#few" : ((count <= 10) ? "#some" : ((count <= 25) ? "#many" : "#page"))));
return out;
}
parts(text) {
let out = new $List();
let f = Words$fold(text);
let last = null;
let hit = this.line(text);
if (Words$BOT.matcher(f).find()) {
out.add("#bot");
}
else {
if (Words$HANDLE.matcher(f).find()) {
out.add("#at");
}
}
let m = Words$SITE.matcher(f);
if ((m.find() && !Words$own(m.group(1)))) {
out.add("#site");
}
if (Words$PRICE.matcher(f).find()) {
out.add("#sum");
}
let count = 0;
if ((((hit != null) && (hit._kind === "brand")) || this.strange(text))) {
out.add("#name");
count++;
}
else {
for (let $a5 = $S.split(f, "[^\\p{L}\\p{N}]+"), $i5 = 0; $i5 < $a5.length; $i5++) {
let word = $a5[$i5];
let k = Words$skeleton(word);
if ((k.length < 2)) {
last = null;
continue;
}
count++;
let number = ($C.isDigit(k.charCodeAt(0)) || ((k.charCodeAt(0) === 111) && (word.charCodeAt(0) === 48)));
let now = (number ? "#num" : ((k.length > 5) ? k.substring(0, 5) : k));
out.add(now);
if ((last != null)) {
out.add(((last + "_") + now));
}
last = now;
}
}
out.add(("" + count));
return out.toArray();
}
split(above, below) {
if (((this.line(above) != null) || (this.line(below) != null))) {
return false;
}
let h = this.line(((above + " ") + below));
return ((h != null) && (h._kind === "strong"));
}
static prepare = Words$prepare;
static skeleton = Words$skeleton;
static number = Words$number;
static letters = Words$letters;
static fold = Words$fold;
static space = Words$space;
static trim = Words$trim;
static own = Words$own;
static near = Words$near;
static cap = Words$cap;
static distance = Words$distance;
static english = Words$english;
static twin = Words$twin;
static alike = Words$alike;
static typo = Words$typo;
static watermark = Words$watermark;
static verb = Words$verb;
static name = Words$name;
}
function Words$prepare(list) {
let out = new Array(list.length).fill(null);
for (let i = 0; (i < list.length); i++) {
out[i] = Words$skeleton(list[i]);
}
return out;
}
function Words$skeleton(s) {
let t = s.toLowerCase();
let out = new $Text(t.length);
for (let i = 0; (i < t.length); ) {
let c = t.codePointAt(i);
i = (i + $C.charCount(c) | 0);
if (((!$C.isLetter(c) && !Words$number(c)) && ("%+@.\u20bd\u20ac$".indexOf($ch(c)) < 0))) {
continue;
}
let at = "0\u0430\u0432\u0441\u0435\u0451\u043d\u043a\u043c\u043e\u0440\u0442\u0445\u0443\u03c6\u03d5\u03bb\u0456\u0457\u0439\u044a".indexOf($ch(c));
if ((at >= 0)) {
out.append($ch("oabceehkmoptxy\u0444\u0444\u043bii\u0438\u044c".charCodeAt(at)));
}
else {
out.appendCodePoint(c);
}
}
return out.toString();
}
function Words$number(c) {
let kind = $C.getType(c);
return (((kind === 9) || (kind === 10)) || (kind === 11));
}
function Words$letters(t) {
let out = new $Text(t.length);
for (let i = 0; (i < t.length); ) {
let c = t.codePointAt(i);
i = (i + $C.charCount(c) | 0);
if ($C.isLetter(c)) {
out.appendCodePoint(c);
}
}
return out.toString();
}
function Words$fold(s) {
let out = null;
for (let i = 0; (i < s.length); i++) {
let c = s.charCodeAt(i);
let to = c;
if (((c >= 65) && (c <= 90))) {
to = ((c + 32 | 0) & 65535);
}
else {
if ((((((c === 1056) || (c === 1059)) || (c === 1041)) || (c === 1058)) || (c === 1043))) {
to = ((c + 32 | 0) & 65535);
}
else {
if (((c === 7300) || (c === 7301))) {
to = 1090;
}
}
}
if ((to === c)) {
continue;
}
if ((out == null)) {
out = $S.chars(s);
}
out[i] = to;
}
return ((out == null) ? s : $S.of(out));
}
function Words$space(c) {
return (((((((((((c === 32) || ((c >= 9) && (c <= 13))) || (c === 160)) || (c === 5760)) || ((c >= 8192) && (c <= 8202))) || (c === 8232)) || (c === 8233)) || (c === 8239)) || (c === 8287)) || (c === 12288)) || (c === 65279));
}
function Words$trim(s) {
let a = 0;
let b = s.length;
while (((a < b) && Words$space(s.charCodeAt(a)))) {
a++;
}
while (((b > a) && Words$space(s.charCodeAt((b - 1 | 0))))) {
b--;
}
return s.substring(a, b);
}
function Words$own(folded) {
for (let $a6 = Words$OWN, $i6 = 0; $i6 < $a6.length; $i6++) {
let x = $a6[$i6];
if (folded.includes(x)) {
return true;
}
}
return folded.endsWith("t.me");
}
function Words$near(text, key) {
if (text.includes(key)) {
return true;
}
let n = key.length;
if ((((n < 7) || (text.length < (n - 1 | 0))) || ((n < 9) && (text.indexOf($ch(key.charCodeAt(0))) < 0)))) {
return false;
}
let row = new Int32Array((n + 1 | 0));
let prev = new Int32Array((n + 1 | 0));
for (let j = 0; (j <= n); j++) {
prev[j] = j;
}
for (let i = 1; (i <= text.length); i++) {
let c = text.charCodeAt((i - 1 | 0));
row[0] = 0;
for (let j = 1; (j <= n); j++) {
row[j] = Math.min((prev[j - 1 | 0] + ((c === key.charCodeAt((j - 1 | 0))) ? 0 : 1) | 0), (Math.min(prev[j], row[j - 1 | 0]) + 1 | 0));
}
if ((row[n] <= ((n >= 11) ? 2 : 1))) {
return true;
}
let swap = row;
row = prev;
prev = swap;
}
return false;
}
function Words$cap(kind) {
switch (kind) {
case "brand":
case "strong":
return 3;
case "bot":
return 2;
case "site":
case "action":
return 1.5;
case "topic":
return 1.6;
default:
return 0.5;
}
}
function Words$distance(a, b) {
let n = b.length;
let prev = new Int32Array((n + 1 | 0));
for (let j = 0; (j <= n); j++) {
prev[j] = j;
}
for (let i = 1; (i <= a.length); i++) {
let row = new Int32Array((n + 1 | 0));
row[0] = i;
for (let j = 1; (j <= n); j++) {
row[j] = Math.min((prev[j - 1 | 0] + ((a.charCodeAt((i - 1 | 0)) === b.charCodeAt((j - 1 | 0))) ? 0 : 1) | 0), (Math.min(prev[j], row[j - 1 | 0]) + 1 | 0));
}
prev = row;
}
return prev[n];
}
function Words$english(folded) {
if (Words$ENGLISH.contains(folded)) {
return true;
}
let n = folded.length;
for (let w of Words$ENGLISH) {
if (((w.length > n) && w.includes(folded))) {
return true;
}
if ((((n >= 6) && ((Math.abs((w.length - n | 0)) | 0) < 2)) && (Words$distance(folded, w) <= 1))) {
return true;
}
}
return false;
}
function Words$twin(s) {
let own = 0;
for (let i = 0; (i < s.length); i++) {
if (($C.isLetter(s.charCodeAt(i)) && ("ABCEHKMOPTXYaceokpxyu".indexOf($ch(s.charCodeAt(i))) < 0))) {
own++;
}
}
return (own < 2);
}
function Words$alike(a, b) {
return ((a.includes(b) || b.includes(a)) || (Words$distance(a, b) <= (Math.max(a.length, b.length) * 0.4)));
}
function Words$typo(a, b) {
let longest = Math.max(a.length, b.length);
return ((Math.imul((Math.abs((a.length - b.length | 0)) | 0), 3) <= longest) && (Math.imul(Words$distance(a, b), 3) <= longest));
}
function Words$watermark(folded, handles) {
if ((Words$distance(folded, "tiktok") <= 2)) {
return true;
}
for (let h of handles) {
if (Words$alike(h, folded)) {
return true;
}
}
return false;
}
function Words$verb(t) {
if ((t.length > 24)) {
return null;
}
let parts = $S.split(t, "[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]+");
if ((parts.length > 3)) {
return null;
}
let first = Words$skeleton(parts[0]);
if (((first.length < 5) || Words$NOUNS.contains(first))) {
return null;
}
for (let $a7 = Words$VERB, $i7 = 0; $i7 < $a7.length; $i7++) {
let end = $a7[$i7];
if (first.endsWith(end)) {
return new Words_Hit("action", "", 1, Words$skeleton(t));
}
}
return null;
}
function Words$name(s) {
let n = s.length;
if (((n < 4) || (n > 14))) {
return false;
}
for (let i = 0; (i < n); i++) {
let c = s.charCodeAt(i);
let letter = (((c >= 65) && (c <= 90)) || ((c >= 97) && (c <= 122)));
if ((!letter && ((i === 0) || ((!((c >= 48) && (c <= 57)) && (c !== 46)) && (c !== 45))))) {
return false;
}
}
return true;
}
class Speech_Cue {
constructor(start, end, text) {
this._start = 0;
this._end = 0;
this._text = null;
this._start = start;
this._end = end;
this._text = text;
}
}
class Speech_Model {
constructor(table) {
this._base = 0;
this._weights = new $HashMap();
let rows = $S.split(table, "\n");
this._base = $S.real($S.trim(rows[0]));
for (let i = 1; (i < rows.length); i++) {
let at = rows[i].lastIndexOf($ch(32));
if ((at > 0)) {
this._weights.put(rows[i].substring(0, at), $f($S.real($S.trim(rows[i].substring((at + 1 | 0))))));
}
}
}
score$String(text) {
let words = Speech$words(text);
if (words.isEmpty()) {
return (-5);
}
let seen = new $HashMap();
for (let i = 0; (i < words.size()); i++) {
this.add(seen, words.get(i));
if ((i > 0)) {
this.add(seen, ((words.get((i - 1 | 0)) + "_") + words.get(i)));
}
}
let sum = (this._base + (Speech$SITE.matcher(text.toLowerCase()).find() ? 3 : 0));
for (let w of seen.values()) {
sum = (sum + w);
}
return sum;
}
score$Iterable(tokens) {
let sum = this._base;
for (let t of tokens) {
let w = this._weights.get(t);
if ((w != null)) {
sum = (sum + w);
}
}
return sum;
}
add(seen, key) {
let w = this._weights.get(key);
if ((w != null)) {
seen.put(key, w);
}
}
}
class Speech_Window {
constructor(start, end, score) {
this._start = 0;
this._end = 0;
this._score = 0;
this._start = start;
this._end = end;
this._score = score;
}
}
class Speech {
constructor(cues, model) {
this._cues = null;
this._windows = new $List();
this._cues = cues;
for (let i = 0; ((i < cues.size()) && (model != null)); i++) {
let text = new $Text();
for (let j = i; (j < Math.min((i + 3 | 0), cues.size())); j++) {
let c = cues.get(j);
if (((j > i) && (((c._start - cues.get((j - 1 | 0))._end) > 1.2) || ((c._end - cues.get(i)._start) > 8)))) {
break;
}
text.append(((j > i) ? " " : "")).append(c._text);
this._windows.add(new Speech_Window(cues.get(i)._start, c._end, model.score$String(text.toString())));
}
}
}
promo(start, end) {
let top = (-4);
for (let w of this._windows) {
let both = (Math.min((end + 0.4), w._end) - Math.max((start - 0.4), w._start));
if (((both >= ((w._end - w._start) * 0.6)) && (w._score > top))) {
top = w._score;
}
}
return Math.min(4, top);
}
talk(start, end) {
let sum = 0;
for (let c of this._cues) {
sum = (sum + Math.max(0, (Math.min(end, c._end) - Math.max(start, c._start))));
}
return (sum / Math.max(0.1, (end - start)));
}
static words = Speech$words;
static parse = Speech$parse;
static seconds = Speech$seconds;
}
function Speech$words(text) {
let out = new $List();
let word = new $Text();
let s = (text.toLowerCase() + " ");
for (let i = 0; (i < s.length); i++) {
let c = ((s.charCodeAt(i) === 1105) ? 1077 : s.charCodeAt(i));
if (((((((((c >= 97) && (c <= 122)) || ((c >= 48) && (c <= 57))) || ((c >= 1072) && (c <= 1103))) || (c === 1110)) || (c === 1111)) || (c === 1108)) || (c === 1169))) {
word.append($ch(c));
continue;
}
if (((word.length() > 1) || ((word.length() === 1) && $C.isDigit(word.charAt(0))))) {
out.add(((word.length() > 5) ? word.substring(0, 5) : word.toString()));
}
word.setLength(0);
}
return out;
}
function Speech$parse(file) {
let out = new $List();
let from = (-1);
let to = 0;
let text = new $Text();
for (let $a8 = $S.split((file + "\n\n"), "\r?\n", (-1)), $i8 = 0; $i8 < $a8.length; $i8++) {
let line = $a8[$i8];
let m = Speech$TIME.matcher($S.trim(line));
if ((m.matches() || ($S.trim(line).length === 0))) {
if ((((from >= 0) && (to > from)) && (text.length() > 0))) {
out.add(new Speech_Cue(from, to, text.toString()));
}
from = (-1);
text.setLength(0);
if (m.matches()) {
from = Speech$seconds(m, 1);
to = Speech$seconds(m, 5);
}
}
else {
if ((from >= 0)) {
text.append(((text.length() === 0) ? "" : " ")).append($S.trim($S.replaceAll(line, "<[^>]*>", "")));
}
}
}
return out;
}
function Speech$seconds(m, g) {
return (((((m.group(g) == null) ? 0 : Math.imul($S.int(m.group(g)), 3600)) + Math.imul($S.int(m.group((g + 1 | 0))), 60) | 0) + $S.int(m.group((g + 2 | 0))) | 0) + ($S.int(m.group((g + 3 | 0))) / 1000));
}
class Montage_Find {
constructor() {
this._from = 0;
this._to = 0;
this._head = false;
this._tail = false;
this._votes = 0;
this._quiet = 0;
this._fill0 = 0;
this._loose0 = 0;
this._fill1 = 0;
this._loose1 = 0;
this._x0 = 0;
this._y0 = 0;
this._y1 = 0;
this._match = 0;
this._before = 0;
this._after = 0;
this._inside = 0;
this._life = 0;
this._scenes = 0;
this._chain = false;
this._resumed = false;
this._returned = false;
this._told = false;
this._exact = false;
this._paused = false;
this._sum = 0;
this._live = false;
this._kin = 0;
this._under0 = 0;
this._under1 = 0;
this._idle = 0;
this._drift = 0;
this._fore = 0;
this._snap = 0;
this._late = 0;
this._outer = false;
this._area0 = 1;
this._area1 = 1;
this._x1 = 40;
this._gap = 1;
this._step = 1;
this._gain = 1;
this._tones = new Int32Array(64);
}
length() {
return ((this._to - this._from | 0) / 30);
}
strong() {
let area = Math.min(this._area0, this._area1);
return ((((((this._quiet >= 0.85) && (this._inside <= 0.03)) && (area >= 0.05)) && (area <= 0.7)) && (((this._gap < 0.3) || this._head) || this._tail)) && ((this._to - this._from | 0) >= 45));
}
}
class Montage_Style {
constructor(frames) {
this._rest = null;
this._moved = null;
this._tones = null;
this._cells = 0;
this._rest = new Float64Array(Math.max(1, (frames / 30 | 0)));
this._tones = new Array(this._rest.length).fill(null);
this._moved = new Array(this._rest.length).fill(null);
this._rest.fill((-1));
}
learn(film, from, to, total) {
for (let s = ((from + 29 | 0) / 30 | 0); ((s < this._rest.length) && (Math.imul(s, 30) < to)); s++) {
if (((this._rest[s] >= 0) || (((Math.imul(s, 30) + 60 | 0) > to) && (to < total)))) {
continue;
}
let ref = film(Math.min((to - 1 | 0), (Math.imul(s, 30) + 30 | 0)));
let gone = new Int32Array(ref.length);
for (let t = Math.imul(s, 30); (t < (Math.imul(s, 30) + 60 | 0)); t = (t + 6 | 0)) {
let x = film(Math.min((to - 1 | 0), t));
for (let c = 0; (c < gone.length); c++) {
gone[c] |= Montage$differs(x[c], ref[c], Montage$STILL);
}
}
this._cells = gone.length;
this._rest[s] = (this._cells - Montage$sum(gone) | 0);
this._moved[s] = new BigInt64Array(((this._cells / 64 | 0) + 1 | 0));
for (let c = 0; (c < this._cells); c++) {
this._moved[s][c / 64 | 0] |= BigInt.asIntN(64, BigInt(gone[c]) << BigInt(c & 63));
}
Montage$tones(film(Math.min((to - 1 | 0), (Math.imul(s, 30) + 15 | 0))), null, (this._tones[s] = new Int32Array(64)));
}
}
rate(f) {
let a = ((f._from / 30 | 0) - 1 | 0);
let b = ((f._to / 30 | 0) + 1 | 0);
let n = 0;
let usual = 0;
let both = 0;
let there = new Int32Array(64);
let ever = new BigInt64Array(((this._cells / 64 | 0) + 1 | 0));
for (let s = 0; (s < this._rest.length); s++) {
if ((((s >= a) && (s <= b)) || (this._rest[s] < 0))) {
continue;
}
usual = (usual + this._rest[s]);
for (let i = 0; (i < ever.length); i++) {
ever[i] |= this._moved[s][i];
}
for (let k = 0; (k < 64); k++) {
there[k] += this._tones[s][k];
}
n++;
}
if ((n < 4)) {
return new Float64Array(2);
}
let x = Math.max(1, Montage$sum(f._tones));
let y = Math.max(1, Montage$sum(there));
for (let k = 0; (k < 64); k++) {
both = (both + Math.min((f._tones[k] / x), (there[k] / y)));
}
let live = 0;
for (let $a9 = ever, $i9 = 0; $i9 < $a9.length; $i9++) {
let i = $a9[$i9];
live = (live + $bits(i) | 0);
}
let always = ((live < (this._cells / 10 | 0)) ? 0 : (this._cells - live | 0));
return Float64Array.of((((usual / n) - always) / (this._cells - always | 0)), (1 - both));
}
}
class Montage_Patch {
constructor() {
this._x0 = 0;
this._y0 = 0;
this._x1 = 0;
this._y1 = 0;
this._inside = 0;
this._outside = 0;
this._own = null;
}
fill() {
return (this._inside / Math.max(1, Math.imul((this._x1 - this._x0 | 0), (this._y1 - this._y0 | 0))));
}
}
class Montage_Veil {
constructor() {
this._look = null;
this._share = 0;
this._gain = 1;
}
}
class Montage {
constructor(film, from, to, head, tail) {
this._film = null;
this._from = 0;
this._to = 0;
this._cells = 0;
this._rows = 0;
this._head = false;
this._tail = false;
this._film = film;
this._from = from;
this._to = to;
this._head = head;
this._tail = tail;
this._cells = film(from).length;
this._rows = (this._cells / 40 | 0);
}
at$1(mark) {
return this._film(Math.max(this._from, Math.min((this._to - 1 | 0), mark)));
}
at$2(start, end) {
let a = Math.max(this._from, ($round((start * 30)) | 0));
let b = Math.min(this._to, ($round((end * 30)) | 0));
let out = new $List();
if (((b - a | 0) < 33)) {
return out;
}
let first = (this._head && (a <= (this._from + 6 | 0)));
let last = (this._tail && (b >= (this._to - 12 | 0)));
let f = new Montage_Find();
f._head = first;
f._tail = last;
f._from = (first ? this._from : a);
f._to = (last ? this._to : b);
f._told = true;
if (this.signs(f)) {
out.add(f);
}
for (let x of this.measure$7(a, b, first, last, new Int32Array(this._cells), 0, out)) {
Montage$add(out, x);
}
return out;
}
find() {
let n = ((this._to - this._from | 0) / 3 | 0);
let out = new $List();
if ((n < 14)) {
return out;
}
let began = new Int32Array(this._cells);
let ref = this.at$1((this._from + 1 | 0)).slice();
let runs = new Int32Array(Math.imul(this._cells, 12));
let size = 0;
for (let g = 1; (g <= n); g++) {
let x = ((g < n) ? this.at$1(((this._from + Math.imul(g, 3) | 0) + 1 | 0)) : null);
for (let c = 0; (c < this._cells); c++) {
if (((x != null) && (Montage$differs(x[c], ref[c], Montage$STILL) === 0))) {
continue;
}
let s = began[c];
let length = (g - s | 0);
if ((((((length >= 12) && (length <= 220)) && !((s === 0) && (x == null))) && !((s === 0) && !this._head)) && !((x == null) && !this._tail))) {
if (((size + 3 | 0) > runs.length)) {
runs = $resize(runs, Math.imul(runs.length, 2));
}
runs[size++] = s;
runs[size++] = g;
runs[size++] = c;
}
if ((x == null)) {
continue;
}
began[c] = g;
ref[c] = x[c];
}
}
for (let p of this.peaks(runs, size, n)) {
this.measure$5(out, p, runs, size, n);
}
this.resume(out);
this.chain(out);
this.returned(out, n);
let jump = this.jumps();
this.swapped(out, jump);
for (let f of $List.from(out)) {
if ((f._idle > 0.7)) {
this.tight(out, f);
}
}
this.outer(out, jump);
return out;
}
tight(all, f) {
let o = new Montage_Find();
o._head = f._head;
o._tail = f._tail;
o._returned = f._returned;
o._from = (f._head ? f._from : this.shown(f, true));
o._to = (f._tail ? f._to : this.shown(f, false));
if ((((((((o._from - f._from | 0) + f._to | 0) - o._to | 0) >= 9) && ((o._to - o._from | 0) >= 33)) && !Montage$known(all, o)) && this.signs(o))) {
all.add(o);
}
}
shown(f, left) {
let clean = this.at$1((left ? (f._from - 1 | 0) : f._to));
let own = this.cover(clean, f);
let total = Montage$sum(own);
let a = (left ? f._from : (f._to - 1 | 0));
let dir = (left ? 1 : (-1));
for (let t = a; (t !== ((f._from + f._to | 0) / 2 | 0)); t = (t + dir | 0)) {
let x = this.at$1(t);
let gone = 0;
for (let c = 0; (c < this._cells); c++) {
gone = (gone + (own[c] & Montage$differs(x[c], clean[c], Montage$CHANGE)) | 0);
}
if ((Math.imul(gone, 8) >= total)) {
return (left ? t : (t + 1 | 0));
}
}
return (left ? f._from : f._to);
}
returned(all, n) {
let ref = this.at$1((this._from + 1 | 0)).slice();
let began = new Int32Array(this._cells);
let look = $rows(5, this._cells, Int32Array);
let left = $rows(5, this._cells, Int32Array);
let runs = new Int32Array(Math.imul(this._cells, 6));
let size = 0;
for (let k = 0; (k < 5); k++) {
left[k].fill((-1));
}
for (let g = 1; (g < n); g++) {
let x = this.at$1(((this._from + Math.imul(g, 3) | 0) + 1 | 0));
for (let c = 0; (c < this._cells); c++) {
let moved = (Montage$differs(x[c], ref[c], Montage$STILL) !== 0);
let still = (g - began[c] | 0);
if ((!moved && (still === 3))) {
for (let k = 0; ((k < 5) && (left[k][c] >= 0)); k++) {
let s = left[k][c];
let length = (began[c] - s | 0);
if ((length > 220)) {
break;
}
if (((length < 12) || (Montage$differs(x[c], look[k][c], Montage$LOOSE) !== 0))) {
continue;
}
if (((size + 3 | 0) > runs.length)) {
runs = $resize(runs, Math.imul(runs.length, 2));
}
runs[size++] = s;
runs[size++] = began[c];
runs[size++] = c;
break;
}
}
if (!moved) {
continue;
}
if ((still >= 10)) {
for (let k = 4; (k > 0); k--) {
look[k][c] = look[k - 1 | 0][c];
left[k][c] = left[k - 1 | 0][c];
}
look[0][c] = ref[c];
left[0][c] = g;
}
began[c] = g;
ref[c] = x[c];
}
}
for (let p of this.peaks(runs, size, n)) {
for (let $a10 = Int32Array.of(2, 10), $i10 = 0; $i10 < $a10.length; $i10++) {
let entry = $a10[$i10];
let own = new Int32Array(this._cells);
for (let i = 0; (i < size); i = (i + 3 | 0)) {
if ((((runs[i] >= (p[0] - entry | 0)) && (runs[i] <= (p[0] + 2 | 0))) && ((Math.abs((runs[i + 1 | 0] - p[1] | 0)) | 0) <= 2))) {
own[runs[i + 2 | 0]] = 1;
}
}
if (((entry === 10) && (Montage$sum(own) < (p[2] * 1.2)))) {
break;
}
let f = new Montage_Find();
f._returned = true;
f._votes = (p[2] / this._cells);
f._from = this.change(((this._from + Math.imul(p[0], 3) | 0) + 1 | 0), Math.imul(entry, 3), own, true);
f._to = this.change(((this._from + Math.imul(p[1], 3) | 0) + 1 | 0), 6, own, false);
if (((((f._to - f._from | 0) >= 33) && !Montage$known(all, f)) && this.signs(f))) {
all.add(f);
}
}
}
}
change(near, wide, own, on) {
let clean = this.at$1((on ? ((near - wide | 0) - 1 | 0) : ((near + wide | 0) + 1 | 0)));
let total = Montage$sum(own);
for (let k = (-wide | 0); (k <= 6); k++) {
let t = (on ? (near + k | 0) : (near - k | 0));
let x = this.at$1(t);
let gone = 0;
for (let c = 0; (c < this._cells); c++) {
gone = (gone + (own[c] & Montage$differs(x[c], clean[c], Montage$CHANGE)) | 0);
}
if ((Math.imul(gone, 8) >= total)) {
return (on ? t : (t + 1 | 0));
}
}
return near;
}
swapped(all, jump) {
let n = (this._to - this._from | 0);
let least = (this._cells / 25 | 0);
let ends = new $List();
for (let t = 2; ((t + 2 | 0) < n); t++) {
if ((((jump[t] >= least) && (jump[t] >= jump[t + 1 | 0])) && Montage$calmer(jump, (t + 4 | 0), (t + 13 | 0), jump[t], 3))) {
ends.add((t + 1 | 0));
}
}
for (let t = 2; ((t + 2 | 0) < n); t++) {
if ((((jump[t] < least) || (jump[t] < jump[t - 1 | 0])) || !Montage$calmer(jump, (t - 13 | 0), (t - 4 | 0), jump[t], 3))) {
continue;
}
let clean = this.at$1(((this._from + t | 0) - 1 | 0));
for (let e of ends) {
if (((e - t | 0) < 36)) {
continue;
}
if (((e - t | 0) > 660)) {
break;
}
let gap = this.count(clean, this.at$1((this._from + e | 0)), Montage$LOOSE, (this._cells / 8 | 0));
if (((gap >= (this._cells / 8 | 0)) || (this.count(clean, this.at$1((this._from + ((t + e | 0) / 2 | 0) | 0)), Montage$CHANGE, least) < least))) {
continue;
}
let f = new Montage_Find();
f._from = (this._from + t | 0);
f._to = (this._from + e | 0);
f._from = this.near(f, true, 0.1);
f._to = this.near(f, false, 0.1);
f._gap = (gap / this._cells);
if (((((f._to - f._from | 0) >= 33) && !Montage$known(all, f)) && this.signs(f))) {
all.add(f);
}
break;
}
}
}
jumps() {
let jump = new Int32Array((this._to - this._from | 0));
for (let t = 1; ((t + 1 | 0) < jump.length); t++) {
jump[t] = this.count(this.at$1(((this._from + t | 0) - 1 | 0)), this.at$1(((this._from + t | 0) + 1 | 0)), Montage$CHANGE, this._cells);
}
return jump;
}
outer(all, jump) {
let n = (this._to - this._from | 0);
for (let t = 2; ((t + 2 | 0) < n); t++) {
let first = (this._head && (t < 300));
let last = (this._tail && (t > (n - 300 | 0)));
if (((((((!first && !last) || (jump[t] < (this._cells / 2 | 0))) || (jump[t] < jump[t - 1 | 0])) || (jump[t] <= jump[t + 1 | 0])) || !Montage$calmer(jump, (t - 13 | 0), (t - 4 | 0), jump[t], 2)) || !Montage$calmer(jump, (t + 4 | 0), (t + 13 | 0), jump[t], 2))) {
continue;
}
let cut = (this._from + ((this.count(this.at$1(((this._from + t | 0) - 1 | 0)), this.at$1((this._from + t | 0)), Montage$CHANGE, this._cells) >= this.count(this.at$1((this._from + t | 0)), this.at$1(((this._from + t | 0) + 1 | 0)), Montage$CHANGE, this._cells)) ? t : (t + 1 | 0)) | 0);
for (let $a11 = Uint8Array.of(false, true), $i11 = 0; $i11 < $a11.length; $i11++) {
let end = $a11[$i11];
if ((end ? !last : !first)) {
continue;
}
let f = new Montage_Find();
f._head = !end;
f._tail = end;
f._outer = true;
f._from = (end ? cut : this._from);
f._to = (end ? this._to : cut);
if (((((f._to - f._from | 0) >= 33) && !Montage$known(all, f)) && this.signs(f))) {
all.add(f);
}
}
}
}
rough() {
let out = new Array((this._to - this._from | 0)).fill(null);
let high = Math.max(1, (this._rows / 4 | 0));
let last = null;
for (let t = this._from; (t < this._to); t++) {
let x = this.at$1(t);
if ((x === last)) {
out[t - this._from | 0] = out[(t - this._from | 0) - 1 | 0];
continue;
}
last = x;
let d = new Int8Array(Math.imul(Math.imul(10, high), 3));
for (let y = 0; (y < high); y++) {
for (let k = 0; (k < 10); k++) {
let r = 0;
let g = 0;
let b = 0;
let size = 0;
for (let dy = 0; ((dy < 4) && ((Math.imul(y, 4) + dy | 0) < this._rows)); dy++) {
let c = (Math.imul((Math.imul(y, 4) + dy | 0), 40) + Math.imul(k, 4) | 0);
let four = (((x[c] + x[c + 1 | 0] | 0) + x[c + 2 | 0] | 0) + x[c + 3 | 0] | 0);
r = (r + (four >>> 20 | 0) | 0);
g = (g + ((four >>> 10 | 0) & 1023) | 0);
b = (b + (four & 1023) | 0);
size = (size + 4 | 0);
}
let i = Math.imul((Math.imul(y, 10) + k | 0), 3);
d[i] = ((r / size | 0) << 24 >> 24);
d[i + 1 | 0] = ((g / size | 0) << 24 >> 24);
d[i + 2 | 0] = ((b / size | 0) << 24 >> 24);
}
}
out[t - this._from | 0] = d;
}
return out;
}
resume(all) {
let d = this.rough();
let n = d.length;
let size = d[0].length;
let ago = new Float64Array(n);
let ahead = new Float64Array(n);
for (let t = 0; (t < n); t++) {
ago[t] = ((t < 20) ? 0 : (Montage$apart(d[t], d[t - 20 | 0], 2147483647) / size));
ahead[t] = (((t + 20 | 0) >= n) ? 0 : (Montage$apart(d[t], d[t + 20 | 0], 2147483647) / size));
}
let tiny = new Array(n).fill(null);
for (let t = 0; (t < n); t++) {
tiny[t] = (((t > 0) && (d[t] === d[t - 1 | 0])) ? tiny[t - 1 | 0] : Montage$tiny(d[t]));
}
let pairs = new $List();
for (let i = 20; (i < (n - 36 | 0)); i++) {
if ((ago[i] < 3)) {
continue;
}
let limit = Math.min(3.5, (ago[i] * 0.4));
for (let j = (i + 36 | 0); ((j < (n - 20 | 0)) && (j <= (i + 450 | 0))); j++) {
if ((ahead[j] < 3)) {
continue;
}
let most = Math.min(limit, (ahead[j] * 0.4));
let p = tiny[i];
let q = tiny[j];
let sum = 0;
for (let k = 0; (k < p.length); k++) {
sum = (sum + (Math.abs((p[k] - q[k] | 0)) | 0) | 0);
}
if ((sum > (most * size))) {
continue;
}
let g = (Montage$apart(d[i], d[j], $int((most * size))) / size);
if ((g > most)) {
continue;
}
pairs.add(Float64Array.of((Math.min(ago[i], ahead[j]) / (g + 0.4)), i, j, g));
}
}
pairs.sort(((a, b) => $cmp(b[0], a[0])));
let kept = new $List();
let room = (6 + (n / 300 | 0) | 0);
for (let p of pairs) {
let i = $int(p[1]);
let j = $int(p[2]);
let old = false;
for (let k of kept) {
old = (old | (((Math.abs((k[0] - i | 0)) | 0) < 12) && ((Math.abs((k[1] - j | 0)) | 0) < 12)));
}
if (old) {
continue;
}
let same = 0;
let count = 0;
for (let t = (i + 5 | 0); (t < (j - 3 | 0)); t = (t + 5 | 0), count++) {
if ((Montage$apart(d[t], d[i], $int((Math.max(3, (p[3] * 2.5)) * size))) <= (Math.max(3, (p[3] * 2.5)) * size))) {
same++;
}
}
kept.add(Int32Array.of(i, j));
if ((kept.size() > Math.imul(room, 6))) {
break;
}
if ((same > (count * 0.12))) {
continue;
}
for (let f of all) {
old = (old | (((Math.abs((((f._from - this._from | 0) - i | 0) - 1 | 0)) | 0) < 9) && ((Math.abs(((f._to - this._from | 0) - j | 0)) | 0) < 9)));
}
if (old) {
continue;
}
let fresh = false;
for (let f of this.measure$7(((this._from + i | 0) + 1 | 0), (this._from + j | 0), false, false, new Int32Array(this._cells), 0, all)) {
if ((f._gap === 1)) {
continue;
}
f._resumed = (fresh = true);
Montage$add(all, f);
}
if ((fresh && ((--room) === 0))) {
break;
}
}
}
chain(all) {
for (let round = 0, begin = 0; (round < 3); round++) {
let fresh = new $List();
for (let i = 0; (i < all.size()); i++) {
for (let j = 0; (j < all.size()); j++) {
let a = all.get(i);
let b = all.get(j);
if (((((((i < begin) && (j < begin)) || (i === j)) || ((Math.abs((b._from - a._to | 0)) | 0) > 15)) || ((b._to - a._from | 0) > 660)) || (b._to <= a._to))) {
continue;
}
let old = false;
for (let f of all) {
old = (old | (((Math.abs((f._from - a._from | 0)) | 0) < 9) && ((Math.abs((f._to - b._to | 0)) | 0) < 9)));
}
for (let f of fresh) {
old = (old | (((Math.abs((f._from - a._from | 0)) | 0) < 9) && ((Math.abs((f._to - b._to | 0)) | 0) < 9)));
}
if (old) {
continue;
}
if (((!a._head && !b._tail) && (this.moved$3(this.at$1((a._from - 1 | 0)), this.at$1(b._to), Montage$LOOSE) > 0.35))) {
continue;
}
for (let u of this.measure$7(a._from, b._to, a._head, b._tail, new Int32Array(this._cells), Math.min(a._votes, b._votes), fresh)) {
if ((((!a._head && !b._tail) && ((u._gap > 0.15) || (u._gap > (Math.min(a._gap, b._gap) - 0.02)))) || (u._quiet < 0.3))) {
continue;
}
u._chain = true;
Montage$add(fresh, u);
}
}
}
begin = all.size();
all.addAll(fresh);
if ((fresh.isEmpty() || (all.size() > 400))) {
return;
}
}
}
peaks(runs, size, n) {
let count = new $HashMap();
for (let i = 0; (i < size); i = (i + 3 | 0)) {
count.computeIfAbsent(((runs[i] << 13) | runs[i + 1 | 0]), ((k) => new Int32Array(1)))[0]++;
}
let all = new $List();
let least = Math.max(24, (Math.imul(this._cells, 4) / 100 | 0));
for (let e of count.entrySet()) {
if ((e.getValue()[0] < 4)) {
continue;
}
let s = (e.getKey() >> 13);
let t = (e.getKey() & 8191);
let sum = 0;
for (let ds = (-2); (ds <= 2); ds++) {
for (let dt = (-2); (dt <= 2); dt++) {
if ((((s + ds | 0) < 0) || ((t + dt | 0) < 0))) {
continue;
}
let v = count.get((((s + ds | 0) << 13) | (t + dt | 0)));
if ((v != null)) {
sum = (sum + v[0] | 0);
}
}
}
if ((sum >= least)) {
all.add(Int32Array.of(s, t, sum, e.getValue()[0]));
}
}
all.sort(((a, b) => ((b[2] !== a[2]) ? (b[2] - a[2] | 0) : ((b[3] !== a[3]) ? (b[3] - a[3] | 0) : ((a[0] !== b[0]) ? (a[0] - b[0] | 0) : (a[1] - b[1] | 0))))));
let out = new $List();
for (let p of all) {
let old = false;
for (let q of out) {
if ((((Math.abs((p[0] - q[0] | 0)) | 0) <= 4) && ((Math.abs((p[1] - q[1] | 0)) | 0) <= 4))) {
old = true;
break;
}
}
if (!old) {
out.add(p);
}
if ((out.size() >= (40 + (n / 10 | 0) | 0))) {
break;
}
}
return out;
}
measure$5(out, p, runs, size, n) {
let voted = new Int32Array(this._cells);
for (let i = 0; (i < size); i = (i + 3 | 0)) {
if ((((Math.abs((runs[i] - p[0] | 0)) | 0) <= 2) && ((Math.abs((runs[i + 1 | 0] - p[1] | 0)) | 0) <= 2))) {
voted[runs[i + 2 | 0]] = 1;
}
}
for (let f of this.measure$7(((this._from + Math.imul(p[0], 3) | 0) + 1 | 0), ((p[1] === n) ? this._to : ((this._from + Math.imul(p[1], 3) | 0) + 1 | 0)), (p[0] === 0), (p[1] === n), voted, (p[2] / this._cells), out)) {
Montage$add(out, f);
}
}
measure$7(a, b, head, tail, voted, votes, old) {
let deep = Math.min(28, ((b - a | 0) / 3 | 0));
let calm = this.calm((head ? a : (a + deep | 0)), (tail ? (b - 1 | 0) : (b - deep | 0)));
let live = this.live(calm, voted, a, b);
let pair = ((head || tail) ? null : this.comeback(a, b, deep));
let out = new $List();
for (let $a12 = ((live === calm) ? [calm] : [calm, live]), $i12 = 0; $i12 < $a12.length; $i12++) {
let rest = $a12[$i12];
for (let $a13 = Montage$KEEP, $i13 = 0; $i13 < $a13.length; $i13++) {
let keep = $a13[$i13];
let f = this.measure$8(a, b, head, tail, deep, rest, keep, pair);
if ((f == null)) {
continue;
}
f._votes = votes;
f._live = (rest !== calm);
if (((Montage$known(old, f) || Montage$known(out, f)) || !this.signs(f))) {
continue;
}
out.add(f);
this.snug(f, old, out);
}
}
return out;
}
snug(f, old, out) {
let o = new Montage_Find();
o._head = f._head;
o._tail = f._tail;
o._live = f._live;
o._votes = f._votes;
o._from = (f._head ? f._from : this.near(f, true, 0.35));
o._to = (f._tail ? f._to : this.near(f, false, 0.35));
if (((((((((o._from - f._from | 0) + f._to | 0) - o._to | 0) >= 2) && ((o._to - o._from | 0) >= 33)) && !Montage$known(old, o)) && !Montage$known(out, o)) && this.signs(o))) {
out.add(o);
}
}
measure$8(a, b, head, tail, deep, calm, keep, pair) {
let f = new Montage_Find();
f._head = head;
f._tail = tail;
f._from = (head ? this._from : (this.edge(a, deep, (-1), calm, keep) + 1 | 0));
f._to = (tail ? this._to : this.edge((b - 1 | 0), deep, 1, calm, keep));
if (((f._to - f._from | 0) < 33)) {
return null;
}
if (!head) {
f._from = this.near(f, true, 0.1);
}
if (!tail) {
f._to = this.near(f, false, 0.1);
}
if (((f._to - f._from | 0) < 33)) {
return null;
}
if (((pair != null) && (pair[3] >= (Math.min(this.foreign(this.at$1((f._from - 1 | 0)), a, b, deep), this.foreign(this.at$1(f._to), a, b, deep)) * 0.5)))) {
f._gap = (pair[2] / this._cells);
f._from = (pair[0] + 1 | 0);
f._to = pair[1];
f._from = this.near(f, true, 0.1);
f._to = this.near(f, false, 0.1);
}
return f;
}
signs(f) {
let head = f._head;
let tail = f._tail;
let ad = this.at$1(((f._from + f._to | 0) / 2 | 0));
let first = (head ? null : this.veil(this.at$1((f._from - 1 | 0)), ad));
let last = (tail ? null : this.veil(this.at$1(f._to), ad));
let left = (head ? null : this.plate(first._look, f));
let right = (tail ? null : this.plate(last._look, f));
if ((first != null)) {
f._under0 = first._share;
f._gain = first._gain;
}
if ((last != null)) {
f._under1 = last._share;
if ((f._under1 > f._under0)) {
f._gain = last._gain;
}
}
if ((left != null)) {
f._area0 = (left._inside / this._cells);
f._fill0 = left.fill();
f._loose0 = (left._outside / this._cells);
}
if ((right != null)) {
f._area1 = (right._inside / this._cells);
f._fill1 = right.fill();
f._loose1 = (right._outside / this._cells);
}
let wait = Math.min(15, ((f._to - f._from | 0) / 4 | 0));
f._idle = Math.max((head ? 0 : this.idle(left._own, first._look, (f._from + wait | 0))), (tail ? 0 : this.idle(right._own, last._look, ((f._to - 1 | 0) - wait | 0))));
let main = ((left == null) ? right : (((right == null) || ((left._inside > 0) && ((left._inside + left._outside | 0) <= (right._inside + right._outside | 0)))) ? left : right));
if (((main == null) || (main._inside === 0))) {
return false;
}
f._x0 = main._x0;
f._y0 = main._y0;
f._x1 = main._x1;
f._y1 = main._y1;
if (((((left != null) && (right != null)) && (left._inside > 0)) && (right._inside > 0))) {
let w = (Math.min(left._x1, right._x1) - Math.max(left._x0, right._x0) | 0);
let h = (Math.min(left._y1, right._y1) - Math.max(left._y0, right._y0) | 0);
let both = (((w > 0) && (h > 0)) ? Math.imul(w, h) : 0);
let one = Math.imul((left._x1 - left._x0 | 0), (left._y1 - left._y0 | 0));
let two = Math.imul((right._x1 - right._x0 | 0), (right._y1 - right._y0 | 0));
f._match = (both / ((one + two) - both));
}
if ((!head && !tail)) {
f._step = (this.count(this.at$1((f._from - 1 | 0)), this.at$1(f._to), Montage$LOOSE, this._cells) / this._cells);
}
let own = main._own;
let rest = new Int32Array(this._cells);
for (let c = 0; (c < this._cells); c++) {
rest[c] = (1 - own[c] | 0);
}
this.still(f, own);
for (let t = (f._from + 10 | 0); (t < (f._to - 6 | 0)); t = (t + Math.max(6, ((f._to - f._from | 0) / 5 | 0)) | 0)) {
Montage$tones(this.at$1(t), own, f._tones);
}
f._before = (head ? (-1) : this.motion(rest, (f._from - 27 | 0), (f._from - 1 | 0)));
f._after = (tail ? (-1) : this.motion(rest, f._to, (f._to + 26 | 0)));
f._inside = this.motion(rest, (f._from + 8 | 0), (f._to - 5 | 0));
f._life = this.motion(own, (f._from + 8 | 0), (f._to - 5 | 0));
for (let t = (f._from + 18 | 0); (t < (f._to - 9 | 0)); t = (t + 3 | 0)) {
if ((this.moved$4(this.at$1(t), this.at$1((t - 9 | 0)), own, Montage$SHARP) < 0.35)) {
continue;
}
f._scenes++;
t = (t + 18 | 0);
}
if ((left != null)) {
f._kin = this.kin(this.at$1((f._from - 1 | 0)), this.at$1(Math.min((f._from + 15 | 0), ((f._from + f._to | 0) / 2 | 0))), own);
}
if ((left != null)) {
this.border(f, true, own, rest, first._look);
}
if ((right != null)) {
this.border(f, false, own, rest, last._look);
}
if (((left != null) && (right != null))) {
f._snap = (f._snap / 2);
}
return true;
}
border(f, left, own, rest, clean) {
let dir = (left ? 1 : (-1));
let in$ = (left ? f._from : (f._to - 1 | 0));
let half = ((f._to - f._from | 0) / 2 | 0);
let full = (Montage$sum(rest) < (this._cells / 10 | 0));
if (!full) {
f._drift = Math.max(f._drift, this.moved$4(this.at$1((in$ + dir | 0)), this.at$1((in$ + Math.imul(dir, Math.min(14, half)) | 0)), rest, Montage$LOOSE));
}
let before = this.at$1((in$ - dir | 0));
let after = this.at$1((in$ + dir | 0));
f._snap = (f._snap + Math.max(0, (this.moved$4(before, after, own, Montage$CHANGE) - (full ? 0 : this.moved$4(before, after, rest, Montage$CHANGE)))));
f._late = Math.max(f._late, this.idle(own, clean, (in$ + Math.imul(dir, Math.min(3, half)) | 0)));
if (full) {
return;
}
for (let k = 2; (k < 45); k = (k + 3 | 0)) {
let t = (in$ - Math.imul(dir, k) | 0);
if ((((t - 3 | 0) < this._from) || ((t + 3 | 0) >= this._to))) {
break;
}
let there = this.moved$4(this.at$1(t), this.at$1((t - Math.imul(3, dir) | 0)), own, Montage$CHANGE);
if ((there > f._fore)) {
f._fore = Math.max(f._fore, (there - (2 * this.moved$4(this.at$1(t), this.at$1((t - Math.imul(3, dir) | 0)), rest, Montage$CHANGE))));
}
}
}
idle(own, clean, mark) {
let x = this.at$1(mark);
let n = 0;
for (let c = 0; (c < this._cells); c++) {
n = (n + (own[c] & (1 - Montage$differs(x[c], clean[c], Montage$CHANGE) | 0)) | 0);
}
return (n / Math.max(1, Montage$sum(own)));
}
calm(a, b) {
let out = new Int32Array(this._cells);
let ref = this.at$1(((a + b | 0) / 2 | 0));
out.fill(1);
for (let t = a; (t <= b); t = (t + 3 | 0)) {
let x = this.at$1(t);
for (let c = 0; (c < this._cells); c++) {
out[c] &= (1 - Montage$differs(x[c], ref[c], Montage$STILL) | 0);
}
}
return out;
}
live(calm, voted, a, b) {
let ref = this.at$1(((a + b | 0) / 2 | 0));
let out = voted.slice();
for (let k = 14; (k <= 44); k = (k + 6 | 0)) {
for (let $a14 = Int32Array.of((a - k | 0), (b + k | 0)), $i14 = 0; $i14 < $a14.length; $i14++) {
let t = $a14[$i14];
if (((t < this._from) || (t >= this._to))) {
continue;
}
let x = this.at$1(t);
for (let c = 0; (c < this._cells); c++) {
out[c] |= (calm[c] & Montage$differs(x[c], ref[c], Montage$LOOSE));
}
}
}
return ((Montage$sum(out) < (this._cells / 20 | 0)) ? calm : out);
}
veil(clean, ad) {
let out = new Montage_Veil();
out._look = clean;
let high = (this._rows / 4 | 0);
let n = Math.imul(high, 10);
let y = Montage$blocks(ad, high);
let best = 0;
let shift = 0;
let blur = 0;
for (let $a15 = Montage$BLUR, $i15 = 0; $i15 < $a15.length; $i15++) {
let r = $a15[$i15];
let x = Montage$blocks(((r === 0) ? clean : this.soft(clean, r)), high);
if ((r === 0)) {
out._share = Montage$share(x, y, 1, 0);
if ((out._share >= 0.5)) {
return out;
}
best = (out._share + 0.08);
}
for (let part = 0; (part < 6); part++) {
let g = 1;
let o = 0;
let ok = true;
for (let round = 0; ((round < 5) && ok); round++) {
let sx = 0;
let sy = 0;
let xx = 0;
let xy = 0;
let k = 0;
for (let i = 0; (i < n); i++) {
let row = (i / 10 | 0);
let col = (i % 10 | 0);
let in$ = ((round > 0) ? (Math.abs(((y[i] - (g * x[i])) - o)) <= (7 * ((round < 3) ? 2 : 1))) : ((((((part === 0) || ((part === 1) && (row < (high / 3 | 0)))) || ((part === 2) && (row >= (Math.imul(high, 2) / 3 | 0)))) || ((part === 3) && (col < 3))) || ((part === 4) && (col > 6))) || ((part === 5) && ((((row < (high / 4 | 0)) || (row >= (Math.imul(high, 3) / 4 | 0))) || (col < 2)) || (col > 7)))));
if (!in$) {
continue;
}
k++;
sx = (sx + x[i]);
sy = (sy + y[i]);
xx = (xx + (x[i] * x[i]));
xy = (xy + (x[i] * y[i]));
}
let v = ((k === 0) ? 0 : (xx - ((sx * sx) / k)));
if (((k < (n / 8 | 0)) || (v < Math.imul(k, 25)))) {
ok = false;
}
else {
g = ((xy - ((sx * sy) / k)) / v);
o = ((sy - (g * sx)) / k);
ok = ((g > 0.12) && (g < 1.2));
}
}
if (!ok) {
continue;
}
let s = (Montage$share(x, y, g, o) - ((r === 0) ? 0 : 0.03));
if ((s <= best)) {
continue;
}
best = s;
blur = r;
shift = o;
out._gain = g;
out._share = s;
}
}
if (((out._gain !== 1) || (blur !== 0))) {
out._look = this.paint(((blur === 0) ? clean : this.soft(clean, blur)), ad, out._gain, shift);
}
return out;
}
soft(x, r) {
let out = new Int32Array(this._cells);
let sum = $rows(3, Math.imul(41, (this._rows + 1 | 0)), Int32Array);
for (let k = 0; (k < 3); k++) {
for (let y = 0; (y < this._rows); y++) {
for (let q = 0, line = 0; (q < 40); q++) {
line = (line + ((x[Math.imul(y, 40) + q | 0] >>> (20 - Math.imul(10, k) | 0) | 0) & 255) | 0);
sum[k][(Math.imul((y + 1 | 0), 41) + q | 0) + 1 | 0] = (sum[k][(Math.imul(y, 41) + q | 0) + 1 | 0] + line | 0);
}
}
}
for (let y = 0; (y < this._rows); y++) {
let y0 = Math.imul(Math.max(0, (y - r | 0)), 41);
let y1 = Math.imul(Math.min(this._rows, ((y + r | 0) + 1 | 0)), 41);
for (let q = 0; (q < 40); q++) {
let x0 = Math.max(0, (q - r | 0));
let x1 = Math.min(40, ((q + r | 0) + 1 | 0));
let size = (Math.imul((x1 - x0 | 0), (y1 - y0 | 0)) / 41 | 0);
let v = 0;
for (let k = 0; (k < 3); k++) {
v = ((v << 10) | ((((sum[k][y1 + x1 | 0] - sum[k][y0 + x1 | 0] | 0) - sum[k][y1 + x0 | 0] | 0) + sum[k][y0 + x0 | 0] | 0) / size | 0));
}
out[Math.imul(y, 40) + q | 0] = v;
}
}
return out;
}
paint(x, ad, g, o) {
let shift = new Float64Array(3);
let k = 0;
for (let c = 0; (c < this._cells); c++) {
if ((Math.abs((((Montage$light(ad[c]) / 4) - ((g * Montage$light(x[c])) / 4)) - o)) > 10.5)) {
continue;
}
k++;
for (let i = 0; (i < 3); i++) {
shift[i] += (((ad[c] >>> (20 - Math.imul(10, i) | 0) | 0) & 255) - (g * ((x[c] >>> (20 - Math.imul(10, i) | 0) | 0) & 255)));
}
}
let out = new Int32Array(this._cells);
for (let c = 0; (c < this._cells); c++) {
let v = 0;
for (let i = 0; (i < 3); i++) {
v = ((v << 10) | $int(Math.max(0, Math.min(255, ((g * ((x[c] >>> (20 - Math.imul(10, i) | 0) | 0) & 255)) + ((k === 0) ? o : (shift[i] / k)))))));
}
out[c] = v;
}
return out;
}
twin(a, b) {
let long0 = (a._to - a._from | 0);
let long1 = (b._to - b._from | 0);
let all = Math.max(1, Math.imul((a._x1 - a._x0 | 0), (a._y1 - a._y0 | 0)));
if ((((Math.abs((long0 - long1 | 0)) | 0) > 6) || (Math.min(a._to, b._to) > Math.max(a._from, b._from)))) {
return 0;
}
if (((!a._head && !b._head) && (this.count(this.at$1((a._from - 12 | 0)), this.at$1((b._from - 12 | 0)), Montage$LOOSE, this._cells) < (this._cells * 0.4)))) {
return 0;
}
if (((!a._tail && !b._tail) && (this.count(this.at$1((a._to + 12 | 0)), this.at$1((b._to + 12 | 0)), Montage$LOOSE, this._cells) < (this._cells * 0.4)))) {
return 0;
}
let best = 0;
for (let $a16 = Int32Array.of(0, (-1), 1, (-2), 2, (-3), 3), $i16 = 0; $i16 < $a16.length; $i16++) {
let shift = $a16[$i16];
if (((shift !== 0) && ((best > 0.9) || (best < 0.3)))) {
break;
}
let same = 0;
let sum = 0;
let square = 0;
for (let part = 1; (part <= 4); part++) {
let x = this.at$1((a._from + (Math.imul(long0, part) / 5 | 0) | 0));
let y = this.at$1(((b._from + (Math.imul(long0, part) / 5 | 0) | 0) + shift | 0));
for (let v = a._y0; (v < a._y1); v++) {
for (let q = a._x0; (q < a._x1); q++) {
let c = (Math.imul(v, 40) + q | 0);
let l = (Montage$light(x[c]) / 4 | 0);
same = (same + (1 - Montage$differs(x[c], y[c], Montage$CHANGE) | 0) | 0);
sum = (sum + l);
square = (square + (l * l));
}
}
}
let spread = Math.sqrt(Math.max(0, (((square / all) / 4) - ((((sum * sum) / all) / all) / 16))));
best = Math.max(best, (((same / all) / 4) * Math.min(1, (spread / 15))));
}
return best;
}
cover(clean, f) {
let other = new Int32Array(this._cells);
let count = 0;
let step = Math.max(3, ((f._to - f._from | 0) / 16 | 0));
for (let t = (f._from + 6 | 0); (t < (f._to - 5 | 0)); t = (t + step | 0), count++) {
let x = this.at$1(t);
for (let c = 0; (c < this._cells); c++) {
other[c] += Montage$differs(x[c], clean[c], Montage$CHANGE);
}
}
let least = Math.max(1, ((count + 2 | 0) / 3 | 0));
for (let c = 0; (c < this._cells); c++) {
other[c] = ((other[c] >= least) ? 1 : 0);
}
return other;
}
plate(clean, f) {
let p = new Montage_Patch();
p._own = this.cover(clean, f);
let all = Montage$sum(p._own);
if ((all === 0)) {
return p;
}
let box = this.blob(p._own);
p._x0 = box[0];
p._y0 = box[1];
p._x1 = box[2];
p._y1 = box[3];
for (let y = p._y0; (y < p._y1); y++) {
for (let x = p._x0; (x < p._x1); x++) {
p._inside = (p._inside + p._own[Math.imul(y, 40) + x | 0] | 0);
}
}
p._outside = (all - p._inside | 0);
return p;
}
edge(near, deep, dir, calm, keep) {
let total = Montage$sum(calm);
let start = (near - Math.imul(dir, deep) | 0);
let out = start;
let ref = this.at$1(start);
for (let k = 0; (k <= (deep + 12 | 0)); k++) {
let t = (start + Math.imul(dir, k) | 0);
if (((t < this._from) || (t >= this._to))) {
break;
}
let x = this.at$1(t);
let gone = 0;
for (let c = 0; (c < this._cells); c++) {
gone = (gone + (calm[c] & Montage$differs(x[c], ref[c], Montage$LOOSE)) | 0);
}
if (((total - gone | 0) < (total * keep))) {
break;
}
out = t;
}
return ((this.count(this.at$1(out), ref, Montage$CHANGE, this._cells) < (this._cells / 50 | 0)) ? this.outside((out + dir | 0), dir) : out);
}
outside(t, dir) {
for (let k = 0; (k < 10); k++, t = (t + dir | 0)) {
if ((((t + Math.imul(3, dir) | 0) < this._from) || ((t + Math.imul(3, dir) | 0) >= this._to))) {
break;
}
let now = this.moved$3(this.at$1(t), this.at$1((t + dir | 0)), Montage$STILL);
let later = this.moved$3(this.at$1((t + Math.imul(2, dir) | 0)), this.at$1((t + Math.imul(3, dir) | 0)), Montage$STILL);
if (((now < 0.5) || (now < ((later * 1.4) + 0.1)))) {
break;
}
}
return Math.max(this._from, Math.min((this._to - 1 | 0), t));
}
near(f, left, most) {
let t = (left ? (f._from - 1 | 0) : f._to);
let dir = (left ? 1 : (-1));
let stop = ((f._from + f._to | 0) / 2 | 0);
let clean = this.at$1(t);
let own = this.cover(clean, f);
let size = Montage$sum(own);
while (((t !== stop) && (size > 0))) {
let x = this.at$1((t + dir | 0));
let gone = 0;
for (let c = 0; (c < this._cells); c++) {
gone = (gone + (own[c] & Montage$differs(x[c], clean[c], Montage$LOOSE)) | 0);
}
if ((gone > (size * most))) {
break;
}
t = (t + dir | 0);
}
return (left ? (t + 1 | 0) : t);
}
comeback(a, b, deep) {
let lo = Math.max(this._from, (a - 14 | 0));
let hi = Math.min((this._to - 1 | 0), (b + 12 | 0));
let least = Math.max(20, (Math.imul(this._cells, 2) / 100 | 0));
let after = new Int32Array((((hi - b | 0) + deep | 0) + 1 | 0));
let best = null;
for (let j = (b - deep | 0); (j <= hi); j++) {
after[(j - b | 0) + deep | 0] = this.foreign(this.at$1(j), a, b, deep);
}
let top = this._cells;
let wide = (((a + deep | 0) - lo | 0) + 1 | 0);
let before = new Int32Array(wide);
for (let i = 0; (i < wide); i++) {
before[i] = this.foreign(this.at$1((lo + i | 0)), a, b, deep);
}
for (let round = 0; (round < 2); round++) {
let i0 = lo;
let i1 = (a + deep | 0);
let j0 = (b - deep | 0);
let j1 = hi;
let step = 2;
if ((round > 0)) {
if ((best == null)) {
return null;
}
i0 = Math.max(i0, (best[0] - 2 | 0));
i1 = Math.min(i1, (best[0] + 2 | 0));
j0 = Math.max(j0, (best[1] - 2 | 0));
j1 = Math.min(j1, (best[1] + 2 | 0));
step = 1;
}
for (let i = i0; (i <= i1); i = (i + step | 0)) {
let near = before[i - lo | 0];
if ((near < least)) {
continue;
}
let x = this.at$1(i);
for (let j = j1; (j >= j0); j = (j - step | 0)) {
let far = after[(j - b | 0) + deep | 0];
if ((far < least)) {
continue;
}
let bonus = (Math.imul(Math.min(near, far), 7) / 10 | 0);
let limit = Math.min((Math.imul(this._cells, 35) / 100 | 0), (top + bonus | 0));
if ((limit <= 0)) {
continue;
}
let d = this.count(x, this.at$1(j), Montage$LOOSE, limit);
if ((d >= limit)) {
continue;
}
top = (d - bonus | 0);
best = Int32Array.of(i, j, d, Math.min(near, far));
}
}
}
let speed = Math.max(this.moved$3(this.at$1((best[0] - 1 | 0)), this.at$1(best[0]), Montage$LOOSE), this.moved$3(this.at$1(best[1]), this.at$1((best[1] + 1 | 0)), Montage$LOOSE));
return ((best[2] > (this._cells * Math.max(0.12, Math.min(0.35, (speed * 1.5))))) ? null : best);
}
foreign(x, a, b, deep) {
let least = this.count(x, this.at$1(((a + b | 0) / 2 | 0)), Montage$CHANGE, this._cells);
least = Math.min(least, this.count(x, this.at$1((a + deep | 0)), Montage$CHANGE, least));
return Math.min(least, this.count(x, this.at$1((b - deep | 0)), Montage$CHANGE, least));
}
count(a, b, lift, limit) {
let n = 0;
for (let part = 0; ((part < this._cells) && (n < limit)); part = (part + 400 | 0)) {
let stop = Math.min(this._cells, (part + 400 | 0));
for (let c = part; (c < stop); c++) {
n = (n + Montage$differs(a[c], b[c], lift) | 0);
}
}
return n;
}
still(f, own) {
let a = (f._from + 8 | 0);
let b = (f._to - 5 | 0);
let ref = this.at$1(((a + b | 0) / 2 | 0));
let gone = new Int32Array(this._cells);
for (let t = a; (t <= b); t = (t + 6 | 0)) {
let x = this.at$1(t);
for (let c = 0; (c < this._cells); c++) {
gone[c] |= Montage$differs(x[c], ref[c], Montage$STILL);
}
}
let rest = (this._cells - Montage$sum(own) | 0);
let left = 0;
for (let c = 0; (c < this._cells); c++) {
left = (left + (gone[c] & (1 - own[c] | 0)) | 0);
}
f._quiet = ((rest < (this._cells / 10 | 0)) ? (1 - (Montage$sum(gone) / this._cells)) : (1 - (left / rest)));
}
moved$3(a, b, lift) {
return (this.count(a, b, lift, this._cells) / this._cells);
}
moved$4(a, b, mask, lift) {
let n = 0;
for (let c = 0; (c < this._cells); c++) {
n = (n + (mask[c] & Montage$differs(a[c], b[c], lift)) | 0);
}
return (n / Math.max(1, Montage$sum(mask)));
}
motion(mask, start, stop) {
let sum = 0;
let count = 0;
for (let t = (Math.max(this._from, start) + 9 | 0); (t <= Math.min((this._to - 1 | 0), stop)); t = (t + 6 | 0)) {
sum = (sum + this.moved$4(this.at$1(t), this.at$1((t - 9 | 0)), mask, Montage$STILL));
count++;
}
return ((count === 0) ? (-1) : (sum / count));
}
kin(story, ad, own) {
let sx = 0;
let sy = 0;
let xx = 0;
let yy = 0;
let xy = 0;
let n = 0;
let most = (Montage$sum(own) >= (this._cells * 0.8));
for (let y = 0; ((y + 4 | 0) <= this._rows); y = (y + 4 | 0)) {
for (let x = 0; ((x + 4 | 0) <= 40); x = (x + 4 | 0)) {
let p = 0;
let q = 0;
let hidden = 0;
for (let dy = 0; (dy < 4); dy++) {
for (let dx = 0; (dx < 4); dx++) {
let c = ((Math.imul((y + dy | 0), 40) + x | 0) + dx | 0);
hidden = (hidden + own[c] | 0);
p = (p + Montage$light(story[c]) | 0);
q = (q + Montage$light(ad[c]) | 0);
}
}
if (((hidden > 8) && !most)) {
continue;
}
n++;
sx = (sx + p);
sy = (sy + q);
xx = (xx + (p * p));
yy = (yy + (q * q));
xy = (xy + (p * q));
}
}
if ((n < 12)) {
return 0;
}
let vx = (xx - ((sx * sx) / n));
let vy = (yy - ((sy * sy) / n));
return (((vx < 1) || (vy < 1)) ? 0 : ((xy - ((sx * sy) / n)) / Math.sqrt((vx * vy))));
}
blob(mask) {
let left = mask.slice();
let stack = new Int32Array(this._cells);
let best = null;
for (let c = 0; (c < this._cells); c++) {
if ((left[c] === 0)) {
continue;
}
let top = 0;
let size = 0;
let x0 = 40;
let y0 = this._rows;
let x1 = 0;
let y1 = 0;
stack[top++] = c;
left[c] = 0;
while ((top > 0)) {
let k = stack[--top];
let x = (k % 40 | 0);
let y = (k / 40 | 0);
size++;
x0 = Math.min(x0, x);
x1 = Math.max(x1, (x + 1 | 0));
y0 = Math.min(y0, y);
y1 = Math.max(y1, (y + 1 | 0));
for (let v = Math.max(0, (y - 2 | 0)), stop = Math.min((this._rows - 1 | 0), (y + 2 | 0)); (v <= stop); v++) {
for (let q = (Math.imul(v, 40) + Math.max(0, (x - 2 | 0)) | 0), end = (Math.imul(v, 40) + Math.min(39, (x + 2 | 0)) | 0); (q <= end); q++) {
if ((left[q] !== 0)) {
left[q] = 0;
stack[top++] = q;
}
}
}
}
if (((best == null) || (size > best[4]))) {
best = Int32Array.of(x0, y0, x1, y1, size);
}
}
return best;
}
static tones = Montage$tones;
static lift = Montage$lift;
static pack = Montage$pack;
static unpack = Montage$unpack;
static differs = Montage$differs;
static crowd = Montage$crowd;
static calmer = Montage$calmer;
static apart = Montage$apart;
static tiny = Montage$tiny;
static add = Montage$add;
static known = Montage$known;
static sum = Montage$sum;
static share = Montage$share;
static blocks = Montage$blocks;
static light = Montage$light;
}
function Montage$tones(x, mask, to) {
for (let c = 0; (c < x.length); c++) {
if (((mask == null) || (mask[c] !== 0))) {
to[(((x[c] >>> 26 | 0) << 4) | (((x[c] >>> 16 | 0) & 3) << 2)) | ((x[c] >>> 6 | 0) & 3)]++;
}
}
}
function Montage$lift(limit) {
return (Math.imul(limit, 1049601) + 537395712 | 0);
}
function Montage$pack(rgb) {
let out = new Int32Array((rgb.length / 3 | 0));
for (let c = 0, i = 0; (c < out.length); c++, i = (i + 3 | 0)) {
out[c] = ((((rgb[i] & 255) << 20) | ((rgb[i + 1 | 0] & 255) << 10)) | (rgb[i + 2 | 0] & 255));
}
return out;
}
function Montage$unpack(image) {
let out = new Int8Array(Math.imul(image.length, 3));
for (let c = 0, i = 0; (c < image.length); c++, i = (i + 3 | 0)) {
out[i] = ((image[c] >>> 20 | 0) << 24 >> 24);
out[i + 1 | 0] = ((image[c] >>> 10 | 0) << 24 >> 24);
out[i + 2 | 0] = (image[c] << 24 >> 24);
}
return out;
}
function Montage$differs(a, b, lift) {
return ((((((a + lift | 0) - b | 0) & ((b + lift | 0) - a | 0)) & 537395712) - 537395712 | 0) >>> 31 | 0);
}
function Montage$crowd(strong, f, twins, duration) {
let apart = new $List();
for (let x of strong) {
let free = (((x._to <= f._from) || (x._from >= f._to)) && !twins.contains(x));
for (let y of apart) {
free = (free & ((Math.min(x._to, y._to) - Math.max(x._from, y._from) | 0) < ((x._to - x._from | 0) * 0.3)));
}
if (free) {
apart.add(x);
}
}
return (Math.imul(apart.size(), 60) / Math.max(40, duration));
}
function Montage$calmer(jump, a, b, peak, times) {
let sum = 0;
let count = 0;
for (let t = Math.max(1, a); (t < Math.min((jump.length - 1 | 0), b)); t++, count++) {
sum = (sum + jump[t] | 0);
}
return (Math.imul(sum, times) <= Math.imul(peak, count));
}
function Montage$apart(a, b, limit) {
let sum = 0;
for (let i = 0; (i < a.length); ) {
for (let stop = Math.min(a.length, (i + 30 | 0)); (i < stop); i++) {
let d = ((a[i] & 255) - (b[i] & 255) | 0);
sum = (sum + ((d < 0) ? (-d | 0) : d) | 0);
}
if ((sum > limit)) {
return sum;
}
}
return sum;
}
function Montage$tiny(d) {
let out = new Int32Array(18);
let cells = (d.length / 3 | 0);
let high = (cells / 10 | 0);
for (let c = 0; (c < cells); c++) {
let part = Math.imul((Math.imul((Math.imul((c / 10 | 0), 3) / Math.max(1, high) | 0), 2) + (((c % 10 | 0) < 5) ? 0 : 1) | 0), 3);
for (let k = 0; (k < 3); k++) {
out[part + k | 0] += (d[Math.imul(c, 3) + k | 0] & 255);
}
}
return out;
}
function Montage$add(all, f) {
if (!Montage$known(all, f)) {
all.add(f);
}
}
function Montage$known(all, f) {
for (let o of all) {
if ((((((Math.abs((o._from - f._from | 0)) | 0) <= 1) && ((Math.abs((o._to - f._to | 0)) | 0) <= 1)) && (!o._head === !f._head)) && (!o._tail === !f._tail))) {
o._votes = Math.max(o._votes, f._votes);
return true;
}
}
return false;
}
function Montage$sum(mask) {
let n = 0;
for (let $a17 = mask, $i17 = 0; $i17 < $a17.length; $i17++) {
let m = $a17[$i17];
n = (n + m | 0);
}
return n;
}
function Montage$share(x, y, g, o) {
let sy = 0;
let yy = 0;
let k = 0;
for (let i = 0; (i < x.length); i++) {
if ((Math.abs(((y[i] - (g * x[i])) - o)) <= 7)) {
k++;
sy = (sy + y[i]);
yy = (yy + (y[i] * y[i]));
}
}
if ((k === 0)) {
return 0;
}
let spread = Math.sqrt(Math.max(0, ((yy / k) - (((sy * sy) / k) / k))));
return ((k / x.length) * Math.min(1, (spread / 12)));
}
function Montage$blocks(x, high) {
let out = new Float64Array(Math.imul(high, 10));
for (let c = 0; (c < Math.imul(Math.imul(high, 4), 40)); c++) {
out[Math.imul(((c / 40 | 0) / 4 | 0), 10) + ((c % 40 | 0) / 4 | 0) | 0] += Montage$light(x[c]);
}
for (let i = 0; (i < out.length); i++) {
out[i] /= 64;
}
return out;
}
function Montage$light(c) {
return (((c >>> 20 | 0) + Math.imul(2, ((c >>> 10 | 0) & 1023)) | 0) + (c & 1023) | 0);
}
class Traits {
constructor(f, samples, others, words, speech, plate, duration, crowd, twin, style, paid) {
this._over = 0;
this._proof = false;
this._shown = false;
this._x = new Float64Array(Traits$NAMES.length);
this._edge = new Float64Array(Traits$EDGES.length);
this._note = "";
this._tokens = new $HashSet();
let a = (f._from / 30);
let b = (f._tail ? duration : (f._to / 30));
let length = (b - a);
let area = (f._head ? f._area1 : (f._tail ? f._area0 : Math.min(f._area0, f._area1)));
let fill = Math.max((f._head ? 0 : f._fill0), (f._tail ? 0 : f._fill1));
let least = Math.min(((f._before < 0) ? 1 : f._before), ((f._after < 0) ? 1 : f._after));
if ((least === 1)) {
least = 0;
}
let back = ((!f._head && !f._tail) && (f._gap < 0.15));
this.set("seen", 1);
this.set("calm", f._quiet);
this.set("inside", Math.min(1, (f._inside * 10)));
this.set("gap", ((f._head || f._tail) ? 0.5 : Math.min(0.5, f._gap)));
this.set("back", (back ? (Math.min(0.5, least) * 2) : 0));
this.set("alive", Math.min(0.6, least));
this.set("both", f._match);
this.set("area", Math.min(0.7, area));
this.set("tiny", ((area < 0.05) ? 1 : 0));
this.set("whole", ((area > 0.7) ? 1 : 0));
this.set("fill", fill);
this.set("loose", (Math.min(0.3, Math.max((f._head ? 0 : f._loose0), (f._tail ? 0 : f._loose1))) * 3));
this.set("short", ((((length < 2.4) && !f._head) && !f._tail) ? 1 : 0));
this.set("long", ((length > 8) ? Math.min(2, ((length - 8) / 4)) : 0));
this.set("life", Math.min(0.6, f._life));
this.set("scenes", (Math.min(3, f._scenes) / 3));
this.set("wide", ((f._x1 - f._x0 | 0) / 40));
this.set("off", (Math.abs((((f._x0 + f._x1 | 0) / 80) - 0.5)) * 2));
this.set("crowd", (Math.min(6, crowd) / 3));
this.set("head", (f._head ? 1 : 0));
this.set("tail", (f._tail ? 1 : 0));
this.set("late", (((a / duration) > 0.22) ? 1 : 0));
if ((samples != null)) {
this.text(a, b, samples, others, words, plate);
}
let promo = speech.promo(a, b);
let spoken = !speech._cues.isEmpty();
this.set("voice", (spoken ? 1 : 0));
this.set("promo", (spoken ? (Math.max((-1.5), Math.min(0.5, promo)) + 1.5) : 0));
let around = ((speech.talk(Math.max(0, (a - 12)), (a - 0.3)) + speech.talk((b + 0.3), Math.min(duration, (b + 12)))) / 2);
if (f._head) {
around = speech.talk((b + 0.3), Math.min(duration, (b + 14)));
}
if (f._tail) {
around = speech.talk(Math.max(0, (a - 14)), (a - 0.3));
}
this.set("pause", ((spoken && (promo < 0)) ? Math.max(0, (around - speech.talk((a + 0.3), (b - 0.3)))) : 0));
this.set("mute", ((((spoken && (promo < 0)) && (around > 0.4)) && (speech.talk((a + 0.4), (b - 0.4)) < 0.1)) ? 1 : 0));
this.set("paid", (paid ? 1 : 0));
this.set("told", (f._told ? 1 : 0));
let held = ((((Traits$up(f._inside, 0.06, 0.025) * Traits$up(area, 0.05, 0.1)) * Traits$up(area, 0.72, 0.6)) * Traits$up(length, 1.7, 2.4)) * Traits$up(length, 14, 10));
this.set("perfect", ((f._head || f._tail) ? 0 : (((((held * Traits$up(f._gap, 0.16, 0.06)) * Traits$up(f._quiet, 0.75, 0.92)) * Traits$up(least, 0.1, 0.25)) * Traits$up(f._match, 0.5, 0.8)) * Traits$up(f._life, 0.05, 0.12))));
this.set("ending", ((f._head || !f._tail) ? 0 : (((held * Traits$up(f._quiet, 0.85, 0.95)) * Traits$up(least, 0.1, 0.25)) * Traits$up(f._life, 0.03, 0.08))));
this.set("usual", style[0]);
this.set("alien", style[1]);
this.set("sum", (f._told ? (Math.min(6, f._sum) / 2.5) : 0));
this.set("exact", (f._exact ? 1 : 0));
this.set("outer", (f._outer ? 1 : 0));
this.set("paused", (f._paused ? 1 : 0));
this.set("step", ((f._head || f._tail) ? 0.5 : Math.min(0.5, f._step)));
this.set("returned", (f._returned ? 1 : 0));
let most = Math.max(f._under0, f._under1);
this.set("under", Traits$up(most, 0.15, 0.6));
this.set("again", ((f._head || f._tail) ? 0 : Traits$up(Math.min(f._under0, f._under1), 0.15, 0.6)));
this.set("dim", ((most > 0.25) ? Traits$up(f._gain, 0.95, 0.5) : 0));
this.set("twin", Traits$up(twin, 0.6, 0.85));
this.set("middle", (1 - Math.min(1, (Math.abs(((a / duration) - 0.45)) / 0.2))));
this.set("typical", (Traits$up(length, 2.2, 3.2) * Traits$up(length, 11, 8)));
let still = ((((Traits$up(f._inside, 0.06, 0.025) * Traits$up(area, 0.03, 0.07)) * Traits$up(area, 0.72, 0.6)) * Traits$up(length, 1.7, 2.4)) * Traits$up(length, 14, 10));
let stood = ((f._head || f._tail) ? 0 : ((((still * Traits$up(f._gap, 0.2, 0.08)) * Traits$up(f._quiet, 0.7, 0.9)) * Traits$up(f._match, 0.5, 0.8)) * Traits$up(Math.min(f._under0, f._under1), 0.3, 0.6)));
this.set("over", stood);
(this._over = ((stood * (1 - Math.min(1, this.get("crowd")))) * (1 - style[0])));
this.set("froze", ((still * Traits$up(f._quiet, 0.8, 0.93)) * Traits$up(most, 0.3, 0.6)));
let bare = (1 - Math.max(Math.max(stood, this.get("perfect")), this.get("ending")));
this.set("barewords", (bare * this.get("words")));
this.set("barepromo", (bare * this.get("promo")));
(this._shown = (((this.get("perfect") > 0.3) || (this.get("ending") > 0.3)) || (stood > 0.3)));
(this._proof = ((((((this._shown || (this.get("words") >= 0.6)) || (this.get("brand") > 0)) || (this.get("mark") > 0)) || (this.get("link") > 0)) || (this.get("promo") > 0)) || paid));
let border = (f._head || f._tail);
let votes = (Math.min(0.5, f._votes) * 2);
let e = Float64Array.of((f._told ? 1 : 0), (f._exact ? 1 : 0), (f._paused ? 1 : 0), (f._resumed ? 1 : 0), (f._chain ? 1 : 0), (f._live ? 1 : 0), (border ? 0 : votes), f._kin, Math.min(0.5, f._gap), f._match, f._quiet, Math.min(1, (f._inside * 10)), (Math.min(0.3, Math.max((f._head ? 0 : f._loose0), (f._tail ? 0 : f._loose1))) * 3), fill, this.get("empty"), this.get("leak"), (Math.min(14, length) / 10), ((f._votes > 0) ? 1 : 0), this.get("step"), this.get("returned"), f._idle, (border ? votes : 0), f._drift, Math.max(0, f._fore), f._snap, f._late, ((f._head || f._tail) ? 0 : Traits$up(f._step, 0.12, 0.03)), (f._outer ? 1 : 0));
$copy(e, 0, this._edge, 0, e.length);
}
set(name, v) {
for (let i = 0; (i < Traits$NAMES.length); i++) {
if ((Traits$NAMES[i] === name)) {
this._x[i] = v;
return;
}
}
throw new $Wrong(name);
}
get(name) {
for (let i = 0; (i < Traits$NAMES.length); i++) {
if ((Traits$NAMES[i] === name)) {
return this._x[i];
}
}
throw new $Wrong(name);
}
text(a, b, samples, others, words, plate) {
let in$ = new $List();
let out = new $List();
for (let s of samples) {
if (((s._t > (a + 0.1)) && (s._t < (b - 0.05)))) {
in$.add(s);
}
else {
if ((((s._t < (a - 0.5)) || (s._t > (b + 0.5))) && !Traits$within(others, s._t))) {
out.add(s);
}
}
}
if (in$.isEmpty()) {
return;
}
let usual = new $HashMap();
for (let s of out) {
let here = new $HashSet();
for (let l of s._lines) {
here.add(l._kind);
}
for (let k of here) {
usual.merge(k, 1, ((a, b) => (a + b | 0)));
}
}
let band = Traits$band(out);
let fresh = new $LinkedHashMap();
let seen = new $HashMap();
let texts = new $List();
for (let s of in$) {
for (let l of s._lines) {
if ((((l.key().length < 2) || (usual.getOrDefault(l._kind, 0) >= 2)) || ((band != null) && Traits$subtitle(l, in$, band)))) {
continue;
}
texts.add(l._text);
seen.merge(l._kind, 1, ((a, b) => (a + b | 0)));
let old = fresh.get(l._kind);
if (((old == null) || ($f(old._y1 - old._y0) < $f(l._y1 - l._y0)))) {
fresh.put(l._kind, l);
}
}
}
let score = words.score$1(texts);
this.set("words", (Math.min(5, score._sum) / 2.5));
this.set("brand", (score._kinds.contains("brand") ? 1 : 0));
this.set("mark", (Traits$mark(texts) ? 1 : 0));
let name = 0;
let known = "";
for (let e of fresh.entrySet()) {
let l = e.getValue();
if (!words.strange(l._text)) {
continue;
}
let value = Math.min(1, ((0.35 * seen.get(e.getKey())) + $f($f(l._y1 - l._y0) * 6)));
if ((value <= name)) {
continue;
}
name = value;
known = l._text;
}
this.set("name", name);
if (!fresh.isEmpty()) {
this._tokens = words.tokens($List.from(fresh.values()));
}
this.set("link", (((this._tokens.contains("#bot") || this._tokens.contains("#site")) || this._tokens.contains("#at")) ? 1 : 0));
let talk = (fresh.isEmpty() ? (-3) : plate.score$Iterable(this._tokens));
this.set("talk", (Math.max((-3), Math.min(4, talk)) + 3));
this.set("fresh", (Math.min(6, fresh.size()) / 6));
if ((band != null)) {
this.set("stuck", Traits$stuck(in$, out, band));
}
let empty = 0;
let leak = 0;
let beside = 0;
for (let s of in$) {
if (!Traits$has(s, fresh.keySet())) {
empty++;
}
}
for (let s of samples) {
if ((((s._t <= (a - 0.1)) && (s._t > (a - 1.7))) || ((s._t >= (b + 0.1)) && (s._t < (b + 1.7))))) {
beside++;
if (Traits$has(s, fresh.keySet())) {
leak++;
}
}
}
this.set("empty", (fresh.isEmpty() ? 0 : (empty / in$.size())));
this.set("leak", ((beside === 0) ? 0 : (leak / beside)));
let n = new $Text();
for (let h of score._hits) {
n.append(h._kind).append(":").append(h._key).append(" ");
}
if ((name > 0)) {
n.append($S.format("\u0438\u043c\u044f:%s %.1f ", [known, name]));
}
n.append($S.format("\u043f\u043b\u0430\u0448\u043a\u0430 %.1f", [talk]));
this._note = n.toString();
}
toString() {
return $show(this._x, true);
}
static up = Traits$up;
static within = Traits$within;
static has = Traits$has;
static mark = Traits$mark;
static inside = Traits$inside;
static subtitle = Traits$subtitle;
static band = Traits$band;
static stuck = Traits$stuck;
static change = Traits$change;
}
function Traits$up(v, a, b) {
return Math.max(0, Math.min(1, ((v - a) / (b - a))));
}
function Traits$within(list, t) {
for (let x of list) {
if (((t > (x[0] - 0.3)) && (t < (x[1] + 0.3)))) {
return true;
}
}
return false;
}
function Traits$has(s, kinds) {
for (let l of s._lines) {
if (kinds.contains(l._kind)) {
return true;
}
}
return false;
}
function Traits$mark(texts) {
for (let s of texts) {
let k = Words$skeleton(s);
if ((((((k.startsWith(Traits$AD) && (k.length <= 34)) || (k.includes("erid") && (k.length > 8))) || k.startsWith("sponsored")) || k.includes("paidpartnership")) || k.includes(Traits$RIGHTS))) {
return true;
}
}
return false;
}
function Traits$inside(band, l) {
let y = $f($f(l._y0 + l._y1) / 2);
return (((y > band[0]) && (y < band[1])) && (Math.abs(($f($f(l._x0 + l._x1) / 2) - 0.5)) < 0.2));
}
function Traits$subtitle(l, in$, band) {
if (((!Traits$inside(band, l) || ($f(l._y1 - l._y0) > (band[2] * 1.5))) || ($f(l._y1 - l._y0) < (band[2] * 0.6)))) {
return false;
}
let same = 0;
let k = l.key();
for (let s of in$) {
for (let o of s._lines) {
if ((Traits$inside(band, o) && ((o.key() === k) || ((k.length >= 5) && Words$alike(o.key(), k))))) {
same++;
break;
}
}
}
return ((same < 2) || (same < (in$.size() * 0.4)));
}
function Traits$band(out) {
if ((out.size() < 6)) {
return null;
}
let count = new Int32Array(25);
for (let i = 1; (i < out.size()); i++) {
let before = new $HashSet();
for (let l of out.get((i - 1 | 0))._lines) {
before.add(l.key());
}
let here = new Uint8Array(25);
for (let l of out.get(i)._lines) {
if (((Math.abs(($f($f(l._x0 + l._x1) / 2) - 0.5)) < 0.2) && !before.contains(l.key()))) {
here[Math.max(0, Math.min(24, $int(($f(l._y0 + l._y1) * 12.5))))] = true;
}
}
for (let k = 0; (k < 25); k++) {
if (here[k]) {
count[k]++;
}
}
}
let top = 0;
for (let k = 1; (k < 24); k++) {
if ((((count[k - 1 | 0] + count[k] | 0) + count[k + 1 | 0] | 0) > ((count[Math.max(0, (top - 1 | 0))] + count[top] | 0) + count[top + 1 | 0] | 0))) {
top = Math.max(1, k);
}
}
let sum = ((count[Math.max(0, (top - 1 | 0))] + count[top] | 0) + count[Math.min(24, (top + 1 | 0))] | 0);
if ((sum < ((out.size() - 1 | 0) * 0.4))) {
return null;
}
let band = Float64Array.of((((top - 1 | 0) / 25) - 0.005), (((top + 2 | 0) / 25) + 0.005), 0);
let high = new $List();
for (let s of out) {
for (let l of s._lines) {
if (Traits$inside(band, l)) {
high.add($f(l._y1 - l._y0));
}
}
}
high.sort(null);
band[2] = (high.isEmpty() ? 0.04 : high.get((high.size() / 2 | 0)));
return band;
}
function Traits$stuck(in$, out, band) {
let was = Traits$change(out, band);
let now = Traits$change(in$, band);
return Math.max(0, Math.min(1, (was - now)));
}
function Traits$change(list, band) {
let n = 0;
let count = 0;
for (let i = 1; (i < list.size()); i++) {
if (((list.get(i)._t - list.get((i - 1 | 0))._t) > 1.6)) {
continue;
}
count++;
let before = new $HashSet();
for (let l of list.get((i - 1 | 0))._lines) {
if (Traits$inside(band, l)) {
before.add(l.key());
}
}
for (let l of list.get(i)._lines) {
if ((Traits$inside(band, l) && !before.contains(l.key()))) {
n++;
break;
}
}
}
return ((count === 0) ? 0 : (n / count));
}
class Weights {
constructor() {
}
}
class Verdict_Table {
constructor(table, names) {
this._weights = null;
this._base = 0;
this._weights = new Float64Array(names.length);
let rows = $S.split($S.trim(table), "\n");
this._base = $S.real($S.trim(rows[0]));
for (let i = 1; (i < rows.length); i++) {
let part = $S.split($S.trim(rows[i]), " ");
this._weights[Verdict$place(part[0], names)] = $S.real(part[1]);
}
}
sum(x) {
let sum = this._base;
for (let i = 0; (i < this._weights.length); i++) {
sum = (sum + (this._weights[i] * x[i]));
}
return sum;
}
}
class Verdict_Ready {
constructor() {
}
}
class Verdict {
constructor(scenes, words, edges, voice, plate) {
this._voice = null;
this._plate = null;
this._scenes = null;
this._words = null;
this._edges = null;
this._text = new Uint8Array(Traits$NAMES.length);
this._scenes = new Verdict_Table(scenes, Traits$NAMES);
this._words = new Verdict_Table(words, Traits$NAMES);
this._edges = new Verdict_Table(edges, Traits$EDGES);
this._voice = new Speech_Model(voice);
this._plate = new Speech_Model(plate);
for (let $a18 = Verdict$TEXT, $i18 = 0; $i18 < $a18.length; $i18++) {
let name = $a18[$i18];
this._text[Verdict$place(name, Traits$NAMES)] = true;
}
}
score(t, told) {
return (told ? this._words : this._scenes).sum(t._x);
}
early(t) {
let sum = this._scenes._base;
for (let i = 0; (i < this._text.length); i++) {
if (!this._text[i]) {
sum = (sum + (this._scenes._weights[i] * t._x[i]));
}
}
return sum;
}
edge(t) {
return this._edges.sum(t._edge);
}
static ready = Verdict$ready;
static place = Verdict$place;
}
function Verdict$ready() {
return Verdict_Ready$ONE();
}
function Verdict$place(name, names) {
for (let i = 0; (i < names.length); i++) {
if ((names[i] === name)) {
return i;
}
}
throw new $Wrong(("\u043d\u0435\u0442 \u043f\u0440\u0438\u043c\u0435\u0442\u044b " + name));
}
class Bounds_Stop extends $Fault {
constructor(broken) {
super((broken ? "read failed" : "yield"), null, false, false);
this._broken = false;
this._broken = broken;
}
}
class Bounds_Line {
constructor(text, x0, y0, x1, y1) {
this._text = null;
this._x0 = 0;
this._y0 = 0;
this._x1 = 0;
this._y1 = 0;
this._key = null;
this._own = false;
this._kind = (-1);
this._text = text;
this._x0 = x0;
this._y0 = y0;
this._x1 = x1;
this._y1 = y1;
}
key() {
if ((this._key == null)) {
this._key = Words$skeleton(this._text);
}
return this._key;
}
}
class Bounds_Sample {
constructor(t, lines, small, hits) {
this._t = 0;
this._lines = null;
this._small = null;
this._hits = false;
this._t = t;
this._lines = lines;
this._small = small;
this._hits = hits;
}
}
class Bounds_Seg {
constructor(start, end, score, paused, exact, brand, why) {
this._start = 0;
this._end = 0;
this._score = 0;
this._paused = false;
this._exact = false;
this._brand = null;
this._why = null;
this._start = start;
this._end = end;
this._score = score;
this._paused = paused;
this._exact = exact;
this._brand = brand;
this._why = why;
}
}
class Bounds_Io {
soon(t) {
}
}
class Bounds_Range {
constructor(start, end, held, twin) {
this._start = 0;
this._end = 0;
this._held = false;
this._twin = false;
this._start = start;
this._end = end;
this._held = held;
this._twin = twin;
}
}
class Bounds_Constant {
constructor() {
this._keys = new $HashSet();
this._large = new $List();
}
has(key) {
if (this._keys.contains(key)) {
return true;
}
if ((key.length >= 6)) {
for (let k of this._large) {
if ((k.includes(key) || key.includes(k))) {
return true;
}
}
}
return false;
}
}
class Bounds_Side {
constructor(t, still, sharp) {
this._t = 0;
this._still = null;
this._sharp = false;
this._t = t;
this._still = still;
this._sharp = sharp;
}
}
class Bounds_Shot {
constructor(t, image) {
this._t = 0;
this._image = null;
this._t = t;
this._image = image;
}
}
class Bounds_Pair {
constructor(min, a, b) {
this._min = 0;
this._a = null;
this._b = null;
this._min = min;
this._a = a;
this._b = b;
}
}
class Bounds_Stopped {
constructor($o, io, samples, core) {
this.$o = $o;
this._io = null;
this._samples = null;
this._core = null;
this._asked = false;
this._range = null;
this._io = io;
this._samples = samples;
this._core = core;
}
async get() {
if (!this._asked) {
this._range = (await this.$o.pause(this._io, this._samples, this._core));
this._asked = true;
}
return this._range;
}
}
class Bounds_Plate {
constructor(run, hits) {
this._run = null;
this._hits = null;
this._run = run;
this._hits = hits;
}
}
class Bounds {
constructor(words) {
this._words = null;
this._offers = false;
this._checkedFor = null;
this._plate = new $HashMap();
this._checked = new $HashMap();
this._words = words;
}
rate(samples, from, to, all, found) {
let skip = Bounds$constant(all, from, to, found);
let list = new $List();
for (let s of Bounds$texts(samples)) {
if (!skip.has(Words$skeleton(s))) {
list.add(s);
}
}
return this._words.score$2(list, this._plate);
}
offer$Line(l) {
let h = this._words.line(l._text);
return (((h != null) && (h._kind === "price")) && Bounds$OFFER.matcher(Words$fold(l._text)).find());
}
offered(s) {
for (let l of s._lines) {
if (this.offer$Line(l)) {
return true;
}
}
return false;
}
plated(s) {
if (!this._plate.isEmpty()) {
for (let l of s._lines) {
if (this._plate.containsKey(l.key())) {
return true;
}
}
}
return false;
}
told(l) {
return (!l._own && ((this._words.telling$String(l._text) || (this._offers && this.offer$Line(l))) || this._plate.containsKey(l.key())));
}
group(samples, at) {
let near = new $List();
for (let s of samples) {
if (((s._hits || (this._offers && this.offered(s))) || this.plated(s))) {
near.add(s);
}
}
let i = near.indexOf(at);
if ((i < 0)) {
return new $List();
}
let a = i;
let b = i;
while ((((a > 0) && ((near.get(a)._t - near.get((a - 1 | 0))._t) <= 2.6)) && ((at._t - near.get((a - 1 | 0))._t) < 13))) {
a--;
}
while ((((b < (near.size() - 1 | 0)) && ((near.get((b + 1 | 0))._t - near.get(b)._t) <= 2.6)) && ((near.get((b + 1 | 0))._t - at._t) < 13))) {
b++;
}
return $List.from(near.subList(a, (b + 1 | 0)));
}
async pause(io, samples, core) {
let mid = Bounds$middle(core)._t;
let ref = (await io.thumb(mid));
if ((ref == null)) {
return null;
}
let cells = (ref.length / 3 | 0);
let size = 0;
let live = new Int32Array(cells);
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let outside = new $List();
for (let s of samples) {
if (((s._small != null) && ((s._t < (first - 3)) || (s._t > (last + 3))))) {
outside.add(s);
}
}
for (let c = 0; (c < cells); c++) {
let fixed = 0;
for (let s of outside) {
if (!Bounds$differs(s._small, ref, Math.imul(c, 3), 7)) {
fixed++;
}
}
if ((outside.isEmpty() || (fixed < (outside.size() * 0.6)))) {
live[size++] = Math.imul(c, 3);
}
}
if ((size < (cells * 0.15))) {
return null;
}
live = $resize(live, size);
let least = Math.max((size * 0.15), (cells * 0.05));
let a = (await Bounds$side(io, mid, ref, live, least, (-1)));
if (((a == null) || !a._sharp)) {
return null;
}
let b = (await Bounds$side(io, mid, ref, live, least, 1));
if (((b == null) || !b._sharp)) {
return null;
}
let common = new Uint8Array(ref.length);
for (let $a19 = a._still, $i19 = 0; $i19 < $a19.length; $i19++) {
let i = $a19[$i19];
common[i] = true;
}
let both = 0;
for (let $a20 = b._still, $i20 = 0; $i20 < $a20.length; $i20++) {
let i = $a20[$i20];
if (common[i]) {
both++;
}
}
return ((both < least) ? null : new Bounds_Range(a._t, b._t, false, false));
}
async comeback(io, core, still) {
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let mid = (await io.thumb(Bounds$middle(core)._t));
if ((mid == null)) {
return null;
}
let cells = (mid.length / 3 | 0);
let duration = io.duration();
let before = (await Bounds$collect(io, mid, Math.max(0, (first - 3.4)), (first - 0.1), 0.1));
let after = (await Bounds$collect(io, mid, (last + 0.1), Math.min(duration, (last + 2.4)), 0.1));
let rough = Bounds$best(before, after, 0.006, cells);
let from;
let to;
if (((rough == null) || (rough._min > 0.3))) {
let held = (await still.get());
if ((held == null)) {
return null;
}
from = Math.min(first, held._start);
to = Math.max(last, held._end);
}
else {
from = rough._a._t;
to = rough._b._t;
}
before = (await Bounds$collect(io, mid, (from - 0.2), Math.min(first, (from + 0.13333333333333333)), 0.03333333333333333));
after = (await Bounds$collect(io, mid, Math.max(last, (to - 0.2)), (to + 0.13333333333333333), 0.03333333333333333));
let exact = Bounds$best(before, after, 0.006, cells);
if (((exact == null) || (exact._min > 0.12))) {
return null;
}
let over = Bounds$apart(exact._a._image, mid, cells);
if (((over < 0.04) || (over < (exact._min * 2)))) {
return null;
}
let early = (await io.thumb(Math.max(0.03, (exact._a._t - 0.45))));
let late = (await io.thumb(Math.min((duration - 0.03), (exact._b._t + 0.45))));
let moves = Math.max(0.12, (exact._min * 3));
let held = (((((early != null) && (late != null)) && (exact._min < 0.06)) && (Bounds$apart(early, exact._a._image, cells) > moves)) && (Bounds$apart(late, exact._b._image, cells) > moves));
let start = Math.min(first, (exact._a._t + 0.03333333333333333));
if (held) {
for (let t = (exact._a._t - 0.03333333333333333); ((t > 0.03) && ((exact._a._t - t) < 0.6)); t = (t - 0.03333333333333333)) {
let image = (await io.thumb(t));
if (((image == null) || (Bounds$apart(image, exact._a._image, cells) > 0.008))) {
break;
}
start = (t + 0.03333333333333333);
}
}
return new Bounds_Range(start, exact._b._t, held, ((exact._min < 0.03) && (over > 0.12)));
}
async panel(io, samples, core) {
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let ref = Bounds$middle(core)._small;
let outside = new $List();
for (let s of samples) {
if (((s._small != null) && ((s._t < (first - 1.2)) || (s._t > (last + 1.2))))) {
outside.add(s);
}
}
if ((core.size() < 2)) {
return null;
}
let y0 = Infinity;
let y1 = (-Infinity);
for (let s of core) {
for (let l of s._lines) {
if (this.told(l)) {
y0 = Math.min(y0, l._y0);
y1 = Math.max(y1, l._y1);
}
}
}
y0 = (y0 - 0.02);
y1 = (y1 + 0.02);
let row = Math.imul(io.width(), 3);
let size = 0;
let rows = (ref.length / row);
let begin = (Math.max(0, Math.floor((y0 * rows))) * row);
let stop = (Math.min(rows, Math.ceil((y1 * rows))) * row);
let own = new Int32Array((ref.length / 3 | 0));
if ((begin < stop)) {
for (let i = $int(begin); (i < stop); i = (i + 3 | 0)) {
let moved = false;
for (let s of core) {
if (Bounds$differs(s._small, ref, i, 10)) {
moved = true;
break;
}
}
if (moved) {
continue;
}
let fixed = 0;
for (let s of outside) {
if (!Bounds$differs(s._small, ref, i, 10)) {
fixed++;
}
}
if ((outside.isEmpty() || (fixed < (outside.size() * 0.5)))) {
own[size++] = i;
}
}
}
if ((size < ((ref.length / 3) * 0.012))) {
return null;
}
own = $resize(own, size);
let start = (await Bounds$walk(io, own, ref, first, (-1)));
if (Number.isNaN(start)) {
return null;
}
let end = (await Bounds$walk(io, own, ref, last, 1));
if (Number.isNaN(end)) {
return null;
}
let rare = new Int32Array(size);
let n = 0;
for (let $a21 = own, $i21 = 0; $i21 < $a21.length; $i21++) {
let i = $a21[$i21];
let same = 0;
for (let s of outside) {
if (!Bounds$differs(s._small, ref, i, 10)) {
same++;
}
}
if ((same <= (outside.size() * 0.1))) {
rare[n++] = i;
}
}
if (((outside.size() < 3) || (n < (size * 0.4)))) {
return new Bounds_Range(start, end, false, false);
}
rare = $resize(rare, n);
let from = (await Bounds$grown(io, rare, (await Bounds$widen(io, rare, ref, start, (-1)))));
let to = (await Bounds$widen(io, rare, ref, end, 1));
return (((to - from) > 13) ? new Bounds_Range(start, end, false, false) : new Bounds_Range(from, to, false, false));
}
async spoken(io, core, skip) {
let keys = new $HashSet();
for (let s of core) {
for (let l of s._lines) {
if (this.told(l)) {
let k = l.key();
if (!skip.has(k)) {
keys.add(k);
}
}
}
}
let start = (await this.edge(io, core, keys, skip, core.get(0)._t, (-1)));
if (Number.isNaN(start)) {
return null;
}
let end = (await this.edge(io, core, keys, skip, Bounds$last(core)._t, 1));
if (Number.isNaN(end)) {
return null;
}
let y0 = Infinity;
let y1 = (-Infinity);
for (let s of core) {
for (let l of s._lines) {
if (keys.contains(l.key())) {
y0 = Math.min(y0, l._y0);
y1 = Math.max(y1, l._y1);
}
}
}
y0 = (y0 - 0.03);
y1 = (y1 + 0.03);
let cut = (await Bounds$snap(io, y0, y1, Math.max(0.03, (start - 0.7)), (start + 0.03), true));
if (!Number.isNaN(cut)) {
start = cut;
}
cut = (await Bounds$snap(io, y0, y1, (end - 0.03), (end + 0.5), false));
if (!Number.isNaN(cut)) {
end = cut;
}
return new Bounds_Range(start, end, false, false);
}
async shown(io, keys, skip, t) {
let list = (await io.lines(t));
if ((list == null)) {
return false;
}
for (let l of list) {
let k = l.key();
if (((!l._own && !skip.has(k)) && (Bounds$among(keys, k) || this.told(l)))) {
return true;
}
}
return false;
}
async edge(io, core, keys, skip, from, dir) {
let good = from;
let bad = NaN;
let duration = io.duration();
for (let k = 1; (k <= 4); k++) {
let t = (from + (Math.imul(dir, k) * 0.5));
if (((t <= 0.05) || (t >= (duration - 0.05)))) {
return ((dir < 0) ? 0 : duration);
}
if (!(await this.shown(io, keys, skip, t))) {
bad = t;
break;
}
good = t;
if ((k === 4)) {
from = good;
k = 0;
if ((Math.abs((good - core.get(0)._t)) > 13)) {
return NaN;
}
}
}
if (Number.isNaN(bad)) {
return NaN;
}
while ((Math.abs((bad - good)) > 0.13)) {
let t = ((good + bad) / 2);
if ((await this.shown(io, keys, skip, t))) {
good = t;
}
else {
bad = t;
}
}
return good;
}
async quick(io, samples, a, b) {
let core = new $List();
for (let s of samples) {
if (((s._hits && (s._t > a)) && (s._t < b))) {
core.add(s);
}
}
if (core.isEmpty()) {
return null;
}
let score = this.rate(core, a, b, samples, io.found());
if ((score._sum < 1.5)) {
return null;
}
let skip = Bounds$constant(samples, a, b, io.found());
let keys = new $HashSet();
let y0 = Infinity;
let y1 = (-Infinity);
for (let s of core) {
for (let l of s._lines) {
if ((this.told(l) && !skip.has(l.key()))) {
keys.add(l.key());
y0 = Math.min(y0, (l._y0 - 0.03));
y1 = Math.max(y1, (l._y1 + 0.03));
}
}
}
if (keys.isEmpty()) {
return null;
}
let start = (await this.brink(io, samples, keys, skip, y0, y1, a, core.get(0)._t, (-1)));
if (Number.isNaN(start)) {
return null;
}
let end = (await this.brink(io, samples, keys, skip, y0, y1, b, Bounds$last(core)._t, 1));
if ((((Number.isNaN(end) || ((start === a) && (end === b))) || ((end - start) < 1.2)) || ((end - start) > 13))) {
return null;
}
let why = new $List();
for (let h of score._hits) {
why.add(h._key);
}
return new Bounds_Seg(start, end, score._sum, false, false, score._brand, why);
}
async brink(io, samples, keys, skip, y0, y1, near, good, dir) {
let duration = io.duration();
let t = (near + (dir * 0.35));
let bad;
let off = 0.36;
for (let s of samples) {
if ((((s._small != null) && (((s._t - near) * dir) > 0.1)) && (Math.abs((((s._t - near) * dir) - 0.35)) < off))) {
off = Math.abs((((s._t - near) * dir) - 0.35));
t = s._t;
}
}
if (((t <= 0.05) || (t >= (duration - 0.05)))) {
return near;
}
if ((await this.shown(io, keys, skip, t))) {
do {
good = t;
t = (t + (dir * 0.5));
if (((t <= 0.05) || (t >= (duration - 0.05)))) {
return ((dir < 0) ? 0 : duration);
}
if ((Math.abs((t - near)) > 4)) {
return NaN;
}
}
while ((await this.shown(io, keys, skip, t)));
bad = t;
}
else {
if (((Math.abs((good - near)) <= 1) || (await this.shown(io, keys, skip, (near - (dir * 1)))))) {
return near;
}
bad = (near - (dir * 1));
}
while ((Math.abs((bad - good)) > 0.6)) {
t = ((good + bad) / 2);
if ((await this.shown(io, keys, skip, t))) {
good = t;
}
else {
bad = t;
}
}
let cut = ((dir < 0) ? (await Bounds$snap(io, y0, y1, Math.max(0.03, bad), (good + 0.03), true)) : (await Bounds$snap(io, y0, y1, (good - 0.03), bad, false)));
if (!Number.isNaN(cut)) {
return cut;
}
while ((Math.abs((bad - good)) > 0.13)) {
t = ((good + bad) / 2);
if ((await this.shown(io, keys, skip, t))) {
good = t;
}
else {
bad = t;
}
}
return good;
}
async complete(io, samples, core) {
let at = core.get(0);
let keys = new $HashSet();
for (let s of core) {
for (let l of s._lines) {
if (this.told(l)) {
keys.add(l.key());
}
}
}
for (let dir = 1; (dir >= (-1)); dir = (dir - 2 | 0)) {
let edge = ((dir > 0) ? Bounds$last(core)._t : core.get(0)._t);
let miss = 0;
for (let t = (edge + (dir * 0.5)); ((((miss < 3) && (Math.abs((t - at._t)) <= 13)) && (t > 0.05)) && (t < (io.duration() - 0.05))); t = (t + (dir * 0.5))) {
io.soon((((dir > 0) && (miss === 2)) ? (core.get(0)._t - 0.5) : (t + (dir * 0.5))));
let read = (await io.lines(t));
if ((read == null)) {
break;
}
if (((!at._hits && this._plate.isEmpty()) && !this._offers)) {
return new $List();
}
let hit = false;
for (let l of read) {
if (l._own) {
continue;
}
let key = l.key();
if (Bounds$among(keys, key)) {
hit = true;
}
else {
if (this.told(l)) {
hit = true;
keys.add(key);
}
}
}
if (hit) {
miss = 0;
await this.guess(io, samples, this.group(samples, at));
}
else {
miss++;
}
}
}
return this.group(samples, at);
}
async decide$Io_List_Sample(io, samples, at) {
let strict = (await this.judge(io, samples, at));
let sure = ((strict != null) && (strict !== Bounds$REFUSED));
if ((sure && strict._exact)) {
return strict;
}
if (sure) {
for (let $a22 = Float64Array.of((strict._start - 0.5), (strict._end + 0.5)), $i22 = 0; $i22 < $a22.length; $i22++) {
let t = $a22[$i22];
if (((t > 0.05) && (t < (io.duration() - 0.05)))) {
await io.lines(t);
}
}
}
let all = 0;
let close = 0;
for (let s of samples) {
if ((this.offered(s) && !Bounds$known(io.found(), s._t))) {
all++;
if ((Math.abs((s._t - at._t)) <= 7)) {
close++;
}
}
}
if (((close === 0) || ((all - close | 0) >= 2))) {
return strict;
}
this._offers = true;
try {
let wide = (await this.judge(io, samples, at));
if (((wide == null) || (wide === Bounds$REFUSED))) {
return strict;
}
return (!sure ? wide : new Bounds_Seg(Math.max(wide._start, strict._start), wide._end, wide._score, wide._paused, wide._exact, wide._brand, wide._why));
}
finally {
this._offers = false;
}
}
own(samples, key, hit, a, b, found) {
if ((found !== this._checkedFor)) {
this._checked.clear();
}
this._checkedFor = found;
let place = ((((key + " ") + $round((a * 2))) + " ") + $round((b * 2)));
let was = this._checked.get(place);
if (((was == null) || (samples.size() > (Math.imul(was[0], 5) / 4 | 0)))) {
let own = (Bounds$constant(samples, a, b, found).has(key) || ((hit._kind === "name") && Bounds$everywhere(samples, key, a, b, found)));
this._checked.put(place, (was = Int32Array.of(samples.size(), (own ? 1 : 0))));
}
return (was[1] === 1);
}
plates(samples, duration, found) {
let out = new $List();
let done = new $HashSet();
let handles = new $List();
for (let s of samples) {
for (let l of s._lines) {
let at = l._text.indexOf($ch(64));
let name = ((at < 0) ? "" : $S.replaceAll(Words$fold(l._text.substring((at + 1 | 0))), "[^a-z0-9._]", ""));
if ((((name.length >= 4) && !name.endsWith("bot")) && !handles.contains(name))) {
handles.add(name);
}
}
}
for (let i = 0; (i < samples.size()); i++) {
for (let l of samples.get(i)._lines) {
let hit = this._words.weak(l._text, handles);
let key = l.key();
if (((hit == null) || done.contains((key + i)))) {
continue;
}
let last = i;
let seen = 1;
for (let j = (i + 1 | 0); (((j < samples.size()) && (j <= (last + 2 | 0))) && ((samples.get(j)._t - samples.get(last)._t) < 2.1)); j++) {
if ((Bounds$same(samples.get(j), key, l) != null)) {
last = j;
seen++;
done.add((key + j));
}
}
let a = samples.get(i)._t;
let b = samples.get(last)._t;
let before = ((i === 0) ? (a < 1) : ((a - samples.get((i - 1 | 0))._t) < 1.1));
let after = ((last === (samples.size() - 1 | 0)) ? ((duration - b) < 1.2) : ((samples.get((last + 1 | 0))._t - b) < 1.1));
if (((((((seen < 2) || ((b - a) < 0.9)) || ((b - a) > 13)) || !before) || !after) || Bounds$known(found, ((a + b) / 2)))) {
continue;
}
if (this.own(samples, key, hit, a, b, found)) {
continue;
}
let hits = new $HashMap();
hits.put(key, hit);
let old = (out.isEmpty() ? null : out.get((out.size() - 1 | 0)));
if ((((old != null) && (Math.abs((old._run.get(0)._t - a)) < 1.1)) && (Math.abs((Bounds$last(old._run)._t - b)) < 1.6))) {
old._hits.putAll(hits);
}
else {
out.add(new Bounds_Plate($List.from(samples.subList(i, (last + 1 | 0))), hits));
}
}
}
return out;
}
async decide$Io_List_Plate(io, samples, p) {
this._plate = p._hits;
try {
let at = null;
for (let s of p._run) {
if ((this.plated(s) && ((at == null) || (s._t <= ((p._run.get(0)._t + Bounds$last(p._run)._t) / 2))))) {
at = s;
}
}
let core = ((at == null) ? p._run : this.group(samples, at));
let s = this.rate(core, core.get(0)._t, Bounds$last(core)._t, samples, io.found());
return (((at == null) || !Bounds$offer$Score(s)) ? Bounds$REFUSED : (await this.judge(io, samples, at)));
}
finally {
this._plate = new $HashMap();
}
}
whole(lines) {
let out = null;
for (let a of lines) {
for (let b of lines) {
let high = $f(a._y1 - a._y0);
let gap = $f(b._y0 - a._y1);
if (((((((a === b) || (gap < ((-high) * 0.6))) || (gap > high)) || ($f(Math.abs($f($f(a._x0 + a._x1) - $f(b._x0 + b._x1)))) > 0.3)) || (b._y0 <= a._y0)) || !this._words.split(a._text, b._text))) {
continue;
}
if ((out == null)) {
out = $List.from(lines);
}
out.add(new Bounds_Line(((a._text + " ") + b._text), $f(Math.min(a._x0, b._x0)), a._y0, $f(Math.max(a._x1, b._x1)), b._y1));
}
}
return ((out == null) ? lines : out);
}
async guess(io, samples, core) {
if ((core.size() < 2)) {
return;
}
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let score = this.rate(core, first, last, samples, io.found());
if (((score._sum < 3) || ((last - first) > 13))) {
return;
}
let edges = (await this.rough(io, core, score));
let whole = (await this.panel(io, samples, core));
if (((whole != null) && ((Math.max(whole._end, edges._end) - Math.min(whole._start, edges._start)) <= 13))) {
edges = new Bounds_Seg(Math.min(whole._start, edges._start), Math.max(whole._end, edges._end), score._sum, false, false, score._brand, new $List());
}
io.draft$1(edges);
}
async rough(io, core, score) {
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let y0 = Infinity;
let y1 = (-Infinity);
for (let s of core) {
for (let l of s._lines) {
if (this.told(l)) {
y0 = Math.min(y0, l._y0);
y1 = Math.max(y1, l._y1);
}
}
}
let start = (await Bounds$jump(io, (y0 - 0.03), (y1 + 0.03), Math.max(0.03, (first - 0.5)), first));
let end = (await Bounds$jump(io, (y0 - 0.03), (y1 + 0.03), last, (last + 0.5)));
return new Bounds_Seg((Number.isNaN(start) ? first : start), (Number.isNaN(end) ? last : end), score._sum, false, false, score._brand, new $List());
}
async judge(io, samples, at) {
let core = this.group(samples, at);
if (core.isEmpty()) {
return null;
}
let first = core.get(0)._t;
let last = Bounds$last(core)._t;
let seen = this.rate(core, first, last, samples, io.found());
if ((seen._sum < 1.5)) {
return null;
}
await this.guess(io, samples, core);
core = (await this.complete(io, samples, core));
if (core.isEmpty()) {
return Bounds$REFUSED;
}
first = core.get(0)._t;
last = Bounds$last(core)._t;
let early = this.rate(core, first, last, samples, io.found());
if (((early._sum < 1.5) || ((last - first) > 13))) {
return Bounds$REFUSED;
}
let stopped = new Bounds_Stopped(this, io, samples, core);
let pair = (await this.comeback(io, core, stopped));
let paused = (((pair != null) && pair._held) || ((await stopped.get()) != null));
let exact = (pair != null);
let least = ((paused || ((exact && pair._twin) && (core.size() > 1))) ? 1.5 : 2.5);
let soft = (early._sum < least);
if (((!paused && (core.size() < 2)) || (soft && (early._hits.size() < 2)))) {
return null;
}
let found = (exact ? pair : (await this.panel(io, samples, core)));
if ((soft && (((found == null) || ((found._end - found._start) < 2)) || ((found._end - found._start) > 9)))) {
return null;
}
let whole = (found != null);
if ((found == null)) {
found = (await this.spoken(io, core, Bounds$constant(samples, first, last, io.found())));
if ((found == null)) {
return Bounds$REFUSED;
}
}
let length = (found._end - found._start);
if (((length < 1.2) || (length > 13))) {
return Bounds$REFUSED;
}
let outside = new $HashSet();
for (let $a23 = Float64Array.of((found._start - 0.35), (found._end + 0.35)), $i23 = 0; $i23 < $a23.length; $i23++) {
let t = $a23[$i23];
if (!((t < 0.05) || (t > (io.duration() - 0.05)))) {
await Bounds$read(io, t, outside);
}
}
let skip = Bounds$constant(samples, found._start, found._end, io.found());
let inside = new $List();
for (let s of samples) {
if (((s._t >= (found._start - 0.02)) && (s._t <= (found._end + 0.02)))) {
Bounds$fresh(s, outside, skip, inside);
}
}
let result = this._words.score$2(inside, this._plate);
let named = ((result._kinds.contains("name") && (result._sum >= 2.5)) && (this._words.score$1(inside)._sum > 0));
if ((!this._plate.isEmpty() && (((!paused && !whole) && !named) || !Bounds$offer$Score(result)))) {
return Bounds$REFUSED;
}
if ((((result._sum < (soft ? 1.5 : least)) || (soft && (result._hits.size() < 2))) || ((result._hits.size() === 1) && (result._hits.get(0)._kind === "site")))) {
return Bounds$REFUSED;
}
let why = new $List();
for (let h of result._hits) {
why.add(h._key);
}
return new Bounds_Seg(found._start, found._end, result._sum, paused, exact, result._brand, why);
}
static differs = Bounds$differs;
static texts = Bounds$texts;
static known = Bounds$known;
static constant = Bounds$constant;
static middle = Bounds$middle;
static last = Bounds$last;
static still = Bounds$still;
static side = Bounds$side;
static apart = Bounds$apart;
static collect = Bounds$collect;
static best = Bounds$best;
static widen = Bounds$widen;
static grown = Bounds$grown;
static tone = Bounds$tone;
static gap = Bounds$gap;
static span = Bounds$span;
static left = Bounds$left;
static walk = Bounds$walk;
static among = Bounds$among;
static snap = Bounds$snap;
static read = Bounds$read;
static fresh = Bounds$fresh;
static same = Bounds$same;
static everywhere = Bounds$everywhere;
static offer$Score = Bounds$offer$Score;
static jump = Bounds$jump;
}
function Bounds$differs(a, b, i, limit) {
return ((((Math.abs(((a[i] & 255) - (b[i] & 255) | 0)) | 0) > limit) || ((Math.abs(((a[i + 1 | 0] & 255) - (b[i + 1 | 0] & 255) | 0)) | 0) > limit)) || ((Math.abs(((a[i + 2 | 0] & 255) - (b[i + 2 | 0] & 255) | 0)) | 0) > limit));
}
function Bounds$texts(samples) {
let out = new $List();
for (let s of samples) {
for (let l of s._lines) {
if (!l._own) {
out.add(l._text);
}
}
}
return out;
}
function Bounds$known(found, t) {
for (let f of found) {
if (((t > (f._start - 0.6)) && (t < (f._end + 0.6)))) {
return true;
}
}
return false;
}
function Bounds$constant(samples, from, to, found) {
let count = new $LinkedHashMap();
for (let s of samples) {
if ((((s._t >= (from - 3.5)) && (s._t <= (to + 3.5))) || Bounds$known(found, s._t))) {
continue;
}
let here = new $HashSet();
for (let l of s._lines) {
here.add(l.key());
}
for (let key of here) {
let old = count.get(key);
count.put(key, ((old == null) ? 1 : (old + 1 | 0)));
}
}
let out = new Bounds_Constant();
for (let e of count.entrySet()) {
if ((e.getValue() < 2)) {
continue;
}
out._keys.add(e.getKey());
if ((e.getKey().length >= 6)) {
out._large.add(e.getKey());
}
}
return out;
}
function Bounds$middle(list) {
return list.get((list.size() >> 1));
}
function Bounds$last(list) {
return list.get((list.size() - 1 | 0));
}
function Bounds$still(cells, image, ref, limit) {
let out = new Int32Array(cells.length);
let n = 0;
for (let $a24 = cells, $i24 = 0; $i24 < $a24.length; $i24++) {
let i = $a24[$i24];
if (!Bounds$differs(image, ref, i, limit)) {
out[n++] = i;
}
}
return $resize(out, n);
}
async function Bounds$side(io, mid, ref, live, least, dir) {
let still = live;
let good = mid;
let bad = NaN;
let step = 0.2;
let edge = ((dir < 0) ? 0 : io.duration());
for (let k = 1; (k <= (13 / step)); k++) {
let t = (mid + (Math.imul(dir, k) * step));
if (((t <= 0.03) || (t >= (io.duration() - 0.03)))) {
return new Bounds_Side(edge, still, true);
}
let image = (await io.thumb(t));
if ((image == null)) {
return null;
}
let next = Bounds$still(still, image, ref, 7);
if ((next.length < least)) {
bad = t;
break;
}
still = next;
good = t;
}
if (Number.isNaN(bad)) {
return null;
}
while ((Math.abs((bad - good)) > 0.035)) {
let t = ((good + bad) / 2);
let image = (await io.thumb(t));
if ((image == null)) {
return null;
}
if ((Bounds$still(still, image, ref, 7).length < Math.max(least, (still.length * 0.6)))) {
bad = t;
}
else {
good = t;
}
}
let after = (await io.thumb((bad + (dir * 0.12))));
if ((after == null)) {
after = (await io.thumb(bad));
}
if ((after == null)) {
return null;
}
let left = Bounds$still(still, after, ref, 7).length;
return new Bounds_Side(((dir < 0) ? good : bad), still, (left < (still.length * 0.55)));
}
function Bounds$apart(a, b, cells) {
let n = 0;
for (let i = 0; (i < a.length); i = (i + 3 | 0)) {
if (Bounds$differs(a, b, i, 9)) {
n++;
}
}
return (n / cells);
}
async function Bounds$collect(io, mid, from, to, step) {
let list = new $List();
for (let t = from; (t <= (to + 1.0E-6)); t = (t + step)) {
if (((t < 0.03) || (t > (io.duration() - 0.03)))) {
continue;
}
let image = (await io.thumb(t));
if (((image != null) && (Bounds$apart(image, mid, (mid.length / 3 | 0)) >= 0.04))) {
list.add(new Bounds_Shot(t, image));
}
}
return list;
}
function Bounds$best(a, b, slack, cells) {
let min = 2;
let d = $rows(a.size(), b.size(), Float64Array);
for (let i = 0; (i < a.size()); i++) {
for (let j = 0; (j < b.size()); j++) {
d[i][j] = Bounds$apart(a.get(i)._image, b.get(j)._image, cells);
if ((d[i][j] < min)) {
min = d[i][j];
}
}
}
for (let i = (a.size() - 1 | 0); (i >= 0); i--) {
for (let j = 0; (j < b.size()); j++) {
if ((d[i][j] <= (min + slack))) {
return new Bounds_Pair(min, a.get(i), b.get(j));
}
}
}
return null;
}
async function Bounds$widen(io, own, ref, edge, dir) {
let duration = io.duration();
for (let n = 0; (n < 5); n++) {
let t = (edge + (dir * 0.07));
if (((t <= 0.03) || (t >= (duration - 0.03)))) {
return edge;
}
let image = (await io.thumb(t));
if ((image == null)) {
return edge;
}
let rest = Bounds$still(own, image, ref, 10);
if ((rest.length < Math.max(8, (own.length * 0.12)))) {
return edge;
}
let next = (await Bounds$walk(io, rest, ref, t, dir));
if ((Number.isNaN(next) || (((next - edge) * dir) <= 0))) {
return edge;
}
if (((Math.abs((next - edge)) > 0.4) && (Bounds$span(io, rest) < (Bounds$span(io, own) * 0.75)))) {
return edge;
}
edge = next;
}
return edge;
}
async function Bounds$grown(io, own, edge) {
if ((edge < 0.5)) {
return edge;
}
let plate = (await io.thumb(edge));
let story = (await io.thumb((edge - 0.42)));
if (((plate == null) || (story == null))) {
return edge;
}
let x0 = 2147483647;
let x1 = 0;
let y0 = 2147483647;
let y1 = 0;
for (let $a25 = own, $i25 = 0; $i25 < $a25.length; $i25++) {
let i = $a25[$i25];
let x = ((i / 3 | 0) % io.width() | 0);
let y = ((i / 3 | 0) / io.width() | 0);
x0 = Math.min(x0, x);
x1 = Math.max(x1, x);
y0 = Math.min(y0, y);
y1 = Math.max(y1, y);
}
let w = ((x1 - x0 | 0) * 0.36);
let h = ((y1 - y0 | 0) * 0.36);
let box = Int32Array.of(($round((x0 + w)) | 0), ($round((x1 - w)) | 0), ($round((y0 + h)) | 0), ($round((y1 - h)) | 0));
let a = Bounds$tone(io, plate, box);
let far = Bounds$gap(Bounds$tone(io, story, box), a);
let first = edge;
if ((far < 25)) {
return edge;
}
for (let t = (edge - 0.03333333333333333); ((edge - t) < 0.36); t = (t - 0.03333333333333333)) {
let image = (await io.thumb(t));
if (((image == null) || (Bounds$gap(Bounds$tone(io, image, box), a) > (far * 0.4)))) {
break;
}
first = t;
}
return first;
}
function Bounds$tone(io, image, box) {
let sum = new Float64Array(3);
let n = 0;
for (let y = box[2]; (y <= box[3]); y++) {
for (let x = box[0]; (x <= box[1]); x++, n++) {
for (let c = 0; (c < 3); c++) {
sum[c] += (image[Math.imul((Math.imul(y, io.width()) + x | 0), 3) + c | 0] & 255);
}
}
}
for (let c = 0; (c < 3); c++) {
sum[c] /= Math.max(1, n);
}
return sum;
}
function Bounds$gap(a, b) {
return Math.max(Math.abs((a[0] - b[0])), Math.max(Math.abs((a[1] - b[1])), Math.abs((a[2] - b[2]))));
}
function Bounds$span(io, cells) {
let left = 2147483647;
let right = (-1);
for (let $a26 = cells, $i26 = 0; $i26 < $a26.length; $i26++) {
let i = $a26[$i26];
let x = ((i / 3 | 0) % io.width() | 0);
left = Math.min(left, x);
right = Math.max(right, x);
}
return ((right - left | 0) + 1 | 0);
}
async function Bounds$left(io, own, ref, t) {
let image = (await io.thumb(t));
return ((image == null) ? NaN : (Bounds$still(own, image, ref, 10).length / own.length));
}
async function Bounds$walk(io, own, ref, from, dir) {
let good = from;
let bad = NaN;
let duration = io.duration();
for (let t = (from + (dir * 0.1)); (Math.abs((t - from)) <= 3); t = (t + (dir * 0.1))) {
if (((t <= 0.03) || (t >= (duration - 0.03)))) {
return ((dir < 0) ? 0 : duration);
}
let n = (await Bounds$left(io, own, ref, t));
if (Number.isNaN(n)) {
return NaN;
}
if ((n < 0.55)) {
bad = t;
break;
}
good = t;
}
if (Number.isNaN(bad)) {
return NaN;
}
while ((Math.abs((bad - good)) > 0.035)) {
let t = ((good + bad) / 2);
let n = (await Bounds$left(io, own, ref, t));
if (Number.isNaN(n)) {
return NaN;
}
if ((n < 0.55)) {
bad = t;
}
else {
good = t;
}
}
let rest = (await Bounds$left(io, own, ref, Math.max(0.03, Math.min((duration - 0.03), (bad + (dir * 0.2))))));
return ((rest < 0.45) ? ((dir < 0) ? good : bad) : NaN);
}
function Bounds$among(keys, key) {
if (keys.contains(key)) {
return true;
}
if ((key.length >= 5)) {
for (let k of keys) {
if (((k.length >= 5) && Words$typo(k, key))) {
return true;
}
}
}
return false;
}
async function Bounds$snap(io, y0, y1, from, to, last) {
let prev = (await io.thumb(from));
let at = NaN;
if ((prev == null)) {
return NaN;
}
let row = Math.imul(io.width(), 3);
let rows = (prev.length / row | 0);
let top = Math.max(0, Math.floor((y0 * rows)));
let bottom = Math.min(rows, Math.ceil((y1 * rows)));
let begin = 0;
let stop = 0;
if ((top < bottom)) {
begin = Math.imul($int(top), row);
stop = Math.imul($int(bottom), row);
}
let zone = ((stop - begin | 0) / 3 | 0);
for (let t = (from + 0.03333333333333333); (t <= (to + 1.0E-6)); t = (t + 0.03333333333333333)) {
if ((t >= (io.duration() - 0.03))) {
break;
}
let image = (await io.thumb(t));
if ((image == null)) {
break;
}
let n = 0;
for (let i = begin; (i < stop); i = (i + 3 | 0)) {
if (Bounds$differs(image, prev, i, 16)) {
n++;
}
}
prev = image;
if ((n < (zone * 0.3))) {
continue;
}
at = t;
if (!last) {
break;
}
}
return at;
}
async function Bounds$read(io, t, to) {
let list = (await io.lines(t));
if ((list != null)) {
for (let l of list) {
to.add(l.key());
}
}
}
function Bounds$fresh(s, outside, skip, to) {
for (let l of s._lines) {
let k = l.key();
if (((!l._own && !outside.contains(k)) && !skip.has(k))) {
to.add(l._text);
}
}
}
function Bounds$same(s, key, like) {
for (let l of s._lines) {
if (((($f(Math.abs($f(l._y0 - like._y0))) < 0.05) && ($f(Math.abs($f(l._x0 - like._x0))) < 0.12)) && (l.key() === key))) {
return l;
}
}
return null;
}
function Bounds$everywhere(samples, key, a, b, found) {
let all = 0;
let same = 0;
for (let s of samples) {
if ((((s._t > (a - 1.2)) && (s._t < (b + 1.2))) || Bounds$known(found, s._t))) {
continue;
}
all++;
for (let l of s._lines) {
let k = l.key();
if (((k.length < 4) || !Words$alike(k, key))) {
continue;
}
same++;
break;
}
}
return ((same > 0) && (same >= (all * 0.3)));
}
function Bounds$offer$Score(s) {
return (((s._sum >= 1.5) && (s._kinds.size() > 1)) && ((((s._kinds.contains("name") || s._kinds.contains("brand")) || (s._hits.size() > 2)) || s._kinds.contains("topic")) || s._kinds.contains("strong")));
}
async function Bounds$jump(io, y0, y1, from, to) {
let prev = (await io.thumb(from));
if ((prev == null)) {
return NaN;
}
let row = Math.imul(io.width(), 3);
let rows = (prev.length / row | 0);
let begin = Math.imul($int(Math.max(0, Math.floor((y0 * rows)))), row);
let stop = Math.imul($int(Math.min(rows, Math.ceil((y1 * rows)))), row);
let at = NaN;
let most = (((stop - begin | 0) / 3 | 0) * 0.3);
for (let t = (from + 0.03333333333333333); ((t <= (to + 1.0E-6)) && (t < (io.duration() - 0.03))); t = (t + 0.03333333333333333)) {
let image = (await io.thumb(t));
if ((image == null)) {
break;
}
let n = 0;
for (let i = begin; (i < stop); i = (i + 3 | 0)) {
if (Bounds$differs(image, prev, i, 16)) {
n++;
}
}
prev = image;
if ((n <= most)) {
continue;
}
most = n;
at = t;
}
return at;
}
class Scan_Page {
constructor(lines) {
this._lines = null;
this._lines = lines;
}
}
class Scan_Source {
soon(mark) {
}
}
class Scan_Place {
constructor(find, duration) {
this._find = null;
this._start = 0;
this._end = 0;
this._edge = 0;
this._read = false;
this._asked = false;
this._brief = false;
this._traits = null;
this._rate = null;
this._seg = null;
this._bare = (-99);
this._early = (-99);
this._score = (-99);
this._rated = (-1);
this._twins = new $IdentityMap();
this._find = find;
this._start = (find._head ? 0 : (find._from / 30));
this._end = (find._tail ? duration : (find._to / 30));
}
meets(o) {
return (Math.min(this._end, o._end) > Math.max(this._start, o._start));
}
same(o) {
return ((Math.min(this._end, o._end) - Math.max(this._start, o._start)) >= (0.45 * (Math.max(this._end, o._end) - Math.min(this._start, o._start))));
}
big(duration) {
return Math.max(0, Math.min(1, ((((this._end - this._start) / duration) - 0.35) / 0.2)));
}
rank(top) {
let more = (0.1 * (this._score - top._score));
return (this._edge + (this._find._told ? Math.max((-1), more) : more));
}
}
class Scan {
constructor(words, verdict, source, voice, paid) {
this._words = null;
this._bounds = null;
this._verdict = null;
this._source = null;
this._voice = null;
this._paid = false;
this._frames = 0;
this._style = null;
this._cut = false;
this._settling = false;
this._draft = null;
this._complete = false;
this._rough = false;
this._mounted = 0;
this._ready = 0;
this._misses = 0;
this._broken = 0;
this._fresh = 0;
this._hope = (-5.4);
this._samples = new $List();
this._places = new $List();
this._strong = new $List();
this._likely = new $List();
this._chosen = new $List();
this._denied = new $List();
this._queue = new $List();
this._kinds = new $List();
this._waiting = new $List();
this._thumbs = new $HashMap();
this._curious = new $HashMap();
this._weighed = new $HashSet();
this._checked = new $HashSet();
this._own = new $HashSet();
this._passing = new $HashSet();
this._hurried = new $HashSet();
this._found = new $List();
this._failed = "";
this._speech = Speech$NONE;
this._words = words;
this._verdict = verdict;
this._source = source;
this._voice = voice;
this._paid = paid;
this._bounds = new Bounds(words);
this._frames = Math.max(1, $int((source.duration() * 30)));
this._style = new Montage_Style(this._frames);
}
complete() {
return this._complete;
}
rough() {
return this._rough;
}
resume(source) {
this._source = source;
(this._failed = "");
this._broken = 0;
this._ready = 0;
this._thumbs.clear();
}
rest() {
this._thumbs.clear();
}
pressing(from, margin) {
if ((this._complete || !(this._failed.length === 0))) {
return false;
}
let end = this.duration();
let i = 0;
for (let t = Math.min(0.5, (end / 2)); ((t < (end - 0.08)) && (t < (from + margin))); t++, i++) {
if ((((((i % 2 | 0) === 0) && (t >= from)) && !this.seen(t, 0.045)) && !Scan$inside(this._found, t))) {
return true;
}
}
return (this._cut || !this._queue.isEmpty());
}
failed() {
return this._failed;
}
draft() {
return this._draft;
}
found() {
return this._found;
}
samples() {
return this._samples;
}
places() {
return this._places;
}
speech() {
return this._speech;
}
progress() {
return ((((((("\u0420\u0430\u0437\u043e\u0431\u0440\u0430\u043d\u043e \u043a\u0430\u0434\u0440\u043e\u0432 " + this._mounted) + " \u0438\u0437 ") + this._frames) + ", \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u043d\u043e \u0441\u0442\u0440\u0430\u043d\u0438\u0446 ") + this._samples.size()) + (this._complete ? ", \u0440\u043e\u043b\u0438\u043a \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0435\u043d \u0432\u0435\u0441\u044c" : (this._rough ? ", \u0448\u0451\u043b \u043e\u0431\u0445\u043e\u0434 \u043e\u0441\u0442\u0430\u043b\u044c\u043d\u044b\u0445 \u0441\u0435\u043a\u0443\u043d\u0434" : ", \u0447\u0438\u0442\u0430\u043b\u0438\u0441\u044c \u043f\u043e\u0434\u043e\u0437\u0440\u0438\u0442\u0435\u043b\u044c\u043d\u044b\u0435 \u043c\u0435\u0441\u0442\u0430"))) + ((this._failed.length === 0) ? "" : (", \u0441\u0431\u043e\u0439 " + this._failed)));
}
duration() {
return this._source.duration();
}
width() {
return 40;
}
async thumb(t) {
if (!(t < this.duration())) {
return null;
}
let mark = Math.max(0, Math.min((this._frames - 1 | 0), Scan$mark(t)));
let image = this._thumbs.get(mark);
if ((image != null)) {
return image;
}
this._ready = Math.max(this._ready, Math.min(this._frames, (await this._source.reach((mark + 1 | 0)))));
if ((this._thumbs.size() > 300)) {
this._thumbs.clear();
}
this._thumbs.put(mark, (image = Montage$unpack(this._source.at(mark))));
return image;
}
async lines(t) {
let s = (await this.look(t));
return ((s == null) ? null : s._lines);
}
soon(t) {
if ((((t > 0.05) && (t < (this.duration() - 0.05))) && !this.seen(t, 0.045))) {
this._source.soon(Math.min((this._frames - 1 | 0), Scan$mark(t)));
}
}
draft$1(s) {
for (let f of this._found) {
if ((((s != null) && (s._end > f._start)) && (s._start < f._end))) {
s = null;
}
}
let top = (-99);
if ((s != null)) {
for (let f of this.montage(0).at$2(s._start, s._end)) {
f._sum = s._score;
let p = new Scan_Place(f, this.duration());
this.weigh$1(p);
top = Math.max(top, (p._score - (3 * p.big(this.duration()))));
}
}
this._draft = (((s != null) && (top >= 2.75)) ? s : null);
}
seen(t, gap) {
for (let s of this._samples) {
if ((Math.abs((s._t - t)) < gap)) {
return true;
}
}
return false;
}
async look(t) {
for (let s of this._samples) {
if ((Math.abs((s._t - t)) < 0.045)) {
return s;
}
}
if (!(t < this.duration())) {
return null;
}
let image = (await this.thumb(t));
let page = (await this._source.read(Math.max(0, Math.min((this._frames - 1 | 0), Scan$mark(t)))));
if ((page == null)) {
return null;
}
let lines = this._bounds.whole(page._lines);
for (let l of lines) {
l._kind = this.kind(l);
l._own = this._own.contains(l._kind);
}
let s = new Bounds_Sample(t, lines, image, this.telling(lines));
let i = this._samples.size();
while (((i > 0) && (this._samples.get((i - 1 | 0))._t > t))) {
i--;
}
this._samples.insert(i, s);
this._fresh++;
this._broken = 0;
if (s._hits) {
await this.settle(s);
}
return s;
}
telling(lines) {
for (let l of lines) {
if ((!l._own && this._words.telling$String(l._text))) {
return true;
}
}
return false;
}
async settle(s) {
if ((this._settling || Scan$inside(this._found, s._t))) {
return;
}
this._settling = true;
try {
for (let l of s._lines) {
if (((l._own || this._passing.contains(l._kind)) || !this._words.telling$String(l._text))) {
continue;
}
let run = this.run(l._kind, s._t);
if (((run[2] < 3) || ((run[1] - run[0]) < 2.5))) {
continue;
}
if (((run[1] - run[0]) <= 13)) {
let t = (await this.beyond(run[0], run[1]));
if ((t < 0)) {
continue;
}
if ((!(await this.shows(t, l._kind)) || !(await this.shows((Math.floor((((t > run[1]) ? (run[1] + t) : (run[0] + t)) / 2)) + 0.5), l._kind)))) {
this._passing.add(l._kind);
continue;
}
run = this.run(l._kind, s._t);
}
if ((((run[1] - run[0]) > 13) && (run[2] >= (run[3] * 0.8)))) {
this.own(l._kind);
}
}
}
catch ($e27) {
if ($e27 instanceof Bounds_Stop) {
let e = $e27;
if (e._broken) {
this._broken++;
}
}
else throw $e27;
}
finally {
this._settling = false;
}
}
async shows(t, kind) {
let s = (await this.look(t));
return ((s != null) && Scan$has(s, kind));
}
run(kind, t) {
let run = Float64Array.of(t, t, 0, 0);
for (let i = (this._samples.size() - 1 | 0); (i >= 0); i--) {
let s = this._samples.get(i);
if (((((s._t < run[0]) && ((run[0] - s._t) <= 7)) && Scan$has(s, kind)) && !Scan$inside(this._found, s._t))) {
run[0] = s._t;
}
}
for (let s of this._samples) {
if (((((s._t > run[1]) && ((s._t - run[1]) <= 7)) && Scan$has(s, kind)) && !Scan$inside(this._found, s._t))) {
run[1] = s._t;
}
}
for (let s of this._samples) {
if (((((s._small != null) && (s._t >= run[0])) && (s._t <= run[1])) && !Scan$inside(this._found, s._t))) {
run[3]++;
if (Scan$has(s, kind)) {
run[2]++;
}
}
}
return run;
}
async beyond(from, to) {
let t = (0.5 + (2 * Math.ceil((((from + 13) - 0.3) / 2))));
if (((t < (this.duration() - 0.08)) && (((t * 30) + 1) < (await this._source.reach(0))))) {
return t;
}
t = (0.5 + (2 * Math.floor((((to - 13) - 0.7) / 2))));
return ((t > 0) ? t : (-1));
}
own(kind) {
this._own.add(kind);
for (let s of this._samples) {
if (Scan$has(s, kind)) {
for (let l of s._lines) {
if ((l._kind === kind)) {
l._own = true;
}
}
s._hits = this.telling(s._lines);
}
}
for (let i = this._waiting.iterator(); i.hasNext(); ) {
if (!i.next()._hits) {
i.remove();
}
}
this._curious.clear();
}
kind(l) {
let key = l.key();
for (let i = 0; (i < this._kinds.size()); i++) {
if ((this._kinds.get(i).key() === key)) {
return i;
}
}
if ((key.length >= 5)) {
for (let i = 0; (i < this._kinds.size()); i++) {
let o = this._kinds.get(i);
if (((((o.key().length >= 5) && ($f(Math.abs($f($f($f(l._y0 + l._y1) - o._y0) - o._y1))) < 0.04)) && ($f(Math.abs($f($f($f(l._x0 + l._x1) - o._x0) - o._x1))) < 0.12)) && Words$typo(key, o.key()))) {
return i;
}
}
}
this._kinds.add(l);
return (this._kinds.size() - 1 | 0);
}
async step(from) {
if ((this._complete || !(this._failed.length === 0))) {
return false;
}
if (!(this.duration() > 2)) {
return this.close();
}
try {
if ((((await this._source.reach(0)) < this._mounted) && ((await this._source.reach(this._mounted)) < this._mounted))) {
this.fail("decoder");
return false;
}
let said = this._voice();
if ((said !== this._speech)) {
this._speech = said;
this.weigh();
}
if ((await this.mount(from))) {
return (this._failed.length === 0);
}
let t = this.next(from);
await this.revisit();
if ((t == null)) {
if ((this._mounted === this._frames)) {
return (await this.finish());
}
await this._source.reach(this.goal(from));
return true;
}
let s = (await this.look(t));
this._queue.remove(t);
if ((s == null)) {
this._samples.insert(this.place(t), new Bounds_Sample(t, new $List(), null, false));
if (((++this._misses) > 12)) {
this.fail("frames");
}
return (this._failed.length === 0);
}
this._misses = 0;
this.near(s);
await this.accept(s);
if ((this._rough && this._queue.isEmpty())) {
await this.plates();
}
}
catch ($e28) {
if ($e28 instanceof Bounds_Stop) {
let e = $e28;
if ((e._broken && ((++this._broken) > 40))) {
this.fail("reader");
}
}
else throw $e28;
}
return (this._failed.length === 0);
}
place(t) {
let i = this._samples.size();
while (((i > 0) && (this._samples.get((i - 1 | 0))._t > t))) {
i--;
}
return i;
}
close() {
this._complete = (this._rough = true);
this._thumbs.clear();
return false;
}
fail(reason) {
this._failed = reason;
this._thumbs.clear();
}
goal(from) {
let end = this.duration();
let now = (this._mounted / 30);
let to = ((from > 0) ? Math.max((from + 12), ((this._mounted === 0) ? 12 : (now + 20))) : (now + 60));
return ((to > (end - 10)) ? this._frames : $int((to * 30)));
}
async mount(from) {
if ((this._mounted >= this._frames)) {
return false;
}
let goal = this.goal(from);
let have = (await this._source.reach(0));
if ((have < goal)) {
if ((this.page(from) != null)) {
return false;
}
have = (await this._source.reach(goal));
}
let to = Math.min(this._frames, have);
let a = $int(Math.max(0, (this._mounted - 720)));
if (((to > (this._frames - 300 | 0)) && (to < this._frames))) {
to = Math.min(this._frames, (await this._source.reach(this._frames)));
}
if ((to <= this._mounted)) {
this.fail("decoder");
return true;
}
let m = new Montage((($r) => (a0) => $r.at(a0))(this._source), a, to, (a === 0), (to === this._frames));
for (let f of m.find()) {
this.add(f);
}
this._style.learn((($r) => (a0) => $r.at(a0))(this._source), Math.max(0, (this._mounted - 60 | 0)), to, this._frames);
this._mounted = to;
this.weigh();
return true;
}
montage(from) {
let to = Math.max(1, Math.max(this._mounted, this._ready));
return new Montage((($r) => (a0) => $r.at(a0))(this._source), from, to, (from === 0), (to === this._frames));
}
add(f) {
for (let p of this._places) {
if (((((((Math.abs((p._find._from - f._from | 0)) | 0) <= 1) && ((Math.abs((p._find._to - f._to | 0)) | 0) <= 1)) && (!p._find._head === !f._head)) && (!p._find._tail === !f._tail)) && (!p._find._told === !f._told))) {
p._find._votes = Math.max(p._find._votes, f._votes);
return p;
}
}
let p = new Scan_Place(f, this.duration());
this._places.add(p);
if (f._outer) {
return p;
}
if (f.strong()) {
let i = this._strong.size();
while (((i > 0) && (this._strong.get((i - 1 | 0)).length() < f.length()))) {
i--;
}
this._strong.insert(i, f);
}
if ((f.strong() || f._told)) {
this._likely.add(p);
}
return p;
}
pages(p) {
let in$ = new $List();
let out = new $List();
let middle = ((p._start + p._end) / 2);
for (let t = (Math.floor(p._start) + 0.5); (t < (p._end - 0.05)); t++) {
if ((t > (p._start + 0.1))) {
in$.add(t);
}
}
if ((in$.size() < 3)) {
for (let t = Math.ceil((p._start + 0.1)); (t < (p._end - 0.05)); t++) {
if ((t > (p._start + 0.1))) {
in$.add(t);
}
}
}
in$.sort(((a, b) => $cmp(Math.abs((a - middle)), Math.abs((b - middle)))));
for (let t = (Math.floor((p._start - 0.5)) - 0.5), n = 0; (n < 2); t--) {
if ((t < (p._start - 0.5))) {
n++;
if ((t > 0.05)) {
out.add(t);
}
}
}
for (let t = (Math.ceil(p._end) + 0.5), n = 0; (n < 2); t++) {
n++;
if ((t < (this.duration() - 0.08))) {
out.add(t);
}
}
out.sort(((a, b) => $cmp(Math.abs((a - middle)), Math.abs((b - middle)))));
let all = $List.from(in$.subList(0, Math.min(2, in$.size())));
all.addAll(out.subList(0, Math.min(2, out.size())));
all.addAll(in$.subList(Math.min(2, in$.size()), in$.size()));
all.addAll(out.subList(Math.min(2, out.size()), out.size()));
return all;
}
page(from) {
let line = new $List();
for (let p of this._places) {
if (this.open(p)) {
line.add(p);
}
}
line.sort(((a, b) => $cmp(Scan$order(a, from), Scan$order(b, from))));
let first = null;
let ahead = 0;
for (let p of line) {
let read = true;
for (let t of this.pages(p)) {
if (this.seen(t, 0.045)) {
continue;
}
read = false;
if ((first == null)) {
first = t;
}
else {
if ((t !== first)) {
this.soon(t);
if (((++ahead) === 2)) {
return first;
}
}
}
}
p._read = read;
}
return first;
}
next(from) {
let t = this.page(from);
if ((t != null)) {
return t;
}
if (((this._mounted < this._frames) && (this._mounted < ((from + 45) * 30)))) {
return null;
}
this._rough = (this._mounted === this._frames);
while (!this._queue.isEmpty()) {
t = this._queue.get(0);
if (((((t > 0.05) && (t < (this.duration() - 0.08))) && !this.seen(t, 0.045)) && !Scan$inside(this._found, t))) {
return t;
}
this._queue.removeAt(0);
}
return this.sweep(from);
}
sweep(from) {
let line = new $List();
let end = this.duration();
let close = (end - 0.12);
if ((((this._mounted === this._frames) && !this.seen(close, 0.045)) && !Scan$inside(this._found, close))) {
line.add(Float64Array.of(4, close));
}
let i = 0;
for (let t = Math.min(0.5, (end / 2)); (t < (end - 0.08)); t++, i++) {
if (((this.seen(t, 0.045) || Scan$inside(this._found, t)) || ((t * 30) >= this._mounted))) {
continue;
}
let even = ((i % 2 | 0) === 0);
if ((!even && !this.wanted(t))) {
continue;
}
let order = ((t < from) ? 5 : (((from > 0) && (t < (from + 14))) ? 1 : (((Math.abs(((t / end) - 0.5)) < 0.2) || (t > (end - 8))) ? 2 : 3)));
if (this.spoken(t)) {
order = 0;
}
line.add(Float64Array.of((((order * 2) + (even ? 0 : 1)) + (t / 10000)), t));
}
line.sort(((a, b) => $cmp(a[0], b[0])));
for (let k = 1; ((k <= 2) && (k < line.size())); k++) {
this.soon(line.get(k)[1]);
}
return (line.isEmpty() ? null : line.get(0)[1]);
}
spoken(t) {
for (let w of this._speech._windows) {
if ((((w._score > (-0.5)) && (t > (w._start - 1))) && (t < (w._end + 1)))) {
return true;
}
}
return false;
}
wanted(t) {
for (let s of this._samples) {
if ((Math.abs((s._t - t)) < 1.05)) {
let known = this._curious.get(s._t);
if ((!known === !null)) {
known = s._hits;
for (let l of s._lines) {
known = (known | (!l._own && ((this._words.line(l._text) != null) || (this._words.weak(l._text, new $List()) != null))));
}
this._curious.put(s._t, known);
}
if (known) {
return true;
}
}
}
return false;
}
async finish() {
if (!(await this.plates())) {
return (this._failed.length === 0);
}
if (((!this._waiting.isEmpty() || !this._queue.isEmpty()) || (this.next(0) != null))) {
return true;
}
if (!(await this.again())) {
return (this._failed.length === 0);
}
if ((this.next(0) != null)) {
return true;
}
this.weigh();
return this.close();
}
weigh$1(p) {
let others = new $List();
for (let list of new $List([this._likely, this._chosen])) {
for (let o of list) {
if (((o._find._to < (p._find._from - 15 | 0)) || (o._find._from > (p._find._to + 15 | 0)))) {
others.add(Float64Array.of(o._start, o._end));
}
}
}
let twin = 0;
let twins = new $List();
if ((p._bare >= (this._hope - 2))) {
for (let o of this._places) {
if (((((o === p) || (o._bare < (this._hope - 2))) || (Math.abs((o._find.length() - p._find.length())) > 0.25)) || o.meets(p))) {
continue;
}
let same = p._twins.get(o);
if ((same == null)) {
p._twins.put(o, (same = this.montage(0).twin(p._find, o._find)));
o._twins.put(p, same);
}
twin = Math.max(twin, same);
if ((same > 0.7)) {
twins.add(o._find);
}
}
}
let crowd = Montage$crowd(this._strong, p._find, twins, this.duration());
if ((p._rated !== this._mounted)) {
p._rate = this._style.rate(p._find);
p._rated = this._mounted;
}
p._traits = new Traits(p._find, null, others, this._words, this._speech, this._verdict._plate, this.duration(), crowd, twin, p._rate, this._paid);
p._score = (p._early = (p._find._told ? 0 : this._verdict.early(p._traits)));
if ((p._bare === (-99))) {
p._bare = p._early;
}
if (((p._early < this._hope) && !p._asked)) {
return;
}
p._traits = new Traits(p._find, this._samples, others, this._words, this._speech, this._verdict._plate, this.duration(), crowd, twin, p._rate, this._paid);
p._score = this._verdict.score(p._traits, p._find._told);
p._edge = this._verdict.edge(p._traits);
}
shut(p) {
return (((!p._find._told && !p._asked) && (p._early < this._hope)) && ((p._end - p._start) <= 22));
}
wake(shut) {
shut.sort(((a, b) => $cmp(b._early, a._early)));
let n = 0;
for (let p of shut) {
if ((p._find._outer || ((n++) < 6))) {
this.ask(p);
}
}
}
ask(p) {
if (((p._asked || p._find._told) || (p._early >= this._hope))) {
return;
}
p._asked = true;
this.weigh$1(p);
}
weigh() {
for (let p of $List.from(this._places)) {
if ((p._bare === (-99))) {
this.weigh$1(p);
}
}
for (let p of this._places) {
this.weigh$1(p);
}
this._fresh = 0;
this.choose();
}
near(s) {
if ((this._fresh >= 8)) {
this.weigh();
return;
}
let any = false;
for (let p of this._places) {
if (((s._t > (p._start - 2.6)) && (s._t < (p._end + 2.6)))) {
this.weigh$1(p);
any = true;
}
}
if (any) {
this.choose();
}
}
least(p) {
let in$ = 0;
let out = 0;
for (let s of this._samples) {
if (((s._t > (p._start + 0.1)) && (s._t < (p._end - 0.05)))) {
in$++;
}
else {
if ((((s._t < (p._start - 0.5)) && (s._t > (p._start - 3))) || ((s._t > (p._end + 0.5)) && (s._t < (p._end + 3))))) {
out++;
}
}
}
if (((p._traits == null) || !p._traits._proof)) {
return 1000000000;
}
let big = p.big(this.duration());
let least = (((2 + (3 * big)) - ((3 * p._traits._over) * (1 - big))) + (p._find._outer ? 2 : 0));
if ((in$ === 0)) {
least = (least + 3.5);
}
else {
if ((!p._read && ((in$ < 2) || (out < 2)))) {
least = (least + 1.5);
}
}
return (((p._seg != null) && this._found.contains(p._seg)) ? (least - 0.3) : least);
}
choose() {
let good = new $List();
let kept = new $List();
for (let p of this._places) {
if (((((p._end - p._start) >= 1.2) && ((p._end - p._start) <= 22)) && (p._score >= this.least(p)))) {
good.add(p);
}
}
good.sort(((a, b) => ((!a._find._outer !== !b._find._outer) ? (a._find._outer ? 1 : (-1)) : $cmp(b._score, a._score))));
for (let p of good) {
if ((Scan$meets(kept, p) || this.rest$2(kept, p))) {
continue;
}
if (p._find._outer) {
kept.add(this.scene(p, kept));
continue;
}
for (let o of this._places) {
if (o.same(p)) {
this.ask(o);
}
}
let best = p;
let near = ((Math.max(this.least(p), p._score) - 4) - (this._rough ? 0 : 2));
for (let o of this._places) {
if (((((!o._find._outer && o.same(p)) && ((o._score >= near) || (o._find._told && (o._score >= (o._brief ? 0 : Math.min(this.least(o), 2)))))) && (o.rank(p) > best.rank(p))) && !Scan$meets(kept, o))) {
best = o;
}
}
kept.add(this.cut(best, kept));
}
let out = new $List();
for (let p of kept) {
if ((p._seg == null)) {
(p._seg = new Bounds_Seg(p._start, p._end, p._score, (p._find._quiet > 0.8), !p._find._told, "", new $List([p._traits._note])));
}
out.add(p._seg);
}
this._chosen = kept;
if (!out.equals(this._found)) {
this._found = out;
}
}
cut(p, kept) {
let tail = (p._end > (this.duration() - 0.1));
let head = (p._start < 0.1);
let best = p;
for (let o of this._places) {
if (((!o._find._outer || !(o._find._tail ? tail : head)) || Scan$meets(kept, o))) {
continue;
}
let more = (o._find._tail ? (p._start - o._start) : (o._end - p._end));
if ((((more > 0) && (more <= 1)) && ((best === p) || ((o._end - o._start) < (best._end - best._start))))) {
best = o;
}
}
if ((best !== p)) {
this.ask(best);
}
return best;
}
scene(p, kept) {
let all = new $List();
let most = 0;
for (let o of this._places) {
if (((o._find._outer && (!o._find._tail === !p._find._tail)) && !Scan$meets(kept, o))) {
this.ask(o);
all.add(o);
(most = Math.max(most, o._traits.get("words")));
}
}
for (let o of all) {
if ((((o._end - o._start) < (p._end - p._start)) && (o._traits.get("words") >= (most * 0.95)))) {
p = o;
}
}
return p;
}
rest$2(kept, p) {
if (p._traits._shown) {
return false;
}
for (let k of kept) {
if ((((p._start - k._end) > 0.5) || ((k._start - p._end) > 0.5))) {
continue;
}
let near = false;
let own = false;
for (let s of this._samples) {
if (((s._hits && (s._t > p._start)) && (s._t < p._end))) {
if (((s._t < (k._end + 0.6)) && (s._t > (k._start - 0.6)))) {
near = true;
}
else {
own = true;
}
}
}
if ((near && !own)) {
return true;
}
}
return false;
}
async accept(s) {
let t = s._t;
if (((!s._hits || Scan$inside(this._denied, t)) || (Scan$inside(this._found, t) && this.told(t)))) {
return;
}
let shut = new $List();
for (let p of this._places) {
if (((this.shut(p) && (t > p._start)) && (t < p._end))) {
shut.add(p);
}
}
this.wake(shut);
if (this.covered(t)) {
await this.hurry(s);
this._waiting.add(s);
return;
}
let seg;
try {
seg = (await this._bounds.decide$Io_List_Sample(this, this._samples, s));
}
catch ($e29) {
if ($e29 instanceof Bounds_Stop) {
let e = $e29;
this._waiting.add(s);
this._cut = true;
if ((e._broken && ((++this._broken) > 40))) {
this.fail("reader");
}
return;
}
else throw $e29;
}
finally {
this._draft = null;
}
if ((seg === Bounds$REFUSED)) {
let list = this._bounds.group(this._samples, s);
if (list.isEmpty()) {
return;
}
this._denied.add(new Bounds_Seg(list.get(0)._t, (list.get((list.size() - 1 | 0))._t + 0.1), 0, false, false, "", new $List()));
}
else {
if ((seg != null)) {
this.tell(seg, true);
}
else {
if (!this.seen((t + 0.5), 0.3)) {
this._queue.add((t + 0.5));
}
if (!this.seen((t - 0.5), 0.3)) {
this._queue.add((t - 0.5));
}
}
}
}
async hurry(s) {
for (let f of this._found) {
if ((((s._t > f._start) && (s._t < f._end)) && this._hurried.add(s))) {
try {
let seg = (await this._bounds.quick(this, this._samples, f._start, f._end));
if ((seg != null)) {
this.tell(seg, false);
}
return;
}
catch ($e30) {
if ($e30 instanceof Bounds_Stop) {
let e = $e30;
this._hurried.remove(s);
this._cut = true;
if ((e._broken && ((++this._broken) > 40))) {
this.fail("reader");
}
return;
}
else throw $e30;
}
}
}
}
told(t) {
for (let p of this._likely) {
if ((((p._find._told && !p._brief) && (t > p._start)) && (t < p._end))) {
return true;
}
}
return false;
}
async again() {
for (let f of $List.from(this._found)) {
let seed = null;
for (let s of this._samples) {
if ((((s._hits && (s._t > f._start)) && (s._t < f._end)) && ((seed == null) || (Math.abs((s._t - ((f._start + f._end) / 2))) < Math.abs((seed._t - ((f._start + f._end) / 2))))))) {
seed = s;
}
}
if (((seed == null) || !this._checked.add(seed))) {
continue;
}
try {
let seg = (await this._bounds.decide$Io_List_Sample(this, this._samples, seed));
if (((seg != null) && (seg !== Bounds$REFUSED))) {
this.tell(seg, true);
}
}
catch ($e31) {
if ($e31 instanceof Bounds_Stop) {
let e = $e31;
this._checked.remove(seed);
if ((e._broken && ((++this._broken) > 40))) {
this.fail("reader");
}
return false;
}
else throw $e31;
}
finally {
this._draft = null;
}
}
return true;
}
async revisit() {
this._cut = false;
for (let s of $List.from(this._waiting)) {
if ((!this.covered(s._t) || ((Scan$inside(this._found, s._t) && !this._hurried.contains(s)) && !this.told(s._t)))) {
this._waiting.remove(s);
await this.accept(s);
}
}
}
covered(t) {
for (let p of this._places) {
if (((this.open(p) && (t > (p._start - 0.3))) && (t < (p._end + 0.3)))) {
return true;
}
}
return false;
}
open(p) {
return ((!p._read && (p._asked || (p._early >= this._hope))) && (p._score >= (this._hope - 1)));
}
tell(s, last) {
if (last) {
for (let p of $List.from(this._places)) {
if ((p._brief && ((Math.min(p._end, s._end) - Math.max(p._start, s._start)) >= (0.45 * (Math.max(p._end, s._end) - Math.min(p._start, s._start)))))) {
this._places.remove(p);
this._likely.remove(p);
}
}
}
let top = (-99);
for (let f of this.montage(0).at$2(s._start, s._end)) {
if (f._told) {
f._sum = s._score;
f._exact = s._exact;
f._paused = s._paused;
}
let before = this._places.size();
let p = this.add(f);
if ((!last && (this._places.size() > before))) {
p._brief = f._told;
}
this.weigh$1(p);
top = Math.max(top, p._score);
}
let same = new $List();
for (let p of this._places) {
if ((this.shut(p) && ((Math.min(p._end, s._end) - Math.max(p._start, s._start)) >= (0.7 * (s._end - s._start))))) {
same.add(p);
}
}
this.wake(same);
this.choose();
if ((last && (top < 2))) {
this._denied.add(s);
}
}
async plates() {
for (let p of this._bounds.plates(this._samples, this.duration(), this._found)) {
let middle = ((p._run.get(0)._t + p._run.get((p._run.size() - 1 | 0))._t) / 2);
if ((Scan$inside(this._found, middle) || !this._weighed.add((($round(middle) + " ") + $str($TreeSet.from(p._hits.keySet())))))) {
continue;
}
try {
let seg = (await this._bounds.decide$Io_List_Plate(this, this._samples, p));
if (((seg != null) && (seg !== Bounds$REFUSED))) {
this.tell(seg, true);
}
}
catch ($e32) {
if ($e32 instanceof Bounds_Stop) {
let e = $e32;
this._weighed.clear();
if ((e._broken && ((++this._broken) > 40))) {
this.fail("reader");
}
return false;
}
else throw $e32;
}
finally {
this._draft = null;
}
}
return true;
}
static mark = Scan$mark;
static has = Scan$has;
static inside = Scan$inside;
static order = Scan$order;
static meets = Scan$meets;
}
function Scan$mark(t) {
return $int(Math.floor(((t * 30) + 0.01)));
}
function Scan$has(s, kind) {
for (let l of s._lines) {
if ((l._kind === kind)) {
return true;
}
}
return false;
}
function Scan$inside(list, t) {
for (let s of list) {
if (((t >= (s._start - 0.05)) && (t < s._end))) {
return true;
}
}
return false;
}
function Scan$order(p, from) {
let wait = ((from <= 0) ? 0 : ((p._end < from) ? 60 : Math.max(0, (p._start - from))));
return (wait - (2 * Math.max(p._early, p._score)));
}
function Scan$meets(list, p) {
for (let k of list) {
if (k.meets(p)) {
return true;
}
}
return false;
}
$mix(Scan, Bounds_Io);
class TextReader_Line {
constructor(text, sure, box) {
this._text = null;
this._sure = 0;
this._x0 = 0;
this._y0 = 0;
this._x1 = 0;
this._y1 = 0;
this._text = text;
this._sure = sure;
this._x0 = box._x0;
this._y0 = box._y0;
this._x1 = box._x1;
this._y1 = box._y1;
}
}
class TextReader_Box {
constructor() {
this._x0 = 0;
this._y0 = 0;
this._x1 = 0;
this._y1 = 0;
this._mark = null;
this._size = 0;
this._text = null;
this._sure = 0;
}
}
class TextReader_Known {
constructor() {
this._clips = (($o1) => new (class extends $LinkedHashMap {
removeEldestEntry(old) {
return (this.size() > 3);
}
})(8, 0.75, true))(this);
}
find(clip, box) {
let list = this._clips.get(clip);
if ((list != null)) {
for (let old of list) {
if (TextReader$same(old, box)) {
return old;
}
}
}
return null;
}
add(clip, box) {
let list = this._clips.get(clip);
if ((list == null)) {
this._clips.put(clip, (list = new $Deque()));
}
list.addFirst(box);
if ((list.size() > 1500)) {
list.removeLast();
}
}
}
class TextReader_Axis {
constructor(start, size, out, max) {
this._from = null;
this._count = null;
this._weight = null;
let step = (size / out);
this._from = new Int32Array(out);
this._count = new Int32Array(out);
this._weight = new Array(out).fill(null);
for (let i = 0; (i < out); i++) {
let a = (start + (i * step));
let b = Math.max((a + 1), (a + step));
let first = $int(Math.floor(a));
let n = ($int(Math.ceil(b)) - first | 0);
let w = new Float32Array(n);
let used = 0;
for (let k = 0; (k < n); k++) {
let part = (Math.min(((first + k | 0) + 1 | 0), b) - Math.max((first + k | 0), a));
if ((part > 1.0E-6)) {
w[k] = $f((part / (b - a)));
used = (k + 1 | 0);
}
}
this._from[i] = first;
this._count[i] = used;
this._weight[i] = w;
}
}
}
class TextReader {
constructor(env, find, read, chars, known) {
this._env = null;
this._find = null;
this._read = null;
this._chars = null;
this._direct = null;
this._known = null;
this._colors = new Float32Array(0);
this._input = new Float32Array(0);
this._seen = new Uint8Array(0);
this._stack = new Int32Array(0);
this._known = known;
this._env = env;
this._find = find;
this._read = read;
this._chars = chars;
}
resample(data, offset, w, h, x, y, cw, ch, outW, outH) {
let xs = new TextReader_Axis(x, cw, outW, w);
let ys = new TextReader_Axis(y, ch, outH, h);
if ((this._colors.length < Math.imul(Math.imul(outW, outH), 3))) {
this._colors = new Float32Array(Math.imul(Math.imul(outW, outH), 3));
}
let out = this._colors;
for (let j = 0, p = 0; (j < outH); j++) {
for (let i = 0; (i < outW); i++, p = (p + 3 | 0)) {
let r = 0;
let g = 0;
let b = 0;
for (let q = 0; (q < ys._count[j]); q++) {
let row = Math.imul(Math.min((h - 1 | 0), Math.max(0, (ys._from[j] + q | 0))), w);
let fy = ys._weight[j][q];
for (let c = 0; (c < xs._count[i]); c++) {
let k = (offset + Math.imul((row + Math.min((w - 1 | 0), Math.max(0, (xs._from[i] + c | 0))) | 0), 4) | 0);
let f = $f(fy * xs._weight[i][c]);
r = $f(r + $f($f((data[k] & 255)) * f));
g = $f(g + $f($f((data[k + 1 | 0] & 255)) * f));
b = $f(b + $f($f((data[k + 2 | 0] & 255)) * f));
}
}
out[p] = r;
out[p + 1 | 0] = g;
out[p + 2 | 0] = b;
}
}
return out;
}
hand(size) {
if (((this._direct == null) || (this._direct.capacity() < size))) {
this._direct = $ByteBuffer.allocateDirect(Math.imul(size, 4)).order($ByteOrder.nativeOrder()).asFloatBuffer();
}
this._direct.clear();
this._direct.put(this._input, 0, size).flip();
return this._direct;
}
room(size) {
if ((this._input.length < size)) {
this._input = new Float32Array(size);
}
}
async lines(data, offset, fw, fh) {
let w = ((fw > fh) ? 544 : 320);
let h = $int(Math.max(32, (Math.floor(((((fh * w) / fw) / 32) + 0.5)) * 32)));
let n = Math.imul(w, h);
let rgb = this.resample(data, offset, fw, fh, 0, 0, fw, fh, w, h);
this.room(Math.imul(3, n));
for (let i = 0, p = 0; (i < n); i++, p = (p + 3 | 0)) {
this._input[i] = $f($f($f(rgb[p + 2 | 0] / 255) - TextReader$MEAN[0]) / TextReader$STD[0]);
this._input[n + i | 0] = $f($f($f(rgb[p + 1 | 0] / 255) - TextReader$MEAN[1]) / TextReader$STD[1]);
this._input[Math.imul(2, n) + i | 0] = $f($f($f(rgb[p] / 255) - TextReader$MEAN[2]) / TextReader$STD[2]);
}
let p;
{
let tensor = $OnnxTensor.createTensor(this._env, this.hand(Math.imul(3, n)), Float64Array.of(1, 3, h, w));
try {
{
let result = (await this._find.run(new $HashMap().with(this._find.getInputNames().iterator().next(), tensor)));
try {
p = TextReader$flat(result.get(0));
}
finally { result.close(); }
}
}
finally { tensor.close(); }
}
if ((this._seen.length < n)) {
this._seen = new Uint8Array(n);
this._stack = new Int32Array(n);
}
else {
this._seen.fill(false);
}
let out = new $List();
for (let s = 0; (s < n); s++) {
if ((this._seen[s] || (p[s] <= 0.30000001192092896))) {
continue;
}
let top = 0;
let count = 0;
let x0 = w;
let x1 = 0;
let y0 = h;
let y1 = 0;
let sum = 0;
this._stack[top++] = s;
this._seen[s] = true;
while ((top > 0)) {
let i = this._stack[--top];
let x = (i % w | 0);
let y = (i / w | 0);
sum = (sum + p[i]);
count++;
x0 = Math.min(x0, x);
x1 = Math.max(x1, x);
y0 = Math.min(y0, y);
y1 = Math.max(y1, y);
if ((((x > 0) && !this._seen[i - 1 | 0]) && (p[i - 1 | 0] > 0.30000001192092896))) {
this._seen[i - 1 | 0] = true;
this._stack[top++] = (i - 1 | 0);
}
if ((((x < (w - 1 | 0)) && !this._seen[i + 1 | 0]) && (p[i + 1 | 0] > 0.30000001192092896))) {
this._seen[i + 1 | 0] = true;
this._stack[top++] = (i + 1 | 0);
}
if ((((y > 0) && !this._seen[i - w | 0]) && (p[i - w | 0] > 0.30000001192092896))) {
this._seen[i - w | 0] = true;
this._stack[top++] = (i - w | 0);
}
if ((((y < (h - 1 | 0)) && !this._seen[i + w | 0]) && (p[i + w | 0] > 0.30000001192092896))) {
this._seen[i + w | 0] = true;
this._stack[top++] = (i + w | 0);
}
}
let bw = ((x1 - x0 | 0) + 1 | 0);
let bh = ((y1 - y0 | 0) + 1 | 0);
if ((((bw < 6) || (bh < 3)) || ((sum / count) < 0.55))) {
continue;
}
let d = ((Math.imul(bw, bh) * 0.8) / (bw + bh | 0));
let box = new TextReader_Box();
box._x0 = $f(Math.max(0, ((x0 - d) / w)));
box._y0 = $f(Math.max(0, ((y0 - d) / h)));
box._x1 = $f(Math.min(1, (((x1 + 1 | 0) + d) / w)));
box._y1 = $f(Math.min(1, (((y1 + 1 | 0) + d) / h)));
out.add(box);
}
return out;
}
async text(data, offset, fw, fh, box) {
let x = $int(Math.floor($f(box._x0 * $f(fw))));
let y = $int(Math.floor($f(box._y0 * $f(fh))));
let w = Math.max(2, ($int(Math.ceil($f(box._x1 * $f(fw)))) - x | 0));
let h = Math.max(2, ($int(Math.ceil($f(box._y1 * $f(fh)))) - y | 0));
let width = $int(Math.max(16, Math.min(720, Math.floor((((48 * w) / h) + 0.5)))));
let n = Math.imul(width, 48);
let rgb = this.resample(data, offset, fw, fh, x, y, w, h, width, 48);
this.room(Math.imul(3, n));
for (let i = 0, p = 0; (i < n); i++, p = (p + 3 | 0)) {
this._input[i] = $f($f(rgb[p + 2 | 0] / 127.5) - 1);
this._input[n + i | 0] = $f($f(rgb[p + 1 | 0] / 127.5) - 1);
this._input[Math.imul(2, n) + i | 0] = $f($f(rgb[p] / 127.5) - 1);
}
{
let tensor = $OnnxTensor.createTensor(this._env, this.hand(Math.imul(3, n)), Float64Array.of(1, 3, 48, width));
try {
{
let result = (await this._read.run(new $HashMap().with(this._read.getInputNames().iterator().next(), tensor)));
try {
let answer = result.get(0);
let shape = answer.getInfo().getShape();
let size = (shape[shape.length - 1 | 0] | 0);
let previous = 0;
let count = 0;
let q = TextReader$flat(answer);
let s = new $Text();
let sum = 0;
for (let i = 0; ((i + size | 0) <= q.length); i = (i + size | 0)) {
let best = 0;
for (let k = 1; (k < size); k++) {
if ((q[i + k | 0] > q[i + best | 0])) {
best = k;
}
}
if (((best !== 0) && (best !== previous))) {
s.append(this._chars[best]);
sum = (sum + q[i + best | 0]);
count++;
}
previous = best;
}
box._text = $S.trim(s.toString());
box._sure = ((count > 0) ? $f((sum / count)) : 0);
}
finally { result.close(); }
}
}
finally { tensor.close(); }
}
}
print(data, offset, fw, fh, box) {
let rgb = this.resample(data, offset, fw, fh, $f(box._x0 * $f(fw)), $f(box._y0 * $f(fh)), $f(Math.max(1, $f($f(box._x1 - box._x0) * $f(fw)))), $f(Math.max(1, $f($f(box._y1 - box._y0) * $f(fh)))), 64, 16);
let step = new Float32Array(1024);
let sum = 0;
let square = 0;
for (let i = 0; (i < step.length); i++) {
if (((i % 64 | 0) === 0)) {
continue;
}
let d = $f($f($f(0.29899999499320984 * $f(rgb[Math.imul(i, 3)] - rgb[Math.imul(i, 3) - 3 | 0])) + $f(0.5870000123977661 * $f(rgb[Math.imul(i, 3) + 1 | 0] - rgb[Math.imul(i, 3) - 2 | 0]))) + $f(0.11400000005960464 * $f(rgb[Math.imul(i, 3) + 2 | 0] - rgb[Math.imul(i, 3) - 1 | 0])));
sum = (sum + (step[i] = $f(Math.max((-60), $f(Math.min(60, d))))));
}
let mean = $f((sum / step.length));
for (let i = 0; (i < step.length); i++) {
square = (square + $f((step[i] -= mean) * step[i]));
}
let scale = (400 / (Math.sqrt(square) + 0.001));
let size = 0;
box._mark = new Int8Array(step.length);
for (let i = 0; (i < step.length); i++) {
let v = $int(Math.floor($f(Math.max((-127), Math.min(127, (step[i] * scale)))) + .5));
box._mark[i] = (v << 24 >> 24);
size = (size + Math.imul(v, v));
}
box._size = Math.sqrt(size);
}
async scan(data, offset, width, height, clip) {
if ((((((width < 1) || (height < 1)) || (width > 1280)) || (height > 2048)) || ((data.length - offset | 0) !== Math.imul(Math.imul(width, height), 4)))) {
throw new $Wrong("\u041d\u0435\u0432\u0435\u0440\u043d\u044b\u0439 \u0440\u0430\u0437\u043c\u0435\u0440 \u043a\u0430\u0434\u0440\u0430");
}
let out = new $List();
for (let box of (await this.lines(data, offset, width, height))) {
this.print(data, offset, width, height, box);
let old = this._known.find(clip, box);
if ((old != null)) {
box._text = old._text;
box._sure = old._sure;
}
else {
await this.text(data, offset, width, height, box);
}
this._known.add(clip, box);
if ((!(box._text.length === 0) && (box._sure > 0.5))) {
out.add(new TextReader_Line(box._text, box._sure, box));
}
}
return out;
}
static flat = TextReader$flat;
static same = TextReader$same;
}
function TextReader$flat(tensor) {
let buffer = tensor.getFloatBuffer();
if (((buffer.hasArray() && (buffer.arrayOffset() === 0)) && (buffer.array().length === buffer.remaining()))) {
return buffer.array();
}
let data = new Float32Array(buffer.remaining());
buffer.get(data);
return data;
}
function TextReader$same(a, b) {
if ((((($f(Math.abs($f(a._x0 - b._x0))) >= 0.008) || ($f(Math.abs($f(a._x1 - b._x1))) >= 0.008)) || ($f(Math.abs($f(a._y0 - b._y0))) >= 0.006)) || ($f(Math.abs($f(a._y1 - b._y1))) >= 0.006))) {
return false;
}
let all = 0;
let top = 0;
let both = new Float64Array(8);
let one = new Float64Array(8);
let two = new Float64Array(8);
for (let i = 0; (i < a._mark.length); i++) {
let k = (Math.imul((i % 64 | 0), 8) / 64 | 0);
let x = a._mark[i];
let y = b._mark[i];
both[k] += Math.imul(x, y);
one[k] += Math.imul(x, x);
two[k] += Math.imul(y, y);
}
for (let k = 0; (k < 8); k++) {
all = (all + both[k]);
top = Math.max(top, Math.max(one[k], two[k]));
}
if ((all <= ((0.6 * a._size) * b._size))) {
return false;
}
for (let k = 0; (k < 8); k++) {
if (((Math.max(one[k], two[k]) > (0.0625 * top)) && (both[k] <= (0.35 * Math.sqrt((one[k] * two[k])))))) {
return false;
}
}
return true;
}
class Player {
constructor() {
this._skipped = null;
this._soon = null;
this._wait = 0;
this._when = 0;
this._since = 0;
this._back = null;
this._last = (-1);
this._period = 100;
this._speed = 1;
this._target = (-1);
this._kept = new $HashSet();
this._seen = new $HashSet();
this._watched = new $HashSet();
}
position() {
return (Math.max(0, this._last) / 1000);
}
period() {
return this._period;
}
keep(old) {
let more = old.kept();
{
this._kept.addAll(more);
}
}
kept() {
return $HashSet.from(this._kept);
}
giveBack(s) {
this._back = s;
}
tick(now, state, pos, length, found, draft) {
this._skipped = (this._soon = null);
if (((pos < 0) || (length < 2000))) {
return (-1);
}
if ((this._back != null)) {
let to = Math.max(0, $round((this._back._start * 1000)));
this._kept.add(this._back);
this._back = null;
return this.go(now, to);
}
let before = this._last;
let passed = (now - this._when);
this._last = pos;
this._when = now;
if (((this._target >= (length - 300)) && (pos < 1500))) {
this._target = (-1);
this._seen.clear();
this._watched.clear();
before = pos;
}
else {
if ((this._target >= 0)) {
let there = ((Math.abs((pos - this._target)) < 350) || ((pos > this._target) && ((pos - this._target) < ((passed * 3) + 1500))));
if ((!there && ((now - this._since) < 1500))) {
return (-1);
}
this._target = (-1);
before = pos;
}
}
if ((before >= 0)) {
let smooth = (((state === 3) && (passed < 10000)) && (Math.abs(((pos - before) - (passed * this._speed))) < ((passed * 0.35) + 300)));
let rewound = (pos < (before - 400));
let ahead = (!smooth && (pos > ((before + (Math.min(passed, 1000) * 3)) + 1500)));
if ((rewound && (pos < 1500))) {
this._seen.clear();
this._watched.clear();
}
else {
if ((rewound || ahead)) {
this._watched.clear();
for (let s of found) {
if (Player$inside(s, pos)) {
this._watched.add(s);
}
}
if (((draft != null) && Player$inside(draft, pos))) {
this._watched.add(draft);
}
if (((now - this._since) > 3000)) {
this._seen.removeIf(((s) => !Player$inside(s, pos)));
}
}
else {
if ((((state === 3) && (passed > 0)) && (smooth || (passed < 1000)))) {
this._period = ((passed > (this._period * 2)) ? passed : Math.trunc(((this._period * 7) + passed) / 8));
this._speed = ((this._speed * 0.5) + (Math.max(0.5, Math.min(3, ((pos - before) / passed))) * 0.5));
}
}
}
}
if (((state !== 3) || Player$tooMuch(found, draft, length))) {
return (-1);
}
for (let s of found) {
if (this.near(s, pos)) {
return this.skip(now, s, length);
}
}
return (((draft != null) && this.near(draft, pos)) ? this.skip(now, draft, length) : (-1));
}
near(s, pos) {
if (((this._seen.contains(s) || Player$meets$Set_Seg(this._kept, s)) || Player$meets$Set_Seg(this._watched, s))) {
return false;
}
let left = (((s._start * 1000) - 120) - pos);
if ((left <= 0)) {
return (pos < ((s._end * 1000) - 350));
}
if ((left < ((this._period * this._speed) * 1.5))) {
this._soon = s;
this._wait = $round((left / this._speed));
}
return false;
}
due(now, pos, length, s) {
this._skipped = null;
if (((((pos < ((s._start * 1000) - 200)) || (pos >= ((s._end * 1000) - 350))) || (length < 2000)) || (this._target >= 0))) {
return (-1);
}
if (((((this._back != null) || this._seen.contains(s)) || Player$meets$Set_Seg(this._kept, s)) || Player$meets$Set_Seg(this._watched, s))) {
return (-1);
}
this._last = pos;
this._when = now;
return this.skip(now, s, length);
}
skip(now, s, length) {
this._skipped = s;
this._seen.add(s);
let to = ($round((s._end * 1000)) + 15);
return this.go(now, ((to > (length - 200)) ? length : to));
}
go(now, to) {
this._target = to;
this._since = now;
return to;
}
static inside = Player$inside;
static tooMuch = Player$tooMuch;
static meets$Set_Seg = Player$meets$Set_Seg;
static meets$Seg_Seg = Player$meets$Seg_Seg;
}
function Player$inside(s, pos) {
return ((pos >= ((s._start * 1000) - 60)) && (pos < (s._end * 1000)));
}
function Player$tooMuch(found, draft, length) {
let sum = (((draft == null) || Player$meets$Set_Seg($HashSet.from(found), draft)) ? 0 : (draft._end - draft._start));
for (let s of found) {
sum = (sum + (s._end - s._start));
}
let all = (length / 1000);
return ((all - sum) < Math.max(1, (all / 10)));
}
function Player$meets$Set_Seg(list, b) {
for (let a of list) {
if (Player$meets$Seg_Seg(a, b)) {
return true;
}
}
return false;
}
function Player$meets$Seg_Seg(a, b) {
return ((a._start < b._end) && (b._start < a._end));
}
class Clip_Source {
constructor(urls, size) {
this._urls = null;
this._size = 0;
this._urls = urls;
this._size = size;
}
}
class Clip {
constructor(id, number, length, sources, paid, voice) {
this._id = null;
this._number = 0;
this._sources = null;
this._length = 0;
this._paid = false;
this._voice = null;
this._over = false;
this._scan = null;
this._data = null;
this._shown = 0;
this._begun = 0;
this._rough = 0;
this._first = 0;
this._took = 0;
this._loading = false;
this._asked = false;
this._lost = 0;
this._tries = 0;
this._failures = 0;
this._later = 0;
this._source = 0;
this._film = null;
this._player = new Player();
this._link = "";
this._refused = "";
this._report = "";
this._since = $nano();
this._found = new $List();
this._speech = Speech$NONE;
this._skips = new $List();
this._undone = new $List();
this._id = id;
this._number = number;
this._length = length;
this._sources = sources;
this._paid = paid;
this._voice = voice;
}
follow(old) {
this._failures = old._failures;
this._found = old.segments();
this._player.keep(old._player);
let done;
let back;
{
done = $List.from(old._skips);
back = $List.from(old._undone);
}
{
this._skips.addAll(done);
this._undone.addAll(back);
}
}
segments() {
let now = this._scan;
let old = this._found;
let fresh = ((now == null) ? old : now.found());
if (((fresh === old) || old.isEmpty())) {
return fresh;
}
let all = $List.from(fresh);
for (let s of old) {
let again = false;
for (let f of fresh) {
again = (again | ((f._start < s._end) && (f._end > s._start)));
}
if (!again) {
all.add(s);
}
}
return all;
}
draft() {
let now = this._scan;
return ((now == null) ? null : now.draft());
}
lacks(now) {
return ((!this._over && (this._data == null)) && (now >= this._later));
}
skip(from, to) {
let more = (to - from);
let count = 1;
let before = 0;
for (let i = this._skips.iterator(); i.hasNext(); ) {
let s = i.next();
if (((s[0] > (to + 1000)) || (s[1] < (from - 1000)))) {
continue;
}
count = 0;
before = (before + s[2]);
more = (more - Math.max(0, (Math.min(s[1], to) - Math.max(s[0], from))));
from = Math.min(from, s[0]);
to = Math.max(to, s[1]);
i.remove();
}
more = Math.max(0, more);
this._skips.add(Float64Array.of(from, to, (before + more)));
return Float64Array.of(count, more);
}
restore(from, to) {
let count = 0;
let less = 0;
for (let i = this._skips.iterator(); i.hasNext(); ) {
let s = i.next();
if (((s[0] >= to) || (s[1] <= from))) {
continue;
}
count++;
less = (less + s[2]);
this._undone.add(s);
i.remove();
}
return Float64Array.of(count, less);
}
touched() {
return (!this._skips.isEmpty() || !this._undone.isEmpty());
}
skips() {
if (!this.touched()) {
return "\u041f\u0440\u043e\u043f\u0443\u0441\u043a\u043e\u0432 \u043d\u0435 \u0431\u044b\u043b\u043e.";
}
return ((Clip$list("\u041f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e:", this._skips) + ((this._skips.isEmpty() || this._undone.isEmpty()) ? "" : " ")) + Clip$list("\u041f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e, \u043d\u043e \u0447\u0435\u043b\u043e\u0432\u0435\u043a \u0432\u0435\u0440\u043d\u0443\u043b:", this._undone));
}
age() {
return Math.trunc(($nano() - this._since) / 1000000);
}
static list = Clip$list;
}
function Clip$list(name, parts) {
if (parts.isEmpty()) {
return "";
}
let out = new $Text(name);
for (let s of parts) {
out.append(" ").append($d((s[0] / 1000))).append("-").append($d((s[1] / 1000))).append(" \u0441");
}
return out.append(".").toString();
}
class Report {
constructor() {
}
static n = Report$n;
static clock = Report$clock;
static details = Report$details;
static place = Report$place;
static story = Report$story;
static text = Report$text;
static caption = Report$caption;
}
function Report$n(v) {
let k = $round((v * 100));
let s = (((k % 100) === 0) ? ("" + Math.trunc(k / 100)) : ((((((k < 0) ? "-" : "") + Math.trunc(Math.abs(k) / 100)) + ".") + (((Math.abs(k) % 100) < 10) ? "0" : "")) + (Math.abs(k) % 100)));
return s;
}
function Report$clock(t) {
let s = Math.max(0, $long(t));
return (((Math.trunc(s / 60) + ":") + (((s % 60) < 10) ? "0" : "")) + (s % 60));
}
function Report$details(s) {
let out = new $Text(8192);
out.append(s.progress()).append("\n\n\u041c\u0435\u0441\u0442\u0430, \u043f\u043e\u0445\u043e\u0436\u0438\u0435 \u043d\u0430 \u0432\u0441\u0442\u0430\u0432\u043a\u0443, \u043e\u0442 \u0441\u0430\u043c\u043e\u0433\u043e \u043f\u043e\u0445\u043e\u0436\u0435\u0433\u043e\n");
let places = $List.from(s.places());
places.sort(((a, b) => $cmp(b._score, a._score)));
for (let p of places.subList(0, Math.min(30, places.size()))) {
Report$place(out, s, p);
}
if (places.isEmpty()) {
out.append("\u043d\u0435\u0442\n");
}
else {
if ((places.size() > 30)) {
out.append("\u0438 \u0435\u0449\u0451 ").append((places.size() - 30 | 0)).append(" \u043c\u0435\u0441\u0442 \u0441 \u043c\u0435\u043d\u044c\u0448\u0438\u043c \u0431\u0430\u043b\u043b\u043e\u043c\n");
}
}
out.append("\n\u041d\u0430\u0434\u043f\u0438\u0441\u0438: \u0441\u0435\u043a\u0443\u043d\u0434\u0430, \u0442\u0435\u043a\u0441\u0442 \u0438 \u0440\u0430\u043c\u043a\u0430 \u0432 \u043f\u0440\u043e\u0446\u0435\u043d\u0442\u0430\u0445 \u043a\u0430\u0434\u0440\u0430\n");
for (let page of s.samples()) {
out.append(Report$n(page._t)).append((page._hits ? " *" : ""));
for (let l of page._lines) {
out.append(" | ").append(l._text).append(" @").append($int(Math.floor($f(l._x0 * 100) + .5))).append(",").append($int(Math.floor($f(l._y0 * 100) + .5))).append(",").append($int(Math.floor($f(l._x1 * 100) + .5))).append(",").append($int(Math.floor($f(l._y1 * 100) + .5)));
}
out.append("\n");
}
let speech = s.speech();
out.append("\n\u0420\u0435\u0447\u044c\n");
for (let c of speech._cues) {
out.append(Report$n(c._start)).append("-").append(Report$n(c._end)).append(" ").append($S.replace(c._text, $ch(10), $ch(32))).append("\n");
}
if (speech._cues.isEmpty()) {
out.append("\u0441\u0443\u0431\u0442\u0438\u0442\u0440\u043e\u0432 \u043d\u0435\u0442\n");
}
return out.toString();
}
function Report$place(out, s, p) {
let f = p._find;
out.append(Report$n(p._start)).append("-").append(Report$n(p._end)).append(" \u0431\u0430\u043b\u043b ").append(Report$n(p._score)).append(" \u0438\u0437 ").append(Report$n(s.least(p))).append(", \u0431\u0435\u0437 \u043d\u0430\u0434\u043f\u0438\u0441\u0435\u0439 ").append(Report$n(p._early)).append(", \u043a\u0440\u0430\u044f ").append(Report$n(p._edge)).append((((p._seg != null) && s.found().contains(p._seg)) ? ", \u041f\u0420\u0418\u041d\u042f\u0422\u041e" : "")).append((p._read ? "" : ", \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u043d\u043e \u043d\u0435 \u0432\u0441\u0451")).append((f._told ? ", \u043d\u0430\u0448\u043b\u0438 \u0441\u043b\u043e\u0432\u0430" : ", \u043d\u0430\u0448\u0451\u043b \u043c\u043e\u043d\u0442\u0430\u0436")).append(", \u043a\u0430\u0434\u0440\u044b ").append(f._from).append("-").append(f._to).append(", \u043f\u043b\u0430\u0448\u043a\u0430 ").append(f._x0).append(",").append(f._y0).append(",").append(f._x1).append(",").append(f._y1);
if ((p._traits == null)) {
out.append("\n");
return;
}
if (!(p._traits._note.length === 0)) {
out.append(", ").append(p._traits._note);
}
out.append("\n  ");
for (let i = 0; (i < Traits$NAMES.length); i++) {
if ((Math.abs(p._traits._x[i]) >= 0.005)) {
out.append(Traits$NAMES[i]).append("=").append(Report$n(p._traits._x[i])).append(" ");
}
}
out.append("| \u043a\u0440\u0430\u044f: ");
for (let i = 0; (i < Traits$EDGES.length); i++) {
if ((Math.abs(p._traits._edge[i]) >= 0.005)) {
out.append(Traits$EDGES[i]).append("=").append(Report$n(p._traits._edge[i])).append(" ");
}
}
out.append("\n");
}
function Report$story(c) {
if (!(c._refused.length === 0)) {
return (("\u041c\u043e\u0434 \u044d\u0442\u043e\u0442 \u0440\u043e\u043b\u0438\u043a \u043d\u0435 \u0441\u043c\u043e\u0442\u0440\u0435\u043b: " + c._refused) + ".");
}
let out = new $Text();
let found = c.segments();
if ((c._over && (c._failures > 0))) {
out.append("\u041f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0435\u0442\u044c \u0440\u043e\u043b\u0438\u043a \u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c, \u043f\u0440\u0438\u0447\u0438\u043d\u0430 \u0432 \u0436\u0443\u0440\u043d\u0430\u043b\u0435 \u043d\u0438\u0436\u0435.");
}
else {
if (c._over) {
out.append("\u0420\u043e\u043b\u0438\u043a \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0435\u043d \u0432\u0435\u0441\u044c \u0437\u0430 ").append(Report$n((c._took / 1000))).append(" \u0441.");
}
else {
if ((c._scan != null)) {
out.append("\u041f\u0440\u043e\u0441\u043c\u043e\u0442\u0440 \u0440\u043e\u043b\u0438\u043a\u0430 \u0435\u0449\u0451 \u0448\u0451\u043b, \u043f\u0440\u043e\u0448\u043b\u043e ").append(Report$n((c.age() / 1000))).append(" \u0441.");
}
else {
out.append("\u0424\u0430\u0439\u043b \u0440\u043e\u043b\u0438\u043a\u0430 \u0435\u0449\u0451 \u043d\u0435 \u0441\u043a\u0430\u0447\u0430\u043b\u0441\u044f, \u043f\u0440\u043e\u0448\u043b\u043e ").append(Report$n((c.age() / 1000))).append(" \u0441.");
}
}
}
if (found.isEmpty()) {
out.append(" \u0420\u0435\u043a\u043b\u0430\u043c\u044b \u043c\u043e\u0434 \u0432 \u043d\u0451\u043c \u043d\u0435 \u043d\u0430\u0448\u0451\u043b.");
}
else {
out.append(" \u041c\u043e\u0434 \u043d\u0430\u0448\u0451\u043b \u0440\u0435\u043a\u043b\u0430\u043c\u0443:");
for (let s of found) {
out.append(" ").append(Report$n(s._start)).append("-").append(Report$n(s._end)).append(" \u0441 (\u0431\u0430\u043b\u043b ").append(Report$n(s._score)).append(")");
}
out.append(".");
}
out.append(" ").append(c.skips());
return out.toString();
}
function Report$text(c, what, at, facts, video, log) {
let out = new $Text(16384);
out.append("\u041e\u0442\u0447\u0451\u0442 \u043c\u043e\u0434\u0430 TikTok AdSkip ").append("\u0434\u043b\u044f TikTok \u043d\u0430 iPhone 1 \u043e\u0442 30.12.2026").append("\n\n\u0416\u0430\u043b\u043e\u0431\u0430: ").append(what).append(", \u0440\u043e\u043b\u0438\u043a \u0441\u0442\u043e\u044f\u043b \u043d\u0430 ").append(Report$n(at)).append(" \u0441 (").append(Report$clock(at)).append(")\n\u0421\u0441\u044b\u043b\u043a\u0430: ").append(c._link).append("\n\u0427\u0442\u043e \u0441\u0434\u0435\u043b\u0430\u043b \u043c\u043e\u0434: ").append(Report$story(c)).append("\n\n\u0414\u043b\u0438\u043d\u0430 ").append(Report$n(c._length)).append(" \u0441, \u043d\u043e\u043c\u0435\u0440 \u0432 \u0436\u0443\u0440\u043d\u0430\u043b\u0435 ").append(c._number).append(", \u043e\u0442\u043c\u0435\u0442\u043a\u0430 \u0430\u0432\u0442\u043e\u0440\u0430 \u043e \u0440\u0435\u043a\u043b\u0430\u043c\u0435: ").append((c._paid ? "\u0435\u0441\u0442\u044c" : "\u043d\u0435\u0442")).append(", \u0441\u0443\u0431\u0442\u0438\u0442\u0440\u044b: ").append((c._voice.isEmpty() ? "\u043d\u0435\u0442" : (c._speech._cues.isEmpty() ? "\u0435\u0441\u0442\u044c, \u043d\u0435 \u0441\u043a\u0430\u0447\u0430\u043d\u044b" : "\u0435\u0441\u0442\u044c"))).append("\n\u0412\u0438\u0434\u0435\u043e: ").append(video).append("\n\u0412\u0440\u0435\u043c\u044f \u043e\u0442 \u043f\u043e\u044f\u0432\u043b\u0435\u043d\u0438\u044f \u0432 \u043e\u0447\u0435\u0440\u0435\u0434\u0438, \u043c\u0441: \u043d\u0430 \u044d\u043a\u0440\u0430\u043d\u0435 ").append(c._shown).append(", \u043d\u0430\u0447\u0430\u0442 ").append(c._begun).append(", \u043c\u043e\u043d\u0442\u0430\u0436 ").append(c._rough).append(", \u043f\u0435\u0440\u0432\u0430\u044f \u0432\u0441\u0442\u0430\u0432\u043a\u0430 ").append(c._first).append(", \u0432\u0441\u0451 ").append(c._took).append("\n").append(facts).append("\n\n--- \u0420\u0430\u0437\u0431\u043e\u0440 ---\n").append(((c._report.length === 0) ? "\u041f\u043e\u0434\u0440\u043e\u0431\u043d\u043e\u0441\u0442\u0435\u0439 \u044d\u0442\u043e\u0433\u043e \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u0430 \u0443\u0436\u0435 \u043d\u0435\u0442.\n" : c._report)).append("\n--- \u0416\u0443\u0440\u043d\u0430\u043b ---\n");
for (let line of log) {
out.append(line).append("\n");
}
return out.toString();
}
function Report$caption(c, what, at) {
return ((((("AdSkip: " + what) + ", ") + Report$clock(at)) + "\n") + c._link);
}
var Words$BRANDS = [["rubup", "rubup"], ["natria", "natriavpn", "natria"], ["rustgrade", "rustgrade"], ["ruster", "ruster"], ["cobaltlab", "cobaltlab"], ["bigballs", "bigballs"], ["ggsel", "ggsel"], ["playerok", "playerok", "\u043f\u043b\u0435\u0435\u0440\u043e\u043a"], ["yoyo", "yoyomarket", "yoyo.market"], ["nuvra", "nuvravpn", "nuvra"], ["atom", "atomvpn"], ["beecase", "beecase"], ["topskin", "topskin"], ["", "funpay", "hellcase", "csgofast", "cs.money", "csgorun", "cscase", "casebattle", "skinport", "lis-skins", "lisskins", "tradeit.gg", "dmarket", "skinbaron", "csfail", "csgoempire", "csgoroll", "keydrop", "key-drop", "farmskins", "easydrop", "ezdrop", "cases4real", "ggdrop", "magicdrop", "forcedrop", "epicskins", "mostbet", "melbet", "1xbet", "1win", "pinup", "pin-up", "vavada", "fonbet", "winline", "betboom", "leonbets", "olimpbet", "pokerdom", "stake.com", "joycasino", "kupikod", "\u043a\u0443\u043f\u0438\u043a\u043e\u0434", "steampay", "plati.market", "digiseller", "g2a.com", "kinguin", "eneba", "ggstandoff", "standoffcase", "donatov", "robuxshop", "aviasales", "raidshadowlegends", "nordvpn", "surfshark", "expressvpn"]];
Words._BRANDS = Words$BRANDS;
var Words$STRONG = ["\u043f\u0440\u043e\u043c\u043e\u043a\u043e\u0434", "promocode", "usecode", "withcode", "\u0430\u043a\u0442\u0438\u0432\u0438\u0440\u0443\u0439", "\u0430\u043a\u0442\u0438\u0432\u0438\u0440\u043e\u0432\u0430\u0442\u044c", "\u0444\u0440\u0438\u0441\u043f\u0438\u043d", "freespin", "\u0444\u0440\u0438\u0431\u0435\u0442", "freebet", "\u043a\u0435\u0448\u0431\u044d\u043a", "\u043a\u044d\u0448\u0431\u044d\u043a", "cashback", "\u0444\u0440\u0438\u0434\u0435\u043f", "\u0431\u0435\u0437\u0434\u0435\u043f\u043e\u0437\u0438\u0442", "\u043a\u0434\u0435\u043f\u043e\u0437\u0438\u0442\u0443", "\u043d\u0430\u0434\u0435\u043f\u043e\u0437\u0438\u0442", "\u043a\u043f\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u044e", "\u043f\u0440\u0438\u043f\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u0438", "\u043a\u0432\u043d\u0435\u0441\u0435\u043d\u043d\u043e\u0439", "\u0441\u0441\u044b\u043b\u043a\u0430\u0432\u043e\u043f", "\u0441\u0441\u044b\u043b\u043a\u0430\u0432\u043f\u0440\u043e\u0444", "\u0441\u0441\u044b\u043b\u043a\u0430\u0432\u0448\u0430\u043f\u043a", "\u0441\u0441\u044b\u043b\u043a\u0430\u0432\u0431\u0438\u043e", "linkinbio", "\u043a\u043b\u0438\u043a\u043d\u0438\u0438\u0432\u0437\u044f\u043b", "\u043a\u043b\u0438\u043a\u043d\u0443\u043b\u0438\u0432\u0437\u044f\u043b", "\u0435\u0436\u0435\u043d\u0435\u0434\u0435\u043b\u044c\u043d\u044b\u0438\u0434\u0440\u043e\u043f", "\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u044b\u0438\u043a\u0435\u0438\u0441", "\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u044b\u0435\u043a\u0435\u0438\u0441", "freecase", "\u043e\u0442\u043a\u0440\u044b\u0432\u0430\u0438\u043a\u0435\u0438\u0441", "\u043e\u0442\u043a\u0440\u044b\u0442\u044c\u043a\u0435\u0438\u0441", "\u0440\u043e\u0431\u0443\u043a\u0441\u044b", "robux", "\u0433\u0435\u043c\u044b\u0434\u0435\u0448", "\u043f\u043e\u043f\u043e\u043b\u043d\u0438\u0441team", "\u043f\u043e\u043f\u043e\u043b\u043d\u0438\u0442\u044csteam", "\u043f\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u0435steam", "\u043f\u043e\u043f\u043e\u043b\u043d\u0438\u0441\u0442\u0438\u043c", "\u0431\u0435\u0437\u043a\u043e\u043c\u0438\u0441\u0441\u0438\u0438", "shopnow", "buynow", "getdeal", "claimnow", "playnow", "ordernow", "signup", "downloadnow", "installnow", "tryfree", "%off", "\u043f\u043e\u043f\u0435\u0440\u0432\u043e\u043c\u0443\u0437\u0430\u043a\u0430\u0437\u0443", "\u043d\u0430\u043f\u0435\u0440\u0432\u044b\u0438\u0437\u0430\u043a\u0430\u0437", "\u043d\u0430\u043f\u0435\u0440\u0432\u044b\u0439\u0437\u0430\u043a\u0430\u0437", "\u0441\u043a\u0438\u043d\u044bcs", "\u0441\u043a\u0438\u043d\u044b\u0434\u0435\u0448", "\u043a\u0443\u043f\u0438\u0442\u044c\u0441\u043a\u0438\u043d", "\u043f\u0440\u043e\u0434\u0430\u0438\u0441\u043a\u0438\u043d", "\u0441\u0442\u0430\u0432\u043a\u0438\u043d\u0430\u0441\u043f\u043e\u0440\u0442", "\u0441\u0434\u0435\u043b\u0430\u0442\u044c\u0441\u0442\u0430\u0432\u043a\u0443", "\u0438\u0433\u0440\u0430\u0442\u044c\u0432\u043a\u0430\u0437\u0438\u043d\u043e", "\u043e\u043d\u043b\u0430\u0438\u043d\u043a\u0430\u0437\u0438\u043d\u043e", "vpn\u0441\u0435\u0440\u0432\u0438\u0441", "telegram\u0431\u043e\u0442", "\u043e\u0431\u0445\u043e\u0434\u0431\u043b\u043e\u043a\u0438\u0440", "\u0431\u0435\u0437\u043e\u0433\u0440\u0430\u043d\u0438\u0447\u0435\u043d\u0438\u0438\u0441\u043a\u043e\u0440", "\u043f\u043e\u0434\u043a\u043b\u044e\u0447\u0438\u0442\u044cvpn", "\u0432\u043a\u043b\u044e\u0447\u0438\u0442\u044cvpn", "\u0441\u043a\u0430\u0447\u0430\u0442\u044cvpn", "\u0433\u0430\u0440\u0430\u043d\u0442\u0438\u044f\u0432\u043e\u0437\u0432\u0440\u0430\u0442", "\u043c\u0433\u043d\u043e\u0432\u0435\u043d\u043d\u0430\u044f\u0434\u043e\u0441\u0442\u0430\u0432\u043a", "\u043c\u043e\u043c\u0435\u043d\u0442\u0430\u043b\u044c\u043d\u0430\u044f\u0434\u043e\u0441\u0442\u0430\u0432\u043a", "\u0437\u0430\u043a\u0430\u0437\u0430\u0442\u044c\u0441\u0435\u0434\u0447\u0430\u0441", "\u0437\u0430\u043a\u0430\u0437\u0430\u0442\u044c\u0441\u0435\u0438\u0447\u0430\u0441", "\u0441\u043a\u0430\u0447\u0430\u0442\u044c\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u043e", "\u043f\u043e\u043f\u0440\u043e\u0431\u043e\u0432\u0430\u0442\u044c\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u043e", "\u0434\u0435\u043d\u044c\u0433\u0438\u043d\u0430\u043a\u0430\u0440\u0442\u0443"];
Words._STRONG = Words$STRONG;
var Words$ACTION = ["\u0437\u0430\u0431\u0440\u0430\u0442\u044c", "\u0437\u0430\u0431\u0438\u0440\u0430\u0439", "\u0443\u043b\u0443\u0447\u0448\u0438\u0442\u044c", "\u0430\u043f\u0433\u0440\u0435\u0438\u0434", "upgrade", "claim", "\u043f\u043e\u043b\u0443\u0447\u0438\u0442\u044c", "\u043a\u0443\u043f\u0438\u0442\u044c", "\u0437\u0430\u043a\u0430\u0437\u0430\u0442\u044c", "\u043e\u0444\u043e\u0440\u043c\u0438\u0442\u044c", "\u0441\u043a\u0430\u0447\u0430\u0442\u044c", "\u0443\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u0442\u044c", "\u043f\u043e\u0434\u043a\u043b\u044e\u0447\u0438\u0442\u044c", "\u043f\u043e\u043f\u0440\u043e\u0431\u043e\u0432\u0430\u0442\u044c", "\u0443\u0447\u0430\u0441\u0442\u0432\u043e\u0432\u0430\u0442\u044c", "\u043f\u0435\u0440\u0435\u0439\u0442\u0438", "\u0432\u043c\u0430\u0433\u0430\u0437\u0438\u043d", "\u043f\u043e\u043f\u043e\u043b\u043d\u0438\u0442\u044c", "\u043a\u0440\u0443\u0442\u0438\u0442\u044c", "\u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440", "\u0437\u0430\u043f\u0438\u0441\u0430\u0442\u044c\u0441\u044f", "\u043f\u043e\u0434\u0440\u043e\u0431\u043d\u0435\u0435", "\u0443\u0437\u043d\u0430\u0442\u044c\u0431\u043e\u043b\u044c\u0448\u0435", "\u043f\u0440\u043e\u0434\u0430\u0442\u044c", "\u0432\u043a\u043b\u044e\u0447\u0438\u0442\u044c", "\u0438\u0433\u0440\u0430\u0442\u044c", "\u0432\u044b\u0431\u0440\u0430\u0442\u044c", "\u043e\u0442\u043a\u0440\u044b\u0442\u044c", "buy", "download", "install", "getit", "joinnow", "opennow", "learnmore"];
Words._ACTION = Words$ACTION;
var Words$TOPIC = ["\u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d", "\u0441\u043a\u0438\u0434\u043a", "\u0431\u043e\u043d\u0443\u0441", "bonus", "\u0434\u0435\u0448\u0435\u0432", "\u0432\u044b\u0433\u043e\u0434\u043d", "\u043a\u0435\u0438\u0441\u044b", "\u043a\u0435\u0438\u0441\u043e\u0432", "\u043a\u0435\u0438\u0441", "cases", "\u0434\u0440\u043e\u043f", "\u0441\u043a\u0438\u043d\u044b", "\u0441\u043a\u0438\u043d\u043e\u0432", "skins", "vpn", "\u0432\u043f\u043d", "\u043a\u0430\u0437\u0438\u043d\u043e", "casino", "\u0441\u043b\u043e\u0442\u044b", "\u0440\u0443\u043b\u0435\u0442\u043a", "\u0434\u0436\u0435\u043a\u043f\u043e\u0442", "jackpot", "\u0440\u043e\u0437\u044b\u0433\u0440\u044b\u0448", "giveaway", "\u0434\u0435\u043f\u043e\u0437\u0438\u0442", "deposit", "\u0434\u043e\u043d\u0430\u0442", "\u0430\u043a\u043a\u0430\u0443\u043d\u0442\u044b", "\u0430\u043a\u043a\u0430\u0443\u043d\u0442\u043e\u0432", "accounts", "\u043c\u0430\u0440\u043a\u0435\u0442", "market", "\u0434\u043e\u0441\u0442\u0430\u0432\u043a", "\u043a\u043e\u043c\u0438\u0441\u0441\u0438", "\u043f\u043e\u0434\u043f\u0438\u0441\u043a", "\u0442\u0430\u0440\u0438\u0444", "\u043a\u0440\u0435\u0434\u0438\u0442", "\u0432\u043a\u043b\u0430\u0434", "\u043a\u0443\u0440\u0441\u044b", "\u043f\u0435\u0440\u0432\u044b\u0438\u0443\u0440\u043e\u043a", "\u043f\u0440\u043e\u0431\u043d", "trial", "discount", "sale", "free\u0446ase", "\u0434\u0435\u0431\u0435\u0442\u043e\u0432", "\u0432\u043f\u043e\u0434\u0430\u0440\u043e\u043a", "\u043d\u043e\u0432\u0438\u0447\u043a\u0430\u043c", "\u043a\u043e\u0448\u0435\u043b\u0435\u043a", "\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446", "\u0432\u044b\u0432\u043e\u0434", "\u0432\u044b\u0432\u043e\u0434\u0438", "giftcard", "gamekeys", "\u043a\u043b\u044e\u0447\u0438", "\u0433\u0435\u043c\u044b", "steam", "\u0440\u0443\u0431\u043b"];
Words._TOPIC = Words$TOPIC;
var Words$PRICE = new $Pattern("(?:^|[^\\p{L}\\p{N}\\u0345])(?:[+\\-]?[0-9]{1,3}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?%|[0-9][0-9\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF.,]{0,8}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?(?:\u20bd|\u0440\u0443\u0431|\u20ac|\\$|\u0440(?=_)|\u0442\u0433(?=_)|\u20b8)|(?:\u20bd|\u20ac|\\$)[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]|\\+[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]{2,5})(?![\\p{L}0-9\\u0345])");
Words._PRICE = Words$PRICE;
var Words$SITE = new $Pattern("(?:^|[^@a-z0-9_.\\-])((?:[a-z0-9\\-]{3,}\\.)+(?:me|gg|ru|com|net|io|bot|cc|fun|org|pro|su|online|site|store|shop|app|market|games?|bet|casino|vip|top|xyz|world|club|link))(?![a-z0-9_@])");
Words._SITE = Words$SITE;
var Words$BOT = new $Pattern("(?:@[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[a-z0-9_]{2,}|[a-z][a-z0-9_]{4,})_?bot(?![a-z0-9_])");
Words._BOT = Words$BOT;
var Words$OWN = ["tiktok", "youtube", "youtu.be", "instagram", "vk.com", "twitch", "minecraft", "google", "wikipedia", "capcut"];
Words._OWN = Words$OWN;
var Words$PLAIN = $HashSet.from(new $List($S.split("this that what when where then than with from your have will they them there here wait stop omg bruh wtf lol part next time meanwhile later after before pause nope yeah okay hello thanks subscribe follow like share meme cinema absolute level game over start loading error warning mission failed passed wasted respect news live replay chapter episode hours minutes seconds round win lose winner loser victory defeat boss final real fake true false good evil hero noob rare epic legendary common", " ").slice()));
Words._PLAIN = Words$PLAIN;
var Words$ENGLISH = $HashSet.from(new $List($S.split("breakthrough grok about above account action active again allow always amazing ammo angry animal another answer anyone anything apply area armor army around arrow attack auto available away awesome baby back background balance ball balls bank base basic battle beach bear beautiful because become before begin behind believe below best better between bird birthday black block blocks blood blue board boat body bomb bonus book books boots bottle bottom boys brain brave bread break bridge bright bring broken brother brown build builder building bullet bullets burger business button cake call came camera cancel candy captain card cards care cars case cases castle catch cats cause center chain chair challenge champion chance change channel character chat cheap check cheese chest chicken child children choose city class classic clean clear click climb clock close clothes cloud club code coffee coin coins cold collect color colour combat combo come coming comment comments common community complete computer connect continue control cook cool copy corner cost could count country course cover craft crafting crazy create creative creator creeper critical cross crown cube current custom cute daily damage dance danger dark data date daughter days dead deal dear death deck deep defence defense delete deliver desert design desk destroy detail diamond diamonds died different difficult difficulty dinner direct disabled dislike distance dogs dollar done door double down download dragon draw dream dress drink drive driver drop dude dungeon during each early earth east easy edit effect effects eight either elite else emerald emergency empty enable enabled enemy energy engine english enjoy enough enter equip equipment error escape even evening event events ever every everyone everything exactly example except exit experience explore extra eyes face fact fail fall family famous fans farm fast father favorite fear feel fight fighter figure file fill film find fine finish fire first fish five flag flash floor flower focus follow follower followers following food footage football force forest forever forget form format forward found four free fresh friday friend friends frog front full funny future game gamer games gaming garden gate gear general getting ghost giant gift girl girls give glass goal gold golden gone great green ground group grow guard guess guide guitar guns guys hair half hand hands happen happy hard hate head headshot health hear heart hearts heavy height help hide high history hold hole holiday home hope horror horse hospital hour house huge human hundred hungry hunter hurt idea image important impossible improve information inside instant inventory iron island item items jacket join joined joke jump jungle just keep keys kick kids kill killed killer kills kind king kitchen knife knight know known lady land language large laser last latest laugh launch lava leader leaderboard learn least leave left legend less letter level levels library life light lightning limit line list listen little live lives loading local location lock locked login logout long look looking loot lose lost lots loud love luck lucky lunch machine made magic magnet main make male many maps march mark market master match material maximum maybe mean meat medium meet member memory menu message metal middle might mine miner mini minimum minute miss missing mobile mode model modern modes moment monday money monkey monster month moon more morning most mother mountain mouse mouth move movie much muscle museum music must mystery name names nature near need never next nice night nine ninja nobody noise none normal north nose note nothing notice number object ocean offline often okay once online only open option options orange order other outside over owner pack page paid pain paint pants paper parent park party pass password past path patient peace people perfect period person personal phone photo physics piano pickaxe picture piece pilot pink pirate pixel place plan plane planet plant plants play player players playing please plus point points police poor popular position possible potion pound power powered present president press pretty previous price prince princess prison private prize problem process profile program progress project protect public pull punch purple push quest question quick quiet quite rabbit race radio rain rainbow ranch random range rank ranked rate reach read ready real really reason receive record recovery refresh region release reload remember remote remove repair repeat reply report request required rescue reset resource respawn rest restart result results resume return revive reward rewards rich ride rifle right ring rise river road robot rock rocket roll room rooms rope round royal rule rules runner safe said sand satisfying save saved scale scared scary scene school science score screen script search season seat second seconds secret seed select selected self sell send sensitivity serious server service session setting settings setup seven several shadow shape share shared shark sharp sheep shield ship shirt shoes shoot shooter shop short shot shotgun should shoulder show shower side sign signal silver similar simple simulation simulator since sing single sister size skeleton skill skills skin skins skip skull sleep slot slots slow small smart smile smoke smooth sniper snow social soft soldier solo some someone something song sorry soul sound source south space spawn speak special speed spell spend spider spin splash sport spot spring sprint squad square squid stage stairs stand star stars start station stats status stay steak steal steel step steve stick still stock stone stop storage store storm story straight strange stream street strength strike strong student stuff style success such sugar suggested summer sunday super support sure surprise survival survive survivor sweet swim switch sword system table take talk tank target task teacher team teeth television tell temple terrible test text than that their themselves thing things think third thirty though thought thousand three throw thunder thursday ticket tiger time timer times tips title toast today together toilet told tomorrow tonight tool tools tooth total touch tough tower towers town track trade train training transfer trap travel treasure tree trees trick tried trouble truck true trust truth tuesday turn turns tutorial twelve twenty twice type ultimate ultra uncle under understand union unit units universe unknown unlimited unlock unlocked until update updated upgrade upload upper upset urban used user username users using usually value vehicle version vertical very video videos view viewers views village villager visit voice volume vote wagon walk walking wall walls want warrior washing watch watching water wave waves weak weapon weapons wear weather wednesday week weekend weight weird welcome well went were west wheel white whole whose wide wife wild will wind window windows wing winner winter wire wish witch with without wizard wolf woman women wonder wood wooden word words work worker working workshop world worry worse worst worth would write wrong yard year years yellow yesterday young your yourself zero zombie zombies zone zoom ", " ").slice()));
Words._ENGLISH = Words$ENGLISH;
var Words$NOUNS = $HashSet.from(new $List(Words$prepare($S.split("\u043e\u043f\u044f\u0442\u044c \u043f\u044f\u0442\u044c \u0434\u0435\u0432\u044f\u0442\u044c \u0434\u0435\u0441\u044f\u0442\u044c \u043f\u0430\u043c\u044f\u0442\u044c \u043c\u0430\u0442\u044c \u043a\u0440\u043e\u0432\u0430\u0442\u044c \u043f\u0435\u0447\u0430\u0442\u044c \u0433\u043b\u0430\u0434\u044c \u0440\u0430\u0442\u044c \u0437\u043d\u0430\u0442\u044c \u0441\u0442\u0430\u0442\u044c \u0442\u0440\u0435\u0442\u044c \u0441\u0435\u0442\u044c \u043d\u0438\u0442\u044c \u043d\u0435\u0444\u0442\u044c \u043f\u043b\u0435\u0442\u044c \u043d\u0443\u0442\u044c \u0441\u0443\u0442\u044c \u043f\u0443\u0442\u044c \u0440\u0442\u0443\u0442\u044c \u043c\u0443\u0442\u044c \u0436\u0443\u0442\u044c \u0447\u0443\u0442\u044c", " ")).slice()));
Words._NOUNS = Words$NOUNS;
var Words$VERB = Words$prepare(["\u0430\u0442\u044c", "\u044f\u0442\u044c", "\u0438\u0442\u044c", "\u0435\u0442\u044c", "\u0443\u0442\u044c", "\u043e\u0442\u044c", "\u0430\u0442\u044c\u0441\u044f", "\u044f\u0442\u044c\u0441\u044f", "\u0438\u0442\u044c\u0441\u044f", "\u0443\u0442\u044c\u0441\u044f"]);
Words._VERB = Words$VERB;
var Words$HANDLE = new $Pattern("@[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[a-z0-9_]{3,}");
Words._HANDLE = Words$HANDLE;
var Speech$SITE = new $Pattern("(?<![a-z\u0430-\u044f\u0451\u0456\u0457\u0454\u04910-9])(?:\u0442\u043e\u0447\u043a\u0430|\u0434\u043e\u0442|dot)[ ]+(?:\u0434\u0436\u0438[ -]*\u0434\u0436\u0438|\u0433\u0433|gg|\u043a\u043e\u043c|com|\u0440\u0443|ru|\u0440\u0444|\u043e\u0440\u0433|org|\u0430\u0439\u043e|io|\u043c\u0438|me|\u0431\u0435\u0442|bet|\u0448\u043e\u043f|shop|\u0441\u0442\u043e\u0440|store|\u043e\u043d\u043b\u0430\u0439\u043d|online|\u0441\u0443|su|\u044e\u0430|ua|\u043a\u0437|kz|\u0442\u0432|tv|\u0444\u0430\u043d|fun|\u043f\u0432|pw|net|pro|app)(?![a-z\u0430-\u044f\u0451\u0456\u0457\u0454\u04910-9'])|(?<![a-z\u0430-\u044f\u0451\u0456\u0457\u0454\u04910-9-])[a-z\u0430-\u044f\u0451\u0456\u0457\u0454\u04910-9-]{2,40}[.](?:gg|com|ru|\u0440\u0444|org|io|me|bet|shop|store|online|su|ua|kz|tv|fun|pw|net|pro|app)(?![a-z\u0430-\u044f\u0451\u0456\u0457\u0454\u04910-9])");
Speech._SITE = Speech$SITE;
var Speech$NONE = new Speech(new $List(), null);
Speech._NONE = Speech$NONE;
var Speech$TIME = new $Pattern("(?:([0-9]+):)?([0-9]{1,2}):([0-9]{2})[.,]([0-9]{3})[ \\t]*-->[ \\t]*(?:([0-9]+):)?([0-9]{1,2}):([0-9]{2})[.,]([0-9]{3}).*");
Speech._TIME = Speech$TIME;
var Montage$STILL = Montage$lift(7);
Montage._STILL = Montage$STILL;
var Montage$LOOSE = Montage$lift(9);
Montage._LOOSE = Montage$LOOSE;
var Montage$CHANGE = Montage$lift(12);
Montage._CHANGE = Montage$CHANGE;
var Montage$SHARP = Montage$lift(24);
Montage._SHARP = Montage$SHARP;
var Montage$KEEP = Float64Array.of(0.55, 0.96);
Montage._KEEP = Montage$KEEP;
var Montage$BLUR = Int32Array.of(0, 3, 7);
Montage._BLUR = Montage$BLUR;
var Traits$NAMES = ["seen", "calm", "inside", "gap", "back", "alive", "both", "area", "tiny", "whole", "fill", "loose", "short", "long", "life", "scenes", "wide", "off", "crowd", "head", "tail", "late", "words", "brand", "mark", "name", "link", "talk", "fresh", "stuck", "voice", "promo", "pause", "mute", "paid", "usual", "alien", "told", "perfect", "ending", "sum", "exact", "paused", "empty", "leak", "step", "returned", "under", "again", "dim", "twin", "middle", "typical", "over", "froze", "barewords", "barepromo", "outer"];
Traits._NAMES = Traits$NAMES;
var Traits$EDGES = ["told", "exact", "paused", "resumed", "chain", "live", "votes", "kin", "gap", "match", "calm", "inside", "loose", "fill", "empty", "leak", "length", "voted", "step", "returned", "idle", "border", "drift", "fore", "snap", "late", "joined", "outer"];
Traits._EDGES = Traits$EDGES;
var Traits$AD = Words$skeleton("\u0440\u0435\u043a\u043b\u0430\u043c\u0430");
Traits._AD = Traits$AD;
var Traits$RIGHTS = Words$skeleton("\u043d\u0430 \u043f\u0440\u0430\u0432\u0430\u0445 \u0440\u0435\u043a\u043b\u0430\u043c\u044b");
Traits._RIGHTS = Traits$RIGHTS;
var Weights$VOICE = ["-2.049\n\u0440\u0435\u043a\u043b\u0430 3.74\n\u0431\u0435\u0441\u043f\u043b 3.49\n\u0431\u043e\u043d\u0443\u0441 3.06\n\u0434\u0435\u0448\u0435\u0432 3.02\nfree 2.92\n\u0441\u043a\u0438\u0434\u043a 2.89\n\u0432\u043f\u043d 2.83\n\u0442\u0435\u043b\u0435\u0433 2.71\n\u0441\u0441\u044b\u043b\u043a 2.71\n\u0441\u043f\u043e\u043d\u0441 2.68\n\u0437\u0430\u0440\u0430\u0431 2.58\n\u043d\u0443\u043b\u044f 2.57\n\u0440\u0443\u0431\u0430\u043f 2.55\n\u0433\u0430\u0440\u0430\u043d 2.53\n\u043f\u0440\u043e\u043c\u043e 2.51\n\u043a\u043b\u044e\u0447 2.51\n\u0431\u0435\u0437\u043a\u043e 2.48\nlink 2.45\n\u043f\u043e\u0434\u0430\u0440 2.40\n\u0432\u0440\u0443\u0431\u0430 2.39\n\u0441\u043a\u0438\u043d\u044b 2.27\n\u043f\u043e\u0434\u0433\u043e 2.24\n\u0441\u0442\u0443\u0434\u0435 2.23\n\u0431\u0435\u0437 2.21\n\u0432\u044b\u0432\u043e\u0434 2.21\n\u043d\u0430\u043c\u0438 2.21\n\u0444\u0440\u0438\u0431\u0435 2.21\nnow 2.20\n\u0446\u0435\u043d\u0435 2.13\n\u043b\u0443\u0447\u0448\u0438 2.09\n\u0431\u043e\u0442 2.05\n\u043b\u044e\u043a\u0441\u0435 2.03\n\u0441\u0435\u0440\u0432\u0435 2.02\n\u0434\u043e\u043d\u0430\u0442 2.01\n\u043d\u0435\u0439\u0440\u043e 2.00\n\u0432\u044b\u0438\u0433\u0440 2.00\n\u043e\u043f\u0438\u0441\u0430 1.96\n\u043e\u043d\u043b\u0430\u0439 1.95\n\u043e\u043d -1.94\ntime 1.92\n\u043a\u0435\u0448\u0431\u0435 1.91\n\u0431\u0438\u0440\u0436\u0435 1.89\nspons 1.87\n\u0440\u0443\u0431\u043b\u0435 1.85\n\u043d\u043e -1.84\n\u043c\u0430\u0440\u043a\u0435 1.84\n\u0432\u044b\u0433\u043e\u0434 1.80\n\u0430\u043a\u043a\u0430\u0443 1.80\n\u043e\u0431\u0445\u043e\u0434 1.79\ntoday 1.78\n\u043a\u0430\u043a -1.77\ndisco 1.77\n\u043f\u0440\u043e\u0432\u0435_\u043f\u0447\u0435\u043b\u0430 1.76\n\u0440\u043e\u0437\u044b\u0433 1.76\n\u0441\u0430\u0439\u0442\u0435 1.76\n\u0447\u0443\u0432\u0441\u0442 1.76\n\u0440\u0430\u0441\u043f\u0440 1.75\n\u043f\u043a 1.75\n\u043f\u043e\u0434\u043f\u0438 1.74\n\u0441\u0442\u0430\u0432\u043a 1.74\n\u0447\u0442\u043e -1.72\n\u043f\u0447\u0435\u043b\u0430 1.70\n\u043d\u0435 -1.67\n\u0442\u044b -1.66\nskins 1.65\n\u0432\u044b\u0431\u0438\u0440 1.61\n\u0435\u0441\u043b\u0438 -1.61\n\u043a\u043e\u043d\u0446\u0430 1.60\n\u0434\u0440\u043e\u043f 1.60\n\u043a\u0430\u0440\u0442\u0430 1.60\n\u0434\u043e\u0441\u0442\u0430 1.58\n\u043f\u0440\u043e\u0441\u0442 -1.58\nyou -1.57\n\u0442\u043e -1.57\n\u0438\u0433\u0440\u043e\u0432 1.57\n\u0432\u043e\u0442 -1.57\n\u0441\u043e\u0442\u0440\u0443 1.55\n\u043d\u0443 -1.54\n\u044d\u043f\u0441\u0442\u043e 1.54\n\u0441\u0442\u0430\u0432\u044c_\u043d\u0430 1.54\n\u0435\u0433\u043e -1.54\n\u043e\u0433\u0440\u0430\u043d 1.54\n\u0442\u044b\u0441\u044f\u0447 1.53\n\u0430\u043d\u0433\u043b\u0438 1.53\n\u0432\u0438\u043d\u0434\u043e 1.52\n\u044d\u0442\u043e -1.52\n\u043d\u043e\u0436\u0430 1.51\n\u0437\u0430\u0431\u0438\u0440 1.50\n\u043a\u0443\u043f\u0438 1.50\n1 -1.49\n\u0442\u0440\u0435\u0431\u0443 1.49\n\u0432\u044b -1.49\n\u043c\u0430\u0433\u0430\u0437 1.48\n\u043d\u0438\u0436\u0435 1.48\n\u0430\u0439\u0444\u043e\u043d 1.47\n\u043f\u043e\u0434\u043a\u043b 1.47\n\u043c\u0435\u0441\u0442 1.46\n\u043f\u0440\u043e\u0444\u0438 1.46\n\u043e\u043d\u0430 -1.46\n\u0442\u043e\u0433\u0434\u0430_\u0442\u0435\u0431\u0435 1.46\n\u0442\u0435\u0431\u0435_\u043b\u044e\u043a\u0441\u0435 1.46\n\u043a\u0443\u043f\u0438\u0442 1.45\n\u0431\u043e\u043b\u044c\u0448_\u044f\u0439\u0446\u0430 1.44\n\u043f\u043b\u0435\u0439 1.43\n\u043e\u043f\u0442\u0438\u043c 1.43\n\u0431\u043e\u0442\u0430 1.41\n\u0432\u044b\u0431\u0438\u0432 1.39\n\u0446\u0435\u043d\u044b 1.38\n\u0441\u043a\u0438\u043d 1.38\n\u0441\u043a\u0438\u043d\u043e 1.38\n\u043d\u0430_\u0441\u0430\u0439\u0442\u0435 1.38\n\u0441\u043a\u0430\u0447\u0430 1.37\n\u0440\u0443\u0441\u0441\u043a_\u043f\u043e\u043b\u0438\u043c 1.37\n\u043f\u043e\u043b\u0438\u043c 1.37\n\u0441\u043e\u0431\u0435\u0440 1.37\n\u0434\u0430 -1.36\ndownl 1.35\n\u0440\u0443\u0441\u0441\u043a 1.34\n\u0430\u0440\u0442\u0438\u043a 1.34\n\u043b\u0443\u0442\u0430\u0439 1.33\n\u043a\u0435\u0439\u0441 1.33\n\u043c\u044b -1.31\nlink_in 1.31\n\u0438\u0433\u0440\u0443_\u043f\u0440\u044f\u043c\u043e 1.31\n\u043f\u0435\u0440\u0432\u044b 1.31\n2 -1.31\n\u0431\u044b\u0441\u0442\u0440_\u0432\u044b\u0432\u043e\u0434 1.31\n\u0440\u0430\u0441\u0442 1.31\n\u0447\u0442\u043e\u0431\u044b -1.30\n\u0437\u0430 1.30\n\u043f\u043e\u0434\u0434\u0435 1.30\n\u0438\u043b\u0438 -1.29\n\u0437\u0430\u0431\u0443\u0434 1.29\n\u0446\u0435\u043d\u0430 1.29\n\u0440\u0430\u0441\u0441\u0440 1.28\n\u0434\u043e\u043c\u0430\u0448 1.28\n\u0434\u0435\u0448\u0435\u0432_\u0447\u0435\u043c 1.27\n\u043f\u0440\u043e\u0434\u0430 1.27\n\u044f\u0439\u0446\u0430 1.27\n\u0441\u0442\u0430\u0432\u044c 1.27\nour 1.26\n\u0443\u0447\u0430\u0441\u0442 1.26\n\u0443\u0436\u0435_\u043d\u0435 1.26\n\u043a\u0435\u0439\u0441\u044b 1.26\n\u043d\u043e\u0432\u0430\u044f 1.25\n\u043c\u0435\u0447\u0442\u044b 1.25\n\u043d\u0435\u0442 -1.25\n\u0442\u0435\u043b\u0435\u0433_\u043a\u0430\u043d\u0430\u043b 1.24\n\u043a\u043b\u044e\u0447\u0438 1.24\nbonus 1.24\n\u0438\u0433\u0440\u0430\u0445 1.23\n\u043d\u043e\u0432\u043e\u0433 1.20\n\u0441\u043e_\u0441\u043a\u0438\u0434\u043a 1.20\n\u0441\u0435\u043c\u044c 1.20\n\u043f\u043e\u0441\u043b\u0435 -1.19\n\u0448\u0430\u043d\u0441\u043e 1.19\nspons_by 1.19\n\u0438\u0437_\u043a\u0438\u0442\u0430\u044f 1.19\n\u043a\u0438\u0442\u0430\u044f 1.19\n\u0442\u0430\u043a -1.18\n\u043a\u043b\u044e\u0447\u0435 1.18\n\u0440\u0430\u0437\u0434\u0430_\u043f\u043e\u0434\u0430\u0440 1.18\n\u0438\u0449\u0438 1.18\n\u0431\u043e\u043b\u044c\u0448_\u043d\u0438\u0433\u0434\u0435 1.18\n\u043f\u0435\u0440\u0438\u043e 1.17\n\u044d\u0442\u043e\u0442 -1.17\n\u043d\u0435_\u0432\u0441\u0442\u0440\u0435 1.17\n\u0442\u0435\u043f\u0435\u0440 -1.17\n\u0442\u044b_\u0431\u043e\u043b\u044c\u0448 1.16\n\u0437\u0430_\u0440\u0435\u0433\u0438\u0441 1.16\n\u0432\u0430\u043d\u0442\u0430_\u0432\u043e\u043b\u0435\u0442 1.15\n\u0432\u043e\u043b\u0435\u0442 1.15\n\u0432\u0430\u043d\u0442\u0430 1.15\n\u043f\u0440\u0438_\u043f\u043e\u0434\u0434\u0435 1.15\n\u0435\u0435 -1.15\n\u043d\u0438\u0433\u0434\u0435_\u043d\u0435 1.15\n\u043d\u0438\u0433\u0434\u0435 1.15\n\u043c\u0435\u043d\u044f -1.14\n\u043b\u0430\u0440\u0435\u043a_\u0433\u0435\u0439\u043c\u0441 1.14\n\u043b\u0430\u0440\u0435\u043a 1.14\n\u0433\u0435\u0439\u043c\u0441 1.14\n\u0441\u0430\u043c\u043e\u0439 1.14\nget 1.14\n\u043f\u0440\u0438\u0437 1.14\n\u0435\u0449\u0435 -1.14\n\u0447\u0438\u0442\u044b 1.13\n\u0431\u043e\u043b\u044c\u0448_\u0434\u0440\u043e\u043f 1.13\n\u0444\u043f\u0441 1.13\n\u0447\u0435\u043b\u043e\u0432 -1.12\n\u043f\u043e\u043f\u043e\u043b 1.12\n\u043f\u0430\u0440\u0442\u043d 1.12\n\u0434\u0432\u0430\u0434\u0446_\u043f\u0440\u043e\u0446\u0435 1.11\n\u0441\u0435\u0440\u0432\u0435_\u043c\u0430\u0439\u043d\u043a 1.10\n\u043c\u043d\u0435 -1.10\n\u0438\u0433\u0440 1.10\n\u043a\u0432\u0430\u0440\u0442 -1.09\n\u0441\u0432\u043e\u0438 1.09\n\u0434\u0435\u043d\u044c 1.09\n\u043d\u0435\u0433\u043e -1.08\n\u0440\u0430\u0437\u0434\u0430 1.08\n\u0432\u044b\u0440\u0430\u0441 1.07\n\u043e\u0431\u0445\u043e\u0434_\u0433\u043b\u0443\u0448\u0438 1.07\n\u0438\u0433\u0440\u0430\u0439 1.07\n\u043f\u0440\u043e\u0446\u0435 1.07\n\u0436\u0435 -1.06\n\u0434\u0440\u043e\u043f_\u0431\u0438\u0433\u0431\u043e 1.06\n\u0431\u0438\u0433\u0431\u043e 1.06\n\u0437\u0430\u043a\u0430\u0436 1.06\n\u0432\u044b\u0431\u0438\u0432_\u043d\u043e\u0436\u0438 1.05\n\u043d\u043e\u0436\u0438 1.05\n\u043a\u043e\u043c\u043f\u044c 1.05\n\u0432\u0430\u043c -1.05\n5 -1.04\n\u043f\u043e\u043c\u043e\u0436 1.04\n\u0442\u0430\u043a\u043e\u0435 1.04\n\u043d\u0430\u0441\u0442\u043e -1.04\n\u043a\u0430\u0440\u0442\u0443 1.03\n\u0433\u0440\u0430\u043d\u0438 1.03\n3 -1.02\n\u0440\u0430\u043d\u0434\u043e 1.02\n\u0440\u0435\u0433\u0438\u0441 1.02\n\u043d\u0430_\u043d\u0430\u0448 1.02\n\u0438\u0445 -1.02\n\u043d\u0430\u0448 1.02\n\u0433\u043b\u0443\u0448\u0438 1.02\n\u0442\u043e\u043f\u043e\u0432 1.01\nby 1.01\n\u0434\u0430\u0432\u0430\u0439 -1.00\n\u0437\u0430\u0440\u0430\u0431_\u043d\u0430 1.00\n\u043f\u043e\u044d\u0442\u043e -0.99\n\u043d\u0435_\u0433\u0440\u0443\u0437\u0438 0.99\n\u043d\u043e\u0432\u044b\u0435_\u043b\u043e\u0432\u0443\u0448 0.99\n\u043b\u043e\u0432\u0443\u0448_\u043d\u0435 0.99\n\u0442\u0430\u043c -0.99\n\u0433\u0440\u0443\u0437\u0438 0.98\n\u0434\u043d\u0435\u0439 0.98\n\u043f\u043e\u0432\u044b\u0441 0.98\n\u043f\u043e\u0442\u043e\u043c -0.97\n\u0445\u043e\u0447\u0435\u0448 0.96\n\u0432\u0430\u0441 -0.96\n\u0433\u0440\u0438\u0448\u0438 -0.96\n\u0432\u0441\u0435 -0.95\n\u0441\u0442\u0438\u043c 0.95\n\u0441\u0442\u0430\u0432\u043a_\u043d\u0430 0.94\n\u0442\u0430\u0440\u0438\u0444 0.94\n\u0448\u0430\u043d\u0441 0.94\n\u043b\u044e\u043a\u0441\u0435_\u0432\u0438\u043f\u0438\u0435 0.94\n\u0432\u0438\u043f\u0438\u0435 0.94\n\u0431\u0435\u0437\u043b\u0438_\u0438\u043d\u0442\u0435\u0440 0.94\n\u0431\u0435\u0437\u043b\u0438 0.94\n\u043f\u043e\u0434\u043f\u0438_\u043d\u0435 0.94\n\u0434\u0430\u0436\u0435 -0.93\n\u043f\u0440\u044f\u043c\u043e_\u0441\u0435\u0439\u0447\u0430 0.93\n\u0442\u0440\u0443\u0434\u043e 0.93\n\u043d\u0430_\u0434\u0438\u0441\u0442\u043e 0.93\n\u0434\u0438\u0441\u0442\u043e 0.93\n\u043d\u0435\u0434\u0435\u043b 0.92\n\u0431\u044b -0.91\n\u043e\u043d\u0438 -0.91\n\u043d\u0430\u0448\u0435\u0433 0.91\n\u0432\u044b\u0448\u0435 0.91\n\u043d\u043e\u0432\u044b\u0435 0.91\n\u043b\u0443\u0442\u0430\u0439_\u0430\u043b\u043c\u0430\u0437 0.91\n\u0437\u0430\u043b\u0435\u0442_\u043d\u0430 0.91\n\u0445\u043e\u0447\u0435\u0448_\u0431\u044b\u0442\u044c 0.90\n\u0440\u0438\u0447 0.89\n\u0432\u043a\u043b\u0430\u0434 0.89\n\u0437\u0430\u043b\u0435\u0442 0.89\nfor 0.89\n\u0437\u0430\u0445\u043e\u0434 0.89\n\u0441\u043e_\u0441\u0432\u043e\u0438\u043c 0.88\n\u0442\u044b_\u043c\u043e\u0436\u0435\u0448 0.88\n\u0437\u0430\u0449\u0438\u0442 -0.88\n\u043a\u043e\u0442\u043e\u0440_\u0442\u044b 0.88\n\u0442\u0440\u0435\u0439\u0434 0.88\nwhat -0.88\n\u043a\u0440\u0443\u0442\u0438 0.88\n\u0438\u0433\u0440\u044b_\u043d\u0435\u0439\u0440\u043e 0.87\n\u0432\u0430\u0439\u043b\u0434 0.87\n\u043d\u0430_\u0432\u0430\u0439\u043b\u0434 0.87\n\u0434\u0432\u0430\u0434\u0446 0.87\n\u0430\u0439\u043f\u0438 0.87\n\u043f\u0440\u043e\u0433\u0440 0.86\n\u0442\u043e\u0436\u0435 -0.85\n\u0443\u043b\u0443\u0447\u0448_\u0441\u0432\u043e\u0438 0.85\n\u043e\u0442\u0432\u0435\u0442 -0.85\n\u0448\u043a\u043e\u043b\u0430 0.85\n\u0440\u0430\u0431\u043e\u0442_\u0431\u0435\u0437 0.85\n\u043a\u0440\u0438\u043f\u0442 0.84\n\u044e\u0442\u0443\u0431 0.84\n\u043a\u0430\u0440\u0442\u0438 0.83\n\u0442\u043e\u0442 0.83\n\u0441\u0442\u043e_\u0440\u0443\u0431\u043b\u0435 0.83\n\u0437\u0430_\u0442\u0435\u0431\u044f 0.83\n\u0434\u043e\u0431\u0430\u0432 -0.83\n\u0431\u0435\u043b\u044b\u0445_\u0441\u043f\u0438\u0441\u043a 0.82\n\u0431\u0435\u043b\u044b\u0445 0.82\n\u044d\u0442\u043e\u0433\u043e_\u0432\u0438\u0434\u0435\u043e 0.82\n\u043f\u0447\u0435\u043b\u043e_\u0443\u0432\u0430\u0436\u0430 0.82\n\u043f\u0447\u0435\u043b\u043e 0.82\nwin 0.82\n\u0441\u043f\u0438\u0441\u043a 0.82\n\u043b\u0438\u0446\u0435\u043d 0.82\n\u0440\u0443\u0431\u043b\u044c 0.81\n\u0437\u0430_\u0440\u0443\u0431\u043b\u044c 0.81\n\u0431\u044b\u0442\u044c_\u0440\u0438\u0447 0.81\n\u043f\u0435\u0440\u0435\u0441 -0.81\n\u0437\u0430\u0432\u0442\u0440 0.81\n\u043a\u043e\u043d\u0435\u0447 -0.81\n\u043d\u0430\u0437\u0430\u0434 -0.81\n\u0438\u0437 -0.81\n\u0443\u0436\u0435 0.80\n\u0440\u0430\u0437\u043c\u0435 -0.80\n\u0432\u0441\u0435\u0433\u0434 0.80\n\u0437\u0430_\u043c\u0438\u043d\u0443\u0442 0.80\n\u0445\u043e\u0440\u043e\u0448 -0.80\n\u0442\u0435\u043b\u0435\u0444 0.80\n\u0432\u0441\u0435\u0433\u043e -0.79\n\u0442\u043e\u0442_\u043f\u0447\u0435\u043b\u043e 0.79\n\u0438\u0433\u0440\u044b 0.79\n\u0434\u0435\u043d\u0435\u0433 0.79\n\u043f\u0435\u0440\u0447\u0430 0.79\n\u0441\u0432\u043e\u0438\u043c 0.79\n\u0441\u043e 0.79\nhow -0.78\n\u043e\u0441\u0442\u0430\u0432 -0.78\n\u043a\u0430\u043d\u0430\u043b 0.78\n\u0431\u0443\u0434\u0435\u0442 -0.77\n\u0431\u044b\u043b\u043e -0.77\n\u0443\u0436\u0435_\u0432\u044b\u0448\u043b\u0430 0.77\n\u043c\u0435\u0445\u0430\u043d -0.77\n\u043c\u043e\u0436\u0435\u0442 -0.77\n\u0441\u044e\u0434\u0430 -0.77\n\u0440\u0435\u0448\u0438\u043b -0.77\n\u0432\u043e\u0437\u043c\u043e -0.77\n\u0443\u0432\u0430\u0436\u0430 0.77\n\u043f\u044f\u0442\u044c_\u043c\u0438\u043d\u0443\u0442 0.77\n\u0437\u0430_\u043f\u044f\u0442\u044c 0.77\n\u0441\u0441\u044b\u043b\u043a_\u0437\u0430\u043a\u0440\u0435 0.76\n\u043b\u0435\u0442\u0438_\u0437\u0430 0.76\n\u0437\u0430_\u043a\u0430\u0440\u0442\u043e 0.76\n\u043b\u0435\u0442\u0438 0.76\n\u0441\u0432\u043e\u0439 0.76\n\u044f\u0439\u0446\u0430_\u0431\u043e\u043b\u044c\u0448 0.76\n\u0432\u044b\u0448\u043b\u0430 0.76\n\u0441\u0440\u0435\u0434\u0438 0.75\n\u043f\u043e\u0433\u043e\u0434_\u0431\u043e\u043b\u044c\u0448 0.75\n\u0441\u043f\u0440\u0430\u0432 0.75\n\u0442\u0440\u0438 0.74\n\u043f\u0440\u043e\u0431\u043b -0.74\n\u044d\u0442\u0430\u0436\u0430 0.74\n\u043d\u0430_\u044d\u0442\u0430\u0436\u0430 0.74\n\u0430\u0439\u043f\u0438_\u043d\u0430 0.74\n\u0432\u044b\u0436\u0438\u0432_\u043d\u0430 0.74\n\u044d\u0442\u0430\u0436\u0430_\u0430\u0439\u043f\u0438 0.74\n\u0441\u043a\u0440\u043e\u043c -0.74\n\u0432\u044b\u043f\u0443\u0441 0.74\n\u0431\u0438_\u043a\u0435\u0439\u0441 0.74\n\u0431\u0438 0.74\n\u0443\u0440\u043e\u043a 0.74\n\u0432\u043c\u0435\u0441\u0442 -0.74\nperce_off 0.74\nperce 0.74\nopen 0.74\n\u043c\u043e\u0436\u043d\u043e -0.74\n\u0434\u043e\u0441\u0442\u0430_\u0438\u0437 0.73\n\u0431\u0440\u043e -0.73\n\u0433\u043e\u0434 -0.72\n\u0434\u043e 0.72\n\u043f\u043e\u043b\u0443\u0447_\u0431\u043e\u043d\u0443\u0441 0.72\n\u0432\u044b\u0438\u0433\u0440_\u043f\u0440\u0438\u0437\u044b 0.72\n\u0432\u043e -0.72\n\u0434\u0432\u0435\u0440\u044c -0.72\n\u043d\u043e\u0432\u044b\u043c 0.72\n40 -0.72\n\u0441\u0430\u043c -0.72\n000 -0.72\n\u043b\u0430\u0434\u043d\u043e -0.72\n\u0440\u0430\u0441\u0441\u0435_\u0434\u043e\u043d\u0430\u0442 0.72\n\u043d\u0435_\u0440\u0430\u0441\u0441\u0435 0.72\n\u0440\u0430\u0441\u0441\u0435 0.72\n\u0438\u0433\u0440\u044b_\u043d\u0435 0.72\n\u043c\u0430\u044f\u043a -0.72\n\u0442\u043e\u043f_\u0441\u043a\u0438\u043d 0.72\n10 -0.71\n\u043f\u043e\u0434\u0430\u0440_\u0440\u0430\u0437\u0434\u0430 0.71\n\u0441\u043f\u043e\u0441\u043e -0.71\n\u043e\u0447\u0435\u043d\u044c -0.71\n\u043d\u0430\u0447\u0430\u043b -0.71\nat_the 0.71\n\u043c\u043d\u043e\u0433\u043e -0.71\n\u0441\u0432\u043e\u0438_\u0441\u043a\u0438\u043d\u044b 0.70\n\u043a\u0442\u043e -0.70\n\u043f\u0440\u043e\u0442\u0438 -0.70\nbest 0.70\n\u0434\u0440\u0443\u0433 -0.69\n\u0432\u0441\u0435\u0445 -0.69\n\u0432\u0438\u0434\u0435 -0.69\nso -0.69\n\u0434\u0435\u0439\u0441\u0442 -0.69\n\u0433\u043e\u0432\u043e\u0440 -0.69\n\u043c\u043e\u0436\u0435\u0448 0.69\n\u0437\u0430\u0442\u0435\u043c -0.69\n\u043e\u0444\u043e\u0440\u043c 0.68\nlike -0.68\n\u043f\u0435\u0440\u0435\u0434 -0.68\nthat -0.68\n\u0438\u0441\u043f\u043e\u043b -0.68\n\u043f\u0435\u0440\u0435\u0439 0.67\n\u0438\u043d\u0441\u0442\u0430 0.67\n\u0433\u0434\u0435 -0.67\n\u0443\u043b\u0443\u0447\u0448 0.67\n\u043e\u0434\u043d\u043e\u043c 0.67\noff 0.67\n\u043c\u0435\u0441\u0442\u0435 0.67\n\u043e\u0441\u0442\u0430\u043b -0.66\n\u043f\u043e\u0447\u0442\u0438 -0.66\n\u0438\u0433\u0440\u0443 0.66\n\u0441\u043f\u043e\u043a\u043e -0.66\n\u043a\u043e\u0442\u043e\u0440 -0.66\n\u043d\u043e\u0436 0.66\njust -0.66\n\u043d\u0435\u0441\u043a\u043e -0.65\n\u043a\u0435\u0439\u0441_\u043f\u0430\u0433\u0430\u043b 0.65\n\u043f\u0430\u0433\u0430\u043b 0.65\n\u0432\u0441\u0442\u0440\u0435 0.65\n\u0433\u043e\u0442\u043e\u0432 -0.65\n\u043d\u0435\u043c\u043d\u043e -0.65\n\u043c\u0438\u043d\u0443\u0442 0.65\n\u043f\u043e_\u0441\u0441\u044b\u043b\u043a 0.65\ndon -0.65\norder 0.65\n\u0435\u043c\u0443 -0.64\n\u043d\u0430\u043f\u0438\u0441 -0.64\n\u043f\u044f\u0442\u044c 0.64\n\u0432\u0441\u044e -0.64\nat 0.64\n\u043d\u0430\u0432\u0435\u0440 -0.64\n\u0441\u043a\u0435\u043b\u0435 -0.64\n\u043c\u0430\u043b\u0435\u043d -0.64\n\u043f\u043e\u043b\u043d\u043e -0.63\n\u043e\u0431\u0440\u0430\u0442 -0.63\n\u043b\u044e\u0431\u0438\u043c 0.63\n\u0441\u043b\u0435\u0434\u0443 -0.63\n\u0441\u0435\u043a\u0443\u043d -0.63\n\u0432\u0437\u0440\u044b\u0432 -0.63\n\u043f\u0435\u0440\u0435\u0445 0.62\n\u043f\u043e\u0445\u0443\u0439 -0.62\n\u043f\u0440\u043e\u0433\u043d 0.62\n\u0441\u043b\u0438\u0448\u043a -0.62\n\u043f\u043e\u0434\u0442\u0432 -0.62\n\u043f\u043e\u0441\u0442\u0430 -0.62\n\u0440\u0430\u0437 -0.62\n\u0432\u044b\u0448\u043b\u043e 0.62\n\u043f\u043e\u0447\u0435\u043c -0.61\n\u043a\u043e\u0433\u0434\u0430 -0.61\ncode_for 0.61\nuse 0.61\ncode 0.61\n\u0434\u0438\u043d\u043e\u0434 -0.61\n\u0434\u0438\u043d\u043e\u0434_\u043a\u0440\u0443\u0442\u0438 -0.61\n\u043a\u0440\u0443\u0442\u0438_\u0441\u043a\u0438\u043d\u044b -0.61\n\u0442\u0432\u043e\u0439_\u043b\u0443\u0447\u0448\u0438 0.61\n\u043b\u0443\u0447\u0448\u0438_\u0441\u043a\u0438\u043d 0.61\n\u043b\u0443\u0447\u0448\u0435 -0.61\n\u044d\u0442\u0438 -0.61\n30 -0.60\n\u0440\u043a\u043d_\u043f\u0430\u043d\u0434\u043e 0.60\n\u0432\u0438\u043f\u043d 0.60\n\u0440\u043a\u043d 0.60\n\u043f\u0430\u043d\u0434\u043e 0.60\n\u043d\u0430\u0445\u0443\u0439_\u0440\u043a\u043d 0.60\n\u043f\u0430\u043d\u0434\u043e_\u0432\u0438\u043f\u043d 0.60\nand 0.60\n\u043d\u0430\u043c -0.60\n\u043d\u0435\u043b\u044c\u0437 -0.60\n\u0442\u043e\u0433\u043e -0.60\n\u043a\u0440\u0435\u0434\u0438 0.60\n\u0434\u043e\u0441\u0442\u0443_\u0438\u043d\u0442\u0435\u0440 -0.60\n\u0437\u0430\u0445\u043e\u0434_\u043d\u0430\u0441\u0442\u0440 -0.60\n\u043f\u043e\u043c\u043e\u0449 0.59\n\u043d\u0438\u0447\u0435\u0433 -0.59\n\u0434\u0440\u0443\u0433\u043e -0.59\n\u0434\u0440\u0443\u0437\u044c 0.59\n\u0447\u0435\u0433\u043e -0.59\n\u0437\u0434\u0435\u0441\u044c -0.59\n\u0441\u0434\u0435\u043b\u0430 -0.59\n\u043e\u0431\u044f\u0437\u0430 -0.59\n\u0445\u043e\u043b\u0434\u0438_\u0447\u0435\u0440\u0435\u0437 0.59\n\u043d\u043e\u0436\u0438\u043a 0.59\n\u043d\u043e\u0436\u0438\u043a_\u0432\u044b\u0432\u043e\u0434 0.59\n\u0432\u0440\u0435\u043c\u044f_\u043d\u043e\u0436\u0438\u043a 0.59\n\u0445\u043e\u043b\u0434\u0438 0.59\n\u043d\u0430\u043f\u0430\u0440 -0.59\nbro -0.59\n\u0437\u0430\u0447\u0430\u0440 -0.59\n\u0441\u043c\u0435\u0440\u0442 -0.59\n8 -0.58\n\u0441\u043c\u043e\u0442\u0440 -0.58\n\u0441\u0435\u0433\u043e\u0434 -0.58\n\u043d\u0438\u043c -0.58\n\u0447\u0435 -0.58\nit -0.58\n\u0431\u0435\u0437_\u043a\u043e\u043c\u0438\u0441 0.58\n\u043a\u043e\u043c\u0438\u0441 0.58\nour_date -0.58\ndate -0.58\n\u0441\u043a\u0438\u043d\u044b_\u0437\u0430 0.58\n\u0433\u0440\u0430\u0444\u0438 -0.58\n7 -0.58\nmy 0.57\n\u0442\u0443\u0442 -0.57\n\u0441\u043e\u0431\u044b\u0442 0.57\n\u0443\u0433\u0443 -0.57\n\u043e\u043a\u0435\u0439 -0.57\n\u0442\u0430\u043a\u0436\u0435 -0.57\n\u044d\u044d -0.57\n\u043d\u0430_\u043a\u0430\u0440\u0442\u0443 0.57\n\u043a\u043e\u043d\u0446\u0435 -0.57\n\u0441\u043a\u0430\u0437\u0430 -0.57\n\u043b\u0435\u0442 -0.57\n\u043f\u0440\u043e\u0448\u043b -0.57\n\u043c\u0430\u043a\u0441\u0438 -0.56\n\u043a\u0430\u0436\u0434\u044b_\u0434\u0435\u043d\u044c 0.56\n\u043a\u0430\u043a\u043e\u0439 -0.56\n\u0449\u0430\u0441 -0.56\n\u0430\u0430 -0.56\n\u0441\u0430\u043c\u043e\u0435 -0.56\n\u0440\u043e\u044f\u043b\u044c -0.56\n\u0442\u043e\u043f 0.56\n\u043e\u0444\u0438\u0446\u0438 0.56\n\u0441\u0442\u0435\u043a\u043b -0.56\n\u044d\u0442\u043e\u0439 -0.56\n\u043f\u0430\u0441 -0.55\n\u043f\u0430\u0441_\u0440\u043e\u044f\u043b\u044c -0.55\n\u0443\u0440\u043e\u0432\u043d -0.55\n\u0434\u0436\u0438_\u0434\u0436\u0438 0.55\nno -0.55\n\u0441\u0442\u0430\u0440\u043e 0.55\n\u0431\u0435\u0441\u043f\u043b_\u043f\u0430\u0441 -0.55\n6 -0.55\n\u0441\u043f\u0430\u0441\u0438 -0.55\nthis -0.55\n\u0441\u043a\u043e\u043b\u044c -0.55\n\u0441\u043a\u0438\u043d\u044b_\u0442\u044b 0.55\n\u043e\u0442\u043f\u0440\u0430 -0.55\n\u043f\u0430\u043f -0.55\n\u0442\u0438\u0448\u0435 -0.55\n\u0442\u0438\u0448\u0435_\u0442\u0438\u0448\u0435 -0.55\n\u0432\u0438\u0434\u0435\u043e 0.55\n\u0437\u043d\u0430\u0447\u0438 -0.55\n\u043e\u043a\u0430\u0437\u044b -0.55\n\u044d\u0442\u043e\u043c -0.54\n\u0432\u0432\u043e\u0434\u0438 0.54\n\u0441\u0435\u0431\u0435 -0.54\n\u0434\u0430\u043d\u043d\u044b -0.54\n\u043a\u043e\u043c\u0430\u043d 0.54\n\u0437\u0430\u043a\u0440\u0435 0.54\n\u0431\u044b\u043b -0.54\n\u043d\u0430_\u0440\u0430\u0437\u0434\u0433 0.54\n\u0440\u0430\u0437\u0434\u0433 0.54\n\u0441\u043a\u0438\u043d\u044b_\u043c\u0443\u0442\u044f\u0442 0.54\n\u043c\u0443\u0442\u044f\u0442 0.54\n\u0441\u0442\u043e 0.54\nyour 0.54\n\u0441\u0443\u0442\u043a\u0438 -0.54\n\u0432\u043e\u043f\u0440\u043e -0.54\n\u0431\u043e\u043b\u0435\u0435 -0.54\n\u043f\u043e\u043a\u0430 -0.54\n\u0443\u0440\u043e\u0432\u0435 -0.53\n\u043d\u0430\u0439\u0434\u0438_\u043d\u0430 0.53\n\u0432\u044b\u0433\u043b\u044f -0.53\nsay -0.53\n\u043d\u0430\u0447\u0438\u043d -0.53\n\u043a\u0430\u0436\u0434\u043e -0.53\n\u043b\u0441 0.53\n\u043b\u0441_\u043b\u0443\u0442\u0430\u0439 0.53\n\u043f\u0438\u0448\u0438_\u043b\u0441 0.53\n\u043f\u0435\u0440\u0435\u043f -0.53\n\u043c\u043e\u043d\u0438\u0442 -0.53\n\u0447\u0435\u0440\u0435\u0437_\u0432\u0440\u0435\u043c\u044f 0.53\nfor_our -0.53\ntime_for -0.53\n\u0431\u043b\u043e\u043a\u043e -0.53\n\u043c\u0438\u0440 -0.53\n\u0441\u0432\u0435\u0440\u0445 -0.53\n\u0435\u0434\u0430 0.53\n\u0435\u0434\u0430_\u0441\u0442\u0430\u0432\u044c 0.53\n\u043d\u0430_\u0431\u043b\u043e\u0433\u0435 0.53\n\u0431\u043b\u043e\u0433\u0435_\u043a\u043e\u043d\u0444\u043b 0.53\n\u0433\u0434\u0435_\u0435\u0434\u0430 0.53\n\u043a\u043e\u043d\u0444\u043b 0.53\n\u043d\u0430\u0445\u0443\u0439 0.53\n\u043d\u0438 -0.53\n\u043f\u043e\u043c\u043e\u0433 -0.53\n\u0441\u043b\u0443\u0448\u0430 -0.53\n\u043d\u043e\u043c\u0435\u0440 0.53\n\u0442\u043e\u043c -0.53\ncan -0.52\n\u043f\u043e\u0437\u0432\u043e -0.52\n\u0441\u043e\u0431\u0440\u0430 -0.52\n\u043f\u043e\u0434\u0430\u0440_\u0442\u044b 0.52\n\u043f\u0440\u043e\u0444\u0438_\u043d\u0430\u043f\u0438\u0441 -0.52\n\u0441\u0442\u043e\u0440\u043e -0.52\n\u043e\u0442\u043a\u0443\u0434 -0.52\n\u0431\u0440\u0438\u043b\u043b -0.52\n\u0445\u0430 -0.52\nthank 0.52\n\u0446\u0435\u043f\u0438 0.52\n\u0441\u043d\u044f\u043b_\u0446\u0435\u043f\u0438 0.52\n\u043f\u043e\u0441\u0442\u043e -0.52\n\u043e\u0431\u0440\u0430\u0437 -0.52\n\u043d\u0438\u0445 -0.52\n20 -0.51\n\u0441\u0435\u0442 0.51\n\u043f\u043e\u0442\u0435\u0440 -0.51\n\u0441\u0442\u043e\u0438\u0442 -0.51\n\u043e\u0433\u0440\u043e\u043c -0.51\n\u0432\u0438\u0434\u0435\u0442 0.51\n\u043f\u043e\u0441\u043c\u043e -0.51\n\u0442\u043e\u0432\u0430\u0440 0.51\n\u043f\u0435\u0440\u0435\u0437 -0.51\n\u043f\u043e\u043a\u0443\u043f 0.51\n\u043f\u0440\u0438\u0445\u043e -0.51\n\u043e\u0431\u0445\u043e\u0434_\u0431\u0435\u043b\u044b\u0445 0.51\n\u043d\u0430\u0448\u043b\u0438 -0.51\n15 -0.50\n\u0432\u0435\u0441\u044c -0.50\n\u0434\u0435\u043b\u0430\u0442 -0.50\n\u043e\u043f\u043b\u0430\u0442 -0.50\n\u043c\u043e\u0433\u0443 -0.50\n\u0447\u0430\u043d\u043a\u043e 0.50\n\u043f\u043e\u0433\u043d\u0430 -0.50\n\u043f\u043e\u043b\u0438\u0442_\u0439\u043e 0.50\n\u043f\u043e\u043b\u0438\u0442 0.50\n\u0439\u043e_\u0439\u043e 0.50\n\u0439\u043e 0.50\n\u0439\u043e_\u043c\u0430\u0440\u043a\u0435 0.50\n\u0432\u0438\u0440\u0443\u0441 -0.50\nnumbe -0.50\n\u0434\u0435\u043b\u043e -0.50\n\u043d\u0430_\u043c\u0430\u0440\u043a\u0435 0.50\n\u043b\u0435\u0436\u0438\u0442 -0.50\n\u043f\u0440\u043e\u0432\u0435_\u0446\u0435\u043d\u044b -0.49\n\u043e\u043f\u043b\u0430\u0442_\u043d\u0430 -0.49\n\u0446\u0435\u043d\u044b_\u043e\u043f\u043b\u0430\u0442 -0.49\n\u0441\u0432\u043e\u044e -0.49\n\u0432\u0435\u0440\u0441\u0438 -0.49\nevet -0.49\n\u0431\u043b\u043e\u043a\u0438 0.49\n\u0432\u043e\u0440\u043e\u043d -0.49\n\u0431\u0435\u0437\u043e\u043f 0.49\n\u0440\u043e\u0431\u0443\u043a 0.49\n\u0440\u0430\u0437\u043d\u0438 -0.49\non -0.49\n\u0441\u043d\u044f\u043b 0.49\n\u0441\u0443\u043d\u0434\u0443 -0.49\n\u0432\u0441\u0435\u043c -0.49\n25 -0.49\n\u043f\u0440\u0438\u0432\u0435 -0.49\ndo -0.49\n\u043a\u0435\u0439\u0441\u044b_\u0434\u0430\u0440\u0438\u0442 0.49\n\u0432\u0432\u043e\u0434\u0438_\u043d\u0430\u0440\u0435\u0437 0.49\n\u0434\u0435\u0434 0.49\n\u043c\u043e\u0440\u043e\u0437 0.49\n\u043e\u0439_\u0434\u0435\u0434 0.49\n\u0434\u0435\u0434_\u043c\u043e\u0440\u043e\u0437 0.49\n\u0434\u0430\u0440\u0438\u0442_\u0442\u043e\u043f 0.49\n\u0441\u043a\u0438\u043d_\u0432\u0432\u043e\u0434\u0438 0.49\n\u043c\u043e\u0440\u043e\u0437_\u0442\u044b 0.49\n1_\u043a\u0435\u0439\u0441\u044b 0.49\n\u043a\u0430\u043a\u0430\u044f -0.49\n\u0432\u0435\u0440\u043d\u0443 -0.48\n\u043e\u0439 -0.48\n\u043b\u0438\u0447 0.48\n\u0440\u0430\u0437\u0434\u0430_\u043b\u0438\u0447 0.48\n\u0436\u0438\u0437\u043d\u0438 -0.48\n\u043d\u0430\u0439\u0434\u0438 0.48\n\u0441\u0442\u0440\u043e\u0438 -0.48\n\u043d\u0435_1 0.48\n\u0442\u043e\u0442_\u043d\u043e\u0436 0.48\n\u043f\u043e\u0434\u0442\u0432_\u0441\u043a\u0430\u0447\u0438 -0.48\n\u0441\u043a\u0430\u0447\u0438_\u0430\u0440\u0445\u0438\u0432 -0.48\n\u0430\u0440\u0445\u0438\u0432_\u043f\u043e -0.48\n\u0430\u0440\u0445\u0438\u0432 -0.48\n\u043a\u0443\u0434\u0430 -0.48\n\u0440\u0430\u0437\u0440\u0430 0.48\n\u043f\u0440\u0438\u0434\u0435 -0.48\nall -0.48\n\u043d\u043e\u0440\u043c\u0430 -0.48\n\u0431\u0438\u0433\u0431\u043e_\u0432\u0441\u0435 0.48\n11 -0.48\n\u0434\u0430\u0440\u0438\u0442 0.48\n\u0432\u043e\u043e\u0431\u0449 -0.48\ndon_get -0.48\n\u0442\u0430\u043a\u043e\u0439 -0.48\n\u043c\u0435\u0441\u044f\u0446 0.47\n\u043a\u0443\u0440\u0438\u0446 -0.47\n\u0432\u044b\u0441\u0442\u0440 -0.47\n\u043f\u043e\u044f\u0432\u043b -0.47\n\u043e\u0441\u0442\u0430\u043d -0.47\n\u0447\u0435\u0440\u0435\u043f -0.47\nthis_video 0.47\n\u043e\u0431\u043c\u0435\u043d 0.47\n\u0441\u043e\u043e\u0431\u0449 -0.47\n\u0447\u0442\u043e_\u043a\u0430\u0436\u0434\u043e 0.47\n\u0440\u0435\u043a\u043e\u043c -0.47\n\u043f\u043e\u0441\u0442\u0440 -0.47\n\u0435\u0436\u0435\u043d\u0435_\u0434\u0440\u043e\u043f 0.47\n\u0435\u0436\u0435\u043d\u0435 0.47\n\u0437\u0430\u0431\u0438\u0440_\u043d\u0430 0.47\n\u0434\u0440\u043e\u043f_\u0437\u0430\u0431\u0438\u0440 0.47\n\u043f\u043e\u043f\u043e\u043b_\u0441\u0442\u0438\u043c 0.47\n\u0430\u043b\u043c\u0430\u0437_\u0441\u043d\u044f\u043b 0.47\n\u0441\u043a\u0438\u043d\u044b_\u043d\u0430 0.47\nname -0.47\nthe_descr 0.47\ndescr 0.47\n\u0447\u0430\u0440\u044b -0.47\n\u043f\u043e\u043d\u0438\u043c -0.47\n\u043f\u043e\u043b\u0443\u0447 0.46\n\u0438\u0437_\u0437\u0430 -0.46\n\u0442\u0443\u0434\u0430 -0.46\n\u0440\u0430\u0441\u0441\u043a -0.46\n\u0432\u0441\u0435_\u043f\u043e\u0442\u043e\u043c 0.46\n\u043f\u0435\u0440\u0435\u043a -0.46\n\u043f\u0430\u043c\u044f\u0442 -0.46\n\u043d\u0430_\u043c\u0430\u044f\u043a -0.46\n\u043c\u0430\u044f\u043a_\u0437\u0430 -0.46\n\u0441\u043e\u0431\u0440\u0430_\u043d\u0430 -0.46\n\u043d\u0430\u043f\u0438\u0448 0.46\n\u0441\u0440\u0435\u0434\u043d -0.46\n\u044d\u043a\u0440\u0430\u043d_\u043a\u043e\u0442\u043e\u0440 0.46\n\u0441\u043e\u0445\u0440\u0430 -0.46\n\u043a\u0440\u043e\u0432\u0430 -0.46\nand_the -0.46\n\u0434\u0430\u043b\u044c\u0448 -0.46\n\u043f\u043e\u0434\u043e\u0431 -0.46\n\u043d\u0430\u043f\u0440\u0438 -0.46\n\u0432\u0438\u043a\u0442\u043e -0.46\n\u043c\u043e\u0435\u043c_\u0441\u0430\u0439\u0442\u0435 0.46\n\u043d\u0430_\u043c\u043e\u0435\u043c 0.46\n\u043a\u0443\u043f\u0438\u0442_\u043d\u0430 0.46\n\u043b\u044e\u0434\u0438 -0.46\n\u043d\u0430\u0436\u0438\u043c -0.46\n\u0433\u0435\u043d\u0435\u0440 -0.46\n\u043f\u0440\u0430\u0432\u0438 -0.46\n\u0433\u043e\u043b\u043e\u0432 -0.46\n\u0432\u043d\u0443\u0442\u0440 -0.45\n\u0445\u043e\u043b\u043e\u0434 -0.45\n\u0432\u0447\u0435\u0440\u0430 -0.45\n\u0430\u0440\u0435\u0441\u0442 -0.45\n\u043c\u043e\u0435\u043c 0.45\n\u0441\u043e\u0432\u0441\u0435 -0.45\nwith -0.45\n\u0441\u0432\u043e\u0438_\u043f\u043e\u0434\u0430\u0440 0.45\narkad_ek -0.45\nek -0.45\narkad -0.45\n\u0442\u043e\u043b\u044c\u043a -0.45\n4 -0.45\n\u0446\u0435\u043d\u0442\u0440 -0.45\n\u0430\u043b\u0435\u043a\u0441 -0.45\n\u0437\u0430\u0431\u0435\u0440 0.45\n\u043f\u0440\u043e\u0445\u043e -0.45\n\u0447\u0435\u0440\u0435\u0437 -0.45\nearri -0.45\n\u043c\u0443\u0441\u043e\u0440 -0.44\n\u0430\u043f\u0433\u0440\u0435 0.44\n\u0441\u0430\u0439\u0442 0.44\n\u0434\u043e\u0440\u043e\u0436 -0.44\n\u0432\u0438\u0434\u0435_\u0431\u0438\u0436\u0443\u0442 -0.44\n\u0431\u0438\u0436\u0443\u0442_\u0434\u0435\u0448\u0435\u0432 -0.44\n\u0431\u0438\u0436\u0443\u0442 -0.44\n\u0440\u043e\u0441\u0441\u0438 -0.44\n\u0447\u0430\u0441\u043e\u0432 -0.44\n\u0431\u043e\u0436\u0435 -0.44\n\u043f\u0435\u0447\u0430\u0442 -0.44\n\u0433\u043e\u0434\u043e\u043c -0.44\n\u043d\u043e\u0432\u044b\u043c_\u0433\u043e\u0434\u043e\u043c -0.44\n\u043c\u0430\u0439\u043d\u043a 0.44\n\u0442\u0430\u043a\u0438\u043c -0.44\n\u0431\u0435\u0437_\u0441\u043d\u0430 -0.44\n\u0441\u043d\u0430 -0.44\n\u0434\u0438\u043d\u0430\u043c -0.44\n\u043f\u0440\u043e\u0434\u0443 0.44\n\u0431\u0435\u0437_\u0440\u0430\u0437\u043d\u0438 -0.44\n\u0441\u0430\u043c\u044b\u0439 -0.44\n\u043d\u043e\u0432\u044b\u0445 -0.43\n\u043f\u0440\u0438\u043c\u0435 -0.43\nmore -0.43\n\u0442\u0430\u0442\u0435\u043c -0.43\n\u0441\u043b\u043e\u043c\u0430 -0.43\n\u0437\u0430\u0449\u0438\u0449 -0.43\n\u0432\u0438\u0434\u0435\u043b -0.43\n\u0442\u043e\u0447\u043d\u043e -0.43\n\u043f\u0443\u0441\u0442\u043e -0.43\n\u043a\u0430\u0440\u0442\u043e 0.43\n\u044d\u0442\u0430 -0.43\n\u043a\u0430\u043c\u0435\u043d -0.43\n\u0442\u0438\u043a\u0442\u043e_\u043f\u043e\u043a\u0430 0.43\n\u0431\u0443\u0434\u0443\u0442 -0.43\n67 -0.43\n\u043f\u0435\u0440\u0432\u044b_\u043c\u0435\u0441\u044f\u0446 0.43\n\u0442\u044b_\u043d\u0435 0.42\n\u0441\u0442\u043e\u044f\u043b -0.42\n\u0431\u0430\u043d\u043a\u043e -0.42\n\u0441\u043d\u043e\u0432\u0430 -0.42\n\u0431\u044b\u0442\u044c 0.42\nsomet -0.42\n\u0430\u0431\u0441\u043e\u043b -0.42\n\u0434\u0435\u0432\u0443\u0448 -0.42\n\u0431\u043e\u0442\u0435 0.42\n\u0432\u0430\u043c\u0438 -0.42\n\u0442\u0432\u043e\u0438 -0.42\n\u043a\u043e\u043d\u0441\u0442 -0.42\n\u043f\u0440\u044f\u043c\u043e -0.42\n\u043e\u0433\u0443\u0440\u0446 -0.42\n\u0434\u0435\u0448\u0435\u0432_\u043a\u043d\u043e\u043f\u043e -0.42\n\u043b\u0435\u0436\u0438\u0442_\u0434\u0435\u0448\u0435\u0432 -0.42\n\u043e\u0433\u0443\u0440\u0446_\u043b\u0435\u0436\u0438\u0442 -0.42\n\u0431\u0430\u043d\u043a\u043e_\u043e\u0433\u0443\u0440\u0446 -0.42\n\u0437\u0430_\u0431\u0430\u043d\u043a\u043e -0.42\n\u043a\u043d\u043e\u043f\u043e_\u0442\u0435\u043b\u0435\u0444 -0.42\n\u043a\u043d\u043e\u043f\u043e -0.42\n\u043d\u0430\u0448\u0435\u043c -0.42\n\u0432\u043f\u0435\u0440\u0432 -0.42\n\u0440\u0435\u0441\u0443\u0440 -0.42\nhaha -0.41\n\u0432\u0435\u0437\u0434\u0435 0.41\n\u0431\u044b\u0441\u0442\u0440 0.41\n\u0441\u0447\u0438\u0442\u0430 -0.41\n\u0432\u0435\u0434\u044c -0.41\n\u0443\u043f\u0440\u0430\u0432 -0.41\n\u0433\u043e\u0440\u043e\u0434 -0.41\n\u043f\u0430\u0440\u0443 -0.41\n\u0438\u043c\u0435\u043d\u043d -0.41\n\u0438\u0441\u0442\u043e\u0440 -0.41\n500 -0.41\n\u0442\u0435\u0431\u044f_\u0436\u0434\u0443\u0442 0.41\n\u0436\u0434\u0443\u0442_7 0.41\n\u0443\u043d\u0438\u043a\u0430 0.41\n7_\u0440\u0430\u0437\u043d\u044b 0.41\n\u0440\u0430\u0437\u043d\u044b_\u0441\u0435\u0440\u0432\u0435 0.41\n\u0441\u0435\u0440\u0432\u0435_\u0443\u043d\u0438\u043a\u0430 0.41\n\u0443\u043d\u0438\u043a\u0430_\u0444\u0438\u0448\u043a\u0438 0.41\n\u0437\u0434\u0435\u0441\u044c_\u0442\u0435\u0431\u044f 0.41\n\u0436\u0434\u0443\u0442 0.41\n\u0438\u043d\u0442\u0435\u0440_\u0431\u0435\u0437 0.41\n\u043f\u043e\u0436\u0430\u043b -0.41\n\u043d\u0430\u0431\u043b\u044e -0.41\n\u043a\u0440\u0430\u0441\u0438 -0.41\nvai -0.40\n\u0430\u043b\u0435 -0.40\n\u043c\u0435\u0441\u0442\u043e -0.40\n\u0435\u0441\u0442\u044c -0.40\n\u0441\u043e\u0437\u0434\u0430 0.40\n\u043a\u0430\u043a\u0438\u0435 -0.40\n\u0442\u043e\u043f\u0430\u0441 -0.40\n\u0434\u0436\u0438_\u0432\u044b\u0431\u0438\u0432 0.40\n\u0440\u0438\u043a -0.40\n\u0442\u0440\u0438_\u0434\u043d\u044f 0.40\n\u043f\u043e\u0441\u0440\u0435 0.40\n\u0444\u0438\u0448\u043a\u0438 0.40\n\u0441\u0442\u0430\u0432\u0438 -0.40\n\u043f\u0440\u043e\u0432\u0435 -0.40\n\u043f\u043e\u0432\u0435\u0440 -0.40\n\u0448\u0430\u043d\u0441\u044b 0.40\nand_don -0.40\n\u0432\u043e\u0434\u0443 -0.40\n\u043d\u043e\u0433\u0438 -0.40\n\u0441\u0440\u0430\u0437\u0443 -0.40\n\u043c\u0430\u0448\u0438\u043d -0.40\n\u0441\u0434\u0435\u043b\u0430_\u0432\u044b\u0432\u043e\u0434 -0.40\n\u043d\u0430\u0440\u0435\u0437 0.40\n\u0432\u0430\u043d\u0438\u043b -0.40\nlook -0.40\n\u043f\u0435\u0440\u0435\u0445_\u043d\u0430 0.40\n\u0441\u043f\u0438\u043d\u043e -0.40\n\u043f\u043e\u043b\u043d\u044b -0.40\n\u0441\u0443\u0441\u0442\u0430 -0.39\n\u0431\u0435\u0437_\u043e\u0433\u0440\u0430\u043d 0.39\nbe -0.39\n\u0437\u0430_\u0437\u0430\u043a\u0430\u0437 -0.39\n\u0440\u0430\u0431\u043e\u0442_\u0437\u0430 -0.39\n\u043f\u044f\u0442\u043d\u0430 0.39\n\u0445\u0430_\u0445\u0430 -0.39\n\u0438\u0434\u0435\u0430\u043b -0.39\n\u043b\u044e\u0431\u043e\u043c -0.39\n\u044d\u0442\u0443_\u0444\u0443\u043d\u043a\u0446 0.39\n\u0442\u0438\u043a\u0442\u043e -0.39\n0 -0.39\n\u043d\u0435_\u0437\u0430\u0433\u0440\u0443 0.39\n\u043d\u0430\u0439\u0442\u0438 -0.39\n\u0442\u0432\u043e\u044f -0.39\nblock -0.39\n\u0441\u0430\u043f\u043e\u0433 -0.39\n\u043d\u0435_\u0438\u0441\u043f\u043e\u043b 0.39\n\u0432\u044b\u0445\u043e\u0434 -0.39\n\u0441\u0442\u0440\u0438\u043c -0.39\n\u0434\u043e\u043b\u0436\u043d -0.39\n\u043f\u0430\u043d\u0435\u043b -0.39\n\u043d\u043e\u0432\u044b\u0439 -0.39\n\u043b\u0435\u0441\u0442\u043d -0.39\n\u043d\u0430\u043a\u043e\u0432 -0.38\n\u0438\u0437\u043c\u0435\u043d -0.38\nof -0.38\n\u0432\u043e\u043a\u0440\u0443 -0.38\n\u0444\u0438\u0437\u0438\u0447 -0.38\n\u0438\u0442\u043e\u0433\u0435 -0.38\n\u0432\u043a\u043b\u044e\u0447 -0.38\n\u043f\u0440\u043e -0.38\n\u0443\u0440\u043e\u043d\u0430 -0.38\n\u044d\u043a\u0441\u043f\u043e -0.38\n\u0431\u043b\u044f\u0434\u044c -0.38\n\u043d\u0438\u0431\u0443\u0434 -0.38\n\u043f\u0435\u0440\u0435\u043c -0.38\nlet -0.38\n\u043c\u0438\u0440\u0430 -0.38\n\u0444\u0440\u0438\u043b\u0430 -0.38\nsome -0.38\n\u043d\u0443\u0436\u043d\u0430 -0.38\n\u0434\u043e\u043c\u0430\u0448_\u0430\u0440\u0435\u0441\u0442 -0.38\n\u0442\u0435\u0445\u043d\u0438 0.38\n\u043d\u0435\u0439 -0.38\nyeah -0.38\n\u043e\u0431\u043d\u043e\u0432 -0.38\ndo_get -0.38\n\u043e\u043f\u0438\u0441\u0430_\u043f\u0440\u043e\u0444\u0438 -0.38\n\u0445\u043e\u0447\u0443 -0.38\n\u0437\u043d\u0430\u0435\u0442 -0.38\n\u043f\u0440\u0435\u0434\u043f -0.37\n\u043e\u0441\u043d\u043e\u0432 -0.37\n\u0441\u0442\u0440\u0430\u043d -0.37\n\u0441\u043e\u0432\u0435\u0440 -0.37\n\u043d\u0435\u0434\u043e\u0441 -0.37\n\u043c\u043d\u0435_\u043d\u0443\u0436\u043d\u043e -0.37\n\u043c\u0430\u043c\u0430 -0.37\nto 0.37\n\u043f\u0440\u0435\u0434\u043c -0.37\n\u0431\u0435\u0437\u0433\u0440 -0.37\nanyon -0.37\n\u043f\u0440\u043e\u0447\u043d -0.37\n\u043f\u0440\u0430\u043a\u0442 -0.37\n\u0445\u043e\u0442\u0435\u043b -0.37\n\u0430\u0434\u043c\u0438\u043d -0.37\n\u0434\u0438\u0432\u0430\u043d -0.37\n\u043f\u043e\u043b\u0435\u0442 -0.37\n\u0431\u043b\u043e\u043a\u0430 -0.37\n\u043f\u0430\u043a\u0435\u0442 -0.37\n\u043e\u0442\u043a\u0430\u0437 0.37\n\u043c\u0435\u0447 -0.37\n\u043c\u0438\u043a\u0440\u043e -0.37\nrando -0.37\n\u0440\u0430\u0441\u0441\u0442 -0.37\n\u043d\u0435\u043d\u0443\u0436_\u0441\u043a\u0438\u043d\u044b 0.37\n\u0442\u0430 -0.37\n\u0441\u0431\u043e\u0440\u043a 0.37\n\u0441\u0442\u0430\u0440\u0442_\u0438\u0433\u0440\u044b -0.37\n\u0441\u043e_\u0441\u0442\u0430\u0440\u0442 -0.37\n\u043a\u0430\u043c\u0435\u0440 -0.36\n\u0440\u0430\u0437\u0431\u0438 -0.36\n\u0432\u0438\u0434\u0435\u043e_\u0442\u0438\u043a\u0442\u043e 0.36\n\u0437\u0430\u0433\u0440\u0443_\u0441\u0432\u043e\u0438 0.36\n\u0441\u0432\u043e\u0438_\u0432\u0438\u0434\u0435\u043e 0.36\n\u0447\u0435\u0440\u043d\u044b -0.36\n\u0432\u044b\u0431\u0440\u0430 -0.36\n\u0437\u0434\u0440\u0430\u0432 -0.36\n\u0447\u0430\u0441 -0.36\n\u0437\u0435\u043b\u044c\u0435 -0.36\n\u043c\u0443\u0441\u043e\u0440_\u0441\u043a\u0438\u043d\u044b -0.36\n\u043d\u0430\u0434\u043e\u0435_\u043c\u0443\u0441\u043e\u0440 -0.36\n\u043d\u0430\u0434\u043e\u0435 -0.36\n\u0441\u0430\u043c\u044b\u0435 -0.36\n\u043b\u0438 -0.36\n\u0432\u044b\u0441\u0442\u0430 -0.36\n\u043d\u0435\u0435 -0.36\n\u0434\u0438\u0437\u0430\u0439 -0.36\n\u0437\u0430\u043a\u043e\u043d -0.36\n\u043f\u043e\u043a\u0430_\u043d\u0435 0.36\n\u043f\u043e\u043b\u043e\u0436 -0.36\n\u0441\u043a\u0430\u0447\u0438 0.36\n\u0441\u043f\u0430\u0432\u043d -0.36\n\u043e\u0433\u043e -0.36\nraspb -0.36\nblack -0.36\n\u0430\u0433\u0430 -0.36\n\u043f\u043e\u0434\u043d\u0438 -0.36\nsophi -0.35\nbrian -0.35\n\u043b\u0438\u0431\u043e -0.35\n\u0431\u0435\u0437_\u0440\u0435\u043a\u043b\u0430 0.35\n\u0438\u0441\u043f\u043e\u043b_\u044d\u0442\u0443 0.35\n\u043e\u043d\u0438_\u043f\u043e\u043a\u0430\u0437 0.35\n\u0442\u0430\u043a_\u043e\u043d\u0438 0.35\n\u043f\u043e\u043a\u0430\u0437_\u0434\u0440\u0443\u0433\u0438 0.35\n\u0434\u0440\u0443\u0433\u0438_\u0433\u0434\u0435 0.35\n\u043f\u043e_\u0432\u044b\u0433\u043e\u0434 0.35\n\u0432\u044b\u0433\u043e\u0434_\u0446\u0435\u043d\u0435 0.35\n\u0441\u0441\u044b\u043b\u043a_\u043e\u043f\u0438\u0441\u0430 0.35\n\u0441\u043f\u0443\u0441\u043a -0.35\n\u043a\u043b\u044e\u0447_\u0430\u043a\u0442\u0438\u0432 0.35\n\u0432\u044b\u043a\u0443\u043f -0.35\n\u0438\u0434\u0438 -0.35\n\u043d\u0443\u0436\u043d\u044b -0.35\n\u043e\u043f\u0435\u0440\u0430 -0.35\n\u0434\u0435\u0440\u0435\u0432 -0.35\n\u0444\u0440\u0430\u043d\u0446 -0.35\n\u0432\u044b\u0436\u0438\u0432 0.35\n\u0441\u0442\u0440\u0430\u043d_\u043d\u0435 0.35\n\u043f\u043e\u043b\u0433\u043e -0.35\n\u043f\u043e\u043a\u0443\u043f_\u043d\u0430 0.35\n933 -0.35\n\u0431\u0440\u043e\u043d\u0435 -0.35\n\u0432\u0434\u0440\u0443\u0433 -0.35\n\u043f\u043e\u0434\u0435\u043b -0.35\nin_the 0.34\n\u0433\u0435\u0440\u043c\u0430 -0.34\n\u0442\u0435\u043c -0.34\n\u0448\u0430\u043f\u043a\u0430 -0.34\n\u0441\u0442\u0438\u043c\u0430 0.34\n\u0431\u0440\u0430\u0441\u043b -0.34\n\u0442\u0432\u043e\u044e -0.34\n\u043a\u043e\u043c\u043f\u044c_\u043d\u0430 -0.34\n\u0437\u0434\u043e\u0440\u043e -0.34\n\u0445\u0432\u0430\u0442\u0430 -0.34\nperfe -0.34\n\u043a\u043e\u043b\u0435\u043d -0.34\n\u044d\u043a\u0441\u043f\u0435 -0.34\n\u0441\u0430\u0443\u0442_\u0442\u0435\u043b\u0435\u0433 0.34\n\u0438\u0449\u0438_\u0441\u0430\u0443\u0442 0.34\n\u0441\u0430\u0443\u0442 0.34\n\u044b\u0439 -0.34\n200 -0.34\n\u043d\u0435\u0432\u043e\u0437 -0.34\n\u043a\u043e\u043b\u0438\u0447_\u0437\u0430\u043a\u0430\u0437 -0.34\n\u0434\u043e\u043c\u0430 -0.34\n\u043f\u0440\u0438\u0437\u043d -0.34\n\u043d\u0430_\u0441\u0435\u0440\u0432\u0435 0.34\n\u044d\u0442\u043e\u043c\u0443 -0.34\n\u043f\u043e\u043c\u043d\u0438 -0.34\n\u0437\u0430\u0431\u0438\u0440_\u043f\u0435\u0440\u0435\u043f -0.34\n\u043a\u043e\u043d\u0442\u0440 -0.33\nvideo 0.33\n\u043b\u043e\u0432\u0443\u0448 0.33\n\u043f\u0440\u0430\u0432\u0434 -0.33\n\u0441\u0430\u043a\u0435\u043d -0.33\n\u0444\u0430\u0439\u043b\u043e -0.33\n\u0431\u043b\u043e\u043a -0.33\n\u043a\u043e\u0440\u043e\u0447 -0.33\n\u043d\u0430_\u0442\u0435\u043b\u0435\u0433 0.33\n\u044d\u0442\u043e\u0433\u043e -0.33\n\u0443\u0436\u0435_\u0432\u0441\u0435 -0.33\n\u0441\u0442\u0430\u0440\u044b -0.33\n\u043c\u0433\u043d\u043e\u0432 0.33\n\u0442\u0432\u043e\u0435\u043c -0.33\n\u043d\u0430\u0437\u044b\u0432 -0.33\n\u0430\u043b\u043c\u0430\u0437 0.33\n\u0447\u0438\u043f -0.33\n\u043d\u0438\u043a\u0430\u043a -0.33\n\u0441\u0438\u0442\u0443\u0430 -0.33\n\u0431\u044c\u0435\u0442 -0.33\n\u043e\u0442 0.33\n\u043c\u043d\u043e\u0433\u0438 -0.33\n\u043f\u043e\u0439\u0434\u0435 -0.33\n16 -0.33\n\u0437\u0435\u043c\u043b\u0438 -0.33\n\u0441\u0431\u0440\u043e\u0441 -0.33\n\u043c\u043e\u043b\u043e\u0434 -0.33\n\u0434\u043e\u0441\u0442\u0430_\u043f\u043e -0.33\n\u043f\u043e_\u0447\u0435\u043b\u043e\u0432 -0.33\n\u043e\u043f\u044b\u0442\u0430 0.33\n\u043f\u0438\u0432\u0430 -0.33\n\u0433\u043e\u0441\u043f\u043e -0.33\n\u043f\u043e\u0440\u0442\u0430 -0.33\n\u043c\u043e\u043c\u0435\u043d 0.33\n\u043f\u0440\u043e\u0448\u0435 -0.33\n\u043c\u0430\u0439\u043a\u0440 -0.33\n\u0437\u0430_\u0434\u0435\u0441\u044f\u0442 -0.33\n\u0434\u043e_\u044d\u0442\u043e\u0433\u043e -0.33\n\u0431\u0435\u0441\u043f\u043b_\u043a\u0435\u0439\u0441 0.33\n\u0434\u043e\u043a\u0443\u043c -0.33\n\u0431\u0435\u0437_\u043f\u0440\u043e\u0431\u043b -0.33\n\u043b\u0430\u0439\u043a -0.33\nmoleq -0.33\n\u043f\u043e\u0441\u0430\u0434 -0.32\n\u0443\u0442\u0435\u043a\u0448 -0.32\n\u0443\u0442\u0435\u043a\u0448_\u043a\u043b\u044e\u0447\u0438 -0.32\n\u0441\u0432\u044f\u0437\u044c_\u0431\u0435\u0437 0.32\n\u0431\u0440\u043e\u043d\u044e -0.32\n\u0432\u044b\u0443\u0447\u0438 0.32\n\u0441\u043e\u0431\u043e\u0439 -0.32\n\u043f\u0440\u044f\u043c -0.32\nwhere -0.32\n\u0432\u0438\u0440\u0443\u0441_\u0432\u0438\u0434\u0435\u043e -0.32\n\u0438\u0434\u0435\u0442 -0.32\n\u0431\u0440\u0430\u0442\u0430 -0.32\n\u0437\u0430\u0440\u0430\u0436 -0.32\n\u0431\u0435\u0437_\u043f\u0438\u0432\u0430 -0.32\n\u0431\u043b\u043e\u0433\u0435 0.32\n\u043e\u0447\u0435\u0440\u0435 -0.32\n\u0434\u043e\u0440\u043e\u0433 -0.32\n\u0444\u0430\u0439\u043b\u044b -0.32\n\u0441\u043c\u043e\u0442\u0440_\u043d\u0430 -0.32\n\u0432\u0440\u043e\u0434\u0435 -0.32\n\u0441\u043d\u0430\u0447\u0430 -0.32\n\u043d\u0430\u0433\u0440\u0443 -0.32\n\u0441\u043b\u043e\u0432\u043e -0.32\n\u043f\u043e\u043b -0.32\n\u0441\u0434\u0435\u043b\u0430_\u0432\u0438\u0440\u0443\u0441 -0.32\n\u0433\u043e\u043b\u0435\u043c -0.32\n\u0441\u0435\u0439\u0447\u0430 -0.32\n\u043d\u0430_\u0442\u043e\u043f 0.32\n\u0441\u043a\u0438\u043d_\u043d\u0430 0.32\n\u0434\u0435\u0437\u043e\u0434 -0.32\naaa -0.32\n\u0434\u043e\u043a\u0442\u043e -0.32\nyo -0.32\n\u0437\u0430\u043a\u0430\u0437_\u043d\u0430 0.32\n\u0432\u043b\u0430\u0434\u0435 -0.32\n\u0431\u0430\u0431\u0443\u0448 -0.32\n\u043b\u0435\u0433\u043a\u043e -0.32\n\u043e\u0431\u043b\u043e\u043c -0.32\n13 -0.32\n\u0431\u0443\u0434\u0443 -0.32\n\u0448\u0430\u043b\u043a\u0435 -0.32\n\u043c\u043e\u0435\u0439 -0.31\n\u0444\u0430\u0440\u043c\u0438 -0.31\n\u0441\u0442\u043e\u0439\u043a -0.31\n\u0437\u0430\u0441\u0442\u0430 -0.31\n\u0432\u043f\u0435\u0440\u0432_\u0437\u0430 -0.31\n\u0431\u0438\u043a\u0435 0.31\n\u043d\u043e\u0436_\u0431\u0438\u043a\u0435 0.31\n\u0431\u0438\u043a\u0435_\u0438\u0437 0.31\n\u0438\u0437_\u0434\u0436\u0438 0.31\n\u0430\u043b\u0435\u043a\u0441_\u0432\u0438\u043a\u0442\u043e -0.31\n\u043d\u043e\u0443\u0442\u0431_\u043c\u043e\u043d\u0438\u0442 -0.31\n\u043f\u043e\u0434\u043a\u043b_\u043d\u043e\u0443\u0442\u0431 -0.31\n\u0432\u0430\u0440\u0438\u0430 -0.31\n\u0445\u0430\u0443\u0441 -0.31\n\u0441\u043c\u044b\u0441\u043b -0.31\n\u0441\u0432\u044f\u0437\u044c 0.31\n\u043f\u043e\u043d\u044f\u043b -0.31\n\u0434\u0440\u0443\u0433\u0430 -0.31\n\u043f\u043e\u043b\u044c\u0437 -0.31\n\u0435\u0434\u0438\u043d\u0441 -0.31\n\u0433\u043e -0.31\n\u0432\u043d\u0438\u043c\u0430 -0.31\n\u0442\u0440\u043e\u0435 -0.31\n\u043f\u0440\u0438\u0437\u044b 0.31\n\u043d\u0430_\u043a\u0443\u0445\u043d\u044e -0.31\n\u043a\u0443\u0445\u043d\u044e -0.31\n\u0432\u0438\u0437\u043e\u0440 -0.31\n\u0442\u0430\u0443\u043d -0.31\n\u0442\u0430\u0443\u043d_\u0445\u0430\u0443\u0441 -0.31\n\u043d\u0430\u043a\u043e\u043d -0.31\n\u043e\u043e -0.31\n\u0437\u0430_\u0441\u0442\u043e 0.31\n\u0432\u0435\u0447\u0435\u0440 -0.31\n\u0440\u0435\u0431\u044f\u0442 -0.30\n\u043e\u0445\u0432\u0430\u0442 -0.30\n\u0442\u0430\u043a\u0438\u043c_\u043e\u0431\u0440\u0430\u0437 -0.30\n\u043e\u043a\u043e\u043b\u043e -0.30\n\u043c\u043e\u0436\u0435\u0448_\u0443\u043b\u0443\u0447\u0448 0.30\n\u0443\u043b\u0443\u0447\u0448_\u043d\u0430 0.30\n\u0442\u0440\u0435\u043d\u0438 -0.30\n\u0441\u0442\u043e\u043b -0.30\nlast -0.30\n\u0441\u0430\u043c\u0438 -0.30\n\u043a\u043e\u0440\u043e\u043b -0.30\n\u043f\u0440\u043e\u0434\u043e -0.30\n\u043b\u044e\u0431\u043e\u0439 -0.30\n\u043d\u043e\u0447\u0438 -0.30\n\u0441\u0442\u0440\u043e\u0439 -0.30\n\u0441\u043e\u0431\u0441\u0442 -0.30\n\u0445\u043e\u0442\u044c -0.30\nbar -0.30\n\u0431\u0443\u0442\u044b\u043b -0.30\n\u0440\u0443\u0431\u043b\u0435_\u043c\u0435\u0441\u044f\u0446 0.30\n\u0438\u043c -0.30\n\u043f\u0440\u043e\u0438\u0437 -0.30\n\u043e\u0442\u043a\u0440\u044b_\u0445\u043e\u043b\u043e\u0434 -0.30\n\u0432\u044b\u043a\u0430\u043f -0.30\n\u043f\u0438\u0440\u043e\u0433 -0.30\n\u0442\u0435\u043a\u0441\u0442 -0.30\n\u043e\u0441\u0432\u043e\u0431 -0.30\n\u0430\u0434 -0.30\n\u0442\u043e\u043f\u043e\u0432_\u0441\u043a\u0438\u043d\u044b 0.30\nnot -0.30\n\u0441\u0442\u0443\u043b -0.30\n\u0438\u043d\u0441\u043f\u0435 -0.30\n\u0442\u0430\u043a\u0438\u0435 -0.30\n\u0434\u0430\u0442\u0430 -0.30\n\u0443\u0447\u0435\u043d\u044b -0.30\n\u043d\u0430\u0434\u0435\u0432 -0.30\n\u0442\u0432\u043e\u0435 -0.30\none -0.30\n\u0446\u0435\u043f\u0438_\u0440\u0430\u0437\u0434\u0430 0.30\n\u0441\u043c\u043e\u0433 -0.30\n\u043f\u043e\u0440 -0.30\n9 -0.30\n\u043d\u0430_\u0441\u0432\u043e\u0439 -0.29\nor -0.29\n\u0432\u0440\u0435\u043c\u0435 -0.29\n\u043a\u0440\u0430\u0441\u043d -0.29\n\u0431\u0443\u043a\u0432\u0430 -0.29\n\u0430\u0442\u0430\u043a\u0443 -0.29\n\u0432\u0430\u0436\u043d\u043e -0.29\n\u0438\u0441\u0447\u0435\u0437 -0.29\nokay -0.29\n\u043f\u043e\u043b\u043e\u043a -0.29\n\u0431\u044b\u043b\u0430 -0.29\n\u043c\u0435\u0442\u043e\u0434 -0.29\nthem -0.29\n100 -0.29\ngonna -0.29\n\u043f\u0440\u043e\u043c\u0438 -0.29\n\u0441\u0430\u043c\u043e\u0433 -0.29\n\u0442\u0430\u043a\u043e\u0433 -0.29\nwhy -0.29\n\u043f\u043e\u043b\u043e\u0441 -0.29\n\u043f\u0440\u0435\u0434\u0441 -0.29\n\u0430\u043d\u0434\u0440\u0435 -0.29\n\u0434\u043e\u0441\u0442\u0443 0.29\n\u0432\u0441\u044f -0.29\n\u0437\u0432\u043e\u043d\u043e -0.29\n\u043c\u0435\u0441\u0442\u0430 -0.29\n\u0434\u0432\u0430 -0.29\n\u043f\u043e\u0432\u044b\u0448 -0.29\n\u043f\u0430\u0440\u043e\u043b -0.29\n\u0447\u0435\u0448\u0443\u0439 -0.29\n\u0431\u0440\u0430\u0443\u0437 0.29\nwait -0.29\n\u0442\u0438\u043f\u0430 -0.29\n\u0443\u0431\u0435\u0440\u0438 -0.29\n\u043c\u043d\u0435\u043d\u0438 -0.29\n\u043f\u043e\u043b\u0443\u0447_\u043d\u043e\u0432\u044b\u0445 -0.29\n\u043e\u0445\u0432\u0430\u0442_\u043f\u043e\u043b\u0443\u0447 -0.29\n\u043d\u043e\u0432\u044b\u0445_\u043f\u043e\u0434\u043f\u0438 -0.29\n\u0431\u043e\u043b\u044c\u0448_\u043e\u0445\u0432\u0430\u0442 -0.29\n\u0441\u0442\u0435\u043d\u044b -0.29\n12 -0.29\n\u043a\u043b\u043e\u0434 -0.29\nvai_dj -0.29\ndj -0.29\nwant -0.29\n\u0442\u0435\u0431\u044f -0.29\n\u043f\u043e\u0434\u0445\u043e -0.29\n\u0440\u043e\u0432\u043d\u043e -0.29\n\u043d\u0430\u0441\u0442\u0440 0.29\n\u0443\u0434\u0430\u043b\u0438 -0.29\n\u0443\u043c\u0435\u043d\u044c -0.29\n\u0441\u043a\u0438\u0434\u044b -0.29\n\u0431\u043b\u0430\u0433\u043e 0.28\n\u043c\u0435\u043d\u044c\u0448 -0.28\n\u043d\u043e\u0443\u0442\u0431 -0.28\n\u043c\u043e\u0434\u043e\u0432 -0.28\n\u0440\u0430\u0431\u043e\u0442_\u043d\u0430 -0.28\n\u043d\u0430\u0447\u0438\u043d_\u0438\u0433\u0440\u0443 0.28\n\u0432\u044b\u0431\u0438\u0440_\u0441\u0432\u043e\u0439 0.28\n\u0440\u0435\u0436\u0438\u043c_\u043d\u0430\u0447\u0438\u043d 0.28\n\u0441\u0432\u043e\u0439_\u0440\u0435\u0436\u0438\u043c 0.28\nfor_free 0.28\n\u0432\u0441\u0435\u0439 -0.28\n\u0442\u0435\u0445\u043d\u043e -0.28\nget_black -0.28\nor_raspb -0.28\nnow_do -0.28\nblack_or -0.28\n\u043d\u0430_7 -0.28\n\u044d\u043a\u0441\u043f\u043e_\u0434\u0430\u043d\u043d\u044b -0.28\n\u043d\u0438\u0436\u043d\u0438 -0.28\nthe_last -0.28\n\u043a\u0430\u043c\u043d\u0438 -0.28\nwatch -0.28\n\u043a\u0440\u0435\u043f\u043e -0.28\n\u0434\u0430\u0435\u0442 -0.28\ntake -0.28\n\u043d\u043e_\u0431\u0435\u0437 -0.28\n\u043f\u043e\u0434\u043a\u043b_\u043d\u043e -0.28\n\u0431\u0435\u0437_\u0434\u043e\u0441\u0442\u0443 -0.28\nare -0.28\n\u0437\u0430_\u043d\u0430\u043c\u0438 -0.28\nfirst_time -0.28\ntime_in -0.28\nin_long -0.28\nfor_the -0.28\nlong -0.28\nthe_first -0.28\nlong_time -0.28\n\u0432\u044b\u043a\u0443\u043f_\u0437\u0430 -0.28\n\u0442\u0430\u0443\u043d\u0445 -0.28\n\u0434\u0430\u043b\u0435\u043a -0.28\n\u0434\u0440\u0435\u0432\u043d -0.28\n\u043f\u0440\u043e\u0445\u043e_\u043d\u0435\u0434\u0435\u043b -0.28\n\u0441\u043e\u0436\u0430\u043b -0.28\n\u0447\u0435\u0442\u044b\u0440 -0.28\n\u0446\u0435\u043b\u044b\u0435 -0.28\n\u043d\u0430\u0445\u043e\u0434 -0.28\n\u0431\u0443\u0434\u0435\u043c -0.28\n\u0441\u0438\u0445 -0.28\n\u0434\u043e_\u0441\u0438\u0445 -0.28\n\u0441\u0438\u0445_\u043f\u043e\u0440 -0.28\n\u0431\u0435\u0437_\u0431\u0435\u0437\u0433\u0440 -0.28\n\u0431\u0435\u0437\u0433\u0440_\u043f\u043e\u0445\u0443\u0439 -0.28\n\u0432\u0441\u044f\u043a\u0438 -0.28\n\u044f\u0437\u044b\u043a -0.28\nfuck -0.27\nthe_fuck -0.27\n\u043d\u0430\u0434\u043f\u0438 -0.27\n\u0432\u0438\u0434\u0435\u043b_\u0437\u0430 -0.27\n\u0442\u044b_\u0432\u0438\u0434\u0435\u043b -0.27\n\u044d\u0442\u043e\u0433\u043e_\u043f\u043e\u0434\u043f\u0438 -0.27\n\u0438\u0433\u0440\u0443_\u0434\u043e -0.27\nsiz -0.27\n\u0437\u0435\u043b\u044c\u044f -0.27\n\u043f\u0435\u0440\u0435\u0445_\u043f\u043e 0.27\n\u043d\u0438\u0434\u0435\u0440 -0.27\n\u043d\u0430_\u0445\u0443\u0439 -0.27\n\u0445\u0443\u0439 -0.27\n\u0440\u0435\u043a\u043e\u043c_\u0442\u0438\u043a\u0442\u043e -0.27\n\u0431\u0430\u043d\u043a_\u0441\u0442\u0430\u0432\u044c -0.27\n\u0431\u0430\u043d\u043a -0.27\n\u0442\u043e\u043f\u0430\u0441_\u043f\u043e\u0434\u043f\u0438 -0.27\n\u0441\u0442\u0430\u0432\u044c_\u043b\u0430\u0439\u043a -0.27\n\u043b\u0430\u0439\u043a_\u043f\u0438\u0448\u0438 -0.27\n\u043f\u0438\u0448\u0438_\u0442\u043e\u043f\u0430\u0441 -0.27\n\u0432\u044b\u0431\u043e\u0440 -0.27\nany -0.27\n\u0441\u0432\u044f\u0437\u0430 -0.27\n\u043e\u0442_\u0432\u0441\u0435\u0445 -0.27\n\u0440\u0430\u0437\u043d\u0438_\u043e\u0442 -0.27\n\u0438\u0432\u0430\u043d\u043e -0.27\n\u043f\u0435\u0440\u0441\u043e -0.27\n\u043e\u0442\u0434\u0435\u043b -0.27\n\u043e\u0434\u043d\u043e\u0440 -0.27\n\u0441\u043e\u0432\u0440\u0435 -0.27\n\u0431\u0435\u0437_\u043c\u043e\u0434\u043e\u0432 -0.27\n\u0435\u0434\u0443 0.27\n889 -0.27\n\u044d\u0444\u0444\u0435\u043a -0.27\n\u043f\u0430\u0440\u0442\u0438 -0.27\n\u0432\u043e\u0437\u0432\u0440 0.27\n\u043c\u0435\u0434\u043b\u0435 -0.27\npleas -0.27\n\u043f\u043e\u043d\u044f\u0442 -0.27\n\u043f\u0440\u044f\u043c\u043e_\u0437\u0430 -0.27\n\u043b\u0438\u0448\u044c -0.27\n\u043a\u0443\u043f\u0438\u0442_\u043e\u0434\u0435\u0436\u0434 -0.27\n\u043d\u0443\u0436\u043d\u043e_\u043a\u0443\u043f\u0438\u0442 -0.27\n\u043a\u0430 -0.27\n\u0431\u043e\u043b\u044c\u0448 0.27\n\u0432\u043e\u0437\u044c\u043c -0.27\n\u0448\u0430\u043f\u043a\u0430_\u0430\u043a\u0441\u0435\u0441 -0.27\n\u0431\u043e\u043b\u0433\u0430 -0.27\n\u043f\u043e\u043b\u043e\u0432 -0.27\n\u0440\u0430\u0431\u043e\u0442 0.27\n\u0432\u043e\u0434\u043e\u0439 -0.27\n\u0432\u0430\u0440\u0432\u0430 -0.27\n\u043d\u0430_\u0441\u0442\u043e\u043b -0.27\n\u0443\u0441\u0442\u0430\u043b -0.27\n\u043f\u043e\u043b\u0443\u0447_\u0431\u043e\u043b\u044c\u0448 -0.27\n\u0431\u043e\u043b\u044c\u0448_\u043f\u0440\u043e\u0441\u043c -0.27\nagain -0.27\n\u0442\u0430\u043a\u0430\u044f -0.27\n\u0434\u0430\u043b\u0435\u0435 -0.27\n\u043f\u043e\u043a\u0443\u043f_\u043f\u0440\u043e\u0434\u0430 0.27\n\u0441\u043e\u0431\u0438\u0440 -0.27\n\u0430\u0442\u0430\u043a\u043e -0.27\n\u0434\u0430\u0432\u043d\u043e -0.27\n\u043a\u043d\u043e\u043f\u043a -0.27\n\u0437\u0430\u0431\u0438\u0442 -0.27\n\u043d\u0430\u0434\u043e -0.27\nfrom -0.27\n\u0441\u0438\u0434\u0438\u0442 -0.27\nstoph -0.26\n\u043f\u043e\u0441\u043a\u043e -0.26\n\u0447\u0430\u0441\u0442\u044c -0.26\n\u0441\u0443\u0442\u043a\u0438_\u0431\u0435\u0437 -0.26\n\u0446\u0435\u043b\u044b\u0435_\u043f\u0440\u043e\u043c\u0438 -0.26\n\u0441\u043d\u0430_\u0443\u0436\u0435 -0.26\n\u0443\u0436\u0435_\u0446\u0435\u043b\u044b\u0435 -0.26\n\u043f\u043e\u0442\u043e\u043c_\u0447\u0442\u043e 0.26\n\u043f\u0440\u0438\u043b\u043e 0.26\n57 -0.26\n\u043f\u043e\u043f\u0443\u043b -0.26\n\u0441\u043b\u043e\u044f\u043c -0.26\n\u043a\u0441\u0442\u0430\u0442 -0.26\n\u0434\u0436\u0438 0.26\n\u0434\u0432\u043e\u0439\u043d -0.26\n\u0432\u044b\u0441\u043e\u043a -0.26\n\u0441\u0442\u0430\u043d\u0435 -0.26\n\u043a\u0440\u0430\u044f -0.26\n\u043d\u0430\u0440\u0443\u0448 -0.26\n\u043f\u0440\u0435\u0434\u044b -0.26\n\u043f\u0447\u0435\u043b\u0430_\u0431\u0438 0.26\n\u043a\u043e\u043d\u043a\u0440 -0.26\n\u0431\u0435\u0434\u0440\u0430 -0.26\n\u0433\u043b\u0430\u0432\u043d -0.26\n\u043d\u0438\u0447\u0435\u0433_\u043d\u0435 -0.26\n\u0444\u0443\u043d\u043a\u0446 -0.26\n\u043c\u043e\u0436\u0435\u043c -0.26\n\u043f\u0443\u0441\u0442\u044b -0.26\n\u0443\u043b\u044b\u0431\u0430 -0.26\n\u043f\u043e\u0440\u0430 -0.26\n\u0442\u0438\u043f -0.26\n\u0442\u0432\u043e\u0438_\u043b\u0443\u0447\u0448\u0438 -0.26\n\u043d\u043e\u044f\u0431\u0440 -0.26\n\u043b\u0443\u0447\u0448\u0438_\u043c\u043e\u043c\u0435\u043d -0.26\n\u043c\u043e\u043c\u0435\u043d_\u043d\u043e\u044f\u0431\u0440 -0.26\n\u0440\u0430\u0434\u0438 -0.26\n\u0438\u0437\u043d\u0430\u0447_\u0437\u0430\u0441\u043f\u0430 0.26\n\u0441\u043b\u043e\u0432\u0430 -0.26\n\u0441\u0434\u0435\u043b\u0430_\u043e\u0434\u043d\u043e\u0440 -0.26\n\u043e\u0434\u043d\u043e\u0440_\u0441\u0441\u044b\u043b\u043a -0.26\n\u0441\u0441\u044b\u043b\u043a_\u0434\u043b\u044f -0.26\n\u0434\u043b\u044f_\u0441\u0431\u0440\u043e\u0441 -0.26\n\u0441\u0431\u0440\u043e\u0441_\u043f\u0430\u0440\u043e\u043b -0.26\n\u0433\u0438\u0433\u0430\u043d -0.26\n\u0441\u043b\u0438\u0442\u043a 0.26\n\u0434\u0443\u043c\u0430\u043b -0.26\n\u0430\u0432\u0442\u043e\u043c -0.26\n\u0432\u0430\u043d\u0438\u043b_\u043c\u0430\u0439\u043d\u043a -0.26\n\u0434\u043e\u043a\u0430\u0437 -0.26\n\u0436\u0430\u043b\u043e\u0431 -0.26\n\u044d\u0442\u0438\u043c -0.26\n\u0441\u043a\u0438\u0434\u043a_\u0434\u043e 0.26\n\u0432\u044b\u0440\u043e\u0441 -0.26\n\u043d\u0435\u043c\u043d\u043e_\u043e\u043f\u044b\u0442\u0430 -0.26\n\u043f\u043e\u043b\u0443\u0447_\u043d\u0435\u043c\u043d\u043e -0.26\n\u0434\u0435\u043d\u044c\u0433 -0.26\n\u043f\u0440\u0438\u0434\u0435_\u0431\u0435\u0437 -0.26\n\u0442\u043e\u0433\u0434\u0430_\u043f\u0440\u0438\u0434\u0435 -0.26\n\u0441\u043f\u0440\u0430\u0448 -0.26\n\u0434\u0435\u043b\u0435 -0.26\n\u043d\u0430\u043a\u0430\u0437 -0.26\n\u0438\u0434\u0443\u0442 -0.26\n\u0431\u0443\u0434\u0442\u043e -0.26\n\u0440\u0435\u0437\u0443\u043b -0.26\n\u0438\u0441\u0441\u0443\u0448 -0.25\n\u043a\u0430\u043a\u043e\u0435 -0.25\n\u043e\u0448\u0438\u0431\u043a -0.25\n\u044d\u0442\u0438\u0445 -0.25\n\u043f\u0440\u0438\u043d\u0446 -0.25\n\u0431\u0438\u043b\u0435\u0442_\u043f\u0435\u0440\u0435\u0441 -0.25\n\u043d\u0430\u0440\u0443\u0442 -0.25\n\u0431\u0438\u0433\u0431\u043e_\u0441\u0435\u043a\u0443\u043d 0.25\n\u043a\u0430\u0436\u0434\u0443 -0.25\n\u043a\u043e\u0442\u043e\u0440_\u043e\u0441\u0442\u0430\u0432 -0.25\n\u043a\u0430\u0440\u0442\u0430_\u043a\u043e\u0442\u043e\u0440 -0.25\n\u043e\u0441\u0442\u0430\u0432_\u043d\u0430\u0448\u0435\u043c -0.25\n\u0442\u043e\u043b\u044c\u043a_\u043a\u0430\u0440\u0442\u0430 -0.25\n\u043d\u0430\u0448\u0435\u043c_\u0442\u0435\u043b\u0435\u0433 -0.25\n\u043d\u0430_\u043c\u043e\u0439 -0.25\n\u043f\u0440\u0438\u0437\u043e -0.25\nanyth -0.25\n\u0438\u0441\u0441\u043b\u0435 -0.25\n\u043d\u0430\u0441\u0442\u0440_\u0441\u0442\u0438\u043c\u0430 -0.25\n\u043d\u0430\u043a\u043e\u043d_\u0437\u0430\u0445\u043e\u0434 -0.25\n\u0436\u0434\u0435\u0442 0.25\n\u0434\u043e\u043a\u0442\u043e_\u0434\u043e\u043d\u0430\u0442 -0.25\n\u0442\u0440\u0435\u0437\u0443 -0.25\n\u0437\u0430\u0431\u0438\u0440_\u043f\u0440\u043e\u0432\u0435 -0.25\n\u0437\u0430\u0441\u043f\u0430 0.25\n\u0431\u043b\u0438\u043d -0.25\n\u0446\u0435\u043d\u0442\u0440_\u043d\u0435\u0439\u0440\u043e -0.25\n\u0434\u0430\u0442\u0430_\u0446\u0435\u043d\u0442\u0440 -0.25\n\u043f\u043e\u0439\u0434\u0443 -0.25\nfucki -0.25\n\u043c\u0430\u0439\u043d\u043a_\u0441\u043f\u0440\u0430\u0432 -0.25\n\u0432\u0441\u0435_\u0432\u0441\u0435 -0.25\n\u043e\u0431\u043d\u0430\u0440 -0.25\n\u0431\u0435\u0437_\u043e\u0442\u0432\u0435\u0442 -0.25\nif -0.25\n\u0445\u043e\u0442\u044f -0.25\n\u0433\u043b\u0430\u0437\u0430 -0.25\n\u043d\u0430_\u043b\u0435\u0441\u0442\u043d -0.25\nso_let -0.25\niyi -0.25\n\u0441\u043f\u043e\u043a\u043e_\u043d\u043e\u0447\u0438 -0.25\n\u043e\u0431\u044a\u0435\u0434 -0.25\n2_\u043a\u043e\u043c\u043f\u044c 0.25\n\u044d\u0442\u043e_\u043d\u0430 0.25\n\u0432\u0438\u043f\u0438\u0435_\u0432\u0441\u0435 0.25\nway -0.25\n40_\u043c\u0438\u043d\u0443\u0442 -0.25\n\u043d\u0430\u0434\u0435\u0432_\u043a\u0440\u043e\u0441\u0441 -0.25\n\u043f\u043e_\u0438\u043c\u0435\u043d\u0438 -0.25\n\u0438\u043c\u0435\u043d\u0438 -0.25\n\u043d\u043e\u043c\u0435\u0440_\u043d\u0435\u0434\u043e\u0441 -0.25\n\u0440\u0430\u0437\u043c\u0435_\u0437\u0430\u0433\u0440\u0443 -0.25\n\u0437\u0430\u0433\u0440\u0443_\u0444\u0430\u0439\u043b\u043e -0.25\n\u043e\u0433\u0440\u0430\u043d_\u0442\u0438\u043f -0.25\n\u0442\u0438\u043f_\u0440\u0430\u0437\u043c\u0435 -0.25\n\u0441\u043e\u043f\u043b\u0430 -0.25\n\u0443\u043f\u0440\u0430\u0432_\u0434\u0430\u043d\u043d\u044b -0.25\n\u0443\u0431\u0435\u0440\u0435 -0.25\nhoney -0.25\n\u043f\u043e\u0435\u0445\u0430 -0.25\n\u0434\u043d\u044f 0.25\n\u043e\u0442_\u043c\u0430\u0439\u043a\u0440 -0.25\n\u043e\u0442\u0432\u0435\u0442_\u043e\u0442 -0.25\n\u043e\u0431\u043d\u0430\u0440_\u0434\u043e\u0441\u0442\u0443 -0.25\n\u043d\u0435\u043d\u0443\u0436 0.25\n\u0441\u0435\u0439_\u0434\u0435\u043d\u044c -0.25\n\u0440\u0430\u0431\u043e\u0442_\u043f\u043e -0.25\n\u0441\u0435\u0439 -0.25\n\u043f\u043e_\u0441\u0435\u0439 -0.25\n\u0441\u0435\u0437\u043e\u043d -0.25\n\u0437\u0430\u0432\u0438\u0441 -0.25\n\u043f\u043e\u0434\u0430\u0440_\u0432\u043e\u043d 0.25\n\u043f\u0440\u0438\u043a\u0440 -0.25\n44 -0.25\n\u0441\u0442\u0430\u043d\u043e -0.25\nname_some -0.25\n\u0441\u0432\u043e\u0435\u043c -0.24\n\u0441\u043a\u043e\u0440\u0435 -0.24\n\u0441\u043e\u043e\u0442\u0432 -0.24\n\u0438\u0433\u0440\u044b_\u043d\u0430 -0.24\n\u0437\u0434\u0435\u0441\u044c_\u0443\u0436\u0435 -0.24\n\u0434\u0438\u0430\u0433\u043e -0.24\n\u0447\u0438\u0441\u0442\u044b -0.24\n\u0441\u0443\u0449\u0435\u0441 -0.24\n\u0432\u0432\u0435\u0440\u0445 -0.24\nre -0.24\n\u0443\u0431\u0438\u0440\u0430 -0.24\n\u0437\u0430\u0449\u0438\u0442_\u043e\u0442 -0.24\n\u0443\u0432\u0430\u0436\u0430_\u0442\u043e\u0442 0.24\n\u043f\u0435\u0448\u043a\u043e -0.24\n\u0432\u044b\u0441\u0442\u0430_\u043f\u0440\u043e\u0434\u0430 -0.24\n\u0442\u0440\u0430\u0441\u0442_\u0438\u043d\u0441\u0442\u0430 -0.24\n\u0442\u0440\u0430\u0441\u0442 -0.24\n1_\u044b\u0439 -0.24\n\u0430\u0432\u0442\u043e -0.24\n\u0440\u0430\u0437\u043d\u043e -0.24\n\u044d\u043b\u0438\u043a\u0441 -0.24\n50 -0.24\n\u0442\u0435\u0441\u0442 -0.24\n\u043f\u0440\u0430\u0432\u043e -0.24\n\u0445\u043e\u0434\u0438\u0442 -0.24\n\u043f\u0440\u0438\u0431\u043b -0.24\n\u0442\u0430\u0442\u0435\u043c_\u0431\u0435\u0437 -0.24\n\u0431\u0435\u0437_\u0441\u043c\u0435\u0440\u0442 -0.24\n\u043d\u0430\u0441\u0442\u0443 -0.24\n\u043b\u044e\u0434\u0435\u0439 -0.24\n\u043c\u043e\u0433\u0443\u0442 -0.24\n\u043f\u0435\u0440\u0435\u0435 -0.24\nyes -0.24\n\u0440\u0438\u0447_\u043f\u043e\u0434\u0430\u0440 0.24\n\u0443\u043c\u044b\u0432\u0430_\u0437\u0430\u0432\u0442\u0440 -0.24\n\u0443\u043c\u044b\u0432\u0430 -0.24\n\u043d\u0430_\u043f\u0440\u043e\u0447\u043d -0.24\n\u043e\u043d\u0430_\u0443\u0436\u0435 -0.24\n\u043b\u0435\u0441\u043d\u043e_\u043e\u0441\u043e\u0431\u043d -0.24\n\u043b\u0435\u0441\u043d\u043e -0.24\n\u043e\u0441\u043e\u0431\u043d -0.24\n\u0441\u043f\u043b\u044d\u0448_\u0443\u0440\u043e\u043d\u0430 -0.24\n\u0441\u043f\u043b\u044d\u0448 -0.24\nimagi -0.24\n\u0445\u0430\u0440\u0430\u0439 -0.24\n\u043d\u0430\u0439\u0434\u0443 -0.24\n\u0432\u044b\u043f\u0438\u043b -0.24\nek_arkad -0.24\n\u043f\u043e\u0434 -0.24\n\u0432\u0435\u0440\u043d\u043e -0.24\n\u0440\u0443\u043a\u0443 -0.24\n\u0441\u0447\u0430\u0441\u0442 -0.24\nncia -0.24\napolo -0.24\n\u043d\u0430\u0448\u043b\u0438_\u0431\u0438\u043b\u0435\u0442 -0.23\n\u043f\u0435\u0440\u0435\u0441_\u0434\u0435\u0448\u0435\u0432 -0.23\n\u043a\u043e\u043c\u043d\u0430 -0.23\nme -0.23\n\u043a\u0430\u043f\u0438\u0442 -0.23\n60 -0.23\n\u0441\u0432\u043e\u0435 -0.23\n\u0434\u043e\u043b\u0436\u043d_\u0431\u044b\u0442\u044c -0.23\n\u0442\u044f\u0436\u0435\u043b -0.23\n\u0434\u0435\u043b\u0430\u044e -0.23\n\u0437\u0430_\u0441\u043f\u0438\u043d\u043e -0.23\n\u044d\u0442\u043e\u0442_\u0441\u0430\u0439\u0442 -0.23\n\u043e\u0441\u0442\u0430\u0435 -0.23\n\u0437\u0430\u0441\u0435\u043b -0.23\n\u0441\u043b\u043e\u0436\u043d -0.23\n\u043f\u0440\u0438\u0448\u0435 -0.23\n\u043c\u0435\u0448\u0430\u0435 -0.23\n\u043e\u0442\u043c\u043e\u0442 -0.23\n\u043b\u043e\u0433\u043e\u0442 -0.23\n\u0438\u0433\u0440\u0443_\u043d\u0430 0.23\n\u0440\u0430\u0437\u043e\u0433 -0.23\n\u0440\u0430\u0441\u0442\u0433 0.23\n\u043d\u0430_\u0440\u0430\u0441\u0442\u0433 0.23\n2_\u043e\u0439 0.23\n\u0441\u0435\u0431\u044f -0.23\n\u043a\u043e\u0441\u0442\u0435 -0.23\n\u0444\u043e\u0442\u043e\u0433 -0.23\n\u0434\u043e\u043f\u0443\u0441 -0.23\n\u0431\u0438\u043b\u0435\u0442 -0.23\n\u043f\u0438\u0448\u0435\u0442 -0.23\n\u0443\u0440\u043e\u043d -0.23\n\u0432\u043f\u0435\u0440\u0435 -0.23\n\u043a\u043e\u0441\u044f\u043a -0.23\n\u0441\u0432\u0435\u0442 -0.23\n\u0447\u0430\u0441\u0430 -0.23\n\u043a\u0430\u043a\u0438\u0445 -0.23\n\u043d\u0430\u0431\u0435\u0440 -0.23\n\u0440\u0430\u0437\u0440\u0435 -0.23\n\u0440\u0435\u0448\u0430\u0435 -0.23\n\u0437\u043d\u0430\u044e -0.23\n\u043f\u043e\u0440\u044f\u0434 -0.23\n\u0441\u0430\u0445\u0430\u0440 -0.23\n\u0443\u043f\u0438\u0440\u0430 -0.23\n\u043f\u043e\u0448\u0435\u043b -0.23\n\u043e\u0433\u043d\u044f -0.23\nget_it -0.23\n\u0441\u043d\u0438\u043c\u0430 -0.23\n\u0448\u0435\u0441\u0442\u044c -0.23\n\u0441\u0442\u043e_\u0434\u0432\u0430\u0434\u0446 -0.23\n\u0434\u0432\u0430\u0434\u0446_\u0448\u0435\u0441\u0442\u044c -0.23\n\u0448\u0435\u0441\u0442\u044c_\u043b\u0435\u0442 -0.23\n\u0432\u0435\u0440\u043d\u0435 -0.23\n\u0438\u0442\u0430\u043a -0.23\n\u0433\u043e\u0441\u0442\u0438 -0.23\ngo -0.23\n\u0433\u0440\u0430\u0444\u0438_\u043f\u0440\u043e\u0446\u0435 -0.23\n\u0433\u043e\u0434\u0430 -0.23\n\u044d\u0442\u0430\u0436\u0435 -0.23\n\u0441\u0432\u043e\u0439_\u043a\u043e\u043c\u043f\u044c -0.23\n\u0437\u0430\u0447\u0430\u0441 -0.23\n\u043f\u0440\u043e\u0447\u043d_\u0437\u0430\u0447\u0430\u0441 -0.23\n\u0434\u0432\u0435\u0441\u0442 0.23\n\u043f\u043e\u0434\u0430\u0440_\u0434\u043b\u044f -0.23\n\u0443\u0440\u043e\u043d\u0430_\u0438\u043d\u0444\u0435\u0440 -0.23\n\u0438\u043d\u0444\u0435\u0440 -0.23\n\u0431\u0435\u0437_\u0441\u043f\u043b\u044d\u0448 -0.23\n\u0437\u0430\u043f\u0443\u0441 -0.23\n\u043d\u0430\u0448\u0435\u043b -0.22\n\u0431\u0443\u0434\u0435\u0448 -0.22\n\u0441\u0432\u043e\u0438\u0445 0.22\n\u044d\u0439 -0.22\n\u0438\u0434\u0435\u0438 -0.22\n\u0443\u0432\u0438\u0434\u0435 -0.22\n\u0441\u0430\u043c\u043e\u043c -0.22\n\u043b\u044e\u0434\u044c\u043c -0.22\n\u043f\u0443\u043d\u043a\u0442 -0.22\n\u0442\u0443\u0442_\u0440\u0430\u0437\u0434\u0430 -0.22\n\u0431\u0430\u0437\u0443 -0.22\n\u0442\u0435\u0440\u043f\u0438 -0.22\n\u043f\u0438\u0440\u043e\u0433_\u043a\u0430\u0440\u0442\u043e -0.22\n\u0440\u0430\u0439\u0434\u0435_\u043f\u043e -0.22\n\u0440\u0430\u0439\u0434\u0435 -0.22\n\u043e\u043f\u044b\u0442 -0.22\n\u0442\u0435\u043b\u0430 -0.22\n\u043e\u043d\u043e -0.22\n\u0442\u0438\u0445\u043e -0.22\n\u043d\u0430_\u0432\u044b\u0436\u0438\u0432 -0.22\n\u043d\u0430\u0436\u0438\u043c_\u043f\u043e\u0434\u0435\u043b -0.22\n\u043f\u043e\u0434\u0435\u043b_\u0442\u0435\u043b\u0435\u0433 -0.22\n\u043a\u043e\u0433\u0434\u0430_\u043d\u0430\u0436\u0438\u043c -0.22\n\u0447\u0438\u043f\u0430 -0.22\n\u0442\u043e_\u0435\u0441\u0442\u044c -0.22\n\u044e\u0432\u0435\u043b\u0438 -0.22\n\u0441\u043e\u043c\u043d\u0435 -0.22\ntimel -0.22\nin_my -0.22\nrent -0.22\nhe -0.22\nrent_free -0.22\nfree_in -0.22\nwow -0.22\nlivin_rent -0.22\ntimel_again -0.22\nwow_he -0.22\nhe_livin -0.22\nlivin -0.22\nmy_timel -0.22\n\u043c\u0438\u043d\u0438\u043c -0.22\n\u043a\u0430\u0440\u0442\u0443_\u043b\u0435\u0441\u043d\u043e -0.22\n\u043f\u043e\u043a\u0443\u043f_\u043a\u0430\u0440\u0442\u0443 -0.22\n\u043d\u0430_\u0440\u0430\u0437\u0440\u0430 -0.22\n\u0444\u0430\u043a\u0442\u043e -0.22\n\u0432\u0437\u044f\u0442\u044c -0.22\n\u043e\u0433\u0440\u0430\u0431 -0.22\n\u0441\u043e\u0441\u0435\u0434 -0.22\nstep -0.22\n\u043f\u0435\u0440\u0435\u0437_\u043a\u043e\u043c\u043f\u044c -0.22\n\u043e\u0442_\u0434\u0435\u0437\u043e\u0434 -0.22\n\u0441\u0442\u0440\u0430\u0448 -0.22\n\u0437\u0430\u0440\u0430\u043d -0.22\nmuch -0.22\n\u043d\u0430\u0434 -0.22\n\u0446\u0435\u043f\u043b\u044f -0.22\n\u0446\u0435\u043f\u043b\u044f_\u0437\u0430 -0.22\n\u0437\u0430_\u043a\u043e\u0441\u044f\u043a -0.22\n\u0432\u0435\u0449\u0438 -0.22\n\u0436\u0435\u043b\u0435\u0437_\u0441\u0430\u043f\u043e\u0433 -0.22\n\u0441\u0442\u043e\u043b\u044c -0.22\nwhat_what -0.22\n\u0437\u0430\u0431\u0440\u0430 -0.22\n\u0437\u0430_15 -0.22\n\u043f\u0435\u0440\u0435\u043f_\u0437\u0430 -0.22\n\u0434\u0435\u043b\u0430\u0439 -0.22\n\u043f\u0440\u0438\u0433\u043e -0.22\n\u0447\u0435\u0441\u0442\u043d_\u0442\u0440\u0443\u0434\u043e -0.22\n\u043e\u043d\u0430_\u0437\u0430\u0440\u0430\u0431 -0.22\n\u043a\u043e\u0442\u043e\u0440_\u043e\u043d\u0430 -0.22\n\u0437\u0430\u0440\u0430\u0431_\u0447\u0435\u0441\u0442\u043d -0.22\n\u043a\u043e\u0433\u043e -0.22\n\u043e\u0442\u043c\u043e\u0442_\u0441\u0442\u0440\u0438\u043c -0.22\n\u043d\u0430\u0437\u0430\u0434_\u0434\u043e\u043d\u0430\u0442 -0.22\n\u0441\u0442\u0440\u0438\u043c_\u043d\u0430\u0437\u0430\u0434 -0.22\n\u0433\u043e\u0440\u043d\u0438 -0.22\n26 -0.22\n\u043f\u043e\u043a\u0430_\u043f\u043e\u0434\u043f\u0438 -0.22\n\u043f\u043e\u0433\u043e\u0434 0.22\n\u043f\u0443\u043d\u043a\u0442_\u044d\u0442\u043e -0.22\n\u043c\u0435\u0442\u043e\u0434_2008 -0.22\n2008 -0.22\n\u043d\u0435\u0439\u0440\u043e_\u043c\u0435\u0442\u043e\u0434 -0.22\n\u043e\u0442\u043a\u0443\u0434_\u043d\u0435\u0439\u0440\u043e -0.22\n\u0444\u043e\u0442\u043e -0.22\n\u043a\u0430\u0440\u0442\u0438_\u0434\u0438\u0432\u0430\u043d -0.22\none_morph -0.22\nmorph -0.22\n\u0440\u043e\u0431\u043e\u0442 -0.22\n\u0441\u0435\u0433\u043e\u0434_\u0431\u0435\u0437 -0.22\nwhat_the -0.22\n\u043d\u0430\u043b\u043e\u0433 -0.22\nabout -0.22\n\u043e\u043f\u044f\u0442\u044c -0.21\n", "\u043f\u0440\u0435\u0436\u0434_\u0447\u0435\u043c -0.21\n\u043f\u0440\u0435\u0436\u0434 -0.21\n\u0434\u043e\u0440\u043e\u0433_\u0431\u043e\u043b\u044c\u0448 0.21\n\u043f\u0438 -0.21\n\u0438\u043d\u0434\u0430\u043b -0.21\n\u0440\u0430\u0446\u0438\u0438 -0.21\n\u0434\u043e\u0431\u044b\u0432 -0.21\nthan -0.21\n\u0445\u0443\u0434\u0448\u0438 -0.21\n\u0444\u0438\u0437\u0438\u0447_\u0430\u043a\u0442\u0438\u0432 -0.21\n\u043f\u0430\u043a -0.21\n\u0440\u0435\u0441\u0443\u0440_\u043f\u0430\u043a -0.21\n\u0441\u0432\u043e\u0439_\u043f\u0435\u0440\u0432\u044b -0.21\n\u043f\u0435\u0440\u0432\u044b_\u043c\u0430\u044f\u043a -0.21\n\u0442\u043e\u0440\u0433\u043e -0.21\n\u0432\u0430\u0448\u0435\u0433 -0.21\n\u0437\u0432\u0435\u0437\u0434_\u0442\u0435\u043b\u0435\u0433 0.21\nvai_vai -0.21\ntwo -0.21\n\u043a\u043d\u0438\u0433\u0438 -0.21\n\u043c\u043e\u0436\u043d\u043e_\u043a\u0443\u043f\u0438\u0442 0.21\n\u0438\u0434\u0435\u0438_\u043c\u0435\u0441\u044f\u0446 -0.21\n\u043c\u0435\u0441\u044f\u0446_\u0440\u0430\u0431\u043e\u0442 -0.21\n\u0441\u043f\u0440\u043e\u0441 -0.21\n\u0441\u043f\u0443\u0441\u0442 -0.21\n\u043f\u043e\u0434\u0432\u0430 -0.21\n\u0434\u043d\u044f_\u0431\u0435\u0441\u043f\u043b 0.21\n\u0447\u0435\u0441\u0442\u044c -0.21\none_more -0.21\n\u0434\u043e_\u0434\u0435\u0432\u044f\u043d 0.21\n\u0434\u0435\u0432\u044f\u043d 0.21\n\u0434\u0435\u0432\u044f\u043d_\u043f\u0440\u043e\u0446\u0435 0.21\n\u043d\u0430\u0441\u0432\u0430 -0.21\n\u0437\u0430_\u0447\u0430\u0441 -0.21\n\u043a\u043e\u0440\u043e\u043b_\u0432\u0430\u0440\u0432\u0430 -0.21\n\u043d\u0435\u043f\u043b\u043e -0.21\n\u0447\u0443\u0442\u044c -0.21\n\u0441\u043e\u0436\u0430\u043b_\u043f\u043e\u0434\u043f\u0438 -0.21\n\u0441\u043c\u043e\u0433_\u0441\u043e\u0436\u0430\u043b -0.21\n\u0431\u043e\u043b\u044c -0.21\n\u0434\u0435\u043d 0.21\n\u0441\u0442\u0430\u0440\u0442 -0.21\n\u0438\u0437\u0443\u043c\u0440 -0.21\n\u0434\u043b\u044f_\u043d\u0430\u0447\u0430\u043b -0.21\n\u043d\u0435\u043c -0.21\n\u043f\u0440\u0435\u0434\u043b -0.21\nand_fucki -0.21\n74 -0.21\n74_\u043d\u0435\u0439\u0440\u043e -0.21\n\u0432\u0430\u0441_\u043e\u0431\u0432\u0435\u0434 -0.21\n\u043e\u0431\u0432\u0435\u0434_74 -0.21\n\u043e\u0431\u0432\u0435\u0434 -0.21\n\u043f\u043e\u0434\u0433\u043e_\u043a\u0432\u0430\u0440\u0442 -0.21\n\u0433\u043e\u0440\u043d\u0438_\u043f\u043e\u0434\u0433\u043e -0.21\n\u0447\u0430\u0441\u0430_\u0433\u043e\u0440\u043d\u0438 -0.21\n\u0434\u0432\u0430_\u0447\u0430\u0441\u0430 -0.21\n\u0437\u0430_\u0434\u0432\u0430 -0.21\n\u043f\u043e\u0447\u0442\u0438_\u0434\u043e -0.21\n\u043f\u0440\u043e\u0432\u0430 -0.21\n\u0430\u043a\u0438\u043c\u0430_\u0437\u0430 -0.21\n\u0430\u043a\u0438\u043c\u0430 -0.21\n\u0437\u0430_\u0447\u0438\u0441\u0442\u044b -0.21\n\u0447\u0438\u0441\u0442\u044b_\u0442\u0440\u043e\u0442\u0443 -0.21\n\u0431\u043b\u0430\u0433\u043e_\u0430\u043a\u0438\u043c\u0430 -0.21\n\u0442\u0440\u043e\u0442\u0443 -0.21\n\u0447\u0430\u0441\u0442\u0438 -0.21\n36 -0.21\n\u0434\u0430\u043d\u043d\u043e -0.21\n\u043f\u043e\u043c\u043e\u0449_\u0434\u0430\u043d\u043d\u043e -0.21\n\u0434\u0430\u043d\u043d\u043e_\u0444\u0443\u043d\u043a\u0446 -0.21\n\u043a\u043e\u043c\u0438\u043a -0.21\n\u043d\u0430\u043a\u0430\u0437_\u043a\u043e\u043c\u0438\u043a -0.21\n\u043a\u043e\u043c\u0438\u043a_\u0431\u043b\u043e\u0433\u0435 -0.21\n\u0442\u0435 -0.21\n\u0443\u0436\u0430\u0441\u043d -0.21\n\u0445\u043e\u0442\u0438\u0442 -0.21\n\u043f\u0440\u0430\u0432\u0430 -0.21\n\u043f\u0430\u043a_\u0432\u044b\u0438\u0433\u0440 -0.21\n\u043f\u043e\u043f\u0443\u043b_\u0440\u0435\u0441\u0443\u0440 -0.21\n\u0443\u0436 -0.21\n\u0437\u043d\u0430\u044e\u0442 -0.21\n\u0434\u0435\u0432\u0443\u0448_\u043f\u043e -0.21\n\u0442\u043e\u043f_\u0445\u0443\u0434\u0448\u0438 -0.21\n\u043c\u043d\u0435\u043d\u0438_\u0441\u0430\u043c\u0438\u0445 -0.21\n\u0441\u0430\u043c\u0438\u0445_\u0434\u0435\u0432\u0443\u0448 -0.21\n\u0445\u0443\u0434\u0448\u0438_\u043f\u043e\u0434\u0430\u0440 -0.21\n\u043f\u043e_\u043c\u043d\u0435\u043d\u0438 -0.21\n\u0441\u0430\u043c\u0438\u0445 -0.21\n\u0434\u043b\u044f_\u0434\u0435\u0432\u0443\u0448 -0.21\n\u0441\u0438\u0434 -0.21\n\u043d\u0430\u0434\u0435\u043d -0.21\n\u0440\u0430\u0437\u0434\u0435 -0.21\n\u043c\u0435\u0436\u0434\u0443 -0.21\n\u043f\u043e\u043b\u0435\u0442_\u043f\u043e -0.21\n\u0441\u0438\u0442\u0438 -0.21\n\u043f\u043e_\u0441\u0438\u0442\u0438 -0.21\n\u043c\u043e\u0434\u043e\u0432_\u0431\u0435\u0437 -0.21\n\u0431\u0435\u0437_\u043f\u043e\u043b\u0435\u0442 -0.21\n\u043a\u043b\u0430\u0434\u0435 -0.21\n\u0441\u0438\u043b\u044c\u043d -0.21\n\u0441\u0442\u0435\u043d\u0435 -0.21\nstuck -0.21\n\u0438\u0434\u0438_\u043d\u0430 -0.21\n\u043e\u0442_\u0441\u043b\u043e\u0432\u0430 -0.21\n\u044d\u043c -0.21\n\u043d\u0430\u0436\u043c\u0438 -0.20\n\u0432\u0437\u044f\u043b -0.20\n\u043f\u0435\u0447\u044c -0.20\n\u0440\u0443\u043a\u0435 -0.20\n\u043d\u0430\u0441 -0.20\n\u0437\u0430\u0434\u0438\u0440 -0.20\n\u0430\u0443\u043a\u0446\u0438 -0.20\n\u0445\u043e\u043b\u043e\u0434_\u0437\u0430 -0.20\n\u0440\u0430\u0437\u043b\u0435 -0.20\n\u043c\u0430\u043c\u044b -0.20\n\u043d\u0430_100 -0.20\n\u043e\u0444\u0438\u0446\u0438_\u043e\u0431\u043d\u043e\u0432 -0.20\nyap -0.20\n\u043f\u043b\u044e\u0441 -0.20\n\u0434\u043e\u0433\u043e\u0432 -0.20\n\u043e\u043f\u0430\u0441\u043d -0.20\n\u043d\u0430\u043b\u043e\u0433_\u043d\u0430 -0.20\n\u0441\u043f\u0430\u0441\u0438_\u0437\u0430 -0.20\n\u0438\u043d\u0430\u0447\u0435 -0.20\n\u0441\u0430\u043f\u043e\u0433_\u0443\u0436\u0435 -0.20\n\u0443\u0436\u0435_\u043c\u0435\u0441\u044f\u0446 -0.20\n\u0446\u0432\u0435\u0442\u0430 -0.20\n\u0432\u0441\u0442\u0430\u0432 -0.20\n\u043a\u043b\u0430\u043d\u0430 -0.20\n\u043d\u0443\u0436\u043d\u0430_\u0434\u0435\u0448\u0435\u0432 -0.20\n\u0433\u0434\u0435_\u043d\u0443\u0436\u043d\u0430 -0.20\n\u0434\u0435\u0448\u0435\u0432_\u0437\u0430\u0449\u0438\u0442 -0.20\n\u043f\u043e\u0439\u043c\u0430 -0.20\n\u043d\u0430_\u043a\u0440\u043e\u0432\u0430 -0.20\n\u0447\u0430\u0441_\u0432\u044b\u0443\u0447\u0438 -0.20\n\u0432\u044b\u0443\u0447\u0438_\u044f\u0437\u044b\u043a -0.20\n\u0434\u0443\u043c\u0430\u044e -0.20\n\u0433\u0430\u0440\u0430\u043d_\u043e\u043a\u0430\u0437\u044b -0.20\n\u043f\u0440\u043e\u0442\u0438_\u0433\u0430\u0440\u0430\u043d -0.20\n\u043e\u043a\u0430\u0437\u044b_\u043b\u043e\u0432\u0443\u0448 -0.20\n\u0438\u0442\u043e\u0433\u0435_\u043f\u0440\u043e\u0442\u0438 -0.20\nphone -0.20\n\u043c\u043e\u0435\u0433\u043e -0.20\n\u0441\u0432\u043e\u0435\u0439 -0.20\n\u0434\u043e_\u0441\u0430\u043c\u043e\u0433 -0.20\n\u0434\u043e\u0444\u0430\u043c -0.20\n\u043e\u0431\u043e\u0438\u0445 -0.20\n\u0434\u0435\u0436\u0443\u0440 -0.20\n\u0441\u0442\u0438\u0440\u0430 -0.20\n\u0441\u043b\u0430\u0431\u043e -0.20\n\u0432\u0430\u0436\u043d\u044b_\u0444\u0430\u0439\u043b\u044b -0.20\n\u0444\u0430\u0439\u043b\u044b_\u0432\u0438\u043d\u0434\u043e -0.20\n\u043a\u0440\u0438\u0442\u0438 -0.20\n\u043a\u0440\u0438\u0442\u0438_\u0432\u0430\u0436\u043d\u044b -0.20\n\u0432\u0430\u0436\u043d\u044b -0.20\n\u0437\u0430\u0449\u0438\u0449_\u043a\u0440\u0438\u0442\u0438 -0.20\n\u0432\u0435\u0440\u0441\u0438_\u043c\u0430\u0439\u043d\u043a -0.20\n\u0430\u043f_\u0434\u0435\u043b\u0430\u0439 -0.20\n\u0444\u043b\u043e\u0443\u0442 -0.20\n\u0444\u043b\u043e\u0443\u0442_\u0430\u043f -0.20\n\u0430\u043f_\u0430\u043f -0.20\n\u0430\u043f -0.20\n\u043d\u0430_\u0444\u043b\u043e\u0443\u0442 -0.20\n\u0434\u0435\u043b\u0430\u0439_\u0430\u043f -0.20\n\u0441\u0442\u043e\u0438\u043c -0.20\n\u0441\u043b\u0438\u0448\u043a_\u0440\u0430\u0441\u043f\u0440 -0.20\n\u0440\u0430\u0441\u043f\u0440_\u0441\u043e\u0432\u0440\u0435 -0.20\n\u0441\u043e\u0432\u0440\u0435_\u043c\u0430\u0439\u043d\u043a -0.20\n\u0446\u0435\u043b\u0443\u044e -0.20\n\u043f\u0440\u043e\u0441\u0438 -0.20\n\u043e\u0431 -0.20\n\u0433\u0440\u0443\u0434\u0438 -0.20\n\u0444\u0430\u0439\u0432\u0435 -0.20\n\u043c\u043c\u043c -0.20\n42 -0.20\nrk -0.20\n\u043b\u043e\u043c\u0430\u0435 -0.20\n\u043d\u0430\u043f\u0438\u0442 -0.20\n\u0440\u0430\u0437\u043e\u0431 -0.20\n\u0432\u043b\u0430\u0434\u0438 -0.20\n\u0442\u0430\u043a\u0438 -0.20\n\u0431\u043e\u043b\u044c\u0448_\u043d\u0435 -0.20\n\u0441\u0430\u043c\u043e\u0435_\u0438\u043d\u0442\u0435\u0440 -0.20\n\u043e\u0442\u0437\u044b\u0432 -0.20\n\u043d\u0430\u0440\u0443\u0442_\u043d\u0430\u0440\u0443\u0442 -0.20\nlast_one -0.20\n\u043f\u0440\u0438_\u044d\u0442\u043e\u043c -0.20\n\u043f\u043e\u0437\u0434\u0440 -0.20\n\u0448\u0442\u0440\u0430\u0444 -0.20\n\u044d\u0442\u043e_\u0441\u0434\u0435\u043b\u0430 -0.20\n\u0434\u043e\u0431\u044b\u0447 -0.20\nsay_somet -0.20\n\u0431\u0435\u0437_\u0437\u0435\u043c\u043b\u0438 -0.20\n\u0442\u0430\u0443\u043d\u0445_\u0431\u0435\u0437 -0.20\n\u043a\u0443\u043f\u0438\u0442_\u0442\u0430\u0443\u043d\u0445 -0.20\n\u043f\u0440\u043e\u0431\u043b_\u043c\u043e\u0436\u043d\u043e -0.20\n\u0440\u0430\u0437\u0434\u0443 -0.20\n\u0446\u0435\u043d\u0443 -0.20\n\u043d\u0443\u0436\u043d\u043e_\u043d\u0430\u0448\u0435\u0433 -0.20\n\u044e\u0440\u0438\u0441\u0442 -0.20\n\u044e\u0440\u0438\u0441\u0442_\u0443\u0437\u043d\u0430\u0432 -0.20\n\u043d\u0430\u0448\u0435\u0433_\u044e\u0440\u0438\u0441\u0442 -0.20\n\u0443\u0437\u043d\u0430\u0432 -0.20\n7_\u0441\u043f\u0430\u0441\u0438 -0.20\n\u0438\u0433\u0440\u043e\u043a_\u0437\u043d\u0430\u044e\u0442 -0.20\n\u043e\u0433\u043d\u0435\u043c -0.20\n\u0433\u043e\u0440\u0441\u0442 -0.20\n\u0437\u0430\u043f\u0438\u0441 -0.20\n\u043f\u0435\u0447\u0438 -0.20\n\u044d\u043b\u0438\u0442\u0440 -0.20\n1_\u0438\u0437\u0443\u043c\u0440 0.20\n\u043f\u0440\u0438\u0437\u043e_\u0431\u0440\u043e -0.20\n\u0431\u0435\u0437_\u043f\u0440\u0438\u0437\u043e -0.20\n\u043d\u0430_\u044d\u043a\u0440\u0430\u043d 0.19\n\u043f\u0440\u043e\u0448\u0443 -0.19\n\u0442\u0432\u043e\u0435\u0439 -0.19\n\u044d\u043a\u0441\u0430\u0439_\u0432\u044b\u043f\u0443\u0441 -0.19\n\u044d\u043a\u0441\u0430\u0439 -0.19\n\u0432\u044b\u043f\u0443\u0441_6 -0.19\n6_\u043f\u043e\u0445\u0443\u0439 -0.19\n\u0432\u044b\u043f\u0443\u0441_\u043d\u043e\u0432\u043e\u0433 -0.19\n\u043d\u043e\u0432\u043e\u0433_\u0432\u044b\u043f\u0443\u0441 -0.19\n\u0447\u0435\u0440\u0435\u0437_\u043d\u0435\u0434\u0435\u043b -0.19\npract -0.19\nhoney_done -0.19\ndone -0.19\nwith_pract -0.19\ndone_with -0.19\n\u043b\u043e\u043c\u0430\u044e -0.19\n\u043b\u043e\u043c\u0430\u044e_\u0438\u0433\u0440\u0443 -0.19\n\u0442\u0430\u043a\u0438\u0445 -0.19\n\u0438\u0433\u0440\u043e\u043a 0.19\n\u0437\u0430\u043c\u0435\u0442 -0.19\n\u0441\u043f\u0435\u0446\u0438 -0.19\n\u043f\u0430\u0440\u044f\u0449 -0.19\n\u0445\u0432\u0430\u0442\u0430_\u0437\u0430 -0.19\n\u043e\u0442\u043c\u0435\u0447 -0.19\nhim -0.19\n\u0433\u043e\u043b\u043e\u0434 -0.19\n\u043f\u0440\u043e\u0434\u0430_\u0430\u0443\u043a\u0446\u0438 -0.19\nits -0.19\n\u0446\u0435\u043b\u0435\u0439 -0.19\n\u043f\u044b\u0442\u0430\u043b -0.19\n\u043c\u0430\u0442 -0.19\n\u0440\u0435\u0430\u043b\u044c -0.19\n\u043f\u0440\u043e\u0434\u0430_\u0442\u0430\u0443\u043d -0.19\n\u0448\u0443\u0442\u043a\u0438 -0.19\n\u0447\u0435\u043c\u043f\u0438 -0.19\nthey -0.19\n\u043a\u0438\u043b -0.19\n\u0434\u0430\u044e -0.19\n\u043e\u0442\u043a\u043b\u044e -0.19\n5_\u0441\u0440\u0435\u0434\u043d -0.19\n\u0431\u043e\u043b\u044c\u0448_\u043f\u043e\u0434\u0430\u0440 -0.19\n\u0442\u0435\u0431\u044f_\u0431\u043e\u043b\u044c\u0448 -0.19\n\u0441\u0440\u0435\u0434\u043d_\u0442\u0435\u0431\u044f -0.19\n\u0430\u043a\u0441\u0435\u0441_\u0432\u0438\u0434\u0435 -0.19\n\u043f\u043b\u0430\u0432\u043d -0.19\n\u0441\u0443\u043f\u0435\u0440 -0.19\n\u0437\u0430\u043d\u0438\u043c -0.19\n\u043d\u0430_2 0.19\n\u0440\u044b\u0431\u0430 -0.19\n\u0437\u0430_\u0433\u043e\u0434 -0.19\n\u043a\u043e\u043f\u0438\u0442 -0.19\n\u043a\u043d\u0438\u0436\u043d_\u043f\u043e\u043b\u043e\u043a -0.19\n\u043a\u043d\u0438\u0436\u043d -0.19\n\u0441\u043a\u043e\u0440\u043e -0.19\n\u0441\u0442\u0440\u0435\u043b -0.19\n\u0436\u0438\u0442\u0435\u043b -0.19\n\u043f\u043e\u043d\u0438\u0436 -0.19\n\u0430\u044f -0.19\n\u043d\u0443\u0436\u043d\u043e 0.19\n\u043a\u043e\u0441\u0442\u044e -0.19\n\u0438\u0434\u0442\u0438 -0.19\n\u0433\u0440\u0438\u0448\u0438_\u0434\u043e\u0441\u0442\u0430 -0.19\n\u0441\u043a\u0430\u0436\u0438 -0.19\n\u0441\u0430\u043c\u043e\u043c_\u0434\u0435\u043b\u0435 -0.19\n\u043d\u0430_\u0441\u0430\u043c\u043e\u043c -0.19\n\u0434\u0435\u043b\u0430\u0435 -0.19\n\u0442\u0430\u043a\u043e\u0435_\u043c\u0435\u0441\u0442\u043e -0.19\n\u0440\u043e\u0434\u043d\u043e -0.19\ngenui -0.19\nnike -0.19\n\u043f\u0440\u043e\u043f\u0430 -0.19\n\u0437\u043e\u043d\u0435 -0.19\n\u043c\u0438\u0441\u0442\u0435 -0.19\n\u043d\u0430_\u043d\u0435\u0433\u043e -0.19\n\u0431\u044b\u043b\u0438 -0.19\n\u043b\u0430\u043c\u0438\u043d -0.19\n\u0448\u0442\u043e\u0440\u044b -0.19\n\u0448\u043a\u043e\u043b\u0435 -0.19\ninfin -0.19\n\u0435\u0435_\u043d\u0430\u043f\u0430\u0440 -0.19\n\u043e\u0441\u0442\u0430\u044e -0.19\n\u0437\u0435\u0440\u043a\u0430 -0.19\n\u0441\u0442\u0435\u043d\u0430 -0.19\n\u043f\u043e\u0441\u0443\u0442 -0.19\n\u043e\u0442\u043f\u0440\u0430_\u043c\u0430\u0433\u0430\u0437 -0.19\n\u0436\u0435\u043d\u0430 -0.19\n\u0436\u0435\u043d\u0430_\u043e\u0442\u043f\u0440\u0430 -0.19\nrid_of -0.19\nrid -0.19\n\u0447\u0430\u0442 0.19\n\u0438\u0437\u043d\u0430\u0447_\u043f\u044b\u0442\u0430\u043b -0.19\n\u0441\u043b\u044b\u0448\u0430 -0.19\n\u043a\u043e\u0441\u043c\u0435 -0.19\n\u0431\u0430\u043b\u0430\u043c -0.19\n\u0448\u043b\u0430\u043d\u0433 -0.19\n27 -0.19\n90 -0.19\n\u043d\u0430_\u043f\u043b\u0435\u0439 0.19\n\u043a\u0438\u0434\u043e\u043c 0.19\n\u043f\u0440\u0438\u0437\u044b_\u043c\u044d\u0434 0.19\n\u0440\u043e\u043a_\u0432\u044b\u0438\u0433\u0440 0.19\n\u043c\u044d\u0434_\u043a\u0438\u0434\u043e\u043c 0.19\n\u043c\u044d\u0434 0.19\n\u043f\u043b\u0435\u0439_\u0440\u043e\u043a 0.19\n\u0440\u043e\u043a 0.19\n\u0431\u043e\u043b\u044c\u0448_\u0438\u0433\u0440\u043e\u043a -0.19\n\u0434\u0435\u043b\u0430 -0.19\n\u043f\u0440\u044f\u043c_\u0449\u0430\u0441 -0.19\n\u0437\u0430\u0440\u0430\u0431_\u0437\u0430\u0440\u0430\u0431 -0.19\n\u0433\u0440\u043e\u043c\u043e -0.19\n\u0432\u0441\u0435_\u044d\u0442\u043e 0.19\n\u0446\u0430\u0440\u0430\u043f -0.19\n\u043d\u0430_\u043d\u0430\u043b\u043e\u0433 -0.19\n\u043e\u0442\u043a\u0440\u044b -0.19\n\u0442\u0435\u0431\u044f_\u0437\u0430\u0434\u0438\u0440 -0.19\n\u0437\u0430\u0434\u0438\u0440_\u043a\u0430\u0436\u0434\u044b -0.19\n\u0434\u0435\u043d\u044c_\u0448\u0443\u0442\u043a\u0438 -0.19\n\u0448\u043a\u043e\u043b\u0435_\u0442\u0435\u0431\u044f -0.19\n\u0431\u0440\u0430\u0442\u044c -0.19\nyour_langu -0.19\nlangu -0.19\n\u043a\u043e\u043c\u043c\u0435 0.19\n\u043f\u0440\u043e\u0438\u0441 -0.19\nsix -0.19\n\u0443\u0436\u0435_\u0437\u0430 -0.18\n\u043f\u0440\u043e\u0434\u0430_\u0438\u0445 -0.18\n\u0438\u0445_\u043e\u0431\u0440\u0430\u0442 -0.18\n\u0437\u0430_16 -0.18\n16_\u0438\u0437\u0443\u043c\u0440 -0.18\n\u043e\u0431\u0440\u0430\u0442_\u0443\u0436\u0435 -0.18\n\u0442\u0435\u043b\u0435\u043f -0.18\n\u0437\u0430\u043a\u0440\u044b -0.18\n\u0430\u043b\u0435_\u0430\u043b\u0435 -0.18\n\u0442\u0438 -0.18\nup -0.18\n\u043f\u043e\u0440\u0448\u0435 -0.18\ngood -0.18\n\u0440\u0435\u0448\u0435\u043d -0.18\n\u043c\u0443\u0436\u0438\u043a -0.18\n\u0432\u043e\u0442_\u0442\u0430\u043a -0.18\n\u0440\u044f\u0434\u043e\u043c -0.18\n\u043c\u0430\u0439\u043d -0.18\n\u0433\u043e_\u043c\u0430\u0439\u043d -0.18\n\u0441\u043e_\u0441\u0431\u043e\u0440\u043a -0.18\n\u043c\u0430\u0439\u043d_\u0441\u043e -0.18\n\u043f\u0443\u0441\u0442\u044c -0.18\n\u0441\u0435\u0440\u0435\u0434 -0.18\n\u043d\u0430_\u0441\u0435\u0440\u0435\u0434 -0.18\n\u0444\u0430\u043a\u0435\u043b -0.18\n\u043e\u0434\u043d\u043e\u043a -0.18\n\u043c\u043e\u0435 -0.18\nei -0.18\nei_moleq -0.18\n\u0437\u0430\u0440\u0430\u0431_\u0445\u043e -0.18\n\u043e\u043e_\u0437\u0430\u0440\u0430\u0431 -0.18\n\u043f\u0440\u043e\u0441\u0442_\u043e\u043e -0.18\n\u0436\u0430\u043b\u043a\u0438_\u0434\u0432\u0430 -0.18\n\u043f\u043e\u043b\u043e\u0432_\u043f\u0440\u043e\u0446\u0435 -0.18\n\u0434\u0432\u0430_\u043f\u043e\u043b\u043e\u0432 -0.18\n\u0436\u0430\u043b\u043a\u0438 -0.18\n\u0441\u0442\u0440\u043e\u0433_\u043e\u0433\u0440\u0430\u043d -0.18\n\u043a\u043e\u043b\u0438\u0447_\u0434\u0440\u0435\u0432\u043d -0.18\n\u0441\u0442\u0440\u043e\u0433 -0.18\n\u0434\u0440\u0435\u0432\u043d_\u043e\u0431\u043b\u043e\u043c -0.18\n\u043e\u0433\u0440\u0430\u043d_\u043a\u043e\u043b\u0438\u0447 -0.18\n\u043c\u043e\u0434\u044b -0.18\n\u0442\u0432\u043e\u0435\u0433 -0.18\n\u043b\u0438\u0431\u043e_\u0436\u0435 -0.18\n\u043e\u0442_\u043a\u0430\u0436\u0434\u043e -0.18\n\u043f\u0430\u043c\u044f\u0442_\u0434\u043e -0.18\n\u0447\u0438\u043f\u0430_\u043f\u0430\u043c\u044f\u0442 -0.18\n\u0438\u0434\u0443\u0442_\u0441\u0432\u043e\u0438 -0.18\n\u0434\u043e_\u0433\u0440\u0430\u0444\u0438 -0.18\n\u043a\u0430\u0436\u0434\u043e_\u0447\u0438\u043f\u0430 -0.18\n\u043f\u0440\u043e\u0446\u0435_\u0438\u0434\u0443\u0442 -0.18\n\u0434\u0430\u043d\u043d\u044b_\u043f\u043e\u0434\u0442\u0432 -0.18\n\u044d\u0442\u043e_\u0440\u0430\u0431\u043e\u0442 -0.18\n\u0434\u0430\u043d\u0438\u0441 -0.18\n\u0431\u043e\u0436\u0435_\u043c\u043e\u0439 -0.18\ngetti -0.18\ncreat -0.18\nmass -0.18\nto_creat -0.18\nimagi_mass -0.18\ncreat_imagi -0.18\n\u0442\u0430\u043a_\u0437\u0430 -0.18\n\u0437\u0430_\u0447\u0435\u0440\u043d\u044b -0.18\n\u0432\u0435\u0440\u0445\u043d -0.18\n\u0434\u0440\u043e\u0431\u043e -0.18\nobjec -0.18\n\u043c\u0430\u0442\u044c -0.18\n\u0432\u043e\u0434\u0430 -0.18\n\u043e\u0434\u043e\u0431\u0440 -0.18\n\u0437\u0430\u0432\u0442\u0440_\u043f\u0440\u0438\u0433\u043e -0.18\n\u0442\u0435\u0431\u0435_\u0437\u0430\u0432\u0442\u0440 -0.18\n\u0438\u0433\u0440\u0430\u0442 -0.18\n\u0441\u0435\u0439\u0447\u0430_\u0440\u0430\u0441\u0441\u043a -0.18\n\u0441\u043f\u043e\u0440\u0442 -0.18\n\u043b\u043e\u043c\u0430\u0442 -0.18\n\u0443\u043b\u0438\u0446\u0430 -0.18\n\u043e\u0442\u0432\u0435\u0447 -0.18\nhate -0.18\n\u043f\u043e\u0434\u0434\u0435_\u0443\u0440\u043e\u0432\u0435 -0.18\n\u0443\u0440\u043e\u0432\u0435_\u0436\u0438\u0437\u043d\u0438 -0.18\n\u0437\u043d\u0430\u043a\u043e -0.18\n\u043f\u0440\u0430\u0432\u043e_\u0441\u0442\u043e\u0440\u043e -0.18\n\u043f\u0440\u043e\u0448\u043b_\u043d\u0435\u0434\u0435\u043b -0.18\n\u0437\u0432\u043e\u043d\u0438 -0.18\n12_\u043d\u043e\u0432\u044b\u043c -0.18\n\u043a\u043e\u043c\u043c\u0435_\u043b\u044e\u0434\u044c\u043c -0.18\n\u0443\u0431\u0438\u0432\u0430 -0.18\n\u0430\u043a\u0442\u0438\u0432_\u0440\u0430\u0437\u0434\u0430 -0.18\n\u0440\u0430\u0437\u0434\u0430_\u0437\u0435\u043b\u044c\u044f -0.18\n\u0437\u0435\u043b\u044c\u044f_\u0437\u0430\u0440\u0430\u0436 -0.18\nshy_and -0.18\nshy -0.18\n\u0442\u043e\u0431\u043e\u0439 -0.18\n\u043f\u0440\u0438\u0448\u043b -0.18\n\u0441\u0431\u043e\u0440\u0430 -0.18\n\u0438\u043d\u0442\u0435\u0440 0.18\n\u0440\u0430\u0441\u043f\u0440_\u043d\u0435\u043b\u044c\u0437 -0.18\n\u043d\u0435\u043b\u044c\u0437_\u043f\u0440\u0435\u0434\u043f -0.18\n\u0441\u043f\u043e\u0440\u044e -0.18\n\u043f\u0440\u043e\u0448\u043b_\u0443\u0436\u0435 -0.18\n\u043b\u0435\u0442_\u0434\u043e -0.18\n\u0443\u0436\u0435_\u0441\u0442\u043e -0.18\n\u043f\u043e\u0440_\u0441\u043f\u043e\u0440\u044e -0.18\n\u043d\u0430\u0437\u044b\u0432_\u043a\u0432\u0430\u0434\u0440 -0.18\n\u0432\u044b\u0448\u043b\u0430_\u0441\u0442\u0438\u043c -0.18\n\u043a\u043e\u0440\u0435\u0446 -0.18\n\u043a\u0432\u0430\u0434\u0440_\u043a\u043e\u0440\u0435\u0446 -0.18\n\u043a\u043e\u0440\u0435\u0446_\u043e\u043d\u0430 -0.18\n\u0438\u0433\u0440\u0430_\u043d\u0430\u0437\u044b\u0432 -0.18\n\u043a\u0432\u0430\u0434\u0440 -0.18\n\u043a\u043e\u043b\u043e\u0434 -0.18\n\u0446\u0435\u043b\u044b\u0445 -0.18\n\u0437\u0430\u0447\u0430\u0440_\u043a\u043e\u043f\u044c\u0435 0.18\n\u043a\u043e\u043f\u044c\u0435_\u043d\u0430 0.18\n\u043d\u0430_\u0434\u043e\u0431\u044b\u0447 0.18\n\u0442\u0435\u043f\u0435\u0440_\u0437\u0430\u0447\u0430\u0440 0.18\nyou_can -0.18\n\u0441\u0438\u043d\u0433\u043f -0.18\nrever -0.18\nthe_rever -0.18\n\u0443\u0431\u0440\u0430\u0442 -0.18\n\u0437\u0430\u043c\u0435\u0434 -0.18\n17 -0.18\n\u043f\u0440\u043e\u0432\u043e -0.18\n\u043c\u043e\u043b\u043d\u0438 -0.18\n\u043a\u043e\u043f\u0438_\u0434\u043e -0.18\n\u0434\u043e_\u0431\u043e\u043b\u044c\u0448 -0.18\n\u043a\u043e\u043f\u0438 -0.18\n\u0437\u0430_500 -0.18\n\u0442\u0443\u043f\u043e\u0439 -0.18\n\u0431\u0435\u0440\u0438 -0.18\n\u0437\u0430\u0434\u0435\u0440 -0.18\n\u043a\u0430\u0447\u0435\u0441 -0.18\nreall -0.18\nnot_reall -0.18\n\u0441\u0432\u044f\u0437\u0438 -0.18\n\u0438\u043c\u044f -0.18\n\u043c\u043e\u043b\u043e\u043a -0.18\n\u043e\u0435 -0.18\n\u0430\u043b\u0435_\u0430\u043b\u043b\u0435 -0.18\n\u0430\u043b\u043b\u0435 -0.18\n\u0438\u0437\u0432\u0438\u043d -0.18\n\u0441\u043e\u043f\u043b\u0430_\u0441\u0438\u0433\u043d\u0430 -0.18\n\u043d\u043e\u0432\u043e\u043c -0.18\n\u043a\u043b\u0435\u0448 -0.18\n\u043e\u0442\u043a\u0440\u044b_\u0434\u0432\u0435\u0440\u044c -0.17\n\u0432\u0440\u0435\u043c\u044f 0.17\n\u043a\u0430\u0436\u0434\u043e_\u0438\u0441\u043f\u043e\u043b 0.17\nan -0.17\n\u043a\u043e\u043f\u0438\u0440 -0.17\nsome_rando -0.17\n\u0432\u0441\u0435_\u0440\u0430\u0432\u043d\u043e -0.17\n\u0440\u0430\u0432\u043d\u043e -0.17\n\u043f\u043e\u0434\u043f\u0438_\u0441\u043a\u0438\u0434\u044b -0.17\n\u0440\u0430\u043c -0.17\n\u0440\u0430\u043c_\u0440\u0430\u0439\u0434\u0435 -0.17\n\u043f\u043e_\u043f\u0440\u0430\u0432\u043e -0.17\n\u0441\u043a\u0438\u0434\u044b_\u0440\u0430\u043c -0.17\n\u043d\u0438\u0437\u0435\u0440 -0.17\n\u0437\u0430\u043a\u0430\u043d -0.17\n\u0441\u0435\u0440\u044b\u0439 -0.17\n\u0440\u0430\u0443\u043d\u0434 0.17\n\u043f\u0430\u043f\u043a\u0443 -0.17\n\u043d\u0430\u0443\u0447\u0435 -0.17\n\u0441\u043e\u0441\u0442\u0430 -0.17\n\u0434\u043e\u043f\u043e\u043b -0.17\n\u0434\u0435\u0440\u0436\u0438 -0.17\n\u0444\u0430\u0439\u043b\u043e_\u043f\u0440\u043e\u0432\u0435 -0.17\n\u0434\u043b\u0438\u043d\u043d -0.17\n\u0445\u0440\u0430\u043d\u0438 -0.17\n\u043f\u0440\u043e\u0441\u043c -0.17\n\u0432\u0430\u0448\u0435\u043c -0.17\n\u0440\u0435\u0436\u0438\u043c_\u043d\u0430\u0431\u043b\u044e -0.17\n\u0448\u0443\u0447\u0443 -0.17\n\u0430\u0443\u0434\u0438\u043e_\u0432\u0438\u0434\u0435\u043e -0.17\n\u0432\u0438\u0434\u0435\u043e_25 -0.17\n\u0430\u0443\u0434\u0438\u043e -0.17\n\u0432\u0438\u0434\u0438\u0442 -0.17\n\u0447\u0430\u0441\u043e\u0432_\u0431\u0435\u0437 -0.17\n17_\u0447\u0430\u0441\u043e\u0432 -0.17\nque -0.17\n\u043f\u0443\u0441\u0442\u044b_\u0431\u0443\u0442\u044b\u043b -0.17\n\u043d\u0435\u0431\u043e\u043b -0.17\n\u0432\u0438\u0442\u0440\u0438 -0.17\n\u043f\u0438\u0448\u0438\u0442 -0.17\n\u043f\u043e\u0433\u0438\u0431 -0.17\n\u0442\u043e\u043b\u0447\u043a_\u0441\u043c\u0435\u0440\u0442 -0.17\n\u0441\u043c\u0435\u0440\u0442_\u0437\u0430 -0.17\n\u0442\u043e\u043b\u0447\u043a -0.17\n\u0443\u0441\u0442\u0430\u043d 0.17\n\u043f\u043e\u0434\u043c\u0435 -0.17\n\u043f\u043e\u044f\u0432\u0438 -0.17\n\u0437\u0430\u0432\u0438\u0441_\u043e\u0442 -0.17\n\u043a\u043e\u043f\u044c\u0435 0.17\n\u0441\u043a\u0432\u043e\u0437 -0.17\nthese -0.17\n\u0434\u043e\u0437\u0430 -0.17\n\u0431\u043e\u043c\u0431\u0430 -0.17\n\u043d\u0435\u0434\u0430\u0432 -0.17\n\u043d\u0443\u0436\u043d\u044b_\u0447\u0430\u0440\u044b -0.17\n\u043f\u043e\u0432\u044b\u0441_\u0448\u0430\u043d\u0441\u044b -0.17\n\u043f\u0438\u0433\u043b\u0438 -0.17\nhere -0.17\n\u043d\u043e\u0432\u043e\u0441 -0.17\n\u0441\u043d\u0430\u0440\u044f -0.17\n\u0440\u0430\u0441\u043f\u043e -0.17\n\u0441\u0430\u043c\u0430\u044f -0.17\n\u0445\u043e\u0447\u0435\u0442 -0.17\n\u043f\u0440\u0438\u043d\u0435 -0.17\nevery -0.17\nhey -0.17\nengla -0.17\n\u0434\u0435\u0440\u0436\u0430 -0.17\n\u0441\u0432\u043e\u0439_\u0432\u044b\u0440\u043e\u043d -0.17\n\u0432\u044b\u0440\u043e\u043d -0.17\n\u0432\u044b\u0440\u043e\u043d_\u043d\u0430 -0.17\n\u0440\u043e\u044f\u043b\u044c_\u043a\u043e\u0440\u043e\u043b -0.17\n\u043f\u043e\u0447\u0438\u043d -0.17\n\u0432\u0435\u0440\u0430 -0.17\n\u0432\u0435\u0440\u0430_\u0438\u0432\u0430\u043d\u043e -0.17\n\u0441\u043b\u0443\u0447\u0430 -0.17\n\u0441\u0438\u043b\u044b -0.17\n\u0435\u0434\u0438\u043d\u043e -0.17\n\u043f\u0440\u0438\u0437\u044b_\u0438\u0441\u0441\u0443\u0448 -0.17\n\u043c\u0433\u043d\u043e\u0432_\u043f\u0440\u0438\u0437\u044b -0.17\n\u0441\u0443\u0448\u0438\u0442 -0.17\n\u0447\u0430\u0441\u0442\u044c_\u0443\u043f\u0438\u0440\u0430 -0.17\n\u0433\u0440\u0430\u043d\u0438_\u043c\u0438\u0440\u0430 -0.17\n\u0443\u043f\u0438\u0440\u0430_\u0433\u0440\u0430\u043d\u0438 -0.17\n\u0437\u0430\u043a\u0430\u0437 0.17\n\u0440\u043e\u044f\u043b\u044f_\u0441\u0443\u043f\u0435\u0440 -0.17\n\u0441\u0443\u043f\u0435\u0440_\u0440\u0435\u0448\u0438\u043b -0.17\n\u043a\u043b\u0435\u0448_\u0440\u043e\u044f\u043b\u044f -0.17\n\u0440\u0430\u0437\u0434\u0430_\u0438\u0433\u0440\u043e\u043a -0.17\n\u0440\u0435\u0448\u0438\u043b_\u0440\u0430\u0437\u0434\u0430 -0.17\n\u0440\u043e\u044f\u043b\u044f -0.17\n\u0438\u0441\u0442\u043e\u0440_\u043a\u043b\u0435\u0448 -0.17\n\u0442\u044b_\u0431\u0443\u0434\u0435\u0448 -0.17\nall_night -0.17\nup_all -0.17\nnight -0.17\n\u043f\u043e\u0440\u0430_\u0437\u0430\u0432\u044f\u0437 -0.17\n\u0441\u043e_\u0441\u0442\u0440\u043e\u0439 -0.17\n\u0437\u0430\u0432\u044f\u0437_\u0441\u043e -0.17\n\u0437\u0430\u0432\u044f\u0437 -0.17\n\u0442\u0435\u0431\u0435_\u043f\u043e\u0440\u0430 -0.17\namy -0.17\n\u0434\u043e\u0431\u0440\u044b -0.17\n\u0433\u043e\u0440\u0431\u0430_\u043d\u0430 -0.17\n\u0437\u0430\u0432\u043e\u0434 -0.17\n\u0433\u043e\u0440\u0431\u0430 -0.17\n\u043d\u0430_\u0437\u0430\u0432\u043e\u0434 -0.17\n\u043a\u043b\u0430\u043d\u0430_\u0437\u0430 -0.17\n\u043f\u043e\u043a\u0443\u043f_\u0441\u043e\u0441\u0435\u0434 -0.17\n500_\u0441\u0435\u0440\u044b\u0439 -0.17\n\u0441\u043e\u0441\u0435\u0434_\u043a\u043b\u0430\u043d\u0430 -0.17\n\u0443\u0445\u043e\u0436\u0443 -0.17\n\u0435\u043b\u043e\u0447\u043a -0.17\n\u0435\u043b\u043e\u0447\u043a_\u0443\u0436\u0435 -0.17\n\u043f\u0443\u0442\u044c -0.17\n\u043f\u0440\u044f\u043c\u043e_\u044d\u0444\u0438\u0440\u0435 -0.17\n\u044d\u0444\u0438\u0440\u0435 -0.17\n\u043e\u0442\u043b\u0435\u0442 -0.17\n\u0430\u043a\u043a\u0430\u0443_\u043e\u0442\u043b\u0435\u0442 -0.17\n\u043e\u0442\u043b\u0435\u0442_\u043f\u0440\u044f\u043c\u043e -0.17\n\u043c\u043e\u0439_\u0430\u043a\u043a\u0430\u0443 -0.17\nget_rid -0.17\n\u043a\u0443\u0447\u0443 -0.17\n\u0443\u0433\u043b\u0443 -0.17\n\u043e\u0448\u0438\u0431\u0441 -0.17\n\u0441\u043e\u043a\u0440\u0430 -0.17\n\u043a\u043e\u043d\u0446\u0435_\u0434\u043b\u044f -0.17\nwe -0.17\n\u0432\u043e_\u0432\u0442\u043e\u0440\u043e -0.17\n\u0432\u0442\u043e\u0440\u043e_\u0441\u0435\u0437\u043e\u043d -0.17\n\u0441\u0435\u0437\u043e\u043d_\u0431\u0435\u0437 -0.17\n\u0431\u0435\u0437_\u0440\u0430\u0446\u0438\u0438 -0.17\n\u0432\u0442\u043e\u0440\u043e -0.17\n\u044d\u043b\u0435\u043c\u0435 -0.17\n2_\u0440\u0430\u0437\u0430 -0.17\n\u0440\u0430\u0431\u043e\u0447 -0.17\n\u0432\u043d\u0435\u0437\u0430 -0.17\n\u0434\u0435\u0442\u0430\u043b -0.17\n\u043a\u043e\u043b\u0435\u0441 -0.17\n\u043e\u0444\u0438\u0433\u0435 -0.17\n\u0442\u0443 -0.17\n\u043c\u043e\u043d\u0438\u0442_\u0440\u0430\u0431\u043e\u0442 -0.17\n42_\u0444\u043e\u0442\u043e -0.17\n\u043b\u043e\u0433\u043e\u0442_42 -0.17\n\u0440\u0430\u0437\u0440\u0430_\u043b\u043e\u0433\u043e\u0442 -0.17\n\u043f\u0430\u0440\u044f\u0449_\u0431\u043b\u043e\u043a\u0438 -0.17\n\u043f\u043e\u0434\u043e\u0431_\u0430\u0432\u0442\u043e -0.17\n\u0430\u0432\u0442\u043e_\u043f\u0440\u043e\u0431\u0435 -0.17\n\u043f\u043e\u043c\u043e\u0436_\u043f\u043e\u0434\u043e\u0431 -0.17\n\u043f\u0440\u043e\u0431\u0435 -0.17\n\u0438\u0433\u0440\u043e\u0432_\u043c\u0438\u0440\u0430 -0.17\n\u0440\u0430\u0437\u043c\u0435_\u0438\u0433\u0440\u043e\u0432 -0.17\n\u043d\u0435\u0439_\u0433\u0435\u043d\u0435\u0440 -0.17\n\u043f\u043e\u0434\u043a\u043b_\u043d\u0435\u0439 -0.17\n\u043c\u043e\u0434 0.17\n\u043f\u043e\u0437\u0438\u0446 -0.17\n\u0443\u0436\u0435_\u043d\u0430\u0443\u0447\u0435 -0.17\nshut -0.17\n\u0437\u0430_40 -0.16\n0_\u0437\u0430 -0.16\n\u0432\u044b\u044f\u0441\u043d -0.16\n1_\u0438\u0437 -0.16\n\u043a\u043e\u0433\u0434\u0430_\u043b\u0430\u043c\u0438\u043d -0.16\n\u043b\u0430\u043c\u0438\u043d_\u0432\u044b\u0440\u0430\u0441 -0.16\n\u0434\u0438\u0430\u0433\u043e_\u0432\u043e\u043b\u0441 -0.16\n\u0432\u043e\u043b\u0441 -0.16\n\u043c\u043e\u0437\u0433 -0.16\n\u0445\u043e\u0442\u044c_\u043f\u043e\u0432\u044b\u0448 -0.16\n\u0440\u0430\u0437\u043d\u0438_\u0445\u043e\u0442\u044c -0.16\n\u0445\u043e\u0442\u044c_\u043f\u043e\u043d\u0438\u0436 -0.16\n\u043f\u043e\u043d\u0438\u0436_\u0445\u043e\u0442\u044c -0.16\n\u043c\u0438\u0441\u043a\u0430 -0.16\n\u043f\u0435\u0440\u0435\u0439_\u0440\u0435\u0436\u0438\u043c -0.16\nbut -0.16\n\u0441\u043b\u0435\u0434\u043e -0.16\nright -0.16\n\u0434\u0430\u043d\u0438\u0438_\u0434\u0430\u043d\u0438\u043b -0.16\n\u0434\u0430\u043d\u0438\u043b -0.16\n\u0434\u0430\u043d\u0438\u0438 -0.16\n\u043d\u0430\u0431\u043e\u0440 -0.16\n\u0441\u0432\u043e\u0439_\u0434\u043e\u0444\u0430\u043c -0.16\n\u0443\u0434\u0432\u043e\u0435_\u0441\u0432\u043e\u0439 -0.16\n\u0443\u0434\u0432\u043e\u0435 -0.16\n\u0434\u0435\u043d\u044c_\u0443\u0434\u0432\u043e\u0435 -0.16\n\u0440\u0435\u0448\u0438\u043b_\u043a\u0430\u0436\u0434\u044b -0.16\n\u0432\u043a\u0443\u0441 -0.16\n\u043b\u0435\u043d\u0442\u0443 -0.16\n\u043f\u043e\u043b\u0433\u043e_\u0434\u043e\u043c\u0430\u0448 -0.16\n\u0434\u043e\u043b\u0433\u043e -0.16\n\u043f\u043e\u0434\u043c\u0435_\u043a\u0430\u043c\u043d\u0438 -0.16\n\u0432\u044b\u0437\u043e\u0432 -0.16\n\u0441\u043b\u043e\u0436\u043d_\u0432\u044b\u0437\u043e\u0432 -0.16\n\u043f\u043e\u043b\u0443\u0431 -0.16\n\u043f\u0438\u0441\u0442\u043e -0.16\nconne -0.16\n\u0431\u043e\u043b\u0441\u044b -0.16\n\u043d\u0435\u0437\u0435\u0440 -0.16\n\u0432\u0431\u0435\u0439 -0.16\n\u0432\u0431\u0435\u0439_\u043f\u043e\u0438\u0441\u043a -0.16\n\u043f\u043e\u0438\u0441\u043a -0.16\n\u043d\u0430_\u043d\u0430\u0448\u0435\u043c -0.16\n\u043f\u043e\u0434\u0447\u0435 -0.16\n\u043f\u043e\u0433\u0430\u0441 -0.16\n\u043f\u043b\u0430\u0442\u0444 -0.16\n\u043c\u0435\u0448\u043e\u043a -0.16\n\u0441\u0442\u043e\u043f -0.16\n\u0437\u0430\u0431\u0438\u0440_\u0435\u0435 -0.16\n\u0435\u0435_\u043e\u0440\u0443\u0436\u0438 -0.16\n\u043e\u0440\u0443\u0436\u0438 -0.16\n\u043d\u0435\u0441\u043a\u043e_\u043c\u0438\u043d\u0443\u0442 -0.16\n\u0442\u0438\u0445\u043e_\u0442\u0438\u0445\u043e -0.16\n\u0441\u043b\u043e\u043d\u0430 -0.16\n\u0437\u0430_\u043c\u043e\u0435\u0439 -0.16\n\u043c\u043e\u0435\u0439_\u0441\u043f\u0438\u043d\u043e -0.16\n\u043f\u044b\u043b\u0435\u0441 -0.16\n\u043e\u0437\u0435\u0440\u043e -0.16\n\u043e\u0431\u0440\u044b\u0432 -0.16\n\u0447\u0435\u0441\u0442\u043d -0.16\n\u0440\u0435\u0436\u0438\u043c -0.16\n\u043e\u0442\u043b\u0438\u0447 -0.16\nvoice -0.16\nwould -0.16\ntell -0.16\n\u0437\u043d\u0430\u0435\u0448 -0.16\n\u043b\u0430\u0432\u0430 -0.16\n\u043d\u0438\u0437\u043a\u0438 -0.16\n\u043f\u0440\u0438_\u0437\u0430\u0441\u0435\u043b -0.16\n\u043f\u043e\u043c\u043e\u0433_\u043d\u0430\u0439\u0442\u0438 -0.16\n\u0441\u0430\u0439\u0442_\u043f\u043e\u043c\u043e\u0433 -0.16\n\u043d\u0430\u0439\u0442\u0438_\u043b\u0443\u0447\u0448\u0438 -0.16\n\u043f\u043e\u0442\u043e\u043b -0.16\n\u043f\u0438\u0442\u044c -0.16\n\u0436\u0435\u043b\u0435\u0437 -0.16\n\u0437\u0443\u043c\u0438\u0444 -0.16\n\u0441\u0432\u043e\u0439_\u0431\u0435\u0441\u043f\u043b 0.16\n\u043e\u0442\u043a\u0440\u044b_\u0441\u0432\u043e\u0439 0.16\n\u0438\u0441\u043f\u043e\u043b_\u0443\u0436\u0435 -0.16\n\u043f\u043e\u0441\u0442\u0443 -0.16\n\u043f\u0430\u043a\u0435\u0442_\u0431\u0440\u0438\u043b\u043b -0.16\ngenui_don -0.16\n\u043c\u0430\u0440\u043a\u0435_\u0440\u0443\u0441\u0441\u043a 0.16\n\u043a\u0430\u043c\u043d\u044f -0.16\n\u043c\u043e\u0436\u043d\u043e_\u043f\u043e\u0432\u044b\u0441 -0.16\n\u043f\u043e\u043b\u0443\u0447_\u043d\u0443\u0436\u043d\u044b -0.16\n\u0448\u0430\u043d\u0441\u044b_\u043f\u043e\u043b\u0443\u0447 -0.16\n\u0432\u043d\u0438\u0437 -0.16\n\u0438\u043c\u0435\u0435\u0442 -0.16\n\u043d\u0430\u0447\u043d\u0443 -0.16\n\u043d\u0435\u0432\u0435\u0440 -0.16\n\u0432\u0438\u0437\u043e\u0440_\u0441\u043a\u0435\u043b\u0435 -0.16\n\u0437\u0430_\u0433\u043e\u043b\u043e\u0432 -0.16\n\u043f\u0440\u043e\u0431\u043a -0.16\nnow_for 0.16\n\u043f\u0440\u043e\u043a\u0443 -0.16\n\u0432\u043d\u0438\u0437\u0443 -0.16\n\u043d\u0438\u043a\u0442\u043e -0.16\n\u044d\u043a\u0440\u0430\u043d -0.16\n\u0434\u0438\u043c\u043e\u043d -0.16\n\u0438\u0433\u0440\u044b_\u043d\u0435\u0432\u043e\u0437 -0.16\n\u043e\u0442\u043e\u0440\u0432 -0.16\n\u043e\u0442_\u0438\u0433\u0440\u044b -0.16\n\u043d\u0435\u0432\u043e\u0437_\u043e\u0442\u043e\u0440\u0432 -0.16\n\u0434\u0430\u0432\u0430\u0439_\u0434\u0430\u0432\u0430\u0439 -0.16\n\u043d\u0430_\u044d\u0442\u043e\u043c -0.16\n\u0432\u0438\u0437\u0435\u0440 -0.16\n\u0432\u0438\u0434\u044f\u0442 -0.16\nmore_numbe -0.16\n\u043f\u0440\u043e\u0432\u0435_\u0438\u0441\u0442\u043e\u0440 -0.16\n\u0433\u0438\u0442\u0430\u0440 -0.16\n\u0438\u0441\u0442\u043e\u0440_\u0433\u0438\u0442\u0430\u0440 -0.16\n\u0434\u043e\u043d\u0433 -0.16\nmisin -0.16\n\u0432\u043b\u0430\u0434\u0438_\u0432\u043b\u0430\u0434\u0438 -0.16\n\u043a\u0440\u0443\u0442\u0438_\u0441\u0438\u043b\u0443 -0.16\n\u0437\u0443\u043c\u0430 -0.16\n\u0441\u0438\u043b\u0443_\u0437\u0443\u043c\u0430 -0.16\n\u043a\u043e\u043b\u0435\u0441_\u043a\u0440\u0443\u0442\u0438 -0.16\n\u0441\u0438\u043b\u0443 -0.16\n\u043f\u043e\u043f\u0430\u0441 -0.16\n\u0442\u0430\u0437\u043e\u0431 -0.16\n\u0442\u0430\u0437\u043e\u0431_\u0441\u0443\u0441\u0442\u0430 -0.16\n\u0434\u043e\u043d\u0430\u0442_\u0441\u0430\u043c\u044b\u0439 -0.16\n\u0442\u0443\u043f\u043e\u0439_\u0441\u0442\u0440\u0438\u043c -0.16\n\u0441\u0430\u043c\u044b\u0439_\u0442\u0443\u043f\u043e\u0439 -0.16\n66 -0.16\n\u043a\u0440\u0443\u0433\u043e -0.16\ngreat -0.16\n\u043b\u0435\u043d\u0442\u0430 -0.16\n\u0432\u0441\u0435_\u0434\u043e -0.16\n\u0431\u0435\u0441\u043a\u043e -0.16\n\u0434\u0430\u0432\u0430\u043b -0.16\n\u0431\u043e\u043c\u0431\u0430_\u0444\u0430\u0440\u043c\u0438 -0.16\n\u0444\u0430\u0440\u043c\u0438_\u0432\u0440\u0435\u043c\u0435 -0.16\n\u0432\u0435\u0440\u043e\u044f -0.16\nthank_you -0.16\n\u043a\u043b\u0438\u0435\u043d -0.16\n\u0441\u0442\u0430\u0431\u0438 -0.16\n\u0434\u0440\u0443\u0433\u0443 -0.16\n\u0441\u043e\u0441\u0442\u043e -0.16\n\u0432\u0430\u0433\u043e\u043d -0.16\n\u043e\u0442\u043a\u0430\u0437_\u0440\u0430\u0431\u043e\u0442 -0.16\n\u043d\u0430\u043a\u043e\u0432_\u043e\u0442\u043a\u0430\u0437 -0.16\n\u0434\u043e\u0431\u044b\u0447_3 0.16\n\u043a\u0430\u0437\u044b -0.16\nmake -0.16\n\u0434\u0443\u043c\u0430\u0435 -0.16\n\u043f\u044b\u0442\u0430\u0435 -0.16\ndamn -0.16\n\u043b\u044e\u0431\u043e\u043c_\u0441\u0435\u0440\u0432\u0435 -0.16\n\u043d\u0430_\u043b\u044e\u0431\u043e\u043c -0.16\n\u0447\u0435\u0442\u044b\u0440_\u0434\u0435\u043d\u044c -0.16\n\u043d\u0430\u0441\u0442\u0443_\u0447\u0435\u0442\u044b\u0440 -0.16\n\u0437\u0430\u0441\u043f\u0430_\u043d\u043e\u0440\u043c\u0430 0.16\n\u0434\u0430_\u0443\u0436 -0.16\n\u0434\u0440\u0430\u043a\u043e -0.16\n\u043f\u043e\u0434\u043e\u0436 -0.16\n\u043d\u0438\u0436\u043d\u0435 -0.16\nuglie -0.16\nthe_uglie -0.16\nuglie_one -0.16\nescul -0.16\nconco_ncia -0.16\nconco -0.16\nescul_conco -0.16\n\u043e\u0433\u043e_\u0443\u0440\u043e\u0432\u043d -0.16\n\u0434\u0438\u043a\u043e -0.16\n\u0437\u0430\u043a\u0440\u043e -0.15\n\u043e\u0433\u0440\u0430\u043d_\u0434\u043e\u043a\u0430\u0437 -0.15\n\u0441\u044b\u043b\u0430\u044f_\u043d\u0430 -0.15\n\u043d\u0430_\u043e\u0433\u0440\u0430\u043d -0.15\n\u0434\u043e\u043a\u0430\u0437_\u043a\u043e\u043d\u0446\u0435 -0.15\n\u0441\u044b\u043b\u0430\u044f -0.15\n\u043b\u0435\u0433\u043a\u0438 -0.15\n\u043f\u043e\u043a\u0430\u0447 -0.15\n\u043b\u0435\u0433\u043a\u0438_\u043f\u043e\u043a\u0430\u0447 -0.15\n\u0434\u0430_\u043f\u043e\u0436\u0430\u043b 0.15\n\u0447\u0435\u0440\u043d\u044b_\u0446\u0432\u0435\u0442\u0430 -0.15\nsorry -0.15\n\u043a\u0430\u043f\u0438\u0442_\u0433\u0440\u0438\u0448\u0438 -0.15\n\u043c\u0438\u0448 -0.15\n\u043a\u0440\u0430\u044e -0.15\n\u0441\u0442\u0430\u0440\u0448 -0.15\n\u0440\u0438\u0441\u043e\u0432 -0.15\n\u043e\u0431\u0441\u0435\u0441 -0.15\n\u043e\u0431\u0441\u0435\u0441_\u043d\u043e\u0432\u043e\u0441 -0.15\n\u043f\u043e\u0434\u0443\u0448 -0.15\n\u043b\u0438\u0433\u0443 -0.15\n\u043e\u0445\u0440\u0435\u043d -0.15\n\u043d\u0435\u043f\u0440\u0438 -0.15\n\u043c\u0438\u043d\u0443\u0442_5 -0.15\n\u0433\u043e\u043b\u043e\u0434_\u0438\u0433\u0440 -0.15\n\u0441\u0447\u0430\u0441\u0442_\u0432\u0430\u043c -0.15\n\u0432\u0430\u043c_\u0433\u043e\u043b\u043e\u0434 -0.15\n\u0447\u0435\u0433\u043e_\u0447\u0435\u0433\u043e -0.15\n\u043c\u044f\u0441\u043e -0.15\n\u043c\u043e\u0435\u0439_\u0438\u0433\u0440\u0435 -0.15\n\u0437\u0440\u044f -0.15\n\u0435\u0434\u0438\u043d\u0441_\u0431\u043b\u043e\u043a\u0438 -0.15\n\u0442\u043e\u0447\u0435\u043a -0.15\n\u043d\u043e\u0437\u0435\u0440 -0.15\ndrop -0.15\n\u043c\u043e\u043b\u0447\u0438 -0.15\n\u0442\u0440\u0435\u0445\u043c -0.15\n\u0434\u043e\u043d\u0433_\u043f\u0438\u0448\u0435\u0442 -0.15\n\u0432\u044b\u0431\u0440\u0430_\u043f\u0435\u0447\u0430\u0442 -0.15\n\u043f\u0440\u043e\u043a\u0443_\u0432\u044b\u0431\u0440\u0430 -0.15\n\u043f\u0438\u0432\u043e -0.15\n\u0441\u043e\u043c\u043d\u0435_\u0438\u0441\u0447\u0435\u0437 -0.15\n\u0437\u0430\u0445\u043e\u0434_\u043a\u0432\u0430\u0440\u0442 -0.15\n\u0437\u0430\u0440\u044f\u0434 -0.15\n\u043a\u0438\u043b_\u043a\u0438\u043b -0.15\n4_\u0441\u0435\u043a\u0443\u043d -0.15\n\u0443\u0442\u0440\u043e\u043c -0.15\n\u043f\u0440\u0438\u0437\u044b_\u0447\u0435\u0448\u0443\u0439 -0.15\n\u0431\u0440\u043e\u043d\u0435_\u043d\u0430\u0447\u043d\u0443 -0.15\n\u043d\u0430\u0447\u043d\u0443_\u043f\u0440\u0438\u0437\u044b -0.15\n\u0435\u0439 -0.15\nfour -0.15\n\u043f\u0440\u043e\u0439\u0442 -0.15\n\u0441\u0434\u0435\u043b\u0430_\u043c\u043e\u0439 -0.15\n\u0444\u0430\u043a\u0442\u043e_\u0437\u0430\u043f\u0443\u0441 -0.15\n\u0437\u0430\u043f\u0443\u0441_\u043d\u0435\u0439\u0440\u043e -0.15\n\u043d\u0435\u0439\u0440\u043e_\u044d\u0442\u043e -0.15\n\u043c\u043e\u0439_\u043f\u043e\u0434\u043f\u0438 -0.15\n\u043d\u0430\u0431\u0438\u0440_\u043f\u0440\u043e\u0441\u043c 0.15\n\u043a\u0430\u043a_\u043d\u0430\u0431\u0438\u0440 0.15\n\u043f\u0440\u043e\u0441\u043c_\u043f\u043e\u0434\u043f\u0438 0.15\n\u044d\u043b\u0435\u043a\u0442 -0.15\n\u0442\u043e\u0447\u043a\u0430_\u0434\u0436\u0438 0.15\n\u0432\u043e\u0437\u043c\u043e_\u043a\u0443\u043f\u0438\u0442 -0.15\n\u043a\u0440\u0430\u0441\u0438_\u0434\u0438\u0432\u0430\u043d -0.15\n\u043a\u0443\u043f\u0438\u0442_\u043a\u0440\u0430\u0441\u0438 -0.15\n\u0432\u043e\u0434\u044b -0.15\n\u0432\u043b\u0430\u0434\u0435_\u043c\u0430\u043a\u0430 -0.15\n\u043c\u0430\u043a\u0430 -0.15\n\u0442\u044b_\u0447\u0435\u043c\u043f\u0438 -0.15\n\u0447\u0435\u043c\u043f\u0438_\u0432\u044b\u0438\u0433\u0440 -0.15\n\u043f\u043e\u0432\u0442\u043e -0.15\n\u043f\u043e\u0441\u0442\u0435 -0.15\n\u0431\u0435\u0441\u0441\u043c -0.15\n\u0432\u0441\u0435_\u0437\u0430\u0432\u0438\u0441 -0.15\n\u0448\u043b\u0438 -0.15\n\u0435\u0441\u043b\u0438_\u0438\u0433\u0440\u043e\u043a -0.15\n\u0438\u0433\u0440\u043e\u043a_\u0448\u043b\u0438 -0.15\n\u0448\u043b\u0438_\u043f\u0440\u044f\u043c\u043e -0.15\n\u0432\u0437\u044f\u043b_\u0437\u0430\u043a\u0430\u0437 -0.15\n\u0432\u0438\u0434\u0438\u043c -0.15\n\u0441\u044e\u0434\u0430_\u0431\u044b\u0441\u0442\u0440 -0.15\n30_\u043e\u0433\u043e -0.15\n\u0440\u0435\u043c\u043e\u043d -0.15\n\u044f\u0432\u043b\u044f\u044e -0.15\n\u0437\u0430\u043a\u0440\u043e_\u0430\u0434\u043c\u0438\u043d -0.15\n\u0430\u0434\u043c\u0438\u043d_\u043f\u0430\u043d\u0435\u043b -0.15\n\u0432\u044b\u0448\u043a\u0443_\u043f\u043e\u0434\u043f\u0438 -0.15\n\u0432\u044b\u0448\u043a\u0443 -0.15\n\u0430\u0442\u0430\u043a\u0443_\u043d\u0430 -0.15\n\u043b\u0435\u0432\u0443\u044e_\u0432\u044b\u0448\u043a\u0443 -0.15\n\u043d\u0430_\u043b\u0435\u0432\u0443\u044e -0.15\n\u043b\u0435\u0432\u0443\u044e -0.15\n\u0432\u044b\u0441\u0442\u0440_\u0430\u0442\u0430\u043a\u0443 -0.15\n\u0438\u0437\u0431\u0430\u0432 -0.15\n\u0432\u0430\u0440\u0434\u0435 -0.15\n\u043f\u0435\u043d\u0441\u0438 -0.15\n\u043e\u0442\u0441\u043b\u0443_\u0441\u0432\u043e\u0435 -0.15\n\u0443\u0436\u0435_\u043e\u0442\u0441\u043b\u0443 -0.15\n\u0441\u0432\u043e\u0435_\u0442\u0430\u043a\u043e\u0435 -0.15\n\u043e\u0442\u0441\u043b\u0443 -0.15\n\u043f\u0440\u0438\u043e\u0441 -0.15\n\u0434\u0435\u043b\u043e_\u043f\u0440\u0438\u043e\u0441 -0.15\nconve -0.15\n\u043c\u043e\u0431\u044b -0.15\n\u0437\u0430_2 -0.15\n\u0444\u0435\u0440\u043c\u0443 -0.15\n\u043c\u043e\u043f -0.15\n\u0437\u0430\u0440\u0430\u0442 -0.15\n\u043e\u0445\u0440\u0430\u043d -0.15\n\u0442\u044b\u0441\u044f\u0447_\u0434\u0435\u0432\u044f\u0442 -0.15\n\u043f\u0443\u0442\u0435\u0432 -0.15\n\u043f\u0443\u0442\u0435\u0432_\u0442\u044b\u0441\u044f\u0447 -0.15\n\u0444\u0440\u0430\u043d\u0446_\u043f\u0443\u0442\u0435\u0432 -0.15\n\u0434\u0435\u0432\u044f\u0442 -0.15\n\u043d\u0430\u0448\u0435\u043b_\u0444\u0440\u0430\u043d\u0446 -0.15\n\u043f\u043e\u0441\u043c\u043e_\u043d\u0430 -0.15\n\u0442\u0438\u043f\u0430_\u043a\u0430\u0441\u0442\u0440 -0.15\n\u043a\u0430\u0441\u0442\u0440 -0.15\n\u0444\u0443\u0440\u0438\u0438 -0.15\n\u0434\u043e_\u0435\u0434\u0438\u043d\u043e -0.15\n\u0432\u0438\u0434\u0438\u0448 -0.15\nthe_ampli -0.15\ntake_the -0.15\nampli -0.15\n\u0433\u043e\u0434\u043e\u043c_\u043d\u043e\u0432\u044b\u043c -0.15\ncheck 0.15\n\u0441\u043a\u0440\u044b\u0442 -0.15\n\u0433\u043e\u0434\u0430_\u0441\u043f\u0430\u0441\u0438 -0.15\n\u0434\u043e\u0431\u0438\u0442_200 -0.15\n000_\u0434\u043e -0.15\n\u043d\u043e\u0432\u043e\u0433_\u0433\u043e\u0434\u0430 -0.15\n\u043f\u043e\u0434\u0434\u0435_\u043f\u043e\u043c\u043e\u0433 -0.15\n\u0434\u043e_\u043d\u043e\u0432\u043e\u0433 -0.15\n200_000 -0.15\n\u0434\u043e\u0431\u0438\u0442 -0.15\n\u043f\u043e\u043c\u043e\u0433_\u0434\u043e\u0431\u0438\u0442 -0.15\n\u0434\u043e\u0441\u0442\u0438 -0.15\n\u043e\u0431\u0430 -0.15\nat_this -0.15\n\u0441\u0442\u0430\u0442\u044c -0.15\n\u0445\u0443\u0436\u0435 -0.15\n\u043d\u043e\u0432\u043e\u043c_\u043f\u0443\u0441\u0442\u043e -0.15\n\u043d\u0430_\u043d\u043e\u0432\u043e\u043c -0.15\n\u043f\u0443\u0441\u0442\u043e_\u0430\u043a\u043a\u0430\u0443 -0.15\n\u0441\u0443\u0442\u043a\u0438_\u043d\u0430 -0.15\n\u0443\u0431\u0435\u0440\u0435_\u043e\u0431\u043e\u0438\u0445 -0.15\n\u043d\u043e\u0432\u0438\u0447 -0.15\nminec -0.15\nmods -0.15\nfor_minec -0.15\ncool_mods -0.15\ncool -0.15\nmods_for -0.15\n\u0437\u043e\u043c\u0431\u0438 -0.15\n\u043d\u0430\u0447\u043d\u0435 -0.15\n\u043d\u0435_\u043f\u0440\u043e\u0434\u0430 -0.15\n\u0430\u0441\u0444\u0430\u043b -0.15\n\u043f\u043e\u0436\u0430\u043b_\u043d\u0430 -0.15\n\u043d\u0430_\u0430\u0441\u0444\u0430\u043b -0.15\n\u043d\u0438\u0447\u0435\u0433_\u0441\u0435\u0431\u0435 -0.15\nmirro -0.15\n000_\u043f\u0440\u043e\u0441\u043c 0.15\nand_apolo -0.15\nimagi_techn -0.15\ntechn -0.15\n\u044d\u043b\u0435\u043c\u0435_\u0431\u0440\u043e\u043d\u0438 -0.15\n\u0434\u0435\u0440\u0436\u0438_\u043f\u043e\u0434\u0443\u0448 -0.15\n\u0434\u0430\u043c\u044b_\u0433\u043e\u0441\u043f\u043e -0.15\n\u0433\u043e\u0441\u043f\u043e_\u0432\u0441\u0442\u0440\u0435 -0.15\n\u0434\u0430\u043c\u044b -0.15\n\u043f\u0440\u043e\u0448\u0443_\u043f\u043e\u0434\u043f\u0438 -0.15\n\u043d\u0435_\u043f\u0440\u043e\u0448\u0443 -0.15\n\u0438\u043d\u0444\u043e\u0440 -0.15\n\u0432\u0437\u043e\u0440\u0432 -0.15\n\u043f\u0440\u0438\u043c\u0435_\u043d\u0430 -0.15\n\u0440\u0430\u0441\u0441\u043c -0.15\n\u0441\u0441\u044b\u043b\u043a_\u043a\u043e\u043c\u043c\u0435 0.15\n\u043a\u043e\u043c\u043c\u0435_\u043e\u043f\u0438\u0441\u0430 0.15\n\u0446\u0435\u043b\u044b\u0439 -0.15\n\u043f\u0440\u0435\u0436\u043d -0.15\n\u0432\u0441\u0435_\u0443\u0436\u0435 -0.15\ngoing -0.15\n\u0443\u043c\u0430 -0.15\n\u043a\u0443\u0445\u043d\u044e_\u043e\u0442\u043a\u0440\u044b -0.15\n\u043a\u0430\u0436\u0435\u0442 -0.15\n\u043b\u0443\u0447\u043d\u0438 -0.15\ndown -0.15\n38 -0.15\n\u0434\u043b\u044f_\u0437\u0430\u0449\u0438\u0442 -0.15\n\u043d\u0430_\u0431\u0440\u043e\u043d\u044e -0.15\n\u0437\u0430\u043d\u043e\u0432 -0.15\n\u0442\u0440\u043e\u0435_\u043f\u043e\u0433\u0438\u0431 -0.15\n\u0437\u0430\u0439\u0434\u0438 -0.15\n\u043f\u0435\u0440\u0435\u043f_\u043f\u043e\u043b\u0443\u0447 -0.15\n\u043f\u0440\u043e\u0435\u0431 -0.15\n\u043b\u0438\u0447_\u0440\u0438\u0447 0.15\n\u0440\u0443\u0433\u0430\u0442_\u043f\u0440\u043e\u0432\u0430 -0.15\n\u0440\u0443\u0433\u0430\u0442 -0.15\n\u0447\u0435\u043c_\u0440\u0443\u0433\u0430\u0442 -0.15\n\u0448\u043e\u043a\u043e\u043b -0.15\n\u0438\u0434\u0435\u044f -0.15\n\u043a\u0430\u0440\u043c\u0430 -0.15\n\u0445\u0430\u0443\u0441_\u0442\u043e\u0440\u0433\u043e -0.15\n\u043f\u043e\u043a\u0443\u043f_\u0442\u0430\u0443\u043d -0.15\n\u0448\u0438\u043d\u0433\u0435 -0.15\n\u043f\u043e\u0433\u043e\u0432 -0.15\n\u0440\u0430\u0441\u0447\u0438 -0.15\n\u0448\u0430\u0445\u043c\u0430 -0.15\n\u043d\u0435\u0436\u0435\u043b -0.15\n\u043e\u0442\u0431\u043e\u0439 -0.14\n\u0434\u0435\u0436\u0443\u0440_\u043e\u0442\u0431\u043e\u0439 -0.14\n\u043e\u0433\u043e\u043d\u044c -0.14\n\u043a\u043e\u043b\u0438\u0447_\u043a\u043d\u0438\u0436\u043d -0.14\n\u043f\u043e\u0434_\u0432\u043e\u0434\u043e\u0439 -0.14\n\u0441\u0438\u043b\u043e\u0432_\u0442\u0440\u0435\u043d\u0438 -0.14\n\u0441\u0438\u043b\u043e\u0432 -0.14\n\u0437\u0430\u0433\u043e\u0432 -0.14\nshut_the -0.14\nfuck_up -0.14\n\u043d\u0430\u0448\u043b\u0438_\u0442\u0435\u043b\u0435\u0444 -0.14\n\u0434\u0435\u0442\u0441\u043a_\u043c\u0438\u0440 -0.14\n\u043f\u043e\u0439\u0434\u0435_\u0434\u0435\u0442\u0441\u043a -0.14\n\u0434\u0435\u0442\u0441\u043a -0.14\n\u0431\u044e\u0434\u0436\u0435 -0.14\nget_shy -0.14\nand_your -0.14\nmight_decid -0.14\nbed_might -0.14\nits_bedti -0.14\nbed -0.14\nores -0.14\nores_get -0.14\nyour_bed -0.14\ndecid_its -0.14\nbedti -0.14\nmight -0.14\ndecid -0.14\n\u0441\u043e\u043f\u043b\u044f -0.14\n\u0441\u043e\u043f\u043b\u044f_\u043f\u043e\u043d\u044f\u0442 -0.14\n\u0441\u043e\u043f\u043b\u0430_\u0441\u043e\u043f\u043b\u044f -0.14\n\u043c\u043e\u0440 -0.14\n\u0441\u0432\u0435\u0442\u0438 -0.14\n\u0443\u0447\u0435\u043d\u044b_\u0432\u044b\u044f\u0441\u043d -0.14\n\u043c\u043e\u0438 -0.14\n\u0440\u0430\u0441\u0442\u0430 -0.14\n\u0449\u0430 -0.14\n\u0441\u043b\u0435\u0434\u0443_\u043f\u0443\u043d\u043a\u0442 -0.14\n\u0434\u0435\u0432\u043e\u0447 -0.14\n\u043e\u0447\u0435\u0432\u0438 -0.14\n\u044d\u0442\u043e\u043c\u0443_\u043c\u043e\u043c\u0435\u043d -0.14\n\u043c\u043e\u0435\u0439_\u0441\u0442\u0440\u0430\u043d 0.14\n\u0438\u0441\u043f\u0440\u0430 -0.14\n\u0442\u0435\u043a\u0441\u0442_\u043c\u0443\u0437\u044b\u043a -0.14\n\u043d\u0430_\u043b\u044e\u0431\u043e\u0439 -0.14\n\u043b\u044e\u0431\u043e\u0439_\u0432\u0435\u0440\u0441\u0438 -0.14\n\u0441\u0438\u043c\u0432\u043e -0.14\n\u043a\u0440\u044b\u0448\u0438 -0.14\n\u0442\u0438\u043a\u0442\u043e_\u0431\u0443\u043a\u0432\u0430 -0.14\n\u0444\u0443\u043d\u043a\u0446_\u043f\u043e\u043c\u043e\u0436 -0.14\n\u043b\u044e\u0431\u043e\u043c_\u0430\u043a\u043a\u0430\u0443 -0.14\n\u043f\u043e\u043c\u043e\u0436_\u043b\u044e\u0431\u043e\u043c -0.14\n\u044d\u0442\u0430_\u0444\u0443\u043d\u043a\u0446 -0.14\n\u043f\u043e\u043f\u0430\u0441_\u0440\u0435\u043a\u043e\u043c -0.14\n\u0430\u043a\u043a\u0430\u0443_\u043f\u043e\u043f\u0430\u0441 -0.14\n\u0433\u043b\u0430\u0437 -0.14\n\u043a\u0440\u0430\u0444\u0442 -0.14\n\u043d\u0435\u0442\u0443 -0.14\n\u0441\u043a\u0438\u043d\u044b_\u0437\u0430\u0445\u043e\u0434 -0.14\nbom -0.14\nmoleq_bom -0.14\n\u043c\u0430\u0441\u043b\u043e -0.14\n\u043b\u043e\u043c\u0430\u0439 -0.14\n\u0442\u0430\u043a_\u0442\u0430\u043a -0.14\n\u044d\u0442\u0430\u0436\u043e_\u043d\u0438\u0436\u0435 -0.14\n\u044d\u0442\u0430\u0436\u043e -0.14\n\u043e\u043f\u043b\u0430\u0447 -0.14\n\u043f\u0440\u043e\u0436\u0438 -0.14\n\u0441\u043b\u0430\u0434\u0435 -0.14\nsee -0.14\n\u0442\u0435\u0447\u0435\u043d -0.14\n\u043e\u0442_\u043a\u043e\u043b\u0438\u0447 -0.14\n\u043f\u0440\u0438\u0434\u0443 -0.14\n\u0432\u0438\u043b\u044b -0.14\n\u043d\u0430_\u0432\u0438\u043b\u044b -0.14\n\u043f\u043e\u0442\u043e\u043c_\u043f\u0435\u0440\u0435\u0445 -0.14\n\u0431\u0435\u0437\u0434\u0443 -0.14\n\u044d\u0442\u043e_\u0434\u043e\u0441\u0442\u0430 -0.14\n\u0431\u0435\u0437\u0434\u0443_\u043f\u043e\u0434\u0430\u0440 -0.14\n\u0447\u0442\u043e_\u0434\u0435\u043d\u044c\u0433 -0.14\n\u0434\u043e\u0441\u0442\u0430_\u0431\u0435\u0437\u0434\u0443 -0.14\n\u0434\u0435\u043d\u044c\u0433_\u044d\u0442\u043e -0.14\n\u0448\u0442\u0440\u0430\u0444_\u0437\u0430 -0.14\n\u0443\u0445\u043e\u0434\u0438 -0.14\n\u043f\u043e\u043c\u043f\u043e_\u0434\u0440\u043e\u0431\u043e -0.14\n\u043f\u043e\u043c\u043f\u043e -0.14\n\u0432\u0435\u0434\u044c\u043c -0.14\n\u043b\u0438\u0448\u043d\u0438 -0.14\n\u0440\u044b\u0431\u0430_\u043a\u043e\u043f\u0447\u0435 -0.14\n\u043e\u0436\u0438\u0434\u0430 -0.14\n\u043d\u0430_\u043c\u043e\u0435\u0439 0.14\n\u0443\u0431\u0438\u0440\u0430_\u043f\u0430\u0440\u044f\u0449 -0.14\ndoll -0.14\n\u0437\u0435\u043b\u044c\u0435_\u0437\u0430\u0440\u0430\u0436 -0.14\n10_\u043c\u0438\u043d\u0443\u0442 -0.14\n\u043a\u043b\u0430\u0434\u0435_\u043d\u0430 -0.14\n\u0441\u0442\u043e\u0439 -0.14\n\u043f\u0430\u0440\u0435\u043d -0.14\n\u0444\u0440\u0438\u0442\u044b -0.14\n\u043f\u0440\u043e\u043f\u0443 -0.14\n\u0440\u0430\u0437\u0434\u0435_\u0434\u043e\u0441\u043a\u0438 -0.14\n\u0434\u043e\u0441\u043a\u0438 -0.14\n\u0431\u0435\u0437_\u0441\u0430\u0445\u0430\u0440 -0.14\n\u043d\u0430\u0434\u0435\u043b -0.14\n\u044d\u043d\u0434\u0435\u0440 -0.14\nno_way -0.14\n\u0432\u0441\u0435_\u0437\u0430\u043a\u0430\u043d -0.14\nwindo -0.14\n\u0447\u0442\u043e\u0431\u044b_\u043f\u043e\u043b\u0443\u0447 -0.14\n\u0441\u043e\u0434\u0435\u0440 -0.14\n\u0440\u0430\u0437\u044f\u0449 -0.14\n\u0437\u0430\u0433\u043e\u0432_\u043e\u0433\u043d\u044f -0.14\n\u0434\u043e\u0431\u044b\u0447_\u0437\u0430\u0433\u043e\u0432 -0.14\n\u0441\u043a\u0440\u0438\u043f -0.14\n\u043b\u0438\u0441\u0442\u0432 -0.14\n\u0437\u0430\u043a\u0440\u0438 -0.14\n\u0432\u043e\u0437\u0432\u0440_\u0442\u0440\u0435\u0437\u0443 -0.14\n\u0432\u0435\u0440\u043d\u043e_\u0432\u043e\u0437\u0432\u0440 -0.14\n48 -0.14\n\u043d\u0430\u0432\u0441\u0435 -0.14\n\u043a\u043e\u043c\u0431\u0438 -0.14\nman -0.14\n\u043d\u0435\u0441\u043a\u043e_\u043c\u0435\u0441\u044f\u0446 -0.14\n\u043d\u0430_\u043e\u0442\u043a\u043b\u044e -0.14\n\u043d\u043e\u0433\u0443 -0.14\n\u0441\u0434\u0430\u0435\u0442 -0.14\n\u0434\u0432\u0435\u0440\u0438 -0.14\n\u043f\u0440\u0438\u0435\u043c -0.14\nleft -0.14\n\u043d\u0438\u043a\u043e\u0433 -0.14\n\u043a\u043e\u0440\u043e\u0431 -0.14\n\u0431\u043b\u0438\u0436\u0430 -0.14\n\u043f\u044b\u043b\u0435\u0441_\u0440\u043e\u0431\u043e\u0442 -0.14\n\u043a\u0430\u043a\u0430\u044f_\u043f\u043e\u0433\u043e\u0434 -0.14\n\u0447\u0435\u0441\u0442\u044c_\u0442\u0430\u043a\u043e\u0433 -0.14\n\u0442\u0430\u043a\u043e\u0433_\u0433\u0440\u0430\u043d\u0434 -0.14\n\u0433\u0440\u0430\u043d\u0434 -0.14\n\u0433\u0440\u0430\u043d\u0434_\u0441\u043e\u0431\u044b\u0442 -0.14\n\u0434\u043e\u0441\u0442\u0438_30 -0.14\n\u0434\u043e\u0441\u0442\u0430_\u0434\u043e\u0441\u0442\u0438 -0.14\n\u044d\u0442\u043e_\u043d\u0435 -0.14\n\u0432\u0430\u0448 -0.14\n\u043e\u0433\u0440\u0430\u0431_\u0438\u043d\u043a\u0430\u0441 -0.14\n\u0438\u043d\u043a\u0430\u0441 -0.14\n\u0438\u0433\u0440\u0430\u0435 -0.14\n\u0430\u043b\u0435\u0439\u043a -0.14\n\u0430\u0441\u0441\u0430\u043b_\u0430\u043b\u0435\u0439\u043a -0.14\n\u0430\u0441\u0441\u0430\u043b -0.14\nbirth -0.14\nrainb -0.14\n\u043e\u0431\u044b\u0447\u043d_\u043c\u0430\u0439\u043d\u043a -0.14\n\u043c\u0430\u0439\u043d\u043a_\u0438\u0441\u043f\u043e\u043b -0.14\n\u043e\u0442\u0441\u044e\u0434 -0.14\n\u0434\u0430\u0439\u0442\u0435 -0.14\n\u043f\u0440\u044f\u043c\u043e_\u043f\u043e\u0434 -0.14\n\u043d\u0438\u043a\u0430\u043a_\u043f\u0440\u0438\u0437\u043e -0.14\nen_sevdi -0.14\nsevdi -0.14\nen -0.14\nsevdi_in -0.14\n28 -0.14\n\u043a\u043e\u0433\u0434\u0430_\u0442\u044b -0.14\n\u043d\u0430\u0441\u0447\u0435 -0.14\n\u043e\u043a\u0440\u0443\u0436 -0.14\n\u043e\u0445\u0440\u0430\u043d_\u0432\u044b\u0441\u0442\u0440 -0.14\n\u0440\u0430\u0437\u0432\u0438 -0.14\n\u043c\u0435\u043d\u044f\u044e -0.14\n\u043d\u0435\u0434\u0435\u043b_\u043f\u0440\u0438\u0445\u043e -0.14\n\u0432\u0438\u0434\u0443 -0.14\n\u0442\u0430\u043a\u0443\u044e -0.14\n\u043f\u043e\u0441\u0443\u0442_\u0430\u0440\u0435\u043d\u0434 -0.14\n\u043f\u043e\u0441\u0432\u044f_\u043f\u043e\u0441\u0443\u0442 -0.14\n\u043f\u043e\u0441\u0432\u044f -0.14\n\u043c\u0443\u0442\u044f\u0442_\u0434\u0430 -0.14\ndid -0.14\n10_block -0.14\n\u0441\u0435\u0440\u0432\u0435_\u043c\u043e\u043b\u0447\u0438 -0.14\n\u0435\u0441\u043b\u0438_\u0441\u0435\u0440\u0432\u0435 -0.14\n\u0434\u0435\u0442\u0435\u0439 -0.14\n\u0432\u043e\u0441\u044c\u043c 0.14\n\u0441\u043d\u0435\u0433\u043e -0.14\n\u043e\u043f\u0430\u0441\u043d_\u043c\u043e\u043f -0.14\n\u0441\u0430\u043c\u044b\u0439_\u043e\u043f\u0430\u0441\u043d -0.14\n\u043c\u043e\u043f_\u043c\u0430\u0439\u043d\u043a -0.14\n\u0441\u0434\u0435\u043b\u0430_\u043f\u0435\u0440\u0435\u0439 -0.14\n\u043f\u043e\u0439\u0434\u0443_\u0430\u0442\u0430\u043a\u043e -0.14\n\u043d\u0430\u0441\u0432\u0430_\u0431\u043e\u0436\u0435 -0.14\nbeen -0.14\n\u0435\u0434\u0435\u0442 -0.14\nany_numbe -0.14\n20_\u043c\u0438\u043d\u0443\u0442 -0.14\n\u0436\u0438\u0432\u043e\u0442 -0.14\n\u0443\u0441\u0442\u0440\u0430 -0.14\nwill -0.14\n\u044d\u043b\u0435\u044f -0.14\n\u043f\u0440\u0435\u0434\u043b_\u0432\u0441\u0442\u0440\u0435 -0.14\ntem -0.14\nele_tem -0.14\nexper_ncia -0.14\nexper -0.14\ntem_exper -0.14\nele -0.14\n\u0432\u044b\u043b\u0435\u0442 -0.14\n\u0437\u0430\u043a\u0430\u0442 -0.14\n\u043c\u043e\u044f -0.14\n\u043f\u043e\u0434\u0443\u043c -0.14\n\u0431\u043e\u0441\u0441\u0430 -0.14\n\u0434\u0430\u0439 -0.14\n\u043f\u0440\u043e\u0436\u0438_\u043e\u043f\u043b\u0430\u0447 -0.14\n\u0442\u043e_\u043f\u043e\u0436\u0430\u043b -0.14\n\u043f\u043e\u0436\u0430\u043b_\u043f\u043e\u0434\u043f\u0438 -0.14\n\u043c\u043e\u0439_\u043a\u0430\u043d\u0430\u043b -0.14\n\u0437\u0430_\u043e\u0431\u0440\u0430\u0442 -0.14\n\u0432\u0434\u0432\u043e\u0439_\u0437\u0430 -0.14\n\u0432\u0434\u0432\u043e\u0439 -0.14\n\u0443\u0440\u0430_\u0432\u0434\u0432\u043e\u0439 -0.14\n\u043d\u0430_\u0443\u0440\u0430 -0.14\n\u0443\u0440\u0430 -0.14\n\u0432\u0435\u0447\u0435\u0440_\u0442\u044b -0.14\n\u0440\u0443\u043a\u0430\u0445 -0.14\n\u043d\u043e\u0441 -0.14\n\u0431\u0435\u0440\u0435\u0442 -0.14\n\u0443\u0436\u0435_\u0441\u0434\u0430\u0435\u0442 -0.14\n\u043c\u043e\u0437\u0433_\u0443\u0436\u0435 -0.14\n\u043f\u0440\u0438 0.14\n\u043c\u0435\u0441\u044f\u0446_\u043d\u0430 -0.14\n\u043d\u0430_\u043e\u0441\u0432\u043e\u0431 -0.14\n\u0430\u044d\u043c -0.14\n\u0430\u044d\u043c_\u043a\u043e\u043b\u0435\u043d -0.14\n\u043f\u0440\u043e\u0447\u0438 -0.14\nbecau -0.14\n\u043d\u0435_\u0445\u043e\u0434\u0438\u0442 -0.14\n\u043f\u043e\u043c\u0435\u043d -0.14\n\u043f\u0430\u0440\u044b -0.14\n1_\u043e\u0433\u043e -0.14\n\u043f\u0440\u043e\u0448\u0435_\u043c\u0435\u0441\u044f\u0446 -0.14\n\u043b\u043e\u0441\u043a\u0443_\u043f\u0440\u043e\u0448\u0435 -0.14\n\u043b\u043e\u0441\u043a\u0443 -0.14\n\u0431\u0430\u0442\u0430\u0440 -0.14\n\u0432\u0441\u0435\u0433\u0434_\u043c\u043e\u043d\u0438\u0442 -0.14\n\u0437\u0430\u0440\u044f\u0434_\u0431\u0430\u0442\u0430\u0440 -0.14\n\u043c\u043e\u043d\u0438\u0442_\u0437\u0430\u0440\u044f\u0434 -0.14\n\u0443\u0445\u043e\u0436\u0443_\u043e\u0442 -0.14\n\u043e\u0442_\u0441\u0432\u044f\u0437\u043a -0.14\n\u0441\u0432\u044f\u0437\u043a -0.14\n\u0440\u0443\u0447\u043a\u0438 -0.14\n\u043e\u0441\u0442\u0440\u043e -0.14\nget_look -0.13\n\u0437\u0430_\u043f\u043e\u043b\u0433\u043e -0.13\n\u043f\u043e\u043b\u0433\u043e_\u043d\u0430\u0440\u0443\u0448 -0.13\n\u0438\u043d\u0441\u043f\u0435_\u0432\u043f\u0435\u0440\u0432 -0.13\n\u0431\u0438\u0431\u043b\u0438 -0.13\n\u043d\u0438\u043a\u0442\u043e_\u043d\u0435 -0.13\nany_more -0.13\nmore_block -0.13\n\u0432\u0435\u0440\u043d\u0438 -0.13\n\u043f\u0438\u0448\u0438_\u043a\u043e\u043c\u043c\u0435 -0.13\n\u0434\u0432\u043e\u0439\u043d_\u044d\u043b\u0438\u043a\u0441 -0.13\n\u0437\u0430\u0439\u043c\u0435 -0.13\n\u043e\u0442\u043a\u043b\u044e_\u043e\u043f\u0442\u0438\u043c -0.13\n\u0432\u043e_\u0432\u0435\u0441\u044c -0.13\n\u0432\u0435\u0441\u044c_\u044d\u043a\u0440\u0430\u043d -0.13\n\u043e\u043f\u0442\u0438\u043c_\u0432\u043e -0.13\n\u043f\u0430\u043d\u0446\u0438 -0.13\n\u043f\u0440\u0438\u0447\u0435 -0.13\n\u0430\u043a\u0442\u0438\u0432_\u0441\u0442\u0430\u0431\u0438 -0.13\n\u0441\u0442\u0430\u0440\u0430 -0.13\n\u0442\u043e\u043d\u043d\u044b -0.13\n\u043f\u0440\u043e\u0431\u043a_\u0442\u0435\u043c\u043d\u0435 -0.13\n\u0442\u0435\u043c\u043d\u0435 -0.13\n\u0431\u0443\u0434\u0438\u043b -0.13\n\u0431\u0443\u0434\u0438\u043b_\u0441\u0442\u043e\u0438\u0442 -0.13\n\u0432\u0441\u0435_\u0442\u0430\u043a\u0438 -0.13\n\u0438\u0433\u0440\u0435 -0.13\n\u0434\u043b\u044f 0.13\n\u0433\u043e\u0440\u0430\u0437 -0.13\n\u043b\u0438\u0447\u043d\u043e -0.13\n\u043e\u0431\u043b\u0430\u0434 -0.13\n\u043d\u0430_\u0434\u0438\u0435\u0442\u0435 -0.13\n\u0434\u0438\u0435\u0442\u0435_\u0448\u043b\u0430\u043d\u0433 -0.13\n\u0434\u0438\u0435\u0442\u0435 -0.13\n\u0447\u0435\u0440\u043d\u043e -0.13\n\u043d\u0443\u0436\u0435\u043d -0.13\n\u043c\u0430\u043a\u0441\u0438_\u0431\u044b\u0441\u0442\u0440 -0.13\n\u0432\u044b\u0434\u0430\u043b_\u043f\u043e\u0441\u0430\u0434 -0.13\n\u043d\u0430_\u0441\u0442\u043e\u0439\u043a -0.13\n\u0442\u0430\u043b\u043e\u043d_\u043d\u0430 -0.13\n\u0432\u044b\u0434\u0430\u043b -0.13\n\u0441\u0442\u043e\u0439\u043a_\u0440\u0435\u0433\u0438\u0441 -0.13\n\u043f\u043e\u0441\u0430\u0434_\u0442\u0430\u043b\u043e\u043d -0.13\n\u0442\u0430\u043b\u043e\u043d -0.13\n\u043f\u0440\u0438\u043a\u043e -0.13\n\u0441\u043b\u0435\u0434\u0443_\u0442\u0435\u0441\u0442 -0.13\n\u0437\u0430\u043a\u0430\u0437_\u043a\u043e\u0442\u043e\u0440 -0.13\n\u0441\u0442\u0430\u043b\u0430 -0.13\nsir -0.13\n\u043d\u043e\u0432\u043e\u0439 -0.13\n\u0436\u0438\u0432\u043e\u0439 -0.13\nyap_yosun -0.13\nimplo -0.13\nyosun -0.13\nimplo_yap -0.13\n\u043f\u0440\u043e\u0439\u0434 -0.13\n\u043c\u043e\u0436\u0435\u0448_\u0432\u0440\u0443\u0431\u0430 0.13\n\u0447\u0442\u043e_\u0437\u0430 -0.13\nll -0.13\n\u0447\u0430\u0439 -0.13\n\u0440\u0443\u043a\u0438 -0.13\n\u0431\u0443\u0440\u0433\u0435 -0.13\n\u0441\u043e\u0431\u0438\u0440_\u0431\u0443\u0440\u0433\u0435 -0.13\n\u0430\u043d\u0430\u043b\u0438 -0.13\n\u0434\u043d\u043e -0.13\n\u043f\u0440\u0435\u043a\u0440 -0.13\n\u043d\u0443_\u0437\u0430 -0.13\n\u0437\u0430_\u0440\u0430\u0437\u0440\u0430 -0.13\n\u0434\u043e\u0431\u044b\u0432_\u043a\u0443\u0447\u0443 -0.13\n\u043a\u0443\u0447\u0443_\u0430\u043b\u043c\u0430\u0437 -0.13\n\u0433\u0432\u043e\u0437\u0434_\u043f\u043e\u043b\u043e\u0441 -0.13\n\u0433\u0432\u043e\u0437\u0434 -0.13\n\u043e\u0442\u0431\u0440\u0430 -0.13\n\u0448\u0430\u0445 -0.13\n\u0440\u0430\u043d\u043e -0.13\n\u043c\u043e\u0434\u043e\u043c -0.13\n\u044d\u0442\u0438\u043c_\u043c\u043e\u0434\u043e\u043c -0.13\n\u043e\u0431\u0449\u0435\u043c -0.13\n\u0443\u0442\u0440\u043e -0.13\n\u0434\u043e\u0447\u044c -0.13\n\u0434\u043e\u0447\u044c_\u043c\u043e\u0435\u0439 -0.13\n\u0431\u0430\u0431\u043a\u0438 -0.13\n\u043c\u043e\u0435\u0439_\u0431\u0430\u0431\u043a\u0438 -0.13\n\u0431\u043b\u044f\u0434\u044c_\u0445\u043e\u0433\u0432\u0430 -0.13\n\u0441\u0442\u0443\u0434\u0435_\u0443\u0447\u0430\u0442\u0441 -0.13\n\u043a\u0438\u0442\u0430\u0435_\u0441\u0442\u0443\u0434\u0435 -0.13\n\u043d\u0430\u0441\u0442\u043e_\u0431\u043b\u044f\u0434\u044c -0.13\n\u0443\u0447\u0430\u0442\u0441_\u043d\u0430\u0441\u0442\u043e -0.13\n\u0445\u043e\u0433\u0432\u0430 -0.13\n\u0443\u0447\u0430\u0442\u0441 -0.13\n\u043a\u0438\u0442\u0430\u0435 -0.13\n\u0433\u043b\u0430\u0437\u043e -0.13\n\u0431\u043e\u043b\u044c\u0448_\u0447\u0435\u043c -0.13\n\u043a\u0443\u0445\u043d\u0438 -0.13\n\u043f\u0435\u0441\u043a\u0430 -0.13\nthis_is -0.13\nvery -0.13\nam -0.13\n\u0433\u043e\u043b\u043e\u0441 -0.13\n\u0447\u0435\u043c\u043e\u0434 -0.13\n\u043a\u0440\u0430\u0441\u043a -0.13\n\u0437\u0430_\u043d\u0438\u043c -0.13\n\u0447\u0435\u0433\u043e_\u0448\u0430\u043d\u044c\u043a -0.13\n\u0448\u0430\u043d\u044c\u043a -0.13\n\u0440\u0435\u0433\u0435\u043d -0.13\n\u0441\u0435\u0440\u0434\u0435 -0.13\nas -0.13\n\u0437\u0438\u0433\u0437\u0430 -0.13\n\u0438\u0441\u043f\u044b\u0442 -0.13\n\u0432\u0430\u043d\u043d\u043e -0.13\n\u0432\u0441\u0442\u0440\u0435_\u043a\u0430\u0437\u044b -0.13\n\u0433\u043e\u0434_\u043b\u043e\u0448\u0430\u0434 -0.13\n\u043b\u043e\u0448\u0430\u0434 -0.13\n\u043b\u043e\u0448\u0430\u0434_\u0432\u0441\u0442\u0440\u0435 -0.13\n\u043b\u0443\u0442\u0430\u0439_\u0441\u043a\u0438\u043d\u044b 0.13\n\u0443\u043c\u043d\u044b\u0435 -0.13\n\u0441\u0430\u043c\u044b\u0435_\u0443\u043c\u043d\u044b\u0435 -0.13\n55 -0.13\n\u0431\u0430\u043d\u043d\u0435 -0.13\n\u0431\u0430\u043d\u043d\u0435_55 -0.13\n\u0434\u0438\u0437\u0430\u0439_\u0431\u0430\u043d\u043d\u0435 -0.13\nhave -0.13\n\u0443\u0431\u0438\u0442\u044c -0.13\nsomet_rando -0.13\n\u0441\u0442\u0430\u0440\u044b_\u043f\u0440\u043e\u0432\u0435 -0.13\n\u0434\u043e\u0441\u0442\u0443_\u0434\u043b\u044f -0.13\n\u0434\u043b\u044f_\u0438\u0441\u0441\u043b\u0435 -0.13\n\u0432\u0435\u0434\u044c_\u0434\u043e\u0441\u0442\u0443 -0.13\n18 -0.13\n\u0431\u043e\u043b\u0435\u0435_\u0447\u0435\u043c -0.13\n\u0434\u043b\u044f_\u043d\u0438\u0434\u0435\u0440 -0.13\n\u043d\u0438\u0434\u0435\u0440_\u043a\u0430\u0439\u043b\u043c -0.13\n\u043a\u0430\u0439\u043b\u043c -0.13\n\u0432\u0441\u0442\u0440\u0435_\u043d\u0430\u0435\u0434\u0438 -0.13\n\u043d\u0430\u0435\u0434\u0438 -0.13\n\u0437\u0430\u043a\u0443\u0441 -0.13\n\u043b\u0443\u0447\u043a\u043e -0.13\n\u043d\u0430\u0441_\u043f\u0438\u0440\u043e\u0433 -0.13\n\u043d\u0430_\u0437\u0430\u043a\u0443\u0441 -0.13\n\u0437\u0430\u043a\u0443\u0441_\u043d\u0430\u0441 -0.13\n\u043f\u0438\u0440\u043e\u0433_\u043b\u0443\u0447\u043a\u043e -0.13\nnaber -0.13\niyi_misin -0.13\nnaber_iyi -0.13\noh -0.13\n\u043f\u043e_\u0441\u043b\u043e\u044f\u043c -0.13\nsudde -0.13\n\u043f\u0440\u044f\u043c\u043e_\u043d\u0430 -0.13\n\u0442\u0432\u043e\u0439 0.13\n\u043f\u043e\u0442\u0435\u043d -0.13\n\u0442\u0435\u0440\u044f\u043b -0.13\n\u0441\u043e\u0433\u043b\u0430 -0.13\n\u0442\u044b_\u0445\u0432\u0430\u0442\u0430 -0.13\n\u0443\u0434\u0430\u0440\u0438 -0.13\nto_be -0.13\nsophi_sophi -0.13\n\u043d\u0438\u0445_\u0440\u0435\u043c\u043e\u043d -0.13\n\u0434\u0435\u043b\u0430\u044e_\u043d\u0438\u0445 -0.13\n\u043f\u0440\u043e\u0434\u0430_\u0434\u0435\u043b\u0430\u044e -0.13\n\u0438\u0433\u0440\u043e\u043a_\u0431\u0435\u0441\u043f\u043b -0.13\n\u0441\u0442\u0430\u043a -0.13\n\u043d\u0430_\u0440\u0430\u0441\u0441\u0442 -0.13\n\u043a\u043b\u0430\u0441\u0441 -0.13\n\u0443\u0441\u0442\u0430\u043b_\u043f\u0440\u043e\u0439\u0434 -0.13\n\u043b\u0435\u0442\u0438\u0442 -0.13\n\u043e\u043f\u0440\u0435\u0434 -0.13\n\u0432\u0435\u043d\u0442_\u0437\u0430 -0.13\n\u0441\u043f\u0443\u0441\u043a_\u0432\u0435\u043d\u0442 -0.13\n\u0437\u0430_\u0433\u043e\u0440\u0441\u0442 -0.13\n\u0440\u043e\u0437 -0.13\n\u0432\u0438\u0437\u0435\u0440_\u0440\u043e\u0437 -0.13\n\u0433\u043e\u0440\u0441\u0442_\u0432\u0438\u0437\u0435\u0440 -0.13\n\u0432\u0435\u043d\u0442 -0.13\n\u0444\u043e\u043d\u0430\u0440_\u0441\u0432\u0435\u0442\u0438 -0.13\n\u0440\u0438\u043a_\u0434\u043e\u0441\u0442\u0430 -0.13\n\u0444\u043e\u043d\u0430\u0440 -0.13\n\u043d\u0430_\u0434\u043e\u0440\u043e\u0436 -0.13\n\u0434\u043e\u0441\u0442\u0430_\u0444\u043e\u043d\u0430\u0440 -0.13\n\u0441\u0432\u0435\u0442\u0438_\u043d\u0430 -0.13\n\u0442\u0430\u043a\u043e\u043c -0.13\n\u0431\u0430\u0437\u044b -0.13\n\u043b\u0430\u043c\u043f\u043e -0.13\n\u0438\u0437_\u044d\u0442\u043e\u0433\u043e -0.13\n\u0440\u0430\u0437\u0433\u043e -0.13\n\u0437\u0430\u0440\u0430\u0431_\u043e\u0447\u0435\u043d\u044c -0.13\n\u0434\u0430\u0436\u0435_\u043d\u0435\u043f\u043b\u043e -0.13\n\u043e\u0447\u0435\u043d\u044c_\u0434\u0430\u0436\u0435 -0.13\n\u0430\u043a\u0442\u0438\u0432_\u043c\u0430\u0439\u043d\u043a 0.13\n\u043c\u0430\u0439\u043d\u043a_\u0433\u0430\u0440\u0430\u043d 0.13\n\u0433\u0430\u0440\u0430\u043d_\u043c\u043e\u0436\u043d\u043e 0.13\n\u0444\u0438\u0448\u043a\u0438_\u043a\u043e\u0442\u043e\u0440 0.13\n\u0443\u0448\u043b\u043e_\u043f\u043e\u0447\u0442\u0438 -0.13\n\u043f\u043e\u0447\u0442\u0438_4 -0.13\n\u043f\u0440\u043e\u0431\u043b_\u0443\u0448\u043b\u043e -0.13\n\u0443\u0448\u043b\u043e -0.13\n\u0431\u0435\u0441\u043f\u043e -0.13\nthose -0.13\ntwo_diffe -0.13\nthose_two -0.13\nsmash_toget -0.13\ntoget -0.13\ndiffe -0.13\ndiffe_infin -0.13\ntoget_those -0.13\nsmash -0.13\n\u043a\u0430\u0440\u0442\u0430_\u0434\u043b\u044f -0.13\n\u044f\u0432\u043b\u044f\u044e_\u043e\u0441\u043d\u043e\u0432 -0.13\n\u043e\u0441\u043d\u043e\u0432_\u043a\u0430\u0440\u0442\u0430 -0.13\nin_place -0.13\nplace -0.13\nevet_aaa -0.13\n\u0434\u044d\u043d -0.13\n\u043e\u0434\u043d\u043e\u043a_\u0441\u043f\u0440\u0430\u0448 -0.13\n\u0442\u0430\u043a_\u0432\u043e\u0442 -0.13\nyou_are -0.13\n\u0443\u043f\u043e\u043c\u0438_\u0442\u0430\u043a\u043e\u0435 -0.13\n\u0443\u043f\u043e\u043c\u0438 -0.13\n\u0442\u043e\u0436\u0435_\u0443\u043f\u043e\u043c\u0438 -0.13\n\u0436\u0435_\u043d\u0430 -0.13\n\u043c\u0430\u0440\u043a\u0435_\u0442\u043e\u0436\u0435 -0.13\n\u0441\u043f\u043e\u043a\u043e_\u0441\u043f\u043e\u043a\u043e -0.13\n3_\u0431\u043b\u043e\u043a\u0430 -0.13\n\u0441\u043e\u0432\u0435\u0442 -0.13\n\u044d\u0442\u0443 -0.13\n\u043a\u043e\u0440\u043e\u0432 -0.13\n\u0444\u0438\u043b\u044c\u0442 -0.13\n\u043f\u0440\u043e\u0441\u043c_\u0431\u043e\u043b\u044c\u0448 -0.13\n\u0438\u043d\u0432\u0435\u043d -0.13\n\u043f\u043e_\u0440\u0430\u0437\u043d\u043e -0.13\n\u043e\u0442_\u043a\u0430\u043a\u0438\u0445 -0.13\n\u0441\u0442\u0440\u043e\u0438_\u0438\u043d\u0441\u0442\u0440 -0.13\n\u043b\u0443\u0447\u0448\u0438_\u0441\u0442\u0440\u043e\u0438 -0.13\n\u0432\u043e\u0437\u043c\u043e_\u043b\u0443\u0447\u0448\u0438 -0.13\n\u0438\u043d\u0441\u0442\u0440_\u0438\u0433\u0440\u0435 -0.13\n32 -0.13\n\u0434\u0436\u043e\u043a\u0435_\u043d\u0430 -0.13\n\u0434\u0436\u043e\u043a\u0435 -0.13\n\u043d\u0430_\u0432\u044b\u0431\u043e\u0440 -0.13\n\u043b\u0435\u0441\u0430 -0.13\n\u043e\u0431\u043d\u0438\u043c_\u0441\u043c\u0435\u044e\u0442 -0.13\n\u043e\u0431\u043d\u0438\u043c -0.13\n\u0441\u043c\u0435\u044e\u0442 -0.13\n7_340 -0.13\n340 -0.13\n\u043c\u0438\u0440\u043e\u043c -0.13\n\u0434\u0438\u0430\u043d\u0430_\u0434\u0438\u0430\u043d\u043a -0.13\n\u0434\u0438_\u0445\u0430 -0.13\n\u0434\u0438\u0430\u043d\u0430 -0.13\n\u0434\u0438 -0.13\n\u0434\u0438\u0430\u043d\u043a_\u0434\u0438 -0.13\n\u0434\u0438\u0430\u043d\u043a -0.13\n\u043a\u0438\u043b\u043e\u0433 -0.13\n\u043a\u0438\u043b\u043e\u0433_\u043c\u0430\u0441\u043b\u043e -0.13\n\u043d\u0430_\u043a\u0438\u043b\u043e\u0433 -0.13\n\u043c\u0430\u0441\u043b\u043e_\u0442\u0435\u043b\u0430 -0.13\n", "\u0438\u043d\u0432\u0430\u043b -0.13\n\u0432\u043e\u0437\u0432\u0440_\u0430\u0434 -0.13\n\u0432\u044b\u043a\u0430\u043f_\u043a\u0440\u0430\u044f -0.13\n\u0447\u0435\u043b\u043e\u0432_\u043e\u0431\u0430\u043d\u043a -0.13\n\u043e\u0431\u0430\u043d\u043a -0.13\n\u043a\u0438\u0434\u0430\u0435 -0.13\nhour -0.13\nisn -0.13\non_occas -0.13\ndrop_items -0.13\nand_drop -0.13\nitems_on -0.13\noccas -0.13\nitems -0.13\n\u043f\u043e\u043b\u0443\u0447_\u043d\u0430\u043b\u043e\u0433 -0.13\n\u043e\u0442\u043a\u0440\u043e -0.13\nexcus_my -0.13\nexcus -0.13\npleas_excus -0.13\nmy_voice -0.13\n\u043d\u0430\u0441\u0447\u0435_\u043d\u0435\u0440\u0430\u0442 -0.13\n\u043d\u0435\u0440\u0430\u0442 -0.13\n\u0433\u043b\u043e\u0442\u043e -0.13\n\u043c\u0435\u0442\u0430\u043b -0.13\n\u0432\u0430\u0448\u0430 -0.13\n\u044d\u0442\u043e\u0442_\u043c\u043e\u043c\u0435\u043d -0.13\n\u043f\u043e\u043d\u0430\u0434 -0.13\n\u043b\u044e\u0431\u0438\u0448 0.13\n\u043b\u044e\u043a\u0441 0.13\n\u043b\u044e\u043a\u0441_\u0442\u043e\u0433\u0434\u0430 0.13\n\u0431\u0443\u0434\u0435\u043c_\u0437\u0430\u043c\u0438\u0440 0.13\n\u0437\u0430\u043c\u0438\u0440_\u043b\u044e\u0431\u0438\u0448 0.13\n\u043b\u044e\u0431\u0438\u0448_\u043b\u044e\u043a\u0441 0.13\n\u0432\u043a\u0443\u0441\u043d -0.13\n200_bucks -0.13\nbucks -0.13\n\u0432\u044b\u0439\u0442\u0438 -0.13\n\u043e\u0433\u0440\u0430\u043d_\u043c\u0438\u043b\u043b\u0438 0.13\n\u0441\u043f\u0438\u0441\u043a_\u043e\u0433\u0440\u0430\u043d 0.13\naway -0.13\n\u0440\u0435\u0434\u0441\u0442 -0.13\n\u0434\u0430\u043d\u043d\u044b_\u044d\u043a\u0441\u043f\u043e -0.13\n\u0432\u0430\u0448\u0438\u0445 -0.13\n\u0444\u0438\u043e\u043b\u0435 -0.13\n\u0432\u0441\u0435\u0433\u0434_\u0431\u0443\u0434\u0435\u0442 -0.13\n\u0432\u043d\u043e\u0441\u0438 -0.13\n\u043e\u0431\u044b\u0441\u043a -0.13\n\u0437\u0430\u0441\u0447\u0438 -0.13\n\u0441\u043f\u043e\u0441\u043e_\u0441\u0434\u0435\u043b\u0430 -0.13\n\u043f\u0430\u0440\u0442\u0438_\u0433\u0432\u043e\u0437\u0434 -0.13\n\u043b\u0443\u0447\u0448\u0438_\u0441\u043f\u043e\u0441\u043e -0.13\n\u0431\u043e\u043b\u044c\u0448_\u043f\u0430\u0440\u0442\u0438 -0.13\n\u0441\u0434\u0435\u043b\u0430_\u0431\u043e\u043b\u044c\u0448 -0.13\n\u0447\u0430\u0439\u043d\u0438 -0.13\n\u043f\u043e\u043b\u0443\u0442 -0.13\nrando_numbe -0.12\n\u0442\u0430_\u0442\u0430 -0.12\nthe 0.12\n31 -0.12\n\u0441\u0434\u0435\u043b\u0430_\u0434\u043b\u044f -0.12\n\u0434\u043b\u044f_\u0434\u043e\u043a\u0442\u043e -0.12\n\u0434\u043e\u043d\u0430\u0442_\u0432\u0438\u043a\u0442\u043e -0.12\n\u0432\u0438\u043a\u0442\u043e_\u0432\u043e\u043f\u0440\u043e -0.12\n\u0432\u0441\u0435_\u0430\u0442\u0430\u043a\u0438 -0.12\n\u0434\u0435\u0444\u044b\u0432_\u0432\u0441\u0435 -0.12\n\u0430\u0442\u0430\u043a\u0438 -0.12\n\u0434\u0435\u0444\u044b\u0432 -0.12\n\u0432\u043e\u0434\u0430_\u0441\u043e\u0432\u0435\u0440 -0.12\n\u0441\u043e\u0432\u0435\u0440_\u0431\u0435\u0437\u043e\u043f -0.12\n\u043f\u043e\u0434\u0432\u0430_\u0432\u0438\u0442\u0440\u0438 -0.12\n\u043f\u0435\u0440\u0435\u0438 -0.12\n\u0437\u0430\u0442\u0435\u043c_\u043f\u043e\u0441\u0442\u0430 -0.12\n\u043e\u043f\u043b\u0430\u0447_\u0437\u0430\u0440\u0430\u043d -0.12\n\u0441\u0430\u043b\u043e -0.12\n\u043c\u0435\u043d\u044f\u0442 -0.12\n\u0430\u0445 -0.12\n\u0430\u0445_\u0442\u043e\u0447\u043d\u043e -0.12\n\u0441\u0438\u0434\u0438\u0448_\u0437\u0430 -0.12\n\u0437\u0430_\u043a\u043e\u043c\u043f\u044c -0.12\n\u0442\u044b_\u0441\u0438\u0434\u0438\u0448 -0.12\n\u0441\u0438\u0434\u0438\u0448 -0.12\n\u0434\u0440\u0443\u0433\u0438_\u0431\u0440\u0430\u043a\u043e -0.12\n\u0431\u0440\u0430\u043a\u043e -0.12\n\u043c\u0438\u0441\u043a\u0430_\u0432\u044b\u0433\u043b\u044f -0.12\n\u0432\u044b\u0433\u043b\u044f_\u0442\u0430\u043a\u043e\u0439 -0.12\n\u0440\u0438\u0441\u0430 -0.12\n\u0432\u0435\u0434\u044c_\u0431\u0435\u0437 -0.12\n\u0442\u0430\u043a\u043e\u0439_\u0433\u043e\u043b\u043e\u0439 -0.12\n\u0440\u0438\u0441\u0430_\u043c\u0438\u0441\u043a\u0430 -0.12\n\u0431\u0435\u0437_\u0440\u0438\u0441\u0430 -0.12\n\u0433\u043e\u043b\u043e\u0439 -0.12\n\u0431\u0435\u0436\u0438\u0442 -0.12\n\u043d\u0430_1 -0.12\n\u0441\u043b\u0443\u0447\u0430_\u043e\u0442\u043a\u0440\u044b -0.12\n\u043f\u0440\u043e_\u0444\u0443\u0440\u0438\u0438 -0.12\n\u043e\u0442\u043a\u0440\u044b_\u0432\u0438\u0434\u0435\u043e -0.12\n\u0432\u0438\u0434\u0435\u043e_\u043f\u0440\u043e -0.12\n\u043f\u043e\u0434\u043f\u0438_\u0435\u0435 -0.12\n\u043f\u043e\u043a\u0430\u0437 -0.12\n\u0432\u044b\u0441\u043e\u0442 -0.12\npoint -0.12\n\u043e\u043f\u044b\u0442\u0430_\u043a\u0430\u0436\u0434\u043e -0.12\n\u043f\u044f\u0442\u044c_\u043e\u043f\u044b\u0442\u0430 -0.12\n\u043f\u043e_\u043f\u044f\u0442\u044c -0.12\n\u0431\u0435\u0437_\u0448\u0438\u043d\u0433\u0435 -0.12\n\u0447\u0438\u043f_\u043b\u043e\u043c\u0430\u0439 -0.12\n\u043b\u043e\u043c\u0430\u0439_\u0447\u0438\u043f -0.12\n\u0431\u043e\u043b\u0442\u0430 -0.12\n\u043f\u043e\u0441\u044b\u043b -0.12\n\u043f\u0440\u0438\u0445\u043e_\u043f\u043e\u0441\u044b\u043b -0.12\n\u0434\u0440\u0430\u0442\u044c -0.12\nsecon -0.12\n\u0438\u0433\u0440\u0430 0.12\n\u0432\u043c\u0435\u0441\u0442_\u044d\u0442\u043e\u0433\u043e -0.12\n\u0430\u0432\u0441\u0442\u0440 -0.12\n\u0440\u0435\u0433\u0443\u043b -0.12\n\u043f\u043e\u0441\u043b\u0435_\u043f\u043e\u043b\u0443\u0442 -0.12\n\u0431\u0435\u0441\u043f\u043b_\u0442\u0435\u0447\u0435\u043d -0.12\n\u0434\u0430\u0432\u0430\u043b_\u0431\u0435\u0441\u043f\u043b -0.12\n\u043f\u043e\u043b\u0443\u0442_\u043b\u0435\u0442 -0.12\n\u0442\u0435\u0447\u0435\u043d_\u043f\u043e\u0441\u043b\u0435 -0.12\n\u043a\u043e\u0442\u043e\u0440_\u0434\u0430\u0432\u0430\u043b -0.12\n\u0438\u0437\u043d\u0443\u0442_\u0441\u043b\u044b\u0448\u0435 0.12\n\u0431\u0440\u0430\u0442\u0430_\u043e\u0442\u043a\u0440\u044b 0.12\n\u0441\u043b\u044b\u0448\u0435_\u0433\u043e\u043b\u043e\u0441 0.12\n\u0433\u043e\u043b\u043e\u0441_\u0431\u0440\u0430\u0442\u0430 0.12\n\u0433\u0434\u0435_\u0445\u0432\u0430\u0442\u0430 -0.12\n\u0440\u0430\u0431\u043e\u0442_\u043c\u0430\u043a\u0441\u0438 -0.12\n\u0438\u043c\u0435\u0439\u0442_\u0432\u0438\u0434\u0443 -0.12\n\u0438\u043c\u0435\u0439\u0442 -0.12\n\u0441\u043b\u0430\u0431\u043e_\u043d\u043e\u0443\u0442\u0431 -0.12\n\u043d\u0430_\u0441\u043b\u0430\u0431\u043e -0.12\n\u043a\u0430\u043a\u043e\u043c -0.12\n\u0441\u0440\u0435\u0434\u043d_\u0437\u0430\u043a\u0430\u0437 -0.12\n\u0448\u0438\u043d\u0430 -0.12\n\u0442\u043e\u0447\u0435\u043a_\u0432\u044b\u0448\u043b\u043e -0.12\n\u0441\u0442\u043e\u043b\u044c_\u0442\u043e\u0447\u0435\u043a -0.12\n\u043a\u043e\u043d\u0435\u0447_\u043d\u0430\u0441\u0432\u0430 -0.12\n\u043f\u0440\u0438\u043b\u043e_\u0432\u043d\u043e\u0441\u0438 -0.12\n\u0440\u0430\u0437\u0440\u0435_\u044d\u0442\u043e\u043c\u0443 -0.12\n\u044d\u0442\u043e\u043c\u0443_\u043f\u0440\u0438\u043b\u043e -0.12\n\u043d\u0430\u0441_\u043a\u043e\u043d\u0442\u0440 -0.12\n\u0442\u0440\u0438_\u0447\u0435\u0440\u0435\u043f -0.12\n\u043f\u043e\u0437\u0430\u0434 -0.12\n\u043d\u0438\u0445_\u0443\u043b\u0443\u0447\u0448 -0.12\n\u0443\u043b\u0443\u0447\u0448_\u043c\u0438\u043a\u0440\u043e -0.12\neasy -0.12\n\u043f\u043e\u043a\u0430\u0437_\u0444\u043e\u0442\u043e\u0433 -0.12\n\u0434\u043e\u0441\u0442\u0430_\u043f\u0430\u043a\u0435\u0442 -0.12\n\u043e\u043a\u0435\u0430\u043d -0.12\n\u0434\u0440\u0443\u0433\u0430_\u043e\u0441\u0432\u043e\u0431 -0.12\n\u0432\u0438\u0434\u0438\u043c_\u0432\u044b\u043f\u0430\u043b -0.12\n\u0432\u044b\u043f\u0430\u043b -0.12\nliter -0.12\n\u0432\u043d\u0443\u0442\u0440_\u043e\u0441\u0442\u0430\u044e -0.12\n\u043e\u0441\u0442\u0430\u044e_\u043f\u0435\u0440\u0435\u043f -0.12\n\u0441\u043e\u043b\u0434\u0430 -0.12\n\u0441\u043d\u0435\u0436\u043a -0.12\n\u0431\u0435\u0437_\u0440\u044b\u0432\u043a\u043e -0.12\n\u043f\u043b\u0430\u0432\u043d_\u0431\u0435\u0437 -0.12\n\u0440\u044b\u0432\u043a\u043e -0.12\n\u0447\u0443\u0436\u0443\u044e -0.12\n\u0432\u0441\u0435_\u043f\u043b\u0430\u0432\u043d -0.12\n\u0447\u0443\u0436\u0443\u044e_\u0431\u0430\u0437\u0443 -0.12\n\u0431\u0430\u0437\u0443_\u0432\u0441\u0435 -0.12\n\u0440\u0430\u0441\u0441\u043c_\u0447\u0443\u0436\u0443\u044e -0.12\ngift -0.12\n\u043e\u0434\u043d\u0438 -0.12\n\u043a\u0440\u0443\u0433\u043e_\u043e\u0434\u043d\u0438 -0.12\n\u043e\u0434\u043d\u0438_\u0444\u0440\u0438\u0442\u044b -0.12\n\u0433\u0440\u043e\u043c\u043e_\u0431\u044c\u0435\u0442 -0.12\n\u0431\u044c\u0435\u0442_\u043c\u043e\u043b\u043d\u0438 -0.12\n\u0432\u043f\u043d_\u0431\u0435\u0437 0.12\n\u0430\u043f\u043f\u0430\u0440 -0.12\n\u043f\u0440\u043e\u0432\u043e_\u043d\u0430 -0.12\n\u0430\u043f\u043f\u0430\u0440_\u043d\u0430 -0.12\n\u043d\u0430_\u043f\u0440\u043e\u0432\u043e -0.12\n\u043c\u043c -0.12\n\u044d\u0442\u043e\u0433\u043e_\u043c\u043e\u0436\u0435\u043c -0.12\n\u0441\u0443\u0442\u043e\u0447 -0.12\n40\u043c\u0433 -0.12\n\u043b\u0430\u0432\u044b -0.12\n\u0432\u0435\u0447\u043d\u043e -0.12\n\u0446\u0435\u043b\u0443\u044e_\u0432\u0435\u0447\u043d\u043e -0.12\n\u043e\u0434\u043e\u0431\u0440_\u0432\u0435\u0437\u0434\u0435 -0.12\n\u0432\u0435\u0437\u0434\u0435_\u043f\u043e -0.12\n\u0432\u0441\u043f\u043e\u043c -0.12\n\u0440\u043e\u0434\u043d\u044b -0.12\n\u043d\u0430\u043f\u0438\u0442_\u0442\u044f\u0436\u0435\u043b -0.12\n\u043f\u043e\u0445\u043c\u0435 -0.12\n\u0442\u044f\u0436\u0435\u043b_\u043f\u043e\u0445\u043c\u0435 -0.12\n\u043a\u0430\u043a\u0438\u0445_\u043d\u0430\u043f\u0438\u0442 -0.12\ngood_fun -0.12\nnight_for -0.12\nfun -0.12\nfor_good -0.12\n\u043f\u0440\u043e\u0433\u0443 -0.12\nthe_car -0.12\nmy_stren -0.12\nlost_all -0.12\nstren_in -0.12\nstren -0.12\nall_my -0.12\ncar -0.12\nlost -0.12\nsudde_lost -0.12\n\u043a\u0438\u0448\u0435\u0447_\u043c\u0438\u043a\u0440\u043e -0.12\n\u043a\u0438\u0448\u0435\u0447 -0.12\n\u043e\u0434\u043d\u043e\u0432 -0.12\n\u0433\u043e\u0440\u043c\u043e -0.12\n\u0432\u0435\u0441 -0.12\n\u0432\u0435\u0441_\u0433\u043e\u0440\u043c\u043e -0.12\n\u043b\u0438\u0448\u043d\u0438_\u0432\u0435\u0441 -0.12\n\u043e\u0433\u043d\u0435\u043c_\u0442\u0443\u0440\u0435\u043b -0.12\n\u043f\u043e_13 -0.12\n\u0442\u0443\u0440\u0435\u043b -0.12\n\u0442\u0443\u0440\u0435\u043b_\u043f\u043e -0.12\n\u043f\u0435\u0441\u043e\u043a -0.12\n\u0430\u043a\u0442\u0438\u0432_\u043b\u043e\u0432\u0443\u0448 -0.12\n\u043d\u0430\u043f\u043e\u043b -0.12\nbreat_fire -0.12\nfurna -0.12\nbreat -0.12\nfire -0.12\nfurna_breat -0.12\n\u043b\u0435\u0432 -0.12\ntamam -0.12\nne_yap -0.12\ntamam_ne -0.12\nyap_yon -0.12\nne -0.12\nyon -0.12\ngecel_iyi -0.12\niyi_gecel -0.12\ngecel -0.12\n\u043f\u043e_\u043f\u0440\u0435\u0436\u043d -0.12\ndonke -0.12\n\u0442\u0440\u0435\u0441\u043a_\u043a\u0440\u0430\u0441\u043d -0.12\n\u043b\u0430\u043c\u043f\u043e_\u043d\u0430 -0.12\n\u0442\u0440\u0435\u0441\u043a -0.12\n\u043a\u0440\u0430\u0441\u043d_\u043b\u0430\u043c\u043f\u043e -0.12\n\u0447\u0435\u0440\u0442 -0.12\n\u0440\u043e\u0432 -0.12\n\u0438\u0441\u043a\u0440\u0435 -0.12\n\u0433\u043e\u0440\u0438\u0442 -0.12\n\u043f\u043e\u043d\u044f\u043b_\u043f\u043e\u043d\u044f\u043b -0.12\n\u0435\u0434\u0438\u043d\u0438 -0.12\n\u043b\u0435\u0442\u0435\u0442 -0.12\n\u0438\u0437\u0431\u0430\u0432_\u043e\u0442 -0.12\njack -0.12\njack_where -0.12\nwhere_your -0.12\nyour_earri -0.12\n\u0438\u0434\u0438\u0442\u0435 -0.12\n\u043f\u0430\u0440\u0443_\u0441\u043b\u0438\u0442\u043a -0.12\n\u0432\u0437\u044f\u0442\u044c_\u043f\u0430\u0440\u0443 -0.12\nmeat -0.12\n\u043d\u0435\u043f\u043e\u043d -0.12\n\u0437\u0430\u043f\u0440\u0435 -0.12\n\u0436\u0435\u0440\u0442\u0432 -0.12\n"];
Weights._VOICE = Weights$VOICE;
var Weights$PLATE = ["-2.867\n\u0431ec\u043f\u043b 2.35\na\u043f\u0433pe 2.22\ny\u043by\u0447\u0448 2.19\n#bot 1.72\npek\u043ba 1.71\n\u0431e\u0437 1.66\n\u0434e\u0448eb 1.59\nk\u043b\u0438kh 1.50\nck\u0438\u0434k 1.47\n#site 1.42\n#bigname 1.38\nte\u043be\u0433 1.32\nnow 1.31\n\u043fo\u0434ap 1.30\nfree 1.28\n\u0431ohyc 1.28\nck\u0438h\u044b 1.27\n\u0437a\u0431pa 1.24\ncc\u044b\u043bk 1.22\n\u0437a 1.19\n\u043fpomo 1.18\nupgra 1.12\n\u0434po\u043f 1.11\nhe -1.01\npa\u0437\u0434a 0.98\n\u043fo\u0434ap_pa\u0437\u0434a 0.98\n\u043fo\u0434\u043f\u0438 0.97\ne\u0436ehe_\u0434po\u043f 0.94\ne\u0436ehe 0.94\nky\u043f\u0438t 0.90\n#num -0.89\nakt\u0438b 0.89\no\u043f\u0438ca 0.88\n\u0433apah 0.86\nb\u044bbo\u0434 0.85\n\u0434octy 0.83\n\u043b\u0438\u0447 0.83\nk\u043b\u044e\u0447\u0438 0.82\nteleg 0.82\ncepbe 0.82\nhe\u0438po 0.80\nrubup 0.80\n\u0438b\u0437\u044f\u043b 0.77\nk\u043b\u0438kh_\u0438b\u0437\u044f\u043b 0.77\nha 0.77\nakkay 0.77\nlink 0.77\nb\u044b\u0433o\u0434 0.76\no\u0433pah 0.76\nb\u0437\u044f\u043bh 0.76\n\u0447to -0.76\n\u0437byk 0.74\nma\u0438hk 0.74\nget 0.73\n\u043fpo\u0446e 0.73\nx27 0.73\n\u0438\u0449\u0438 0.72\n\u043by\u0447\u0448\u0438 0.72\n\u043foky\u043f 0.70\nt\u044b -0.70\nco 0.69\nke\u0438c\u044b 0.67\nco_ck\u0438\u0434k 0.67\nb\u044b\u0438\u0433p 0.67\n\u0434ohat 0.67\nge 0.65\nkak -0.65\nmagic 0.64\notkp\u044b 0.64\ny\u0436e 0.64\n\u0431e\u043b\u044bx 0.64\nto -0.64\nvpn 0.63\nb\u043fh 0.62\npe\u043foc 0.61\no\u0431xo\u0434 0.61\nlarek_games 0.61\ngames 0.61\nlarek 0.61\npo\u0437\u044b\u0433 0.61\n\u0437apa\u0431 0.60\nt2 0.60\nbonus 0.60\n\u043fpo\u0434a 0.59\ndarve 0.59\npumpk 0.59\ndarve_pumpk 0.59\n\u043f\u0447e\u043ba 0.59\n\u0434\u0437\u044bh\u044c 0.59\nctabk 0.59\npy\u0431\u043be 0.59\ncka\u0447a 0.59\ncode 0.58\n\u0438\u0433pob 0.58\nlink_in 0.58\nven 0.57\n\u0431ot 0.57\nuse 0.57\nct\u0438pa -0.57\nmapke 0.57\nrust 0.56\n\u0437a\u0431\u0438p 0.56\n\u0447em 0.56\n\u0431ota 0.56\nkapta 0.55\nc\u043fohc 0.54\n\u0434eh\u044c 0.54\n\u043fpo\u0444\u0438 0.54\nspons 0.54\nca\u0438te 0.54\ntake 0.54\nck\u0438ho 0.54\noh\u043ba\u0438 0.53\nvanil 0.52\ntikto 0.52\n\u0446eh\u044b 0.52\noff 0.52\nmeh\u044f -0.51\n\u0446ehe 0.51\nmec\u044f\u0446 0.51\n\u043fo 0.51\nkpyt\u0438 0.50\n#many -0.50\nho -0.50\ntomy 0.50\neu 0.49\n\u0438\u0433p\u044b 0.49\nmap 0.49\n\u0434o 0.49\n\u0434octa 0.49\nskins 0.49\n\u043fepex 0.48\n\u0437axo\u0434 0.48\nmax_#num 0.48\nyou -0.48\nke\u0448\u0431e 0.48\nup 0.48\n\u043f\u0438\u0448\u0438 0.48\n\u044dto -0.47\nmax 0.47\n\u0431e\u0437_\u043fpo\u0431\u043b 0.46\n\u043f\u0438\u0448\u0438_emy 0.46\n\u043fp\u0438be_\u0431e\u0437 0.46\ntom 0.46\n\u0444p\u0438\u0431e 0.46\n\u0431a\u0448h\u044f 0.45\n\u0444ake\u043b_\u0431a\u0448h\u044f 0.45\nec\u043b\u0438 -0.45\ncase 0.45\n\u043fo\u043fo\u043b 0.45\nof -0.45\n\u043fo\u0434\u0434e 0.44\n\u0431a\u0448ha 0.44\n\u0444ake\u043b_\u0431a\u0448ha 0.44\nb\u044b\u0431\u0438b 0.44\n#at 0.44\nct\u0438m 0.43\nha_ca\u0438te 0.43\nhet -0.42\nkbapt -0.42\nvaler 0.41\nmo\u0436et_c\u0433ope 0.40\n\u043fpo\u0431\u043b 0.40\na\u0438\u0444oh 0.40\nkh\u0438\u0433\u0438 0.40\ncto_py\u0431\u043be 0.40\nfor 0.40\nkapty 0.39\nma\u0433a\u0437 0.39\nte\u043be\u0433_kaha\u043b 0.39\nto\u043fob 0.39\npac\u043fp 0.39\napt\u0438k 0.39\n\u0431\u044bctp 0.39\nkom\u0438c 0.39\n\u0431e\u0437_kom\u0438c 0.39\nb\u044b -0.39\ncepb\u0438 0.39\ncrims 0.39\ncrims_web 0.39\nbutte_crims 0.39\nyc\u043fex 0.39\nbutte 0.39\n\u0447em_\u0437a 0.38\nmeh\u044c\u0448_\u0447em 0.38\nm\u0438hyt 0.38\nko\u0433\u0434a_o\u0431\u044b\u0447h 0.38\n\u0447\u0438 0.38\nfor_free 0.38\nc\u0433ope 0.38\nweb 0.38\nperer -0.38\n\u043fepb\u044b 0.38\nlich 0.37\n\u0447to\u0431\u044b -0.37\nthat -0.37\npe\u0436\u0438m 0.37\nhy -0.37\nck\u0438h 0.37\nmo\u0434 0.37\nha\u0448 0.37\ninven -0.37\ncbo\u0438 0.36\nour 0.36\n\u0437aka\u0436 0.36\nnatri 0.36\nhec\u043fp 0.36\nhere -0.36\n\u0437a_pe\u0433\u0438c 0.36\n\u043fo_cc\u044b\u043bk 0.36\noha -0.36\nand_firs -0.35\nfirs -0.35\nyour 0.35\n\u043fpoct -0.35\nco\u0431ep 0.35\n\u0431e\u0437ko 0.35\ncto 0.34\nhomep 0.34\nvideo 0.34\non -0.34\nok -0.34\n\u0431\u044bctp_b\u044bbo\u0434 0.33\n\u0437a\u0431ep 0.33\nkom\u043f\u044c 0.33\nblock -0.33\nrelor 0.33\nmhe -0.33\n\u0438\u0433pa\u0438 0.32\npo\u0437\u044b\u0433_\u043fo\u0434ap 0.32\n\u0433\u043by\u0448\u0438 0.32\npy\u0431\u043b\u044c 0.31\n\u0437a_py\u0431\u043b\u044c 0.31\n\u0434e\u0448eb_\u0447em 0.31\n\u043foc\u043be -0.31\ntobap 0.31\nbest 0.31\n\u043fo\u043by\u0447 0.31\nkaha\u043b 0.31\ndownl 0.31\nfollo -0.31\ntoday 0.31\nopen 0.31\nc\u0434e\u043ba 0.30\nmo\u0436ho 0.30\n\u043fapth 0.30\n\u0437aka\u0437 0.30\n\u043b\u044ekc 0.30\nluxer 0.30\nto\u0433\u0434a_te\u0431e 0.30\n\u043fo\u043by\u0447_\u0431ohyc 0.30\nemy 0.30\n\u043fk 0.30\nmeh\u044c\u0448 0.30\npo\u0431yk 0.30\n\u043fepe\u0438 0.29\nen -0.29\nctab\u044c 0.29\nk\u0438ta\u044f 0.29\n\u0438\u0437_k\u0438ta\u044f 0.29\n\u0437a_kbapt -0.29\nbo -0.29\n\u043fepe\u0434 -0.29\nxo\u0447e\u0448 0.29\n#few 0.29\nplay 0.29\nke\u0438c 0.29\ntam -0.29\nme\u0434\u043be_mo\u0436et 0.28\n\u043fp\u0438\u043bo 0.28\n\u0434oma\u0448 0.28\nky\u043f\u0438\u043b -0.28\nwin 0.28\naha\u043b\u0438 -0.28\napp 0.28\ndescr 0.28\n\u043fo\u0434k\u043b 0.28\nto\u043b\u044ck -0.28\n\u0431\u043bok\u0438 0.28\nperer_ru -0.28\nhoba\u044f 0.27\nck\u0438\u0434k_\u0434o 0.27\nrew -0.27\noh -0.27\n\u0438\u0437 -0.27\n\u043f\u044ft\u044c_m\u0438hyt 0.27\n\u0437a_\u043f\u044ft\u044c 0.27\nahgoo 0.27\nha\u0431\u043b\u044e -0.27\n\u0434ba\u0434\u0446 0.27\nfok 0.27\ne\u0433o -0.27\nh\u0438\u0447 0.27\ne\u0449e -0.26\n\u0434aba\u0438 -0.26\n#sum -0.26\nbuy 0.26\nte\u043be\u0444 0.26\nnov 0.26\nnov_#num 0.26\nb\u0438\u0434eo 0.26\niii -0.26\n\u0437axo\u0434_ha 0.26\nin_the 0.26\n\u0438\u043b\u0438 -0.26\nce\u0433o\u0434 -0.26\nchest -0.26\n\u0434a -0.26\nbio 0.25\nshop 0.25\ndi -0.25\n#num_\u0444ake\u043b 0.25\n#num_\u0434he\u0438 -0.25\nka\u0436\u0434\u044b_\u0434eh\u044c 0.25\n\u0438x -0.25\n\u043b\u044e\u0431\u0438m 0.25\n\u0444ake\u043b 0.25\n\u043b\u044e\u0431\u0438\u0448 0.25\nmo\u0436et 0.25\nzen 0.25\n\u044dkc\u043fe -0.24\nkpe\u0434\u0438 0.24\nee -0.24\ndestr -0.24\nface -0.24\nxo\u0447e\u0448_\u0431\u044bt\u044c 0.24\n\u0438meh\u0438 -0.24\nvento -0.24\nbot -0.24\n#some 0.24\nypok 0.24\n\u043fp\u0438be 0.24\nbook -0.24\nck\u0438h\u044b_\u0437a 0.24\nha_cepbe 0.24\nbucke -0.24\nky\u043f\u0438 0.23\nka\u0436\u0434o 0.23\nk\u043b\u044e\u0447 0.23\nencha -0.23\ncha -0.23\n\u0434ehe\u0433 0.23\nmo\u0434e\u043b -0.23\n\u0433o\u0434y 0.23\nsearc -0.23\n\u043fepex_\u043fo 0.23\nkto -0.23\nhow -0.23\nm\u044b -0.23\nme\u0434\u043be 0.23\nencha_book -0.23\n\u0437akpe 0.22\na4 0.22\ntak -0.22\n\u043by\u0447\u0448e -0.22\nme -0.22\nby 0.22\n\u0434h\u044f 0.21\nthere -0.21\n\u0433o\u0434 -0.21\n\u0437a_cto 0.21\nto\u0433\u0434a 0.21\ndrink -0.21\nx12 0.21\n\u0431o\u043b\u044c -0.21\nbctpe 0.21\ndrop 0.21\nbri -0.21\ncbepx -0.21\nno -0.21\nbo\u043fpo -0.21\nwindo -0.21\n\u043fpomo_ha 0.21\n\u043fp\u0438\u0437h -0.21\nvpn_cepb\u0438 0.21\npleas -0.21\nte\u043fep -0.20\n\u043fo\u043fpo 0.20\n\u0437\u0434ec\u044c -0.20\nhob\u044b\u0438 -0.20\nt\u0438kto -0.20\nbce -0.20\n\u043foca\u0434 0.20\nenerg -0.20\n\u0438\u0433py 0.20\no\u0431\u044b\u0447h 0.20\nloyal -0.20\noctab -0.19\n\u0431pata 0.19\ncomfo 0.19\ncomfo_com 0.19\n\u043fo\u044dto -0.19\nrich 0.19\n\u0438htep 0.19\n\u0433o\u043bob -0.19\n\u0433ehep -0.19\nbo\u0434\u044b -0.19\nsh -0.19\not 0.19\npe\u0433\u0438c 0.19\nvpn_yke 0.19\nyke 0.19\nvpn_yxe 0.19\nyxe 0.19\no\u043ft\u0438m 0.19\npa\u0437 -0.19\nhouse -0.19\n\u0434h\u044f_\u0431ec\u043f\u043b 0.19\n\u043f\u044ft\u044c 0.19\nto_my 0.19\nkyp\u0438\u0446 -0.19\n\u043fpo\u0433p 0.19\n\u0447at\u044b -0.18\nlimit 0.18\ncekyh -0.18\n\u0434o\u0431ab -0.18\ncymma 0.18\nsir -0.18\npleas_sir -0.18\nkomme -0.18\nctp\u0438m 0.18\nre -0.18\n\u043b\u0438 0.18\nmho\u0433o -0.18\nall -0.18\n\u0447e\u043bob -0.18\nck\u0438h\u044c_\u043fo\u0434ap 0.18\n\u043fp\u0438be_ck\u0438h\u044c 0.18\nhe\u0434e\u043b 0.18\n\u043fpobe 0.18\n\u0447epe\u0437 -0.18\nh\u0438\u0436e 0.18\n\u0431\u044b\u043b -0.18\nap -0.18\n\u043fp -0.18\n#page -0.17\ncboe\u0438 -0.17\n\u043fyt\u0438h 0.17\n\u0434yma\u043b -0.17\n\u0431o\u0438 0.17\n\u043fp\u0438 0.17\n\u0434octa_\u0438\u0437 0.17\notp\u044bt 0.17\ncty\u0434e 0.17\nto_#num 0.17\nb\u043ba\u0434\u0438 -0.17\nii -0.17\nk\u043b\u044e\u0447e 0.17\ncoo\u0431\u0449 -0.17\nc\u0438m 0.17\n\u043fp\u0438\u0448\u043b -0.17\nhands -0.17\n\u0448ahc 0.17\ncem\u044c 0.17\n#num_ceky -0.17\nceky -0.17\n\u044dty -0.17\nha_te\u043be\u0433 0.17\n\u043by\u0447\u0448\u0438_momeh -0.17\nnar 0.17\nktok -0.17\n\u043fotom -0.17\n\u043fomo\u0436 0.17\nkyp\u044ce 0.17\nypobh -0.17\niktok -0.17\nibs -0.17\n\u0446eha 0.17\n\u043be\u0434eh -0.17\nkako\u0438 -0.17\nem -0.17\n\u0431e\u0437_o\u0433pah 0.17\na\u0434m\u0438h -0.16\nhaxy\u0438 0.16\nmat -0.16\nmo\u044f -0.16\n\u043ba -0.16\nbhytp -0.16\nca\u0438t 0.16\nstory -0.16\nh\u0438ko\u0433 -0.16\n\u043fpo -0.16\ntry 0.16\nup_to 0.16\ntpe\u0431y 0.16\n\u0433\u043ba\u0437a -0.16\nho\u0436 0.16\n\u0437amet -0.16\n\u0431\u0438p\u0436e 0.16\n\u043bo -0.16\n\u0434py\u0433\u0438 -0.16\ny\u043fpab -0.16\ndown -0.16\n\u0434opo\u0436 -0.16\nru -0.16\n\u0437a\u043fyc -0.16\n\u0444\u043fc 0.16\n\u0434ahh\u044b -0.16\nc\u043fabh 0.16\nco\u0437\u0434a 0.16\n\u0438\u0433pat 0.16\n\u043fo\u0447em -0.16\nor -0.16\nbk\u043ba\u0434 0.16\ncherr -0.16\nat 0.16\ny\u0447act 0.16\nta\u043boh -0.16\ntp\u0438_\u0434h\u044f 0.16\npah\u0434o 0.16\nnew -0.16\n\u0438ctop 0.16\nwww -0.15\noah\u0438\u0447 0.15\nbam\u0438 -0.15\nhold -0.15\nka\u0447ec -0.15\ncpe\u0434\u0438 0.15\nbam -0.15\noh\u0438 -0.15\n\u0446ehtp -0.15\nhob\u044bm 0.15\nc\u043fpab 0.15\ncoxpa -0.15\nde -0.15\nwhat -0.15\nxo\u0437\u044f\u0438 -0.15\nex -0.15\nty -0.15\njust -0.15\ncreat -0.15\n\u043fepeb -0.15\n\u0434py\u0437e 0.15\n\u0431e\u0437_pek\u043ba 0.15\n\u0437a\u0434a\u0447 -0.15\nc\u043foco -0.15\ncraft -0.15\n\u044dkpah -0.15\nhe\u0438 -0.15\nsteam 0.15\nt\u044ce\u043fe -0.15\nbo\u0437bp 0.15\nho\u0447\u0438 -0.15\n\u0433\u0438\u0433ah 0.15\n\u0448ko\u043ba 0.15\ness -0.15\nham\u0438 0.15\n\u043fo\u0434ap_\u0448ahc\u044b -0.15\ncet 0.15\nb\u044b\u0431\u0438p 0.15\ne\u0434a 0.15\n\u044f\u0438\u0446a 0.15\n\u0438c\u043fo\u043b -0.15\n\u0433o\u0434a 0.15\n\u0437abtp 0.14\nhappy -0.14\nip 0.14\nchang -0.14\n\u0434eh\u044c\u0433 -0.14\nko\u043bec 0.14\nlove -0.14\n\u043fp\u0438me -0.14\nme\u0436\u0434y 0.14\nevery -0.14\nbcex -0.14\n\u0438\u0433pa 0.14\nworld -0.14\nx2 -0.14\ninter -0.14\nconne -0.14\ntotem -0.14\nbo\u0434\u044b_ha -0.14\n\u0437a\u0431e\u0438 -0.14\nkohot -0.14\nb\u044bpac 0.14\n\u0447\u0438t\u044b 0.14\n\u043fob\u044bc 0.14\nthank 0.14\nm\u0433hob 0.14\nkotop -0.14\nwater -0.14\ncboem -0.14\n\u0444a\u0438\u043b\u044b -0.14\n\u044dkc\u043fo -0.14\nprobl -0.14\n\u0431y\u0434et 0.14\nck\u0438h\u044c 0.14\nooo 0.14\nname -0.14\nbac -0.14\nc\u043foko -0.14\no\u043f\u043bat 0.14\n\u0437ap\u044f\u0436 -0.14\nxo\u0437\u044f\u0438_ce\u0433o\u0434 -0.14\nce\u0433o\u0434_\u043fp\u0438\u0448\u043b -0.14\ntbo\u044e -0.14\nyoutu -0.13\n\u043ba\u0438k -0.13\nha\u0431op -0.13\nc\u0431poc -0.13\nmoe -0.13\nstrid -0.13\nch -0.13\nhoboe -0.13\nsugar 0.13\n\u0434e\u043bat -0.13\nko\u043f\u0438t -0.13\n\u043fo\u0434\u0433o 0.13\nha\u0438\u0434\u0438 0.13\nha\u0438\u0434\u0438_ha 0.13\n\u0431\u044b\u043bo -0.13\n\u0431\u044b -0.13\nactio -0.13\nthe -0.13\ngold_rock 0.13\nrock 0.13\n\u0447act\u044c -0.13\nbe\u0447ep -0.13\nsetti -0.13\ntayhx -0.13\no\u0431pa\u0437 -0.13\n\u043fo\u0437\u0438\u0446 -0.13\nbepc\u0438 -0.13\n\u043fp\u044fmo_ce\u0438\u0447a 0.13\nastra -0.13\nctapo 0.13\nop -0.13\n\u0438\u0449\u044e -0.13\n\u0438\u0449\u044e_kehta -0.13\nkehta -0.13\n\u043fobep -0.13\n\u0438\u0433pax 0.13\ncam -0.13\n\u043f\u043boxo -0.13\nta\u043boh_ha -0.13\no\u0431meh 0.13\n\u043fo\u044fb\u0438 -0.13\n\u043fpo\u043fy -0.13\nsave 0.13\notbet -0.13\nha_cbo\u0438x 0.13\nhe\u043b\u044c\u0437 -0.13\nnarez -0.13\nc\u043by\u0447a -0.13\n#num_g6 0.13\ng6 0.13\not_\u043fehs\u0438 -0.13\n\u043fehs\u0438 -0.13\nsuppl_signa -0.13\nco\u0437by -0.13\nsuppl -0.13\nsigna -0.13\nc\u043be\u0434y -0.13\nhttps -0.13\nhee -0.13\nh\u0438ko\u0433_he -0.13\n\u0447etbe -0.13\ncbo\u0438x 0.12\nkho\u043fk -0.12\ntok -0.12\nxxxxx 0.12\ndust -0.12\n\u043fp\u0438\u0448e -0.12\ny\u043by\u0447\u0448_cbo\u0438 0.12\nbe3 -0.12\n\u0433\u043bab\u0438_\u043fo -0.12\n\u0433\u043bab\u0438 -0.12\nah\u044b\u0438 -0.12\nstyle -0.12\nham -0.12\n\u043fop\u044f\u0434 -0.12\nah\u0434pe -0.12\nhands_off -0.12\nhow_to -0.12\ncbo\u0438m 0.12\nh\u0438\u0447e\u0433 -0.12\nxo\u0447y\u0447 -0.12\npe\u0448\u0438\u043b -0.12\n\u043fepe\u0434_bam\u0438 -0.12\n\u0437a\u0449\u0438t -0.12\nkoh\u0446y -0.12\nkoh\u0446y_\u044dto\u0433o -0.12\n\u0434a\u043b\u044c\u0448 -0.12\n\u0431\u043ba\u0433o 0.12\nfavor -0.12\ncost -0.12\nteam -0.12\nmecte 0.12\ne\u0434 -0.12\n\u043fyct\u044c -0.12\n\u043focpe 0.12\n\u043fepb\u044b_\u0434eh\u044c -0.12\nstore 0.12\nryssk -0.12\n\u044dt\u0438 -0.12\nstrid_iii -0.12\nhoppe -0.12\nt\u044f\u0444kh -0.12\n\u0431ec\u043f\u043b_ke\u0438c 0.12\ndays 0.12\n\u0434\u0438\u0437a\u0438 -0.12\n\u0447y\u0434o -0.12\nan -0.12\n\u0433\u043babh -0.12\nt\u044bc\u044f\u0447 0.12\nypobe -0.12\nko\u043b\u0438\u0447 0.12\nplaye -0.12\ncheck 0.11\n\u043f\u043bah -0.11\ntuff -0.11\nhebep -0.11\nocta\u043b -0.11\nce\u0431\u044f -0.11\nbcem -0.11\n\u0431\u044bt\u044c 0.11\n\u043fo\u043bo\u0436 -0.11\n\u0434py\u0437\u044c 0.11\nredst -0.11\nkomah 0.11\nm\u0438\u043b\u043b\u0438 -0.11\nyoney -0.11\n\u0437aka\u0437_ha 0.11\no\u0434hom 0.11\nytpom -0.11\nhave -0.11\nso -0.11\no\u0447epe -0.11\no\u043boko -0.11\npoo\u0431\u0449 -0.11\ncoo\u0431\u0449_\u0437a -0.11\npoo\u0431\u0449_\u0437a -0.11\nagain -0.11\n\u043boko -0.11\nctab\u0438 -0.11\ngoogl 0.11\nco\u0431ak -0.11\n\u043fapt\u0438 -0.11\nstran -0.11\no\u0431\u0449\u0438e -0.11\no\u0431hob -0.11\nxopo\u0448 -0.11\n\u043b\u0438\u0446o -0.11\nh\u0438 -0.11\n\u0447eph\u044b -0.11\not\u043fpa -0.11\nka\u0436\u0434\u044b 0.11\n\u043fo\u043fa\u0434 -0.11\nna -0.11\ny\u043fpab_\u0434ahh\u044b -0.11\nk\u0438\u043f\u044ft -0.11\nhe_o\u0431\u0438\u0436a -0.11\no\u0431\u0438\u0436a -0.11\n\u0437e\u043b\u044ce -0.11\nmama -0.11\nmec -0.11\nthng -0.11\nfieds_dust -0.11\nfieds -0.11\nnumbe -0.11\n\u0438c\u043f\u044bt -0.11\nhacto -0.11\ny\u0434a\u043b\u0438 -0.11\nto\u043f 0.11\n\u043b\u044e\u0431\u043b\u044e -0.11\nai -0.11\n\u043fp\u0438xo -0.11\nc\u0447act -0.11\nabto -0.11\nserve -0.11\n\u043fo\u0434\u043b\u0438 -0.11\n\u0437ape\u0438 0.11\no\u0433pom -0.11\ny\u0434a\u043b\u0438_akkay -0.10\napx\u0438b_\u0447at\u044b -0.10\n\u044dkc\u043fo_\u0434ahh\u044b -0.10\napx\u0438b -0.10\no\u0447eh\u044c -0.10\nmo\u0433yt -0.10\ncontr -0.10\nt\u044bc -0.10\nko\u043bo\u0434 -0.10\n\u043foh\u0438m -0.10\nhe\u0433o -0.10\nchain -0.10\nwatch -0.10\nha_\u0433o\u043bob -0.10\n\u0433o -0.10\ncek -0.10\n\u0437\u0437 -0.10\nocamy -0.10\nax -0.10\nho\u044f\u0431p -0.10\nclien -0.10\ninsta 0.10\n\u0434\u043b\u044f_bcex -0.10\nay -0.10\nundyi -0.10\n#num_t\u044bc\u044f\u0447 -0.10\ntorch -0.10\nglur -0.10\nmotio -0.10\nmotio_glur -0.10\n\u0431o\u043b\u044ch -0.10\ntime 0.10\npycck 0.10\nmo\u0434e\u043b_\u0434\u043b\u044f -0.10\no\u0431\u0449\u0438e_cc\u044b\u043bk -0.10\ny\u043by\u0447\u0448_mo\u0434e\u043b -0.10\nto\u0436e -0.10\ndec -0.10\nfire -0.10\nhard -0.10\ncka\u0437a -0.10\nche\u0436o -0.10\n\u0438\u0438 -0.10\nma\u0448\u0438h -0.10\notbe\u0447 -0.10\nkctat -0.10\n#num_probl -0.10\n\u043fo\u043bho -0.10\nb\u044b\u0431pa -0.10\n\u044fb\u044b\u0438\u0433 -0.10\nha_em\u043be -0.10\nem\u043be -0.10\ncb\u044f\u0437\u044c 0.10\nkamep 0.10\nwhere -0.10\nt\u044b_mo\u0436e\u0448 0.10\nmakc -0.10\nce\u0431e -0.10\nbopoh -0.10\nkot -0.10\nmore -0.10\nout 0.10\nchunk -0.10\nparro -0.10\niron -0.10\nhe\u0438_ha -0.10\n#num_and -0.10\n\u0437a\u0431\u043bo -0.10\n\u0437\u0434e -0.10\nood_and -0.10\nood -0.10\nerago -0.10\n\u0437a_#num -0.10\n\u0434oct\u0438 -0.10\n\u0434py\u0433o -0.10\nleave -0.10\ncbo\u0438_ck\u0438h\u044b 0.10\nbcta\u044e -0.10\no\u0448\u0438\u0431k -0.10\nct -0.10\nvs -0.10\n\u043focta -0.10\n\u0434o\u043f\u043ba -0.10\nobjec -0.10\n\u043foka\u0437 -0.10\n\u043f\u044ftha 0.10\ncb -0.09\no\u0434e\u0436\u0434 0.09\nmadi -0.09\nto\u0431o\u0438 -0.09\no\u043f\u044bta 0.09\n\u0434py -0.09\ntexh\u0438 0.09\nc\u0438\u043b\u044ch -0.09\n\u0444a\u0438\u043bo -0.09\ngo -0.09\nkapma -0.09\nsong -0.09\nzarik -0.09\nmo\u044f_xo\u0437\u044f\u0438 -0.09\nvince -0.09\n\u043fo\u043fa\u043b -0.09\ndiamo -0.09\nbephy -0.09\nas -0.09\n\u0434octa_\u0437a 0.09\npocc\u0438 -0.09\nmake -0.09\nsatis -0.09\nf1 -0.09\nkaky\u044e -0.09\nc\u043bobo -0.09\nbec\u044c -0.09\n\u0438ct\u0438h -0.09\n\u043fox -0.09\nkomme_\u0438\u0449\u044e -0.09\n\u0434\u0438to\u044f_komme -0.09\n\u0434\u0438to\u044f -0.09\n\u043fepe\u043f 0.09\nhe\u0431o\u043b -0.09\niv -0.09\nb\u043ba\u0434\u0438_b\u043ba\u0434\u0438 -0.09\nsingl 0.09\nbed -0.09\nt\u044bc\u044f\u0447_py\u0431\u043be -0.09\n\u0438\u0433p 0.09\nc\u043fp\u044ft -0.09\ny\u0434a\u043be 0.09\nwill -0.09\n\u0431pay\u0437 0.09\ncto\u0438m -0.09\nh\u0438\u0431y\u0434 -0.09\nbe\u0434\u044c -0.09\ny\u0434a\u0447a -0.09\n\u0433o\u043bo\u0434_\u0438\u0433p -0.09\n\u0433o\u043bo\u0434 -0.09\n\u043fyct\u044c_y\u0434a\u0447a -0.09\ntype -0.09\n\u0444epma -0.09\nb\u0438pyc -0.09\ntnt -0.09\ncpe\u0434h -0.09\no\u0433peh -0.09\nvinta_story -0.09\nvinta -0.09\ncomin -0.09\n\u0434he\u0438 -0.09\n\u0434\u043b\u044f_bac -0.09\ndepth_strid -0.09\ndepth -0.09\ncto\u0438k 0.09\nc\u043boma -0.09\n\u043fpe\u0434m -0.09\ndod -0.09\ndod_and -0.09\n\u0434epeb -0.09\n\u0438hbeh -0.09\nb\u0438kto -0.09\nnvent -0.09\nsingi 0.09\nma\u044fk -0.09\nt\u044b_kctat -0.09\na\u0434m\u0438h_\u0434ot\u044b -0.09\n\u0434ot\u044b -0.09\nrecip -0.09\n\u0438\u0434e\u0438 -0.09\n\u0438\u0434ap\u0438 -0.09\nms -0.09\np\u0438cob -0.09\nyba\u0436e -0.09\nstart -0.09\nap\u0438y\u043b -0.09\ngojov -0.09\ngojov_alexa -0.09\nalexa -0.09\nnobon -0.09\nuok_nobon -0.09\nuok -0.09\n\u044dt\u0438_tayhx -0.09\ncto\u043b -0.09\ncet\u044c -0.09\n\u0434o_#num -0.09\nlet -0.09\n\u0433o\u043boc -0.09\nalaqa -0.09\ntot 0.09\nastra_thng -0.09\n\u043fpo\u0434o -0.09\nyb\u0438\u0434e -0.09\nmsgo -0.09\nc\u043fp\u044ft_ee -0.09\ncty -0.09\n\u043fepco -0.09\nballs -0.09\nnethe -0.08\ndone -0.08\nxo\u0447y -0.08\n\u043fpo\u0438\u0434 -0.08\nro -0.08\nnetwo 0.08\nm\u0438h -0.08\nha_met\u044c -0.08\nmet\u044c -0.08\naoo2 -0.08\nb\u0438\u0437ep -0.08\nwhen -0.08\n\u0437a\u043fpo -0.08\n\u043fpaba 0.08\nf4 -0.08\n\u044dm -0.08\n\u0447ecth 0.08\nha\u0436\u0438m_ha -0.08\nha\u0436\u0438m -0.08\ncka\u0447\u0438 0.08\npekom -0.08\nle -0.08\no\u0431meh_abto -0.08\nsubsc 0.08\n\u0447epe\u043f -0.08\nhessn -0.08\ndog -0.08\nbono -0.08\n\u043foka -0.08\no\u0433oh\u044c -0.08\nwww_msftc -0.08\nmsftc -0.08\no\u0438 -0.08\ntbo\u044f -0.08\nhoboc -0.08\nkohtp -0.08\nmexic -0.08\n\u0434pa 0.08\n\u0438\u0437meh -0.08\n\u0437be\u0437\u0434 0.08\n\u0437o\u043bot -0.08\nha\u0437a\u0434 -0.08\nctpo\u0438 -0.08\nuu -0.08\n\u043fp\u044fmo 0.08\nmho\u0433o_#num -0.08\npea\u043b\u044c 0.08\nbueke -0.08\nhater -0.08\nhater_bueke -0.08\nstuff -0.08\n\u044d\u043bekt -0.08\n\u043fe\u0438te -0.08\nbbe\u0434\u0438 0.08\nes -0.08\ngold 0.08\n\u0434oct\u0438_\u043fo\u043by\u0447 -0.08\nwith -0.08\nnem -0.08\nexe -0.08\n\u0431o\u043bee -0.08\n\u0437a\u043f\u0438c -0.08\ne\u00eb -0.08\n\u043fpom\u043f -0.08\nakkay_\u0437a\u0431\u043bo -0.08\n"];
Weights._PLATE = Weights$PLATE;
var Verdict$TEXT = ["words", "brand", "mark", "name", "link", "talk", "fresh", "stuck", "sum", "empty", "leak", "barewords"];
Verdict._TEXT = Verdict$TEXT;
let Verdict_Ready$ONE$one = null;
function Verdict_Ready$ONE() { return Verdict_Ready$ONE$one ??= new Verdict("-11.9220\ncalm 0.4212\ninside -1.1066\ngap 0.8583\nback -0.8613\nalive -0.1142\nboth 0.0718\narea 0.3588\ntiny -1.3178\nwhole -0.6495\nfill -0.5016\nloose -0.4606\nshort -1.1402\nlong -3.1238\nlife -0.3185\nscenes 1.5297\nwide 1.7709\noff 1.4599\ncrowd -1.6848\nhead -0.0075\ntail -0.9186\nlate 0.7427\nwords 4.7884\nbrand 0.3337\nmark 7.0000\nname -0.8935\nlink -0.0547\ntalk 1.4611\nfresh 1.5766\nstuck 4.0772\nvoice -1.9543\npromo 3.8059\npause 2.4141\nmute -1.4105\npaid 3.0000\nusual -5.9876\nalien 2.6219\nperfect 3.1896\nending -2.9775\nempty 1.0767\nleak -1.5058\nstep 0.8093\nreturned -0.5699\nunder 0.2132\nagain 0.3838\ndim -0.1289\ntwin -0.0436\ntypical 2.8205\nover 0.8167\nfroze 0.7531\nbarewords 1.1133\nbarepromo -0.6694\nouter 0.3329\n", "3.9797\ncalm 0.5926\nboth 0.0321\narea -0.6749\nfill -0.6691\nloose -1.9040\nshort -2.6002\nlong -2.4445\nscenes 0.2269\nwide -0.8252\ncrowd -0.5097\nhead -0.9012\ntail -0.2004\nwords 1.1406\nbrand 0.9301\nmark 7.0000\nname -0.6119\nlink 0.1432\ntalk 0.3570\nfresh -1.0928\nstuck 0.2800\nvoice -1.8981\npromo 0.8892\npause 1.0140\nmute 0.6062\npaid 2.0000\nusual -1.5260\nalien -0.6120\nsum 0.3168\nexact 0.6037\npaused -0.1644\nempty -0.4236\nleak 0.4009\n", "-1.3847\ntold 1.4494\nexact 0.6585\npaused -0.1841\nresumed 0.8329\nchain -0.6824\nlive 0.0536\nvotes 1.9387\nkin 0.0137\ngap -0.9798\nmatch -0.3904\ncalm 1.3471\ninside -0.5778\nloose -0.7870\nfill 1.3125\nempty -0.7908\nleak -0.4727\nlength -0.4484\nvoted -0.6357\nstep -0.7137\nreturned -0.1278\nidle -1.2145\nborder 2.1094\ndrift 0.4765\nfore -2.8871\nsnap 1.2020\nlate -0.3234\njoined 1.8109\nouter 0.3542\n", $S.join("", Weights$VOICE), $S.join("", Weights$PLATE)); }
var Bounds$REFUSED = new Bounds_Seg(0, 0, 0, false, false, "", new $List());
Bounds._REFUSED = Bounds$REFUSED;
var Bounds$OFFER = new $Pattern("[\u20bd\u20ac\\$\u20b8]|\u0440\u0443\u0431|\u0442\u0433|(?:^|[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF])[\\-\u2212\u2013][\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]{1,3}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?%");
Bounds._OFFER = Bounds$OFFER;
var TextReader$MEAN = Float32Array.of(0.4059999883174896, 0.4560000002384186, 0.48500001430511475);
TextReader._MEAN = TextReader$MEAN;
var TextReader$STD = Float32Array.of(0.22499999403953552, 0.2240000069141388, 0.2290000021457672);
TextReader._STD = TextReader$STD;
return {Words_Hit, Words_Score, Words_Known, Words, Speech_Cue, Speech_Model, Speech_Window, Speech, Montage_Find, Montage_Style, Montage_Patch, Montage_Veil, Montage, Traits, Weights, Verdict_Table, Verdict_Ready, Verdict, Bounds_Stop, Bounds_Line, Bounds_Sample, Bounds_Seg, Bounds_Io, Bounds_Range, Bounds_Constant, Bounds_Side, Bounds_Shot, Bounds_Pair, Bounds_Stopped, Bounds_Plate, Bounds, Scan_Page, Scan_Source, Scan_Place, Scan, TextReader_Line, TextReader_Box, TextReader_Known, TextReader_Axis, TextReader, Player, Clip_Source, Clip, Report};
})();
const $net$ocr = (() => {
const BASE = 4096;
const PAGE = 65536;
const WAIT = 6;
const PORTION = 2e6;
const BLOCK = 24576;
const NEVER = -1e30;
const even = n => n + 7 & ~7;
const bad = text => new Error(text);
async function openKernels(bytes) {
let made;
try {
made = await WebAssembly.instantiate(bytes);
} catch (e) {
throw new Error('\u042f\u0434\u0440\u0430 \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430 \u043d\u0435 \u0437\u0430\u043f\u0443\u0441\u0442\u0438\u043b\u0438\u0441\u044c: ' + e.message, {cause: e});
}
return new Kernels(made.instance.exports);
}
class Kernels {
constructor(api) {
this.api = api;
this.blocks = [];
this.turn = Promise.resolve();
this.work = 0;
this.workSize = 0;
const p = this.take(48), v = this.reals(p, 12);
v.set([Infinity, 0, 0, 0, -Infinity, 0, 0, 0]);
api.sum(p, p + 16, p + 32, 1);
this.mul = new Int32Array(api.memory.buffer, p + 32, 1)[0] < 0 ? api.mul : api.mulArm;
this.drop(p);
}
reals(at, n) { return new Float32Array(this.api.memory.buffer, at, n); }
take(size) {
size = size + 63 & ~63;
let at = BASE, i = 0;
while (i < this.blocks.length && this.blocks[i][0] - at < size) at = this.blocks[i++][1];
const memory = this.api.memory, need = at + size + 64 - memory.buffer.byteLength;
if (need > 0) {
try {
memory.grow(Math.ceil(need / PAGE));
} catch (e) {
throw new Error(`\u0427\u0442\u0435\u043d\u0438\u044e \u0442\u0435\u043a\u0441\u0442\u0430 \u043d\u0435 \u0445\u0432\u0430\u0442\u0438\u043b\u043e \u043f\u0430\u043c\u044f\u0442\u0438: \u043d\u0443\u0436\u043d\u043e \u0435\u0449\u0451 ${Math.ceil(need / 1048576)} \u041c\u0411`, {cause: e});
}
}
this.blocks.splice(i, 0, [at, at + size]);
return at;
}
drop(at) {
const i = this.blocks.findIndex(b => b[0] === at);
if (i < 0) throw bad('\u042d\u0442\u043e\u0439 \u043f\u0430\u043c\u044f\u0442\u0438 \u043d\u0435\u0442 \u0441\u0440\u0435\u0434\u0438 \u0437\u0430\u043d\u044f\u0442\u043e\u0439');
this.blocks.splice(i, 1);
}
room(size) {
if (size > this.workSize) {
if (this.workSize) this.drop(this.work);
this.workSize = 0;
this.work = this.take(size);
this.workSize = size;
}
return this.work;
}
act(act, at, n) {
if (!act) return;
const [kind, k, b] = act, {api} = this;
if (kind === 'hswish') api.hswish(at, n >> 2, k, b);
else api[kind](at, n >> 2);
}
}
const TABLES = 29, SIGNS = 64, LOW = 1 << 23;
const TAIL = Uint8Array.from({length: SIGNS}, (_, y) => Math.max(0, (y >> 2) - 3));
const START = Int32Array.from({length: SIGNS}, (_, y) => y ? (1 << Math.min(2, (y >> 2) - 1)) + (y & 3) << TAIL[y] : 0);
function parts(stream) {
let at = 0;
return n => {
if (at + n > stream.length) throw bad('\u0412 \u0444\u0430\u0439\u043b\u0435 \u0441\u0435\u0442\u0438 \u043d\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0432\u0435\u0441\u043e\u0432');
return stream.subarray(at, at += n);
};
}
class Weights {
static async open(bytes) {
const packed = bytes?.byteLength ? new Uint8Array(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength) : [];
if (packed[0] !== 0x1f || packed[1] !== 0x8b) throw bad('\u042d\u0442\u043e \u043d\u0435 \u0444\u0430\u0439\u043b \u0441\u0435\u0442\u0438 \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430');
let raw;
try {
const zip = new DecompressionStream('gzip'), to = zip.writable.getWriter();
[raw] = await Promise.all([new Response(zip.readable).arrayBuffer(), to.write(packed), to.close()]);
} catch (e) {
throw new Error('\u0424\u0430\u0439\u043b \u0441\u0435\u0442\u0438 \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430 \u043f\u043e\u0432\u0440\u0435\u0436\u0434\u0451\u043d: ' + e.message, {cause: e});
}
const [mark, head] = raw.byteLength > 8 ? new Uint32Array(raw, 0, 2) : [];
if (mark !== 0x4e534441) throw bad('\u042d\u0442\u043e \u043d\u0435 \u0444\u0430\u0439\u043b \u0441\u0435\u0442\u0438 \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430');
const file = Object.assign(new Weights(), JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, head)))), [f, q, n, c] = file.sizes;
let at = 8 + head;
file.reals = parts(new Float32Array(raw, at, f));
const freq = file.freq = new Uint16Array(raw, at += f * 4, q), first = file.first = new Uint16Array(q), sign = file.sign = new Uint8Array(q * 64);
file.smalls = parts(new Int8Array(raw, at += q * 2, n));
const code = file.code = new Uint8Array(raw, at + n, c);
for (let j = 0, from = 0; j < q; j++) {
if (j % SIGNS === 0) from = j * 64;
first[j] = from & 4095;
sign.fill(j % SIGNS, from, from += freq[j]);
}
file.x = code[0] << 24 | code[1] << 16 | code[2] << 8 | code[3];
file.at = 4;
return file;
}
powers(n) { return Float64Array.from(this.smalls(n), p => [1, 1.189207115002721, 1.4142135623730951, 1.681792830507429][p & 3] * 2 ** (p >> 2)); }
matrix(rows, cols, kind) {
if (kind === 'f') return this.reals(rows * cols);
const s = this.powers(rows), t = this.powers(cols), high = this.smalls(rows), wide = this.smalls(cols);
const W = new Float32Array(rows * cols), {code, freq, first, sign} = this;
let {x, at} = this;
for (let o = 0, i = 0; o < rows; o++) {
for (let k = 0; k < cols; k++, i++) {
const table = Math.max(0, Math.min(TABLES - 1, high[o] + wide[k])), part = x & 4095, y = sign[table << 12 | part], j = table << 6 | y;
x = freq[j] * (x >> 12) + part - first[j];
while (x < LOW) x = x << 8 | code[at++];
if (y === 0) continue;
const n = TAIL[y] + 1, bits = x & (1 << n) - 1, q = START[y] + (bits >> 1);
x >>= n;
while (x < LOW) x = x << 8 | code[at++];
W[i] = (bits & 1 ? -q : q) * s[o] * t[k];
}
}
this.x = x;
this.at = at;
return W;
}
end() { if (this.code.length && (this.x !== LOW || this.at !== this.code.length)) throw bad('\u0424\u0430\u0439\u043b \u0441\u0435\u0442\u0438 \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430 \u043d\u0435 \u0441\u043e\u0448\u0451\u043b\u0441\u044f'); }
}
const strips = (outputs, inputs) => Math.ceil(outputs / 8) * (inputs + 1) * 32;
function lay(M, W, b, outputs, inputs, spare = 0) {
M.fill(0);
for (let o = 0; o < even(outputs); o++) {
const at = (o >> 3) * (inputs + 1) * 8 + (o & 7);
M[at] = o < outputs ? b ? b[o] : 0 : spare;
if (o < outputs) for (let k = 0; k < inputs; k++) M[at + k * 8 + 8] = W[o * inputs + k];
}
}
const A = Math.SQRT1_2, B = Math.SQRT2;
const G = [[1, 0, 0], ...[[A, -2 / 3], [-A, -2 / 3], [B, 1 / 6], [-B, 1 / 6]].map(([p, n]) => [n, n * p, n * p * p]), [0, 0, 1]];
function wino(W, outputs, inputs, y, x) {
const out = new Float32Array(outputs * inputs), part = G[y].flatMap(a => G[x].map(b => a * b));
for (let o = 0; o < outputs; o++) {
for (let k = 0; k < inputs; k++) {
let s = 0;
for (let i = 0; i < 9; i++) s += W[(o * 9 + i) * inputs + k] * part[i];
out[o * inputs + k] = s;
}
}
return out;
}
const rowBytes = v => v.w * v.wide * 4;
const slide = (size, k, s, p) => Math.floor((size + 2 * p - k) / s) + 1;
const few = inputs => Math.max(4, Math.min(64, BLOCK / 4 / inputs & ~3));
const image = (h, w, c, wide = even(c)) => ({h, w, c, wide});
const OPS = {
conv: {
init(op) {
const [kh, kw, c] = op.k;
op.inputs = kh * kw * c;
op.wino = kh === 3 && kw === 3 && op.s[0] === 1 && op.s[1] === 1 && op.p[0] === 1 && op.p[1] === 1 && c % 8 === 0;
if (op.inputs > c && c % 8 && c !== 3) throw bad('\u0422\u0430\u043a\u0430\u044f \u0441\u0432\u0451\u0440\u0442\u043a\u0430 \u043d\u0435 \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0430\u043d\u0430');
},
size: op => op.wino ? 36 * strips(op.c, op.k[2]) + even(op.c) * 4 : strips(op.c, op.inputs),
fill(op, file, view) {
const b = file.reals(op.c), W = file.matrix(op.c, op.inputs, op.f);
if (!op.wino) return lay(view(0, strips(op.c, op.inputs)), W, b, op.c, op.inputs, op.act?.[0] === 'softmax' ? NEVER : 0);
const step = strips(op.c, op.k[2]);
for (let i = 0; i < 36; i++) lay(view(i * step, step), wino(W, op.c, op.k[2], i / 6 | 0, i % 6), null, op.c, op.k[2]);
const last = view(36 * step, even(op.c) * 4);
last.fill(0);
last.set(b);
},
shape: (op, [x]) => image(slide(x.h, op.k[0], op.s[0], op.p[0]), slide(x.w, op.k[1], op.s[1], op.p[1]), op.c),
draft(op, [x]) {
if (op.wino) return 36 * Math.min(24, Math.ceil(x.w / 4)) * (x.wide + even(op.c)) * 4 + 36 * x.wide * 4;
return op.k[0] * op.k[1] > 1 ? few(op.inputs) * op.inputs * 4 : 0;
},
run(k, op, [x], y, at, tmp) { return op.wino ? tiles(k, op, x, y, at, tmp) : op.k[0] * op.k[1] > 1 ? patches(k, op, x, y, at, tmp) : dense(k, op, x, y, at); },
},
dw: {
init(op) { if (op.c % 8) throw bad('\u0422\u0430\u043a\u0430\u044f \u043f\u043e\u0441\u043b\u043e\u0439\u043d\u0430\u044f \u0441\u0432\u0451\u0440\u0442\u043a\u0430 \u043d\u0435 \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0430\u043d\u0430'); },
size: op => op.c * (op.k[0] * op.k[1] + 1) * 4,
fill(op, file, view) {
const taps = op.k[0] * op.k[1], b = file.reals(op.c), W = file.matrix(op.c, taps, op.f), M = view(0, op.c * (taps + 1) * 4);
for (let c = 0; c < op.c; c++) {
const at = (c >> 2) * (taps + 1) * 4 + (c & 3);
M[at] = b[c];
for (let i = 0; i < taps; i++) M[at + i * 4 + 4] = W[c * taps + i];
}
},
shape: (op, [x]) => image(slide(x.h, op.k[0], op.s[0], op.p[0]), slide(x.w, op.k[1], op.s[1], op.p[1]), op.c),
*run(k, op, [x], y, at) {
const [kh, kw] = op.k, [sh, sw] = op.s, [ph, pw] = op.p, px = x.wide * 4, row = rowBytes(x), out = rowBytes(y), {dw} = k.api;
const fast = k.api[`dw${kw}${sw}`], groups = op.c / 4, size = (kh * kw + 1) * 16;
const first = Math.ceil(pw / sw), last = Math.floor((x.w - kw + pw) / sw) + 1, whole = fast && last - first >= 4;
const from = whole ? first : y.w, to = whole ? last : y.w;
for (let r = 0, cost = 0; r < y.h; r++) {
const top = r * sh - ph, cut = Math.max(0, -top), ny = Math.min(kh, x.h - top) - cut;
const src = x.at + (top + cut) * row, dst = y.at + r * out, skip = 16 + cut * kw * 16;
const one = i => {
const left = i * sw - pw, off = Math.max(0, -left), nx = Math.min(kw, x.w - left) - off;
dw(src + (left + off) * px, row, px, at, dst + i * px, ny, nx, skip + off * 16, (kw - nx) * 16, groups, size);
};
const four = (i, n) => fast(src + (i * sw - pw) * px, row, px, at, dst + i * px, ny, skip, n, groups, size);
for (let i = 0; i < from; i++) one(i);
if (whole) {
four(from, to - from >> 2);
if (to - from & 3) four(to - 4, 1);
}
for (let i = to; i < y.w; i++) one(i);
k.act(op.act, dst, y.w * y.wide);
if ((cost += y.w * op.c * kh * kw) > PORTION / 4) { cost = 0; yield; }
}
},
},
up: {
size: op => op.c === 1 ? strips(4, op.k) : 4 * strips(op.c, op.k),
fill(op, file, view) {
const b = file.reals(op.c), W = file.matrix(4 * op.c, op.k, op.f), step = strips(op.c, op.k);
if (op.c === 1) return lay(view(0, step), W, [b[0], b[0], b[0], b[0]], 4, op.k);
for (let i = 0; i < 4; i++) lay(view(i * step, step), W.subarray(i * op.c * op.k, (i + 1) * op.c * op.k), b, op.c, op.k);
},
shape: (op, [x]) => image(x.h * 2, x.w * 2, op.c, op.c === 1 ? 1 : even(op.c)),
draft: (op, [x]) => op.c === 1 ? x.w * 32 : 0,
*run(k, op, [x], y, at, tmp) {
const px = y.wide * 4, out = rowBytes(y), step = strips(op.c, op.k);
for (let r = 0, cost = 0; r < x.h; r++) {
const src = x.at + r * rowBytes(x), dst = y.at + r * 2 * out;
if (op.c === 1) {
k.mul(x.w, op.k, src, x.wide * 4, at, tmp, 32, 1);
k.api.fan(tmp, dst, dst + out, x.w);
} else for (let i = 0; i < 4; i++) k.mul(x.w, op.k, src, x.wide * 4, at + i * step, dst + (i >> 1) * out + (i & 1) * px, px * 2, y.wide / 8);
k.act(op.act, dst, 2 * y.w * y.wide);
if ((cost += x.w * op.k * 4 * y.wide) > PORTION) { cost = 0; yield; }
}
},
},
se: {
size: op => strips(op.m, op.c) + strips(op.c, op.m) + (2 * op.c + even(op.m)) * 4,
fill(op, file, view) {
const one = strips(op.m, op.c), b1 = file.reals(op.m), W1 = file.matrix(op.m, op.c, op.f[0]), b2 = file.reals(op.c), W2 = file.matrix(op.c, op.m, op.f[1]);
lay(view(0, one), W1, b1, op.m, op.c);
lay(view(one, strips(op.c, op.m)), W2, b2, op.c, op.m);
},
same: true,
shape: (op, [x]) => image(x.h, x.w, x.c, x.wide),
*run(k, op, [x], y, at) {
const {api} = k, n = op.c / 4, second = at + strips(op.m, op.c), mean = second + strips(op.c, op.m), gate = mean + op.c * 4, mid = gate + op.c * 4;
const part = Math.max(1, Math.floor(PORTION / 4 / (x.w * op.c)));
k.reals(mean, op.c).fill(0);
for (let r = 0; r < x.h; r += part) { api.pool(x.at + r * rowBytes(x), Math.min(part, x.h - r) * x.w, n, mean); yield; }
const v = k.reals(mean, op.c), g = k.reals(gate, op.c);
for (let i = 0; i < op.c; i++) v[i] /= x.h * x.w;
k.mul(1, op.c, mean, 0, at, mid, 0, even(op.m) / 8);
api.relu(mid, even(op.m) / 4);
k.mul(1, op.m, mid, 0, second, gate, 0, op.c / 8);
for (let i = 0; i < op.c; i++) g[i] = Math.min(1, Math.max(0, g[i] * op.alpha + op.beta)) + op.plus;
for (let r = 0; r < x.h; r += part) { api.weigh(y.at + r * rowBytes(y), Math.min(part, x.h - r) * x.w, n, gate); yield; }
},
},
add: {
shape(op, [a, b]) {
if (a.h !== b.h * op.f || a.w !== b.w * op.f || a.c !== b.c) throw bad('\u0420\u0430\u0437\u043c\u0435\u0440 \u043a\u0430\u0440\u0442\u0438\u043d\u043a\u0438 \u044d\u0442\u043e\u0439 \u0441\u0435\u0442\u0438 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442');
return image(a.h, a.w, a.c, a.wide);
},
*run(k, op, [a, b], y) {
const n = a.wide / 4;
for (let r = 0, cost = 0; r < a.h; r++) {
const from = a.at + r * rowBytes(a), low = b.at + Math.floor(r / op.f) * rowBytes(b), to = y.at + r * rowBytes(y);
if (op.f === 2) k.api.sum2(from, low, to, b.w, n); else k.api.sum(from, low, to, n * a.w);
if ((cost += a.w * a.wide) > PORTION / 4) { cost = 0; yield; }
}
},
},
cat: {
shape(op, xs) {
const [h, w] = [xs[0].h * op.f[0], xs[0].w * op.f[0]];
if (xs.some((x, i) => x.h * op.f[i] !== h || x.w * op.f[i] !== w || x.c % 8)) throw bad('\u0420\u0430\u0437\u043c\u0435\u0440 \u043a\u0430\u0440\u0442\u0438\u043d\u043a\u0438 \u044d\u0442\u043e\u0439 \u0441\u0435\u0442\u0438 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442');
return image(h, w, xs.reduce((s, x) => s + x.c, 0));
},
*run(k, op, xs, y) {
for (let r = 0, cost = 0; r < y.h; r++) {
let to = y.at + r * rowBytes(y);
xs.forEach((x, i) => {
k.api.spread(x.at + Math.floor(r / op.f[i]) * rowBytes(x), to, x.c / 4, x.w, op.f[i], y.wide * 4);
to += x.c * 4;
});
if ((cost += y.w * y.c) > PORTION / 4) { cost = 0; yield; }
}
},
},
norm: {
init(op) { if (op.c % 8) throw bad('\u0422\u0430\u043a\u043e\u0435 \u0432\u044b\u0440\u0430\u0432\u043d\u0438\u0432\u0430\u043d\u0438\u0435 \u043d\u0435 \u043f\u043e\u0434\u0434\u0435\u0440\u0436\u0430\u043d\u043e'); },
size: op => op.c * 8,
fill(op, file, view) { view(0, op.c * 4).set(file.reals(op.c)); view(op.c * 4, op.c * 4).set(file.reals(op.c)); },
shape: (op, [x]) => image(x.h, x.w, x.c),
*run(k, op, [x], y, at) { k.api.norm(x.at, y.at, x.h * x.w, op.c / 4, 1 / op.c, op.eps, at, at + op.c * 4); yield; },
},
attn: {
shape(op, [x]) {
if (x.h !== 1) throw bad('\u0412\u044b\u0441\u043e\u0442\u0430 \u043a\u0430\u0440\u0442\u0438\u043d\u043a\u0438 \u044d\u0442\u043e\u0439 \u0441\u0435\u0442\u0438 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442');
return image(1, x.w, op.heads * op.dim, even(op.heads * op.dim + 1));
},
draft: (op, [x]) => (even(x.w) * (op.dim + 1) + even(op.dim) * (x.w + 1) + x.w * even(x.w)) * 4,
*run(k, op, [x], y, at, tmp) {
const {heads, dim} = op, n = x.w, wide = even(n), all = heads * dim, vals = tmp + wide * (dim + 1) * 4, marks = vals + even(dim) * (n + 1) * 4;
const X = k.reals(x.at, n * x.wide), K = k.reals(tmp, wide * (dim + 1)), V = k.reals(vals, even(dim) * (n + 1));
K.fill(0);
V.fill(0);
for (let h = 0; h < heads; h++) {
for (let i = 0; i < wide; i++) {
const to = (i >> 3) * (dim + 1) * 8 + (i & 7), from = i * x.wide + all + h * dim;
K[to] = i < n ? 0 : NEVER;
if (i < n) for (let d = 0; d < dim; d++) K[to + d * 8 + 8] = X[from + d] * op.scale;
}
k.mul(n, dim, x.at + h * dim * 4, x.wide * 4, tmp, marks, wide * 4, wide / 8);
k.api.soft(marks, n, wide / 4);
for (let d = 0; d < dim; d++) {
const to = (d >> 3) * (n + 1) * 8 + (d & 7), from = 2 * all + h * dim + d;
for (let i = 0; i < n; i++) V[to + i * 8 + 8] = X[i * x.wide + from];
}
k.mul(n, n, marks, wide * 4, vals, y.at + h * dim * 4, y.wide * 4, even(dim) / 8);
}
yield;
},
},
};
function* dense(k, op, x, y, at) {
const count = x.h * x.w, step = few(op.inputs), as = x.wide * 4, cs = y.wide * 4;
for (let i = 0, cost = 0; i < count; i += step) {
const n = Math.min(step, count - i), to = y.at + i * cs;
k.mul(n, op.inputs, x.at + i * as, as, at, to, cs, y.wide / 8);
if (op.act?.[0] === 'softmax') k.api.soft(to, n, y.wide / 4); else k.act(op.act, to, n * y.wide);
if ((cost += n * op.inputs * y.wide) > PORTION) { cost = 0; yield; }
}
}
function* patches(k, op, x, y, at, tmp) {
const [kh, kw] = op.k, [sh, sw] = op.s, [ph, pw] = op.p, step = few(op.inputs), cs = y.wide * 4;
for (let r = 0, cost = 0; r < y.h; r++) {
for (let i = 0; i < y.w; i += step) {
const n = Math.min(step, y.w - i);
k.api.patch(x.at, rowBytes(x), x.wide * 4, x.h, x.w, r * sh - ph, i * sw - pw, kh, kw, sw, tmp, n);
k.mul(n, op.inputs, tmp, op.inputs * 4, at, y.at + (r * y.w + i) * cs, cs, y.wide / 8);
}
k.act(op.act, y.at + r * y.w * cs, y.w * y.wide);
if ((cost += y.w * op.inputs * y.wide) > PORTION) { cost = 0; yield; }
}
}
function* tiles(k, op, x, y, at, tmp) {
const {api} = k, px = x.wide * 4, row = rowBytes(x), cs = y.wide * 4, out = rowBytes(y), c = x.wide / 4, groups = y.wide / 4;
const across = Math.ceil(x.w / 4), most = Math.min(24, across), stepW = strips(op.c, op.k[2]), bias = at + 36 * stepW;
const V = tmp + 36 * px, M = V + 36 * most * px;
for (let ty = 0; ty < y.h; ty += 4) {
for (let first = 0; first < across; first += most) {
const n = Math.min(most, across - first), stepV = n * px, stepM = n * cs;
for (let i = 0; i < n; i++) {
const top = ty - 1, left = (first + i) * 4 - 1;
if (top >= 0 && left >= 0 && top + 6 <= x.h && left + 6 <= x.w) api.winoIn(x.at + top * row + left * px, row, px, V + i * px, stepV, c);
else {
api.patch(x.at, row, px, x.h, x.w, top, left, 6, 6, 1, tmp, 1);
api.winoIn(tmp, 6 * px, px, V + i * px, stepV, c);
}
}
for (let i = 0; i < 36; i++) k.mul(n, op.k[2], V + i * stepV, px, at + i * stepW, M + i * stepM, cs, y.wide / 8);
for (let i = 0; i < n; i++) {
const left = (first + i) * 4, high = Math.min(4, y.h - ty), wide = Math.min(4, y.w - left), to = y.at + ty * out + left * cs;
if (high === 4 && wide === 4) api.winoOut(M + i * cs, stepM, to, out, cs, bias, groups);
else {
api.winoOut(M + i * cs, stepM, tmp, 4 * cs, cs, bias, groups);
for (let r = 0; r < high; r++) api.spread(tmp + r * 4 * cs, to + r * out, groups, wide, 1, cs);
}
}
yield;
}
const from = y.at + ty * out;
k.act(op.act, from, Math.min(4, y.h - ty) * y.w * y.wide);
}
}
class Net {
static async open(kernels, bytes, pause) {
const net = new Net(), file = await Weights.open(bytes);
net.kernels = kernels;
net.ops = file.ops;
net.last = [];
let size = 0;
net.ops.forEach((op, i) => {
const kind = OPS[op.t];
if (!kind) throw bad(`\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 ${op.t} \u044d\u0442\u043e\u0439 \u0441\u0431\u043e\u0440\u043a\u0435 \u043d\u0435 \u0437\u043d\u0430\u043a\u043e\u043c\u043e`);
kind.init?.(op);
op.i.forEach(x => { net.last[x] = i; });
op.at = size;
op.size = kind.size?.(op) ?? 0;
size += op.size + 63 & ~63;
});
net.at = kernels.take(size);
try {
const rest = clock(pause, 2);
for (const op of net.ops) {
op.at += net.at;
OPS[op.t].fill?.(op, file, (from, n) => kernels.reals(op.at + from, n / 4));
if (rest.due()) await rest.now();
}
file.end();
} catch (e) {
kernels.drop(net.at);
throw e;
}
return net;
}
async run(input, h, w, pause) {
const {kernels} = this, before = kernels.turn;
let done;
kernels.turn = new Promise(ok => { done = ok; });
await before;
try {
return await this.count(input, h, w, pause);
} finally {
done();
}
}
async count(input, h, w, pause) {
this.alive();
if (!(h > 0 && w > 0 && Number.isInteger(h) && Number.isInteger(w)) || input?.length !== 3 * h * w) throw bad(`\u0412\u0445\u043e\u0434 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442 \u043a \u0440\u0430\u0437\u043c\u0435\u0440\u0443 ${w} \u043d\u0430 ${h}`);
const k = this.kernels, {images, size} = this.plan(h, w), base = k.room(size), rest = clock(pause);
for (const v of images) v.at += base;
const flat = base + size - 12 * h * w;
k.reals(flat, 3 * h * w).set(input);
k.api.mix(flat, 4 * h * w, images[0].at, h * w);
for (let i = 0; i < this.ops.length; i++) {
for (const _ of this.step(i, images, base)) {
if (rest.due()) { await rest.now(); this.alive(); }
}
}
const y = images.at(-1), n = y.h * y.w, from = k.reals(y.at, n * y.wide), data = new Float32Array(n * y.c);
if (y.wide === y.c) data.set(from);
else for (let i = 0; i < n; i++) data.set(from.subarray(i * y.wide, i * y.wide + y.c), i * y.c);
return {data, shape: y.c === 1 ? [1, 1, y.h, y.w] : [1, n, y.c]};
}
step(i, images, base) {
const op = this.ops[i], y = images[i + 1];
return OPS[op.t].run(this.kernels, op, op.i.map(x => images[x]), y, op.at, y.tmp + base);
}
plan(h, w) {
const images = [image(h, w, 3, 3)], live = [];
let size = 0;
const put = bytes => {
bytes = bytes + 63 & ~63;
let at = 0, i = 0;
while (i < live.length && live[i][0] - at < bytes) at = live[i++][1];
const spot = [at, at + bytes];
live.splice(i, 0, spot);
size = Math.max(size, at + bytes);
return spot;
};
const free = spot => live.splice(live.indexOf(spot), 1);
const spots = [put(12 * h * w)];
images[0].at = 0;
size = 24 * h * w + 64;
this.ops.forEach((op, i) => {
const kind = OPS[op.t], xs = op.i.map(x => images[x]), y = kind.shape(op, xs);
if (y.h < 1 || y.w < 1 || op.k?.length === 3 && op.k[2] !== xs[0].c) throw bad(`\u041a\u0430\u0440\u0442\u0438\u043d\u043a\u0430 ${w} \u043d\u0430 ${h} \u044d\u0442\u043e\u0439 \u0441\u0435\u0442\u0438 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442`);
const over = (kind.same || op.t === 'add') && this.last[op.i[0]] === i;
if (kind.same && !over) throw bad('\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0438\u0441\u043f\u043e\u0440\u0442\u0438\u0442 \u043d\u0443\u0436\u043d\u0443\u044e \u043a\u0430\u0440\u0442\u0438\u043d\u043a\u0443');
const spot = over ? spots[op.i[0]] : put(y.h * rowBytes(y)), need = kind.draft?.(op, xs) ?? 0, tmp = need ? put(need) : null;
y.at = spot[0];
y.tmp = tmp ? tmp[0] : 0;
if (tmp) free(tmp);
for (const x of new Set(op.i)) if (this.last[x] === i && !(over && x === op.i[0])) free(spots[x]);
images.push(y);
spots.push(spot);
});
return {images, size};
}
alive() { if (this.closed) throw bad('\u0421\u0435\u0442\u044c \u0447\u0442\u0435\u043d\u0438\u044f \u0442\u0435\u043a\u0441\u0442\u0430 \u0443\u0436\u0435 \u0437\u0430\u043a\u0440\u044b\u0442\u0430'); }
close() {
if (this.closed) return;
this.closed = true;
const {kernels} = this;
kernels.turn = kernels.turn.then(() => kernels.drop(this.at));
}
}
function clock(pause, wait = WAIT) {
let last = performance.now();
return {
due: () => pause && performance.now() - last > wait,
async now() { await pause(); last = performance.now(); },
};
}
return {openKernels, Net};
})();
const $eyes$src = (() => {
const {TextReader, TextReader_Known} = $engine$out;
const {Session} = $jre$out;
const {Net, openKernels} = $net$ocr;
const {now} = $util$src;
class Eyes {
#reader = null;
#nets = [];
constructor(models, pause) {
this.models = models;
this.pause = pause;
}
async open() {
if (this.#reader) return;
const {kernels, find, read, chars} = await this.models(), core = await openKernels(kernels);
this.#nets = [await Net.open(core, find, this.pause), await Net.open(core, read, this.pause)];
const [a, b] = this.#nets.map(n => new Session(n, this.pause));
this.#reader = new TextReader(null, a, b, chars, new TextReader_Known());
}
async read(clip, width, height, rgba) {
const since = now(), lines = [];
for (const l of await this.#reader.scan(rgba, 0, width, height, clip)) lines.push([l._text, l._x0, l._y0, l._x1, l._y1]);
return {lines, took: now() - since};
}
close() {
for (const n of this.#nets.splice(0)) n.close();
this.#reader = null;
}
}
return {Eyes};
})();
const $reader$src = (() => {
const {Bounds_Line} = $engine$out;
const {$List} = $jre$out;
const {Bell, now} = $util$src;
class Task {
#bell = new Bell();
lines = null;
done = false;
constructor(shot, clip, order) {
Object.assign(this, {shot, clip, order});
}
finish(lines) {
this.lines = lines;
if (lines) this.shot = null;
this.done = true;
this.#bell.ring();
}
async wait(ms) {
if (!this.done) await this.#bell.rest(ms);
return this.done;
}
}
class Reader {
#tasks = [];
#busy = 0;
#open = false;
#opening = null;
spent = 0;
frames = 0;
constructor(eyes, fault) {
this.eyes = eyes;
this.fault = fault;
}
get opened() {
return this.#open;
}
async open() {
if (this.#open) return;
await (this.#opening ??= this.eyes.open().finally(() => { this.#opening = null; }));
this.#open = true;
this.#go();
}
add(task) {
this.#tasks.push(task);
this.#go();
}
first(task, order) {
if (this.#tasks.includes(task)) task.order = order;
}
forget(clip) {
const gone = this.#tasks.filter(t => t.clip === clip);
this.#tasks = this.#tasks.filter(t => t.clip !== clip);
for (const t of gone) t.finish(null);
}
close() {
if (!this.#open) return;
this.#open = false;
for (const t of this.#tasks.splice(0)) t.finish(null);
this.eyes.close();
}
#go() {
while (this.#open && this.#busy < 2 && this.#tasks.length) {
const task = this.#tasks.reduce((a, b) => b.order < a.order ? b : a);
this.#tasks.splice(this.#tasks.indexOf(task), 1);
this.#busy++;
this.#read(task).finally(() => {
this.#busy--;
this.#go();
});
}
}
async #read(task) {
try {
const {shot} = task, rgba = await shot.rgba(), since = now(), {lines, took} = await this.eyes.read(task.clip, shot.width, shot.height, rgba), out = new $List();
for (const [text, x0, y0, x1, y1] of lines) out.add(new Bounds_Line(text, x0, y0, x1, y1));
this.spent += took ?? now() - since;
this.frames++;
task.finish(out);
} catch (e) {
this.fault('\u0447\u0442\u0435\u043d\u0438\u0435 \u043a\u0430\u0434\u0440\u0430', e);
task.finish(null);
}
}
}
return {Task, Reader};
})();
const $mp4$video = (() => {
const MOST = 500_000, KNOWN = /^(avc1|avc3|hvc1|hev1)$/;
const ROOM = {9: 396, 10: 396, 11: 900, 12: 2376, 13: 2376, 20: 2376, 21: 4752, 22: 8100, 30: 8100, 31: 18000, 32: 20480, 40: 32768,
41: 32768, 42: 34816, 50: 110400, 51: 184320, 52: 184320, 60: 696320, 61: 696320, 62: 696320};
const broken = why => new Error('mp4 \u0438\u0441\u043f\u043e\u0440\u0447\u0435\u043d: ' + why);
const hex = v => v.toString(16).padStart(2, '0');
const name = (v, p) => String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3));
const long = (v, p) => v.getUint32(p) * 2 ** 32 + v.getUint32(p + 4);
const rest = (v, p) => new DataView(v.buffer, v.byteOffset + p, v.byteLength - p);
function* boxes(v) {
for (let p = 0; v.byteLength - p >= 8;) {
const wide = v.getUint32(p) === 1, head = wide ? 16 : 8, size = wide ? long(v, p + 8) : v.getUint32(p);
if (size < head || size > v.byteLength - p) throw broken(`\u0447\u0430\u0441\u0442\u044c ${name(v, p + 4)} \u0434\u043b\u0438\u043d\u043e\u0439 ${size}`);
yield {type: name(v, p + 4), v: new DataView(v.buffer, v.byteOffset + p + head, size - head)};
p += size;
}
}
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
if (!found) throw broken('\u043d\u0435\u0442 \u0447\u0430\u0441\u0442\u0438 ' + path.at(-1));
return found;
}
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
if (this.#at >= this.#data.length * 8) throw new RangeError('\u043e\u043f\u0438\u0441\u0430\u043d\u0438\u0435 \u043f\u043e\u0442\u043e\u043a\u0430 \u043a\u043e\u043d\u0447\u0438\u043b\u043e\u0441\u044c');
v = v * 2 + (this.#data[this.#at >> 3] >> 7 - (this.#at & 7) & 1);
}
return v;
}
ue() {
let n = 0;
while (!this.take(1)) if (++n > 32) throw new RangeError('\u0441\u043b\u0438\u0448\u043a\u043e\u043c \u0434\u043b\u0438\u043d\u043d\u043e\u0435 \u0447\u0438\u0441\u043b\u043e');
return 2 ** n - 1 + this.take(n);
}
se() {
const v = this.ue();
return v % 2 ? (v + 1) / 2 : -v / 2;
}
}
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
function traits(read, data) {
const out = {full: false, delay: 0};
try {
read(data, out);
} catch (e) {
if (!(e instanceof RangeError)) throw e;
}
return out;
}
function codec(type, d) {
if (type === 'avc1' || type === 'avc3') {
if (d.length < 7 || d[0] !== 1) throw broken('\u043e\u043f\u0438\u0441\u0430\u043d\u0438\u0435 avcC');
const size = d[5] & 31 && d.length > 8 ? d[6] << 8 | d[7] : 0;
return {codec: `${type}.${hex(d[1])}${hex(d[2])}${hex(d[3])}`, ...traits(advanced, d.subarray(8, 8 + size))};
}
if (d.length < 23 || d[0] !== 1) throw broken('\u043e\u043f\u0438\u0441\u0430\u043d\u0438\u0435 hvcC');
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
function shift(trak, common, scale) {
const v = inside(trak, 'edts', 'elst'), count = v ? v.getUint32(4) : 0, wide = v && v.getUint8(0) === 1;
if (!count || count > 2) return 0;
const start = i => wide ? v.getInt32(16 + i * 20) * 2 ** 32 + v.getUint32(20 + i * 20) : v.getInt32(12 + i * 12);
if (start(0) !== -1) return -Math.max(0, start(0));
const empty = Math.floor(((wide ? long(v, 8) : v.getUint32(8)) * scale + Math.floor(common / 2)) / common);
return empty - (count > 1 ? Math.max(0, start(1)) : 0);
}
function rotation(v) {
const p = v.getUint8(0) === 1 ? 52 : 40, key = [0, 4, 12, 16].map(i => v.getInt32(p + i) / 65536).join();
return {'0,1,-1,0': 90, '-1,0,0,-1': 180, '0,-1,1,0': 270}[key] ?? 0;
}
function tables(stbl, size, add) {
const sizes = need(stbl, 'stsz'), same = sizes.getUint32(4), n = sizes.getUint32(8);
if (!n) return;
if (n > MOST || same * n > size) throw broken(`\u043a\u0430\u0434\u0440\u043e\u0432 ${n}`);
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
if (i < n) throw broken('\u0432\u0440\u0435\u043c\u044f \u0435\u0441\u0442\u044c \u043d\u0435 \u0443 \u0432\u0441\u0435\u0445 \u043a\u0430\u0434\u0440\u043e\u0432');
i = 0;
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
if (i < n) throw broken('\u043c\u0435\u0441\u0442\u043e \u0435\u0441\u0442\u044c \u043d\u0435 \u0443 \u0432\u0441\u0435\u0445 \u043a\u0430\u0434\u0440\u043e\u0432');
if (!keys) main.fill(1);
else for (let k = keys.getUint32(4); k > 0; k--) {
const at = keys.getUint32(4 + k * 4) - 1;
if (at < n) main[at] = 1;
}
for (i = 0; i < n; i++) add(when[i], steps[i], places[i], same || sizes.getUint32(12 + i * 4), main[i] === 1);
}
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
if (count() + n > MOST) throw broken(`\u043a\u0430\u0434\u0440\u043e\u0432 ${n}`);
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
if (!entry || !KNOWN.test(entry.type)) return kind && name(kind, 8) === 'vide' ? {codec: '', name: entry ? entry.type : '\u0431\u0435\u0437 \u043e\u043f\u0438\u0441\u0430\u043d\u0438\u044f'} : null;
if (!scale || !common) throw broken('\u043d\u0435\u0442 \u0434\u0435\u043b\u0435\u043d\u0438\u0439 \u0432\u0440\u0435\u043c\u0435\u043d\u0438');
if (entries.length > 1) return {codec: '', name: '\u0438\u0437 \u043d\u0435\u0441\u043a\u043e\u043b\u044c\u043a\u0438\u0445 \u0432\u0438\u0434\u043e\u0432 \u0432\u0438\u0434\u0435\u043e'};
const setup = need(rest(entry.v, 78), entry.type.startsWith('avc') ? 'avcC' : 'hvcC'), samples = [], by = shift(trak, common, scale);
const description = new Uint8Array(setup.buffer, setup.byteOffset, setup.byteLength).slice();
const add = (at, step, offset, size, key) => {
if (size && offset + size > bytes.length) throw new Error(`\u0444\u0430\u0439\u043b \u043e\u0431\u0440\u0435\u0437\u0430\u043d: \u043d\u0435\u0442 \u043a\u0430\u0434\u0440\u0430 ${samples.length + 1}`);
samples.push({time: Math.trunc((at + by) * 1e6 / scale) / 1e6, duration: step / scale, offset, size, key});
};
tables(stbl, bytes.length, add);
if (pieces.length) fragments(movie, pieces, title.getUint32(title.getUint8(0) === 1 ? 20 : 12), add, () => samples.length);
if (!samples.length) throw broken('\u043d\u0435\u0442 \u043d\u0438 \u043e\u0434\u043d\u043e\u0433\u043e \u043a\u0430\u0434\u0440\u0430');
const length = wide ? long(head, 24) : head.getUint32(16), known = length > 0 && length < (wide ? 2 ** 63 : 2 ** 32 - 1);
return {name: entry.type, ...codec(entry.type, description), description, width: entry.v.getUint16(24), height: entry.v.getUint16(26), rotation: rotation(title),
duration: known ? Math.trunc(length * 1e6 / scale) / 1e6 : samples.reduce((far, s) => Math.max(far, s.time + s.duration), 0), samples};
}
function read(bytes) {
const all = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), pieces = [];
let movie = null, other = null;
for (let p = 0; all.byteLength - p >= 8;) {
const wide = all.getUint32(p) === 1 && all.byteLength - p >= 16, head = wide ? 16 : 8, type = name(all, p + 4);
const size = wide ? long(all, p + 8) : all.getUint32(p) || (type === 'mdat' && !pieces.length ? all.byteLength - p : 0);
if (size < head || size > all.byteLength - p) {
if (movie && !pieces.length && type !== 'moof') break;
throw p ? broken(`\u0447\u0430\u0441\u0442\u044c ${type} \u0434\u043b\u0438\u043d\u043e\u0439 ${size}, \u0430 \u0432 \u0444\u0430\u0439\u043b\u0435 \u043e\u0441\u0442\u0430\u043b\u043e\u0441\u044c ${all.byteLength - p}`) : new Error('\u044d\u0442\u043e \u043d\u0435 mp4');
}
const v = new DataView(all.buffer, all.byteOffset + p + head, size - head);
if (type === 'moov') movie ??= v;
else if (type === 'moof') pieces.push({at: p, v});
p += size;
}
if (!movie) throw broken('\u043d\u0435\u0442 \u043e\u043f\u0438\u0441\u0430\u043d\u0438\u044f \u0440\u043e\u043b\u0438\u043a\u0430');
for (const b of boxes(movie)) {
if (b.type !== 'trak') continue;
const found = track(bytes, movie, b.v, pieces);
if (found && found.codec) return found;
other ??= found;
}
return other;
}
function parse(bytes) {
try {
return read(bytes);
} catch (e) {
if (e instanceof RangeError) throw broken('\u0437\u0430\u043f\u0438\u0441\u044c \u0432\u044b\u0445\u043e\u0434\u0438\u0442 \u0437\u0430 \u0441\u0432\u043e\u0438 \u0433\u0440\u0430\u043d\u0438\u0446\u044b');
throw e;
}
}
return {parse};
})();
const $tiny$video = (() => {
const WIDE = 40;
const EACH = 0x00ff00ff, f = Math.fround;
const RED = f(1.793), GREEN = f(.213), OLIVE = f(.533), BLUE = f(2.112), LIGHT = f(1.164);
const clip = v => v < 0 ? 0 : v > 255 ? 255 : v;
const high = (width, height) => Math.max(12, Math.min(90, Math.round(f(f(WIDE * height) / width))));
class Tiny {
#even = new Int32Array(0);
#odd = new Int32Array(0);
#luma = new Int32Array(0);
#blue = new Int32Array(0);
#red = new Int32Array(0);
#words = new Int32Array(0);
#cells(data, from, stride, step, w, h, tall, out, twin) {
const n = w * step + 3 >> 2, base = data.byteOffset + from, line = stride >> 2;
if ((base | stride) & 3 || (base >> 2) + (h - 1) * line + n > this.#words.length) {
this.#slow(data, from, stride, step, w, h, tall, out);
if (twin) this.#slow(data, from + 1, stride, step, w, h, tall, twin);
return;
}
if (this.#even.length < n) {
this.#even = new Int32Array(n);
this.#odd = new Int32Array(n);
}
const words = this.#words, even = this.#even, odd = this.#odd;
for (let j = 0, o = 0; j < tall; j++, o += WIDE) {
const y0 = Math.floor(j * h / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / tall));
const top = (base >> 2) + y0 * line, end = (base >> 2) + y1 * line;
let i = 0;
for (; i + 1 < n; i += 2) {
let a = 0, b = 0, c = 0, d = 0;
for (let p = top + i; p < end; p += line) {
const v = words[p], u = words[p + 1];
a = a + (v & EACH) | 0;
b = b + (v >>> 8 & EACH) | 0;
c = c + (u & EACH) | 0;
d = d + (u >>> 8 & EACH) | 0;
}
even[i] = a;
odd[i] = b;
even[i + 1] = c;
odd[i + 1] = d;
}
if (i < n) {
let a = 0, b = 0;
for (let p = top + i; p < end; p += line) {
a = a + (words[p] & EACH) | 0;
b = b + (words[p] >>> 8 & EACH) | 0;
}
even[i] = a;
odd[i] = b;
}
for (let k = 0; k < WIDE; k++) {
const x0 = Math.floor(k * w / WIDE), x1 = Math.max(x0 + 1, Math.floor((k + 1) * w / WIDE)), all = (y1 - y0) * (x1 - x0);
let sum = 0, more = 0;
if (step === 1) for (let x = x0; x < x1; x++) sum += (x & 1 ? odd[x >> 2] : even[x >> 2]) >>> (x & 2) * 8 & 0xffff;
else for (let x = x0; x < x1; x++) {
sum += even[x >> 1] >>> (x & 1) * 16 & 0xffff;
more += odd[x >> 1] >>> (x & 1) * 16 & 0xffff;
}
out[o + k] = Math.floor((sum * 256 + (all >> 1)) / all);
if (twin) twin[o + k] = Math.floor((more * 256 + (all >> 1)) / all);
}
}
}
#slow(data, from, stride, step, w, h, tall, out) {
for (let j = 0, o = 0; j < tall; j++) {
const y0 = Math.floor(j * h / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / tall));
for (let i = 0; i < WIDE; i++, o++) {
const x0 = Math.floor(i * w / WIDE), x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / WIDE)), all = (y1 - y0) * (x1 - x0);
let sum = 0;
for (let y = y0; y < y1; y++) for (let x = x0, p = from + y * stride + x0 * step; x < x1; x++, p += step) sum += data[p];
out[o] = Math.floor((sum * 256 + (all >> 1)) / all);
}
}
}
make(data, at, tall = high(at.width, at.height)) {
const {width, height, left = 0, top = 0, uvStride, uvStep} = at, n = WIDE * tall, cw = width + 1 >> 1, ch = height + 1 >> 1;
if (this.#words.buffer !== data.buffer) this.#words = new Int32Array(data.buffer, 0, data.buffer.byteLength >> 2);
if (this.#luma.length !== n) {
this.#luma = new Int32Array(n);
this.#blue = new Int32Array(n);
this.#red = new Int32Array(n);
}
const luma = this.#luma, blue = this.#blue, red = this.#red, shift = (top >> 1) * uvStride + (left >> 1) * uvStep;
this.#cells(data, at.y + top * at.yStride + left, at.yStride, 1, width, height, tall, luma, null);
if (uvStep === 2 && at.v === at.u + 1) this.#cells(data, at.u + shift, uvStride, 2, cw, ch, tall, blue, red);
else {
this.#cells(data, at.u + shift, uvStride, uvStep, cw, ch, tall, blue, null);
this.#cells(data, at.v + shift, uvStride, uvStep, cw, ch, tall, red, null);
}
if (at.full) for (let i = 0; i < n; i++) {
luma[i] = 4096 + Math.round(luma[i] * 219 / 255);
blue[i] = 32768 + Math.round((blue[i] - 32768) * 224 / 255);
red[i] = 32768 + Math.round((red[i] - 32768) * 224 / 255);
}
const out = new Int32Array(n);
for (let i = 0; i < n; i++) {
const c = f(LIGHT * (luma[i] / 256 - 16)), b = blue[i] / 256 - 128, r = red[i] / 256 - 128;
out[i] = clip(Math.round(f(c + f(RED * r)))) << 20 | clip(Math.round(f(f(c - f(GREEN * b)) - f(OLIVE * r)))) << 10
| clip(Math.round(f(c + f(BLUE * b))));
}
return out;
}
mix(data, width, height, swap, tall = high(width, height)) {
const words = new Int32Array(data.buffer, data.byteOffset, width * height), out = new Int32Array(WIDE * tall);
for (let j = 0, o = 0; j < tall; j++) {
const y0 = Math.floor(j * height / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * height / tall));
for (let i = 0; i < WIDE; i++, o++) {
const x0 = Math.floor(i * width / WIDE), x1 = Math.max(x0 + 1, Math.floor((i + 1) * width / WIDE)), all = (y1 - y0) * (x1 - x0);
let low = 0, green = 0, top = 0;
for (let y = y0; y < y1; y++) for (let p = y * width + x0, end = y * width + x1; p < end; p++) {
low += words[p] & 255;
green += words[p] >> 8 & 255;
top += words[p] >> 16 & 255;
}
const mean = v => Math.floor((v + (all >> 1)) / all);
out[o] = mean(swap ? top : low) << 20 | mean(green) << 10 | mean(swap ? low : top);
}
}
return out;
}
}
return {WIDE, high, Tiny};
})();
const $frames$video = (() => {
const {parse} = $mp4$video;
const {Tiny, high} = $tiny$video;
const WIDEST = 1280, HIGHEST = 2048;
const TICK = 250, STUCK = 16;
const AHEAD = 4, FARTHEST = 32;
class Unfit extends Error {}
const EDGE = 384, LIMIT = Uint8Array.from({length: 1024}, (_, i) => Math.max(0, Math.min(255, i - EDGE)));
function patient(work) {
return new Promise((done, fail) => {
let left = STUCK, timer = 0;
const tick = () => {
if (left-- > 0) timer = setTimeout(tick, TICK);
else fail(new Error('\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u043e\u0442\u0432\u0435\u0447\u0430\u0435\u0442'));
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
class Order {
constructor({samples, delay}) {
const n = samples.length;
this.samples = samples;
this.index = Array.from(samples, (_, i) => i).sort((a, b) => samples[a].time - samples[b].time || a - b);
this.rank = new Int32Array(n);
this.times = Float64Array.from(this.index, i => samples[i].time);
this.index.forEach((i, r) => { this.rank[i] = r; });
const seen = new Uint8Array(n);
let most = 0;
for (let i = 0, out = 0; i < n; i++) {
seen[this.rank[i]] = 1;
while (seen[out]) out++;
most = Math.max(most, i + 1 - out);
}
this.delay = Math.max(most, delay);
}
key(r) {
let i = this.index[r];
while (i > 0 && !(this.samples[i].key && this.rank[i] <= r)) i--;
return i;
}
}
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
#sent = new Map();
#ready = new Map();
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
get full() {
return this.#sent.size + this.#ready.size >= this.limit;
}
feed() {
const {samples, rank} = this.#order;
while (this.next < samples.length && !this.full && !this.error) {
const i = this.next++, s = samples[i];
if (!s.size || this.first && rank[i] < rank[this.first]) continue;
this.#sent.set(rank[i], i);
try {
this.#decoder.decode(new EncodedVideoChunk({type: s.key || i === this.first ? 'key' : 'delta', timestamp: rank[i] * 1000,
data: this.#bytes.subarray(s.offset, s.offset + s.size)}));
} catch (e) {
this.#fail(e);
}
}
if (this.next < samples.length || this.#ending || this.error) return;
this.#ending = true;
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
for (const [rank, index] of this.#sent) if (rank < r && index < i) this.#sent.delete(rank);
if (r < this.#need) frame.close();
else this.#ready.set(r, frame);
this.feed();
this.#wake();
}
#fail(e) {
if (this.#dead) return;
this.error ??= e;
this.#wake();
}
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
waits(r) {
return this.#sent.has(r) || this.#order.index[r] >= this.next;
}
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
function plans({codec, description, width, height}, software) {
const kinds = [{codec, description}], order = ['prefer-hardware', 'no-preference', 'prefer-software'];
if (software) order.reverse();
if (codec.startsWith('avc')) {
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
if (e instanceof TypeError || e.name === 'NotSupportedError') return false;
throw e;
}
}
let desk = null, pen = null;
function sheet(width, height) {
if (!pen) {
if (typeof OffscreenCanvas === 'function') desk = new OffscreenCanvas(width, height);
else if (typeof document === 'object') desk = document.createElement('canvas');
pen = desk && desk.getContext('2d', {willReadFrequently: true});
if (!pen) throw new Error('\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u0434\u0430\u043b \u0445\u043e\u043b\u0441\u0442');
}
if (desk.width !== width || desk.height !== height) {
desk.width = width;
desk.height = height;
}
return pen;
}
class Shot {
#data;
#at;
constructor(width, height, data, at) {
this.width = width;
this.height = height;
this.bytes = data.length;
this.#data = data;
this.#at = at;
}
async rgba(to) {
return this.paint(to);
}
paint(to) {
const {width, height} = this, n = width * height, data = this.#data;
const out = to && to.length === n * 4 && !(to.byteOffset & 3) ? to : new Uint8ClampedArray(n * 4);
if (!this.#at) {
out.set(data);
return out;
}
const words = new Int32Array(out.buffer, out.byteOffset, n), {y, yStride, u, v, uvStride, uvStep, full} = this.#at;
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
class Packed {
#blob;
constructor(width, height, blob) {
this.width = width;
this.height = height;
this.bytes = blob.size;
this.#blob = blob;
}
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
class Frames {
at = -1;
duration = 0;
width = 0;
height = 0;
start = 0;
lost = 0;
name = '';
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
#given = 0;
#fell = -1;
#tries = 0;
#closed = false;
#frame = null;
#view = null;
#small = null;
#room = new ArrayBuffer(0);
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
if (begin > 0 && begin < .2) this.start = begin;
this.#full = track.full;
}
static async open(bytes, {software = false} = {}) {
const track = parse(bytes);
if (!track) throw new Unfit('\u043d\u0435\u0442 \u0432\u0438\u0434\u0435\u043e \u0432 \u0444\u0430\u0439\u043b\u0435');
if (!track.codec) throw new Unfit(`\u0432\u0438\u0434\u0435\u043e ${track.name} \u0437\u0434\u0435\u0441\u044c \u043d\u0435 \u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044f`);
if (track.rotation) throw new Unfit('\u043f\u043e\u0432\u0451\u0440\u043d\u0443\u0442\u043e\u0435 \u0432\u0438\u0434\u0435\u043e');
if (typeof VideoDecoder !== 'function') throw new Error('\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u0443\u043c\u0435\u0435\u0442 \u0440\u0430\u0437\u0431\u0438\u0440\u0430\u0442\u044c \u0432\u0438\u0434\u0435\u043e \u043f\u043e \u043a\u0430\u0434\u0440\u0430\u043c, \u043d\u0443\u0436\u0435\u043d Safari 16.4 \u0438\u043b\u0438 \u043d\u043e\u0432\u0435\u0435');
const made = new Frames(bytes, track, software);
if (!await made.#choose()) throw new Unfit(`\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u0447\u0438\u0442\u0430\u0435\u0442 ${track.codec} ${track.width}x${track.height}`);
return made;
}
#size(width, height) {
const thin = width > WIDEST || height > HIGHEST ? 2 : 1;
this.width = Math.floor(width / thin);
this.height = Math.floor(height / thin);
return thin;
}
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
async next() {
this.#letGo();
for (let idle = 0; ;) {
if (this.#closed) throw new Error('\u043a\u0430\u0434\u0440\u044b \u0437\u0430\u043a\u0440\u044b\u0442\u044b');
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
else if (run.full && (run.made || idle > 3)) {
this.#limit = Math.min(FARTHEST, this.#limit + 8);
run.limit += 8;
}
if (idle < STUCK) continue;
this.#drop();
throw new Error('\u0434\u0435\u043a\u043e\u0434\u0435\u0440 \u043d\u0435 \u043e\u0442\u0432\u0435\u0447\u0430\u0435\u0442');
}
const empty = this.#run && !this.#run.made;
this.#drop();
if (empty) throw new Error('\u0434\u0435\u043a\u043e\u0434\u0435\u0440 \u043d\u0435 \u043e\u0442\u0434\u0430\u043b \u043d\u0438 \u043e\u0434\u043d\u043e\u0433\u043e \u043a\u0430\u0434\u0440\u0430');
return false;
}
#begin(first) {
return new Run(this.#bytes, this.#order, this.#plan, first, this.#need, this.#limit, () => this.#wake());
}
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
async #recover(run) {
this.#drop();
if (this.#works) {
this.#tries = this.#given > this.#fell ? 0 : this.#tries + 1;
this.#fell = this.#given;
if (this.#tries === 1) await this.#pause(1000);
if (this.#tries < 2) return;
} else if (await this.#choose()) return;
throw new Error('\u0434\u0435\u043a\u043e\u0434\u0435\u0440 \u043e\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u043b\u0441\u044f: ' + run.error.message, {cause: run.error});
}
#letGo() {
this.#frame?.close();
this.#frame = this.#view = this.#small = null;
}
#drop() {
this.#run?.stop();
this.#run = null;
}
seek(t) {
if (this.#closed) throw new Error('\u043a\u0430\u0434\u0440\u044b \u0437\u0430\u043a\u0440\u044b\u0442\u044b');
this.#letGo();
const {times} = this.#order, from = Math.max(0, t), run = this.#run;
let need = 0;
for (let to = times.length; need < to;) {
const middle = need + to >> 1;
if (times[middle] - this.start < from) need = middle + 1;
else to = middle;
}
if (run && need >= this.#need && need < times.length && this.#order.key(need) <= run.next) run.skip(need);
else this.#drop();
this.#need = need;
}
async load() {
if (this.#small) return this.#small;
const frame = this.#frame;
if (!frame) throw new Error('\u043d\u0435\u0442 \u0442\u0435\u043a\u0443\u0449\u0435\u0433\u043e \u043a\u0430\u0434\u0440\u0430');
const box = frame.visibleRect, kind = ` ${frame.format} ${frame.colorSpace?.fullRange ? '0..255' : '16..235'}`;
const view = await this.#copy(frame, box) ?? this.#draw(frame, box);
if (this.#frame !== frame) throw new Error('\u043a\u0430\u0434\u0440 \u0441\u043c\u0435\u043d\u0438\u043b\u0441\u044f \u0440\u0430\u043d\u044c\u0448\u0435, \u0447\u0435\u043c \u0435\u0433\u043e \u0437\u0430\u0431\u0440\u0430\u043b\u0438');
frame.close();
this.#frame = null;
if (!this.#tall) this.name += kind;
this.#size(box.width, box.height);
this.#tall ||= high(box.width, box.height);
this.#view = view;
return this.#small = view.at ? this.#tiny.make(view.data, view.at, this.#tall) : this.#tiny.mix(view.data, view.width, view.height, view.swap, this.#tall);
}
async #copy(frame, box) {
const {format} = frame, {width, height} = box, planes = format === 'I420' || format === 'NV12';
if (!planes && !/^(RGB|BGR)[AX]$/.test(format ?? '')) return null;
const left = planes ? box.x % 2 : 0, top = planes ? box.y % 2 : 0;
const w = left ? Math.min(width + 2 & ~1, frame.codedWidth - box.x + 1) : width, h = top ? Math.min(height + 2 & ~1, frame.codedHeight - box.y + 1) : height;
const wide = w + 15 & ~15, half = wide * h, cut = h + 1 >> 1, view = {width, height, at: null, swap: format?.[0] === 'B'};
let layout = [{offset: 0, stride: width * 4}], size = width * height * 4;
if (planes) {
const nv = format === 'NV12', stride = nv ? wide : wide / 2, u = half, v = nv ? half + 1 : half + stride * cut;
layout = nv ? [{offset: 0, stride: wide}, {offset: u, stride}] : [{offset: 0, stride: wide}, {offset: u, stride}, {offset: v, stride}];
size = half + wide * cut;
view.at = {y: 0, yStride: wide, u, v, uvStride: stride, uvStep: nv ? 2 : 1, left, top, width, height, full: frame.colorSpace?.fullRange === true && !this.#full};
}
if (this.#room.byteLength < size) this.#room = new ArrayBuffer(size + 7 & ~7);
view.data = new Uint8Array(this.#room, 0, size);
try {
await patient(frame.copyTo(view.data, left || top ? {rect: {x: box.x - left, y: box.y - top, width: w, height: h}, layout} : {layout}));
return view;
} catch (e) {
if (this.#frame !== frame || e.message === '\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043d\u0435 \u043e\u0442\u0432\u0435\u0447\u0430\u0435\u0442') throw e;
return null;
}
}
#draw(frame, {width, height}) {
const to = sheet(width, height);
to.drawImage(frame, 0, 0, width, height);
return {width, height, at: null, swap: false, data: to.getImageData(0, 0, width, height).data};
}
shot() {
if (!this.#view) throw new Error('\u043a\u0430\u0434\u0440 \u043d\u0435 \u0437\u0430\u0431\u0440\u0430\u043d');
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
thinned(at.y + at.top * at.yStride + at.left, at.yStride, 1, w, h, 0);
thinned(at.u, at.uvStride, at.uvStep, cw, ch, n);
thinned(at.v, at.uvStride, at.uvStep, cw, ch, n + cw * ch);
return new Shot(w, h, out, {y: 0, yStride: w, u: n, v: n + cw * ch, uvStride: cw, uvStep: 1, full: at.full});
}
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
this.trouble = new Error('\u0445\u043e\u043b\u0441\u0442 \u0432\u0435\u0440\u043d\u0443\u043b \u0434\u0440\u0443\u0433\u0443\u044e \u043a\u0430\u0440\u0442\u0438\u043d\u043a\u0443');
} catch (e) {
this.trouble = e;
}
this.#loose = true;
return own;
}
async #same(data, made) {
const back = await made.rgba();
let far = 0, n = 0;
for (let i = 0; i < data.length; i += 4 * 101, n += 3) for (let k = 0; k < 3; k++) far += Math.abs(data[i + k] - back[i + k]);
return this.#trusted = far / n < 12;
}
close() {
this.#closed = true;
this.#letGo();
this.#drop();
this.#wake();
this.#room = new ArrayBuffer(0);
this.#bytes = this.#order = this.#ink = null;
}
}
return {Unfit, Frames};
})();
const $film$src = (() => {
const {Bounds_Stop, Scan_Page} = $engine$out;
const {Frames} = $frames$video;
const {high} = $tiny$video;
const {Bell, now} = $util$src;
const {Task} = $reader$src;
const SPARE = 230, SHORT = SPARE / 2 - 1, PATIENCE = 20_000, CLOSE = .12;
const NOW = -2, SOON = -1;
const mark = t => Math.floor(t * 30 + .01);
const middle = mark => (mark + .5) / 30;
class Film {
#small;
#every;
#length;
#pages = new Map();
#spare = new Map();
#bell = new Bell();
#pass;
#spot = null;
#reached = 0;
#whole = Infinity;
#closed = false;
#since = now();
passed = false;
broken = '';
spots = 0;
took = 0;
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
if (!this.#closed) this.fault?.('\u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440 \u0440\u043e\u043b\u0438\u043a\u0430', e);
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
if (task.shot) this.#spare.set(m, task.shot);
throw new Bounds_Stop(true);
}
soon(m) {
if (this.#closed || this.#pages.has(m)) return;
const shot = this.#take(m);
if (shot) this.#ask(m, shot, SOON);
}
async #fetch(m) {
this.#turn();
try {
this.#spot ??= await Frames.open(this.data, {software: this.software});
const spot = this.#spot;
this.spots++;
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
if (!this.#closed) this.fault?.('\u043e\u0442\u0434\u0435\u043b\u044c\u043d\u044b\u0439 \u043a\u0430\u0434\u0440', e);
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
this.data = null;
this.#small.fill(null);
}
}
return {Film};
})();
const $watch$src = (() => {
const {Clip, Clip_Source, Report, Scan, Speech, Verdict, Words} = $engine$out;
const {$List} = $jre$out;
const {Bell, Plain, breathe, now, why} = $util$src;
const {Film} = $film$src;
const {Unfit} = $frames$video;
const REMEMBER = 200, WARM = 12;
const LOADERS = 2;
const TRIES = 3, PAUSE = 30_000;
const STAY = 30_000, IDLE = 20_000;
const ROOM = 24 << 20;
const SLICE = 8;
const MARGIN = 14;
class Watch {
#bell = new Bell();
#clips = new Map();
#wanted = [];
#open = [];
#warm = [];
#told = [];
#words = null;
#past = null;
#left = 0;
#count = 0;
#bytes = 0;
#broken = 0;
#started = false;
#turn = null;
#stale = false;
#asked = null;
hidden = false;
light = false;
constructor({reader, net, say, fault, told}) {
Object.assign(this, {reader, net, say, fault, told});
}
clip(id) {
return this.#clips.get(id);
}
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
this.reader.open().then(() => this.say(`\u0441\u0435\u0442\u0438 \u043e\u0442\u043a\u0440\u044b\u0442\u044b \u0437\u0430 ${Math.round(now() - this.#left0)} \u043c\u0441`), e => this.fault('\u0441\u0435\u0442\u0438 \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u043b\u0438\u0441\u044c', e));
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
#hurry() {
const first = this.#wanted[0], turn = this.#turn, s = first?._scan;
if (turn && !this.#wanted.includes(turn) || first && first !== turn && !first._over && first._data && !(s && s.rough())) this.#stale = true;
}
async report({clip, refused, at, what, skips, undone, facts, video, log, ms}) {
let c = this.#clips.get(clip.id);
if (c) await this.#explain(c, ms);
else {
c = new Clip(clip.id, 0, clip.length, [], clip.paid, $List.from(clip.voice));
c._link = clip.link;
c._refused = refused || '\u043e\u0447\u0435\u0440\u0435\u0434\u044c \u0434\u043e \u043d\u0435\u0433\u043e \u043d\u0435 \u0434\u043e\u0448\u043b\u0430';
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
#describe(c) {
try {
if (c._scan) c._report = Report.details(c._scan);
} catch (e) {
this.fault('\u0440\u0430\u0437\u0431\u043e\u0440 \u0434\u043b\u044f \u043e\u0442\u0447\u0451\u0442\u0430', e);
}
}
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
this.fault('\u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0430', e);
this.#give(c, '\u0444\u0430\u0439\u043b \u043d\u0435 \u043f\u043e\u043c\u0435\u0441\u0442\u0438\u043b\u0441\u044f \u0432 \u043f\u0430\u043c\u044f\u0442\u044c');
}
c._loading = false;
}
}
async #fetch(c) {
if (c._source >= c._sources.length) {
if (c._lost > 6) c._failures = Math.max(0, c._failures - 1);
this.#give(c, '\u043d\u0435\u0442 \u0440\u0430\u0431\u043e\u0447\u0435\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 \u0444\u0430\u0439\u043b\u0430');
return;
}
let data;
try {
data = await this.net.file(c._sources[c._source], c._lost > 0, () => this.#urgent(c));
} catch (e) {
this.say(`\u0440\u043e\u043b\u0438\u043a ${c._number}: \u0444\u0430\u0439\u043b \u043d\u0435 \u0441\u043a\u0430\u0447\u0430\u043d, ${why(e)}`);
c._source++;
const lost = !(e instanceof Plain);
if (lost && c._source >= c._sources.length && c._lost++ < 6) c._source = 0;
c._later = now() + (lost ? Math.min(8000, 500 << c._lost) : 300);
return;
}
if (!data) return;
this.#bytes += data.length;
this.say(`\u0440\u043e\u043b\u0438\u043a ${c._number}: ${Math.round(c._length)} \u0441, \u0444\u0430\u0439\u043b ${data.length >> 10} \u041a\u0411 \u0437\u0430 ${c.age()} \u043c\u0441, \u0432\u0441\u0435\u0433\u043e ${this.#bytes >> 20} \u041c\u0411`);
c._lost = 0;
if (this.#wanted.includes(c)) c._data = data;
this.#hurry();
this.#bell.ring();
}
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
this.say(`\u0440\u043e\u043b\u0438\u043a ${c._number}: \u0444\u0440\u0430\u0437 ${cues.size()} \u0447\u0435\u0440\u0435\u0437 ${c.age()} \u043c\u0441`);
} catch (e) {
this.say(`\u0441\u0443\u0431\u0442\u0438\u0442\u0440\u044b \u043d\u0435 \u0441\u043a\u0430\u0447\u0430\u043d\u044b, ${why(e)}`);
}
}
}
#ready(c) {
return !c._over && c._data && now() >= c._later;
}
#pick() {
if (this.hidden) return null;
const all = this.#wanted;
for (const [i, c] of all.entries()) if (this.#ready(c) && (!c._scan || !c._scan.rough() || i === 0 && c._scan.pressing(c.position, MARGIN))) return c;
for (const [i, c] of all.entries()) if (this.#ready(c) && (i === 0 || !this.light)) return c;
return null;
}
#pressed(c) {
for (const [i, o] of this.#wanted.entries()) {
if (o === c) return false;
if (this.#ready(o) && (!o._scan || !o._scan.rough() || i === 0 && o._scan.pressing(o.position, MARGIN / 2))) return true;
}
return false;
}
#decodes(c) {
if (this.hidden) return false;
for (const o of this.#wanted) {
if (o === c) return true;
const f = o._film, s = o._scan;
if (this.#ready(o) && (f ? !f.passed : !(s && s.rough()))) return false;
}
return false;
}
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
if (now() - rested > SLICE) {
await breathe();
rested = now();
}
this.#tidy(quiet);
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
this.fault(c ? `\u0440\u043e\u043b\u0438\u043a ${c._number}` : '\u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440', e);
if (c) {
this.#close(c);
c._found = c.segments();
c._scan = null;
this.#fail(c);
} else await this.#bell.rest(1000);
}
}
}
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
async #eyes() {
if (this.reader.opened) return true;
try {
await this.reader.open();
this.#broken = 0;
return true;
} catch (e) {
this.fault('\u0441\u0435\u0442\u0438 \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u043b\u0438\u0441\u044c', e);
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
film.fault = (what, e) => this.fault(`\u0440\u043e\u043b\u0438\u043a ${c._number}, ${what}`, e);
if (!c._data) {
film.close();
return false;
}
c._film = film;
} catch (e) {
this.fault(`\u0440\u043e\u043b\u0438\u043a ${c._number} \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u043b\u0441\u044f`, e);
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
#next(c) {
c._found = c.segments();
c._data = null;
c._scan = null;
if (++c._source >= c._sources.length) this.#give(c, '\u043d\u0438 \u043e\u0434\u043d\u0430 \u0432\u0435\u0440\u0441\u0438\u044f \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u043b\u0430\u0441\u044c');
}
#give(c, reason) {
this.say(`\u0440\u043e\u043b\u0438\u043a ${c._number}: ${reason}`);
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
let text = `\u0440\u043e\u043b\u0438\u043a ${c._number}: ${Math.round(c._film.duration())} \u0441, \u043d\u0430 \u044d\u043a\u0440\u0430\u043d\u0435 \u0447\u0435\u0440\u0435\u0437 ${c._shown} \u043c\u0441, \u043d\u0430\u0447\u0430\u0442 ${c._begun}, \u043c\u043e\u043d\u0442\u0430\u0436 ${c._rough}, \u0432\u0441\u0451 ${c.age()}, \u0432\u0441\u0442\u0430\u0432\u043e\u043a ${found.size()}`;
if (c._first) text += `, \u043f\u0435\u0440\u0432\u0430\u044f \u0447\u0435\u0440\u0435\u0437 ${c._first}`;
for (const s of found) text += ` [${s._start.toFixed(2)}-${s._end.toFixed(2)} ${s._score.toFixed(1)}]`;
text += `, \u0441\u0442\u0440\u0430\u043d\u0438\u0446 ${c._scan.samples().size()}, \u043a\u0430\u0434\u0440\u044b \u0437\u0430 ${c._film.took} \u043c\u0441 (${c._film.name})`;
if (c._film.spots) text += `, \u043e\u0442\u0434\u0435\u043b\u044c\u043d\u044b\u0445 \u043a\u0430\u0434\u0440\u043e\u0432 ${c._film.spots}`;
if (this.reader.frames) text += `, \u0447\u0442\u0435\u043d\u0438\u0435 ${Math.round(this.reader.spent / this.reader.frames)} \u043c\u0441`;
this.reader.spent = this.reader.frames = 0;
if (fail) text += `, \u0441\u0431\u043e\u0439 ${failed} ${bad}`;
this.say(text);
c._took = c.age();
this.#describe(c);
this.#told = [...this.#told.filter(o => o !== c), c];
this.#close(c);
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
return {Watch};
})();
const $log$src = (() => {
const KEEP = 300, lines = [];
let sink = null;
function relay(to) {
sink = to;
}
function say(text) {
if (sink) {
sink(text);
return;
}
const d = new Date(), pad = (n, w = 2) => String(n).padStart(w, '0');
lines.push(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)} ${text}`);
if (lines.length > KEEP) lines.shift();
}
function fault(what, e) {
const own = e?.message && !e.message.includes('://') ? ` (${e.message.slice(0, 120)})` : '';
say(`[\u043e\u0448\u0438\u0431\u043a\u0430] ${what}: ${e?.name ?? '\u043d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u0430\u044f'}${own}${place(e)}`);
}
function place(e) {
const stack = e?.stack ?? '', m = /^\s*(?:at )?([\w$.#<>]*)[ @(]*[^\n]*?:(\d+):(\d+)\)?$/m.exec(stack);
if (m) return ` \u0432 ${m[1] || '?'}:${m[2]}:${m[3]}`;
const names = Array.from(stack.matchAll(/^([\w$.#<>]+)@(?!\[native)/gm), n => n[1]).slice(0, 3);
return names.length || e?.line ? ` \u0432 ${names.join(' < ') || '?'}${e.line ? `:${e.line}:${e.column}` : ''}` : '';
}
const last = () => [...lines];
return {relay, say, fault, last};
})();
const $brain$src = (() => {
const {Bell, Plain, breathe} = $util$src;
const {Eyes} = $eyes$src;
const {Reader} = $reader$src;
const {Watch} = $watch$src;
const {fault, relay, say} = $log$src;
function brain(port, eyes) {
const asked = new Map(), numbers = new WeakMap(), last = new Map();
let count = 0, segments = 0;
async function ask(what, needed = () => true) {
const n = ++count, bell = new Bell(), reply = {};
asked.set(n, answer => {
Object.assign(reply, answer, {done: true});
bell.ring();
});
port.post({...what, n});
while (!reply.done) {
if (!needed()) {
asked.delete(n);
port.post({t: 'drop', n});
return null;
}
await bell.rest(200);
}
if (reply.plain) throw new Plain(reply.plain);
if (reply.lost) throw Object.assign(new Error(reply.lost), {name: reply.lost});
return reply.data;
}
const plain = s => {
if (!numbers.has(s)) numbers.set(s, ++segments);
return {n: numbers.get(s), start: s._start, end: s._end};
};
function told(c) {
const s = c._scan, draft = c.draft(), next = {
t: 'clip', id: c._id, number: c._number, found: [...c.segments()].map(plain), draft: draft && plain(draft),
over: c._over, failed: c._failures > 0, rough: Boolean(c._over || s?.rough()), source: c._source,
}, text = JSON.stringify(next);
if (last.get(c._id) === text) return;
last.set(c._id, text);
if (last.size > 300) last.delete(last.keys().next().value);
port.post(next);
}
const reader = new Reader(eyes, fault);
const watch = new Watch({
reader, say, fault, told,
net: {
file: (source, patient, needed) => ask({t: 'file', urls: source._urls, size: source._size, patient}, needed),
text: urls => ask({t: 'text', urls}),
},
});
port.hear(m => {
if (m.t === 'want') watch.want(m.list, m.light);
else if (m.t === 'at') {
const c = watch.clip(m.id);
if (c) c.position = m.pos;
} else if (m.t === 'hide') watch.hide(m.on);
else if (m.t === 'ping') eyes.ping().then(() => port.post({t: 'pong'}));
else if (m.t === 'got') {
asked.get(m.n)?.(m);
asked.delete(m.n);
} else if (m.t === 'report') watch.report(m).then(text => port.post({t: 'reported', n: m.n, text}), e => {
fault('\u0442\u0435\u043a\u0441\u0442 \u043e\u0442\u0447\u0451\u0442\u0430', e);
port.post({t: 'reported', n: m.n, text: ''});
});
});
}
const wire = to => ({
post: (m, move = []) => to.postMessage(m, move),
hear: run => {
to.onmessage = e => run(e.data);
},
});
function thread() {
self.onmessage = ({data: {role, port, models}}) => {
self.onmessage = null;
relay(text => self.postMessage({t: 'say', text}));
if (role === 'eyes') serveEyes(wire(port), () => models);
else brain(wire(self), new FarEyes(wire(port)));
self.postMessage({t: 'ready', role});
};
}
function serveEyes(port, models) {
const eyes = new Eyes(models);
port.hear(async m => {
try {
if (m.t === 'close') eyes.close();
else if (m.t === 'ping') port.post({n: m.n});
else if (m.t === 'open') {
await eyes.open();
port.post({n: m.n});
} else port.post({n: m.n, data: await eyes.read(m.clip, m.width, m.height, new Uint8Array(m.rgba))});
} catch (e) {
port.post({n: m.n, name: e?.name ?? 'Error', message: e?.message ?? String(e)});
}
});
}
class FarEyes {
#count = 0;
#asked = new Map();
constructor(port) {
this.port = port;
port.hear(m => {
const a = this.#asked.get(m.n);
this.#asked.delete(m.n);
if (!a) return;
if (m.name) a.fail(Object.assign(new Error(m.message), {name: m.name}));
else a.done(m.data);
});
}
#ask(m, move) {
return new Promise((done, fail) => {
m.n = ++this.#count;
this.#asked.set(m.n, {done, fail});
this.port.post(m, move);
});
}
open() {
return this.#ask({t: 'open'});
}
ping() {
return this.#ask({t: 'ping'});
}
read(clip, width, height, rgba) {
const whole = rgba.byteLength === rgba.buffer.byteLength ? rgba.buffer : rgba.slice().buffer;
return this.#ask({t: 'read', clip, width, height, rgba: whole}, [whole]);
}
close() {
this.port.post({t: 'close'});
}
}
const nearEyes = models => new Eyes(models, breathe);
return {brain, thread, nearEyes};
})();
return {$util$src, $jre$out, $engine$out, $net$ocr, $eyes$src, $reader$src, $mp4$video, $tiny$video, $frames$video, $film$src, $watch$src, $log$src, $brain$src};
};
const {$util$src, $brain$src, $log$src} = $make();
const $load$page = (() => {
const {Plain} = $util$src;
async function ask(what, needed = () => true) {
const stop = new AbortController(), watch = setInterval(() => needed() || stop.abort(), 200);
try {
const answer = await fetch(`/load?${encodeURIComponent(JSON.stringify(what))}`, {cache: 'no-store', signal: stop.signal});
if (answer.status === 200) return new Uint8Array(await answer.arrayBuffer());
const why = await answer.text();
throw answer.status === 404 ? new Plain(why) : Object.assign(new Error(why), {name: why || 'NetworkError'});
} catch (e) {
if (!needed()) return null;
throw e;
} finally {
clearInterval(watch);
}
}
const film = ({urls, size, patient}, needed) => ask({kind: 'film', urls, size, patient}, needed);
const text = async urls => new TextDecoder().decode(await ask({kind: 'text', urls}));
return {film, text};
})();
const $self$src = (() => {
const code = $make.toString();
return {code};
})();
const $nets$page = (() => {
const get = name => fetch(`/${name}`), bytes = async name => new Uint8Array(await (await get(name)).arrayBuffer());
const models = async () => ({kernels: await bytes('kernels.wasm'), find: await bytes('find.bin'), read: await bytes('read.bin'), chars: await (await get('chars.json')).json()});
return {models};
})();
const $link$src = (() => {
const {brain, nearEyes} = $brain$src;
const {Plain} = $util$src;
const {fault, say} = $log$src;
const {film, text} = $load$page;
const {code} = $self$src;
const {models} = $nets$page;
const PATIENCE = 8000, STEP = 250;
function patience(run) {
let left = PATIENCE / STEP;
const timer = setInterval(() => {
if (document.hidden || --left > 0) return;
clearInterval(timer);
run();
}, STEP);
return () => clearInterval(timer);
}
function room() {
return new Promise((done, fail) => {
const frame = document.createElement('iframe');
frame.style.cssText = 'display:none';
frame.src = '/robots.txt';
const calm = patience(() => fail(new Error('\u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u0434\u043b\u044f \u043f\u043e\u0442\u043e\u043a\u0430 \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u043b\u0430\u0441\u044c')));
frame.onload = () => {
calm();
let own = null;
try {
own = frame.contentWindow.Worker && frame.contentWindow;
} catch (e) {
fault('\u0440\u0430\u043c\u043a\u0430 \u0434\u043b\u044f \u043f\u043e\u0442\u043e\u043a\u0430', e);
}
if (own) done(own);
else fail(new Error('\u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0430 \u0434\u043b\u044f \u043f\u043e\u0442\u043e\u043a\u0430 \u0437\u0430\u043a\u0440\u044b\u0442\u0430'));
};
document.documentElement.append(frame);
});
}
class Link {
#port = null;
#threads = [];
#waiting = [];
#unwanted = new Set();
#asked = new Map();
#count = 0;
#near = false;
#calm = () => {};
onready = () => {};
onfall = () => {};
constructor(told) {
this.told = told;
this.#far().catch(e => {
fault('\u043f\u043e\u0442\u043e\u043a \u043d\u0435 \u0441\u043e\u0437\u0434\u0430\u043d', e);
this.#fall('\u043f\u043e\u0442\u043e\u043a\u043e\u0432 \u043d\u0435\u0442');
});
}
get place() {
return this.#near ? '\u043d\u0430 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0435' : '\u0432 \u043f\u043e\u0442\u043e\u043a\u0435';
}
async #far() {
const {Worker} = await room();
const url = URL.createObjectURL(new Blob([`const $make = ${code};\n$make().$brain$src.thread();`], {type: 'text/javascript'})), door = new MessageChannel(), ready = new Set();
const [search, eyes] = this.#threads = [new Worker(url), new Worker(url)], since = performance.now();
this.#calm = patience(() => this.#fall('\u043f\u043e\u0442\u043e\u043a \u043c\u043e\u043b\u0447\u0438\u0442'));
for (const [role, w] of [['brain', search], ['eyes', eyes]]) {
w.onerror = e => {
e.preventDefault?.();
this.#fall(`\u043f\u043e\u0442\u043e\u043a ${role} \u043e\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u043b\u0441\u044f${e.lineno ? `, ${e.lineno}:${e.colno}` : ''}`);
};
w.onmessage = ({data}) => {
if (data.t !== 'ready') {
this.#hear(data);
return;
}
ready.add(role);
if (ready.size < 2) return;
this.#calm();
URL.revokeObjectURL(url);
say(`\u043f\u043e\u0442\u043e\u043a\u0438 \u0433\u043e\u0442\u043e\u0432\u044b \u0437\u0430 ${Math.round(performance.now() - since)} \u043c\u0441`);
this.#port = m => search.postMessage(m.m, m.move);
this.#flush();
this.onready();
};
}
search.postMessage({role: 'brain', port: door.port1}, [door.port1]);
models().then(files => {
if (!this.#near) eyes.postMessage({role: 'eyes', port: door.port2, models: files}, [door.port2, files.kernels.buffer, files.find.buffer, files.read.buffer]);
}, e => this.#fall(`\u0444\u0430\u0439\u043b\u044b \u0441\u0435\u0442\u0435\u0439 \u043d\u0435 \u0440\u0430\u0441\u043f\u0430\u043a\u043e\u0432\u0430\u043b\u0438\u0441\u044c, ${e?.name}`));
}
#fall(why) {
if (this.#near) return;
say(`[\u0432\u043d\u0438\u043c\u0430\u043d\u0438\u0435] ${why}, \u043f\u043e\u0438\u0441\u043a \u043f\u043e\u0439\u0434\u0451\u0442 \u043d\u0430 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u0435`);
this.#calm();
for (const w of this.#threads) {
w.onmessage = null;
w.terminate();
}
this.#unwanted.clear();
this.#here();
this.onfall();
this.onready();
}
#here() {
this.#near = true;
let hear = () => {};
brain({post: m => queueMicrotask(() => this.#hear(m)), hear: run => { hear = run; }}, nearEyes(models));
this.#port = ({m}) => queueMicrotask(() => hear(m));
this.#flush();
}
hide(on) {
this.post({t: 'hide', on});
if (on || this.#near || !this.#port) return;
this.#calm();
this.#calm = patience(() => this.#fall('\u043f\u043e\u0442\u043e\u043a \u043d\u0435 \u0432\u0435\u0440\u043d\u0443\u043b\u0441\u044f \u0438\u0437 \u0444\u043e\u043d\u0430'));
this.post({t: 'ping'});
}
#flush() {
for (const m of this.#waiting.splice(0)) this.#port(m);
}
post(m, move = []) {
if (this.#port) this.#port({m, move});
else this.#waiting.push({m, move});
}
#hear(m) {
if (m.t === 'say') say(m.text);
else if (m.t === 'clip') this.told(m);
else if (m.t === 'pong') this.#calm();
else if (m.t === 'file' || m.t === 'text') this.#fetch(m);
else if (m.t === 'drop') this.#unwanted.add(m.n);
else if (m.t === 'reported') {
this.#asked.get(m.n)?.(m.text);
this.#asked.delete(m.n);
}
}
async #fetch(m) {
const port = this.#port, asks = () => port === this.#port;
try {
const data = m.t === 'file' ? await film(m, () => asks() && !this.#unwanted.has(m.n)) : await text(m.urls);
if (data && asks()) this.post({t: 'got', n: m.n, data}, data.buffer ? [data.buffer] : []);
} catch (e) {
if (asks()) this.post({t: 'got', n: m.n, ...e instanceof Plain ? {plain: e.message} : {lost: e?.name || 'Error'}});
} finally {
if (asks()) this.#unwanted.delete(m.n);
}
}
report(ask, ms) {
const n = ++this.#count;
return new Promise(done => {
this.#asked.set(n, done);
setTimeout(() => {
if (this.#asked.delete(n)) done('');
}, ms + 3000);
this.post({t: 'report', n, ms, ...ask});
});
}
}
return {Link};
})();
const $host$page = (() => {
const {Link} = $link$src;
const {fault, relay} = $log$src;
const send = m => webkit.messageHandlers.adskip.postMessage(m);
relay(text => send({t: 'say', text}));
addEventListener('error', e => fault('\u043d\u0435\u043f\u043e\u0439\u043c\u0430\u043d\u043d\u0430\u044f', e.error ?? {name: e.message}));
addEventListener('unhandledrejection', e => fault('\u043d\u0435\u043f\u043e\u0439\u043c\u0430\u043d\u043d\u0430\u044f', e.reason));
if (typeof VideoDecoder === 'function') start();
else send({t: 'old'});
function start() {
const link = new Link(send);
link.onready = () => send({t: 'ready', place: link.place});
link.onfall = () => send({t: 'fell'});
globalThis.$hear = m => {
if (m.t === 'hide') link.hide(m.on);
else if (m.t === 'report') link.report(m.ask, m.ms).then(text => send({t: 'reported', n: m.n, text}));
else link.post(m);
};
send({t: 'open'});
}
return {};
})();
})();