// Тот же прогон записей, что mod/neo/test/Run.java, но поиском, переведённым для Safari. Строки R, S, L и P печатает такие же.
// node run.mjs [-live=0] [-load=1] [-speed=9] [-page=.17] [-stop=.3] [-seed=1] [-only=a,b] [-places=1] [-jobs=6] записи.case…
import {readFileSync, existsSync} from 'node:fs';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';

const args = isMainThread ? process.argv.slice(2) : workerData.args;
const opt = Object.fromEntries(args.filter(a => a.startsWith('-')).map(a => a.slice(1).split('=')));

if (isMainThread) {
  const files = args.filter(a => !a.startsWith('-')).reverse();
  let bad = false;
  await Promise.all(Array.from({length: Number(opt.jobs ?? 6)}, () => new Promise(done => {
    const w = new Worker(new URL(import.meta.url), {workerData: {args: args.filter(a => a.startsWith('-'))}, resourceLimits: {maxOldGenerationSizeMb: 3000}});
    const next = () => files.length ? w.postMessage(files.pop()) : w.terminate();
    w.on('message', m => { if (m.error) { console.error(m.error); bad = true; } process.stdout.write(m.text); next(); });
    w.on('error', e => { console.error(e); bad = true; });
    w.on('exit', done);
    next();
  })));
  process.exitCode = bad ? 1 : 0;
} else {
  const {Scan, Verdict, Words, Speech} = await import(new URL('../../out/engine.js', import.meta.url));
  const {$S} = await import(new URL('../../out/jre.js', import.meta.url)), {Case, Reader, Tape} = await import('./tape.mjs');
  const f = (pattern, ...values) => $S.format(pattern, values);

  const verdict = Verdict.ready();
  async function run(file) {
    const r = new Reader(readFileSync(file));
    let out = '';
    while (r.left > 0) {
      const c = new Case(r);
      if (!/^[a-z0-9-]+$/.test(c.key) || opt.only !== undefined && !opt.only.split(',').includes(c.key)) continue;
      c.load();
      const told = c.base + '.vtt', speech = existsSync(told) ? new Speech(Speech.parse(readFileSync(told, 'utf8')), verdict._voice) : Speech._NONE;
      const tape = new Tape(c, Number(opt.stop ?? 0), Number(opt.seed ?? 1)), live = opt.live !== undefined;
      if (live) { tape.clock = Number(opt.load ?? 1); tape.speed = 30 * Number(opt.speed ?? 9); tape.page = Number(opt.page ?? .17); }
      const begun = performance.now(), scan = new Scan(new Words(), verdict, tape, () => speech, existsSync(c.base + '.paid'));
      let first = -1, n = 0, log = '', known = scan.found(), ready = 0;
      if (live) tape.each = () => {
        if (scan.found() === known) return;
        known = scan.found();
        log += f('%.2f:', tape.clock);
        for (const s of known) log += f('%.2f-%.2f,', s._start, s._end);
        log += ' ';
      };
      while (await scan.step(live ? Number(opt.live) + tape.clock + .15 : 0) && n++ < 20000) {
        if (first < 0 && scan.rough()) { first = tape.asked; ready = tape.clock; }
        tape.each();
      }
      const ms = performance.now() - begun;
      out += 'R\t' + c.key + '\t';
      for (const s of scan.found()) out += f('%.2f-%.2f ', s._start, s._end);
      out += '\t' + tape.asked + '\n' + f('S\t%s\t%.2f\t%d\t%d\t%.0f\t%s\n', c.key, c.d, first, tape.asked, ms, scan.failed());
      if (live) out += f('L\t%s\t%s\t%.1f\t%.1f\n', c.key, log, ready, tape.clock);
      if (opt.places !== undefined) for (const p of scan.places()) {
        out += f('P\t%s\t%.2f\t%.2f\t%.2f\t%.2f\t%d\t', c.key, p._start, p._end, p._score, p._early, p._find._told ? 2 : 0);
        for (const v of p._traits._x) out += f('%.3f ', v);
        out += '\t' + p._traits._note.replaceAll('\t', ' ') + '\t' + [...p._traits._tokens].join(' ') + '\t';
        for (const v of p._traits._edge) out += f('%.3f ', v);
        out += '\n';
      }
    }
    return out;
  }
  parentPort.on('message', async file => {
    try { parentPort.postMessage({text: await run(file)}); } catch (e) { parentPort.postMessage({text: '', error: file + '\n' + (e.stack ?? e)}); }
  });
}
