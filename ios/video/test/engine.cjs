// Одинаковые ли числа дают Node, Chrome и WebKit и сколько времени уходит на кадр 576x1024. node engine.cjs папка
const {pathToFileURL} = require('node:url'), {join} = require('node:path'), {open, leave} = require('./web.cjs');

(async () => {
  const data = process.argv[2], here = await import(pathToFileURL(join(__dirname, 'engine.js'))), sums = {node: here.digest()};
  console.log('мс на кадр, node:', JSON.stringify(await here.speed()));
  for (const kind of ['chrome', 'webkit']) {
    const web = await open({data, kind});
    sums[kind] = await web.call('engine.js', 'digest');
    const runs = [];
    for (let i = 0; i < 2; i++) runs.push(await web.call('engine.js', 'speed', ['/clips/plain.mp4']));
    // Лучший из двух: рядом работают другие программы.
    console.log(`мс на кадр, ${kind}:`, JSON.stringify(Object.fromEntries(Object.keys(runs[0]).map(k => [k, Math.min(...runs.map(r => r[k]))]))));
    await web.close();
  }
  const same = new Set(Object.values(sums)).size === 1;
  console.log(`суммы картинок ${JSON.stringify(sums)}: ${same ? 'одинаковы' : 'РАЗНЫЕ'}`);
  leave(!same);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
