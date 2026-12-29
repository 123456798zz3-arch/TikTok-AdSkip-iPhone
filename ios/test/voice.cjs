// Звук под запретом Safari (ban.js) на двойнике сайта: node voice.cjs скрипт.user.js папка-с-роликами папка-для-ключей. Работает в Chrome.
const {launch} = require('./launch.cjs'), path = require('node:path'), {readFileSync, readdirSync} = require('node:fs');
const NAMES = ['v14044g50000dbrks1vog65q5nt8ubtg', 'v14044g50000dc4qdtfog65g8sof0120', 'v1c044g50000dclcjkfog65s7dtrkkgg'], BAN = readFileSync(path.join(__dirname, 'ban.js'), 'utf8');
(async () => {
  const {serve} = await import('./server.mjs'), [script, folder, temp] = process.argv.slice(2), have = readdirSync(folder), file = name => path.join(folder, have.find(f => f.startsWith(name.slice(0, 18))));
  // Обычные ролики по кругу, четвёртые фотографии с музыкой.
  const clips = Array.from({length: 8}, (_, i) => i === 3 ? {kind: 'photo', length: 0} : {path: file(NAMES[i % 3]), length: 10, width: 464, height: 848});
  let good = 0, all = 0;
  const run = async (title, before, steps) => {
    const stand = await serve({layout: 'a', temp, clips}), s = await launch({script, stand, before: before + BAN}), {page} = s;
    const check = (what, ok, more = '') => { all++; good += ok ? 1 : 0; console.log(`${ok ? 'да ' : 'НЕТ'} ${title}: ${what} ${more ?? ''}`); };
    const until = async (run, ms = 1500) => { for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(40)) { const v = await run(); if (v) return v; } return null; };
    /** Ролик i: играет, со звуком, сколько раз вставал. */
    const state = i => page.evaluate(i => { const v = document.querySelectorAll('article')[i].querySelector('[id^=xgwrapper] video, audio'); return v && {goes: !v.paused && v.currentTime > 0, loud: !v.muted}; }, i);
    const pill = () => page.evaluate(() => { const r = document.querySelector('#adskip-ui')?.shadowRoot.querySelector('.voice')?.getBoundingClientRect(); return r ? [r.x + r.width / 2, r.y + r.height / 2] : null; });
    const loud = i => until(async () => { const v = await state(i); return v?.goes && v.loud; }), mute = i => until(async () => { const v = await state(i); return v?.goes && !v.loud; });
    const flip = async i => { await page.evaluate(i => document.querySelectorAll('article')[i].scrollIntoView({behavior: 'instant'}), i); await page.waitForTimeout(300); };
    const site = async i => { const b = await page.evaluate(i => { const r = document.querySelectorAll('article')[i].querySelector('[data-key-interaction] button').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); await page.touchscreen.tap(...b); };
    await until(pill, 5000);
    await steps({check, until, state, pill, loud, mute, flip, site, page, tap: async () => page.touchscreen.tap(...await until(pill))}).catch(e => check('проверка упала', false, String(e).slice(0, 200)));
    const log = await s.world('globalThis.$adskipLog?.() ?? []'), denied = log.filter(l => /звук/.test(l) && !/страница/.test(l));
    if (denied.length) console.log(`    журнал: ${denied.map(l => l.slice(13)).join('; ')}`);
    await s.close();
    stand.close();
  };
  await Promise.all([
    run('как сейчас', '', async t => {
      t.check('до нажатия тихо, кнопка видна', await t.mute(0) && await t.pill());
      await t.tap();
      t.check('нажатие включает звук', await t.loud(0) && !await t.pill());
      await t.page.waitForTimeout(1200);
      for (const i of [1, 2, 3, 4, 5, 4, 3, 2]) {
        await t.flip(i);
        t.check(`карточка ${i + 1}: играет со звуком, кнопки нет`, await t.loud(i) && !await t.pill());
        await t.page.waitForTimeout(1100);
      }
      await t.site(2);
      await t.page.waitForTimeout(150);
      await t.site(2);
      t.check('кнопка сайта выключает звук', await t.mute(2) && await t.until(t.pill));
      await t.flip(1);
      t.check('и следующий ролик тихий', await t.mute(1) && await t.until(t.pill));
    }),
    run('без правила о конце', 'globalThis.BAN_ENDED = false;', async t => {
      await t.tap();
      t.check('нажатие включает звук', await t.loud(0));
      await t.page.waitForTimeout(300);
      await t.flip(1);
      t.check('соседний плеер разрешён тем же нажатием', await t.loud(1));
      await t.flip(2);
      t.check('новый плеер не встаёт, играет тихо, кнопка снова видна', await t.mute(2) && await t.until(t.pill));
      const stops = await t.page.evaluate(() => stand.log.filter(([type, i]) => type === 'pause' && i === 2).length);
      t.check('остановок не больше одной', stops <= 1, stops);
      await t.tap();
      t.check('повторное нажатие помогает', await t.loud(2) && !await t.pill());
    }),
    run('пролистали сразу', '', async t => {
      await t.tap();
      await t.loud(0);
      for (const i of [1, 2, 1, 2, 4, 5, 6]) await t.page.evaluate(i => document.querySelectorAll('article')[i].scrollIntoView({behavior: 'instant'}), i).then(() => t.page.waitForTimeout(110 + i * 13));
      t.check('после быстрых листаний звук остался', await t.loud(6) && !await t.pill());
      const others = await t.page.evaluate(() => [...document.querySelectorAll('article')].flatMap((c, i) => { const v = c.querySelector('[id^=xgwrapper] video, audio'); return v && !v.paused ? [i] : []; }));
      t.check('играет только ролик на экране', others.join() === '6', others.join());
    }),
  ]);
  console.log(`звук: ${good} из ${all}`);
  process.exitCode = good === all ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
