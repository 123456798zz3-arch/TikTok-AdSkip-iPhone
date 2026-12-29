// Маленький ассемблер WebAssembly. Ядра пишутся обычным JavaScript, поэтому развернуть цикл или повторить
// строку для четырёх пикселей можно простым for. Готовый модуль ничего не ввозит и отдаёт свою память и функции.

const I32 = 0x7f, F32 = 0x7d, V128 = 0x7b, NONE = 0x40;

const uint = n => {
  const out = [];
  do { const b = n & 127; n >>>= 7; out.push(n ? b | 128 : b); } while (n);
  return out;
};
const sint = n => {
  for (const out = []; ;) {
    const b = n & 127;
    n >>= 7;
    if (n === (b & 64 ? -1 : 0)) return [...out, b];
    out.push(b | 128);
  }
};
const real = x => [...new Uint8Array(new Float32Array([x]).buffer)];
const simd = op => [0xfd, ...uint(op)];

// [код для i32, код для f32, код для четвёрки f32]
const TWO = {
  add: [[0x6a], [0x92], simd(228)], sub: [[0x6b], [0x93], simd(229)], mul: [[0x6c], [0x94], simd(230)], div: [, [0x95], simd(231)],
  // Именно «псевдо»: на Intel это одна команда вместо семи.
  min: [, , simd(234)], max: [, , simd(235)],
  and: [[0x71]], shr: [[0x76]],
  lt: [[0x48], [0x5d]], gt: [[0x4a], [0x5e]], le: [[0x4c]], ge: [[0x4e]],
};
const at = {[I32]: 0, [F32]: 1, [V128]: 2};

/** Число превращается в постоянную того типа, который нужен соседу. */
const lift = (x, type) => x instanceof Code ? x
  : type === I32 ? new Code(I32, [0x41, ...sint(x | 0)])
    : type === F32 ? new Code(F32, [0x43, ...real(x)])
      : new Code(V128, [...simd(12), ...real(x), ...real(x), ...real(x), ...real(x)]);

/** Выражение: тип и готовые байты, которые оставляют его значение на стеке. */
class Code {
  constructor(type, bytes) { this.type = type; this.bytes = bytes; }
  one(type, op) { return new Code(type, [...this.bytes, ...op]); }
  load(type, op, offset) { return this.one(type, [...op, 0, ...uint(offset)]); }
  /** Четыре числа по этому адресу. */
  vec(offset = 0) { return this.load(V128, simd(0), offset); }
  /** Одно число, повторённое четыре раза. */
  fill(offset = 0) { return this.load(V128, simd(9), offset); }
  real(offset = 0) { return this.load(F32, [0x2a], offset); }
  splat() { return this.one(V128, simd(19)); }
  lane(i) { return this.one(F32, [...simd(31), i]); }
  /** Одно из четырёх чисел на всех местах. Safari на ARM сливает такую перестановку с умножением в одну команду. */
  dup(i) {
    const k = [0, 1, 2, 3].map(b => i * 4 + b);
    return new Code(V128, [...this.bytes, ...this.bytes, ...simd(13), ...k, ...k, ...k, ...k]);
  }
  root() { return this.type === F32 ? this.one(F32, [0x91]) : this.one(V128, simd(227)); }
  /** Те же биты, понятые как целые: прибавить порядок к дробному числу. */
  shlLanes(n) { return new Code(V128, [...this.bytes, ...lift(n, I32).bytes, ...simd(171)]); }
}
for (const name in TWO) {
  Code.prototype[name] = function (other) {
    const op = TWO[name][at[this.type]];
    if (!op) throw new Error(`нет действия ${name} для этого типа`);
    const b = lift(other, this.type);
    if (b.type !== this.type) throw new Error(`разные типы у ${name}`);
    return new Code('lt gt le ge'.includes(name) ? I32 : this.type, [...this.bytes, ...b.bytes, ...op]);
  };
}

class Var extends Code {
  constructor(f, type, index) { super(type, [0x20, ...uint(index)]); this.f = f; this.index = index; }
  set(x) {
    const b = lift(x, this.type);
    if (b.type !== this.type) throw new Error('в переменную кладут другой тип');
    this.f.code.push(...b.bytes, 0x21, ...uint(this.index));
    return this;
  }
  /** Прибавить к самой переменной. */
  up(x) { return this.set(this.add(x)); }
}

class Func {
  constructor(params) {
    this.code = [];
    this.locals = [];
    this.params = params.map((type, i) => new Var(this, type, i));
  }
  make(type, x) {
    this.locals.push(type);
    const v = new Var(this, type, this.params.length + this.locals.length - 1);
    if (x !== undefined) v.set(x);
    return v;
  }
  int(x) { return this.make(I32, x); }
  num(x) { return this.make(F32, x); }
  vec(x) { return this.make(V128, x); }
  many(n, kind) { return Array.from({length: n}, () => this[kind]()); }
  put(p, offset, x) {
    this.code.push(...p.bytes, ...x.bytes, ...(x.type === V128 ? simd(11) : x.type === F32 ? [0x38] : [0x36]), 0, ...uint(offset));
  }
  /** Повторяет, пока body возвращает не ноль. Первый проход есть всегда. */
  loop(body) {
    this.code.push(0x03, NONE);
    const again = body();
    this.code.push(...again.bytes, 0x0d, 0, 0x0b);
  }
  when(test, yes, no) {
    this.code.push(...test.bytes, 0x04, NONE);
    yes();
    if (no) { this.code.push(0x05); no(); }
    this.code.push(0x0b);
  }
  /** Счётный цикл: n раз, при нуле ни разу. Переменная n уходит в ноль. */
  times(n, body) { this.when(n, () => this.loop(() => { body(); return n.set(n.sub(1)); })); }
  body() {
    const groups = [];
    for (const type of this.locals) {
      const last = groups.at(-1);
      if (last && last[1] === type) last[0]++;
      else groups.push([1, type]);
    }
    const b = [...uint(groups.length), ...groups.flatMap(([n, type]) => [...uint(n), type]), ...this.code, 0x0b];
    return [...uint(b.length), ...b];
  }
}

export class Module {
  constructor(first, most) { this.first = first; this.most = most; this.funcs = []; }

  /** args: имена через пробел, дробные начинаются с точки: 'p n .scale'. Тело получает их переменными. */
  func(name, args, write) {
    const types = args.split(' ').map(a => a[0] === '.' ? F32 : I32), f = new Func(types);
    write(f, ...f.params);
    this.funcs.push({name, types, f});
  }

  bytes() {
    const kinds = [...new Set(this.funcs.map(x => x.types.join()))];
    const part = (id, items) => { const b = [...uint(items.length), ...items.flat()]; return [id, ...uint(b.length), ...b]; };
    const word = s => [...uint(s.length), ...[...s].map(c => c.charCodeAt(0))];
    return new Uint8Array([
      0, 97, 115, 109, 1, 0, 0, 0,
      ...part(1, kinds.map(k => { const t = k.split(',').map(Number); return [0x60, ...uint(t.length), ...t, 0]; })),
      ...part(3, this.funcs.map(x => uint(kinds.indexOf(x.types.join())))),
      ...part(5, [[1, ...uint(this.first), ...uint(this.most)]]),
      ...part(7, [[...word('memory'), 2, 0], ...this.funcs.map((x, i) => [...word(x.name), 0, ...uint(i)])]),
      ...part(10, this.funcs.map(x => x.f.body())),
    ]);
  }
}
