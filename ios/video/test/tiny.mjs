// tiny.js против Tiny.java на одних и тех же плоскостях. node tiny.mjs make файл | check файл ответы
import {readFileSync, writeFileSync} from 'node:fs';
import {Tiny, high} from '../tiny.js';

const [, , what, file, answers] = process.argv;

if (what === 'make') {
  let seed = 7;
  const next = n => (seed = Math.imul(seed, 1103515245) + 12345 | 0, (seed >>> 8) % n);
  const sizes = [[576, 1024], [464, 848], [360, 640], [720, 1280], [1080, 1920], [575, 1023], [577, 1025], [1, 1], [2, 2], [3, 5], [39, 11], [40, 71], [41, 200],
    [1280, 720], [1024, 576], [640, 360], [100, 900], [33, 17], [854, 480], [480, 852], [540, 960], [1440, 2560], [319, 569], [720, 721]];
  for (let i = 0; i < 40; i++) sizes.push([1 + next(700), 1 + next(1300)]);
  const parts = [];
  sizes.forEach(([w, h], i) => {
    for (const nv of [0, 1]) {
      const cw = w + 1 >> 1, ch = h + 1 >> 1, left = i % 3 === 2 ? 2 * next(9) : 0, top = i % 3 === 2 ? 2 * next(9) : 0;
      // Шаги строк: и удобные, и такие, при которых слово целиком не прочесть.
      const pad = [0, 8, 5, 64 - (w + left) % 64][i % 4], yStride = i % 4 === 1 ? (w + left + 15 & ~15) + pad : w + left + pad;
      const chroma = (cw + (left >> 1)) * (nv ? 2 : 1), uvStride = i % 4 === 1 ? (chroma + 15 & ~15) + 8 : chroma + pad;
      const y = [0, 0, 3, 16][i % 4], u = y + yStride * (h + top) + [0, 0, 1, 4][i % 4], v = nv ? u + 1 : u + uvStride * (ch + (top >> 1));
      const size = v + uvStride * (ch + (top >> 1)), data = new Uint8Array(size), kind = (i + nv) % 5;
      // Шум, ровные крайние значения, резкие границы и плавный переход.
      for (let k = 0; k < size; k++) data[k] = kind === 0 ? next(256) : kind === 1 ? 255 : kind === 2 ? (k >> 4 & 1) * 255 : kind === 3 ? k >> 5 : next(4) ? 16 + next(220) : 255 * next(2);
      parts.push(new Uint8Array(Int32Array.of(w, h, left, top, yStride, 1, uvStride, nv ? 2 : 1, y, u, v, size).buffer), data);
    }
  });
  writeFileSync(file, Buffer.concat(parts));
} else {
  const all = readFileSync(file), want = readFileSync(answers), tiny = new Tiny();
  let p = 0, q = 0, cases = 0, points = 0, bad = 0, took = 0, quick = 0;
  while (p < all.length) {
    const [width, height, left, top, yStride, , uvStride, uvStep, y, u, v, size] = Array.from({length: 12}, (_, i) => all.readInt32LE(p + i * 4));
    // Три начала в памяти: tiny.js обязан дать одно и то же и целыми словами, и по байту.
    for (const shift of [0, 1, 4]) {
      const data = new Uint8Array(size + 8).subarray(shift, shift + size);
      data.set(all.subarray(p + 48, p + 48 + size));
      const since = performance.now(), made = tiny.make(data, {y, yStride, u, v, uvStride, uvStep, left, top, width, height});
      if (shift === 0 && width === 576 && height === 1024) { took += performance.now() - since; quick++; }
      if (made.length !== want.readInt32BE(q) || made.length !== 40 * high(width, height)) bad++;
      for (let i = 0; i < made.length; i++) if (made[i] !== want.readInt32BE(q + 4 + i * 4)) bad++;
      points += made.length;
    }
    p += 48 + size;
    q += 4 + 4 * want.readInt32BE(q);
    cases++;
  }
  if (q !== want.length) bad++;
  console.log(`tiny.js и Tiny.java: наборов ${cases}, точек ${points}, расхождений ${bad}`);
  process.exitCode = bad || !cases ? 1 : 0;
}
