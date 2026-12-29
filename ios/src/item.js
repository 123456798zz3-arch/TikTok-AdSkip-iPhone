import {LIMIT} from './load.js';

/** Короткие ролики не разбираем: вставке в них нет места. Длинные заняли бы слишком много памяти. */
const SHORTEST = 4, LONGEST = 600;
/** Сторона, на которой мелкий текст ещё читается. */
const WIDE = 480;

/** Запасной адрес сайта: файла за ним нет, он уводит на страницу ошибки. */
const BLIND = /^https?:\/\/www\.tiktok\.com\/aweme\//;

const list = x => Array.isArray(x) ? x : [];
const strings = x => list(x).filter(u => typeof u === 'string' && u && !BLIND.test(u));

/** Все версии файла ролика, которые приготовил TikTok. */
function versions(video) {
  const out = [];
  for (const b of list(video.bitrateInfo)) {
    const a = b?.PlayAddr ?? {}, urls = strings(a.UrlList), codec = String(b?.CodecType ?? '').toLowerCase();
    // Кадры понимаем в H.264 и HEVC. H.266 iPhone не откроет.
    const kind = /^h264|avc/.test(codec) ? 0 : /h265|hvc1|hevc|bytevc1/.test(codec) ? 1 : -1;
    if (urls.length && kind >= 0) out.push({urls, codec: kind, size: Number(a.DataSize) || 0, width: Number(a.Width) || 0, height: Number(a.Height) || 0});
  }
  // Общий адрес плеера: обычный H.264.
  const play = strings([video.playAddr]).concat(strings(video.PlayAddrStruct?.UrlList));
  if (play.length) out.push({urls: play, codec: 0, size: Number(video.size) || 0, width: Number(video.width) || 0, height: Number(video.height) || 0});
  return out;
}

const side = v => Math.min(v.width, v.height), points = v => v.width * v.height;

/** Файлы для разбора: текст ещё читается, а точек и байт как можно меньше. Запасная версия пусть будет в H.264. */
function light(all) {
  const fit = all.filter(v => v.size <= LIMIT).sort((a, b) => (side(a) < WIDE) - (side(b) < WIDE) || points(a) - points(b) || a.size - b.size), take = fit.slice(0, 1);
  for (const v of fit) if (take.length < 2 && v.codec === 0 && !take.includes(v)) take.push(v);
  for (const v of fit) if (take.length < 3 && !take.includes(v)) take.push(v);
  return take.map(({urls, size}) => ({urls, size}));
}

/** Файлы для сохранения, лучший первым: чётче кадр, потом H.264, потом больше байт. */
const best = all => [...all].sort((a, b) => side(b) - side(a) || a.codec - b.codec || b.size - a.size).map(({urls, size}) => ({urls, size}));

/** Субтитры, которые TikTok сделал по звуку. Переводы не нужны. */
function voice(video) {
  const own = list(video.subtitleInfos).find(s => /webvtt/i.test(s?.Format) && s.Source === 'ASR' && s.Url);
  return own ? [own.Url] : [];
}

/** Подпись о платном партнёрстве, как её рисует сам сайт: относится ко всему ролику, не к месту в нём. */
const paid = item => item.adLabelVersion === 2 || Number(item.brandOrganicType) > 0;

/**
 * Всё, что нужно знать о ролике, из данных сайта. why: почему ролик не смотрим. best и photos: что отдать, если попросят сохранить.
 */
export function read(item) {
  const id = String(item?.id ?? ''), author = String(item?.author?.uniqueId ?? item?.author ?? ''), video = item?.video ?? {}, length = Number(video.duration) || 0;
  const photos = list(item?.imagePost?.images).map(p => strings(p?.imageURL?.urlList)).filter(u => u.length), all = photos.length ? [] : versions(video);
  const out = {id, author, length, photos, best: best(all), files: light(all), voice: voice(video), paid: paid(item ?? {}), why: '', link: `https://www.tiktok.com/@${author}/${photos.length ? 'photo' : 'video'}/${id}`};
  if (photos.length) out.why = 'это фотографии';
  else if (length > 0 && length < SHORTEST) out.why = 'короче 4 с';
  else if (length > LONGEST) out.why = 'длиннее 10 минут';
  else if (!out.files.length) out.why = 'нет подходящего файла';
  return out;
}
