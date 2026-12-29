/** Журнал только в памяти: номера, счётчики и время. Понадобится, если человек сам соберёт отчёт о плохом пропуске. */
const KEEP = 300, lines = [];
let sink = null;

/** Строки уходят не сюда, а туда: журнал у страницы и потоков общий, и живёт он на странице. */
export function relay(to) {
  sink = to;
}

export function say(text) {
  if (sink) {
    sink(text);
    return;
  }
  const d = new Date(), pad = (n, w = 2) => String(n).padStart(w, '0');
  lines.push(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)} ${text}`);
  if (lines.length > KEEP) lines.shift();
}

/** Текст ошибки с адресом не пишем: адрес показал бы, что человек смотрит. */
export function fault(what, e) {
  const own = e?.message && !e.message.includes('://') ? ` (${e.message.slice(0, 120)})` : '';
  say(`[ошибка] ${what}: ${e?.name ?? 'неизвестная'}${own}${place(e)}`);
}

/** Где случилось. В Chrome след выглядит как «at имя (файл:строка:место)». Safari файла расширения не знает и пишет одни имена. */
function place(e) {
  const stack = e?.stack ?? '', m = /^\s*(?:at )?([\w$.#<>]*)[ @(]*[^\n]*?:(\d+):(\d+)\)?$/m.exec(stack);
  if (m) return ` в ${m[1] || '?'}:${m[2]}:${m[3]}`;
  const names = Array.from(stack.matchAll(/^([\w$.#<>]+)@(?!\[native)/gm), n => n[1]).slice(0, 3);
  return names.length || e?.line ? ` в ${names.join(' < ') || '?'}${e.line ? `:${e.line}:${e.column}` : ''}` : '';
}

export const last = () => [...lines];
