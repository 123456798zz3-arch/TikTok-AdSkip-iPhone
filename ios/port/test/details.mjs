// То же, что Details.java, переведённым кодом: node details.mjs ПАПКА записи.case…
import {writeFileSync, existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {Case, Tape} from './tape.mjs';
import {Clip, Report, Scan, Speech, Verdict, Words} from '../../out/engine.js';
import {$List} from '../../out/jre.js';
const verdict = Verdict.ready(), [folder, ...files] = process.argv.slice(2);
for (const f of files) {
  const c = Case.first(readFileSync(f)), told = c.base + '.vtt';
  c.load();
  const speech = existsSync(told) ? new Speech(Speech.parse(readFileSync(told, 'utf8')), verdict._voice) : Speech._NONE, scan = new Scan(new Words(), verdict, new Tape(c), () => speech, false);
  while (await scan.step(0));
  const clip = Object.assign(new Clip('7000000000000000001', 3, c.d, new $List(), c.key.length % 2 === 0, new $List(['x'])), {
    _link: 'https://www.tiktok.com/@avtor/video/7000000000000000001', _scan: scan, _speech: speech, _over: true, _took: 12345, _report: Report.details(scan)});
  clip.skip(1000, 4500);
  clip.skip(2000, 6120);
  clip.skip(20000, 25400);
  clip.restore(20000, 25000);
  writeFileSync(join(folder, c.key + '.txt'), Report.text(clip, 'реклама пропустилась не вся', 61.237, 'телефон', 'в отчёте', ['строка раз', 'строка два']) + Report.caption(clip, 'пропустилось лишнее', 7.5));
}
