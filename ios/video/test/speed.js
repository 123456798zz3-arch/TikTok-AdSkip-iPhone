// Сколько времени уходит на полный проход, как его делает Film: load на каждом кадре, packed дважды в секунду.
import {Frames} from '../frames.js';
import {Tiny} from '../tiny.js';

/** Обёртка, которая складывает время вызовов: {имя: [мс, раз]}. */
function watch(spent, home, name, label) {
  const real = home[name];
  home[name] = function (...args) {
    const since = performance.now(), end = () => {
      const s = spent[label] ??= [0, 0];
      s[0] += performance.now() - since;
      s[1]++;
    };
    const out = real.apply(this, args);
    if (out instanceof Promise) return out.finally(end);
    end();
    return out;
  };
  return () => { home[name] = real; };
}

/** detail: разложить по частям. Сами замеры немного замедляют, поэтому общее время меряется без них. */
export async function pass(url, {software = false, detail = false, packed = true, later = false} = {}) {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer()), spent = {}, back = [];
  if (detail) back.push(watch(spent, VideoFrame.prototype, 'copyTo', 'копия кадра'), watch(spent, Tiny.prototype, 'make', 'уменьшение'),
    watch(spent, OffscreenCanvas.prototype, 'convertToBlob', 'JPEG'), watch(spent, OffscreenCanvasRenderingContext2D.prototype, 'putImageData', 'на холст'),
    watch(spent, VideoDecoder.prototype, 'decode', 'передача декодеру'));
  const since = performance.now(), frames = await Frames.open(bytes, {software}), kept = [];
  let n = 0, wait = 0, load = 0, pack = 0, next = 0;
  for (;;) {
    const a = performance.now(), more = await frames.next(), b = performance.now();
    wait += b - a;
    if (!more) break;
    const full = packed && frames.at >= next;
    await frames.load(full);
    const c = performance.now();
    load += c - b;
    if (full) {
      next += .5;
      const shot = frames.packed();
      kept.push(later ? shot : await shot);
      pack += performance.now() - c;
    }
    n++;
  }
  const shots = await Promise.all(kept), took = performance.now() - since;
  for (const undo of back) undo();
  frames.close();
  return {frames: n, took, wait, load, pack, shots: shots.length, size: shots.reduce((s, p) => s + p.bytes, 0) / Math.max(1, shots.length), codec: frames.name, trouble: String(frames.trouble), spent};
}
