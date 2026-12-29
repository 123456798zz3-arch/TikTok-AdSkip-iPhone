import {Sheet, make} from './ui.js';
import {label, show, stats, words} from './stats.js';

/** Лист AdSkip: счёт и всё, что можно сделать с роликом на экране. rows: [слова, что сделать, слова справа]. */
export function menu(rows) {
  const s = new Sheet(), time = make('b'), count = make('b'), under = make('span');
  const fill = () => {
    const now = stats();
    time.textContent = words(now.time);
    count.textContent = String(now.count).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
    under.textContent = label(now.count);
  };
  fill();
  show(fill);
  s.onclose = () => show(null);
  s.head('AdSkip').add(make('div', {className: 'card'}, make('div', {}, time, make('span', {textContent: 'сэкономлено'})), make('div', {}, count, under)));
  for (const [text, run, side] of rows) s.row(text, () => {
    s.close();
    return run();
  }, side);
  s.last('Закрыть');
}
