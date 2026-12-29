// Общий помощник проверок: раздаёт файлы с 127.0.0.1 и открывает страницу в Chrome или WebKit без окна.
const fs = require('fs'), http = require('http'), path = require('path');
const {chromium, webkit} = require('playwright');

const MIME = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.wasm': 'application/wasm', '.json': 'application/json'};

/** folders: {"/имя/": "папка"}. Отдаёт только файлы из этих папок. */
function serve(folders) {
  const server = http.createServer((ask, res) => {
    const url = decodeURIComponent(new URL(ask.url, 'http://x').pathname);
    if (url === '/') return res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}).end('<!doctype html><meta charset="utf-8"><title>ocr</title>');
    if (url === '/favicon.ico') return res.writeHead(204).end();
    const key = Object.keys(folders).find(k => url.startsWith(k));
    const file = key && path.join(folders[key], path.normalize(url.slice(key.length)).replace(/^([/\\]|\.\.[/\\])+/, ''));
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end('нет файла');
    res.writeHead(200, {'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok, bad) => server.once('error', bad).listen(0, '127.0.0.1', () => ok({url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close()})));
}

/** Открывает страницу, выполняет work(page) и всегда закрывает браузер. */
async function open(kind, folders, work) {
  const site = await serve(folders);
  let browser;
  try {
    browser = await (kind === 'webkit' ? webkit : chromium).launch({executablePath: kind === 'webkit' ? process.env.WEBKIT : process.env.CHROME, headless: true, timeout: 40000});
    const page = await browser.newPage();
    page.on('pageerror', e => console.error(kind, 'ошибка страницы:', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error(kind, m.text()); });
    await page.goto(site.url);
    return await work(page, browser.version());
  } finally {
    if (browser) await browser.close();
    site.close();
  }
}

module.exports = {open, serve};
