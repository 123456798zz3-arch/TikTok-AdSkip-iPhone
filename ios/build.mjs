// Собирает скрипт для приложения Userscripts из модулей. Своя сборка в сто строк: чужие сборщики сюда ставить незачем.
// Запуск: node ios/build.mjs [папка]. Ответ не ноль: файл не годится. С -ort вместо своих сетей ONNX Runtime: только для сверки на двойнике сайта.
// С -big размер не проверяется: пробы с несжатыми сетями. С -nets=папка веса сетей берутся оттуда, а не из ocr/out.
// node ios/build.mjs -app: страница поиска для мода приложения TikTok, папка app/out. Поиск в ней тот же самый.
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {deflateRawSync} from 'node:zlib';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {squeeze} from './squeeze.mjs';

const here = dirname(fileURLToPath(import.meta.url)), app = process.argv.includes('-app'), {name, version, date} = JSON.parse(readFileSync(join(here, app ? 'app' : '', 'version.json'), 'utf8'));
const ort = process.argv.includes('-ort'), big = ort || process.argv.includes('-big'), nets = process.argv.find(a => a.startsWith('-nets='))?.slice(6) ?? join(here, 'ocr', 'out'), out = join(process.argv.slice(2).find(a => !a.startsWith('-')) ?? join(here, 'out'), `${name}.user.js`);

/** Файл сети текстом. Строки короткие: просмотр в Telegram и редакторы плохо переносят строку в мегабайт. */
const packed = file => '`' + deflateRawSync(ort ? file === 'kernels.wasm' ? Buffer.alloc(8) : readFileSync(join(here, '..', 'mod', 'lib', 'models', file.replace('.bin', '.onnx'))) : readFileSync(join(nets, file)), {level: 9}).toString('base64').replace(/.{1000}/g, '$&\n') + '`';

/** Модули, которых нет на диске: код потока и файлы сетей. */
const MADE = {
  'self.js': () => 'export const code = $make.toString();',
  'models.js': () => {
    const chars = JSON.parse(readFileSync(join(here, '..', 'mod', 'lib', 'models', 'chars.json'), 'utf8'));
    return `export const kernels = ${packed('kernels.wasm')};\nexport const find = ${packed('find.bin')};\nexport const read = ${packed('read.bin')};\nexport const chars = ${JSON.stringify(chars)};`;
  },
};
/** В приложении файлы роликов и сетей странице отдаёт сам мод. */
const SWAP = new Map(app ? ['load.js', 'nets.js'].map(n => [join(here, 'src', n), join(here, 'app', 'page', n)]) : []);
const seen = new Map();
const label = file => `$${basename(file, '.js')}$${basename(dirname(file))}`;

/** Читает модуль и всё, что ему нужно. Порядок: сначала то, от чего зависят. */
function load(file, trail = []) {
  if (trail.includes(file)) throw new Error(`круг: ${[...trail, file].map(f => basename(f)).join(' > ')}`);
  if (seen.has(file)) return seen.get(file);
  const needs = [], gives = [], takes = [];
  let text = MADE[basename(file)]?.() ?? readFileSync(ort && basename(file) === 'net.js' ? join(here, 'test', 'ort-net.js') : file, 'utf8');
  text = text.replace(/^import \{([^}]*)\} from '([^']+)';?$/gm, (_, names, from) => {
    const at = resolve(dirname(file), from), dep = SWAP.get(at) ?? at;
    needs.push(dep);
    takes.push(...names.split(',').map(n => [dep, n.trim().split(' as ')[0]]).filter(([, n]) => n));
    return `const {${names.replace(/(\S+) as (\S+)/g, '$1: $2')}} = ${label(dep)};`;
  });
  text = text.replace(/^export \{([^}]*)\};?$/gm, (_, names) => {
    gives.push(...names.split(',').map(n => n.trim()).filter(Boolean));
    return '';
  });
  text = text.replace(/^export ((?:const|let|class|function|async function)\*? *([\w$]+))/gm, (_, head, given) => {
    gives.push(given);
    return head;
  });
  const wrong = /^(?:import|export)\b.*$/m.exec(text);
  if (wrong) throw new Error(`${basename(file)}: не разобрано «${wrong[0].slice(0, 80)}»`);
  // engine.js хранит версию андроидного мода, а в отчёте с айфона должна стоять своя.
  if (basename(file) === 'engine.js') text = once(text, /"\d+ от \d\d\.\d\d\.\d{4}"/g, JSON.stringify(`для ${app ? 'TikTok на iPhone' : 'iPhone'} ${version} от ${date}`));
  const module = {file, needs, gives, code: `const ${label(file)} = (() => {\n${text.trim()}\nreturn {${gives.join(', ')}};\n})();`};
  seen.set(file, module);
  module.order = [...new Set([...needs.flatMap(n => load(n, [...trail, file]).order), module])];
  // Без этого на телефоне вместо имени оказалось бы undefined. Из «export const A = 1, B = 2» видно только A: пиши отдельно.
  for (const [dep, n] of takes) if (!seen.get(dep).gives.includes(n)) throw new Error(`${basename(file)} берёт ${n}, а ${basename(dep)} его не отдаёт`);
  return module;
}

function once(text, what, to) {
  const n = text.match(what)?.length ?? 0;
  if (n !== 1) throw new Error(`ожидалось одно место ${what}, найдено ${n}`);
  return text.replace(what, () => to);
}

const core = load(join(here, 'src', 'brain.js')).order, all = load(app ? join(here, 'app', 'page', 'host.js') : join(here, 'src', 'main.js')).order, page = all.filter(m => !core.includes(m)), inside = new Set(core.map(m => m.file));
/** Что страница берёт из общей части. */
const shared = [...new Set(page.flatMap(m => m.needs).filter(n => inside.has(n)))].map(label);

const code = squeeze(`(() => {
'use strict';
${app ? '' : `// Две копии файла в папке приложения запустились бы обе.
if (globalThis.$adskip) return;
globalThis.$adskip = ${JSON.stringify(version)};`}
// Поиск рекламы. Работает в отдельном потоке: туда уходит текст этой функции.
const $make = () => {
'use strict';
${core.map(m => m.code).join('\n')}
return {${core.map(m => label(m.file)).join(', ')}};
};
const {${shared.join(', ')}} = $make();
${page.map(m => m.code).join('\n')}
})();`);
if (app) {
  const to = join(here, 'app', 'out');
  mkdirSync(to, {recursive: true});
  writeFileSync(join(to, 'page.js'), code);
  for (const n of ['kernels.wasm', 'find.bin', 'read.bin']) copyFileSync(join(nets, n), join(to, n));
  copyFileSync(join(here, '..', 'mod', 'lib', 'models', 'chars.json'), join(to, 'chars.json'));
  console.log(`page.js: ${Buffer.byteLength(code)} байт, модулей ${all.length}`);
  process.exit();
}
const text = `// ==UserScript==
// @name        ${name}
// @description Пропускает рекламу внутри роликов TikTok в Safari на iPhone
// @version     ${version}
// @match       https://www.tiktok.com/*
// @inject-into content
// @run-at      document-end
// @noframes
// @grant       none
// ==/UserScript==
${code}
`;
check(text, code);
writeFileSync(out, text);
console.log(`${basename(out)}: ${Buffer.byteLength(text)} байт, модулей ${all.length}`);

/** Правила приложения Userscripts 4.8.6 и 5.0. Нарушение на телефоне выглядит как тишина, поэтому ловим его здесь. */
function check(text, code) {
  const bad = [], need = (ok, why) => ok || bad.push(why);
  need(big || Buffer.byteLength(text) <= 5_200_000, 'файл велик: приложению не хватит памяти');
  need(!/\.pipeThrough\(/.test(code), 'pipeThrough в мире расширения Safari не работает: есть through в util.js');
  need(!/[^\t\n\x20-\x7e]/.test(code), 'в коде есть буквы не из ASCII: память удвоится');
  need(existsSync(dirname(out)), 'нет папки для файла');
  for (const [app, make] of [['4.8.6', () => new Function('{GM,GM_info}', `${code} //# sourceURL=x`)], ['5.0', () => new Function(`(async () => { try {\n${code}\n} catch (e) { } })();`)]]) {
    try {
      make();
    } catch (e) {
      bad.push(`приложение ${app} не разберёт код: ${e.message}`);
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
}
