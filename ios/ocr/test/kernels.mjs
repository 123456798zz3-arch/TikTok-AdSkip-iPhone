// Каждое ядро против того же счёта обычным JavaScript на случайных числах и краевых размерах.
import {readFileSync} from 'node:fs';
import {openKernels} from '../net.js';

const k = await openKernels(readFileSync(new URL('../out/kernels.wasm', import.meta.url))), {api} = k;
let seed = 1, checks = 0;
const rnd = (a = -2, b = 2) => { seed = seed * 48271 % 2147483647; return Math.fround(a + (b - a) * seed / 2147483647); };
const array = (n, a, b) => Float32Array.from({length: n}, () => rnd(a, b));
const near = (a, b, eps, what) => {
  checks++;
  if (a.length !== b.length) throw new Error(`${what}: длина ${a.length} вместо ${b.length}`);
  for (let i = 0; i < a.length; i++) if (!(Math.abs(a[i] - b[i]) <= eps * Math.max(1, Math.abs(b[i])))) throw new Error(`${what}: место ${i}, ${a[i]} вместо ${b[i]}`);
};
/** Кладёт массивы в память, вызывает ядро и возвращает n чисел ответа. Вокруг ответа метки: ядро не пишет лишнего. */
function call(inputs, n, run) {
  const at = inputs.map(a => { const p = k.take(a.length * 4 + 64); k.reals(p, a.length).set(a); return p; });
  const out = k.take(n * 4 + 128);
  k.reals(out, n + 32).fill(777);
  run(...at, out + 64);
  const all = k.reals(out, n + 32).slice();
  for (const p of [...at, out]) k.drop(p);
  if (all.subarray(0, 16).some(x => x !== 777) || all.subarray(16 + n).some(x => x !== 777)) throw new Error('ядро вышло за край ответа');
  return all.slice(16, 16 + n);
}
const strips = (W, b, outs, ins) => {
  const lanes = Math.ceil(outs / 8), M = new Float32Array(lanes * (ins + 1) * 8);
  for (let o = 0; o < outs; o++) for (let i = -1; i < ins; i++) M[(o >> 3) * (ins + 1) * 8 + (i + 1) * 8 + (o & 7)] = i < 0 ? b[o] : W[o * ins + i];
  return M;
};

// Матрицы: оба ядра обязаны совпасть до бита, тогда проверка на Intel годится и для айфона.
for (const rows of [1, 2, 3, 4, 5, 7, 8, 13]) for (const ins of [1, 2, 3, 4, 5, 8, 15, 31]) for (const outs of [8, 24]) {
  const a = array(rows * ins), W = array(outs * ins), b = array(outs), want = new Float32Array(rows * outs);
  for (let r = 0; r < rows; r++) for (let o = 0; o < outs; o++) {
    let s = b[o];
    for (let i = 0; i < ins; i++) s = Math.fround(s + Math.fround(a[r * ins + i] * W[o * ins + i]));
    want[r * outs + o] = s;
  }
  for (const name of ['mul', 'mulArm']) near(call([a, strips(W, b, outs, ins)], rows * outs, (x, w, y) => api[name](rows, ins, x, ins * 4, w, y, outs * 4, outs / 8)), want, 0, `${name} ${rows}x${ins}x${outs}`);
}

// Послойная свёртка: точка с обрезанным ядром и четвёрки точек.
for (const [size, step] of [[3, 1], [5, 1], [3, 2], [5, 2]]) for (const c of [8, 16]) for (const rows of [size, size - 1, 1]) {
  const w = 3 * step + size, x = array(size * w * c), g = c / 4, bytes = (size * size + 1) * 16, W = array(g * (size * size + 1) * 4), skip = size - rows;
  const point = (o, left, wide) => Float32Array.from({length: c}, (_, ch) => {
    const at = (ch >> 2) * (size * size + 1) * 4 + (ch & 3);
    let s = W[at];
    for (let i = 0; i < rows; i++) for (let j = left; j < left + wide; j++) s = Math.fround(s + Math.fround(x[(i * w + o * step + j - left) * c + ch] * W[at + 4 + ((i + skip) * size + j) * 4]));
    return s;
  });
  near(call([x, W], 4 * c, (p, q, y) => api[`dw${size}${step}`](p, w * c * 4, c * 4, q, y, rows, 16 + skip * size * 16, 1, g, bytes)), [0, 1, 2, 3].flatMap(o => [...point(o, 0, size)]), 0, `dw${size}${step} строк ${rows}`);
  for (const [left, wide] of [[0, size], [1, size - 1], [0, 1], [size - 1, 1]]) {
    near(call([x, W], c, (p, q, y) => api.dw(p, w * c * 4, c * 4, q, y, rows, wide, 16 + skip * size * 16 + left * 16, (size - wide) * 16, g, bytes)), point(0, left, wide), 0, `dw ${size} ${left} ${wide}`);
  }
}

// Куски картинки с нулями за краем.
for (const c of [3, 8, 24]) for (const [kh, kw, sx] of [[3, 3, 2], [1, 3, 1], [6, 6, 1]]) for (const [y, x] of [[-1, -1], [0, 0], [3, 4], [-2, 5]]) {
  const h = 5, w = 7, img = array(h * w * c), n = 2, want = [];
  for (let t = 0; t < n; t++) for (let i = y; i < y + kh; i++) for (let j = x + t * sx; j < x + t * sx + kw; j++) for (let ch = 0; ch < c; ch++) want.push(i < 0 || j < 0 || i >= h || j >= w ? 0 : img[(i * w + j) * c + ch]);
  near(call([img], want.length, (p, o) => api.patch(p, w * c * 4, c * 4, h, w, y, x, kh, kw, sx, o, n)), want, 0, `patch ${c} ${kh}x${kw}`);
}

// Функции. Точность: пара единиц последнего знака.
const xs = Float32Array.from([...array(24, -4, 4), ...array(16, -30, 30), 0, -0, 1e-20, -1e-20, 87, -87, 200, -200]);
/** Ядро меняет массив на месте. */
const change = (x, run) => { const p = k.take(x.length * 4); k.reals(p, x.length).set(x); run(p); const y = k.reals(p, x.length).slice(); k.drop(p); return y; };
const each = (name, args, want, eps) => near(change(xs, p => api[name](p, xs.length / 4, ...args)), Array.from(xs, want), eps, name);
each('relu', [], x => Math.max(x, 0), 0);
each('hswish', [1.7, -.3], x => x * Math.min(1, Math.max(0, x / 6 + .5)) * 1.7 - .3, 4e-7);
each('sigmoid', [], x => 1 / (1 + Math.exp(-x)), 3e-7);
each('swish', [], x => x / (1 + Math.exp(-x)), 3e-7);
for (const n of [8, 24]) {
  const x = array(3 * n, -12, 12), want = [];
  for (let r = 0; r < 3; r++) { const v = [...x.subarray(r * n, r * n + n)], top = Math.max(...v), e = v.map(a => Math.exp(a - top)), s = e.reduce((a, b) => a + b); want.push(...e.map(a => a / s)); }
  near(change(x, p => api.soft(p, 3, n / 4)), want, 4e-7, 'soft');
  const g = array(n), b = array(n), norm = [];
  for (let r = 0; r < 3; r++) { const v = [...x.subarray(r * n, r * n + n)], m = v.reduce((a, c) => a + c) / n, d = Math.sqrt(v.reduce((a, c) => a + (c - m) ** 2, 0) / n + 1e-5); norm.push(...v.map((a, i) => (a - m) / d * g[i] + b[i])); }
  near(call([x, g, b], 3 * n, (p, q, r, y) => api.norm(p, y, 3, n / 4, 1 / n, 1e-5, q, r)), norm, 2e-6, 'norm');
}

// Каналы: среднее, умножение, сложение, растягивание, перекладка.
for (const c of [8, 16, 24]) {
  const n = 5, x = array(n * c), g = array(c), start = array(c), img = array(n * c);
  near(change(Float32Array.from([...start, ...x]), p => api.pool(p + c * 4, n, c / 4, p)).slice(0, c), start.map((s, i) => { let t = 0; for (let r = 0; r < n; r++) t += x[r * c + i]; return s + t; }), 1e-6, 'pool');
  near(change(Float32Array.from([...g, ...x]), p => api.weigh(p + c * 4, n, c / 4, p)).slice(c), x.map((v, i) => v * g[i % c]), 1e-7, 'weigh');
  const y = array(2 * n * c);
  near(call([y, x], 2 * n * c, (p, q, o) => api.sum2(p, q, o, n, c / 4)), y.map((v, i) => v + x[Math.floor(i / c / 2) * c + i % c]), 1e-7, 'sum2');
  near(call([x, img], n * c, (p, q, o) => api.sum(p, q, o, n * c / 4)), x.map((v, i) => v + img[i]), 1e-7, 'sum');
  near(call([x], 3 * n * c, (p, o) => api.spread(p, o, c / 4, n, 3, c * 4)), Array.from({length: 3 * n * c}, (_, i) => x[Math.floor(i / c / 3) * c + i % c]), 0, 'spread');
}
const planes = array(21);
near(call([planes], 21, (p, o) => api.mix(p, 28, o, 7)), Array.from({length: 21}, (_, i) => planes[i % 3 * 7 + Math.floor(i / 3)]), 0, 'mix');
const quad = array(24), two = call([quad], 12, (p, o) => api.fan(p, o, o + 24, 3));
near(two, [0, 1, 8, 9, 16, 17, 2, 3, 10, 11, 18, 19].map(i => quad[i]), 0, 'fan');

// Свёртку плитками сверяет engine.mjs целой сетью: сами по себе преобразования смысла не имеют.
console.log(`ядра: ${checks} сверок прошли`);
