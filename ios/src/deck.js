/** Что сайт показывает прямо сейчас. Знаем только разметку: переменные страницы из расширения не видны. */

const CARDS = 'article[data-scroll-index], article[data-e2e="recommend-list-item-container"], [data-e2e="recommend-list-item-container"]';
const PATH = /^\/@([^/]*)\/(video|photo)\/(\d{16,22})/, NUMBER = /-(\d{16,22})$/;

/** Ролик открыт отдельной страницей или окном: сайт пишет его номер в адрес. */
function opened() {
  const m = PATH.exec(location.pathname);
  return m && {author: m[1], id: m[3], photo: m[2] === 'photo'};
}

/** Метки, которые сайт ставит на карточках рекламодателей. */
const PROMO = '[data-e2e="ad-tag"], [data-e2e="ttam-ads-cta"]';

/** Что в карточке: video, photo, live (прямой эфир) или пусто, пока сайт её не заполнил. */
export function kind(card) {
  // Плеер проверяем первым: пока автор в эфире, ссылка на эфир есть и в его обычных роликах.
  if (card?.querySelector('[id^="xgwrapper-"] video')) return 'video';
  if (card?.querySelector('[data-swiper-slide-index], .swiper')) return 'photo';
  // Эфир это ссылка во всю карточку. Маленькая бывает и у обычного ролика, пока его плеер не появился: это значок автора.
  const all = card?.getBoundingClientRect();
  for (const link of card?.querySelectorAll('a[href$="/live"]') ?? []) {
    const r = link.getBoundingClientRect();
    if (r.width > all.width / 2 && r.height > all.height / 3) return 'live';
  }
  return '';
}

/** Общий слой с подписями поверх ленты: в одной из вёрсток он вынесен из карточек. */
const layer = () => document.querySelector('[data-e2e="anchoring-chrome-host"]');

/** Подпись «Реклама» от TikTok: own: в самой карточке. layer: в общем слое, а он меняется позже карточки. Пусто: подписи нет. */
export const promo = card => card.querySelector(PROMO) ? 'own' : layer()?.querySelector(PROMO) ? 'layer' : '';

/** Чей ролик сейчас в этом плеере. Плееров у сайта несколько, и ходят они по кругу. */
export const owner = video => NUMBER.exec(video?.closest('[id^="xgwrapper-"]')?.id ?? '')?.[1] ?? '';

/** Номер ролика в карточке. У фотографий плеера нет, номер стоит на самой карточке. У эфира там номер комнаты, его не берём. */
function number(card) {
  const player = NUMBER.exec(card?.querySelector('[id^="xgwrapper-"]')?.id ?? '')?.[1];
  return player ?? (kind(card) === 'photo' ? card.querySelector('[data-player-item-id]')?.dataset.playerItemId ?? '' : '');
}

/** Окно просмотра поверх страницы: из профиля, поиска и чатов. Под ним остаётся лента, но смотрят не её. */
export const viewer = () => [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].find(e => e.querySelector('[id^="xgwrapper-"]') && e.getBoundingClientRect().height > 0);

/** Сайт показал окно входа, вопрос о возрасте или проверку «не робот». Оно важнее всего нашего, пока человек сам его не закроет. */
export const busy = () => document.querySelector('#app[inert], #login-modal, .captcha-verify-container') !== null;

/** Насколько элемент закрывает середину экрана, в долях высоты. */
function centred(e) {
  const r = e.getBoundingClientRect();
  return r.width > 0 ? Math.min(r.bottom, innerHeight * .75) - Math.max(r.top, innerHeight * .25) : 0;
}

const cards = () => [...document.querySelectorAll(CARDS)];

/** Карточка на экране. */
function shown(all = cards()) {
  let best = null, most = innerHeight * .25;
  for (const c of all) {
    const n = centred(c);
    if (n > most) [best, most] = [c, n];
  }
  return best;
}

/** Плеер на экране: играющий важнее стоящего, а из них тот, что больше на виду. */
function player(room = document) {
  let best = null, most = 0;
  for (const v of room.querySelectorAll('video')) {
    const r = v.getBoundingClientRect(), w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (w < 80 || h < 80 || v.checkVisibility?.({visibilityProperty: true}) === false) continue;
    const area = w * h * (v.paused ? 1 : 1.6);
    if (area > most) [best, most] = [v, area];
  }
  return best;
}

/** Кто автор: из карточки, а где сайт держит подписи отдельно, из общего слоя поверх ролика. */
function author(card) {
  for (const room of [card, layer()]) for (const link of room?.querySelectorAll('a[href^="/@"]') ?? []) {
    const name = /^\/@([^/?#]+)/.exec(link.getAttribute('href'))?.[1];
    if (name) return name;
  }
  return '';
}

/** Ролик на экране и соседи: {id, author, card, video, next, before, after}. next: номер следующего ролика. */
export function scene() {
  const over = viewer(), all = over ? [] : cards(), card = over ?? shown(all), at = all.indexOf(card), path = opened(), video = player(card ?? document), own = owner(video) || number(card), id = own || path?.id || '';
  return {id, author: own && path?.id !== own ? author(card) : path?.author ?? '', card, video, next: number(all[at + 1]), before: all[at - 1] ?? null, after: at < 0 ? null : all[at + 1] ?? null};
}
