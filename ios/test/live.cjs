// Готовый скрипт на настоящем сайте, гостем: видит ли ролик, скачивается ли файл, что нашёл поиск. Окна сайта не трогаем и ничего не
// нажимаем. Одна загрузка страницы за запуск. node live.cjs скрипт.user.js снимок.png [секунд] [путь]
const {chromium} = require('playwright'), {readFileSync} = require('node:fs');
(async () => {
  const [script, picture, seconds = '25', path = '/foryou'] = process.argv.slice(2), code = /\/\/ ==\/UserScript==([\s\S]*)/.exec(readFileSync(script, 'utf8'))[1].trim();
  const b = await chromium.launch({executablePath: process.env.CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required']});
  const c = await b.newContext({viewport: {width: 390, height: 720}, hasTouch: true, deviceScaleFactor: 2, locale: 'ru-RU', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Safari/605.1.15'});
  const p = await c.newPage(), trouble = {};
  p.on('pageerror', e => { const k = String(e.message).replace(/https?:\S+/g, '<адрес>').slice(0, 120); trouble[k] = (trouble[k] ?? 0) + 1; });
  await p.goto('https://www.tiktok.com' + path, {waitUntil: 'domcontentloaded', timeout: 30_000});
  const world = (await (await c.newCDPSession(p)).send('Page.getFrameTree')).frameTree.frame.id, cdp = await c.newCDPSession(p);
  const {executionContextId: contextId} = await cdp.send('Page.createIsolatedWorld', {frameId: world, worldName: 'userscripts'});
  const run = async expression => (await cdp.send('Runtime.evaluate', {contextId, returnByValue: true, expression})).result.value;
  // Через таймер: на время своего вызова отладчик снимает запреты страницы сам.
  await run(`setTimeout(() => Function('{GM,GM_info}', ${JSON.stringify(code)} + ' //# sourceURL=adskip.user.js')({GM: {}, GM_info: {scriptHandlerVersion: '4.8.6'}}), 0); 1`);
  await p.waitForTimeout(Number(seconds) * 1000);
  await p.screenshot({path: picture});
  console.log((await run('globalThis.$adskipLog?.() ?? []')).join('\n'));
  console.log(JSON.stringify(await p.evaluate(() => ({путь: location.pathname, карточек: document.querySelectorAll('article').length, ролики: [...document.querySelectorAll('[id^=xgwrapper-] video')].map(v => [v.paused, v.muted, +v.currentTime.toFixed(1), v.duration]), вид: document.documentElement.getAttribute('data-ads'), окна: ['#login-modal', '#app[inert]', '.captcha-verify-container'].filter(s => document.querySelector(s))}))));
  console.log('ошибки страницы', JSON.stringify(trouble).slice(0, 600));
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
