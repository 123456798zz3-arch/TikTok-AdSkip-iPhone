import {Plain, now} from './util.js';
import {any, bytes} from './load.js';
import {fault, say} from './log.js';
import {done, going, stopped} from './ui.js';

/** Самый большой файл для сохранения, сколько версий пробовать и как часто менять цифру на экране, мс. */
const LIMIT = 220 << 20, WAYS = 3, OFTEN = 200;
let busy = false;

/** Вид файла по первым байтам: адресу и словам сервера верить нельзя. */
function kind(data) {
  const head = String.fromCharCode(...data.subarray(0, 32));
  if (head.startsWith('\xff\xd8\xff')) return ['jpg', 'image/jpeg'];
  if (head.startsWith('\x89PNG')) return ['png', 'image/png'];
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return ['webp', 'image/webp'];
  if (head.slice(4, 8) !== 'ftyp') return null;
  return /^(hei|hev|mif1|msf1)/.test(head.slice(8)) ? ['heic', 'image/heic'] : /^avi/.test(head.slice(8)) ? null : ['mp4', 'video/mp4'];
}

/**
 * Сохраняет ролик или фотографии без водяного знака: качает чистый файл и отдаёт его системе. Дальше человек сам нажимает
 * «Сохранить видео»: класть файлы в Фото сайту нельзя. clip: из item.js.
 */
export async function save(clip) {
  if (busy) return;
  if (!clip.photos.length && !clip.best.length) {
    done('Этот ролик сохранить нельзя');
    return;
  }
  const since = now(), stamp = new Date().toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '-'), photo = clip.photos.length > 0;
  const files = [], sets = photo ? clip.photos.map(urls => [{urls, size: 0}]) : [clip.best.slice(0, WAYS)];
  let wanted = true, said = 0;
  const cancel = () => { wanted = false; };
  const tell = text => {
    if (!wanted || now() - said < OFTEN) return;
    said = now();
    going(text, cancel);
  };
  busy = true;
  try {
    tell(photo ? 'Скачиваю фото…' : 'Скачиваю…');
    for (const [i, ways] of sets.entries()) {
      const data = await take(ways, photo, () => wanted, (n, all) => tell(photo ? `Скачиваю фото ${i + 1} из ${sets.length}` : all ? `Скачиваю… ${Math.floor(n * 100 / all)} %` : `Скачиваю… ${n >> 20} МБ`));
      if (!wanted) return;
      const [end, type] = kind(data);
      files.push(new File([data], `TikTok_${stamp}${sets.length > 1 ? `_${i + 1}` : ''}.${end}`, {type}));
    }
    say(`скачано ${photo ? `фото ${files.length}` : 'видео'}, ${files.reduce((n, f) => n + f.size, 0) >> 10} КБ за ${Math.round(now() - since)} мс`);
    offer(photo ? `Фото скачаны: ${files.length}` : 'Видео скачано', files);
  } catch (e) {
    fault('сохранение', e);
    if (wanted) done(e instanceof Plain ? 'Ссылка устарела, обнови страницу' : 'Нет связи, не скачалось', 'Повторить', () => save(clip));
  } finally {
    busy = false;
    if (!wanted) stopped();
  }
}

/**
 * Готовые файлы ждут нажатия: окно «Поделиться» Safari открывает только в ответ на него, а от первого прошло уже слишком много времени.
 * Человек закрыл окно или Safari его не пустил: файлы не пропадают, нажать можно ещё раз.
 */
function offer(text, files, stays = 30_000) {
  done(text, 'Сохранить', async () => {
    try {
      if (!await share(files)) offer(text, files, 8000);
    } catch (e) {
      fault('окно «Поделиться»', e);
      done('Safari не открыл окно', 'В «Загрузки»', () => download(files), 15_000);
    }
  }, stays);
}

/** Первый вариант, который скачался и оказался того вида, который просили. */
async function take(ways, photo, needed, meter) {
  let last = new Plain('нет адреса');
  for (const {urls, size} of ways) {
    try {
      const data = await any(urls, url => bytes(url, {limit: LIMIT, size, first: 8000, silence: 15_000, needed, meter}), needed), what = data && kind(data);
      if (!data || what && photo === (what[0] !== 'mp4')) return data;
      last = new Plain('пришёл файл другого вида');
    } catch (e) {
      last = e;
    }
    if (!needed()) return null;
  }
  throw last;
}

/** Отдаёт файлы окну «Поделиться». Без слов: с ними часть приложений берёт слова, а файл теряет. Ответ: человек дошёл до конца. */
export async function share(files) {
  const pack = {files};
  if (!navigator.canShare?.(pack)) {
    download(files);
    return true;
  }
  try {
    await navigator.share(pack);
    return true;
  } catch (e) {
    // Человек закрыл окно сам.
    if (e?.name === 'AbortError') return false;
    throw e;
  }
}

/** Кладёт файлы в «Загрузки» Safari. Запасной путь, когда окна «Поделиться» нет. */
export function download(files) {
  for (const f of files) {
    const url = URL.createObjectURL(f), a = Object.assign(document.createElement('a'), {href: url, download: f.name});
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
