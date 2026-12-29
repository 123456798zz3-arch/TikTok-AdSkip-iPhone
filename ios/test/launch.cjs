// Запускает готовый скрипт на двойнике сайта так же, как приложение Userscripts: в отдельном мире расширения, через Function и без
// переменных страницы. Работает в Chrome и в WebKit, на котором сделан Safari.
const {chromium, webkit, selectors} = require('playwright'), {readFileSync} = require('node:fs'), {join} = require('node:path');
let count = 0;

/** В WebKit для Windows нет разбора видео: подставляем свой и в страницу, и в поток, текст которого скрипт собирает сам. */
const DECODER = readFileSync(join(__dirname, 'decoder.js'), 'utf8'), LEND = `${DECODER}
globalThis.Blob = class extends Blob {
  constructor(parts, o) {
    super(o?.type === 'text/javascript' ? [${JSON.stringify(DECODER)}, ...parts] : parts, o);
  }
};
`;

/** engine: chrome или webkit. script: файл .user.js. stand: из server.mjs. Ответ: {browser, page, world: выполнить код в мире скрипта}. */
async function launch({engine = 'chrome', script, stand, width = 390, height = 720, path = '/foryou', ua, before = ''}) {
  const kind = engine === 'webkit' ? webkit : chromium, name = `us${++count}`, text = readFileSync(script, 'utf8'), code = /\/\/ ==\/UserScript==([\s\S]*)/.exec(text)[1].trim();
  // Playwright пускает свои селекторы в отдельный мир. Запуск идёт через таймер: на время своего вызова он снимает запреты страницы сам.
  await selectors.register(name, {content: `({
    query(root, what) { return this.queryAll(root, what)[0]; },
    queryAll(root, what) {
      if (what === 'start') {
        if (!globalThis.$started) { globalThis.$started = 1; setTimeout(() => { ${engine === 'webkit' ? LEND : ''}${before}; Function('{GM,GM_info}', ${JSON.stringify(code)} + ' //# sourceURL=adskip.user.js')({GM: {}, GM_info: {scriptHandlerVersion: '4.8.6'}}); }, 0); }
        return [document.documentElement];
      }
      const box = document.createElement('div');
      try { box.textContent = JSON.stringify(eval(what) ?? null); } catch (e) { box.textContent = JSON.stringify('ОШИБКА ' + e.message); }
      return [box];
    }})`}, {contentScript: true});
  const browser = await kind.launch({executablePath: engine === 'webkit' ? process.env.WEBKIT : process.env.CHROME, headless: true, proxy: {server: stand.proxy, bypass: '<-loopback>'},
    args: engine === 'webkit' ? [] : ['--autoplay-policy=no-user-gesture-required', '--ignore-certificate-errors']});
  const context = await browser.newContext({ignoreHTTPSErrors: true, viewport: {width, height}, hasTouch: true, deviceScaleFactor: 2,
    userAgent: ua || 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Safari/605.1.15'});
  const page = await context.newPage(), trouble = [];
  page.on('pageerror', e => trouble.push(`страница: ${e.message}`));
  page.on('console', m => m.type() === 'error' && trouble.push(`консоль: ${m.text()}`));
  await page.goto('https://www.tiktok.com' + path);
  const world = async what => JSON.parse(await (await page.$(`${name}=${what}`)).textContent());
  await page.$(`${name}=start`);
  if (ua) {
    // Скрипт уводит телефон на другую страницу, и приложение запускает его там заново.
    await page.waitForURL(/robots\.txt/, {waitUntil: 'domcontentloaded', timeout: 5000});
    await page.$(`${name}=start`);
  }
  return {browser, page, trouble, world, close: () => browser.close()};
}
module.exports = {launch};
