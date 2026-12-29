// Что видит человек, когда всё идёт не так: телефонная страница, текстовая страница без скрипта, нет сети, вход, старый Safari.
// node paths.cjs скрипт.user.js папка-для-ключей. Работает в WebKit: Chrome не даёт скрипту сменить имя браузера в запросе.
const {webkit, selectors} = require('playwright'), {readFileSync} = require('node:fs');
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Mobile/15E148 Safari/604.1';
(async () => {
  const {serve} = await import('./server.mjs'), [script, temp] = process.argv.slice(2), code = /\/\/ ==\/UserScript==([\s\S]*)/.exec(readFileSync(script, 'utf8'))[1].trim();
  await selectors.register('us', {content: `({query(r, w) { return this.queryAll(r, w)[0]; }, queryAll(r, w) {
    if (w.startsWith('start')) { if (w === 'start new') globalThis.VideoDecoder ??= class { static async isConfigSupported() { return {supported: false}; } };
      if (!globalThis.$go) { globalThis.$go = 1; setTimeout(() => Function('{GM,GM_info}', ${JSON.stringify(code)} + ' //# sourceURL=adskip.user.js')({GM: {}, GM_info: {scriptHandlerVersion: '4.8.6'}}), 0); } return [document.documentElement]; }
    const d = document.createElement('div'); d.textContent = JSON.stringify(eval(w) ?? null); return [d]; }})`}, {contentScript: true});
  const b = await webkit.launch({executablePath: process.env.WEBKIT, headless: true}), stand = await serve({clips: [], layout: 'b', temp});
  let good = 0, all = 0;
  const check = (what, ok, more = '') => { all++; good += ok ? 1 : 0; console.log(`${ok ? 'да ' : 'НЕТ'} ${what} ${more ?? ''}`); };
  const open = async path => {
    const c = await b.newContext({ignoreHTTPSErrors: true, proxy: {server: stand.proxy}, userAgent: PHONE, viewport: {width: 390, height: 664}, hasTouch: true}), p = await c.newPage();
    await p.goto('https://www.tiktok.com' + path, {waitUntil: 'domcontentloaded'});
    const text = () => p.evaluate(() => document.querySelector('#adskip-ui')?.shadowRoot.querySelector('.all').innerText.replace(/\s+/g, ' ') ?? '');
    const press = async what => await p.waitForTimeout(450) ?? p.evaluate(what => { const e = [...document.querySelector('#adskip-ui').shadowRoot.querySelectorAll('button')].find(e => e.innerText.includes(what)); e?.click(); return Boolean(e); }, what);
    const until = async (run, ms = 4000) => { for (const end = Date.now() + ms; Date.now() < end; await p.waitForTimeout(50)) { const v = await run().catch(() => null); if (v) return v; } return null; };
    return {p, c, text, press, until, start: (kind = 'start new') => p.$('us=' + kind), at: path => until(async () => new URL(p.url()).pathname === path && await p.evaluate(() => document.readyState !== 'loading')), says: (what, ms) => until(async () => { const t = await text(); return what.test(t) && t; }, ms)};
  };
  const tests = [
    async () => {
      const s = await open('/foryou');
      await s.start();
      check('телефонная страница: уходим на текстовую', await s.at('/robots.txt'));
      await s.start('start');
      check('старый Safari: просим обновить iOS', await s.says(/Обнови iOS/), await s.text());
      check('адрес вернулся', new URL(s.p.url()).pathname === '/foryou');
      await s.c.close();
    },
    async () => {
      // На текстовой странице приложение скрипт не запустило: человек возвращается сам, второй раз и третий.
      const s = await open('/foryou');
      for (let i = 0; i < 2; i++) {
        await s.start();
        await s.at('/robots.txt');
        await s.p.goto('https://www.tiktok.com/foryou', {waitUntil: 'domcontentloaded'});
      }
      await s.start();
      check('застряли дважды: объясняем, что включить', await s.says(/Включи версию для компьютера.*обнови страницу/), await s.text());
      await s.c.close();
    },
    async () => {
      const s = await open('/login');
      await s.start();
      await s.p.waitForTimeout(500);
      check('вход не трогаем', new URL(s.p.url()).pathname === '/login' && await s.text() === '');
      const l = await open('/legal/page');
      await l.start();
      await l.p.waitForTimeout(500);
      check('посторонние страницы не трогаем', new URL(l.p.url()).pathname === '/legal/page' && await l.text() === '');
      await s.c.close();
      await l.c.close();
    },
  ];
  await Promise.all(tests.map(t => t().catch(e => check('проверка упала', false, String(e).slice(0, 300)))));
  stand.down = true;
  const s = await open('/foryou');
  await s.start();
  await s.at('/robots.txt');
  await s.start();
  check('сети нет: предлагаем повторить', await s.says(/TikTok не открылся.*Попробовать ещё раз/), await s.text());
  stand.down = false;
  await s.press('Открыть обычный сайт');
  check('обычный сайт по просьбе', await s.at('/foryou'));
  await s.start();
  check('на нём напоминаем, что пропуска нет', await s.says(/Реклама не пропускается Включить/), await s.text());
  await s.press('Включить');
  await s.at('/robots.txt');
  await s.start();
  check('и включаем обратно', await s.says(/Пропуск рекламы включён/, 9000), await s.text());
  console.log(`пути: ${good} из ${all}`);
  await b.close();
  stand.close();
  process.exitCode = good === all ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
