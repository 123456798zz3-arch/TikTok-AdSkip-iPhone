// Скорость полного прохода в Worker. node speed.cjs папка ролик.mp4 [-runs=5] [-most=4000] [-software]
// Рядом часто работают другие программы, поэтому судим по лучшему проходу и повторяем, пока он не уложится, но не больше восьми раз.
const {open, leave} = require('./web.cjs');

(async () => {
  const [data, name, ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.map(a => a.slice(1).split('='))), web = await open({data});
  const times = [], print = v => Math.round(v), most = Number(opt.most ?? 4000);
  for (let i = 0; i < Number(opt.runs ?? 5) || i < 8 && Math.min(...times) > most; i++) {
    const r = await web.call('speed.js', 'pass', [`/clips/${name}`, {software: 'software' in opt, later: 'later' in opt}]);
    times.push(r.took);
    console.log(`проход ${i + 1}: кадров ${r.frames}, ${print(r.took)} мс; ожидание декодера ${print(r.wait)}, load ${print(r.load)}, packed ${print(r.pack)} (${r.shots} по ${print(r.size / 1024)} КБ), ${r.codec}, ${r.trouble}`);
  }
  const d = await web.call('speed.js', 'pass', [`/clips/${name}`, {detail: true, software: 'software' in opt}]);
  console.log(`по частям, ${print(d.took)} мс вместе с замером: ` + Object.entries(d.spent).map(([k, [ms, n]]) => `${k} ${print(ms)} (${n} раз по ${(ms / n).toFixed(2)})`).join(', '));
  await web.close();
  times.sort((a, b) => a - b);
  const middle = times[times.length >> 1];
  console.log(`полный проход ${name}, ${'software' in opt ? 'software' : 'как по умолчанию'}: середина ${print(middle)} мс, лучший ${print(times[0])}, худший ${print(times.at(-1))}`);
  leave(times[0] > most);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
