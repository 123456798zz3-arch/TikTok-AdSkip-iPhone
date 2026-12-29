// Готовый скрипт на двойнике сайта: пропуск в ролике, «Вернуть», листание, эфиры и реклама TikTok, счётчик, сохранение, окно входа.
// node feed.cjs скрипт.user.js папка-с-роликами папка-для-ключей [chrome|webkit] [a|b] [снимок.png]
const {launch} = require('./launch.cjs'), path = require('node:path');
const CLIPS = [
  {name: 'v14044g50000dbrks1vog65q5nt8ubtg', length: 21.57, from: 8.53, to: 12.4}, {name: 'v14044g50000dc4qdtfog65g8sof0120', length: 10.03, from: 0, to: 6}, {kind: 'live', length: 0}, {kind: 'ad', name: 'v12044gd0000dce2chnog65v5ofomig0', length: 7.13},
  {name: 'v1c044g50000dclcjkfog65s7dtrkkgg', length: 9.83, from: 0, to: 5.83}, {kind: 'photo', length: 0}];
(async () => {
  const {serve} = await import('./server.mjs'), {readdirSync, writeFileSync} = require('node:fs'), [script, folder, temp, engine = 'chrome', layout = 'a', picture] = process.argv.slice(2), have = readdirSync(folder);
  const file = name => path.join(folder, have.find(f => f.startsWith(name.slice(0, 18))) ?? name);
  const stand = await serve({layout, temp, clips: CLIPS.map(({name, kind, length}) => ({path: name && file(name), kind, length, width: 464, height: 848}))});
  // Окна «Поделиться» в браузере без экрана нет: запоминаем, что ему отдали. В первый раз делаем вид, что человек его закрыл.
  const s = await launch({engine, script, stand, before: `navigator.canShare = () => true; let closed = false; navigator.share = async d => { if (!closed) { closed = true; throw new DOMException('', 'AbortError'); } globalThis.shared = [...shared, ...d.files.map(f => [f.name, f.type, f.size])]; const r = new FileReader(); r.onload = () => { globalThis.sent = r.result.split(',')[1]; }; r.readAsDataURL(d.files[0]); }; globalThis.shared = [];`}), {page} = s, since = Date.now();
  let good = 0, all = 0;
  const check = (what, ok, more = '') => { all++; good += ok ? 1 : 0; console.log(`${ok ? 'да ' : 'НЕТ'} ${layout} ${what} ${more ?? ''}`); return ok; };
  const ui = what => page.evaluate(what => [...document.querySelector('#adskip-ui')?.shadowRoot.querySelectorAll(what) ?? []].map(e => e.innerText).join(' ').replace(/\s+/g, ' '), what), at = i => page.evaluate(i => document.querySelectorAll('article')[i].querySelector('[id^=xgwrapper] video')?.currentTime ?? -1, i);
  // Человек успевает нажать не раньше, чем через полсекунды. Более быстрые нажатия сообщения считают вторым касанием подряд.
  const press = async text => await page.waitForTimeout(450) ?? page.evaluate(text => { const b = [...document.querySelector('#adskip-ui').shadowRoot.querySelectorAll('button')].find(b => b.innerText.includes(text)); b?.click(); return Boolean(b); }, text);
  /** Ждёт условия, проверяя его двадцать раз в секунду. */
  const until = async (run, ms) => { for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(50)) { const v = await run(); if (v) return v; } return null; };
  const jump = async (i, ms) => {
    const {to} = CLIPS[i], hit = await until(() => page.evaluate(([i, to]) => stand.log.find(([type, k, t]) => type === 'seeking' && k === i && t > to * 1000 - 60 && t < to * 1000 + 160), [i, to]), ms);
    return check(`ролик ${i + 1}: перемотка на конец вставки ${to}`, Boolean(hit), `${hit?.[2] ?? 'не было'}, ${Date.now() - since} мс от открытия`);
  };
  const flip = i => page.evaluate(i => document.querySelectorAll('article')[i].scrollIntoView({behavior: 'instant'}), i);
  const place = () => page.evaluate(() => { const list = document.querySelector('#column-list-container'); return list.scrollTop / list.clientHeight; });
  check('надпись «Пропуск рекламы включён»', await until(async () => /Пропуск рекламы включён/.test(await ui('.note')), 9000), `${Date.now() - since} мс`);
  const muted = i => page.evaluate(i => document.querySelectorAll('article')[i].querySelector('[id^=xgwrapper] video')?.muted, i);
  const spot = await page.evaluate(() => { const r = document.querySelector('#adskip-ui').shadowRoot.querySelector('.voice')?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; });
  check('кнопка «Включить звук» видна', spot);
  // Настоящее касание: нажатие из кода браузер за разрешение не считает.
  if (spot) await page.touchscreen.tap(...spot);
  check('звук включился', await until(async () => await muted(0) === false, 1000));
  if (await jump(0, 20000)) {
    check('сообщение о пропуске', /Реклама пропущена/.test(await until(() => ui('.note'), 1000) ?? ''));
    await press('Вернуть');
    const back = await until(async () => { const t = await at(0); return t > 8 && t < 10.5 && t; }, 1500);
    check('«Вернуть» возвращает к началу вставки', back, back);
    await page.waitForTimeout(1200);
    const later = await at(0);
    check('возвращённое второй раз не пропускается', later > 9 && later < 12.3, later);
  }
  if (picture) await page.screenshot({path: picture});
  await flip(1);
  await jump(1, 20000);
  check('у следующего ролика звук тоже есть', await until(async () => await muted(1) === false, 1000));
  await flip(2);
  check('эфир и реклама TikTok пролистаны вперёд', await until(async () => Math.abs(await place() - 4) < .01, 6000), await place());
  await jump(4, 20000);
  await flip(3);
  check('назад тоже пролистаны', await until(async () => Math.abs(await place() - 1) < .01, 6000), await place());
  const stats = JSON.parse(await page.evaluate(() => localStorage.getItem('adskip-stats')) ?? '{}');
  check('счётчик: две рекламы', stats.count === 2, JSON.stringify(stats));
  const own = () => page.evaluate(() => document.querySelector('#adskip-bar').shadowRoot.querySelector('.own').click());
  await own();
  check('лист AdSkip', /сэкономлено.*2 рекламы пропущено/.test(await until(() => ui('.sheet'), 1000) ?? ''), await ui('.sheet'));
  await press('Скачать без водяного знака');
  const ready = await until(async () => /Готово|Сохранить|Поделиться/.test(await ui('.note')) && ui('.note'), 5000);
  check('ролик скачан и ждёт касания', ready, ready || await ui('.note'));
  // Ролик пошёл по кругу, и реклама в нём пропустилась ещё раз.
  await page.evaluate(() => { document.querySelectorAll('article')[1].querySelector('[id^=xgwrapper] video').currentTime = 0; });
  await until(async () => /Реклама пропущена/.test(await ui('.note')), 2500);
  check('сообщение о пропуске кнопку «Сохранить» не стирает', /Сохранить/.test(await ui('.note')) && /Реклама пропущена/.test(await ui('.note')), await ui('.note'));
  await press('Сохранить');
  check('закрыл окно «Поделиться»: файл остаётся', await until(async () => /Сохранить/.test(await ui('.note')), 1500), await ui('.note'));
  await press('Сохранить');
  const shared = await until(async () => { const l = await s.world('shared'); return l.length && l; }, 1500);
  check('отдан файл mp4 без знака', shared?.[0]?.[1] === 'video/mp4' && shared[0][2] > 100000, JSON.stringify(shared));
  await flip(5);
  await page.waitForTimeout(700);
  const seen = [await place()];
  await own();
  seen.push(await press('Скачать без водяного знака'));
  await until(async () => /Фото скачаны/.test(await ui('.note')), 5000);
  seen.push(await ui('.note'));
  await press('Сохранить');
  const photos = await until(async () => { const l = await s.world('shared'); return l.length > 1 && l.slice(1); }, 1500);
  check('отданы две фотографии', photos?.length === 2 && photos.every(p => p[1] === 'image/jpeg'), JSON.stringify(photos) + ' ' + seen.join(' | '));
  await flip(1);
  await page.waitForTimeout(600);
  await own();
  await press('Пожаловаться на пропуск');
  await until(async () => /пропустилась не вся/.test(await ui('.sheet')), 1000);
  await press('Реклама пропустилась не вся');
  check('отчёт собран', await until(async () => /Отчёт готов/.test(await ui('.sheet')), 8000), await ui('.sheet'));
  await s.world('globalThis.sent = null');
  await press('Отправить');
  const report = await until(async () => { const l = (await s.world('shared')).at(-1) ?? ['']; return /^AdSkip-.*\.zip$/.test(l[0]) && l; }, 1500), body = await until(() => s.world('globalThis.sent'), 1500);
  check('отчёт отдан архивом', report?.[1] === 'application/zip' && report[2] > 100000, JSON.stringify(report));
  if (body) writeFileSync(path.join(temp, 'report.zip'), Buffer.from(body, 'base64'));
  await page.evaluate(() => stand.gate(true));
  check('под окном входа нашей панели нет', await until(() => page.evaluate(() => getComputedStyle(document.querySelector('#adskip-bar')).display === 'none'), 1000));
  await page.evaluate(() => stand.gate(false));
  check('после него панель вернулась', await until(() => page.evaluate(() => getComputedStyle(document.querySelector('#adskip-bar')).display !== 'none'), 1000));
  console.log(`${layout}: ${good} из ${all}`);
  const strange = s.trouble.filter(t => !/404/.test(t));
  if (strange.length) console.log(strange.slice(0, 8).join('\n'));
  if (good < all || process.env.LOG) console.log((await s.world('globalThis.$adskipLog?.() ?? []')).join('\n'));
  await s.close();
  stand.close();
  process.exitCode = good === all && !strange.length ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
