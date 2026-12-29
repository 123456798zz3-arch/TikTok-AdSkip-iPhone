// Ядра для чтения текста. Собирает out/kernels.wasm: node ios/ocr/kernels.mjs out/kernels.wasm
// Картинка лежит точками: все каналы первой точки, потом второй. Числа дробные по 4 байта, каналов на точку
// в памяти всегда кратно восьми. Каждая функция самостоятельна: в Safari бывали ошибки, когда функция
// без команд SIMD вызывала функцию с ними. Поэтому же нет select, not, any_true и dot: их Safari 16 считал неверно.
import {writeFileSync} from 'node:fs';
import {Module} from './wasm.mjs';

const MB = 16;                              // страниц в мегабайте
const DRAFT = 64;                           // черновик преобразования Винограда, память до 4096 занята ядрами
const m = new Module(32 * MB, 256 * MB);    // обычным кадрам хватает первых 32 МБ, и память не переезжает при росте

/** Копия или нули: сначала по 16 байт, потом по 4. */
function move(f, n, d, s, bytes) {
  const step = (size, x) => { f.put(d, 0, x); d.up(size); if (s) s.up(size); };
  n.set(bytes.shr(4));
  f.times(n, () => step(16, s ? s.vec() : zero(f)));
  n.set(bytes.shr(2).and(3));
  f.times(n, () => step(4, s ? s.real() : zero(f).lane(0)));
}
const zero = f => f.zero ??= f.vec(0);

// --- Матрицы ----------------------------------------------------------------
// c[строка] = сдвиг + a[строка] * веса. Веса нарезаны полосами по 8 выходов: 8 сдвигов, потом k раз по 8 весов.
// Четыре строки разом: 8 сумм, 2 веса и вход помещаются в 16 регистров Intel. На ARM вход читается по четыре числа
// и умножается по местам: так меньше обращений к памяти, а Safari иногда проверяет границы при каждом.
for (const arm of [false, true]) m.func(arm ? 'mulArm' : 'mul', 'rows k a as w c cs lanes', (f, rows, k, a, as, w, c, cs, lanes) => {
  const r = f.int(), n = f.int(), p = f.int(), from = f.int(), to = f.int();
  const A = f.many(4, 'int'), C = f.many(4, 'int'), S = f.many(8, 'vec'), b0 = f.vec(), b1 = f.vec(), x = f.many(arm ? 4 : 1, 'vec');
  const step = (s, take) => {
    b0.set(p.vec(s * 32));
    b1.set(p.vec(s * 32 + 16));
    for (let i = 0; i < 4; i++) {
      const v = take(i);
      S[i * 2].up(v.mul(b0));
      S[i * 2 + 1].up(v.mul(b1));
    }
  };
  const one = s => step(s, i => x[0].set(A[i].fill(s * 4)));
  f.loop(() => {
    r.set(rows); from.set(a); to.set(c);
    f.loop(() => {
      // Когда строк меньше четырёх, последняя считается несколько раз: это проще отдельного ядра.
      A[0].set(from); C[0].set(to);
      for (let i = 1; i < 4; i++) {
        A[i].set(A[i - 1]); C[i].set(C[i - 1]);
        f.when(r.gt(i), () => { A[i].up(as); C[i].up(cs); });
      }
      from.set(A[3].add(as)); to.set(C[3].add(cs));
      for (let i = 0; i < 8; i++) S[i].set(i < 2 ? w.vec(i * 16) : S[i & 1]);
      p.set(w.add(32));
      n.set(k.shr(2));
      f.times(n, () => {
        if (arm) for (let i = 0; i < 4; i++) x[i].set(A[i].vec());
        for (let s = 0; s < 4; s++) if (arm) step(s, i => x[i].dup(s)); else one(s);
        for (const v of A) v.up(16);
        p.up(128);
      });
      n.set(k.and(3));
      f.times(n, () => { one(0); for (const v of A) v.up(4); p.up(32); });
      for (let i = 0; i < 8; i++) f.put(C[i >> 1], (i & 1) * 16, S[i]);
      r.set(r.sub(4));
      return r.gt(0);
    });
    w.set(p);
    c.up(32);
    return lanes.set(lanes.sub(1));
  });
});

// --- Послойные свёртки --------------------------------------------------------
// Веса группами по 4 канала: 4 сдвига, потом ядро построчно. size: байт на группу, skip: до первой нужной строки ядра.
// Строки, которые выходят за край картинки, не считаются: src уже стоит на первой существующей, ny их число.
/** Четыре точки подряд, ядро шириной wide, шаг по ширине sx. n: сколько таких четвёрок. */
for (const [wide, sx] of [[3, 1], [5, 1], [3, 2], [5, 2]]) m.func(`dw${wide}${sx}`, 'src row px w dst ny skip n c size', (f, src, row, px, w, dst, ny, skip, n, c, size) => {
  const s = f.int(), d = f.int(), g = f.int(), p = f.int(), q = f.int(), t = f.int(), y = f.int(), k = f.int();
  const S = f.many(4, 'vec'), W = f.many(wide, 'vec'), v = f.vec();
  f.loop(() => {
    s.set(src); d.set(dst); g.set(w); k.set(c);
    f.loop(() => {
      for (const a of S) a.set(g.vec());
      p.set(s); q.set(g.add(skip)); y.set(ny);
      f.loop(() => {
        W.forEach((a, j) => a.set(q.vec(j * 16)));
        t.set(p);
        // Каждая точка входа читается один раз и идёт во все суммы, где она нужна.
        for (let i = 0; i < 3 * sx + wide; i++) {
          if (i) t.up(px);
          v.set(t.vec());
          for (let o = 0; o < 4; o++) if (i >= o * sx && i < o * sx + wide) S[o].up(v.mul(W[i - o * sx]));
        }
        p.up(row); q.up(wide * 16);
        return y.set(y.sub(1));
      });
      t.set(d);
      S.forEach((a, o) => { if (o) t.up(px); f.put(t, 0, a); });
      s.up(16); d.up(16); g.up(size);
      return k.set(k.sub(1));
    });
    src.up(px.mul(4 * sx)); dst.up(px.mul(4));
    return n.set(n.sub(1));
  });
});

/** Одна точка с любым ядром: края и остатки. nx столбцов из ядра, gap: байт весов до следующей строки. */
m.func('dw', 'src row px w dst ny nx skip gap c size', (f, src, row, px, w, dst, ny, nx, skip, gap, c, size) => {
  const p = f.int(), q = f.int(), t = f.int(), y = f.int(), x = f.int(), s = f.vec();
  f.loop(() => {
    s.set(w.vec()); p.set(src); q.set(w.add(skip)); y.set(ny);
    f.loop(() => {
      t.set(p); x.set(nx);
      f.loop(() => { s.up(t.vec().mul(q.vec())); t.up(px); q.up(16); return x.set(x.sub(1)); });
      p.up(row); q.up(gap);
      return y.set(y.sub(1));
    });
    f.put(dst, 0, s);
    src.up(16); dst.up(16); w.up(size);
    return c.set(c.sub(1));
  });
});

/** Куски kh на kw точек подряд в строку, за краем картинки нули. n кусков с шагом sx, начиная с точки x, y. */
m.func('patch', 'src row px h w y x kh kw sx dst n', (f, src, row, px, h, w, y, x, kh, kw, sx, dst, n) => {
  const i = f.int(), j = f.int(), yy = f.int(), xx = f.int(), s = f.int(), k = f.int();
  zero(f);
  f.loop(() => {
    i.set(kh); yy.set(y);
    f.loop(() => {
      f.when(yy.ge(0).and(yy.lt(h)), () => {
        s.set(src.add(yy.mul(row)).add(x.mul(px)));
        f.when(x.ge(0).and(x.add(kw).le(w)), () => move(f, k, dst, s, px.mul(kw)), () => {
          j.set(kw); xx.set(x);
          f.loop(() => {
            f.when(xx.ge(0).and(xx.lt(w)), () => move(f, k, dst, s, px), () => { move(f, k, dst, null, px); s.up(px); });
            xx.up(1);
            return j.set(j.sub(1));
          });
        });
      }, () => move(f, k, dst, null, px.mul(kw)));
      yy.up(1);
      return i.set(i.sub(1));
    });
    x.up(sx);
    return n.set(n.sub(1));
  });
});

// --- Свёртка 3 на 3 способом Винограда -----------------------------------------
// Плитка 4 на 4 точки выхода считается по 36 произведениям вместо 144. Точки 0, ±√½, ±√2 и бесконечность
// дают ошибку округления заметно меньше обычных 0, ±1, ±2.
const P = Math.SQRT1_2, Q = Math.SQRT2;
const six = (f, x, out) => {
  const [a, b] = f.pair ??= f.many(2, 'vec');
  out(0, x[4].sub(x[2].mul(2.5)).add(x[0]));
  for (const [i, near, far] of [[1, P, Q], [3, Q, P]]) {
    a.set(x[4].sub(x[2].mul(far * far)));
    b.set(x[3].sub(x[1].mul(far * far)).mul(near));
    out(i, a.add(b));
    out(i + 1, a.sub(b));
  }
  out(5, x[5].sub(x[3].mul(2.5)).add(x[1]));
};
/** Плитка 6 на 6 точек входа. Ответы лежат через step байт друг от друга. c: групп по 4 канала. */
m.func('winoIn', 'src row px dst step c', (f, src, row, px, dst, step, c) => {
  const x = f.many(6, 'vec'), p = f.int(), t = f.int(), wide = f.int(step.mul(6)), base = f.int(DRAFT);
  f.loop(() => {
    p.set(src);
    for (let y = 0; y < 6; y++) {
      t.set(p);
      x.forEach((v, i) => { if (i) t.up(px); v.set(t.vec()); });
      six(f, x, (i, v) => f.put(base, (y * 6 + i) * 16, v));
      if (y < 5) p.up(row);
    }
    p.set(dst);
    for (let i = 0; i < 6; i++) {
      x.forEach((v, y) => v.set(base.vec((y * 6 + i) * 16)));
      t.set(p);
      six(f, x, (y, v) => { f.put(t, 0, v); if (y < 5) t.up(wide); });
      if (i < 5) p.up(step);
    }
    src.up(16); dst.up(16);
    return c.set(c.sub(1));
  });
});
const four = (f, x, out) => {
  const [s, d, S, D] = f.pair ??= f.many(4, 'vec');
  s.set(x[1].add(x[2])); d.set(x[1].sub(x[2])); S.set(x[3].add(x[4])); D.set(x[3].sub(x[4]));
  out(0, x[0].add(s).add(S));
  out(1, d.mul(P).add(D.mul(Q)));
  out(2, s.mul(P * P).add(S.mul(Q * Q)));
  out(3, d.mul(P ** 3).add(D.mul(Q ** 3)).add(x[5]));
};
/** Из 36 произведений 4 на 4 точки выхода и сдвиг. */
m.func('winoOut', 'src step dst row px b c', (f, src, step, dst, row, px, b, c) => {
  const x = f.many(6, 'vec'), p = f.int(), t = f.int(), wide = f.int(step.mul(6)), base = f.int(DRAFT), add = f.vec();
  f.loop(() => {
    p.set(src);
    for (let i = 0; i < 6; i++) {
      t.set(p);
      x.forEach((v, y) => { if (y) t.up(wide); v.set(t.vec()); });
      four(f, x, (y, v) => f.put(base, (y * 6 + i) * 16, v));
      if (i < 5) p.up(step);
    }
    p.set(dst); add.set(b.vec());
    for (let y = 0; y < 4; y++) {
      x.forEach((v, i) => v.set(base.vec((y * 6 + i) * 16)));
      t.set(p);
      four(f, x, (i, v) => { f.put(t, 0, v.add(add)); if (i < 3) t.up(px); });
      if (y < 3) p.up(row);
    }
    src.up(16); dst.up(16); b.up(16);
    return c.set(c.sub(1));
  });
});

// --- Функции на месте. n: четвёрок чисел -----------------------------------------
const each = (f, p, n, body) => f.loop(() => { f.put(p, 0, body(p.vec())); p.up(16); return n.set(n.sub(1)); });

m.func('relu', 'p n', (f, p, n) => { const o = f.vec(0); each(f, p, n, x => x.max(o)); });

/** x * min(max(x / 6 + .5, 0), 1) * k + b. */
m.func('hswish', 'p n .k .b', (f, p, n, k, b) => {
  const x = f.vec(), [K, B] = [k, b].map(v => f.vec(v.splat())), [a, h, o, e] = [0.1666666716337204, .5, 0, 1].map(v => f.vec(v));
  each(f, p, n, v => x.set(v).mul(a).add(h).max(o).min(e).mul(x).mul(K).add(B));
});

/** e в степени x: целая часть уходит в порядок числа, остаток считает многочлен. Точность около единицы последнего знака. */
function exp(f, x) {
  const hex = (n, e) => n / 2 ** 24 * 2 ** e;
  const c = f.exp ??= {
    log: f.vec(hex(0x1715476, 0)), big: f.vec(12583039), hi: f.vec(-hex(0x162e400, -1)), lo: f.vec(-hex(0x17f7d1c, -20)),
    p: [[0x10f9f9c, -7], [0x1573a1a, -5], [0x1555a80, -3], [0x1fffdc6, -2], [0x1fffff6, -1]].map(v => f.vec(hex(...v))),
    n: f.vec(), s: f.vec(), t: f.vec(), least: f.vec(-80),       // ниже начинаются числа, на которых Intel в сто раз медленнее
  };
  c.t.set(x.max(c.least));
  c.n.set(c.t.mul(c.log).add(c.big));
  c.s.set(c.n.shlLanes(23));
  c.n.set(c.n.sub(c.big));
  c.t.set(c.t.add(c.n.mul(c.hi)).add(c.n.mul(c.lo)));
  const sum = c.p.slice(1).reduce((s, v) => s.mul(c.t).add(v), c.p[0]);
  return sum.mul(c.t.mul(c.s)).add(c.s);
}
for (const self of [false, true]) m.func(self ? 'swish' : 'sigmoid', 'p n', (f, p, n) => {
  const x = f.vec(), z = f.vec(), e = f.vec(1), top = f.vec(87), o = f.vec(0);
  each(f, p, n, v => { x.set(v); z.set(o.sub(x).min(top)); return (self ? x : e).div(exp(f, z).add(e)); });
});

/** Доли по строкам: exp(x) / сумма. n: четвёрок в строке. */
m.func('soft', 'p rows n', (f, p, rows, n) => {
  const q = f.int(), i = f.int(), a = f.vec(), z = f.vec(), top = f.vec(), s = f.num(), one = f.num(1);
  const across = op => { s.set(a.lane(0)); for (let k = 1; k < 4; k++) op(a.lane(k)); };
  f.loop(() => {
    q.set(p); i.set(n); a.set(p.vec());
    f.loop(() => { a.set(a.max(q.vec())); q.up(16); return i.set(i.sub(1)); });
    across(v => f.when(s.lt(v), () => s.set(v)));
    top.set(s.splat()); q.set(p); i.set(n); a.set(0);
    f.loop(() => { z.set(q.vec().sub(top)); z.set(exp(f, z)); a.up(z); f.put(q, 0, z); q.up(16); return i.set(i.sub(1)); });
    across(v => s.up(v));
    top.set(one.div(s).splat()); i.set(n);
    f.loop(() => { f.put(p, 0, p.vec().mul(top)); p.up(16); return i.set(i.sub(1)); });
    return rows.set(rows.sub(1));
  });
});

/** Выравнивание строки: вычесть среднее, поделить на разброс, домножить на g и прибавить b. part = 1 / чисел в строке. */
m.func('norm', 'src dst rows n .part .eps g b', (f, src, dst, rows, n, part, eps, g, b) => {
  const p = f.int(), q = f.int(), r = f.int(), i = f.int(), a = f.vec(), mean = f.vec(), v = f.vec();
  const sum = () => [1, 2, 3].reduce((s, k) => s.add(a.lane(k)), a.lane(0)).mul(part);
  f.loop(() => {
    p.set(src); i.set(n); a.set(0);
    f.loop(() => { a.up(p.vec()); p.up(16); return i.set(i.sub(1)); });
    mean.set(sum().splat()); p.set(src); i.set(n); a.set(0);
    f.loop(() => { v.set(p.vec().sub(mean)); a.up(v.mul(v)); p.up(16); return i.set(i.sub(1)); });
    a.set(sum().add(eps).root().splat()); q.set(g); r.set(b); i.set(n);
    f.loop(() => {
      f.put(dst, 0, src.vec().sub(mean).div(a).mul(q.vec()).add(r.vec()));
      src.up(16); dst.up(16); q.up(16); r.up(16);
      return i.set(i.sub(1));
    });
    return rows.set(rows.sub(1));
  });
});

// --- Каналы ----------------------------------------------------------------------
/** Прибавляет к dst сумму по точкам. n: четвёрок каналов, их кратно двум. */
m.func('pool', 'src count n dst', (f, src, count, n, dst) => {
  const p = f.int(), i = f.int(), px = f.int(n.mul(16)), S = f.many(4, 'vec');
  const pass = k => {
    const s = S.slice(0, k);
    for (const a of s) a.set(0);
    p.set(src); i.set(count);
    f.loop(() => { s.forEach((a, j) => a.up(p.vec(j * 16))); p.up(px); return i.set(i.sub(1)); });
    s.forEach((a, j) => f.put(dst, j * 16, a.add(dst.vec(j * 16))));
    src.up(k * 16); dst.up(k * 16); n.set(n.sub(k));
  };
  f.when(n.ge(4), () => f.loop(() => { pass(4); return n.ge(4); }));
  f.when(n, () => pass(2));
});

/** Умножает каждую точку на веса каналов. */
m.func('weigh', 'p count n k', (f, p, count, n, k) => {
  const q = f.int(), i = f.int();
  f.loop(() => {
    q.set(k); i.set(n);
    f.loop(() => { f.put(p, 0, p.vec().mul(q.vec())); p.up(16); q.up(16); return i.set(i.sub(1)); });
    return count.set(count.sub(1));
  });
});

m.func('sum', 'a b dst n', (f, a, b, dst, n) => f.loop(() => {
  f.put(dst, 0, a.vec().add(b.vec()));
  a.up(16); b.up(16); dst.up(16);
  return n.set(n.sub(1));
}));

/** Строка a плюс вдвое растянутая строка b. count: точек в b, n: четвёрок каналов. */
m.func('sum2', 'a b dst count n', (f, a, b, dst, count, n) => {
  const i = f.int(), a2 = f.int(), d2 = f.int(), px = f.int(n.mul(16)), v = f.vec();
  f.loop(() => {
    i.set(n); a2.set(a.add(px)); d2.set(dst.add(px));
    f.loop(() => {
      v.set(b.vec());
      f.put(dst, 0, a.vec().add(v));
      f.put(d2, 0, a2.vec().add(v));
      for (const p of [a, a2, b, dst, d2]) p.up(16);
      return i.set(i.sub(1));
    });
    a.up(px); dst.up(px);
    return count.set(count.sub(1));
  });
});

/** Каждая из count точек повторяется times раз, копии стоят через gap байт. */
m.func('spread', 'src dst n count times gap', (f, src, dst, n, count, times, gap) => {
  const i = f.int(), t = f.int(), p = f.int(), q = f.int();
  f.loop(() => {
    t.set(times);
    f.loop(() => {
      p.set(src); q.set(dst); i.set(n);
      f.loop(() => { f.put(q, 0, p.vec()); p.up(16); q.up(16); return i.set(i.sub(1)); });
      dst.up(gap);
      return t.set(t.sub(1));
    });
    src.set(p);
    return count.set(count.sub(1));
  });
});

/** Три плоскости подряд становятся точками по три числа. plane: байт в плоскости. */
m.func('mix', 'src plane dst n', (f, src, plane, dst, n) => {
  const p = f.int(src.add(plane)), q = f.int(p.add(plane));
  f.loop(() => {
    [src, p, q].forEach((s, i) => { f.put(dst, i * 4, s.real()); s.up(4); });
    dst.up(12);
    return n.set(n.sub(1));
  });
});

/** Последнее увеличение: первые четыре числа точки ложатся квадратом 2 на 2 в две строки. */
m.func('fan', 'src top low n', (f, src, top, low, n) => f.loop(() => {
  for (let i = 0; i < 4; i++) f.put(i < 2 ? top : low, (i & 1) * 4, src.real(i * 4));
  src.up(32); top.up(8); low.up(8);
  return n.set(n.sub(1));
}));

const bytes = m.bytes();
await WebAssembly.compile(bytes);           // ошибка сборки видна здесь, а не на телефоне
if (process.argv[2]) writeFileSync(process.argv[2], bytes);
console.log(`kernels.wasm: ${bytes.length} байт, функций ${m.funcs.length}`);
