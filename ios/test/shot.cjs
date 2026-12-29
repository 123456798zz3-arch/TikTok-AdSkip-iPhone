// Снимки сохранённых страниц с нашей вёрсткой: node shot.cjs папка [-size=390x720] [-run=код после запуска] имя=страница.html[@путь]…
const {chromium} = require('playwright'), fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.startsWith('-')).map(a => [a.slice(1, a.indexOf('=')), a.slice(a.indexOf('=') + 1)])), [folder, ...jobs] = args.filter(a => !a.startsWith('-')), root = path.join(__dirname, '..', '..');
(async () => {
  const [width, height] = (opt.size ?? '390x720').split('x').map(Number), b = await chromium.launch({executablePath: process.env.CHROME, headless: true});
  await Promise.all(jobs.map(async job => {
    const [name, rest] = [job.slice(0, job.indexOf('=')), job.slice(job.indexOf('=') + 1)], [file, at = '/foryou'] = rest.split('@@'), p = await (await b.newContext({viewport: {width, height}, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true})).newPage();
    await p.route('**/*', r => {
      const url = new URL(r.request().url());
      if (url.pathname.startsWith('/ios/')) return r.fulfill({contentType: 'text/javascript', body: fs.readFileSync(path.join(root, url.pathname))});
      return url.pathname + url.search === at ? r.fulfill({contentType: 'text/html; charset=utf-8', body: fs.readFileSync(file)}) : r.abort();
    });
    p.on('pageerror', e => console.log(name, 'ошибка', e.message));
    await p.goto('https://www.tiktok.com' + at);
    await p.evaluate(async run => {
      const {Phone} = await import('/ios/src/phone.js'), {menu} = await import('/ios/src/menu.js'), ui = await import('/ios/src/ui.js'), log = await import('/ios/src/log.js');
      globalThis.phone = new Phone({skip: () => menu([['Скачать без водяного знака', () => {}], ['Пожаловаться на пропуск', () => {}], ['Вид для телефона', () => {}, 'включён']]), save: () => {}});
      Object.assign(globalThis, {ui, log, menu});
      if (run) await eval(`(async () => { ${run} })()`);
    }, opt.run ?? '');
    await p.waitForTimeout(900);
    await p.screenshot({path: path.join(folder, name + '.png')});
    const text = await p.evaluate(() => [phone.kind, ...log.last()].join('\n'));
    console.log(name, text);
  }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
