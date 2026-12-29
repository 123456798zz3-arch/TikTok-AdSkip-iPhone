// Весь путь в браузере на настоящих файлах: кадры, чтение, поиск. node whole.cjs [-ort] [-engine=webkit] [-only=текст,текст] [-limit=секунд] [-want=файл] [-nets=папка с другими весами] папка
// Печатает по ролику, что нашёл и сколько работал. -want: сверить с записанным, код 1 при расхождении больше 0,12 с.
const {chromium, webkit} = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.startsWith('-')).map(a => a.slice(1).split('='))), folder = args.find(a => !a.startsWith('-')), ios = path.join(__dirname, '..');
const TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.html': 'text/html', '.json': 'application/json'};
const server = http.createServer((q, r) => {
  const url = decodeURIComponent(q.url.split('?')[0]), send = file => {
    if (!fs.existsSync(file)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream'});
    fs.createReadStream(file).pipe(r);
  };
  if (url === '/') { r.writeHead(200, {'content-type': 'text/html'}); return r.end('<!doctype html><meta charset="utf-8">'); }
  if (url.startsWith('/clip/')) return send(path.join(folder, path.basename(url)));
  if (url.startsWith('/ort/')) return send(path.join(process.env.ORT_WEB, path.basename(url)));
  if (opt.nets && url.startsWith('/ios/ocr/out/')) return send(path.join(opt.nets, path.basename(url)));
  if (url.startsWith('/mod/')) return send(path.join(ios, '..', url));
  if (url === '/ios/ocr/net.js' && 'ort' in opt) return send(path.join(ios, 'test', 'ort-net.js'));
  return send(path.join(ios, '..', url));
});
(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const b = opt.engine === 'webkit' ? await webkit.launch({executablePath: process.env.WEBKIT, headless: true}) : await chromium.launch({executablePath: process.env.CHROME, headless: true});
  const p = await b.newPage(), base = `http://127.0.0.1:${server.address().port}`;
  p.on('pageerror', e => console.log('ошибка страницы', e.message));
  p.on('console', m => m.type() === 'error' && console.log('консоль', m.text()));
  await p.goto(base + '/');
  await p.evaluate(async ort => {
    const {brain} = await import('/ios/src/brain.js'), {Eyes} = await import('/ios/src/eyes.js'), get = async u => new Uint8Array(await (await fetch(u)).arrayBuffer());
    const models = async () => ({...ort ? {kernels: null, find: await get('/mod/lib/models/find.onnx'), read: await get('/mod/lib/models/read.onnx')}
      : {kernels: await get('/ios/ocr/out/kernels.wasm'), find: await get('/ios/ocr/out/find.bin'), read: await get('/ios/ocr/out/read.bin')}, chars: await (await fetch('/mod/lib/models/chars.json')).json()});
    let hear;
    globalThis.log = (await import('/ios/src/log.js')).last; globalThis.told = 0;
    globalThis.ready = {};
    const answer = async m => {
      try { hear({t: 'got', n: m.n, data: await get(m.urls[0])}); } catch (e) { hear({t: 'got', n: m.n, lost: e.name}); }
    };
    brain({post: m => queueMicrotask(() => {
      if (m.t === 'say') return;
      if (m.t === 'file') answer(m);
      else if (m.t === 'clip' && m.over) ready[m.id]?.(m);
    }), hear: run => { hear = run; }}, new Eyes(models));
    globalThis.look = (name, length) => new Promise(done => {
      ready[name] = done;
      hear({t: 'want', light: false, list: [{id: name, length, files: [{urls: ['/clip/' + name], size: 0}], paid: false, voice: [], link: ''}]});
    });
  }, 'ort' in opt);
  const names = fs.readdirSync(folder).filter(n => n.endsWith('.mp4') && (!opt.only || opt.only.split(',').some(o => n.includes(o)))).sort((x, y) => fs.statSync(path.join(folder, x)).size - fs.statSync(path.join(folder, y)).size);
  const want = opt.want && Object.fromEntries(fs.readFileSync(opt.want, 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.trim().split('\t')));
  let good = 0;
  for (const n of names) {
    const since = Date.now(), m = await p.evaluate(([n, limit]) => Promise.race([look(n, 0), new Promise(done => setTimeout(done, limit * 1000, null))]), [n, Number(opt.limit ?? 40)]);
    console.log(['R', n, m ? m.found.map(s => `${s.start.toFixed(2)}-${s.end.toFixed(2)}`).join(' ') : 'НЕ УСПЕЛ', m?.failed ? 'сбой' : '', `${Date.now() - since} мс`].join('\t'));
    if (want) {
      const edges = t => (t ?? '').split(' ').filter(Boolean).flatMap(s => s.split('-').map(Number)), need = edges(want[Object.keys(want).find(k => n.includes(k))]), have = m ? m.found.flatMap(s => [s.start, s.end]) : [];
      const ok = need.length === have.length && need.every((v, i) => Math.abs(v - have[i]) <= .12) && !m?.failed;
      good += ok ? 1 : 0;
      if (!ok) console.log(`НЕТ ${n}: ждали ${need.join(' ')}`);
    }
    for (const l of await p.evaluate(() => { const all = log(), more = all.slice(told); told = all.length; return more; })) if ('v' in opt || /ошибка|сбой/.test(l)) console.log('  ', l);
  }
  if (want) {
    console.log(`поиск: ${good} из ${names.length}`);
    process.exitCode = good === names.length ? 0 : 1;
  }
  await b.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
