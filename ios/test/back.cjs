// Safari свернули и открыли снова: живые потоки остаются, а вместо умерших молча поиск продолжается на странице.
// node back.cjs скрипт.user.js папка-с-роликами папка-для-ключей. Работает в Chrome, полминуты.
const {launch} = require('./launch.cjs'), path = require('node:path'), {readdirSync} = require('node:fs');
// Поток умирает по радио: так же тихо, как когда его убирает система. Роль он узнаёт из первого сообщения.
const DEATH = `let part = ''; addEventListener('message', e => { part ||= e.data?.role ?? ''; }); const radio = new BroadcastChannel('death'); radio.onmessage = e => { if (e.data === part) self.close(); };`;
const BEFORE = `globalThis.Blob = class extends Blob { constructor(parts, o) { super(o?.type === 'text/javascript' ? [${JSON.stringify(`{${DEATH}}\n`)}, ...parts] : parts, o); } };
  let away = false; Object.defineProperty(document, 'hidden', {get: () => away, configurable: true});
  globalThis.go = on => { away = on; document.dispatchEvent(new Event('visibilitychange')); return true; };
  globalThis.kill = part => { new BroadcastChannel('death').postMessage(part); return true; };`;
(async () => {
  const {serve} = await import('./server.mjs'), [script, folder, temp] = process.argv.slice(2), file = path.join(folder, readdirSync(folder).find(n => n.includes('dbrks1')));
  let good = 0, all = 0;
  const run = async (title, part) => {
    const stand = await serve({layout: 'a', temp, clips: [{path: file, length: 21.57, width: 464, height: 848}]}), s = await launch({script, stand, before: BEFORE}), {page} = s;
    const check = (what, ok, more = '') => { all++; good += ok ? 1 : 0; console.log(`${ok ? 'да ' : 'НЕТ'} ${title}: ${what} ${more}`); };
    const log = () => s.world('globalThis.$adskipLog?.() ?? []'), line = async (what, ms) => { for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(100)) { const l = (await log()).find(l => what.test(l)); if (l) return l; } return ''; };
    try {
      check('потоки готовы', await line(/потоки готовы/, 9000));
      await page.waitForTimeout(700);
      await s.world('go(true)');
      if (part) await s.world(`kill('${part}')`);
      // В фоне дольше, чем поиск согласен ждать молчащий поток.
      await page.waitForTimeout(part ? 1000 : 9000);
      await s.world('go(false)');
      const since = Date.now();
      if (part) check('гибель потока замечена', await line(/не вернулся из фона, поиск пойдёт на странице/, 10_000));
      const found = await line(/всё \d+/, 25_000);
      check('реклама найдена', /вставок 1.*\[8\.5\d-12\.4/.test(found), found.slice(13, 150));
      if (!part) {
        await page.waitForTimeout(Math.max(0, since + 8600 - Date.now()));
        check('живые потоки остались', !(await log()).some(l => /на странице/.test(l)));
      }
    } catch (e) {
      check('проверка упала', false, String(e).slice(0, 200));
    }
    const strange = s.trouble.filter(t => !/404/.test(t));
    if (strange.length) check('ошибок нет', false, strange.slice(0, 3).join('; '));
    await s.close();
    stand.close();
  };
  await Promise.all([run('потоки живы'), run('умер поиск', 'brain'), run('умерло чтение', 'eyes')]);
  console.log(`возвращение из фона: ${good} из ${all}`);
  process.exitCode = good === all ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
