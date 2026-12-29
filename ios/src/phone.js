import {busy, viewer} from './deck.js';
import {address} from './desk.js';
import {fault} from './log.js';
import {draw, make, tap} from './ui.js';

/**
 * Компьютерная версия сайта на экране телефона: ролик на весь экран, листание пальцем, комментарии шторкой снизу, а вместо бокового
 * меню панель внизу. Содержимое сайта не меняется, только место и размер. Если TikTok поменяет разметку, вид можно выключить.
 */
const FEED = /^\/(foryou|following|friends)?\/?$/, CLIP = /^\/@[^/]+\/(?:video|photo)\/\d+/, CHATS = /^\/messages(?:\/|$)/, LIVE = /^\/(?:live|@[^/]+\/live)(?:\/|$)/;
const BAR = 'calc(50px + env(safe-area-inset-bottom))', KEY = 'adskip-look';
const CSS = `
[data-ads-nav]{display:none!important}
html[data-ads],html[data-ads] body{overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
html[data-ads] body{padding-right:0!important}
html[data-ads=page] body{padding-bottom:${BAR}!important}
html[data-ads] [data-ads-row]{width:100%!important;min-width:0!important;max-width:none!important;padding-left:0!important;margin-left:0!important}
html[data-ads] [data-ads-main]{min-width:0!important;max-width:100%!important;margin-left:0!important;flex:1 1 100%!important}
html[data-ads] [role=dialog]{max-width:100vw!important}
[data-ads-outer]{width:0!important;min-width:0!important;flex:0 0 0!important;padding:0!important;margin:0!important;transform:none!important}
[data-ads-side]{position:fixed!important;inset:0 0 ${BAR}!important;width:100%!important;max-width:none!important;height:auto!important;padding:0!important;margin:0!important;transform:none!important;z-index:50!important;background:#121212!important}
[data-ads-side]>:not([data-ads-drawer]){display:none!important}
[data-ads-drawer]{position:absolute!important;inset:0!important;width:100%!important;max-width:none!important;height:100%!important;transform:none!important;margin:0!important}
[data-ads-drawer] div:has([data-e2e=dm-new-conversation-list],[data-e2e=inbox-notifications]),[data-ads-drawer] [data-e2e=dm-new-conversation-list],[data-ads-drawer] [data-e2e=inbox-notifications]{width:100%!important;max-width:none!important}
html[data-ads=chats] [data-ads-main]{position:fixed!important;inset:0!important;width:100%!important;overflow:hidden!important}
html[data-ads=chat] [data-ads-main]{position:fixed!important;inset:calc(44px + env(safe-area-inset-top)) 0 0!important;width:100%!important;height:auto!important}
html[data-ads=chat] [data-e2e=dm-new-chatbox]{width:100%!important;min-width:0!important;max-width:none!important;height:100%!important}
html[data-ads] :is(input,textarea,[contenteditable]){font-size:16px!important}
html[data-ads=feed] [data-e2e=cinema-playback-control-autoscroll] label{font-size:0!important;width:auto!important;min-width:0!important}
html[data-ads=feed] [data-e2e=cinema-playback-control-autoscroll] label::after{content:"Авто";font-size:12px}
html[data-ads=feed] [data-ads-main]{position:fixed!important;inset:0 0 ${BAR}!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important;background:#000}
html[data-ads=feed] [data-ads-main] div:has(#column-list-container):not([data-e2e]){position:static!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important}
html[data-ads=feed] [data-e2e=anchoring-player-column]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;padding:0!important}
html[data-ads=feed] [data-e2e=anchoring-chrome-host]{inset:0!important;width:100%!important;height:100%!important}
html[data-ads=feed] #column-list-container{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;padding:0!important;border-radius:0!important;overflow-x:hidden!important;scroll-snap-type:y mandatory!important;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y}
html[data-ads=feed] #column-list-container::-webkit-scrollbar{display:none}
html[data-ads=feed] #column-list-container>article{width:100%!important;max-width:none!important;height:100%!important;min-height:100%!important;margin:0!important;padding:0!important;border-radius:0!important;scroll-snap-align:start!important;scroll-snap-stop:always!important}
html[data-ads=feed] #column-list-container>article>div:not([data-e2e]){width:100%!important;height:100%!important;max-width:none!important;margin:0!important;padding:0!important}
html[data-ads=feed] article section[data-e2e=feed-video]{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important;margin:0!important;border-radius:0!important}
html[data-ads=feed] article section:not([data-e2e]):has([data-e2e=share-icon]){position:absolute!important;right:6px;bottom:84px;z-index:4;margin:0!important}
html[data-ads=feed] article video{object-fit:contain!important}
html[data-ads=feed] [data-e2e^=feed-navigation-]{opacity:.01!important;pointer-events:none!important}
html[data-ads=feed] [data-ads-main] aside:has([data-e2e=comment-sidebar]){position:fixed!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;width:100%!important;max-width:none!important;height:68%!important;z-index:70!important;border-radius:16px 16px 0 0;overflow:hidden;background:#121212;box-shadow:0 -8px 40px #000a}
html[data-ads=feed] aside:has([data-e2e=comment-sidebar])>div,html[data-ads=feed] [data-e2e=comment-sidebar]{width:100%!important;max-width:none!important;height:100%!important;margin:0!important;padding-top:0!important}
`;
/** Панель стоит ниже окон сайта: вход и вопросы о куках должны закрывать её, а не она их. */
const PANEL = `
:host{all:initial}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;height:${BAR};padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);background:#000;border-top:.5px solid #ffffff24;font:500 10px/1 -apple-system,system-ui,sans-serif;color:#ffffff8c}
button{all:unset;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;touch-action:manipulation}
button:active{opacity:.55}
button[aria-current]{color:#fff}
svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.own{color:#7fd6ff}
header{position:fixed;inset:0 0 auto;height:calc(44px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 16px 0;background:#121212;color:#f7f8fc;font:600 16px/44px -apple-system,system-ui,sans-serif;border-bottom:.5px solid #ffffff24}
.round{position:fixed;top:calc(env(safe-area-inset-top) + 64px);right:calc(env(safe-area-inset-right) + 12px);width:44px;height:44px;border-radius:50%;background:#1c1c1ecc;color:#7fd6ff;box-shadow:0 2px 12px #0008}
[hidden]{display:none!important}
`;
/** Куда ведут кнопки: метка кнопки сайта и адрес, если её нет. */
const PLACES = {home: ['nav-foryou', '/foryou'], search: ['nav-search', '/search'], inbox: ['nav-messages', '/messages'], user: ['nav-profile', '/login']};
/** Список чатов и уведомления сайт показывает внутри бокового меню. */
const DRAWERS = '[data-e2e="dm-new-conversation-list"],[data-e2e="inbox-notifications"]';

/** Метка стоит на одном элементе, с прежнего снимается. */
function mark(name, el) {
  for (const old of document.querySelectorAll(`[${name}]`)) if (old !== el) old.removeAttribute(name);
  if (el && !el.hasAttribute(name)) el.setAttribute(name, '');
}

export class Phone {
  /** Какой сейчас вид, для отчёта. */
  kind = '?';
  #style = make('style', {textContent: CSS});
  #host = make('div', {id: 'adskip-bar'});
  #nav = make('nav');
  #back = make('header', {textContent: '‹  Все чаты', hidden: true});
  /** Одна наша кнопка поверх окна просмотра и поверх сайта в обычном виде: панели там нет. */
  #round = make('button', {className: 'round', ariaLabel: 'AdSkip', hidden: true}, draw('skip'));
  #buttons = {};
  #chat = false;
  #chats = false;
  #chatsAt = 0;
  #emptyAt = 0;
  #last = '';

  /** act: {skip: открыть наш лист, save: сохранить ролик}. */
  constructor(act) {
    this.act = act;
    try {
      this.on = localStorage.getItem(KEY) !== 'off';
    } catch (e) {
      fault('вид для телефона', e);
      this.on = true;
    }
    this.#chat = CHATS.test(location.pathname) && /[?&]u=/.test(location.search);
    this.#host.style.cssText = 'all:initial;position:fixed;inset:auto 0 0;z-index:60';
    this.#host.attachShadow({mode: 'open'}).append(make('style', {textContent: PANEL}), this.#nav, this.#back, this.#round);
    for (const [name, text] of [['home', 'Лента'], ['search', 'Поиск'], ['skip', 'AdSkip'], ['inbox', 'Входящие'], ['user', 'Профиль']]) {
      this.#buttons[name] = make('button', {ariaLabel: text, onclick: tap(text, () => this.#go(name))}, draw(name), text);
      this.#nav.append(this.#buttons[name]);
    }
    this.#buttons.skip.className = 'own';
    this.#round.addEventListener('click', tap('AdSkip', () => this.act.skip()));
    this.#back.addEventListener('click', tap('к чатам', () => {
      this.#chat = false;
      this.#look();
    }));
    document.addEventListener('click', e => {
      // Окно просмотра из профиля и поиска сделано под широкий экран. Страница ролика та же лента, с ней всё работает.
      const tile = this.on && e.target.closest?.('a[href*="/video/"], a[href*="/photo/"]');
      if (tile && CLIP.test(tile.pathname) && tile.origin === location.origin) {
        e.preventDefault();
        e.stopPropagation();
        location.assign(address(tile.pathname));
        return;
      }
      const item = e.target.closest?.('[data-e2e="dm-new-conversation-item"]');
      if (!item || e.target.closest('[data-e2e="conversation-more-action"]')) return;
      this.#chat = true;
      setTimeout(() => this.#look(), 30);
    }, true);
    setInterval(() => this.#look(), 400);
    this.#look();
  }

  toggle() {
    this.on = !this.on;
    try {
      localStorage.setItem(KEY, this.on ? 'on' : 'off');
    } catch (e) {
      fault('вид для телефона', e);
    }
    this.#look();
  }

  #look() {
    try {
      if (!this.#host.isConnected) document.documentElement.append(this.#host);
      // Вход, вопрос о возрасте и проверка «не робот» занимают весь экран.
      this.#host.style.display = busy() ? 'none' : 'block';
      const over = viewer() !== undefined;
      this.#host.style.zIndex = over ? 2147483000 : 60;
      if (this.on) this.#layout();
      else this.#plain();
      this.#round.hidden = this.on && !over;
      if (over) this.#nav.hidden = true;
      this.#saver();
    } catch (e) {
      fault('вёрстка', e);
    }
  }

  /** Сайт как есть. Остаётся только круглая кнопка, иначе вид было бы не вернуть. */
  #plain() {
    this.#style.remove();
    document.documentElement.removeAttribute('data-ads');
    for (const name of ['nav', 'outer', 'side', 'drawer', 'main', 'row']) mark(`data-ads-${name}`, null);
    this.#back.hidden = this.#nav.hidden = true;
  }

  /** Боковое меню узнаём по его ссылкам. Прячем самый большой блок, в котором, кроме меню, ничего нет. */
  #layout() {
    if (!this.#style.isConnected) (document.head ?? document.documentElement).append(this.#style);
    const path = location.pathname, link = document.querySelector('[data-e2e="nav-foryou"],[data-e2e="nav-explore"]');
    const main = document.querySelector('main') ?? document.querySelector('[id^="main-content"]') ?? document.querySelector('#column-list-container')?.parentElement ?? null;
    // Без колонки роликов это обычная страница, например советы на пустых «Подписках».
    const feed = (FEED.test(path) || CLIP.test(path)) && document.querySelector('#column-list-container') !== null;
    let nav = null;
    for (let el = link; el && el !== document.body && el.id !== 'app'; el = el.parentElement) {
      if (el.querySelector('main,video,article,#column-list-container,[id^=main-content],[data-e2e=user-page],[data-e2e=user-title]') || el.parentElement === document.body) break;
      if (el.getBoundingClientRect().width > 320 && getComputedStyle(el).position !== 'fixed') break;
      nav = el;
    }
    nav ??= document.querySelector('[data-ads-nav],[data-ads-outer]');
    const chats = CHATS.test(path);
    // Из присланного в чат ролика возвращаемся в тот же чат, а не к списку.
    if (chats && !this.#chats) {
      this.#chat = /[?&]u=/.test(location.search) || this.#chat && CLIP.test(this.#last);
      this.#chatsAt = performance.now();
    }
    this.#chats = chats;
    this.#last = path;
    // Уведомления сайт хранит и в скрытой шапке, она лежит вне меню.
    let list = null, side = null, drawer = null;
    if (nav) for (const el of nav.querySelectorAll(DRAWERS)) if (!list || el.matches('[data-e2e="inbox-notifications"]')) list = el;
    if (list) for (drawer = list; drawer !== nav; drawer = drawer.parentElement) if (drawer.parentElement.contains(link)) {
      side = drawer.parentElement;
      break;
    }
    // Сайт мог забыть выбранный чат. Пустое место не показываем, даём список.
    const box = chats && this.#chat && document.querySelector('[data-e2e="dm-new-chatbox"]');
    if (box && !box.querySelector('img,a,input,textarea,[contenteditable]')) {
      this.#emptyAt ||= performance.now();
      if (performance.now() - this.#emptyAt > 4000) {
        this.#chat = false;
        this.#emptyAt = 0;
      }
    } else this.#emptyAt = 0;
    const shown = side && !(chats && this.#chat && list.matches('[data-e2e="dm-new-conversation-list"]'));
    // У старой вёрстки чатов список и чат стоят рядом. Показываем их целиком, а приблизить можно двумя пальцами. С эфирами так же.
    const mode = chats ? list || performance.now() - this.#chatsAt < 5000 ? this.#chat ? 'chat' : 'chats' : 'wide' : feed ? 'feed' : LIVE.test(path) ? 'live' : 'page';
    if (document.documentElement.getAttribute('data-ads') !== mode) document.documentElement.setAttribute('data-ads', mode);
    mark('data-ads-nav', shown ? null : nav);
    mark('data-ads-outer', shown && nav !== side ? nav : null);
    mark('data-ads-side', shown ? side : null);
    mark('data-ads-drawer', shown ? drawer : null);
    mark('data-ads-main', main);
    mark('data-ads-row', main?.parentElement === document.body ? null : main?.parentElement);
    this.kind = `${mode}${feed ? document.querySelector('[data-e2e="anchoring-player-column"]') ? ' Б' : ' А' : ''}`;
    const want = mode === 'wide' || mode === 'live' ? `width=${mode === 'live' ? 960 : 760}, minimum-scale=0.3, maximum-scale=3` : 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover';
    let meta = document.querySelector('meta[name=viewport]');
    if (!meta) (document.head ?? document.documentElement).append(meta = make('meta', {name: 'viewport'}));
    if (meta.content !== want) meta.content = want;
    // Панель мешала бы клавиатуре в чате и плееру эфира.
    this.#nav.hidden = mode === 'chat' || mode === 'live' || mode === 'wide';
    this.#back.hidden = mode !== 'chat';
    const own = /^\/@[^/]+/.exec(document.querySelector('[data-e2e="nav-profile"]')?.closest('a')?.getAttribute('href') ?? '')?.[0] ?? '';
    const tab = chats ? 'inbox' : own && path.startsWith(own) ? 'user' : /^\/search/.test(path) ? 'search' : FEED.test(path) || feed ? 'home' : '';
    for (const [name, b] of Object.entries(this.#buttons)) {
      if (name === tab) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
  }

  #go(name) {
    if (name === 'skip') return this.act.skip();
    const [label, place] = PLACES[name], el = document.querySelector(`[data-e2e="${label}"]`), link = el?.closest('a,button') ?? el?.querySelector('a,button');
    // Повторное нажатие «Лента» обновляет её, как в самом TikTok.
    if (name === 'home' && FEED.test(location.pathname)) location.assign(address(place));
    else if (name === 'inbox' && CHATS.test(location.pathname)) {
      this.#chat = false;
      this.#look();
    } else if (name === 'search' || name === 'user' && !/^\/@[^/]/.test(link?.getAttribute('href') ?? '') || !link) location.assign(address(place));
    else link.click();
  }

  /** Кнопка сохранения под «Поделиться»: у обеих вёрсток столбик значков справа. */
  #saver() {
    for (const icon of document.querySelectorAll('[data-e2e="share-icon"]')) {
      const column = icon.closest('section') ?? icon.parentElement?.parentElement;
      if (!column || column.querySelector('[data-ads-save]')) continue;
      const button = make('div', {ariaLabel: 'Скачать без водяного знака', onclick: tap('сохранение', () => this.act.save())}, draw('save'), make('span', {textContent: 'без знака'}));
      button.setAttribute('role', 'button');
      button.setAttribute('data-ads-save', '');
      button.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px;width:48px;margin:8px auto 0;cursor:pointer;color:#fff;font:600 10px/1.1 -apple-system,system-ui,sans-serif;white-space:nowrap;filter:drop-shadow(0 1px 2px #0008)';
      button.firstChild.style.cssText = 'width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round';
      column.append(button);
    }
  }
}
