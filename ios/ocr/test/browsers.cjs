// То же в Chrome и в движке Safari, на странице и в отдельном потоке из blob: ответы обязаны совпасть с Node до бита.
//   node browsers.cjs [chrome] [webkit]
const fs = require('fs'), path = require('path'), {pathToFileURL} = require('url');
const {open} = require('./browser.cjs');
const OCR = path.join(__dirname, '..'), kinds = process.argv.slice(2).length ? process.argv.slice(2) : ['chrome', 'webkit'];

/** Одинаковая проверка для Node, страницы и потока. Возвращает отпечатки ответов, время и поведение на порче файла. */
async function work(openKernels, Net, files, rest) {
  const print = a => { let h = 2166136261; for (const v of new Uint32Array(a.buffer, a.byteOffset, a.length)) h = Math.imul(h ^ v, 16777619); return h >>> 0; };
  const out = {prints: [], times: {}}, since = performance.now();
  const k = await openKernels(files.kernels), find = await Net.open(k, files.find, rest), read = await Net.open(k, files.read, rest);
  out.open = performance.now() - since;
  const make = (h, w) => Float32Array.from({length: 3 * h * w}, (_, i) => ((i * 7919 % 1009) / 504.5 - 1) * 1.5);
  for (const [name, net, h, w] of [['find', find, 576, 320], ['read', read, 48, 320], ['find', find, 320, 544], ['read', read, 48, 77], ['read', read, 48, 720]]) {
    const x = make(h, w), all = [];
    let y;
    for (let i = 0; i < 4; i++) { const t = performance.now(); y = await net.run(x, h, w); all.push(performance.now() - t); }
    const slow = await net.run(x, h, w, rest);
    if (print(slow.data) !== print(y.data)) throw new Error('с паузами ответ другой');
    // Ядро для чужого процессора: на айфоне работает именно оно, и движок обязан посчитать его так же.
    const usual = k.mul;
    k.mul = usual === k.api.mul ? k.api.mulArm : k.api.mul;
    if (print((await net.run(x, h, w)).data) !== print(y.data)) throw new Error('ядра для Intel и ARM ответили по-разному');
    k.mul = usual;
    out.prints.push(`${name} ${y.shape}: ${print(y.data)}`);
    out.times[`${name} ${w}x${h}`] = Math.min(...all);
  }
  const spoiled = files.read.slice();
  spoiled[spoiled.length >> 1] ^= 1;
  out.spoiled = await Net.open(k, spoiled).then(() => 'файл принят', e => e.message);
  // Последние восемь байт: контрольная сумма и длина. Испорчено только это, сами веса целы.
  const sum = files.read.slice();
  sum[sum.length - 6] ^= 1;
  out.sum = await Net.open(k, sum).then(() => 'файл принят', e => e.message);
  find.close();
  read.close();
  return out;
}

(async () => {
  const {openKernels, Net} = await import(pathToFileURL(path.join(OCR, 'net.js'))), load = n => new Uint8Array(fs.readFileSync(path.join(OCR, 'out', n)));
  const own = await work(openKernels, Net, {kernels: load('kernels.wasm'), find: load('find.bin'), read: load('read.bin')}, () => new Promise(setImmediate));
  const check = (who, r) => {
    if (r.prints.join() !== own.prints.join()) throw new Error(`${who}: ответы не совпали с Node:\n${r.prints.join('\n')}\n${own.prints.join('\n')}`);
    for (const said of [r.spoiled, r.sum]) if (!/повреждён/.test(said)) throw new Error(`${who}: порча файла не замечена: ${said}`);
    console.log(`${who}: ответы те же до бита, открытие ${r.open.toFixed(0)} мс, ${Object.entries(r.times).map(([n, t]) => `${n} ${t.toFixed(0)}`).join(', ')} мс`);
  };
  check('Node', own);
  for (const kind of kinds) await open(kind, {'/ocr/': OCR}, async (page, version) => {
    const run = where => page.evaluate(async ({where, work}) => {
      const files = {};
      for (const [k, n] of [['kernels', 'kernels.wasm'], ['find', 'find.bin'], ['read', 'read.bin']]) files[k] = new Uint8Array(await (await fetch('/ocr/out/' + n)).arrayBuffer());
      const rest = `() => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); })`;
      if (where === 'page') {
        const m = await import('/ocr/net.js');
        return await (0, eval)(`(${work})`)(m.openKernels, m.Net, files, (0, eval)(rest));
      }
      const text = (await (await fetch('/ocr/net.js')).text()).replace(/^export /gm, '');
      const src = `${text}\nonmessage = e => (${work})(openKernels, Net, e.data, ${rest}).then(r => postMessage(r), e => postMessage({fault: String(e.stack || e)}));`;
      const w = new Worker(URL.createObjectURL(new Blob([src], {type: 'text/javascript'})));
      const r = await new Promise((ok, bad) => { w.onmessage = e => ok(e.data); w.onerror = e => bad(new Error(e.message)); w.postMessage(files); });
      w.terminate();
      if (r.fault) throw new Error(r.fault);
      return r;
    }, {where, work: String(work)});
    check(`${kind} ${version}, страница`, await run('page'));
    check(`${kind} ${version}, поток`, await run('worker'));
  });
})().catch(e => { console.error(e.message); process.exit(1); });
