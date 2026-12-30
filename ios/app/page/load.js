import {Plain} from '../../src/util.js';

/**
 * Файлы ролика качает мод: чужой странице серверы TikTok их не отдадут. Ответ 200 это сам файл, 404 значит, что сервер отказал или
 * файл не тот, а всё остальное беда со связью. Когда файл перестал быть нужен, ответ null.
 */
async function ask(what, needed = () => true) {
  const stop = new AbortController(), watch = setInterval(() => needed() || stop.abort(), 200);
  try {
    const answer = await fetch(`/load?${encodeURIComponent(JSON.stringify(what))}`, {cache: 'no-store', signal: stop.signal});
    if (answer.status === 200) return new Uint8Array(await answer.arrayBuffer());
    const why = await answer.text();
    throw answer.status === 404 ? new Plain(why) : Object.assign(new Error(why), {name: why || 'NetworkError'});
  } catch (e) {
    if (!needed()) return null;
    throw e;
  } finally {
    clearInterval(watch);
  }
}

/** Файл ролика для разбора. patient: сеть уже подводила, ждём ответа дольше. */
export const film = ({urls, size, patient}, needed) => ask({kind: 'film', urls, size, patient}, needed);

/** Файл субтитров. */
export const text = async urls => new TextDecoder().decode(await ask({kind: 'text', urls}));
