// Все ролики в настоящем Chrome против образца. node clips.cjs папка [-seeks=20] [-jobs=4] [-software] [-page] [ролик …]
const {readdirSync} = require('node:fs'), {join} = require('node:path'), {open, leave} = require('./web.cjs');

(async () => {
  const [data, ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.filter(a => a.startsWith('-')).map(a => a.slice(1).split('=')));
  const names = rest.filter(a => !a.startsWith('-')), web = await open({data});
  const list = (names.length ? names : readdirSync(join(data, 'ref')).map(f => f.replace('.json', ''))).reverse();
  const all = {files: 0, frames: 0, shots: 0, read: 0, took: 0, seeking: 0, bad: 0}, since = Date.now();
  await Promise.all(Array.from({length: Number(opt.jobs ?? 4)}, async () => {
    for (let name; (name = list.pop());) {
      const r = await web.call('check.js', 'compare', [name, {seeks: Number(opt.seeks ?? 20), software: 'software' in opt}], 'page' in opt ? 'page' : 'worker')
        .catch(e => ({bad: 1, why: [e.message], frames: 0, shots: 0, read: 0, took: 0, seeking: 0}));
      for (const k of ['frames', 'shots', 'read', 'took', 'seeking', 'bad']) all[k] += r[k];
      all.files++;
      if (r.bad) console.log(name, r.bad, r.why.join('; '));
    }
  }));
  await web.close();
  console.log(`frames.js и FFmpeg: роликов ${all.files}, кадров ${all.frames}, цветных ${all.shots}, после переходов ${all.read}, расхождений ${all.bad};`
    + ` ${(all.took / Math.max(1, all.frames)).toFixed(2)} мс на кадр, переход ${(all.seeking / Math.max(1, all.files * Number(opt.seeks ?? 20))).toFixed(0)} мс, ${((Date.now() - since) / 1000).toFixed(1)} с`);
  leave(all.bad || !all.frames);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
