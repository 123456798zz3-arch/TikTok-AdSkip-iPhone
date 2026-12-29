// Общее для проверок в браузере: сервер на 127.0.0.1 (WebCodecs нужен безопасный адрес), страница и несколько Worker.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const {chromium, webkit} = require('playwright');

const HOME = path.join(__dirname, '..');

/** Выходит с кодом 1, если что-то не так. Сначала дописывает вывод. */
exports.leave = bad => process.stdout.write('', () => process.exit(bad ? 1 : 0));

/** roots: какая папка стоит за первым словом адреса. */
exports.open = async ({kind = 'chrome', data, args = [], page = 'http://127.0.0.1/'} = {}) => {
  const server = http.createServer((q, r) => {
    const [, root, ...rest] = decodeURIComponent(new URL(q.url, page).pathname).split('/');
    const base = {clips: path.join(data, 'c'), ref: path.join(data, 'ref'), video: HOME}[root];
    if (!root) {
      r.setHeader('content-type', 'text/html; charset=utf-8');
      r.end('<!doctype html><meta charset=utf-8><title>кадры</title>');
      return;
    }
    const file = base && path.join(base, ...rest);
    if (!file || !file.startsWith(base) || !fs.existsSync(file)) {
      r.statusCode = 404;
      r.end();
      return;
    }
    r.setHeader('content-type', file.endsWith('.js') ? 'text/javascript; charset=utf-8' : file.endsWith('.json') ? 'application/json' : 'application/octet-stream');
    fs.createReadStream(file).pipe(r);
  });
  await new Promise(ready => server.listen(0, '127.0.0.1', ready));
  const browser = await (kind === 'chrome' ? chromium : webkit).launch({executablePath: kind === 'chrome' ? process.env.CHROME : process.env.WEBKIT, headless: true, args});
  const tab = await browser.newPage();
  tab.on('pageerror', e => console.error('страница:', e.message));
  // Сюда же Chrome жалуется на кадры, которые забыли закрыть.
  tab.on('console', m => { if (['warning', 'error'].includes(m.type()) && !m.location().url.endsWith('favicon.ico')) console.error('браузер:', m.text()); });
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  return {
    tab,
    /** Вызывает функцию проверки в Worker или прямо в странице. */
    call: (file, call, args = [], where = 'worker') => tab.evaluate(async ({file, call, args, where}) => {
      if (where === 'page') return (await import(file))[call](...args);
      const worker = new Worker('/video/test/worker.js', {type: 'module'});
      try {
        return await new Promise((done, fail) => {
          worker.onmessage = ({data}) => 'error' in data ? fail(new Error(data.error)) : done(data.value);
          worker.onerror = e => fail(new Error('Worker: ' + e.message));
          worker.postMessage({file, call, args});
        });
      } finally {
        worker.terminate();
      }
    }, {file: `/video/test/${file}`, call, args, where}),
    async close() {
      // Изредка Chrome закрывается полминуты. Проверки уже кончились, а при выходе из программы он завершится всё равно.
      await Promise.race([browser.close(), new Promise(go => setTimeout(go, 3000))]);
      server.close();
    },
  };
};
