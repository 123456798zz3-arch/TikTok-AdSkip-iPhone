// Все ли имена переведённого кода существуют: node ios/port/names.mjs. Вызов несуществующего JavaScript замечает только на ходу.
import {readFileSync} from 'node:fs';
import {squeeze} from '../squeeze.mjs';
const text = squeeze(readFileSync(new URL('../out/engine.js', import.meta.url), 'utf8')).replace(/"(?:[^"\\\n]|\\.)*"/g, '""'), known = new Set();
for (const m of text.matchAll(/^import \{([^}]*)\}/gm)) for (const n of m[1].split(',')) known.add(n.trim());
for (const m of text.matchAll(/(?<![\w$.])(?:let|const|var|class|function|catch \(|async function) *([\w$]+)/g)) known.add(m[1]);
for (const m of text.matchAll(/, (\$[ai]\d+) = |\((\$\w+)\) =>|constructor\((\$\w+)/g)) known.add(m[1] ?? m[2] ?? m[3]);
// Имена с большой буквы и с долларом бывают только у классов и общих функций: местные переменные Java сюда не попадают.
const lost = new Set([...text.matchAll(/(?<![\w$.#])(\$[\w$]*|[A-Z][\w]*(?:\$[\w$]+)?)(?=[\s(.,;)\][])/g)].map(m => m[1]).filter(n => !known.has(n) && !(n in globalThis)));
if (lost.size) {
  console.error('нет таких имён: ' + [...lost].join(', '));
  process.exit(1);
}
console.log(`имена на месте, известных ${known.size}`);
