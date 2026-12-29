// Запуск скрипта в WebKit, на котором сделан Safari: потоки, сети, поиск вставки, есть ли ошибки. Показывать ролики WebKit для
// Windows не умеет, поэтому перемотку проверяет feed.cjs в Chrome.
// node hello.cjs скрипт.user.js папка-с-роликами папка-для-ключей папка-с-кадрами [webkit|chrome] [снимок.png|-] [alone: без потоков] [phone: Safari назвался айфоном]
const {launch} = require('./launch.cjs'), fs = require('node:fs'), path = require('node:path');
(async () => {
  const {serve} = await import('./server.mjs'), [script, folder, temp, frames, engine = 'webkit', picture = '-', ...more] = process.argv.slice(2), alone = more.includes('alone'), phone = more.includes('phone');
  const clips = Array.from({length: phone ? 4 : 1}, () => ({path: path.join(folder, fs.readdirSync(folder).find(n => n.includes('dc4qdt'))), length: 10, width: 464, height: 848}));
  const stand = await serve({clips, layout: 'b', temp, frames, alone}), s = await launch({engine, script, stand, ua: phone && 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'}), log = () => s.world('globalThis.$adskipLog?.() ?? []');
  let lines = [];
  for (const end = Date.now() + 40_000; Date.now() < end; await s.page.waitForTimeout(300)) {
    lines = await log();
    if (lines.some(l => /всё \d+/.test(l))) break;
  }
  if (phone) {
    // Первые два ролика лежат в самой странице, а данные третьего скрипт спрашивает сам. Айфону сайт ответил бы иначе.
    await s.page.evaluate(() => document.querySelectorAll('article')[2].scrollIntoView({behavior: 'instant'}));
    for (const end = Date.now() + 5000; Date.now() < end; await s.page.waitForTimeout(100)) {
      lines = await log();
      if (lines.filter(l => /данные ролика за/.test(l)).length > 1) break;
    }
  }
  if (picture !== '-') await s.page.screenshot({path: picture});
  const found = lines.find(l => /всё \d+/.test(l)) ?? '', ok = alone === lines.some(l => /на странице/.test(l)) && /вставок 1/.test(found) && /\[-?0\.0\d-6\.0\d/.test(found) && (!phone || lines.filter(l => /данные ролика за/.test(l)).length > 1 && !lines.some(l => /ошибка. данные/.test(l)));
  console.log(`${ok ? 'да ' : 'НЕТ'} ${engine}${alone ? ' без потоков' : ''}${phone ? ' с именем iPhone' : ''}: вставка 0-6 с найдена`);
  console.log(lines.join('\n'));
  if (phone) console.log(JSON.stringify(await s.page.evaluate(() => [location.pathname, navigator.userAgent.slice(12, 30), navigator.platform, document.querySelectorAll('article').length, document.querySelector('meta[http-equiv]')?.content.slice(0, 60)])), stand.asked.filter(a => /iPhone/.test(a.agent) && !/robots/.test(a.path)).map(a => a.path).join(' '));
  // Без потоков запрет на них виден и в журнале страницы: так и задумано.
  const strange = s.trouble.filter(t => !/404/.test(t) && !(alone && /worker-src/.test(t)));
  if (strange.length) console.log(strange.slice(0, 8).join('\n'));
  await s.close();
  stand.close();
  process.exitCode = ok && !strange.length ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
