// Весь счёт на образцах из make.py: node engine.mjs папка-с-образцами папка-с-сетями exact|packed
// exact: веса дробные, ответы обязаны совпасть с onnxruntime почти до последнего знака, строки на кадрах до буквы.
// packed: настоящие файлы, здесь же поведение: смена размеров, паузы, порча файла, закрытие.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {Net, openKernels} from '../net.js';
import {compare, scan} from './reader.mjs';

const [from, nets, mode] = process.argv.slice(2), here = new URL('.', import.meta.url);
const {cases, frames, archives} = JSON.parse(readFileSync(join(from, 'list.json'), 'utf8'));
const chars = JSON.parse(readFileSync(new URL('../../../mod/lib/models/chars.json', here), 'utf8'));
const wasm = readFileSync(new URL('../out/kernels.wasm', here)), files = {find: readFileSync(join(nets, 'find.bin')), read: readFileSync(join(nets, 'read.bin'))};
const floats = name => { const b = readFileSync(join(from, name)); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const same = (a, b) => Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const must = (ok, what) => { if (!ok) throw new Error(what); };
const noise = (h, w, k = 1) => Float32Array.from({length: 3 * h * w}, (_, i) => Math.sin(i * .7 * k) * 1.2);

const k = await openKernels(wasm), {api} = k, native = k.mul;
const find = await Net.open(k, files.find), read = await Net.open(k, files.read), net = {find, read};
const megabytes = () => api.memory.buffer.byteLength / 2 ** 20;

/** Строки на кадрах против исходных сетей. */
async function lines(limit) {
  const sum = {drawn: [0, 0], filmed: [0, 0]};
  for (const f of frames) {
    const c = compare(f.lines, await scan(find, read, chars, readFileSync(join(from, f.name + '.rgba')), f.w, f.h));
    sum[f.kind][0] += c.same;
    sum[f.kind][1] += c.all;
  }
  const said = Object.entries(sum).filter(([, [, all]]) => all).map(([kind, [n, all]]) => `${kind === 'drawn' ? 'свои надписи' : 'кадры роликов'} ${n} из ${all}`).join(', ');
  const [n, all] = Object.values(sum).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
  console.log(`${mode}: строки совпали: ${said} (${(100 * n / all).toFixed(2)}%)${archives ? '' : '; архивов с роликами нет, проверены только свои надписи'}`);
  must(n >= all * limit, 'строк изменилось слишком много');
}

if (mode === 'exact') {
  const worst = {find: 0, read: 0};
  for (const c of cases) {
    const x = floats(c.name + '.x'), want = floats(c.name + '.y'), got = [];
    // Ядро для айфона обязано дать те же биты, что ядро для Intel: тогда всё проверенное здесь верно и там.
    for (const mul of [api.mul, api.mulArm]) { k.mul = mul; got.push(await net[c.net].run(x, c.h, c.w)); }
    must(same(got[0].data, got[1].data), `${c.net} ${c.w}x${c.h}: ядра для Intel и ARM ответили по-разному`);
    must(got[0].shape.join() === c.shape.join() && got[0].data.length === want.length, `${c.net} ${c.w}x${c.h}: форма ${got[0].shape} вместо ${c.shape}`);
    want.forEach((v, i) => { const d = Math.abs(v - got[0].data[i]); if (!(d <= worst[c.net])) worst[c.net] = d; });
  }
  k.mul = native;
  console.log(`exact: наибольшее расхождение с onnxruntime ${worst.find.toExponential(1)} и ${worst.read.toExponential(1)}`);
  must(worst.find < 1e-6 && worst.read < 1e-4, 'расхождение с onnxruntime больше допустимого');
  await lines(.995);
} else {
  const size = files.find.length + files.read.length, code = readFileSync(new URL('../net.js', here)).length;
  console.log(`packed: сети ${size} байт, ядра ${wasm.length}, net.js ${code}`);
  must(size <= 3.4e6 && wasm.length <= 6e4 && code <= 3e4, 'файлы больше, чем договорились');
  await lines(.98);       // выборка мала, одна строка здесь четверть процента; на всех 452 кадрах совпало 99.36%

  // Размеры вперемешку, самые маленькие и самые большие: ответ зависит только от входа.
  const sizes = [['find', 576, 320], ['read', 48, 320], ['find', 32, 32], ['read', 48, 16], ['find', 704, 320], ['read', 48, 720], ['find', 320, 544], ['read', 48, 17], ['find', 544, 320], ['read', 48, 719], ['find', 32, 544], ['read', 48, 133]], first = new Map();
  for (const round of [0, 1, 1, 0]) for (const [n, h, w] of round ? [...sizes].reverse() : sizes) {
    const y = (await net[n].run(noise(h, w), h, w)).data, key = n + h + w;
    must(y.every(Number.isFinite), `${key}: в ответе не числа`);
    if (first.has(key)) must(same(first.get(key), y), `${n} ${w}x${h}: повторный счёт дал другой ответ`); else first.set(key, y);
  }
  must(megabytes() <= 120, `память ${megabytes()} МБ`);
  console.log(`packed: ${sizes.length} размеров по четыре раза вперемешку одинаковы, память ${megabytes()} МБ`);

  // Память выросла посреди работы: ответы прежние.
  const before = megabytes(), big = await find.run(noise(1024, 992), 1024, 992);
  must(megabytes() > before && big.data.length === 1024 * 992, 'память не выросла');
  must(same(first.get('find576320'), (await find.run(noise(576, 320), 576, 320)).data) && same(first.get('read48320'), (await read.run(noise(48, 320), 48, 320)).data), 'после роста памяти ответ другой');

  // С паузами ответ тот же, а поток не занят подолгу. Чужая нагрузка портит отдельный замер, поэтому берём лучший из пяти.
  const large = [['find', 704, 320], ['read', 48, 720]].map(([n, h, w]) => [n, h, w, noise(h, w)]);
  let hold = Infinity, pauses = 0;
  for (let t = 0; t < 5; t++) {
    let last, most = 0;
    const mark = () => { most = Math.max(most, performance.now() - last); }, pause = async () => { mark(); pauses++; await new Promise(setImmediate); last = performance.now(); };
    for (const [n, h, w, x] of large) {
      last = performance.now();
      const {data} = await net[n].run(x, h, w, pause);
      mark();
      must(same(first.get(n + h + w), data), 'с паузами ответ другой');
    }
    hold = Math.min(hold, most);
  }
  console.log(`packed: с паузами ответ тот же, пауз за раз ${Math.round(pauses / 5)}, поток занят не дольше ${hold.toFixed(1)} мс`);
  must(pauses > 6 && hold <= 12, 'поток занят слишком долго');

  // Два вызова сразу встают в очередь.
  const wait = () => new Promise(setImmediate), pair = await Promise.all([find.run(noise(576, 320), 576, 320, wait), read.run(noise(48, 320), 48, 320, wait)]);
  must(same(pair[0].data, first.get('find576320')) && same(pair[1].data, first.get('read48320')), 'одновременные вызовы испортили друг друга');

  // Ошибки понятны, и после них всё работает.
  const fails = async (what, text, run) => {
    const e = await run().then(() => null, e => e);
    must(e instanceof Error && text.test(e.message), `${what}: ${e ? 'ошибка «' + e.message + '»' : 'ошибки нет'}`);
  };
  const used = k.blocks.length, broken = (at, b = Buffer.from(files.read)) => { b[at] ^= 16; return b; };
  await fails('нет файла', /не файл сети/, () => Net.open(k));
  await fails('пустой файл', /не файл сети/, () => Net.open(k, new Uint8Array(0)));
  await fails('чужой файл', /не файл сети/, () => Net.open(k, new TextEncoder().encode('<html>404</html>')));
  for (const at of [12, 5000, files.read.length >> 1, files.read.length - 6]) await fails(`порча байта ${at}`, /повреждён/, () => Net.open(k, broken(at)));
  await fails('обрезанный файл', /повреждён/, () => Net.open(k, files.read.subarray(0, files.read.length >> 1)));
  await fails('испорченные ядра', /не запустились/, () => openKernels(wasm.subarray(0, 900)));
  await fails('короткий вход', /не подходит/, () => read.run(new Float32Array(9), 48, 320));
  await fails('размер не кратен 32', /не подходит/, () => find.run(noise(100, 320), 100, 320));
  await fails('не та высота строки', /не подходит/, () => read.run(noise(96, 320), 96, 320));
  await fails('сбой в паузе', /свой сбой/, () => find.run(noise(576, 320), 576, 320, async () => { throw new Error('свой сбой'); }));
  must(k.blocks.length === used, 'после ошибки осталась занятая память');
  must(same(first.get('read48320'), (await read.run(noise(48, 320), 48, 320)).data), 'после ошибок ответ другой');

  // Закрытие посреди счёта: вызов останавливается, вторая сеть работает, память весов свободна.
  const late = find.run(noise(576, 320), 576, 320, wait);
  await wait();
  find.close();
  find.close();
  await fails('закрытая посреди счёта', /уже закрыта/, () => late);
  await fails('закрытая', /уже закрыта/, () => find.run(noise(32, 32), 32, 32));
  must(same(first.get('read48320'), (await read.run(noise(48, 320), 48, 320)).data) && k.blocks.length === used - 1, 'закрытие одной сети задело другую');
  const again = await Net.open(k, files.find);
  must(same(first.get('find576320'), (await again.run(noise(576, 320), 576, 320)).data) && k.blocks.length === used, 'заново открытая сеть отвечает иначе');
  console.log('packed: порча файла, неверный вход, сбой в паузе и закрытие проверены');
}
