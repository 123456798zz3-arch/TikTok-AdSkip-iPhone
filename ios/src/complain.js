import {film} from './load.js';
import {fault, last, say} from './log.js';
import {download, share} from './save.js';
import {Sheet} from './ui.js';
import {zip} from './zip.js';

/** Чем кончился пропуск. Слова те же, что у андроидного мода: отчёты разбирает одна программа. */
const MISSED = 'реклама не пропустилась', PART = 'реклама пропустилась не вся';
export const EXTRA = 'пропустилось лишнее';
/** Сколько мс ждать разбор ролика для отчёта. */
const PATIENCE = 4000;

/**
 * Жалоба на пропуск. Человек выбирает, что не так, ролик и журнал складываются в один файл, а отправлять ли его и кому, решает он сам.
 * about: {clip: из item.js, track: из play.js, at: секунда, link: связь с поиском, facts: () => о телефоне}.
 */
export function ask(about) {
  const s = new Sheet();
  s.head('Что не так с пропуском?', 'Ролик и журнал соберутся в один файл. Отправь его в Telegram тому, кто дал тебе этот скрипт.');
  for (const [text, what] of [['Реклама не пропустилась', MISSED], ['Реклама пропустилась не вся', PART], ['Пропустилось лишнее', EXTRA]]) s.row(text, () => collect(s, about, what));
  s.last('Отмена');
}

/** Что не так, уже известно. */
export const tell = (about, what) => collect(new Sheet(), about, what);

async function collect(s, about, what) {
  s.busy('Собираю ролик и журнал…');
  let file = null;
  try {
    file = await write(s, about, what);
  } catch (e) {
    fault('отчёт', e);
  }
  if (s.closed) return;
  if (!file) {
    s.clear().head('Не получилось', 'Файл не собрался. Проверь интернет и попробуй ещё раз.').last('Закрыть');
    return;
  }
  // Окно «Поделиться» открывается только в ответ на нажатие.
  s.clear().head('Отчёт готов', 'Осталось отправить его в Telegram.').row('Отправить', async () => {
    try {
      if (await share([file])) s.close();
    } catch (e) {
      fault('отправка отчёта', e);
      s.clear().head('Safari не открыл окно', 'Отчёт можно положить в «Загрузки» и отправить оттуда.').row('Положить в «Загрузки»', () => {
        download([file]);
        s.close();
      }).last('Отмена');
    }
  }).last('Отмена');
}

async function write(s, {clip, track, at, link, facts}, what) {
  let video = null, about = 'в отчёте';
  // Та же версия файла, которую разбирал поиск, а если она уже недоступна, любая другая.
  for (let i = 0; i < clip.files.length && !video && !s.closed; i++) {
    try {
      video = await film({...clip.files[(track.source + i) % clip.files.length], patient: true}, () => !s.closed);
    } catch (e) {
      fault('видео для отчёта', e);
      about = 'не скачалось, есть только ссылка';
    }
  }
  if (s.closed) return null;
  if (video) about = 'в отчёте';
  else if (!clip.files.length) about = 'подходящего файла нет, есть только ссылка';
  const own = track.clip, {id, length, paid, voice} = clip;
  const text = await link.report({
    clip: {id, length, paid, voice, link: clip.link}, refused: clip.why, at, what, facts: facts(), video: about, log: last(),
    skips: [...own._skips], undone: [...own._undone],
  }, PATIENCE);
  if (!text) throw new Error('текст отчёта пуст');
  const d = new Date(), two = n => String(n).padStart(2, '0'), name = `AdSkip-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.zip`;
  // С меткой кодировки русский текст верно откроет любая программа.
  const body = await zip([['report.txt', new TextEncoder().encode('\uFEFF' + text), true], ...video ? [['video.mp4', video, false]] : []]);
  say(`отчёт собран, ${body.size >> 10} КБ`);
  return new File([body], name, {type: 'application/zip'});
}
