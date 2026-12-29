// TextReader.java один в один, только сети отвечают не сразу. Нужен проверкам: тот же кадр, те же дробные числа, те же строки.
const f = Math.fround;
const MEAN = [.406, .456, .485].map(f), STD = [.225, .224, .229].map(f);

function axis(start, size, out) {
  const step = size / out;
  return Array.from({length: out}, (_, i) => {
    const a = start + i * step, b = Math.max(a + 1, a + step), first = Math.floor(a), n = Math.ceil(b) - first, w = new Float32Array(n);
    let used = 0;
    for (let k = 0; k < n; k++) {
      const part = Math.min(first + k + 1, b) - Math.max(first + k, a);
      if (part > 1e-6) { w[k] = part / (b - a); used = k + 1; }
    }
    return {first, used, w};
  });
}

/** Часть кадра, уменьшенная усреднением по площади. */
function resample(data, w, h, x, y, cw, ch, outW, outH) {
  const xs = axis(x, cw, outW), ys = axis(y, ch, outH), out = new Float32Array(outW * outH * 3);
  let p = 0;
  for (const v of ys) {
    for (const u of xs) {
      let r = 0, g = 0, b = 0;
      for (let q = 0; q < v.used; q++) {
        const row = Math.min(h - 1, Math.max(0, v.first + q)) * w;
        for (let c = 0; c < u.used; c++) {
          const k = (row + Math.min(w - 1, Math.max(0, u.first + c))) * 4, part = f(v.w[q] * u.w[c]);
          r = f(r + f(data[k] * part));
          g = f(g + f(data[k + 1] * part));
          b = f(b + f(data[k + 2] * part));
        }
      }
      out[p++] = r;
      out[p++] = g;
      out[p++] = b;
    }
  }
  return out;
}

/** Вход первой сети. */
export function findInput(data, fw, fh) {
  const w = fw > fh ? 544 : 320, h = Math.max(32, Math.floor(fh * w / fw / 32 + .5) * 32), n = w * h;
  const rgb = resample(data, fw, fh, 0, 0, fw, fh, w, h), input = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) input[c * n + i] = f(f(f(rgb[i * 3 + 2 - c] / 255) - MEAN[c]) / STD[c]);
  return {input, h, w};
}

/** Коробки [x0, y0, x1, y1] вокруг пятен на ответе первой сети. */
export function boxes(p, h, w) {
  const seen = new Uint8Array(w * h), out = [], stack = [], line = f(.3);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || p[s] <= line) continue;
    let count = 0, sum = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    const go = i => { if (!seen[i] && p[i] > line) { seen[i] = 1; stack.push(i); } };
    go(s);
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = Math.floor(i / w);
      sum += p[i];
      count++;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (x > 0) go(i - 1);
      if (x < w - 1) go(i + 1);
      if (y > 0) go(i - w);
      if (y < h - 1) go(i + w);
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (bw < 6 || bh < 3 || sum / count < .55) continue;
    const d = bw * bh * .8 / (bw + bh);
    out.push([Math.max(0, (x0 - d) / w), Math.max(0, (y0 - d) / h), Math.min(1, (x1 + 1 + d) / w), Math.min(1, (y1 + 1 + d) / h)].map(f));
  }
  return out;
}

/** Вход второй сети: вырезанная строка высотой 48. */
export function readInput(data, fw, fh, [x0, y0, x1, y1]) {
  const x = Math.floor(f(x0 * fw)), y = Math.floor(f(y0 * fh)), w = Math.max(2, Math.ceil(f(x1 * fw)) - x), h = Math.max(2, Math.ceil(f(y1 * fh)) - y);
  const width = Math.max(16, Math.min(720, Math.floor(48 * w / h + .5))), n = width * 48;
  const rgb = resample(data, fw, fh, x, y, w, h, width, 48), input = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) input[c * n + i] = f(f(rgb[i * 3 + 2 - c] / 127.5) - 1);
  return {input, h: 48, w: width};
}

/** Ответ второй сети превращается в текст и уверенность. */
export function decode(q, size, chars) {
  let text = '', sum = 0, count = 0, previous = 0;
  for (let i = 0; i + size <= q.length; i += size) {
    let best = 0;
    for (let k = 1; k < size; k++) if (q[i + k] > q[i + best]) best = k;
    if (best && best !== previous) { text += chars[best]; sum += q[i + best]; count++; }
    previous = best;
  }
  return {text: text.trim(), sure: count ? f(sum / count) : 0};
}

/** Все строки кадра: {box, text, sure}. Пустые и неуверенные тоже, отбирает их сравнение. */
export async function scan(find, read, chars, data, fw, fh, pause) {
  const a = findInput(data, fw, fh), p = (await find.run(a.input, a.h, a.w, pause)).data, out = [];
  for (const box of boxes(p, a.h, a.w)) {
    const b = readInput(data, fw, fh, box), {data: q, shape} = await read.run(b.input, b.h, b.w, pause);
    out.push({box, ...decode(q, shape.at(-1), chars)});
  }
  return out;
}

const good = lines => lines.filter(l => l.text && l.sure > .5);
function overlap(a, b) {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), i = w > 0 && h > 0 ? w * h : 0;
  return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i);
}

/** Сравнивает строки одного кадра. Пропавшая и лишняя строка тоже ошибка. */
export function compare(want, got) {
  const left = good(got), differ = [];
  let same = 0;
  for (const a of good(want)) {
    const b = left.reduce((m, l) => !m || overlap(a.box, l.box) > overlap(a.box, m.box) ? l : m, null);
    if (b && overlap(a.box, b.box) > .3) {
      left.splice(left.indexOf(b), 1);
      if (a.text === b.text) same++; else differ.push([a, b]);
    } else differ.push([a, null]);
  }
  return {same, all: same + differ.length + left.length, differ: [...differ, ...left.map(b => [null, b])]};
}
