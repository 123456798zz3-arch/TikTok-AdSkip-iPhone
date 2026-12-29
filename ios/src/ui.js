import {fault} from './log.js';

/** Своё место на странице. В теневом дереве стили сайта сюда не попадают, а наши не портят сайт. */
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.all{position:fixed;inset:0;pointer-events:none;font:14px/1.3 -apple-system,system-ui,sans-serif;color:#fff;-webkit-text-size-adjust:100%}
button{all:unset;box-sizing:border-box;cursor:pointer;touch-action:manipulation}
.notes{position:absolute;top:calc(env(safe-area-inset-top) + 96px);left:12px;right:12px;display:flex;flex-direction:column;align-items:center;gap:8px}
.note{max-width:100%;display:flex;align-items:center;height:44px;padding:0 16px;border-radius:22px;background:#202124d9;box-shadow:0 0 0 .5px #fff3;pointer-events:auto;white-space:nowrap;animation:in .18s}
.note span{overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.note button{flex:none;height:44px;line-height:44px;padding:0 16px 0 14px;margin-right:-16px;color:#7fd6ff}
.hint{height:44px;display:flex;align-items:center;pointer-events:auto;opacity:.92;animation:in .18s}
.hint i{font-style:normal;font-size:13px;line-height:32px;padding:0 14px;border-radius:16px;background:#202124eb;box-shadow:0 0 0 .5px #fff3;white-space:nowrap}
.voice{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:12px;height:40px;display:flex;align-items:center;gap:7px;padding:0 15px 0 11px;border-radius:20px;background:#202124d9;box-shadow:0 0 0 .5px #fff3;pointer-events:auto;animation:in .18s}
.voice svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
@keyframes in{from{opacity:0}}
.dim{position:absolute;inset:0;background:#0007;pointer-events:auto;touch-action:none;transition:opacity .22s}
.sheet{position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;max-height:86%;overflow-y:auto;overscroll-behavior:contain;padding:20px 0 calc(12px + env(safe-area-inset-bottom));background:#1c1c1f;border-radius:20px 20px 0 0;transition:transform .26s cubic-bezier(.2,.8,.2,1)}
.away .dim,.dim.away{opacity:0}
.away .sheet{transform:translateY(100%)}
h2{font-size:19px;font-weight:600;padding:0 20px 6px}
p{font-size:14px;color:#9a9aa2;padding:0 20px 12px}
ol{padding:0 20px 10px 42px;font-size:16px;line-height:1.35}
li{padding:6px 0 6px 4px}
.row{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:10px 20px;font-size:17px;line-height:1.25;position:relative}
.row::before{content:"";position:absolute;left:20px;right:0;top:0;height:.5px;background:#ffffff2e}
.row:active,.last:active{background:#ffffff1f}
.row small{margin-left:auto;font-size:15px;color:#9a9aa2;text-align:right}
.last{display:block;width:100%;min-height:54px;line-height:54px;margin-top:6px;text-align:center;font-size:17px;color:#7fd6ff}
.busy{display:flex;align-items:center;gap:14px;font-size:17px;padding:6px 20px 14px;font-variant-numeric:tabular-nums}
.busy::before{content:"";flex:none;width:22px;height:22px;border-radius:50%;border:2.5px solid #7fd6ff44;border-top-color:#7fd6ff;animation:turn .9s linear infinite}
@keyframes turn{to{transform:rotate(1turn)}}
.card{display:flex;gap:8px;margin:4px 20px 14px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#2f6bff,#7a4dff)}
.card div{flex:1;min-width:0}
.card div:first-child{flex:1.15}
.card b{display:block;font-size:22px;line-height:1.2;font-weight:700;white-space:nowrap;letter-spacing:-.2px}
.card span{font-size:12px;color:#fffc}
@media (prefers-reduced-motion:reduce){.sheet,.dim{transition:none}}
`;
const STAYS = 3500, QUIET = 6000, LONGER = 5000;

/** Элемент со всем нужным сразу. */
export function make(tag, props = {}, ...inside) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...inside);
  return e;
}

/** Линейные значки, все в клетке 24 на 24. */
const ICONS = {
  home: 'M4 11.2 12 4l8 7.2M6 9.6V19a1 1 0 0 0 1 1h3.5v-5h3v5H17a1 1 0 0 0 1-1V9.6', search: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6ZM15.8 15.8 20 20',
  skip: 'M4 6.5v11l7.5-5.5L4 6.5ZM11.5 6.5v11L19 12l-7.5-5.5ZM20.5 6.5v11', inbox: 'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-5l-3.8 3.4V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5ZM8 10.5h8',
  voice: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4ZM16 9.5l5 5M21 9.5l-5 5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.6-3.8 3.6-6 7.5-6s6.9 2.2 7.5 6', save: 'M12 4v11M7.5 10.8 12 15.3l4.5-4.5M5 19.5h14',
};
/** Значок по имени. */
export const draw = name => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
};

let host = null, all = null, notes = null;

/** Сайт может перестроить страницу и выбросить чужое, поэтому своё место проверяем каждый раз. */
export function root() {
  if (!host) {
    host = make('div', {id: 'adskip-ui'});
    // Выше всего, что рисует сайт.
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483646;pointer-events:none';
    notes = make('div', {className: 'notes'});
    all = make('div', {className: 'all'}, notes);
    host.attachShadow({mode: 'open'}).append(make('style', {textContent: CSS}), all);
  }
  if (!host.isConnected) document.documentElement.append(host);
  return all;
}

/** Нажатие: ошибка в нашем коде не должна уходить наружу, сайт за неё не отвечает. */
export const tap = (what, run) => e => {
  e.preventDefault();
  e.stopPropagation();
  Promise.resolve().then(() => run(e)).catch(x => fault(what, x));
};

// --- Короткие сообщения ------------------------------------------------

/** Место для одного сообщения. Новое сменяет прошлое. */
class Spot {
  #box = null;
  #timer = 0;
  kind = '';

  /** first: стоять выше остальных. */
  constructor(first) {
    this.first = first;
  }

  put(kind, box, stays) {
    this.hide();
    root();
    if (this.first) notes.prepend(box);
    else notes.append(box);
    this.#box = box;
    this.kind = kind;
    this.stay(stays);
  }

  stay(ms) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.hide(), ms);
  }

  hide() {
    clearTimeout(this.#timer);
    this.#box?.remove();
    this.#box = null;
    this.kind = '';
  }

  line(text, action, run) {
    const since = performance.now();
    this.words = make('span', {textContent: text});
    const box = make('div', {className: 'note'}, this.words);
    if (action) box.append(make('button', {textContent: action, onclick: tap(action, () => {
      if (performance.now() - since < TWICE) return null;
      this.hide();
      return run();
    })}));
    return box;
  }
}

/** Второе касание подряд предназначалось прошлому сообщению: новое стоит на том же месте. */
const TWICE = 400;

/** О ролике на экране и обо всём остальном. Места разные: «Реклама пропущена» не должна стирать «Сохранить» у скачанного ролика. */
const clip = new Spot(false), other = new Spot(true);

/** О ролике на экране. */
export const note = (text, action, run) => clip.put('note', clip.line(text, action, run), STAYS);

/** Ход сохранения. Слова меняются на месте. */
export function going(text, cancel) {
  if (other.kind !== 'going') other.put('going', other.line(text, 'Отмена', cancel), STAYS);
  other.words.textContent = text;
  other.stay(STAYS);
}

/** Итог, к ролику на экране не относится: листание его не убирает. */
export const done = (text, action, run, stays = LONGER) => other.put('done', other.line(text, action, run), stays);

/** Сохранение отменили. */
export const stopped = () => other.hide();

/** Неброская кнопка на паузе. Сообщение с «Вернуть» важнее. */
export function hint(text, run) {
  if (clip.kind === 'note') return;
  clip.put('hint', make('button', {className: 'hint', onclick: tap('кнопка на паузе', () => {
    clip.hide();
    run();
  })}, make('i', {textContent: text})), QUIET);
}

/** Ролик пошёл дальше: кнопка паузы больше не нужна. */
export function resumed() {
  if (clip.kind === 'hint') clip.hide();
}

/** Лента перелистнута: сообщение о прошлом ролике больше не нужно. */
export const left = () => clip.hide();

// --- Лист снизу --------------------------------------------------------

/** Лист, который выезжает снизу. Один на экране. */
export class Sheet {
  static #open = null;
  #box;
  #body;
  /** Человек закрыл лист: работу для него можно бросить. */
  closed = false;

  constructor() {
    Sheet.#open?.close();
    Sheet.#open = this;
    this.#body = make('div', {className: 'sheet'});
    this.#box = make('div', {className: 'away'}, make('div', {className: 'dim', onclick: tap('лист', () => this.close())}), this.#body);
    root().append(this.#box);
    this.#box.getBoundingClientRect();
    this.#box.className = '';
  }

  clear() {
    this.#body.replaceChildren();
    return this;
  }

  head(title, text) {
    this.#body.append(make('h2', {textContent: title}));
    if (text) this.#body.append(make('p', {textContent: text}));
    return this;
  }

  add(element) {
    this.#body.append(element);
    return this;
  }

  /** Что сделать по порядку. */
  steps(list) {
    return this.add(make('ol', {}, ...list.map(textContent => make('li', {textContent}))));
  }

  /** Строка-кнопка. side: слова справа. */
  row(text, run, side) {
    const row = make('button', {className: 'row', onclick: tap(text, () => run(row))}, make('span', {textContent: text}));
    if (side) row.append(make('small', {textContent: side}));
    return this.add(row);
  }

  /** Крутится колесо. Ответ: функция, которая меняет слова. */
  busy(text) {
    const box = make('div', {className: 'busy', textContent: text});
    this.clear().add(box).last('Отмена');
    return text => {
      box.textContent = text;
    };
  }

  last(text) {
    return this.add(make('button', {className: 'last', textContent: text, onclick: tap('лист', () => this.close())}));
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    if (Sheet.#open === this) Sheet.#open = null;
    this.#box.className = 'away';
    this.#box.style.pointerEvents = 'none';
    setTimeout(() => this.#box.remove(), 300);
    this.onclose?.();
  }
}
