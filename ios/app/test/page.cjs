// Невидимая страница мода без самого мода: его место занимает этот файл. Он просит посмотреть ролики, отдаёт файлы и слушает ответы.
// node page.cjs папка-с-роликами [chrome|webkit] [папка-с-кадрами для webkit]. Код 1 при любой ошибке.
const {chromium, webkit} = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const [folder, engine = 'chrome', frames = ''] = process.argv.slice(2), app = path.join(__dirname, '..'), ios = path.join(app, '..');
const find = part => fs.readdirSync(folder).find(n => n.includes(part)), sleep = ms => new Promise(done => setTimeout(done, ms));
const want = Object.fromEntries(fs.readFileSync(path.join(ios, 'test', 'want.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.trim().split('\t')));
const TYPES = {'.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm'}, SUBS = 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nПривет, это проверка субтитров\n';
const asked = [];
let bad = 0, all = 0, base = '';
const check = (name, ok, got = '') => { all++; if (!ok) bad++; console.log(`${ok ? 'да ' : 'НЕТ'} ${engine}: ${name}${ok ? '' : ` | ${got}`}`); };

const rolls = new Map();
const server = http.createServer(async (q, r) => {
  const url = new URL(q.url, 'http://x'), name = url.pathname.slice(1);
  if (name.startsWith('frame/')) {
    const [, size, n] = name.split('/'), [w, h] = size.split('x').map(Number), data = Buffer.alloc(w * h * 3 / 2);
    if (!rolls.has(size)) rolls.set(size, fs.openSync(path.join(frames, `${size}.yuv`), 'r'));
    fs.readSync(rolls.get(size), data, 0, data.length, Number(n) * data.length);
    return r.end(data);
  }
  if (name === 'robots.txt') return r.writeHead(200, {'content-type': 'text/plain'}).end('');
  if (name === 'load') {
    // Мод пробует адреса по очереди, здесь это делает сервер. gone: файла нет, dead: нет связи, slow: молчит.
    const what = JSON.parse(decodeURIComponent(url.search.slice(1))), entry = {...what, at: Date.now(), left: false};
    asked.push(entry);
    r.on('close', () => { entry.left = !r.writableFinished; });
    if (what.kind === 'text') return r.end(SUBS);
    const [kind, file] = what.urls[0].split(':');
    if (kind === 'gone') return r.writeHead(404).end(encodeURIComponent('no') && 'ответ 403');
    if (kind === 'dead') return r.writeHead(504).end('NetworkError');
    if (kind === 'slow') await sleep(6000);
    return fs.createReadStream(path.join(folder, file)).pipe(r);
  }
  const file = path.join(name === 'page.html' ? path.join(app, 'page') : path.join(app, 'out'), name);
  if (!fs.existsSync(file)) return r.writeHead(404).end();
  r.writeHead(200, {'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream'});
  fs.createReadStream(file).pipe(r);
});

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}`;
  const b = engine === 'webkit' ? await webkit.launch({executablePath: process.env.WEBKIT, headless: true}) : await chromium.launch({executablePath: process.env.CHROME, headless: true}), p = await b.newPage(), heard = [], log = [];
  p.on('pageerror', e => log.push(`[страница] ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/404|504/.test(m.text()) && log.push(`[консоль] ${m.text()}`));
  await p.exposeFunction('$native', m => { m = JSON.parse(m); if (m.t === 'say') log.push(m.text); else heard.push(m); });
  const decoder = engine === 'webkit' ? fs.readFileSync(path.join(ios, 'test', 'decoder.js'), 'utf8').replaceAll('https://www.tiktok.com', base) : '';
  await p.addInitScript({content: `window.webkit = {messageHandlers: {adskip: {postMessage: m => $native(JSON.stringify(m))}}};
${decoder}
${decoder && `window.Blob = class extends Blob { constructor(parts, o) { super(o?.type === 'text/javascript' ? [${JSON.stringify(decoder)}, ...parts] : parts, o); } };`}`});
  const until = async (test, ms) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) { const x = test(); if (x) return x; } return null; }, say = m => p.evaluate(m => $hear(m), m);
  const clip = (id, files, more = {}) => ({id, length: 0, files: files.map(u => ({urls: [u], size: 0})), paid: false, voice: [], link: `https://www.tiktok.com/@a/video/${id}`, ...more});
  await p.goto(`${base}/page.html`);
  check('страница открылась и сказала об этом', await until(() => heard.find(m => m.t === 'open'), 5000), JSON.stringify(heard));
  const first = find('dc4qdt'), names = engine === 'webkit' ? [] : ['dclcjk', 'dbrks1'], list = [clip('1', [`gone:${first}`, `file:${first}`], {voice: ['sub:1']}), ...names.map((n, i) => clip(String(i + 2), [`file:${find(n)}`]))];
  await say({t: 'want', light: false, list});
  const ready = await until(() => heard.find(m => m.t === 'ready'), 9000);
  check('поиск работает в своём потоке', ready?.place === 'в потоке', JSON.stringify(ready));
  for (const [i, n] of ['dc4qdt', ...names].entries()) {
    const m = await until(() => heard.findLast(m => m.t === 'clip' && m.id === String(i + 1) && m.over), 45_000), need = want[n].split(' ').flatMap(s => s.split('-').map(Number)), have = m?.found.flatMap(s => [s.start, s.end]) ?? [];
    check(`ролик ${n}: вставка там же, где в версии для Safari`, m && !m.failed && need.length === have.length && need.every((v, k) => Math.abs(v - have[k]) <= .12), `ждали ${need}, нашли ${have}, ${JSON.stringify(m)}`);
  }
  check('первый файл не отдали, взята запасная версия', heard.findLast(m => m.t === 'clip' && m.id === '1').source === 1);
  check('субтитры прочитаны', log.some(l => /ролик 1: фраз 1/.test(l)), log.filter(l => /фраз|субтитр/.test(l)).join('; '));
  // Ролик пролистали, пока файл ещё качался: качать дальше незачем.
  await say({t: 'want', light: false, list: [clip('8', [`slow:${first}`])]});
  const slow = await until(() => asked.find(a => a.urls[0].startsWith('slow')), 3000);
  await sleep(300);
  await say({t: 'want', light: false, list: []});
  check('ненужную загрузку бросает', slow && await until(() => slow.left, 1500));
  // Сеть пропала: неудача не должна считаться виной файла.
  await say({t: 'want', light: false, list: [clip('9', [`dead:${first}`])]});
  check('без связи пробует снова', await until(() => asked.filter(a => a.urls[0].startsWith('dead')).length > 2, 6000));
  check('без связи ролик не объявлен неудачным', !heard.some(m => m.t === 'clip' && m.id === '9' && m.failed));
  await say({t: 'report', n: 5, ms: 4000, ask: {clip: {id: '1', length: 10, paid: false, voice: ['sub:1'], link: 'https://www.tiktok.com/@a/video/1'}, refused: '', at: 3.5, what: 'реклама не пропустилась', skips: [[0, 6000, 6000]], undone: [], facts: 'iPhone, проверка', video: 'в отчёте', log: ['строка журнала']}});
  const told = await until(() => heard.find(m => m.t === 'reported'), 8000);
  check('отчёт собран со всеми частями', told?.n === 5 && ['Отчёт мода TikTok AdSkip для TikTok на iPhone', 'реклама не пропустилась', 'Пропущено: 0-6 с', 'iPhone, проверка', 'строка журнала', '--- Разбор ---', 'Надписи'].every(s => told.text.replace(/0\.0-6\.0/, '0-6').includes(s)), told?.text.slice(0, 600));
  await say({t: 'hide', on: true});
  await say({t: 'hide', on: false});
  await sleep(500);
  check('после возвращения из фона поток жив', !heard.some(m => m.t === 'fell'));
  const trouble = log.filter(l => /ошибка|внимание|\[страница\]|\[консоль\]/.test(l));
  check('в журнале нет ошибок', !trouble.length, trouble.slice(0, 6).join(' | '));
  console.log(`страница: ${all - bad} из ${all}`);
  if (bad) console.log(log.slice(-40).join('\n'));
  await b.close();
  server.close();
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
