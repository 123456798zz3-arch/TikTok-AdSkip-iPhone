import {Plain} from './util.js';

/** Самый большой файл, который можно держать в памяти. */
export const LIMIT = 40 << 20;
const TEXT = 256 << 10;

/**
 * Куки нужны только серверам, которые сами о них просят в адресе. Остальные отвечают «всем», а такой ответ вместе с куками браузер
 * не отдаёт: фотографии и часть роликов не скачались бы.
 */
const cookies = url => url.origin === location.origin || /[?&]tk=tt_chain_token/.test(url.search) ? 'include' : 'omit';

/**
 * Скачивает файл целиком. first: сколько мс ждать ответа, silence: сколько мс терпеть тишину. needed: файл ещё нужен. meter: ход.
 * Ответ null значит, что файл перестал быть нужен. Отказ сервера приходит как Plain, обрыв связи как любая другая ошибка.
 */
export async function bytes(address, {limit = LIMIT, size = 0, first = 3000, silence = 4000, needed = () => true, meter = () => {}} = {}) {
  const url = new URL(address.replace(/^http:/, 'https:'), location.href);
  if (url.protocol !== 'https:' && url.origin !== location.origin) throw new Plain('адрес не https');
  const stop = new AbortController(), watch = setInterval(() => needed() || stop.abort(), 200);
  let timer = setTimeout(() => stop.abort(), first);
  try {
    const answer = await fetch(url.href, {credentials: cookies(url), cache: 'no-store', signal: stop.signal});
    if (!answer.ok) throw new Plain(`ответ ${answer.status}`);
    const length = Number(answer.headers.get('content-length')) || 0;
    if (length > limit) throw new Plain('файл велик');
    const reader = answer.body.getReader();
    let data = new Uint8Array(length || Math.min(limit, Math.max(1 << 16, size))), n = 0;
    while (true) {
      clearTimeout(timer);
      timer = setTimeout(() => stop.abort(), silence);
      const {done, value} = await reader.read();
      if (done) break;
      if (n + value.length > data.length) {
        if (n + value.length > limit) throw new Plain('файл велик');
        const more = new Uint8Array(Math.min(limit, Math.max(n + value.length, data.length * 2)));
        more.set(data.subarray(0, n));
        data = more;
      }
      data.set(value, n);
      n += value.length;
      meter(n, length);
    }
    if (length && n < length) throw Object.assign(new Error('файл оборвался'), {name: 'NetworkError'});
    return n === data.length ? data : data.slice(0, n);
  } catch (e) {
    stop.abort();
    if (!needed()) return null;
    throw e;
  } finally {
    clearInterval(watch);
    clearTimeout(timer);
  }
}

/** Пробует адреса по очереди. Все отказали: последняя ошибка. */
export async function any(urls, take, needed = () => true) {
  let last = new Plain('нет адреса');
  for (const url of urls) {
    try {
      return await take(url);
    } catch (e) {
      last = e;
      // Файл велик по любому адресу.
      if (e.message === 'файл велик') break;
    }
    if (!needed()) return null;
  }
  throw last;
}

/** Файл ролика для разбора. patient: сеть уже подводила, ждём ответа дольше. */
export const film = ({urls, size, patient}, needed) => any(urls, async url => {
  // Один молчащий сервер не должен держать очередь: адресов несколько.
  const data = await bytes(url, {size, needed, first: patient ? 8000 : 3000, silence: patient ? 10_000 : 4000});
  if (data && String.fromCharCode(...data.subarray(4, 8)) !== 'ftyp') throw new Plain('это не mp4');
  return data;
}, needed);

/** Файл субтитров. */
export const text = urls => any(urls, async url => {
  const out = new TextDecoder().decode(await bytes(url, {limit: TEXT, first: 4000, silence: 5000}));
  if (!out.startsWith('WEBVTT')) throw new Plain('это не субтитры');
  return out;
});
