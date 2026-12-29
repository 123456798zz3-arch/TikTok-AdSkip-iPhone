// Сверяет frames.js с образцом. Работает в странице и в Worker одинаково.
import {Frames} from '../frames.js';

export const mix = a => {
  let h = 0;
  for (let i = 0; i < a.length; i++) h = Math.imul(h, 31) + a[i] | 0;
  return h >>> 0;
};

/** Повторяемые случайные числа 0..1. */
export const chance = seed => () => {
  seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6d2b79f5 | 0;
  const v = Math.imul(seed ^ seed >>> 7, 61 | seed);
  return ((v ^ v >>> 14) >>> 0) / 2 ** 32;
};

export async function fetched(name) {
  const [file, want] = await Promise.all([fetch(`/clips/${name}.mp4`), fetch(`/ref/${name}.json`)]);
  if (!file.ok) throw new Error(`нет ролика ${name}`);
  return [new Uint8Array(await file.arrayBuffer()), want.ok ? await want.json() : null];
}

/** Весь ролик подряд, потом переходы. Возвращает счёт и первые расхождения. */
export async function compare(name, {seeks = 20, software = false} = {}) {
  const [bytes, want] = await fetched(name), bad = [], say = why => { if (bad.length < 5) bad.push(why); bad.count = (bad.count ?? 0) + 1; };
  const begin = want.times[0] / 1e6, start = begin > 0 && begin < .2 ? begin : 0, when = want.times.map(t => t / 1e6 - start);
  const since = performance.now();
  let frames = await Frames.open(bytes, {software}), i = 0, shots = 0;
  if (frames.start !== start) say(`сдвиг ${frames.start}, а не ${start}`);
  for (; await frames.next(); i++) {
    if (frames.at !== when[i]) say(`кадр ${i}: секунда ${frames.at}, а не ${when[i]}`);
    const small = await frames.load(i in want.shots);
    if (small.length !== 40 * want.tall || mix(small) !== want.hashes[i]) say(`кадр ${i}: другая картинка`);
    if (!(i in want.shots)) continue;
    const shot = frames.shot();
    if (shot.width !== want.shown[0] || shot.height !== want.shown[1] || mix(await shot.rgba()) !== want.shots[i]) say(`кадр ${i}: другой цвет`);
    shots++;
  }
  if (i !== when.length || frames.lost) say(`кадров ${i}, а не ${when.length}, потеряно ${frames.lost}`);
  if (await frames.next()) say('кадр после конца');
  const took = performance.now() - since, next = chance(bytes.length), last = when.at(-1);
  let read = 0;
  for (let k = 0; k < seeks; k++) {
    // Каждый пятый переход недалеко вперёд: там декодер должен продолжать без сброса.
    const t = k % 5 === 4 ? Math.max(0, frames.at) + next() * .5 : next() * last * 1.01;
    frames.seek(t);
    let at = when.findIndex(s => s >= t);
    if (at < 0) at = when.length;
    for (let n = 1 + k % 3; n > 0; n--, at++) {
      if (!await frames.next()) {
        if (at < when.length) say(`переход на ${t}: ролик кончился`);
        break;
      }
      if (frames.at !== when[at] || mix(await frames.load(false)) !== want.hashes[at]) say(`переход на ${t}: секунда ${frames.at}, а не ${when[at]}`);
      read++;
    }
  }
  frames.close();
  return {name, frames: i, shots, read, codec: frames.name, took, seeking: performance.now() - since - took, bad: bad.count ?? 0, why: bad.slice()};
}
