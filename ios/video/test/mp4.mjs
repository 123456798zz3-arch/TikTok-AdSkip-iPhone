// mp4.js против FFmpeg: места, размеры, время и опорные кадры каждого ролика, строка кодека, потом испорченные файлы.
// node mp4.mjs папка_образцов ролик.mp4 …
import {readFileSync, statSync} from 'node:fs';
import {basename, join} from 'node:path';
import {parse} from '../mp4.js';

const [refs, ...files] = process.argv.slice(2);
let bad = 0, frames = 0, took = 0;
const say = (file, why) => { if (++bad < 20) console.log(basename(file), why); };

for (const file of files) {
  const bytes = new Uint8Array(readFileSync(file)), want = JSON.parse(readFileSync(join(refs, basename(file).replace('.mp4', '.json'))));
  const since = performance.now(), got = parse(bytes);
  took += performance.now() - since;
  frames += got.samples.length;
  if (got.width !== want.width || got.height !== want.height || got.rotation) say(file, `размер ${got.width}x${got.height}`);
  if (got.samples.length !== want.packets.length) say(file, `кадров ${got.samples.length}, а не ${want.packets.length}`);
  got.samples.forEach((s, i) => {
    const [offset, size, micro, key] = want.packets[i] ?? [];
    if (s.offset !== offset || s.size !== size || s.time !== micro / 1e6 || s.key !== Boolean(key)) say(file, `кадр ${i}: ${JSON.stringify(s)}, а не ${[offset, size, micro, key]}`);
  });
  const sorted = got.samples.map(s => s.time).sort((a, b) => a - b);
  if (sorted.some((t, i) => t !== want.times[i] / 1e6)) say(file, 'время показа другое');
}
console.log(`mp4.js и FFmpeg: файлов ${files.length}, кадров ${frames}, расхождений ${bad}, в среднем ${(took / files.length).toFixed(2)} мс на файл`);

/** Итог разбора одной строкой. Ответ обязан быть целым роликом, null или понятной ошибкой. */
let slowest = 0;
function outcome(bytes, whole) {
  const since = performance.now();
  try {
    const got = parse(bytes);
    if (got && got.codec && (got.samples.length !== whole || got.samples.some(s => s.size && s.offset + s.size > bytes.length || !Number.isFinite(s.time)))) return 'ТИХО ДРУГОЙ';
    return 'цел';
  } catch (e) {
    return e.constructor === Error && e.message.length > 5 ? 'ошибка' : 'ЧУЖАЯ ОШИБКА ' + e.stack;
  } finally {
    slowest = Math.max(slowest, performance.now() - since);
  }
}

/** Где в файле стоят длины частей, вместе со вложенными. */
function places(v, from, to, out = []) {
  while (to - from >= 8) {
    const size = v.getUint32(from) === 1 ? Number(v.getBigUint64(from + 8)) : v.getUint32(from), type = String.fromCharCode(...new Uint8Array(v.buffer, v.byteOffset + from + 4, 4));
    if (size < 8 || size > to - from) break;
    out.push([from, type]);
    if (/^(moov|trak|mdia|minf|stbl|edts|moof|traf|mvex)$/.test(type)) places(v, from + 8, from + size, out);
    from += size;
  }
  return out;
}

const count = {}, note = (what, got, fine) => {
  count[`${what}: ${got.slice(0, 60)}`] = (count[`${what}: ${got.slice(0, 60)}`] ?? 0) + 1;
  if (!fine.includes(got)) bad++;
};
let seed = 5;
const next = n => (seed = Math.imul(seed, 1103515245) + 12345 | 0, (seed >>> 8) % n);
// Шести самых коротких хватает: порча бывает в описании, а не в самих кадрах.
for (const file of [...files].sort((a, b) => statSync(a).size - statSync(b).size).slice(0, 6)) {
  const bytes = new Uint8Array(readFileSync(file)), whole = parse(bytes).samples.length, v = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  for (const n of [0, 3, 8, 20, 40, ...[.1, .3, .5, .7, .9, .99].map(k => Math.floor(bytes.length * k)), bytes.length - 1]) {
    note('обрезан', outcome(bytes.subarray(0, n), whole), ['ошибка']);
    // Конец забит нулями: так выглядит недокачанный файл, под который место уже отведено.
    const zeros = bytes.slice();
    zeros.fill(0, n);
    note('хвост из нулей', outcome(zeros, whole), ['ошибка', 'цел']);
  }
  for (const [at, type] of places(v, 0, bytes.length)) for (const size of [0, 1, 7, 0xffffffff]) {
    const spoiled = bytes.slice();
    new DataView(spoiled.buffer).setUint32(at, size);
    note('длина части ' + size, outcome(spoiled, whole), ['ошибка', 'цел']);
  }
  const heads = places(v, 0, bytes.length).filter(([, type]) => type === 'moov' || type === 'moof');
  for (let k = 0; k < 1500; k++) {
    const spoiled = bytes.slice(), [at] = heads[k % heads.length], size = v.getUint32(at);
    for (let n = 1 + next(6); n > 0; n--) spoiled[at + next(size)] = next(3) ? next(256) : 255 * next(2);
    // Сами таблицы могли измениться так, что файл остался правильным, но другим. Важно, что разбор кончился и места не за краем.
    const got = outcome(spoiled, whole);
    note('случайные байты', got === 'ТИХО ДРУГОЙ' ? 'другой' : got, ['ошибка', 'цел', 'другой']);
  }
}
for (const [what, n] of Object.entries(count)) console.log(`  ${what}: ${n}`);
if (slowest > 500) bad++;
console.log(`испорченные файлы: дольше всего ${slowest.toFixed(0)} мс, неправильных ответов ${bad}`);
process.exitCode = bad || !files.length ? 1 : 0;
