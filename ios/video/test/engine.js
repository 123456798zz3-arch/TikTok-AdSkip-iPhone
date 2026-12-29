// Одинаково ли считают движки и как быстро. Работает в Node, Chrome и WebKit: на iPhone тот же движок, что в WebKit.
import {Tiny} from '../tiny.js';
import {Frames} from '../frames.js';
import {parse} from '../mp4.js';
import {dress, fake} from './fake.js';

const mix = (h, a) => {
  for (let i = 0; i < a.length; i++) h = Math.imul(h, 31) + a[i] | 0;
  return h;
};

function planes(w, h, nv, seed) {
  const wide = w + 15 & ~15, cut = h + 1 >> 1, data = new Uint8Array(wide * (h + cut));
  for (let i = 0; i < data.length; i++) {
    seed = Math.imul(seed, 1103515245) + 12345 | 0;
    // Соседние точки похожи, как в настоящем кадре.
    data[i] = 40 + (seed >>> 27) + (i >> 3) % 160;
  }
  return [data, {y: 0, yStride: wide, u: wide * h, v: wide * h + (nv ? 1 : wide / 2 * cut), uvStride: nv ? wide : wide / 2, uvStep: nv ? 2 : 1, width: w, height: h}];
}

/** Одно число на все размеры и виды кадра. */
export function digest() {
  const tiny = new Tiny();
  let h = 7;
  for (const [i, [w, tall]] of [[576, 1024], [464, 848], [360, 640], [720, 1280], [575, 1023], [1280, 720], [41, 200]].entries()) for (const nv of [true, false]) {
    const [data, at] = planes(w, tall, nv, i + 1);
    for (const full of [true, false]) h = mix(h, tiny.make(data, {...at, full}));
    h = mix(h, tiny.mix(new Uint8Array(w * tall * 4).map((_, k) => k * 7 >> 3), w, tall, nv));
  }
  return h >>> 0;
}

export async function speed(url) {
  const tiny = new Tiny(), out = {}, time = (name, times, work) => {
    for (let i = 0; i < times / 4; i++) work();
    const since = performance.now();
    for (let i = 0; i < times; i++) work();
    out[name] = +((performance.now() - since) / times).toFixed(3);
  };
  for (const nv of [true, false]) {
    const [data, at] = planes(576, 1024, nv, 3);
    time(nv ? 'tiny NV12' : 'tiny I420', 400, () => tiny.make(data, at));
    if (nv) time('tiny NV12 растянутая', 400, () => tiny.make(data, {...at, full: true}));
  }
  const rgb = new Uint8Array(576 * 1024 * 4);
  time('tiny из цветов', 100, () => tiny.mix(rgb, 576, 1024, false));
  if (!url) return out;
  // Кадр для чтения: берётся через подставной декодер, чтобы получить его и там, где настоящего нет.
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer()), track = parse(bytes);
  time('разбор mp4', 50, () => parse(bytes));
  const picture = dress(new Uint8Array(planes(576, 1024, false, 5)[0]), 576, 1024, 'I420', false), index = track.samples.map((_, i) => i).sort((a, b) => track.samples[a].time - track.samples[b].time);
  const rank = [];
  index.forEach((i, r) => { rank[i] = r; });
  globalThis.VideoDecoder = fake({samples: track.samples, index, rank, pictures: index.map(() => picture), width: 576, height: 1024}, {});
  const frames = await Frames.open(bytes);
  await frames.next();
  await frames.load(true);
  const shot = frames.shot(), to = new Uint8ClampedArray(576 * 1024 * 4);
  time('цвет всего кадра', 60, () => shot.paint(to));
  time('копия кадра', 100, () => frames.shot());
  frames.close();
  return out;
}
