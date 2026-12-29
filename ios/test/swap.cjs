// Настоящий сайт, гостем, под именем iPhone в WebKit: сам ли скрипт открывает страницу для компьютера, и работает ли она под
// правилами безопасности сайта. Окна сайта не трогаем и ничего не нажимаем. Одна загрузка за запуск.
// node swap.cjs скрипт.user.js снимок.png [секунд] [путь]. Вместо скрипта «-»: та же страница как на компьютере, без нас, для сравнения.
// Разбора видео в WebKit для Windows нет: он только объявлен. Показывает видео он плеером Windows, без куки и
// адреса страницы. Кого сайт уже знает, тому нужны оба: тогда на снимке «Не удается воспроизвести видео», у ролика ошибка 4. Без нас то же самое.
const {webkit, selectors} = require('playwright'), {readFileSync} = require('node:fs');
(async () => {
  const [script, picture, seconds = '12', path = '/foryou'] = process.argv.slice(2), plain = script === '-', code = plain ? '' : /\/\/ ==\/UserScript==([\s\S]*)/.exec(readFileSync(script, 'utf8'))[1].trim();
  await selectors.register('us', {content: `({query(r, w) { return this.queryAll(r, w)[0]; }, queryAll(r, w) {
    if (w === 'start') { setTimeout(() => { globalThis.VideoDecoder ??= class { static async isConfigSupported() { return {supported: false}; } };
      Function('{GM,GM_info}', ${JSON.stringify(code)} + ' //# sourceURL=adskip.user.js')({GM: {}, GM_info: {scriptHandlerVersion: '4.8.6'}}); }, 0); return [document.documentElement]; }
    const d = document.createElement('div'); d.textContent = JSON.stringify(eval(w) ?? null); return [d]; }})`}, {contentScript: true});
  const b = await webkit.launch({executablePath: process.env.WEBKIT, headless: true}), since = Date.now();
  const c = await b.newContext({viewport: {width: 390, height: 664}, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'ru-RU', userAgent: plain ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Safari/605.1.15' : 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Mobile/15E148 Safari/604.1'});
  const p = await c.newPage(), trouble = {}, answers = {};
  const count = (to, k) => { to[k] = (to[k] ?? 0) + 1; };
  let over = false;
  p.on('pageerror', e => over || count(trouble, 'ошибка ' + String(e.message).replace(/https?:\S+/g, '<адрес>').slice(0, 110)));
  p.on('console', m => /Content Security|Refused/.test(m.text()) && count(trouble, m.text().replace(/https?:\/\/([^/\s]+)\S*/g, '$1').slice(0, 170)));
  p.on('response', r => { const u = new URL(r.url()); if (u.host === 'www.tiktok.com' && u.pathname.startsWith('/api/')) count(answers, `${r.status()} ${u.pathname}`); });
  await p.goto('https://www.tiktok.com' + path, {waitUntil: 'domcontentloaded', timeout: 30_000});
  if (plain) {
    await p.waitForTimeout(Number(seconds) * 1000 + 6000);
    await p.screenshot({path: picture});
    over = true;
    console.log('ответы', JSON.stringify(answers).slice(0, 900));
    console.log('непорядок', JSON.stringify(trouble, null, 1).slice(0, 2500));
    await b.close();
    return;
  }
  await p.$('us=start');
  await p.waitForURL(/robots\.txt/, {waitUntil: 'domcontentloaded', timeout: 10_000});
  await p.$('us=start');
  await p.waitForFunction(() => document.querySelector('#adskip-bar'), null, {timeout: 15_000});
  console.log(`страница для компьютера через ${Date.now() - since} мс от начала`);
  await p.waitForTimeout(Number(seconds) * 1000);
  // Какие данные ролика сайт отдаёт по нашему запросу и какие отдал бы айфону.
  await p.$(`us=(() => { const all = document.querySelectorAll('[id^=xgwrapper-]'), id = (all[1] ?? all[0])?.id.split('-').pop(), ask = async headers => { const t = await (await fetch('/@/video/' + id, {headers, credentials: 'include'})).text(); return ['webapp.video-detail', 'webapp.reflow.video.detail', 'bitrateInfo'].filter(k => t.includes('"' + k + '"')); };
    globalThis.$both = 'ждём'; Promise.all([ask({'User-Agent': navigator.userAgent.replace(/\\(.*?\\)/, '(Macintosh; Intel Mac OS X 10_15_7)').replace(/ Mobile\\S*/, '')}), ask({})]).then(r => { globalThis.$both = r; }, e => { globalThis.$both = String(e); }); })()`);
  await p.waitForTimeout(3000);
  console.log('данные ролика: как компьютеру и как айфону', await (await p.$('us=globalThis.$both')).textContent());
  await p.screenshot({path: picture});
  console.log(JSON.parse(await (await p.$('us=globalThis.$adskipLog?.() ?? []')).textContent()).join('\n'));
  console.log(JSON.stringify(await p.evaluate(() => ({путь: location.pathname, имя: navigator.userAgent.slice(12, 23), платформа: navigator.platform, карточек: document.querySelectorAll('article').length, ролики: [...document.querySelectorAll('[id^=xgwrapper-] video')].map(v => [v.paused, v.muted, v.playsInline, +v.currentTime.toFixed(1), v.duration, v.error?.code ?? 'цел']), вид: document.documentElement.getAttribute('data-ads'), правила: document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content.length, окна: ['#login-modal', '#app[inert]', '.captcha-verify-container'].filter(s => document.querySelector(s))}))));
  // Всё, что оборвётся при закрытии, не наше дело.
  over = true;
  console.log('ответы', JSON.stringify(answers).slice(0, 900));
  console.log('непорядок', JSON.stringify(trouble, null, 1).slice(0, 2500));
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
