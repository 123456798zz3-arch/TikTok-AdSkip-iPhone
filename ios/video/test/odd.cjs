// Прогон всех проверок из odd.js, каждая в своём Worker. node odd.cjs папка [-kind=webkit] [часть названия]
// В WebKit для Windows нет ни WebCodecs, ни OffscreenCanvas. Там идут только проверки с подставным декодером: движок тот же, что в Safari.
const {open, leave} = require('./web.cjs');

(async () => {
  const [data, ...rest] = process.argv.slice(2), kind = rest.includes('-kind=webkit') ? 'webkit' : 'chrome', part = rest.find(a => !a.startsWith('-')) ?? '';
  const web = await open({data, kind}), rows = new Map();
  const list = (await web.call('odd.js', 'names', [kind])).filter(n => n.includes(part));
  const queue = [...list], since = Date.now();
  let bad = 0;
  await Promise.all(Array.from({length: 4}, async () => {
    for (let name; (name = queue.shift());) {
      const where = name.startsWith('в странице') ? ['worker', 'page'] : ['worker'], begun = Date.now(), long = () => ((Date.now() - begun) / 1000).toFixed(1);
      for (const w of where) await web.call('odd.js', 'test', [name], w).then(text => rows.set(name, `${rows.has(name) ? rows.get(name) + ' | ' : 'верно  '}${name}: ${text} [${long()} с]`), e => {
        bad++;
        rows.set(name, `ОШИБКА ${name}: ${e.message.split('\n').slice(0, 6).join('\n    ')}`);
      });
    }
  }));
  const ran = ((Date.now() - since) / 1000).toFixed(1);
  await web.close();
  for (const name of list) console.log(rows.get(name));
  console.log(`необычное, ${kind}: проверок ${list.length}, ошибок ${bad}, ${ran} с и ${((Date.now() - since) / 1000 - ran).toFixed(1)} с на закрытие браузера`);
  leave(bad || !list.length);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
