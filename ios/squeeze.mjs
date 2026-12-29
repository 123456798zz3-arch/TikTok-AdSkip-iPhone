// Убирает из кода комментарии и отступы, а буквы не из ASCII записывает кодами: иначе в приложении Userscripts текст займёт вдвое больше памяти.
// Имена и порядок не меняются, поэтому собранное можно читать и искать в нём ошибки.

const WORD = /[\w$]/, ENDS = /(?:^|[^\w$.])(?:return|typeof|case|in|of|delete|void|throw|new|do|else|instanceof|yield|await)$/;

export function squeeze(text) {
  let out = '', i = 0;
  /** Готовое откладываем: в out остаётся только хвост, иначе каждый взгляд на него копировал бы весь файл. */
  const done = [];
  /** Глубина фигурных скобок внутри каждой открытой вставки ${…}. */
  const inside = [];

  /** После этого места косая черта начинает регулярное выражение, а не деление. */
  function starts() {
    const before = out.trimEnd(), last = before.at(-1);
    return !last || (WORD.test(last) ? ENDS.test(before.slice(-12)) : !')]}\'"`'.includes(last));
  }
  function quote(q) {
    const from = i++;
    while (text[i] !== q) {
      if (text[i] === '\\') i++;
      if (text[i] === '\n' && text[i - 1] !== '\\' || i >= text.length) throw new Error(`не закрыта строка: ${text.slice(from, from + 60)}`);
      i++;
    }
    out += text.slice(from, ++i);
  }
  /** Текст шаблона до его конца или до вставки. */
  function template() {
    const from = i++;
    while (text[i] !== '`') {
      if (i >= text.length) throw new Error(`не закрыт шаблон: ${text.slice(from, from + 60)}`);
      if (text[i] === '$' && text[i + 1] === '{') {
        out += text.slice(from, i += 2);
        inside.push(0);
        return;
      }
      i += text[i] === '\\' ? 2 : 1;
    }
    out += text.slice(from, ++i);
  }
  function pattern() {
    const from = i++;
    for (let set = false; text[i] !== '/' || set; i++) {
      if (text[i] === '\n' || i >= text.length) throw new Error(`не закрыто выражение: ${text.slice(from, from + 60)}`);
      if (text[i] === '\\') i++;
      else if (text[i] === '[') set = true;
      else if (text[i] === ']') set = false;
    }
    out += text.slice(from, ++i);
  }

  while (i < text.length) {
    if (out.length > 1 << 14) {
      done.push(out.slice(0, -300));
      out = out.slice(-300);
    }
    const c = text[i], d = text[i + 1];
    if (c === '/' && d === '/') while (i < text.length && text[i] !== '\n') i++;
    else if (c === '/' && d === '*') {
      const end = text.indexOf('*/', i + 2), was = text.slice(i, end);
      out += was.includes('\n') ? '\n' : ' ';
      i = end + 2;
    } else if (c === '\'' || c === '"') quote(c);
    else if (c === '`') template();
    else if (c === '/' && starts()) pattern();
    else if (c === '}' && inside.at(-1) === 0) {
      inside.pop();
      template();
    } else if (/\s/.test(c)) {
      let line = false;
      for (; /\s/.test(text[i] ?? 'x'); i++) line ||= text[i] === '\n';
      if (line) out = out.trimEnd() + '\n';
      else if (!/\s$/.test(out)) out += ' ';
    } else {
      if (inside.length) inside[inside.length - 1] += c === '{' ? 1 : c === '}' ? -1 : 0;
      out += c;
      i++;
    }
  }
  return ascii((done.join('') + out).replace(/\n{2,}/g, '\n').trim());
}

export const ascii = text => text.replace(/[^\x00-\x7f]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
