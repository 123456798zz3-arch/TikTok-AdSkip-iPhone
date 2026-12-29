// Скорость: своё чтение против onnxruntime-web 1.31.1 из папки ORT_WEB, один поток. Запуск вручную, в test.sh не входит:
//   . ios/env.sh; "$NODE" ios/ocr/test/speed.cjs [chrome] [webkit] [node]
const fs = require('fs'), path = require('path'), {pathToFileURL} = require('url');
const {open} = require('./browser.cjs');
const OCR = path.join(__dirname, '..'), ORT = process.env.ORT_WEB;
const kinds = process.argv.slice(2).filter(a => /^(chrome|webkit|node)$/.test(a));

/** Работает и на странице, и в Node. nets: {find, read} с run(вход, h, w). Возвращает лучшее и среднее время. */
async function measure(nets, sizes, times) {
  const out = {};
  for (const [name, h, w] of sizes) {
    const x = Float32Array.from({length: 3 * h * w}, (_, i) => Math.sin(i * .7) * 1.3), all = [];
    for (let i = 0; i < times; i++) { const t = performance.now(); await nets[name](x, h, w); all.push(performance.now() - t); }
    const first = all[0];
    all.sort((a, b) => a - b);
    out[`${name} ${h}x${w}`] = [first, all[0], all[times >> 1]].map(v => +v.toFixed(1));
  }
  return out;
}
const SIZES = [['find', 576, 320], ['read', 48, 320], ['read', 48, 720], ['read', 48, 144]];
const show = (who, rounds) => {
  for (const key of Object.keys(rounds[0])) {
    const v = rounds.map(r => r[key]);
    console.log(`  ${who} ${key}: первый ${v[0][0]}, лучший ${Math.min(...v.map(x => x[1]))}, средний ${v.map(x => x[2]).sort((a, b) => a - b)[v.length >> 1]} мс`);
  }
};

(async () => {
  if (kinds.includes('node') || !kinds.length) {
    const {openKernels, Net} = await import(pathToFileURL(path.join(OCR, 'net.js')));
    const t = performance.now(), k = await openKernels(fs.readFileSync(path.join(OCR, 'out/kernels.wasm')));
    const [a, b] = [await Net.open(k, fs.readFileSync(path.join(OCR, 'out/find.bin'))), await Net.open(k, fs.readFileSync(path.join(OCR, 'out/read.bin')))];
    console.log(`Node ${process.version}: обе сети открыты за ${(performance.now() - t).toFixed(0)} мс`);
    const nets = {find: (x, h, w) => a.run(x, h, w), read: (x, h, w) => b.run(x, h, w)}, rounds = [];
    for (let i = 0; i < 3; i++) rounds.push(await measure(nets, SIZES, 15));
    show('своё', rounds);
  }
  for (const kind of ['chrome', 'webkit']) if (kinds.includes(kind) || !kinds.length) await open(kind, {'/ocr/': OCR, '/ort/': ORT}, async (page, version) => {
    const rounds = {own: [], ort: []};
    const opened = await page.evaluate(async ({both}) => {
      const get = async n => new Uint8Array(await (await fetch(n)).arrayBuffer()), {openKernels, Net} = await import('/ocr/net.js');
      const files = [await get('/ocr/out/kernels.wasm'), await get('/ocr/out/find.bin'), await get('/ocr/out/read.bin')];
      let t = performance.now();
      const k = await openKernels(files[0]), a = await Net.open(k, files[1]), b = await Net.open(k, files[2]), own = performance.now() - t;
      globalThis.own = {find: (x, h, w) => a.run(x, h, w), read: (x, h, w) => b.run(x, h, w)};
      if (!both) return {own};
      await new Promise((ok, bad) => document.head.append(Object.assign(document.createElement('script'), {src: '/ort/ort.wasm.min.js', onload: ok, onerror: bad})));
      Object.assign(ort.env.wasm, {numThreads: 1, wasmPaths: '/ort/'});
      ort.env.logLevel = 'error';
      const o = {executionProviders: ['wasm'], logSeverityLevel: 3}, nets = [await get('/ort/find.onnx'), await get('/ort/read.onnx')];
      t = performance.now();
      const s = [await ort.InferenceSession.create(nets[0], o), await ort.InferenceSession.create(nets[1], o)];
      const run = s => async (x, h, w) => (await s.run({[s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, h, w])}))[s.outputNames[0]].data;
      globalThis.other = {find: run(s[0]), read: run(s[1])};
      return {own, ort: performance.now() - t};
    }, {both: kind === 'chrome'});
    console.log(`${kind} ${version}: открыты за`, Object.entries(opened).map(([n, v]) => `${n} ${v.toFixed(0)} мс`).join(', '));
    // По очереди: посторонняя нагрузка на компьютер достаётся обоим поровну.
    for (let i = 0; i < 3; i++) for (const who of kind === 'chrome' ? ['own', 'ort'] : ['own']) {
      rounds[who].push(await page.evaluate(`(${measure})(${who === 'own' ? 'own' : 'other'}, ${JSON.stringify(SIZES)}, 12)`));
    }
    for (const who in rounds) if (rounds[who].length) show(who === 'own' ? 'своё' : 'onnxruntime', rounds[who]);
  });
})().catch(e => { console.error(e); process.exit(1); });
