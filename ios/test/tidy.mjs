// Лишние подключения и лишние выдачи в ios/src: node tidy.mjs. Пусто: всё нужно. thread зовёт сам поток, из текста в link.js.
import {readdirSync, readFileSync} from 'node:fs';
const at = new URL('../src/', import.meta.url), files = readdirSync(at).filter(f => f.endsWith('.js')), text = Object.fromEntries(files.map(f => [f, readFileSync(new URL(f, at), 'utf8')])), used = new Set();
for (const [f, t] of Object.entries(text)) for (const [line, names, from] of t.matchAll(/^import \{([^}]*)\} from '([^']+)';?$/gm)) for (const n of names.split(',').map(n => n.trim()).filter(Boolean)) {
  const [name, as = name] = n.split(' as '), rest = t.replace(line, '');
  if (!new RegExp(`(?<![\\w$.])${as.replaceAll('$', '\\$')}(?![\\w$])`).test(rest)) console.log(`${f}: не нужно ${as}`);
  used.add(`${from.split('/').pop()} ${name}`);
}
for (const [f, t] of Object.entries(text)) for (const [, name] of t.matchAll(/^export (?:const|class|function|async function)\*? *([\w$]+)/gm)) if (!used.has(`${f} ${name}`) && name !== 'thread') console.log(`${f}: никто не берёт ${name}`);
