// Записи роликов для прогонов на ПК: чтение файлов .case и лента кадров и надписей из них. То же, что Off.java и Run.Tape.
import {readFileSync, existsSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {Bounds_Line, Bounds_Stop, Montage, Scan_Page} from '../../out/engine.js';
import {$List} from '../../out/jre.js';

/** Тот же генератор, что java.util.Random: иначе прерывания пришлись бы на другие чтения. */
class Random {
  constructor(seed) { this.s = (BigInt(seed) ^ 0x5DEECE66Dn) & (1n << 48n) - 1n; }
  next(bits) { this.s = this.s * 0x5DEECE66Dn + 0xBn & (1n << 48n) - 1n; return this.s >> BigInt(48 - bits); }
  nextDouble() { return Number((this.next(26) << 27n) + this.next(27)) * 2 ** -53; }
}
const hash = s => { let h = 0; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };

export class Reader {
  constructor(bytes) { this.v = new DataView(bytes.buffer, bytes.byteOffset, bytes.length); this.p = 0; }
  int() { this.p += 4; return this.v.getInt32(this.p - 4); }
  float() { this.p += 4; return this.v.getFloat32(this.p - 4); }
  double() { this.p += 8; return this.v.getFloat64(this.p - 8); }
  str() { let s = ''; for (let n = this.int(); n > 0; n--) { s += String.fromCharCode(this.v.getUint16(this.p)); this.p += 2; } return s; }
  get left() { return this.v.byteLength - this.p; }
}

export class Case {
  /** Первая запись файла. */
  static first(bytes) { return new Case(new Reader(bytes)); }
  constructor(r) {
    this.key = r.str(); this.base = r.str(); this.d = r.double(); this.h = r.int();
    const n = r.int();
    r.int();
    this.lists = [];
    for (let i = r.int(); i > 0; i--) {
      const list = new $List();
      for (let k = r.int(); k > 0; k--) list.add(new Bounds_Line(r.str(), r.float(), r.float(), r.float(), r.float()));
      this.lists.push(list);
    }
    this.ids = Int32Array.from({length: n}, () => r.int());
    for (let i = r.int(); i > 0; i--) r.double();
    for (let i = r.int(); i > 0; i--) r.int();
    for (let i = r.int(); i > 0; i--) r.double();
  }
  load() {
    const size = 40 * this.h * 3;
    if (!existsSync(this.base + '.th')) {
      const raw = readFileSync(this.base + '.t');
      this.t = new Float64Array(this.ids.length);
      for (let i = 0; i < this.t.length; i++) this.t[i] = raw.readDoubleLE(i * 8);
      this.pixels = readFileSync(this.base + '.npy');
      return;
    }
    const all = inflateSync(readFileSync(this.base + '.th')), n = Math.floor(all.length / (8 + size));
    this.t = new Float64Array(n);
    this.pixels = new Uint8Array(n * size);
    for (let i = 0; i < n; i++) {
      const at = i * (8 + size);
      this.t[i] = all.readDoubleBE(at);
      for (let k = 0; k < size; k++) this.pixels[i * size + k] = all[at + 8 + k] + (i === 0 ? 0 : this.pixels[(i - 1) * size + k]);
    }
  }
  index(at) {
    let a = 0, b = this.t.length - 1;
    while (a < b) {
      const m = a + b + 1 >> 1;
      if (this.t[m] <= at + 1e-4) a = m; else b = m - 1;
    }
    return a;
  }
  picture(i) { const size = 40 * this.h * 3; return this.pixels.subarray(i * size, (i + 1) * size); }
}

export class Tape {
  /** stop: какую долю чтений прерывает другой ролик, seed: в каких местах. */
  constructor(c, stop = 0, seed = 1) {
    this.c = c;
    this.stop = stop;
    this.chance = new Random(BigInt(seed) * 31n + BigInt(hash(c.key)));
    this.asked = 0; this.stopped = false; this.clock = 0; this.speed = 1e9; this.page = 0; this.each = () => {};
    this.film = new Array(Math.max(1, Math.trunc(c.d * 30)));
    let last = -1;
    for (let k = 0; k < this.film.length; k++) {
      const i = c.index((k + .5) / 30);
      this.film[k] = i === last ? this.film[k - 1] : Montage.pack(c.picture(i));
      last = i;
    }
  }
  duration() { return this.c.d; }
  reach(least) {
    this.each();
    this.clock = Math.max(this.clock, Math.min(least, this.film.length) / this.speed);
    return Math.trunc(Math.min(this.film.length, Math.max(least, this.clock * this.speed)));
  }
  at(mark) { return this.film[mark]; }
  soon() {}
  read(mark) {
    this.stopped = !this.stopped && this.chance.nextDouble() < this.stop;
    if (this.stopped) throw new Bounds_Stop(false);
    this.each();
    this.asked++;
    this.clock += this.page;
    return new Scan_Page(this.c.lists[this.c.ids[this.c.index((mark + .5) / 30)]]);
  }
}
