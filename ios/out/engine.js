import {$ByteBuffer, $ByteOrder, $C, $Deque, $Fault, $HashMap, $HashSet, $IdentityMap, $LinkedHashMap, $LinkedHashSet, $List, $OnnxTensor, $Pattern, $S, $Text, $TreeSet, $Wrong, $bits, $ch, $cmp, $copy, $d, $f, $int, $long, $mix, $nano, $resize, $round, $rows, $show, $str} from './jre.js';
// Собрано из кода мода программой ios/port/Port.java. Руками не менять: правки пропадут при следующей сборке.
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
let at = "0авсеёнкмортху\u03c6\u03d5\u03bbіїйъ".indexOf($ch(c));
if ((at >= 0)) {
out.append($ch("oabceehkmoptxyффлiiиь".charCodeAt(at)));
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
n.append($S.format("имя:%s %.1f ", [known, name]));
}
n.append($S.format("плашка %.1f", [talk]));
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
throw new $Wrong(("нет приметы " + name));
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
return ((((((("Разобрано кадров " + this._mounted) + " из ") + this._frames) + ", прочитано страниц ") + this._samples.size()) + (this._complete ? ", ролик просмотрен весь" : (this._rough ? ", шёл обход остальных секунд" : ", читались подозрительные места"))) + ((this._failed.length === 0) ? "" : (", сбой " + this._failed)));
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
throw new $Wrong("Неверный размер кадра");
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
return "Пропусков не было.";
}
return ((Clip$list("Пропущено:", this._skips) + ((this._skips.isEmpty() || this._undone.isEmpty()) ? "" : " ")) + Clip$list("Пропущено, но человек вернул:", this._undone));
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
out.append(" ").append($d((s[0] / 1000))).append("-").append($d((s[1] / 1000))).append(" с");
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
out.append(s.progress()).append("\n\nМеста, похожие на вставку, от самого похожего\n");
let places = $List.from(s.places());
places.sort(((a, b) => $cmp(b._score, a._score)));
for (let p of places.subList(0, Math.min(30, places.size()))) {
Report$place(out, s, p);
}
if (places.isEmpty()) {
out.append("нет\n");
}
else {
if ((places.size() > 30)) {
out.append("и ещё ").append((places.size() - 30 | 0)).append(" мест с меньшим баллом\n");
}
}
out.append("\nНадписи: секунда, текст и рамка в процентах кадра\n");
for (let page of s.samples()) {
out.append(Report$n(page._t)).append((page._hits ? " *" : ""));
for (let l of page._lines) {
out.append(" | ").append(l._text).append(" @").append($int(Math.floor($f(l._x0 * 100) + .5))).append(",").append($int(Math.floor($f(l._y0 * 100) + .5))).append(",").append($int(Math.floor($f(l._x1 * 100) + .5))).append(",").append($int(Math.floor($f(l._y1 * 100) + .5)));
}
out.append("\n");
}
let speech = s.speech();
out.append("\nРечь\n");
for (let c of speech._cues) {
out.append(Report$n(c._start)).append("-").append(Report$n(c._end)).append(" ").append($S.replace(c._text, $ch(10), $ch(32))).append("\n");
}
if (speech._cues.isEmpty()) {
out.append("субтитров нет\n");
}
return out.toString();
}

function Report$place(out, s, p) {
let f = p._find;
out.append(Report$n(p._start)).append("-").append(Report$n(p._end)).append(" балл ").append(Report$n(p._score)).append(" из ").append(Report$n(s.least(p))).append(", без надписей ").append(Report$n(p._early)).append(", края ").append(Report$n(p._edge)).append((((p._seg != null) && s.found().contains(p._seg)) ? ", ПРИНЯТО" : "")).append((p._read ? "" : ", прочитано не всё")).append((f._told ? ", нашли слова" : ", нашёл монтаж")).append(", кадры ").append(f._from).append("-").append(f._to).append(", плашка ").append(f._x0).append(",").append(f._y0).append(",").append(f._x1).append(",").append(f._y1);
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
out.append("| края: ");
for (let i = 0; (i < Traits$EDGES.length); i++) {
if ((Math.abs(p._traits._edge[i]) >= 0.005)) {
out.append(Traits$EDGES[i]).append("=").append(Report$n(p._traits._edge[i])).append(" ");
}
}
out.append("\n");
}

function Report$story(c) {
if (!(c._refused.length === 0)) {
return (("Мод этот ролик не смотрел: " + c._refused) + ".");
}
let out = new $Text();
let found = c.segments();
if ((c._over && (c._failures > 0))) {
out.append("Просмотреть ролик не удалось, причина в журнале ниже.");
}
else {
if (c._over) {
out.append("Ролик просмотрен весь за ").append(Report$n((c._took / 1000))).append(" с.");
}
else {
if ((c._scan != null)) {
out.append("Просмотр ролика ещё шёл, прошло ").append(Report$n((c.age() / 1000))).append(" с.");
}
else {
out.append("Файл ролика ещё не скачался, прошло ").append(Report$n((c.age() / 1000))).append(" с.");
}
}
}
if (found.isEmpty()) {
out.append(" Рекламы мод в нём не нашёл.");
}
else {
out.append(" Мод нашёл рекламу:");
for (let s of found) {
out.append(" ").append(Report$n(s._start)).append("-").append(Report$n(s._end)).append(" с (балл ").append(Report$n(s._score)).append(")");
}
out.append(".");
}
out.append(" ").append(c.skips());
return out.toString();
}

function Report$text(c, what, at, facts, video, log) {
let out = new $Text(16384);
out.append("Отчёт мода TikTok AdSkip ").append("9 от 28.12.2026").append("\n\nЖалоба: ").append(what).append(", ролик стоял на ").append(Report$n(at)).append(" с (").append(Report$clock(at)).append(")\nСсылка: ").append(c._link).append("\nЧто сделал мод: ").append(Report$story(c)).append("\n\nДлина ").append(Report$n(c._length)).append(" с, номер в журнале ").append(c._number).append(", отметка автора о рекламе: ").append((c._paid ? "есть" : "нет")).append(", субтитры: ").append((c._voice.isEmpty() ? "нет" : (c._speech._cues.isEmpty() ? "есть, не скачаны" : "есть"))).append("\nВидео: ").append(video).append("\nВремя от появления в очереди, мс: на экране ").append(c._shown).append(", начат ").append(c._begun).append(", монтаж ").append(c._rough).append(", первая вставка ").append(c._first).append(", всё ").append(c._took).append("\n").append(facts).append("\n\n--- Разбор ---\n").append(((c._report.length === 0) ? "Подробностей этого просмотра уже нет.\n" : c._report)).append("\n--- Журнал ---\n");
for (let line of log) {
out.append(line).append("\n");
}
return out.toString();
}

function Report$caption(c, what, at) {
return ((((("AdSkip: " + what) + ", ") + Report$clock(at)) + "\n") + c._link);
}

var Words$BRANDS = [["rubup", "rubup"], ["natria", "natriavpn", "natria"], ["rustgrade", "rustgrade"], ["ruster", "ruster"], ["cobaltlab", "cobaltlab"], ["bigballs", "bigballs"], ["ggsel", "ggsel"], ["playerok", "playerok", "плеерок"], ["yoyo", "yoyomarket", "yoyo.market"], ["nuvra", "nuvravpn", "nuvra"], ["atom", "atomvpn"], ["beecase", "beecase"], ["topskin", "topskin"], ["", "funpay", "hellcase", "csgofast", "cs.money", "csgorun", "cscase", "casebattle", "skinport", "lis-skins", "lisskins", "tradeit.gg", "dmarket", "skinbaron", "csfail", "csgoempire", "csgoroll", "keydrop", "key-drop", "farmskins", "easydrop", "ezdrop", "cases4real", "ggdrop", "magicdrop", "forcedrop", "epicskins", "mostbet", "melbet", "1xbet", "1win", "pinup", "pin-up", "vavada", "fonbet", "winline", "betboom", "leonbets", "olimpbet", "pokerdom", "stake.com", "joycasino", "kupikod", "купикод", "steampay", "plati.market", "digiseller", "g2a.com", "kinguin", "eneba", "ggstandoff", "standoffcase", "donatov", "robuxshop", "aviasales", "raidshadowlegends", "nordvpn", "surfshark", "expressvpn"]];
Words._BRANDS = Words$BRANDS;
var Words$STRONG = ["промокод", "promocode", "usecode", "withcode", "активируй", "активировать", "фриспин", "freespin", "фрибет", "freebet", "кешбэк", "кэшбэк", "cashback", "фридеп", "бездепозит", "кдепозиту", "надепозит", "кпополнению", "припополнении", "квнесенной", "ссылкавоп", "ссылкавпроф", "ссылкавшапк", "ссылкавбио", "linkinbio", "кликниивзял", "кликнуливзял", "еженедельныидроп", "бесплатныикеис", "бесплатныекеис", "freecase", "открываикеис", "открытькеис", "робуксы", "robux", "гемыдеш", "пополнисteam", "пополнитьsteam", "пополнениеsteam", "пополнистим", "безкомиссии", "shopnow", "buynow", "getdeal", "claimnow", "playnow", "ordernow", "signup", "downloadnow", "installnow", "tryfree", "%off", "попервомузаказу", "напервыизаказ", "напервыйзаказ", "скиныcs", "скиныдеш", "купитьскин", "продаискин", "ставкинаспорт", "сделатьставку", "игратьвказино", "онлаинказино", "vpnсервис", "telegramбот", "обходблокир", "безограничениискор", "подключитьvpn", "включитьvpn", "скачатьvpn", "гарантиявозврат", "мгновеннаядоставк", "моментальнаядоставк", "заказатьседчас", "заказатьсеичас", "скачатьбесплатно", "попробоватьбесплатно", "деньгинакарту"];
Words._STRONG = Words$STRONG;
var Words$ACTION = ["забрать", "забирай", "улучшить", "апгреид", "upgrade", "claim", "получить", "купить", "заказать", "оформить", "скачать", "установить", "подключить", "попробовать", "участвовать", "перейти", "вмагазин", "пополнить", "крутить", "зарегистр", "записаться", "подробнее", "узнатьбольше", "продать", "включить", "играть", "выбрать", "открыть", "buy", "download", "install", "getit", "joinnow", "opennow", "learnmore"];
Words._ACTION = Words$ACTION;
var Words$TOPIC = ["бесплатн", "скидк", "бонус", "bonus", "дешев", "выгодн", "кеисы", "кеисов", "кеис", "cases", "дроп", "скины", "скинов", "skins", "vpn", "впн", "казино", "casino", "слоты", "рулетк", "джекпот", "jackpot", "розыгрыш", "giveaway", "депозит", "deposit", "донат", "аккаунты", "аккаунтов", "accounts", "маркет", "market", "доставк", "комисси", "подписк", "тариф", "кредит", "вклад", "курсы", "первыиурок", "пробн", "trial", "discount", "sale", "freeцase", "дебетов", "вподарок", "новичкам", "кошелек", "регистрац", "вывод", "выводи", "giftcard", "gamekeys", "ключи", "гемы", "steam", "рубл"];
Words._TOPIC = Words$TOPIC;
var Words$PRICE = new $Pattern("(?:^|[^\\p{L}\\p{N}\\u0345])(?:[+\\-]?[0-9]{1,3}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?%|[0-9][0-9\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF.,]{0,8}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?(?:\u20bd|руб|\u20ac|\\$|р(?=_)|тг(?=_)|\u20b8)|(?:\u20bd|\u20ac|\\$)[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]|\\+[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]{2,5})(?![\\p{L}0-9\\u0345])");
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
var Words$NOUNS = $HashSet.from(new $List(Words$prepare($S.split("опять пять девять десять память мать кровать печать гладь рать знать стать треть сеть нить нефть плеть нуть суть путь ртуть муть жуть чуть", " ")).slice()));
Words._NOUNS = Words$NOUNS;
var Words$VERB = Words$prepare(["ать", "ять", "ить", "еть", "уть", "оть", "аться", "яться", "иться", "уться"]);
Words._VERB = Words$VERB;
var Words$HANDLE = new $Pattern("@[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[a-z0-9_]{3,}");
Words._HANDLE = Words$HANDLE;
var Speech$SITE = new $Pattern("(?<![a-zа-яёіїє\u04910-9])(?:точка|дот|dot)[ ]+(?:джи[ -]*джи|гг|gg|ком|com|ру|ru|рф|орг|org|айо|io|ми|me|бет|bet|шоп|shop|стор|store|онлайн|online|су|su|юа|ua|кз|kz|тв|tv|фан|fun|пв|pw|net|pro|app)(?![a-zа-яёіїє\u04910-9'])|(?<![a-zа-яёіїє\u04910-9-])[a-zа-яёіїє\u04910-9-]{2,40}[.](?:gg|com|ru|рф|org|io|me|bet|shop|store|online|su|ua|kz|tv|fun|pw|net|pro|app)(?![a-zа-яёіїє\u04910-9])");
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
var Traits$AD = Words$skeleton("реклама");
Traits._AD = Traits$AD;
var Traits$RIGHTS = Words$skeleton("на правах рекламы");
Traits._RIGHTS = Traits$RIGHTS;
var Weights$VOICE = ["-2.049\nрекла 3.74\nбеспл 3.49\nбонус 3.06\nдешев 3.02\nfree 2.92\nскидк 2.89\nвпн 2.83\nтелег 2.71\nссылк 2.71\nспонс 2.68\nзараб 2.58\nнуля 2.57\nрубап 2.55\nгаран 2.53\nпромо 2.51\nключ 2.51\nбезко 2.48\nlink 2.45\nподар 2.40\nвруба 2.39\nскины 2.27\nподго 2.24\nстуде 2.23\nбез 2.21\nвывод 2.21\nнами 2.21\nфрибе 2.21\nnow 2.20\nцене 2.13\nлучши 2.09\nбот 2.05\nлюксе 2.03\nсерве 2.02\nдонат 2.01\nнейро 2.00\nвыигр 2.00\nописа 1.96\nонлай 1.95\nон -1.94\ntime 1.92\nкешбе 1.91\nбирже 1.89\nspons 1.87\nрубле 1.85\nно -1.84\nмарке 1.84\nвыгод 1.80\nаккау 1.80\nобход 1.79\ntoday 1.78\nкак -1.77\ndisco 1.77\nпрове_пчела 1.76\nрозыг 1.76\nсайте 1.76\nчувст 1.76\nраспр 1.75\nпк 1.75\nподпи 1.74\nставк 1.74\nчто -1.72\nпчела 1.70\nне -1.67\nты -1.66\nskins 1.65\nвыбир 1.61\nесли -1.61\nконца 1.60\nдроп 1.60\nкарта 1.60\nдоста 1.58\nпрост -1.58\nyou -1.57\nто -1.57\nигров 1.57\nвот -1.57\nсотру 1.55\nну -1.54\nэпсто 1.54\nставь_на 1.54\nего -1.54\nогран 1.54\nтысяч 1.53\nангли 1.53\nвиндо 1.52\nэто -1.52\nножа 1.51\nзабир 1.50\nкупи 1.50\n1 -1.49\nтребу 1.49\nвы -1.49\nмагаз 1.48\nниже 1.48\nайфон 1.47\nподкл 1.47\nмест 1.46\nпрофи 1.46\nона -1.46\nтогда_тебе 1.46\nтебе_люксе 1.46\nкупит 1.45\nбольш_яйца 1.44\nплей 1.43\nоптим 1.43\nбота 1.41\nвыбив 1.39\nцены 1.38\nскин 1.38\nскино 1.38\nна_сайте 1.38\nскача 1.37\nрусск_полим 1.37\nполим 1.37\nсобер 1.37\nда -1.36\ndownl 1.35\nрусск 1.34\nартик 1.34\nлутай 1.33\nкейс 1.33\nмы -1.31\nlink_in 1.31\nигру_прямо 1.31\nпервы 1.31\n2 -1.31\nбыстр_вывод 1.31\nраст 1.31\nчтобы -1.30\nза 1.30\nподде 1.30\nили -1.29\nзабуд 1.29\nцена 1.29\nрасср 1.28\nдомаш 1.28\nдешев_чем 1.27\nпрода 1.27\nяйца 1.27\nставь 1.27\nour 1.26\nучаст 1.26\nуже_не 1.26\nкейсы 1.26\nновая 1.25\nмечты 1.25\nнет -1.25\nтелег_канал 1.24\nключи 1.24\nbonus 1.24\nиграх 1.23\nновог 1.20\nсо_скидк 1.20\nсемь 1.20\nпосле -1.19\nшансо 1.19\nspons_by 1.19\nиз_китая 1.19\nкитая 1.19\nтак -1.18\nключе 1.18\nразда_подар 1.18\nищи 1.18\nбольш_нигде 1.18\nперио 1.17\nэтот -1.17\nне_встре 1.17\nтепер -1.17\nты_больш 1.16\nза_регис 1.16\nванта_волет 1.15\nволет 1.15\nванта 1.15\nпри_подде 1.15\nее -1.15\nнигде_не 1.15\nнигде 1.15\nменя -1.14\nларек_геймс 1.14\nларек 1.14\nгеймс 1.14\nсамой 1.14\nget 1.14\nприз 1.14\nеще -1.14\nчиты 1.13\nбольш_дроп 1.13\nфпс 1.13\nчелов -1.12\nпопол 1.12\nпартн 1.12\nдвадц_проце 1.11\nсерве_майнк 1.10\nмне -1.10\nигр 1.10\nкварт -1.09\nсвои 1.09\nдень 1.09\nнего -1.08\nразда 1.08\nвырас 1.07\nобход_глуши 1.07\nиграй 1.07\nпроце 1.07\nже -1.06\nдроп_бигбо 1.06\nбигбо 1.06\nзакаж 1.06\nвыбив_ножи 1.05\nножи 1.05\nкомпь 1.05\nвам -1.05\n5 -1.04\nпомож 1.04\nтакое 1.04\nнасто -1.04\nкарту 1.03\nграни 1.03\n3 -1.02\nрандо 1.02\nрегис 1.02\nна_наш 1.02\nих -1.02\nнаш 1.02\nглуши 1.02\nтопов 1.01\nby 1.01\nдавай -1.00\nзараб_на 1.00\nпоэто -0.99\nне_грузи 0.99\nновые_ловуш 0.99\nловуш_не 0.99\nтам -0.99\nгрузи 0.98\nдней 0.98\nповыс 0.98\nпотом -0.97\nхочеш 0.96\nвас -0.96\nгриши -0.96\nвсе -0.95\nстим 0.95\nставк_на 0.94\nтариф 0.94\nшанс 0.94\nлюксе_випие 0.94\nвипие 0.94\nбезли_интер 0.94\nбезли 0.94\nподпи_не 0.94\nдаже -0.93\nпрямо_сейча 0.93\nтрудо 0.93\nна_дисто 0.93\nдисто 0.93\nнедел 0.92\nбы -0.91\nони -0.91\nнашег 0.91\nвыше 0.91\nновые 0.91\nлутай_алмаз 0.91\nзалет_на 0.91\nхочеш_быть 0.90\nрич 0.89\nвклад 0.89\nзалет 0.89\nfor 0.89\nзаход 0.89\nсо_своим 0.88\nты_можеш 0.88\nзащит -0.88\nкотор_ты 0.88\nтрейд 0.88\nwhat -0.88\nкрути 0.88\nигры_нейро 0.87\nвайлд 0.87\nна_вайлд 0.87\nдвадц 0.87\nайпи 0.87\nпрогр 0.86\nтоже -0.85\nулучш_свои 0.85\nответ -0.85\nшкола 0.85\nработ_без 0.85\nкрипт 0.84\nютуб 0.84\nкарти 0.83\nтот 0.83\nсто_рубле 0.83\nза_тебя 0.83\nдобав -0.83\nбелых_списк 0.82\nбелых 0.82\nэтого_видео 0.82\nпчело_уважа 0.82\nпчело 0.82\nwin 0.82\nсписк 0.82\nлицен 0.82\nрубль 0.81\nза_рубль 0.81\nбыть_рич 0.81\nперес -0.81\nзавтр 0.81\nконеч -0.81\nназад -0.81\nиз -0.81\nуже 0.80\nразме -0.80\nвсегд 0.80\nза_минут 0.80\nхорош -0.80\nтелеф 0.80\nвсего -0.79\nтот_пчело 0.79\nигры 0.79\nденег 0.79\nперча 0.79\nсвоим 0.79\nсо 0.79\nhow -0.78\nостав -0.78\nканал 0.78\nбудет -0.77\nбыло -0.77\nуже_вышла 0.77\nмехан -0.77\nможет -0.77\nсюда -0.77\nрешил -0.77\nвозмо -0.77\nуважа 0.77\nпять_минут 0.77\nза_пять 0.77\nссылк_закре 0.76\nлети_за 0.76\nза_карто 0.76\nлети 0.76\nсвой 0.76\nяйца_больш 0.76\nвышла 0.76\nсреди 0.75\nпогод_больш 0.75\nсправ 0.75\nтри 0.74\nпробл -0.74\nэтажа 0.74\nна_этажа 0.74\nайпи_на 0.74\nвыжив_на 0.74\nэтажа_айпи 0.74\nскром -0.74\nвыпус 0.74\nби_кейс 0.74\nби 0.74\nурок 0.74\nвмест -0.74\nperce_off 0.74\nperce 0.74\nopen 0.74\nможно -0.74\nдоста_из 0.73\nбро -0.73\nгод -0.72\nдо 0.72\nполуч_бонус 0.72\nвыигр_призы 0.72\nво -0.72\nдверь -0.72\nновым 0.72\n40 -0.72\nсам -0.72\n000 -0.72\nладно -0.72\nрассе_донат 0.72\nне_рассе 0.72\nрассе 0.72\nигры_не 0.72\nмаяк -0.72\nтоп_скин 0.72\n10 -0.71\nподар_разда 0.71\nспосо -0.71\nочень -0.71\nначал -0.71\nat_the 0.71\nмного -0.71\nсвои_скины 0.70\nкто -0.70\nпроти -0.70\nbest 0.70\nдруг -0.69\nвсех -0.69\nвиде -0.69\nso -0.69\nдейст -0.69\nговор -0.69\nможеш 0.69\nзатем -0.69\nоформ 0.68\nlike -0.68\nперед -0.68\nthat -0.68\nиспол -0.68\nперей 0.67\nинста 0.67\nгде -0.67\nулучш 0.67\nодном 0.67\noff 0.67\nместе 0.67\nостал -0.66\nпочти -0.66\nигру 0.66\nспоко -0.66\nкотор -0.66\nнож 0.66\njust -0.66\nнеско -0.65\nкейс_пагал 0.65\nпагал 0.65\nвстре 0.65\nготов -0.65\nнемно -0.65\nминут 0.65\nпо_ссылк 0.65\ndon -0.65\norder 0.65\nему -0.64\nнапис -0.64\nпять 0.64\nвсю -0.64\nat 0.64\nнавер -0.64\nскеле -0.64\nмален -0.64\nполно -0.63\nобрат -0.63\nлюбим 0.63\nследу -0.63\nсекун -0.63\nвзрыв -0.63\nперех 0.62\nпохуй -0.62\nпрогн 0.62\nслишк -0.62\nподтв -0.62\nпоста -0.62\nраз -0.62\nвышло 0.62\nпочем -0.61\nкогда -0.61\ncode_for 0.61\nuse 0.61\ncode 0.61\nдинод -0.61\nдинод_крути -0.61\nкрути_скины -0.61\nтвой_лучши 0.61\nлучши_скин 0.61\nлучше -0.61\nэти -0.61\n30 -0.60\nркн_пандо 0.60\nвипн 0.60\nркн 0.60\nпандо 0.60\nнахуй_ркн 0.60\nпандо_випн 0.60\nand 0.60\nнам -0.60\nнельз -0.60\nтого -0.60\nкреди 0.60\nдосту_интер -0.60\nзаход_настр -0.60\nпомощ 0.59\nничег -0.59\nдруго -0.59\nдрузь 0.59\nчего -0.59\nздесь -0.59\nсдела -0.59\nобяза -0.59\nхолди_через 0.59\nножик 0.59\nножик_вывод 0.59\nвремя_ножик 0.59\nхолди 0.59\nнапар -0.59\nbro -0.59\nзачар -0.59\nсмерт -0.59\n8 -0.58\nсмотр -0.58\nсегод -0.58\nним -0.58\nче -0.58\nit -0.58\nбез_комис 0.58\nкомис 0.58\nour_date -0.58\ndate -0.58\nскины_за 0.58\nграфи -0.58\n7 -0.58\nmy 0.57\nтут -0.57\nсобыт 0.57\nугу -0.57\nокей -0.57\nтакже -0.57\nээ -0.57\nна_карту 0.57\nконце -0.57\nсказа -0.57\nлет -0.57\nпрошл -0.57\nмакси -0.56\nкажды_день 0.56\nкакой -0.56\nщас -0.56\nаа -0.56\nсамое -0.56\nрояль -0.56\nтоп 0.56\nофици 0.56\nстекл -0.56\nэтой -0.56\nпас -0.55\nпас_рояль -0.55\nуровн -0.55\nджи_джи 0.55\nno -0.55\nстаро 0.55\nбеспл_пас -0.55\n6 -0.55\nспаси -0.55\nthis -0.55\nсколь -0.55\nскины_ты 0.55\nотпра -0.55\nпап -0.55\nтише -0.55\nтише_тише -0.55\nвидео 0.55\nзначи -0.55\nоказы -0.55\nэтом -0.54\nвводи 0.54\nсебе -0.54\nданны -0.54\nкоман 0.54\nзакре 0.54\nбыл -0.54\nна_раздг 0.54\nраздг 0.54\nскины_мутят 0.54\nмутят 0.54\nсто 0.54\nyour 0.54\nсутки -0.54\nвопро -0.54\nболее -0.54\nпока -0.54\nурове -0.53\nнайди_на 0.53\nвыгля -0.53\nsay -0.53\nначин -0.53\nкаждо -0.53\nлс 0.53\nлс_лутай 0.53\nпиши_лс 0.53\nпереп -0.53\nмонит -0.53\nчерез_время 0.53\nfor_our -0.53\ntime_for -0.53\nблоко -0.53\nмир -0.53\nсверх -0.53\nеда 0.53\nеда_ставь 0.53\nна_блоге 0.53\nблоге_конфл 0.53\nгде_еда 0.53\nконфл 0.53\nнахуй 0.53\nни -0.53\nпомог -0.53\nслуша -0.53\nномер 0.53\nтом -0.53\ncan -0.52\nпозво -0.52\nсобра -0.52\nподар_ты 0.52\nпрофи_напис -0.52\nсторо -0.52\nоткуд -0.52\nбрилл -0.52\nха -0.52\nthank 0.52\nцепи 0.52\nснял_цепи 0.52\nпосто -0.52\nобраз -0.52\nних -0.52\n20 -0.51\nсет 0.51\nпотер -0.51\nстоит -0.51\nогром -0.51\nвидет 0.51\nпосмо -0.51\nтовар 0.51\nперез -0.51\nпокуп 0.51\nприхо -0.51\nобход_белых 0.51\nнашли -0.51\n15 -0.50\nвесь -0.50\nделат -0.50\nоплат -0.50\nмогу -0.50\nчанко 0.50\nпогна -0.50\nполит_йо 0.50\nполит 0.50\nйо_йо 0.50\nйо 0.50\nйо_марке 0.50\nвирус -0.50\nnumbe -0.50\nдело -0.50\nна_марке 0.50\nлежит -0.50\nпрове_цены -0.49\nоплат_на -0.49\nцены_оплат -0.49\nсвою -0.49\nверси -0.49\nevet -0.49\nблоки 0.49\nворон -0.49\nбезоп 0.49\nробук 0.49\nразни -0.49\non -0.49\nснял 0.49\nсунду -0.49\nвсем -0.49\n25 -0.49\nприве -0.49\ndo -0.49\nкейсы_дарит 0.49\nвводи_нарез 0.49\nдед 0.49\nмороз 0.49\nой_дед 0.49\nдед_мороз 0.49\nдарит_топ 0.49\nскин_вводи 0.49\nмороз_ты 0.49\n1_кейсы 0.49\nкакая -0.49\nверну -0.48\nой -0.48\nлич 0.48\nразда_лич 0.48\nжизни -0.48\nнайди 0.48\nстрои -0.48\nне_1 0.48\nтот_нож 0.48\nподтв_скачи -0.48\nскачи_архив -0.48\nархив_по -0.48\nархив -0.48\nкуда -0.48\nразра 0.48\nприде -0.48\nall -0.48\nнорма -0.48\nбигбо_все 0.48\n11 -0.48\nдарит 0.48\nвообщ -0.48\ndon_get -0.48\nтакой -0.48\nмесяц 0.47\nкуриц -0.47\nвыстр -0.47\nпоявл -0.47\nостан -0.47\nчереп -0.47\nthis_video 0.47\nобмен 0.47\nсообщ -0.47\nчто_каждо 0.47\nреком -0.47\nпостр -0.47\nежене_дроп 0.47\nежене 0.47\nзабир_на 0.47\nдроп_забир 0.47\nпопол_стим 0.47\nалмаз_снял 0.47\nскины_на 0.47\nname -0.47\nthe_descr 0.47\ndescr 0.47\nчары -0.47\nпоним -0.47\nполуч 0.46\nиз_за -0.46\nтуда -0.46\nрасск -0.46\nвсе_потом 0.46\nперек -0.46\nпамят -0.46\nна_маяк -0.46\nмаяк_за -0.46\nсобра_на -0.46\nнапиш 0.46\nсредн -0.46\nэкран_котор 0.46\nсохра -0.46\nкрова -0.46\nand_the -0.46\nдальш -0.46\nподоб -0.46\nнапри -0.46\nвикто -0.46\nмоем_сайте 0.46\nна_моем 0.46\nкупит_на 0.46\nлюди -0.46\nнажим -0.46\nгенер -0.46\nправи -0.46\nголов -0.46\nвнутр -0.45\nхолод -0.45\nвчера -0.45\nарест -0.45\nмоем 0.45\nсовсе -0.45\nwith -0.45\nсвои_подар 0.45\narkad_ek -0.45\nek -0.45\narkad -0.45\nтольк -0.45\n4 -0.45\nцентр -0.45\nалекс -0.45\nзабер 0.45\nпрохо -0.45\nчерез -0.45\nearri -0.45\nмусор -0.44\nапгре 0.44\nсайт 0.44\nдорож -0.44\nвиде_бижут -0.44\nбижут_дешев -0.44\nбижут -0.44\nросси -0.44\nчасов -0.44\nбоже -0.44\nпечат -0.44\nгодом -0.44\nновым_годом -0.44\nмайнк 0.44\nтаким -0.44\nбез_сна -0.44\nсна -0.44\nдинам -0.44\nпроду 0.44\nбез_разни -0.44\nсамый -0.44\nновых -0.43\nприме -0.43\nmore -0.43\nтатем -0.43\nслома -0.43\nзащищ -0.43\nвидел -0.43\nточно -0.43\nпусто -0.43\nкарто 0.43\nэта -0.43\nкамен -0.43\nтикто_пока 0.43\nбудут -0.43\n67 -0.43\nпервы_месяц 0.43\nты_не 0.42\nстоял -0.42\nбанко -0.42\nснова -0.42\nбыть 0.42\nsomet -0.42\nабсол -0.42\nдевуш -0.42\nботе 0.42\nвами -0.42\nтвои -0.42\nконст -0.42\nпрямо -0.42\nогурц -0.42\nдешев_кнопо -0.42\nлежит_дешев -0.42\nогурц_лежит -0.42\nбанко_огурц -0.42\nза_банко -0.42\nкнопо_телеф -0.42\nкнопо -0.42\nнашем -0.42\nвперв -0.42\nресур -0.42\nhaha -0.41\nвезде 0.41\nбыстр 0.41\nсчита -0.41\nведь -0.41\nуправ -0.41\nгород -0.41\nпару -0.41\nименн -0.41\nистор -0.41\n500 -0.41\nтебя_ждут 0.41\nждут_7 0.41\nуника 0.41\n7_разны 0.41\nразны_серве 0.41\nсерве_уника 0.41\nуника_фишки 0.41\nздесь_тебя 0.41\nждут 0.41\nинтер_без 0.41\nпожал -0.41\nнаблю -0.41\nкраси -0.41\nvai -0.40\nале -0.40\nместо -0.40\nесть -0.40\nсозда 0.40\nкакие -0.40\nтопас -0.40\nджи_выбив 0.40\nрик -0.40\nтри_дня 0.40\nпосре 0.40\nфишки 0.40\nстави -0.40\nпрове -0.40\nповер -0.40\nшансы 0.40\nand_don -0.40\nводу -0.40\nноги -0.40\nсразу -0.40\nмашин -0.40\nсдела_вывод -0.40\nнарез 0.40\nванил -0.40\nlook -0.40\nперех_на 0.40\nспино -0.40\nполны -0.40\nсуста -0.39\nбез_огран 0.39\nbe -0.39\nза_заказ -0.39\nработ_за -0.39\nпятна 0.39\nха_ха -0.39\nидеал -0.39\nлюбом -0.39\nэту_функц 0.39\nтикто -0.39\n0 -0.39\nне_загру 0.39\nнайти -0.39\nтвоя -0.39\nblock -0.39\nсапог -0.39\nне_испол 0.39\nвыход -0.39\nстрим -0.39\nдолжн -0.39\nпанел -0.39\nновый -0.39\nлестн -0.39\nнаков -0.38\nизмен -0.38\nof -0.38\nвокру -0.38\nфизич -0.38\nитоге -0.38\nвключ -0.38\nпро -0.38\nурона -0.38\nэкспо -0.38\nблядь -0.38\nнибуд -0.38\nперем -0.38\nlet -0.38\nмира -0.38\nфрила -0.38\nsome -0.38\nнужна -0.38\nдомаш_арест -0.38\nтехни 0.38\nней -0.38\nyeah -0.38\nобнов -0.38\ndo_get -0.38\nописа_профи -0.38\nхочу -0.38\nзнает -0.38\nпредп -0.37\nоснов -0.37\nстран -0.37\nсовер -0.37\nнедос -0.37\nмне_нужно -0.37\nмама -0.37\nto 0.37\nпредм -0.37\nбезгр -0.37\nanyon -0.37\nпрочн -0.37\nпракт -0.37\nхотел -0.37\nадмин -0.37\nдиван -0.37\nполет -0.37\nблока -0.37\nпакет -0.37\nотказ 0.37\nмеч -0.37\nмикро -0.37\nrando -0.37\nрасст -0.37\nненуж_скины 0.37\nта -0.37\nсборк 0.37\nстарт_игры -0.37\nсо_старт -0.37\nкамер -0.36\nразби -0.36\nвидео_тикто 0.36\nзагру_свои 0.36\nсвои_видео 0.36\nчерны -0.36\nвыбра -0.36\nздрав -0.36\nчас -0.36\nзелье -0.36\nмусор_скины -0.36\nнадое_мусор -0.36\nнадое -0.36\nсамые -0.36\nли -0.36\nвыста -0.36\nнее -0.36\nдизай -0.36\nзакон -0.36\nпока_не 0.36\nполож -0.36\nскачи 0.36\nспавн -0.36\nого -0.36\nraspb -0.36\nblack -0.36\nага -0.36\nподни -0.36\nsophi -0.35\nbrian -0.35\nлибо -0.35\nбез_рекла 0.35\nиспол_эту 0.35\nони_показ 0.35\nтак_они 0.35\nпоказ_други 0.35\nдруги_где 0.35\nпо_выгод 0.35\nвыгод_цене 0.35\nссылк_описа 0.35\nспуск -0.35\nключ_актив 0.35\nвыкуп -0.35\nиди -0.35\nнужны -0.35\nопера -0.35\nдерев -0.35\nфранц -0.35\nвыжив 0.35\nстран_не 0.35\nполго -0.35\nпокуп_на 0.35\n933 -0.35\nброне -0.35\nвдруг -0.35\nподел -0.35\nin_the 0.34\nгерма -0.34\nтем -0.34\nшапка -0.34\nстима 0.34\nбрасл -0.34\nтвою -0.34\nкомпь_на -0.34\nздоро -0.34\nхвата -0.34\nperfe -0.34\nколен -0.34\nэкспе -0.34\nсаут_телег 0.34\nищи_саут 0.34\nсаут 0.34\nый -0.34\n200 -0.34\nневоз -0.34\nколич_заказ -0.34\nдома -0.34\nпризн -0.34\nна_серве 0.34\nэтому -0.34\nпомни -0.34\nзабир_переп -0.34\nконтр -0.33\nvideo 0.33\nловуш 0.33\nправд -0.33\nсакен -0.33\nфайло -0.33\nблок -0.33\nкороч -0.33\nна_телег 0.33\nэтого -0.33\nуже_все -0.33\nстары -0.33\nмгнов 0.33\nтвоем -0.33\nназыв -0.33\nалмаз 0.33\nчип -0.33\nникак -0.33\nситуа -0.33\nбьет -0.33\nот 0.33\nмноги -0.33\nпойде -0.33\n16 -0.33\nземли -0.33\nсброс -0.33\nмолод -0.33\nдоста_по -0.33\nпо_челов -0.33\nопыта 0.33\nпива -0.33\nгоспо -0.33\nпорта -0.33\nмомен 0.33\nпроше -0.33\nмайкр -0.33\nза_десят -0.33\nдо_этого -0.33\nбеспл_кейс 0.33\nдокум -0.33\nбез_пробл -0.33\nлайк -0.33\nmoleq -0.33\nпосад -0.32\nутекш -0.32\nутекш_ключи -0.32\nсвязь_без 0.32\nброню -0.32\nвыучи 0.32\nсобой -0.32\nпрям -0.32\nwhere -0.32\nвирус_видео -0.32\nидет -0.32\nбрата -0.32\nзараж -0.32\nбез_пива -0.32\nблоге 0.32\nочере -0.32\nдорог -0.32\nфайлы -0.32\nсмотр_на -0.32\nвроде -0.32\nснача -0.32\nнагру -0.32\nслово -0.32\nпол -0.32\nсдела_вирус -0.32\nголем -0.32\nсейча -0.32\nна_топ 0.32\nскин_на 0.32\nдезод -0.32\naaa -0.32\nдокто -0.32\nyo -0.32\nзаказ_на 0.32\nвладе -0.32\nбабуш -0.32\nлегко -0.32\nоблом -0.32\n13 -0.32\nбуду -0.32\nшалке -0.32\nмоей -0.31\nфарми -0.31\nстойк -0.31\nзаста -0.31\nвперв_за -0.31\nбике 0.31\nнож_бике 0.31\nбике_из 0.31\nиз_джи 0.31\nалекс_викто -0.31\nноутб_монит -0.31\nподкл_ноутб -0.31\nвариа -0.31\nхаус -0.31\nсмысл -0.31\nсвязь 0.31\nпонял -0.31\nдруга -0.31\nпольз -0.31\nединс -0.31\nго -0.31\nвнима -0.31\nтрое -0.31\nпризы 0.31\nна_кухню -0.31\nкухню -0.31\nвизор -0.31\nтаун -0.31\nтаун_хаус -0.31\nнакон -0.31\nоо -0.31\nза_сто 0.31\nвечер -0.31\nребят -0.30\nохват -0.30\nтаким_образ -0.30\nоколо -0.30\nможеш_улучш 0.30\nулучш_на 0.30\nтрени -0.30\nстол -0.30\nlast -0.30\nсами -0.30\nкорол -0.30\nпродо -0.30\nлюбой -0.30\nночи -0.30\nстрой -0.30\nсобст -0.30\nхоть -0.30\nbar -0.30\nбутыл -0.30\nрубле_месяц 0.30\nим -0.30\nпроиз -0.30\nоткры_холод -0.30\nвыкап -0.30\nпирог -0.30\nтекст -0.30\nосвоб -0.30\nад -0.30\nтопов_скины 0.30\nnot -0.30\nстул -0.30\nинспе -0.30\nтакие -0.30\nдата -0.30\nучены -0.30\nнадев -0.30\nтвое -0.30\none -0.30\nцепи_разда 0.30\nсмог -0.30\nпор -0.30\n9 -0.30\nна_свой -0.29\nor -0.29\nвреме -0.29\nкрасн -0.29\nбуква -0.29\nатаку -0.29\nважно -0.29\nисчез -0.29\nokay -0.29\nполок -0.29\nбыла -0.29\nметод -0.29\nthem -0.29\n100 -0.29\ngonna -0.29\nпроми -0.29\nсамог -0.29\nтаког -0.29\nwhy -0.29\nполос -0.29\nпредс -0.29\nандре -0.29\nдосту 0.29\nвся -0.29\nзвоно -0.29\nместа -0.29\nдва -0.29\nповыш -0.29\nпарол -0.29\nчешуй -0.29\nбрауз 0.29\nwait -0.29\nтипа -0.29\nубери -0.29\nмнени -0.29\nполуч_новых -0.29\nохват_получ -0.29\nновых_подпи -0.29\nбольш_охват -0.29\nстены -0.29\n12 -0.29\nклод -0.29\nvai_dj -0.29\ndj -0.29\nwant -0.29\nтебя -0.29\nподхо -0.29\nровно -0.29\nнастр 0.29\nудали -0.29\nумень -0.29\nскиды -0.29\nблаго 0.28\nменьш -0.28\nноутб -0.28\nмодов -0.28\nработ_на -0.28\nначин_игру 0.28\nвыбир_свой 0.28\nрежим_начин 0.28\nсвой_режим 0.28\nfor_free 0.28\nвсей -0.28\nтехно -0.28\nget_black -0.28\nor_raspb -0.28\nnow_do -0.28\nblack_or -0.28\nна_7 -0.28\nэкспо_данны -0.28\nнижни -0.28\nthe_last -0.28\nкамни -0.28\nwatch -0.28\nкрепо -0.28\nдает -0.28\ntake -0.28\nно_без -0.28\nподкл_но -0.28\nбез_досту -0.28\nare -0.28\nза_нами -0.28\nfirst_time -0.28\ntime_in -0.28\nin_long -0.28\nfor_the -0.28\nlong -0.28\nthe_first -0.28\nlong_time -0.28\nвыкуп_за -0.28\nтаунх -0.28\nдалек -0.28\nдревн -0.28\nпрохо_недел -0.28\nсожал -0.28\nчетыр -0.28\nцелые -0.28\nнаход -0.28\nбудем -0.28\nсих -0.28\nдо_сих -0.28\nсих_пор -0.28\nбез_безгр -0.28\nбезгр_похуй -0.28\nвсяки -0.28\nязык -0.28\nfuck -0.27\nthe_fuck -0.27\nнадпи -0.27\nвидел_за -0.27\nты_видел -0.27\nэтого_подпи -0.27\nигру_до -0.27\nsiz -0.27\nзелья -0.27\nперех_по 0.27\nнидер -0.27\nна_хуй -0.27\nхуй -0.27\nреком_тикто -0.27\nбанк_ставь -0.27\nбанк -0.27\nтопас_подпи -0.27\nставь_лайк -0.27\nлайк_пиши -0.27\nпиши_топас -0.27\nвыбор -0.27\nany -0.27\nсвяза -0.27\nот_всех -0.27\nразни_от -0.27\nивано -0.27\nперсо -0.27\nотдел -0.27\nоднор -0.27\nсовре -0.27\nбез_модов -0.27\nеду 0.27\n889 -0.27\nэффек -0.27\nпарти -0.27\nвозвр 0.27\nмедле -0.27\npleas -0.27\nпонят -0.27\nпрямо_за -0.27\nлишь -0.27\nкупит_одежд -0.27\nнужно_купит -0.27\nка -0.27\nбольш 0.27\nвозьм -0.27\nшапка_аксес -0.27\nболга -0.27\nполов -0.27\nработ 0.27\nводой -0.27\nварва -0.27\nна_стол -0.27\nустал -0.27\nполуч_больш -0.27\nбольш_просм -0.27\nagain -0.27\nтакая -0.27\nдалее -0.27\nпокуп_прода 0.27\nсобир -0.27\nатако -0.27\nдавно -0.27\nкнопк -0.27\nзабит -0.27\nнадо -0.27\nfrom -0.27\nсидит -0.27\nstoph -0.26\nпоско -0.26\nчасть -0.26\nсутки_без -0.26\nцелые_проми -0.26\nсна_уже -0.26\nуже_целые -0.26\nпотом_что 0.26\nприло 0.26\n57 -0.26\nпопул -0.26\nслоям -0.26\nкстат -0.26\nджи 0.26\nдвойн -0.26\nвысок -0.26\nстане -0.26\nкрая -0.26\nнаруш -0.26\nпреды -0.26\nпчела_би 0.26\nконкр -0.26\nбедра -0.26\nглавн -0.26\nничег_не -0.26\nфункц -0.26\nможем -0.26\nпусты -0.26\nулыба -0.26\nпора -0.26\nтип -0.26\nтвои_лучши -0.26\nноябр -0.26\nлучши_момен -0.26\nмомен_ноябр -0.26\nради -0.26\nизнач_заспа 0.26\nслова -0.26\nсдела_однор -0.26\nоднор_ссылк -0.26\nссылк_для -0.26\nдля_сброс -0.26\nсброс_парол -0.26\nгиган -0.26\nслитк 0.26\nдумал -0.26\nавтом -0.26\nванил_майнк -0.26\nдоказ -0.26\nжалоб -0.26\nэтим -0.26\nскидк_до 0.26\nвырос -0.26\nнемно_опыта -0.26\nполуч_немно -0.26\nденьг -0.26\nприде_без -0.26\nтогда_приде -0.26\nспраш -0.26\nделе -0.26\nнаказ -0.26\nидут -0.26\nбудто -0.26\nрезул -0.26\nиссуш -0.25\nкакое -0.25\nошибк -0.25\nэтих -0.25\nпринц -0.25\nбилет_перес -0.25\nнарут -0.25\nбигбо_секун 0.25\nкажду -0.25\nкотор_остав -0.25\nкарта_котор -0.25\nостав_нашем -0.25\nтольк_карта -0.25\nнашем_телег -0.25\nна_мой -0.25\nпризо -0.25\nanyth -0.25\nиссле -0.25\nнастр_стима -0.25\nнакон_заход -0.25\nждет 0.25\nдокто_донат -0.25\nтрезу -0.25\nзабир_прове -0.25\nзаспа 0.25\nблин -0.25\nцентр_нейро -0.25\nдата_центр -0.25\nпойду -0.25\nfucki -0.25\nмайнк_справ -0.25\nвсе_все -0.25\nобнар -0.25\nбез_ответ -0.25\nif -0.25\nхотя -0.25\nглаза -0.25\nна_лестн -0.25\nso_let -0.25\niyi -0.25\nспоко_ночи -0.25\nобъед -0.25\n2_компь 0.25\nэто_на 0.25\nвипие_все 0.25\nway -0.25\n40_минут -0.25\nнадев_кросс -0.25\nпо_имени -0.25\nимени -0.25\nномер_недос -0.25\nразме_загру -0.25\nзагру_файло -0.25\nогран_тип -0.25\nтип_разме -0.25\nсопла -0.25\nуправ_данны -0.25\nубере -0.25\nhoney -0.25\nпоеха -0.25\nдня 0.25\nот_майкр -0.25\nответ_от -0.25\nобнар_досту -0.25\nненуж 0.25\nсей_день -0.25\nработ_по -0.25\nсей -0.25\nпо_сей -0.25\nсезон -0.25\nзавис -0.25\nподар_вон 0.25\nприкр -0.25\n44 -0.25\nстано -0.25\nname_some -0.25\nсвоем -0.24\nскоре -0.24\nсоотв -0.24\nигры_на -0.24\nздесь_уже -0.24\nдиаго -0.24\nчисты -0.24\nсущес -0.24\nвверх -0.24\nre -0.24\nубира -0.24\nзащит_от -0.24\nуважа_тот 0.24\nпешко -0.24\nвыста_прода -0.24\nтраст_инста -0.24\nтраст -0.24\n1_ый -0.24\nавто -0.24\nразно -0.24\nэликс -0.24\n50 -0.24\nтест -0.24\nправо -0.24\nходит -0.24\nприбл -0.24\nтатем_без -0.24\nбез_смерт -0.24\nнасту -0.24\nлюдей -0.24\nмогут -0.24\nперее -0.24\nyes -0.24\nрич_подар 0.24\nумыва_завтр -0.24\nумыва -0.24\nна_прочн -0.24\nона_уже -0.24\nлесно_особн -0.24\nлесно -0.24\nособн -0.24\nсплэш_урона -0.24\nсплэш -0.24\nimagi -0.24\nхарай -0.24\nнайду -0.24\nвыпил -0.24\nek_arkad -0.24\nпод -0.24\nверно -0.24\nруку -0.24\nсчаст -0.24\nncia -0.24\napolo -0.24\nнашли_билет -0.23\nперес_дешев -0.23\nкомна -0.23\nme -0.23\nкапит -0.23\n60 -0.23\nсвое -0.23\nдолжн_быть -0.23\nтяжел -0.23\nделаю -0.23\nза_спино -0.23\nэтот_сайт -0.23\nостае -0.23\nзасел -0.23\nсложн -0.23\nприше -0.23\nмешае -0.23\nотмот -0.23\nлогот -0.23\nигру_на 0.23\nразог -0.23\nрастг 0.23\nна_растг 0.23\n2_ой 0.23\nсебя -0.23\nкосте -0.23\nфотог -0.23\nдопус -0.23\nбилет -0.23\nпишет -0.23\nурон -0.23\nвпере -0.23\nкосяк -0.23\nсвет -0.23\nчаса -0.23\nкаких -0.23\nнабер -0.23\nразре -0.23\nрешае -0.23\nзнаю -0.23\nпоряд -0.23\nсахар -0.23\nупира -0.23\nпошел -0.23\nогня -0.23\nget_it -0.23\nснима -0.23\nшесть -0.23\nсто_двадц -0.23\nдвадц_шесть -0.23\nшесть_лет -0.23\nверне -0.23\nитак -0.23\nгости -0.23\ngo -0.23\nграфи_проце -0.23\nгода -0.23\nэтаже -0.23\nсвой_компь -0.23\nзачас -0.23\nпрочн_зачас -0.23\nдвест 0.23\nподар_для -0.23\nурона_инфер -0.23\nинфер -0.23\nбез_сплэш -0.23\nзапус -0.23\nнашел -0.22\nбудеш -0.22\nсвоих 0.22\nэй -0.22\nидеи -0.22\nувиде -0.22\nсамом -0.22\nлюдьм -0.22\nпункт -0.22\nтут_разда -0.22\nбазу -0.22\nтерпи -0.22\nпирог_карто -0.22\nрайде_по -0.22\nрайде -0.22\nопыт -0.22\nтела -0.22\nоно -0.22\nтихо -0.22\nна_выжив -0.22\nнажим_подел -0.22\nподел_телег -0.22\nкогда_нажим -0.22\nчипа -0.22\nто_есть -0.22\nювели -0.22\nсомне -0.22\ntimel -0.22\nin_my -0.22\nrent -0.22\nhe -0.22\nrent_free -0.22\nfree_in -0.22\nwow -0.22\nlivin_rent -0.22\ntimel_again -0.22\nwow_he -0.22\nhe_livin -0.22\nlivin -0.22\nmy_timel -0.22\nминим -0.22\nкарту_лесно -0.22\nпокуп_карту -0.22\nна_разра -0.22\nфакто -0.22\nвзять -0.22\nограб -0.22\nсосед -0.22\nstep -0.22\nперез_компь -0.22\nот_дезод -0.22\nстраш -0.22\nзаран -0.22\nmuch -0.22\nнад -0.22\nцепля -0.22\nцепля_за -0.22\nза_косяк -0.22\nвещи -0.22\nжелез_сапог -0.22\nстоль -0.22\nwhat_what -0.22\nзабра -0.22\nза_15 -0.22\nпереп_за -0.22\nделай -0.22\nприго -0.22\nчестн_трудо -0.22\nона_зараб -0.22\nкотор_она -0.22\nзараб_честн -0.22\nкого -0.22\nотмот_стрим -0.22\nназад_донат -0.22\nстрим_назад -0.22\nгорни -0.22\n26 -0.22\nпока_подпи -0.22\nпогод 0.22\nпункт_это -0.22\nметод_2008 -0.22\n2008 -0.22\nнейро_метод -0.22\nоткуд_нейро -0.22\nфото -0.22\nкарти_диван -0.22\none_morph -0.22\nmorph -0.22\nробот -0.22\nсегод_без -0.22\nwhat_the -0.22\nналог -0.22\nabout -0.22\nопять -0.21\n", "прежд_чем -0.21\nпрежд -0.21\nдорог_больш 0.21\nпи -0.21\nиндал -0.21\nрации -0.21\nдобыв -0.21\nthan -0.21\nхудши -0.21\nфизич_актив -0.21\nпак -0.21\nресур_пак -0.21\nсвой_первы -0.21\nпервы_маяк -0.21\nторго -0.21\nвашег -0.21\nзвезд_телег 0.21\nvai_vai -0.21\ntwo -0.21\nкниги -0.21\nможно_купит 0.21\nидеи_месяц -0.21\nмесяц_работ -0.21\nспрос -0.21\nспуст -0.21\nподва -0.21\nдня_беспл 0.21\nчесть -0.21\none_more -0.21\nдо_девян 0.21\nдевян 0.21\nдевян_проце 0.21\nнасва -0.21\nза_час -0.21\nкорол_варва -0.21\nнепло -0.21\nчуть -0.21\nсожал_подпи -0.21\nсмог_сожал -0.21\nболь -0.21\nден 0.21\nстарт -0.21\nизумр -0.21\nдля_начал -0.21\nнем -0.21\nпредл -0.21\nand_fucki -0.21\n74 -0.21\n74_нейро -0.21\nвас_обвед -0.21\nобвед_74 -0.21\nобвед -0.21\nподго_кварт -0.21\nгорни_подго -0.21\nчаса_горни -0.21\nдва_часа -0.21\nза_два -0.21\nпочти_до -0.21\nпрова -0.21\nакима_за -0.21\nакима -0.21\nза_чисты -0.21\nчисты_троту -0.21\nблаго_акима -0.21\nтроту -0.21\nчасти -0.21\n36 -0.21\nданно -0.21\nпомощ_данно -0.21\nданно_функц -0.21\nкомик -0.21\nнаказ_комик -0.21\nкомик_блоге -0.21\nте -0.21\nужасн -0.21\nхотит -0.21\nправа -0.21\nпак_выигр -0.21\nпопул_ресур -0.21\nуж -0.21\nзнают -0.21\nдевуш_по -0.21\nтоп_худши -0.21\nмнени_самих -0.21\nсамих_девуш -0.21\nхудши_подар -0.21\nпо_мнени -0.21\nсамих -0.21\nдля_девуш -0.21\nсид -0.21\nнаден -0.21\nразде -0.21\nмежду -0.21\nполет_по -0.21\nсити -0.21\nпо_сити -0.21\nмодов_без -0.21\nбез_полет -0.21\nкладе -0.21\nсильн -0.21\nстене -0.21\nstuck -0.21\nиди_на -0.21\nот_слова -0.21\nэм -0.21\nнажми -0.20\nвзял -0.20\nпечь -0.20\nруке -0.20\nнас -0.20\nзадир -0.20\nаукци -0.20\nхолод_за -0.20\nразле -0.20\nмамы -0.20\nна_100 -0.20\nофици_обнов -0.20\nyap -0.20\nплюс -0.20\nдогов -0.20\nопасн -0.20\nналог_на -0.20\nспаси_за -0.20\nиначе -0.20\nсапог_уже -0.20\nуже_месяц -0.20\nцвета -0.20\nвстав -0.20\nклана -0.20\nнужна_дешев -0.20\nгде_нужна -0.20\nдешев_защит -0.20\nпойма -0.20\nна_крова -0.20\nчас_выучи -0.20\nвыучи_язык -0.20\nдумаю -0.20\nгаран_оказы -0.20\nпроти_гаран -0.20\nоказы_ловуш -0.20\nитоге_проти -0.20\nphone -0.20\nмоего -0.20\nсвоей -0.20\nдо_самог -0.20\nдофам -0.20\nобоих -0.20\nдежур -0.20\nстира -0.20\nслабо -0.20\nважны_файлы -0.20\nфайлы_виндо -0.20\nкрити -0.20\nкрити_важны -0.20\nважны -0.20\nзащищ_крити -0.20\nверси_майнк -0.20\nап_делай -0.20\nфлоут -0.20\nфлоут_ап -0.20\nап_ап -0.20\nап -0.20\nна_флоут -0.20\nделай_ап -0.20\nстоим -0.20\nслишк_распр -0.20\nраспр_совре -0.20\nсовре_майнк -0.20\nцелую -0.20\nпроси -0.20\nоб -0.20\nгруди -0.20\nфайве -0.20\nммм -0.20\n42 -0.20\nrk -0.20\nломае -0.20\nнапит -0.20\nразоб -0.20\nвлади -0.20\nтаки -0.20\nбольш_не -0.20\nсамое_интер -0.20\nотзыв -0.20\nнарут_нарут -0.20\nlast_one -0.20\nпри_этом -0.20\nпоздр -0.20\nштраф -0.20\nэто_сдела -0.20\nдобыч -0.20\nsay_somet -0.20\nбез_земли -0.20\nтаунх_без -0.20\nкупит_таунх -0.20\nпробл_можно -0.20\nразду -0.20\nцену -0.20\nнужно_нашег -0.20\nюрист -0.20\nюрист_узнав -0.20\nнашег_юрист -0.20\nузнав -0.20\n7_спаси -0.20\nигрок_знают -0.20\nогнем -0.20\nгорст -0.20\nзапис -0.20\nпечи -0.20\nэлитр -0.20\n1_изумр 0.20\nпризо_бро -0.20\nбез_призо -0.20\nна_экран 0.19\nпрошу -0.19\nтвоей -0.19\nэксай_выпус -0.19\nэксай -0.19\nвыпус_6 -0.19\n6_похуй -0.19\nвыпус_новог -0.19\nновог_выпус -0.19\nчерез_недел -0.19\npract -0.19\nhoney_done -0.19\ndone -0.19\nwith_pract -0.19\ndone_with -0.19\nломаю -0.19\nломаю_игру -0.19\nтаких -0.19\nигрок 0.19\nзамет -0.19\nспеци -0.19\nпарящ -0.19\nхвата_за -0.19\nотмеч -0.19\nhim -0.19\nголод -0.19\nпрода_аукци -0.19\nits -0.19\nцелей -0.19\nпытал -0.19\nмат -0.19\nреаль -0.19\nпрода_таун -0.19\nшутки -0.19\nчемпи -0.19\nthey -0.19\nкил -0.19\nдаю -0.19\nотклю -0.19\n5_средн -0.19\nбольш_подар -0.19\nтебя_больш -0.19\nсредн_тебя -0.19\nаксес_виде -0.19\nплавн -0.19\nсупер -0.19\nзаним -0.19\nна_2 0.19\nрыба -0.19\nза_год -0.19\nкопит -0.19\nкнижн_полок -0.19\nкнижн -0.19\nскоро -0.19\nстрел -0.19\nжител -0.19\nпониж -0.19\nая -0.19\nнужно 0.19\nкостю -0.19\nидти -0.19\nгриши_доста -0.19\nскажи -0.19\nсамом_деле -0.19\nна_самом -0.19\nделае -0.19\nтакое_место -0.19\nродно -0.19\ngenui -0.19\nnike -0.19\nпропа -0.19\nзоне -0.19\nмисте -0.19\nна_него -0.19\nбыли -0.19\nламин -0.19\nшторы -0.19\nшколе -0.19\ninfin -0.19\nее_напар -0.19\nостаю -0.19\nзерка -0.19\nстена -0.19\nпосут -0.19\nотпра_магаз -0.19\nжена -0.19\nжена_отпра -0.19\nrid_of -0.19\nrid -0.19\nчат 0.19\nизнач_пытал -0.19\nслыша -0.19\nкосме -0.19\nбалам -0.19\nшланг -0.19\n27 -0.19\n90 -0.19\nна_плей 0.19\nкидом 0.19\nпризы_мэд 0.19\nрок_выигр 0.19\nмэд_кидом 0.19\nмэд 0.19\nплей_рок 0.19\nрок 0.19\nбольш_игрок -0.19\nдела -0.19\nпрям_щас -0.19\nзараб_зараб -0.19\nгромо -0.19\nвсе_это 0.19\nцарап -0.19\nна_налог -0.19\nоткры -0.19\nтебя_задир -0.19\nзадир_кажды -0.19\nдень_шутки -0.19\nшколе_тебя -0.19\nбрать -0.19\nyour_langu -0.19\nlangu -0.19\nкомме 0.19\nпроис -0.19\nsix -0.19\nуже_за -0.18\nпрода_их -0.18\nих_обрат -0.18\nза_16 -0.18\n16_изумр -0.18\nобрат_уже -0.18\nтелеп -0.18\nзакры -0.18\nале_але -0.18\nти -0.18\nup -0.18\nпорше -0.18\ngood -0.18\nрешен -0.18\nмужик -0.18\nвот_так -0.18\nрядом -0.18\nмайн -0.18\nго_майн -0.18\nсо_сборк -0.18\nмайн_со -0.18\nпусть -0.18\nсеред -0.18\nна_серед -0.18\nфакел -0.18\nоднок -0.18\nмое -0.18\nei -0.18\nei_moleq -0.18\nзараб_хо -0.18\nоо_зараб -0.18\nпрост_оо -0.18\nжалки_два -0.18\nполов_проце -0.18\nдва_полов -0.18\nжалки -0.18\nстрог_огран -0.18\nколич_древн -0.18\nстрог -0.18\nдревн_облом -0.18\nогран_колич -0.18\nмоды -0.18\nтвоег -0.18\nлибо_же -0.18\nот_каждо -0.18\nпамят_до -0.18\nчипа_памят -0.18\nидут_свои -0.18\nдо_графи -0.18\nкаждо_чипа -0.18\nпроце_идут -0.18\nданны_подтв -0.18\nэто_работ -0.18\nданис -0.18\nбоже_мой -0.18\ngetti -0.18\ncreat -0.18\nmass -0.18\nto_creat -0.18\nimagi_mass -0.18\ncreat_imagi -0.18\nтак_за -0.18\nза_черны -0.18\nверхн -0.18\nдробо -0.18\nobjec -0.18\nмать -0.18\nвода -0.18\nодобр -0.18\nзавтр_приго -0.18\nтебе_завтр -0.18\nиграт -0.18\nсейча_расск -0.18\nспорт -0.18\nломат -0.18\nулица -0.18\nотвеч -0.18\nhate -0.18\nподде_урове -0.18\nурове_жизни -0.18\nзнако -0.18\nправо_сторо -0.18\nпрошл_недел -0.18\nзвони -0.18\n12_новым -0.18\nкомме_людьм -0.18\nубива -0.18\nактив_разда -0.18\nразда_зелья -0.18\nзелья_зараж -0.18\nshy_and -0.18\nshy -0.18\nтобой -0.18\nпришл -0.18\nсбора -0.18\nинтер 0.18\nраспр_нельз -0.18\nнельз_предп -0.18\nспорю -0.18\nпрошл_уже -0.18\nлет_до -0.18\nуже_сто -0.18\nпор_спорю -0.18\nназыв_квадр -0.18\nвышла_стим -0.18\nкорец -0.18\nквадр_корец -0.18\nкорец_она -0.18\nигра_назыв -0.18\nквадр -0.18\nколод -0.18\nцелых -0.18\nзачар_копье 0.18\nкопье_на 0.18\nна_добыч 0.18\nтепер_зачар 0.18\nyou_can -0.18\nсингп -0.18\nrever -0.18\nthe_rever -0.18\nубрат -0.18\nзамед -0.18\n17 -0.18\nпрово -0.18\nмолни -0.18\nкопи_до -0.18\nдо_больш -0.18\nкопи -0.18\nза_500 -0.18\nтупой -0.18\nбери -0.18\nзадер -0.18\nкачес -0.18\nreall -0.18\nnot_reall -0.18\nсвязи -0.18\nимя -0.18\nмолок -0.18\nое -0.18\nале_алле -0.18\nалле -0.18\nизвин -0.18\nсопла_сигна -0.18\nновом -0.18\nклеш -0.18\nоткры_дверь -0.17\nвремя 0.17\nкаждо_испол 0.17\nan -0.17\nкопир -0.17\nsome_rando -0.17\nвсе_равно -0.17\nравно -0.17\nподпи_скиды -0.17\nрам -0.17\nрам_райде -0.17\nпо_право -0.17\nскиды_рам -0.17\nнизер -0.17\nзакан -0.17\nсерый -0.17\nраунд 0.17\nпапку -0.17\nнауче -0.17\nсоста -0.17\nдопол -0.17\nдержи -0.17\nфайло_прове -0.17\nдлинн -0.17\nхрани -0.17\nпросм -0.17\nвашем -0.17\nрежим_наблю -0.17\nшучу -0.17\nаудио_видео -0.17\nвидео_25 -0.17\nаудио -0.17\nвидит -0.17\nчасов_без -0.17\n17_часов -0.17\nque -0.17\nпусты_бутыл -0.17\nнебол -0.17\nвитри -0.17\nпишит -0.17\nпогиб -0.17\nтолчк_смерт -0.17\nсмерт_за -0.17\nтолчк -0.17\nустан 0.17\nподме -0.17\nпояви -0.17\nзавис_от -0.17\nкопье 0.17\nсквоз -0.17\nthese -0.17\nдоза -0.17\nбомба -0.17\nнедав -0.17\nнужны_чары -0.17\nповыс_шансы -0.17\nпигли -0.17\nhere -0.17\nновос -0.17\nснаря -0.17\nраспо -0.17\nсамая -0.17\nхочет -0.17\nприне -0.17\nevery -0.17\nhey -0.17\nengla -0.17\nдержа -0.17\nсвой_вырон -0.17\nвырон -0.17\nвырон_на -0.17\nрояль_корол -0.17\nпочин -0.17\nвера -0.17\nвера_ивано -0.17\nслуча -0.17\nсилы -0.17\nедино -0.17\nпризы_иссуш -0.17\nмгнов_призы -0.17\nсушит -0.17\nчасть_упира -0.17\nграни_мира -0.17\nупира_грани -0.17\nзаказ 0.17\nрояля_супер -0.17\nсупер_решил -0.17\nклеш_рояля -0.17\nразда_игрок -0.17\nрешил_разда -0.17\nрояля -0.17\nистор_клеш -0.17\nты_будеш -0.17\nall_night -0.17\nup_all -0.17\nnight -0.17\nпора_завяз -0.17\nсо_строй -0.17\nзавяз_со -0.17\nзавяз -0.17\nтебе_пора -0.17\namy -0.17\nдобры -0.17\nгорба_на -0.17\nзавод -0.17\nгорба -0.17\nна_завод -0.17\nклана_за -0.17\nпокуп_сосед -0.17\n500_серый -0.17\nсосед_клана -0.17\nухожу -0.17\nелочк -0.17\nелочк_уже -0.17\nпуть -0.17\nпрямо_эфире -0.17\nэфире -0.17\nотлет -0.17\nаккау_отлет -0.17\nотлет_прямо -0.17\nмой_аккау -0.17\nget_rid -0.17\nкучу -0.17\nуглу -0.17\nошибс -0.17\nсокра -0.17\nконце_для -0.17\nwe -0.17\nво_второ -0.17\nвторо_сезон -0.17\nсезон_без -0.17\nбез_рации -0.17\nвторо -0.17\nэлеме -0.17\n2_раза -0.17\nрабоч -0.17\nвнеза -0.17\nдетал -0.17\nколес -0.17\nофиге -0.17\nту -0.17\nмонит_работ -0.17\n42_фото -0.17\nлогот_42 -0.17\nразра_логот -0.17\nпарящ_блоки -0.17\nподоб_авто -0.17\nавто_пробе -0.17\nпомож_подоб -0.17\nпробе -0.17\nигров_мира -0.17\nразме_игров -0.17\nней_генер -0.17\nподкл_ней -0.17\nмод 0.17\nпозиц -0.17\nуже_науче -0.17\nshut -0.17\nза_40 -0.16\n0_за -0.16\nвыясн -0.16\n1_из -0.16\nкогда_ламин -0.16\nламин_вырас -0.16\nдиаго_волс -0.16\nволс -0.16\nмозг -0.16\nхоть_повыш -0.16\nразни_хоть -0.16\nхоть_пониж -0.16\nпониж_хоть -0.16\nмиска -0.16\nперей_режим -0.16\nbut -0.16\nследо -0.16\nright -0.16\nдании_данил -0.16\nданил -0.16\nдании -0.16\nнабор -0.16\nсвой_дофам -0.16\nудвое_свой -0.16\nудвое -0.16\nдень_удвое -0.16\nрешил_кажды -0.16\nвкус -0.16\nленту -0.16\nполго_домаш -0.16\nдолго -0.16\nподме_камни -0.16\nвызов -0.16\nсложн_вызов -0.16\nполуб -0.16\nписто -0.16\nconne -0.16\nболсы -0.16\nнезер -0.16\nвбей -0.16\nвбей_поиск -0.16\nпоиск -0.16\nна_нашем -0.16\nподче -0.16\nпогас -0.16\nплатф -0.16\nмешок -0.16\nстоп -0.16\nзабир_ее -0.16\nее_оружи -0.16\nоружи -0.16\nнеско_минут -0.16\nтихо_тихо -0.16\nслона -0.16\nза_моей -0.16\nмоей_спино -0.16\nпылес -0.16\nозеро -0.16\nобрыв -0.16\nчестн -0.16\nрежим -0.16\nотлич -0.16\nvoice -0.16\nwould -0.16\ntell -0.16\nзнаеш -0.16\nлава -0.16\nнизки -0.16\nпри_засел -0.16\nпомог_найти -0.16\nсайт_помог -0.16\nнайти_лучши -0.16\nпотол -0.16\nпить -0.16\nжелез -0.16\nзумиф -0.16\nсвой_беспл 0.16\nоткры_свой 0.16\nиспол_уже -0.16\nпосту -0.16\nпакет_брилл -0.16\ngenui_don -0.16\nмарке_русск 0.16\nкамня -0.16\nможно_повыс -0.16\nполуч_нужны -0.16\nшансы_получ -0.16\nвниз -0.16\nимеет -0.16\nначну -0.16\nневер -0.16\nвизор_скеле -0.16\nза_голов -0.16\nпробк -0.16\nnow_for 0.16\nпроку -0.16\nвнизу -0.16\nникто -0.16\nэкран -0.16\nдимон -0.16\nигры_невоз -0.16\nоторв -0.16\nот_игры -0.16\nневоз_оторв -0.16\nдавай_давай -0.16\nна_этом -0.16\nвизер -0.16\nвидят -0.16\nmore_numbe -0.16\nпрове_истор -0.16\nгитар -0.16\nистор_гитар -0.16\nдонг -0.16\nmisin -0.16\nвлади_влади -0.16\nкрути_силу -0.16\nзума -0.16\nсилу_зума -0.16\nколес_крути -0.16\nсилу -0.16\nпопас -0.16\nтазоб -0.16\nтазоб_суста -0.16\nдонат_самый -0.16\nтупой_стрим -0.16\nсамый_тупой -0.16\n66 -0.16\nкруго -0.16\ngreat -0.16\nлента -0.16\nвсе_до -0.16\nбеско -0.16\nдавал -0.16\nбомба_фарми -0.16\nфарми_време -0.16\nвероя -0.16\nthank_you -0.16\nклиен -0.16\nстаби -0.16\nдругу -0.16\nсосто -0.16\nвагон -0.16\nотказ_работ -0.16\nнаков_отказ -0.16\nдобыч_3 0.16\nказы -0.16\nmake -0.16\nдумае -0.16\nпытае -0.16\ndamn -0.16\nлюбом_серве -0.16\nна_любом -0.16\nчетыр_день -0.16\nнасту_четыр -0.16\nзаспа_норма 0.16\nда_уж -0.16\nдрако -0.16\nподож -0.16\nнижне -0.16\nuglie -0.16\nthe_uglie -0.16\nuglie_one -0.16\nescul -0.16\nconco_ncia -0.16\nconco -0.16\nescul_conco -0.16\nого_уровн -0.16\nдико -0.16\nзакро -0.15\nогран_доказ -0.15\nсылая_на -0.15\nна_огран -0.15\nдоказ_конце -0.15\nсылая -0.15\nлегки -0.15\nпокач -0.15\nлегки_покач -0.15\nда_пожал 0.15\nчерны_цвета -0.15\nsorry -0.15\nкапит_гриши -0.15\nмиш -0.15\nкраю -0.15\nстарш -0.15\nрисов -0.15\nобсес -0.15\nобсес_новос -0.15\nподуш -0.15\nлигу -0.15\nохрен -0.15\nнепри -0.15\nминут_5 -0.15\nголод_игр -0.15\nсчаст_вам -0.15\nвам_голод -0.15\nчего_чего -0.15\nмясо -0.15\nмоей_игре -0.15\nзря -0.15\nединс_блоки -0.15\nточек -0.15\nнозер -0.15\ndrop -0.15\nмолчи -0.15\nтрехм -0.15\nдонг_пишет -0.15\nвыбра_печат -0.15\nпроку_выбра -0.15\nпиво -0.15\nсомне_исчез -0.15\nзаход_кварт -0.15\nзаряд -0.15\nкил_кил -0.15\n4_секун -0.15\nутром -0.15\nпризы_чешуй -0.15\nброне_начну -0.15\nначну_призы -0.15\nей -0.15\nfour -0.15\nпройт -0.15\nсдела_мой -0.15\nфакто_запус -0.15\nзапус_нейро -0.15\nнейро_это -0.15\nмой_подпи -0.15\nнабир_просм 0.15\nкак_набир 0.15\nпросм_подпи 0.15\nэлект -0.15\nточка_джи 0.15\nвозмо_купит -0.15\nкраси_диван -0.15\nкупит_краси -0.15\nводы -0.15\nвладе_мака -0.15\nмака -0.15\nты_чемпи -0.15\nчемпи_выигр -0.15\nповто -0.15\nпосте -0.15\nбессм -0.15\nвсе_завис -0.15\nшли -0.15\nесли_игрок -0.15\nигрок_шли -0.15\nшли_прямо -0.15\nвзял_заказ -0.15\nвидим -0.15\nсюда_быстр -0.15\n30_ого -0.15\nремон -0.15\nявляю -0.15\nзакро_админ -0.15\nадмин_панел -0.15\nвышку_подпи -0.15\nвышку -0.15\nатаку_на -0.15\nлевую_вышку -0.15\nна_левую -0.15\nлевую -0.15\nвыстр_атаку -0.15\nизбав -0.15\nварде -0.15\nпенси -0.15\nотслу_свое -0.15\nуже_отслу -0.15\nсвое_такое -0.15\nотслу -0.15\nприос -0.15\nдело_приос -0.15\nconve -0.15\nмобы -0.15\nза_2 -0.15\nферму -0.15\nмоп -0.15\nзарат -0.15\nохран -0.15\nтысяч_девят -0.15\nпутев -0.15\nпутев_тысяч -0.15\nфранц_путев -0.15\nдевят -0.15\nнашел_франц -0.15\nпосмо_на -0.15\nтипа_кастр -0.15\nкастр -0.15\nфурии -0.15\nдо_едино -0.15\nвидиш -0.15\nthe_ampli -0.15\ntake_the -0.15\nampli -0.15\nгодом_новым -0.15\ncheck 0.15\nскрыт -0.15\nгода_спаси -0.15\nдобит_200 -0.15\n000_до -0.15\nновог_года -0.15\nподде_помог -0.15\nдо_новог -0.15\n200_000 -0.15\nдобит -0.15\nпомог_добит -0.15\nдости -0.15\nоба -0.15\nat_this -0.15\nстать -0.15\nхуже -0.15\nновом_пусто -0.15\nна_новом -0.15\nпусто_аккау -0.15\nсутки_на -0.15\nубере_обоих -0.15\nнович -0.15\nminec -0.15\nmods -0.15\nfor_minec -0.15\ncool_mods -0.15\ncool -0.15\nmods_for -0.15\nзомби -0.15\nначне -0.15\nне_прода -0.15\nасфал -0.15\nпожал_на -0.15\nна_асфал -0.15\nничег_себе -0.15\nmirro -0.15\n000_просм 0.15\nand_apolo -0.15\nimagi_techn -0.15\ntechn -0.15\nэлеме_брони -0.15\nдержи_подуш -0.15\nдамы_госпо -0.15\nгоспо_встре -0.15\nдамы -0.15\nпрошу_подпи -0.15\nне_прошу -0.15\nинфор -0.15\nвзорв -0.15\nприме_на -0.15\nрассм -0.15\nссылк_комме 0.15\nкомме_описа 0.15\nцелый -0.15\nпрежн -0.15\nвсе_уже -0.15\ngoing -0.15\nума -0.15\nкухню_откры -0.15\nкажет -0.15\nлучни -0.15\ndown -0.15\n38 -0.15\nдля_защит -0.15\nна_броню -0.15\nзанов -0.15\nтрое_погиб -0.15\nзайди -0.15\nпереп_получ -0.15\nпроеб -0.15\nлич_рич 0.15\nругат_прова -0.15\nругат -0.15\nчем_ругат -0.15\nшокол -0.15\nидея -0.15\nкарма -0.15\nхаус_торго -0.15\nпокуп_таун -0.15\nшинге -0.15\nпогов -0.15\nрасчи -0.15\nшахма -0.15\nнежел -0.15\nотбой -0.14\nдежур_отбой -0.14\nогонь -0.14\nколич_книжн -0.14\nпод_водой -0.14\nсилов_трени -0.14\nсилов -0.14\nзагов -0.14\nshut_the -0.14\nfuck_up -0.14\nнашли_телеф -0.14\nдетск_мир -0.14\nпойде_детск -0.14\nдетск -0.14\nбюдже -0.14\nget_shy -0.14\nand_your -0.14\nmight_decid -0.14\nbed_might -0.14\nits_bedti -0.14\nbed -0.14\nores -0.14\nores_get -0.14\nyour_bed -0.14\ndecid_its -0.14\nbedti -0.14\nmight -0.14\ndecid -0.14\nсопля -0.14\nсопля_понят -0.14\nсопла_сопля -0.14\nмор -0.14\nсвети -0.14\nучены_выясн -0.14\nмои -0.14\nраста -0.14\nща -0.14\nследу_пункт -0.14\nдевоч -0.14\nочеви -0.14\nэтому_момен -0.14\nмоей_стран 0.14\nиспра -0.14\nтекст_музык -0.14\nна_любой -0.14\nлюбой_верси -0.14\nсимво -0.14\nкрыши -0.14\nтикто_буква -0.14\nфункц_помож -0.14\nлюбом_аккау -0.14\nпомож_любом -0.14\nэта_функц -0.14\nпопас_реком -0.14\nаккау_попас -0.14\nглаз -0.14\nкрафт -0.14\nнету -0.14\nскины_заход -0.14\nbom -0.14\nmoleq_bom -0.14\nмасло -0.14\nломай -0.14\nтак_так -0.14\nэтажо_ниже -0.14\nэтажо -0.14\nоплач -0.14\nпрожи -0.14\nсладе -0.14\nsee -0.14\nтечен -0.14\nот_колич -0.14\nприду -0.14\nвилы -0.14\nна_вилы -0.14\nпотом_перех -0.14\nбезду -0.14\nэто_доста -0.14\nбезду_подар -0.14\nчто_деньг -0.14\nдоста_безду -0.14\nденьг_это -0.14\nштраф_за -0.14\nуходи -0.14\nпомпо_дробо -0.14\nпомпо -0.14\nведьм -0.14\nлишни -0.14\nрыба_копче -0.14\nожида -0.14\nна_моей 0.14\nубира_парящ -0.14\ndoll -0.14\nзелье_зараж -0.14\n10_минут -0.14\nкладе_на -0.14\nстой -0.14\nпарен -0.14\nфриты -0.14\nпропу -0.14\nразде_доски -0.14\nдоски -0.14\nбез_сахар -0.14\nнадел -0.14\nэндер -0.14\nno_way -0.14\nвсе_закан -0.14\nwindo -0.14\nчтобы_получ -0.14\nсодер -0.14\nразящ -0.14\nзагов_огня -0.14\nдобыч_загов -0.14\nскрип -0.14\nлиств -0.14\nзакри -0.14\nвозвр_трезу -0.14\nверно_возвр -0.14\n48 -0.14\nнавсе -0.14\nкомби -0.14\nman -0.14\nнеско_месяц -0.14\nна_отклю -0.14\nногу -0.14\nсдает -0.14\nдвери -0.14\nприем -0.14\nleft -0.14\nниког -0.14\nкороб -0.14\nближа -0.14\nпылес_робот -0.14\nкакая_погод -0.14\nчесть_таког -0.14\nтаког_гранд -0.14\nгранд -0.14\nгранд_событ -0.14\nдости_30 -0.14\nдоста_дости -0.14\nэто_не -0.14\nваш -0.14\nограб_инкас -0.14\nинкас -0.14\nиграе -0.14\nалейк -0.14\nассал_алейк -0.14\nассал -0.14\nbirth -0.14\nrainb -0.14\nобычн_майнк -0.14\nмайнк_испол -0.14\nотсюд -0.14\nдайте -0.14\nпрямо_под -0.14\nникак_призо -0.14\nen_sevdi -0.14\nsevdi -0.14\nen -0.14\nsevdi_in -0.14\n28 -0.14\nкогда_ты -0.14\nнасче -0.14\nокруж -0.14\nохран_выстр -0.14\nразви -0.14\nменяю -0.14\nнедел_прихо -0.14\nвиду -0.14\nтакую -0.14\nпосут_аренд -0.14\nпосвя_посут -0.14\nпосвя -0.14\nмутят_да -0.14\ndid -0.14\n10_block -0.14\nсерве_молчи -0.14\nесли_серве -0.14\nдетей -0.14\nвосьм 0.14\nснего -0.14\nопасн_моп -0.14\nсамый_опасн -0.14\nмоп_майнк -0.14\nсдела_перей -0.14\nпойду_атако -0.14\nнасва_боже -0.14\nbeen -0.14\nедет -0.14\nany_numbe -0.14\n20_минут -0.14\nживот -0.14\nустра -0.14\nwill -0.14\nэлея -0.14\nпредл_встре -0.14\ntem -0.14\nele_tem -0.14\nexper_ncia -0.14\nexper -0.14\ntem_exper -0.14\nele -0.14\nвылет -0.14\nзакат -0.14\nмоя -0.14\nподум -0.14\nбосса -0.14\nдай -0.14\nпрожи_оплач -0.14\nто_пожал -0.14\nпожал_подпи -0.14\nмой_канал -0.14\nза_обрат -0.14\nвдвой_за -0.14\nвдвой -0.14\nура_вдвой -0.14\nна_ура -0.14\nура -0.14\nвечер_ты -0.14\nруках -0.14\nнос -0.14\nберет -0.14\nуже_сдает -0.14\nмозг_уже -0.14\nпри 0.14\nмесяц_на -0.14\nна_освоб -0.14\nаэм -0.14\nаэм_колен -0.14\nпрочи -0.14\nbecau -0.14\nне_ходит -0.14\nпомен -0.14\nпары -0.14\n1_ого -0.14\nпроше_месяц -0.14\nлоску_проше -0.14\nлоску -0.14\nбатар -0.14\nвсегд_монит -0.14\nзаряд_батар -0.14\nмонит_заряд -0.14\nухожу_от -0.14\nот_связк -0.14\nсвязк -0.14\nручки -0.14\nостро -0.14\nget_look -0.13\nза_полго -0.13\nполго_наруш -0.13\nинспе_вперв -0.13\nбибли -0.13\nникто_не -0.13\nany_more -0.13\nmore_block -0.13\nверни -0.13\nпиши_комме -0.13\nдвойн_эликс -0.13\nзайме -0.13\nотклю_оптим -0.13\nво_весь -0.13\nвесь_экран -0.13\nоптим_во -0.13\nпанци -0.13\nприче -0.13\nактив_стаби -0.13\nстара -0.13\nтонны -0.13\nпробк_темне -0.13\nтемне -0.13\nбудил -0.13\nбудил_стоит -0.13\nвсе_таки -0.13\nигре -0.13\nдля 0.13\nгораз -0.13\nлично -0.13\nоблад -0.13\nна_диете -0.13\nдиете_шланг -0.13\nдиете -0.13\nчерно -0.13\nнужен -0.13\nмакси_быстр -0.13\nвыдал_посад -0.13\nна_стойк -0.13\nталон_на -0.13\nвыдал -0.13\nстойк_регис -0.13\nпосад_талон -0.13\nталон -0.13\nприко -0.13\nследу_тест -0.13\nзаказ_котор -0.13\nстала -0.13\nsir -0.13\nновой -0.13\nживой -0.13\nyap_yosun -0.13\nimplo -0.13\nyosun -0.13\nimplo_yap -0.13\nпройд -0.13\nможеш_вруба 0.13\nчто_за -0.13\nll -0.13\nчай -0.13\nруки -0.13\nбурге -0.13\nсобир_бурге -0.13\nанали -0.13\nдно -0.13\nпрекр -0.13\nну_за -0.13\nза_разра -0.13\nдобыв_кучу -0.13\nкучу_алмаз -0.13\nгвозд_полос -0.13\nгвозд -0.13\nотбра -0.13\nшах -0.13\nрано -0.13\nмодом -0.13\nэтим_модом -0.13\nобщем -0.13\nутро -0.13\nдочь -0.13\nдочь_моей -0.13\nбабки -0.13\nмоей_бабки -0.13\nблядь_хогва -0.13\nстуде_учатс -0.13\nкитае_студе -0.13\nнасто_блядь -0.13\nучатс_насто -0.13\nхогва -0.13\nучатс -0.13\nкитае -0.13\nглазо -0.13\nбольш_чем -0.13\nкухни -0.13\nпеска -0.13\nthis_is -0.13\nvery -0.13\nam -0.13\nголос -0.13\nчемод -0.13\nкраск -0.13\nза_ним -0.13\nчего_шаньк -0.13\nшаньк -0.13\nреген -0.13\nсерде -0.13\nas -0.13\nзигза -0.13\nиспыт -0.13\nванно -0.13\nвстре_казы -0.13\nгод_лошад -0.13\nлошад -0.13\nлошад_встре -0.13\nлутай_скины 0.13\nумные -0.13\nсамые_умные -0.13\n55 -0.13\nбанне -0.13\nбанне_55 -0.13\nдизай_банне -0.13\nhave -0.13\nубить -0.13\nsomet_rando -0.13\nстары_прове -0.13\nдосту_для -0.13\nдля_иссле -0.13\nведь_досту -0.13\n18 -0.13\nболее_чем -0.13\nдля_нидер -0.13\nнидер_кайлм -0.13\nкайлм -0.13\nвстре_наеди -0.13\nнаеди -0.13\nзакус -0.13\nлучко -0.13\nнас_пирог -0.13\nна_закус -0.13\nзакус_нас -0.13\nпирог_лучко -0.13\nnaber -0.13\niyi_misin -0.13\nnaber_iyi -0.13\noh -0.13\nпо_слоям -0.13\nsudde -0.13\nпрямо_на -0.13\nтвой 0.13\nпотен -0.13\nтерял -0.13\nсогла -0.13\nты_хвата -0.13\nудари -0.13\nto_be -0.13\nsophi_sophi -0.13\nних_ремон -0.13\nделаю_них -0.13\nпрода_делаю -0.13\nигрок_беспл -0.13\nстак -0.13\nна_расст -0.13\nкласс -0.13\nустал_пройд -0.13\nлетит -0.13\nопред -0.13\nвент_за -0.13\nспуск_вент -0.13\nза_горст -0.13\nроз -0.13\nвизер_роз -0.13\nгорст_визер -0.13\nвент -0.13\nфонар_свети -0.13\nрик_доста -0.13\nфонар -0.13\nна_дорож -0.13\nдоста_фонар -0.13\nсвети_на -0.13\nтаком -0.13\nбазы -0.13\nлампо -0.13\nиз_этого -0.13\nразго -0.13\nзараб_очень -0.13\nдаже_непло -0.13\nочень_даже -0.13\nактив_майнк 0.13\nмайнк_гаран 0.13\nгаран_можно 0.13\nфишки_котор 0.13\nушло_почти -0.13\nпочти_4 -0.13\nпробл_ушло -0.13\nушло -0.13\nбеспо -0.13\nthose -0.13\ntwo_diffe -0.13\nthose_two -0.13\nsmash_toget -0.13\ntoget -0.13\ndiffe -0.13\ndiffe_infin -0.13\ntoget_those -0.13\nsmash -0.13\nкарта_для -0.13\nявляю_основ -0.13\nоснов_карта -0.13\nin_place -0.13\nplace -0.13\nevet_aaa -0.13\nдэн -0.13\nоднок_спраш -0.13\nтак_вот -0.13\nyou_are -0.13\nупоми_такое -0.13\nупоми -0.13\nтоже_упоми -0.13\nже_на -0.13\nмарке_тоже -0.13\nспоко_споко -0.13\n3_блока -0.13\nсовет -0.13\nэту -0.13\nкоров -0.13\nфильт -0.13\nпросм_больш -0.13\nинвен -0.13\nпо_разно -0.13\nот_каких -0.13\nстрои_инстр -0.13\nлучши_строи -0.13\nвозмо_лучши -0.13\nинстр_игре -0.13\n32 -0.13\nджоке_на -0.13\nджоке -0.13\nна_выбор -0.13\nлеса -0.13\nобним_смеют -0.13\nобним -0.13\nсмеют -0.13\n7_340 -0.13\n340 -0.13\nмиром -0.13\nдиана_дианк -0.13\nди_ха -0.13\nдиана -0.13\nди -0.13\nдианк_ди -0.13\nдианк -0.13\nкилог -0.13\nкилог_масло -0.13\nна_килог -0.13\nмасло_тела -0.13\n", "инвал -0.13\nвозвр_ад -0.13\nвыкап_края -0.13\nчелов_обанк -0.13\nобанк -0.13\nкидае -0.13\nhour -0.13\nisn -0.13\non_occas -0.13\ndrop_items -0.13\nand_drop -0.13\nitems_on -0.13\noccas -0.13\nitems -0.13\nполуч_налог -0.13\nоткро -0.13\nexcus_my -0.13\nexcus -0.13\npleas_excus -0.13\nmy_voice -0.13\nнасче_нерат -0.13\nнерат -0.13\nглото -0.13\nметал -0.13\nваша -0.13\nэтот_момен -0.13\nпонад -0.13\nлюбиш 0.13\nлюкс 0.13\nлюкс_тогда 0.13\nбудем_замир 0.13\nзамир_любиш 0.13\nлюбиш_люкс 0.13\nвкусн -0.13\n200_bucks -0.13\nbucks -0.13\nвыйти -0.13\nогран_милли 0.13\nсписк_огран 0.13\naway -0.13\nредст -0.13\nданны_экспо -0.13\nваших -0.13\nфиоле -0.13\nвсегд_будет -0.13\nвноси -0.13\nобыск -0.13\nзасчи -0.13\nспосо_сдела -0.13\nпарти_гвозд -0.13\nлучши_спосо -0.13\nбольш_парти -0.13\nсдела_больш -0.13\nчайни -0.13\nполут -0.13\nrando_numbe -0.12\nта_та -0.12\nthe 0.12\n31 -0.12\nсдела_для -0.12\nдля_докто -0.12\nдонат_викто -0.12\nвикто_вопро -0.12\nвсе_атаки -0.12\nдефыв_все -0.12\nатаки -0.12\nдефыв -0.12\nвода_совер -0.12\nсовер_безоп -0.12\nподва_витри -0.12\nпереи -0.12\nзатем_поста -0.12\nоплач_заран -0.12\nсало -0.12\nменят -0.12\nах -0.12\nах_точно -0.12\nсидиш_за -0.12\nза_компь -0.12\nты_сидиш -0.12\nсидиш -0.12\nдруги_брако -0.12\nбрако -0.12\nмиска_выгля -0.12\nвыгля_такой -0.12\nриса -0.12\nведь_без -0.12\nтакой_голой -0.12\nриса_миска -0.12\nбез_риса -0.12\nголой -0.12\nбежит -0.12\nна_1 -0.12\nслуча_откры -0.12\nпро_фурии -0.12\nоткры_видео -0.12\nвидео_про -0.12\nподпи_ее -0.12\nпоказ -0.12\nвысот -0.12\npoint -0.12\nопыта_каждо -0.12\nпять_опыта -0.12\nпо_пять -0.12\nбез_шинге -0.12\nчип_ломай -0.12\nломай_чип -0.12\nболта -0.12\nпосыл -0.12\nприхо_посыл -0.12\nдрать -0.12\nsecon -0.12\nигра 0.12\nвмест_этого -0.12\nавстр -0.12\nрегул -0.12\nпосле_полут -0.12\nбеспл_течен -0.12\nдавал_беспл -0.12\nполут_лет -0.12\nтечен_после -0.12\nкотор_давал -0.12\nизнут_слыше 0.12\nбрата_откры 0.12\nслыше_голос 0.12\nголос_брата 0.12\nгде_хвата -0.12\nработ_макси -0.12\nимейт_виду -0.12\nимейт -0.12\nслабо_ноутб -0.12\nна_слабо -0.12\nкаком -0.12\nсредн_заказ -0.12\nшина -0.12\nточек_вышло -0.12\nстоль_точек -0.12\nконеч_насва -0.12\nприло_вноси -0.12\nразре_этому -0.12\nэтому_прило -0.12\nнас_контр -0.12\nтри_череп -0.12\nпозад -0.12\nних_улучш -0.12\nулучш_микро -0.12\neasy -0.12\nпоказ_фотог -0.12\nдоста_пакет -0.12\nокеан -0.12\nдруга_освоб -0.12\nвидим_выпал -0.12\nвыпал -0.12\nliter -0.12\nвнутр_остаю -0.12\nостаю_переп -0.12\nсолда -0.12\nснежк -0.12\nбез_рывко -0.12\nплавн_без -0.12\nрывко -0.12\nчужую -0.12\nвсе_плавн -0.12\nчужую_базу -0.12\nбазу_все -0.12\nрассм_чужую -0.12\ngift -0.12\nодни -0.12\nкруго_одни -0.12\nодни_фриты -0.12\nгромо_бьет -0.12\nбьет_молни -0.12\nвпн_без 0.12\nаппар -0.12\nпрово_на -0.12\nаппар_на -0.12\nна_прово -0.12\nмм -0.12\nэтого_можем -0.12\nсуточ -0.12\n40мг -0.12\nлавы -0.12\nвечно -0.12\nцелую_вечно -0.12\nодобр_везде -0.12\nвезде_по -0.12\nвспом -0.12\nродны -0.12\nнапит_тяжел -0.12\nпохме -0.12\nтяжел_похме -0.12\nкаких_напит -0.12\ngood_fun -0.12\nnight_for -0.12\nfun -0.12\nfor_good -0.12\nпрогу -0.12\nthe_car -0.12\nmy_stren -0.12\nlost_all -0.12\nstren_in -0.12\nstren -0.12\nall_my -0.12\ncar -0.12\nlost -0.12\nsudde_lost -0.12\nкишеч_микро -0.12\nкишеч -0.12\nоднов -0.12\nгормо -0.12\nвес -0.12\nвес_гормо -0.12\nлишни_вес -0.12\nогнем_турел -0.12\nпо_13 -0.12\nтурел -0.12\nтурел_по -0.12\nпесок -0.12\nактив_ловуш -0.12\nнапол -0.12\nbreat_fire -0.12\nfurna -0.12\nbreat -0.12\nfire -0.12\nfurna_breat -0.12\nлев -0.12\ntamam -0.12\nne_yap -0.12\ntamam_ne -0.12\nyap_yon -0.12\nne -0.12\nyon -0.12\ngecel_iyi -0.12\niyi_gecel -0.12\ngecel -0.12\nпо_прежн -0.12\ndonke -0.12\nтреск_красн -0.12\nлампо_на -0.12\nтреск -0.12\nкрасн_лампо -0.12\nчерт -0.12\nров -0.12\nискре -0.12\nгорит -0.12\nпонял_понял -0.12\nедини -0.12\nлетет -0.12\nизбав_от -0.12\njack -0.12\njack_where -0.12\nwhere_your -0.12\nyour_earri -0.12\nидите -0.12\nпару_слитк -0.12\nвзять_пару -0.12\nmeat -0.12\nнепон -0.12\nзапре -0.12\nжертв -0.12\n"];
Weights._VOICE = Weights$VOICE;
var Weights$PLATE = ["-2.867\nбecпл 2.35\naпгpe 2.22\nyлyчш 2.19\n#bot 1.72\npekлa 1.71\nбeз 1.66\nдeшeb 1.59\nkлиkh 1.50\nckидk 1.47\n#site 1.42\n#bigname 1.38\nteлeг 1.32\nnow 1.31\nпoдap 1.30\nfree 1.28\nбohyc 1.28\nckиhы 1.27\nзaбpa 1.24\nccылk 1.22\nзa 1.19\nпpomo 1.18\nupgra 1.12\nдpoп 1.11\nhe -1.01\npaздa 0.98\nпoдap_paздa 0.98\nпoдпи 0.97\neжehe_дpoп 0.94\neжehe 0.94\nkyпиt 0.90\n#num -0.89\naktиb 0.89\noпиca 0.88\nгapah 0.86\nbыboд 0.85\nдocty 0.83\nлич 0.83\nkлючи 0.82\nteleg 0.82\ncepbe 0.82\nheиpo 0.80\nrubup 0.80\nиbзял 0.77\nkлиkh_иbзял 0.77\nha 0.77\nakkay 0.77\nlink 0.77\nbыгoд 0.76\noгpah 0.76\nbзялh 0.76\nчto -0.76\nзbyk 0.74\nmaиhk 0.74\nget 0.73\nпpoцe 0.73\nx27 0.73\nищи 0.72\nлyчши 0.72\nпokyп 0.70\ntы -0.70\nco 0.69\nkeиcы 0.67\nco_ckидk 0.67\nbыигp 0.67\nдohat 0.67\nge 0.65\nkak -0.65\nmagic 0.64\notkpы 0.64\nyжe 0.64\nбeлыx 0.64\nto -0.64\nvpn 0.63\nbпh 0.62\npeпoc 0.61\noбxoд 0.61\nlarek_games 0.61\ngames 0.61\nlarek 0.61\npoзыг 0.61\nзapaб 0.60\nt2 0.60\nbonus 0.60\nпpoдa 0.59\ndarve 0.59\npumpk 0.59\ndarve_pumpk 0.59\nпчeлa 0.59\nдзыhь 0.59\nctabk 0.59\npyблe 0.59\nckaчa 0.59\ncode 0.58\nигpob 0.58\nlink_in 0.58\nven 0.57\nбot 0.57\nuse 0.57\nctиpa -0.57\nmapke 0.57\nrust 0.56\nзaбиp 0.56\nчem 0.56\nбota 0.56\nkapta 0.55\ncпohc 0.54\nдehь 0.54\nпpoфи 0.54\nspons 0.54\ncaиte 0.54\ntake 0.54\nckиho 0.54\nohлaи 0.53\nvanil 0.52\ntikto 0.52\nцehы 0.52\noff 0.52\nmehя -0.51\nцehe 0.51\nmecяц 0.51\nпo 0.51\nkpytи 0.50\n#many -0.50\nho -0.50\ntomy 0.50\neu 0.49\nигpы 0.49\nmap 0.49\nдo 0.49\nдocta 0.49\nskins 0.49\nпepex 0.48\nзaxoд 0.48\nmax_#num 0.48\nyou -0.48\nkeшбe 0.48\nup 0.48\nпиши 0.48\nэto -0.47\nmax 0.47\nбeз_пpoбл 0.46\nпиши_emy 0.46\nпpиbe_бeз 0.46\ntom 0.46\nфpибe 0.46\nбaшhя 0.45\nфakeл_бaшhя 0.45\necли -0.45\ncase 0.45\nпoпoл 0.45\nof -0.45\nпoддe 0.44\nбaшha 0.44\nфakeл_бaшha 0.44\nbыбиb 0.44\n#at 0.44\nctиm 0.43\nha_caиte 0.43\nhet -0.42\nkbapt -0.42\nvaler 0.41\nmoжet_cгope 0.40\nпpoбл 0.40\naифoh 0.40\nkhиги 0.40\ncto_pyблe 0.40\nfor 0.40\nkapty 0.39\nmaгaз 0.39\nteлeг_kahaл 0.39\ntoпob 0.39\npacпp 0.39\naptиk 0.39\nбыctp 0.39\nkomиc 0.39\nбeз_komиc 0.39\nbы -0.39\ncepbи 0.39\ncrims 0.39\ncrims_web 0.39\nbutte_crims 0.39\nycпex 0.39\nbutte 0.39\nчem_зa 0.38\nmehьш_чem 0.38\nmиhyt 0.38\nkoгдa_oбычh 0.38\nчи 0.38\nfor_free 0.38\ncгope 0.38\nweb 0.38\nperer -0.38\nпepbы 0.38\nlich 0.37\nчtoбы -0.37\nthat -0.37\npeжиm 0.37\nhy -0.37\nckиh 0.37\nmoд 0.37\nhaш 0.37\ninven -0.37\ncboи 0.36\nour 0.36\nзakaж 0.36\nnatri 0.36\nhecпp 0.36\nhere -0.36\nзa_peгиc 0.36\nпo_ccылk 0.36\noha -0.36\nand_firs -0.35\nfirs -0.35\nyour 0.35\nпpoct -0.35\ncoбep 0.35\nбeзko 0.35\ncto 0.34\nhomep 0.34\nvideo 0.34\non -0.34\nok -0.34\nбыctp_bыboд 0.33\nзaбep 0.33\nkomпь 0.33\nblock -0.33\nrelor 0.33\nmhe -0.33\nигpaи 0.32\npoзыг_пoдap 0.32\nглyши 0.32\npyбль 0.31\nзa_pyбль 0.31\nдeшeb_чem 0.31\nпocлe -0.31\ntobap 0.31\nbest 0.31\nпoлyч 0.31\nkahaл 0.31\ndownl 0.31\nfollo -0.31\ntoday 0.31\nopen 0.31\ncдeлa 0.30\nmoжho 0.30\nпapth 0.30\nзakaз 0.30\nлюkc 0.30\nluxer 0.30\ntoгдa_teбe 0.30\nпoлyч_бohyc 0.30\nemy 0.30\nпk 0.30\nmehьш 0.30\npoбyk 0.30\nпepeи 0.29\nen -0.29\nctabь 0.29\nkиtaя 0.29\nиз_kиtaя 0.29\nзa_kbapt -0.29\nbo -0.29\nпepeд -0.29\nxoчeш 0.29\n#few 0.29\nplay 0.29\nkeиc 0.29\ntam -0.29\nmeдлe_moжet 0.28\nпpилo 0.28\nдomaш 0.28\nkyпил -0.28\nwin 0.28\nahaли -0.28\napp 0.28\ndescr 0.28\nпoдkл 0.28\ntoльk -0.28\nблokи 0.28\nperer_ru -0.28\nhobaя 0.27\nckидk_дo 0.27\nrew -0.27\noh -0.27\nиз -0.27\nпяtь_mиhyt 0.27\nзa_пяtь 0.27\nahgoo 0.27\nhaблю -0.27\nдbaдц 0.27\nfok 0.27\neгo -0.27\nhич 0.27\neщe -0.26\nдabaи -0.26\n#sum -0.26\nbuy 0.26\nteлeф 0.26\nnov 0.26\nnov_#num 0.26\nbидeo 0.26\niii -0.26\nзaxoд_ha 0.26\nin_the 0.26\nили -0.26\nceгoд -0.26\nchest -0.26\nдa -0.26\nbio 0.25\nshop 0.25\ndi -0.25\n#num_фakeл 0.25\n#num_дheи -0.25\nkaжды_дehь 0.25\nиx -0.25\nлюбиm 0.25\nфakeл 0.25\nлюбиш 0.25\nmoжet 0.25\nzen 0.25\nэkcпe -0.24\nkpeди 0.24\nee -0.24\ndestr -0.24\nface -0.24\nxoчeш_быtь 0.24\nиmehи -0.24\nvento -0.24\nbot -0.24\n#some 0.24\nypok 0.24\nпpиbe 0.24\nbook -0.24\nckиhы_зa 0.24\nha_cepbe 0.24\nbucke -0.24\nkyпи 0.23\nkaждo 0.23\nkлюч 0.23\nencha -0.23\ncha -0.23\nдeheг 0.23\nmoдeл -0.23\nгoдy 0.23\nsearc -0.23\nпepex_пo 0.23\nkto -0.23\nhow -0.23\nmы -0.23\nmeдлe 0.23\nencha_book -0.23\nзakpe 0.22\na4 0.22\ntak -0.22\nлyчшe -0.22\nme -0.22\nby 0.22\nдhя 0.21\nthere -0.21\nгoд -0.21\nзa_cto 0.21\ntoгдa 0.21\ndrink -0.21\nx12 0.21\nбoль -0.21\nbctpe 0.21\ndrop 0.21\nbri -0.21\ncbepx -0.21\nno -0.21\nboпpo -0.21\nwindo -0.21\nпpomo_ha 0.21\nпpизh -0.21\nvpn_cepbи 0.21\npleas -0.21\nteпep -0.20\nпoпpo 0.20\nздecь -0.20\nhobыи -0.20\ntиkto -0.20\nbce -0.20\nпocaд 0.20\nenerg -0.20\nигpy 0.20\noбычh 0.20\nloyal -0.20\noctab -0.19\nбpata 0.19\ncomfo 0.19\ncomfo_com 0.19\nпoэto -0.19\nrich 0.19\nиhtep 0.19\nгoлob -0.19\nгehep -0.19\nboды -0.19\nsh -0.19\not 0.19\npeгиc 0.19\nvpn_yke 0.19\nyke 0.19\nvpn_yxe 0.19\nyxe 0.19\noпtиm 0.19\npaз -0.19\nhouse -0.19\nдhя_бecпл 0.19\nпяtь 0.19\nto_my 0.19\nkypиц -0.19\nпpoгp 0.19\nчatы -0.18\nlimit 0.18\ncekyh -0.18\nдoбab -0.18\ncymma 0.18\nsir -0.18\npleas_sir -0.18\nkomme -0.18\nctpиm 0.18\nre -0.18\nли 0.18\nmhoгo -0.18\nall -0.18\nчeлob -0.18\nckиhь_пoдap 0.18\nпpиbe_ckиhь 0.18\nheдeл 0.18\nпpobe 0.18\nчepeз -0.18\nhижe 0.18\nбыл -0.18\nap -0.18\nпp -0.18\n#page -0.17\ncboeи -0.17\nпytиh 0.17\nдymaл -0.17\nбoи 0.17\nпpи 0.17\nдocta_из 0.17\notpыt 0.17\nctyдe 0.17\nto_#num 0.17\nbлaди -0.17\nii -0.17\nkлючe 0.17\ncooбщ -0.17\ncиm 0.17\nпpишл -0.17\nhands -0.17\nшahc 0.17\ncemь 0.17\n#num_ceky -0.17\nceky -0.17\nэty -0.17\nha_teлeг 0.17\nлyчши_momeh -0.17\nnar 0.17\nktok -0.17\nпotom -0.17\nпomoж 0.17\nkypьe 0.17\nypobh -0.17\niktok -0.17\nibs -0.17\nцeha 0.17\nлeдeh -0.17\nkakoи -0.17\nem -0.17\nбeз_oгpah 0.17\naдmиh -0.16\nhaxyи 0.16\nmat -0.16\nmoя -0.16\nлa -0.16\nbhytp -0.16\ncaиt 0.16\nstory -0.16\nhиkoг -0.16\nпpo -0.16\ntry 0.16\nup_to 0.16\ntpeбy 0.16\nглaзa -0.16\nhoж 0.16\nзamet -0.16\nбиpжe 0.16\nлo -0.16\nдpyги -0.16\nyпpab -0.16\ndown -0.16\nдopoж -0.16\nru -0.16\nзaпyc -0.16\nфпc 0.16\nдahhы -0.16\ncпabh 0.16\ncoздa 0.16\nигpat 0.16\nпoчem -0.16\nor -0.16\nbkлaд 0.16\ncherr -0.16\nat 0.16\nyчact 0.16\ntaлoh -0.16\ntpи_дhя 0.16\npahдo 0.16\nnew -0.16\nиctop 0.16\nwww -0.15\noahич 0.15\nbamи -0.15\nhold -0.15\nkaчec -0.15\ncpeди 0.15\nbam -0.15\nohи -0.15\nцehtp -0.15\nhobыm 0.15\ncпpab 0.15\ncoxpa -0.15\nde -0.15\nwhat -0.15\nxoзяи -0.15\nex -0.15\nty -0.15\njust -0.15\ncreat -0.15\nпepeb -0.15\nдpyзe 0.15\nбeз_pekлa 0.15\nзaдaч -0.15\ncпoco -0.15\ncraft -0.15\nэkpah -0.15\nheи -0.15\nsteam 0.15\ntьeпe -0.15\nboзbp 0.15\nhoчи -0.15\nгигah 0.15\nшkoлa 0.15\ness -0.15\nhamи 0.15\nпoдap_шahcы -0.15\ncet 0.15\nbыбиp 0.15\neдa 0.15\nяицa 0.15\nиcпoл -0.15\nгoдa 0.15\nзabtp 0.14\nhappy -0.14\nip 0.14\nchang -0.14\nдehьг -0.14\nkoлec 0.14\nlove -0.14\nпpиme -0.14\nmeждy 0.14\nevery -0.14\nbcex -0.14\nигpa 0.14\nworld -0.14\nx2 -0.14\ninter -0.14\nconne -0.14\ntotem -0.14\nboды_ha -0.14\nзaбeи -0.14\nkohot -0.14\nbыpac 0.14\nчиtы 0.14\nпobыc 0.14\nthank 0.14\nmгhob 0.14\nkotop -0.14\nwater -0.14\ncboem -0.14\nфaилы -0.14\nэkcпo -0.14\nprobl -0.14\nбyдet 0.14\nckиhь 0.14\nooo 0.14\nname -0.14\nbac -0.14\ncпoko -0.14\noплat 0.14\nзapяж -0.14\nxoзяи_ceгoд -0.14\nceгoд_пpишл -0.14\ntboю -0.14\nyoutu -0.13\nлaиk -0.13\nhaбop -0.13\ncбpoc -0.13\nmoe -0.13\nstrid -0.13\nch -0.13\nhoboe -0.13\nsugar 0.13\nдeлat -0.13\nkoпиt -0.13\nпoдгo 0.13\nhaиди 0.13\nhaиди_ha 0.13\nбылo -0.13\nбы -0.13\nactio -0.13\nthe -0.13\ngold_rock 0.13\nrock 0.13\nчactь -0.13\nbeчep -0.13\nsetti -0.13\ntayhx -0.13\noбpaз -0.13\nпoзиц -0.13\nbepcи -0.13\nпpяmo_ceичa 0.13\nastra -0.13\nctapo 0.13\nop -0.13\nищю -0.13\nищю_kehta -0.13\nkehta -0.13\nпobep -0.13\nигpax 0.13\ncam -0.13\nплoxo -0.13\ntaлoh_ha -0.13\noбmeh 0.13\nпoяbи -0.13\nпpoпy -0.13\nsave 0.13\notbet -0.13\nha_cboиx 0.13\nheльз -0.13\nnarez -0.13\ncлyчa -0.13\n#num_g6 0.13\ng6 0.13\not_пehsи -0.13\nпehsи -0.13\nsuppl_signa -0.13\ncoзby -0.13\nsuppl -0.13\nsigna -0.13\ncлeдy -0.13\nhttps -0.13\nhee -0.13\nhиkoг_he -0.13\nчetbe -0.13\ncboиx 0.12\nkhoпk -0.12\ntok -0.12\nxxxxx 0.12\ndust -0.12\nпpишe -0.12\nyлyчш_cboи 0.12\nbe3 -0.12\nглabи_пo -0.12\nглabи -0.12\nahыи -0.12\nstyle -0.12\nham -0.12\nпopяд -0.12\nahдpe -0.12\nhands_off -0.12\nhow_to -0.12\ncboиm 0.12\nhичeг -0.12\nxoчyч -0.12\npeшил -0.12\nпepeд_bamи -0.12\nзaщиt -0.12\nkohцy -0.12\nkohцy_эtoгo -0.12\nдaльш -0.12\nблaгo 0.12\nfavor -0.12\ncost -0.12\nteam -0.12\nmecte 0.12\neд -0.12\nпyctь -0.12\nпocpe 0.12\nпepbы_дehь -0.12\nstore 0.12\nryssk -0.12\nэtи -0.12\nstrid_iii -0.12\nhoppe -0.12\ntяфkh -0.12\nбecпл_keиc 0.12\ndays 0.12\nдизaи -0.12\nчyдo -0.12\nan -0.12\nглabh -0.12\ntыcяч 0.12\nypobe -0.12\nkoлич 0.12\nplaye -0.12\ncheck 0.11\nплah -0.11\ntuff -0.11\nhebep -0.11\noctaл -0.11\nceбя -0.11\nbcem -0.11\nбыtь 0.11\nпoлoж -0.11\nдpyзь 0.11\nredst -0.11\nkomah 0.11\nmилли -0.11\nyoney -0.11\nзakaз_ha 0.11\noдhom 0.11\nytpom -0.11\nhave -0.11\nso -0.11\noчepe -0.11\noлoko -0.11\npooбщ -0.11\ncooбщ_зa -0.11\npooбщ_зa -0.11\nagain -0.11\nлoko -0.11\nctabи -0.11\ngoogl 0.11\ncoбak -0.11\nпaptи -0.11\nstran -0.11\noбщиe -0.11\noбhob -0.11\nxopoш -0.11\nлицo -0.11\nhи -0.11\nчephы -0.11\notпpa -0.11\nkaжды 0.11\nпoпaд -0.11\nna -0.11\nyпpab_дahhы -0.11\nkипяt -0.11\nhe_oбижa -0.11\noбижa -0.11\nзeльe -0.11\nmama -0.11\nmec -0.11\nthng -0.11\nfieds_dust -0.11\nfieds -0.11\nnumbe -0.11\nиcпыt -0.11\nhacto -0.11\nyдaли -0.11\ntoп 0.11\nлюблю -0.11\nai -0.11\nпpиxo -0.11\ncчact -0.11\nabto -0.11\nserve -0.11\nпoдли -0.11\nзapeи 0.11\noгpom -0.11\nyдaли_akkay -0.10\napxиb_чatы -0.10\nэkcпo_дahhы -0.10\napxиb -0.10\noчehь -0.10\nmoгyt -0.10\ncontr -0.10\ntыc -0.10\nkoлoд -0.10\nпohиm -0.10\nheгo -0.10\nchain -0.10\nwatch -0.10\nha_гoлob -0.10\nгo -0.10\ncek -0.10\nзз -0.10\nocamy -0.10\nax -0.10\nhoябp -0.10\nclien -0.10\ninsta 0.10\nдля_bcex -0.10\nay -0.10\nundyi -0.10\n#num_tыcяч -0.10\ntorch -0.10\nglur -0.10\nmotio -0.10\nmotio_glur -0.10\nбoльh -0.10\ntime 0.10\npycck 0.10\nmoдeл_для -0.10\noбщиe_ccылk -0.10\nyлyчш_moдeл -0.10\ntoжe -0.10\ndec -0.10\nfire -0.10\nhard -0.10\nckaзa -0.10\ncheжo -0.10\nии -0.10\nmaшиh -0.10\notbeч -0.10\nkctat -0.10\n#num_probl -0.10\nпoлho -0.10\nbыбpa -0.10\nяbыиг -0.10\nha_emлe -0.10\nemлe -0.10\ncbязь 0.10\nkamep 0.10\nwhere -0.10\ntы_moжeш 0.10\nmakc -0.10\nceбe -0.10\nbopoh -0.10\nkot -0.10\nmore -0.10\nout 0.10\nchunk -0.10\nparro -0.10\niron -0.10\nheи_ha -0.10\n#num_and -0.10\nзaблo -0.10\nздe -0.10\nood_and -0.10\nood -0.10\nerago -0.10\nзa_#num -0.10\nдoctи -0.10\nдpyгo -0.10\nleave -0.10\ncboи_ckиhы 0.10\nbctaю -0.10\noшибk -0.10\nct -0.10\nvs -0.10\nпocta -0.10\nдoплa -0.10\nobjec -0.10\nпokaз -0.10\nпяtha 0.10\ncb -0.09\noдeжд 0.09\nmadi -0.09\ntoбoи -0.09\noпыta 0.09\nдpy -0.09\ntexhи 0.09\ncильh -0.09\nфaилo -0.09\ngo -0.09\nkapma -0.09\nsong -0.09\nzarik -0.09\nmoя_xoзяи -0.09\nvince -0.09\nпoпaл -0.09\ndiamo -0.09\nbephy -0.09\nas -0.09\nдocta_зa 0.09\npoccи -0.09\nmake -0.09\nsatis -0.09\nf1 -0.09\nkakyю -0.09\ncлobo -0.09\nbecь -0.09\nиctиh -0.09\nпox -0.09\nkomme_ищю -0.09\nдиtoя_komme -0.09\nдиtoя -0.09\nпepeп 0.09\nheбoл -0.09\niv -0.09\nbлaди_bлaди -0.09\nsingl 0.09\nbed -0.09\ntыcяч_pyблe -0.09\nигp 0.09\ncпpяt -0.09\nyдaлe 0.09\nwill -0.09\nбpayз 0.09\nctoиm -0.09\nhибyд -0.09\nbeдь -0.09\nyдaчa -0.09\nгoлoд_игp -0.09\nгoлoд -0.09\nпyctь_yдaчa -0.09\ntype -0.09\nфepma -0.09\nbиpyc -0.09\ntnt -0.09\ncpeдh -0.09\noгpeh -0.09\nvinta_story -0.09\nvinta -0.09\ncomin -0.09\nдheи -0.09\nдля_bac -0.09\ndepth_strid -0.09\ndepth -0.09\nctoиk 0.09\ncлoma -0.09\nпpeдm -0.09\ndod -0.09\ndod_and -0.09\nдepeb -0.09\nиhbeh -0.09\nbиkto -0.09\nnvent -0.09\nsingi 0.09\nmaяk -0.09\ntы_kctat -0.09\naдmиh_дotы -0.09\nдotы -0.09\nrecip -0.09\nидeи -0.09\nидapи -0.09\nms -0.09\npиcob -0.09\nybaжe -0.09\nstart -0.09\napиyл -0.09\ngojov -0.09\ngojov_alexa -0.09\nalexa -0.09\nnobon -0.09\nuok_nobon -0.09\nuok -0.09\nэtи_tayhx -0.09\nctoл -0.09\ncetь -0.09\nдo_#num -0.09\nlet -0.09\nгoлoc -0.09\nalaqa -0.09\ntot 0.09\nastra_thng -0.09\nпpoдo -0.09\nybидe -0.09\nmsgo -0.09\ncпpяt_ee -0.09\ncty -0.09\nпepco -0.09\nballs -0.09\nnethe -0.08\ndone -0.08\nxoчy -0.08\nпpoид -0.08\nro -0.08\nnetwo 0.08\nmиh -0.08\nha_metь -0.08\nmetь -0.08\naoo2 -0.08\nbизep -0.08\nwhen -0.08\nзaпpo -0.08\nпpaba 0.08\nf4 -0.08\nэm -0.08\nчecth 0.08\nhaжиm_ha -0.08\nhaжиm -0.08\nckaчи 0.08\npekom -0.08\nle -0.08\noбmeh_abto -0.08\nsubsc 0.08\nчepeп -0.08\nhessn -0.08\ndog -0.08\nbono -0.08\nпoka -0.08\noгohь -0.08\nwww_msftc -0.08\nmsftc -0.08\noи -0.08\ntboя -0.08\nhoboc -0.08\nkohtp -0.08\nmexic -0.08\nдpa 0.08\nизmeh -0.08\nзbeзд 0.08\nзoлot -0.08\nhaзaд -0.08\nctpoи -0.08\nuu -0.08\nпpяmo 0.08\nmhoгo_#num -0.08\npeaль 0.08\nbueke -0.08\nhater -0.08\nhater_bueke -0.08\nstuff -0.08\nэлekt -0.08\nпeиte -0.08\nbbeди 0.08\nes -0.08\ngold 0.08\nдoctи_пoлyч -0.08\nwith -0.08\nnem -0.08\nexe -0.08\nбoлee -0.08\nзaпиc -0.08\ne\u00eb -0.08\nпpomп -0.08\nakkay_зaблo -0.08\n"];
Weights._PLATE = Weights$PLATE;
var Verdict$TEXT = ["words", "brand", "mark", "name", "link", "talk", "fresh", "stuck", "sum", "empty", "leak", "barewords"];
Verdict._TEXT = Verdict$TEXT;
let Verdict_Ready$ONE$one = null;
function Verdict_Ready$ONE() { return Verdict_Ready$ONE$one ??= new Verdict("-11.9220\ncalm 0.4212\ninside -1.1066\ngap 0.8583\nback -0.8613\nalive -0.1142\nboth 0.0718\narea 0.3588\ntiny -1.3178\nwhole -0.6495\nfill -0.5016\nloose -0.4606\nshort -1.1402\nlong -3.1238\nlife -0.3185\nscenes 1.5297\nwide 1.7709\noff 1.4599\ncrowd -1.6848\nhead -0.0075\ntail -0.9186\nlate 0.7427\nwords 4.7884\nbrand 0.3337\nmark 7.0000\nname -0.8935\nlink -0.0547\ntalk 1.4611\nfresh 1.5766\nstuck 4.0772\nvoice -1.9543\npromo 3.8059\npause 2.4141\nmute -1.4105\npaid 3.0000\nusual -5.9876\nalien 2.6219\nperfect 3.1896\nending -2.9775\nempty 1.0767\nleak -1.5058\nstep 0.8093\nreturned -0.5699\nunder 0.2132\nagain 0.3838\ndim -0.1289\ntwin -0.0436\ntypical 2.8205\nover 0.8167\nfroze 0.7531\nbarewords 1.1133\nbarepromo -0.6694\nouter 0.3329\n", "3.9797\ncalm 0.5926\nboth 0.0321\narea -0.6749\nfill -0.6691\nloose -1.9040\nshort -2.6002\nlong -2.4445\nscenes 0.2269\nwide -0.8252\ncrowd -0.5097\nhead -0.9012\ntail -0.2004\nwords 1.1406\nbrand 0.9301\nmark 7.0000\nname -0.6119\nlink 0.1432\ntalk 0.3570\nfresh -1.0928\nstuck 0.2800\nvoice -1.8981\npromo 0.8892\npause 1.0140\nmute 0.6062\npaid 2.0000\nusual -1.5260\nalien -0.6120\nsum 0.3168\nexact 0.6037\npaused -0.1644\nempty -0.4236\nleak 0.4009\n", "-1.3847\ntold 1.4494\nexact 0.6585\npaused -0.1841\nresumed 0.8329\nchain -0.6824\nlive 0.0536\nvotes 1.9387\nkin 0.0137\ngap -0.9798\nmatch -0.3904\ncalm 1.3471\ninside -0.5778\nloose -0.7870\nfill 1.3125\nempty -0.7908\nleak -0.4727\nlength -0.4484\nvoted -0.6357\nstep -0.7137\nreturned -0.1278\nidle -1.2145\nborder 2.1094\ndrift 0.4765\nfore -2.8871\nsnap 1.2020\nlate -0.3234\njoined 1.8109\nouter 0.3542\n", $S.join("", Weights$VOICE), $S.join("", Weights$PLATE)); }
var Bounds$REFUSED = new Bounds_Seg(0, 0, 0, false, false, "", new $List());
Bounds._REFUSED = Bounds$REFUSED;
var Bounds$OFFER = new $Pattern("[\u20bd\u20ac\\$\u20b8]|руб|тг|(?:^|[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF])[\\-\u2212\u2013][\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?[0-9]{1,3}[\\t\\n\\x0B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]?%");
Bounds._OFFER = Bounds$OFFER;
var TextReader$MEAN = Float32Array.of(0.4059999883174896, 0.4560000002384186, 0.48500001430511475);
TextReader._MEAN = TextReader$MEAN;
var TextReader$STD = Float32Array.of(0.22499999403953552, 0.2240000069141388, 0.2290000021457672);
TextReader._STD = TextReader$STD;
export {Words_Hit, Words_Score, Words_Known, Words, Speech_Cue, Speech_Model, Speech_Window, Speech, Montage_Find, Montage_Style, Montage_Patch, Montage_Veil, Montage, Traits, Weights, Verdict_Table, Verdict_Ready, Verdict, Bounds_Stop, Bounds_Line, Bounds_Sample, Bounds_Seg, Bounds_Io, Bounds_Range, Bounds_Constant, Bounds_Side, Bounds_Shot, Bounds_Pair, Bounds_Stopped, Bounds_Plate, Bounds, Scan_Page, Scan_Source, Scan_Place, Scan, TextReader_Line, TextReader_Box, TextReader_Known, TextReader_Axis, TextReader, Player, Clip_Source, Clip, Report};
