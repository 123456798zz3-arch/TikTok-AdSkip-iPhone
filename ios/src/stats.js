import {fault} from './log.js';

/** Сколько рекламы пропущено и времени сбережено. Живёт в памяти сайта в Safari. */
const KEY = 'adskip-stats';
let viewer = () => {};

function read() {
  try {
    const {count = 0, time = 0} = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return {count: Number(count) || 0, time: Number(time) || 0};
  } catch (e) {
    fault('счётчик', e);
    return {count: 0, time: 0};
  }
}

export const stats = read;

/** time в миллисекундах. */
export function add(count, time) {
  if (!count && !time) return;
  const old = read();
  try {
    localStorage.setItem(KEY, JSON.stringify({count: Math.max(0, old.count + count), time: Math.max(0, old.time + time)}));
  } catch (e) {
    // Память сайта полна или закрыта: считать негде, а пропуску это не мешает.
    fault('счётчик', e);
  }
  viewer();
}

/** Кому показать новые числа. */
export function show(run) {
  viewer = run ?? (() => {});
}

/** Время словами: две самые крупные части. */
export function words(ms) {
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d ? `${d} дн ${h % 24} ч` : h ? `${h} ч ${m % 60} мин` : m ? `${m} мин ${s % 60} с` : `${s} с`;
}

/** Подпись под числом: реклама, рекламы, реклам. */
export function label(n) {
  const ten = n % 10, all = n % 100;
  return ten === 1 && all !== 11 ? 'реклама пропущена' : ten > 1 && ten < 5 && (all < 12 || all > 14) ? 'рекламы пропущено' : 'реклам пропущено';
}
