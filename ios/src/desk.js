import {Plain} from './util.js';

/**
 * Нужную нам страницу сайт отдаёт только тому, кто назвался компьютером. Обычно для этого в Safari включают «Версию для компьютера»,
 * но в новых iOS Safari и с ней может назваться для TikTok айфоном, и тогда приходит мобильная страница с просьбой открыть
 * приложение. Поэтому загружаем страницу для компьютера сами: человеку ничего включать не надо.
 */
const PHONE = /iPhone|iPad|iPod/, VERSION = /Version\/([\d.]+)/.exec(navigator.userAgent)?.[1] ?? '26.0';
const MAC = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${VERSION} Safari/605.1.15`;
/** Заголовки для наших запросов к сайту. Айфону он и данные ролика отдаёт другими, без списка файлов. */
export const agent = PHONE.test(navigator.userAgent) ? {'User-Agent': MAC} : {};
/** Текстовая страница того же сайта: своего кода и запретов в ней нет. */
const EMPTY = '/robots.txt';
/** Вход работает и на мобильной странице, его не трогаем. */
const ALONE = /^\/(login|signup|logout)\b/;
/** Сколько мс ждать страницу. */
const PATIENCE = 12_000;
/** Человек попросил оставить в этой вкладке обычный сайт. */
const KEEP = 'adskip-mobile';
/** Сколько раз уходили на текстовую страницу, не дождавшись там самих себя, и сколько раз можно. */
const TRIED = 'adskip-tried', TRIES = 2;

/** Адрес, по которому откроется страница для компьютера. */
export const address = to => PHONE.test(navigator.userAgent) && !ALONE.test(to) ? `${EMPTY}#${encodeURIComponent(to)}` : to;

/** Выполняется в мире страницы раньше кода сайта. Сайт подписывает запросы именем браузера, поэтому в заголовке должно быть то же имя. */
function disguise(agent) {
  const own = url => new URL(url, location.href).origin === location.origin, mine = new WeakSet(), ask = window.fetch;
  const {open, send} = XMLHttpRequest.prototype, {play} = HTMLMediaElement.prototype;
  for (const [name, value] of [['userAgent', agent], ['appVersion', agent.slice(8)], ['platform', 'MacIntel']]) {
    Object.defineProperty(Navigator.prototype, name, {configurable: true, get: () => value});
  }
  XMLHttpRequest.prototype.open = function (method, url) {
    if (own(url)) mine.add(this);
    else mine.delete(this);
    return open.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (mine.has(this)) this.setRequestHeader('User-Agent', agent);
    return send.apply(this, arguments);
  };
  window.fetch = (input, init) => {
    const request = new Request(input, init);
    if (own(request.url)) request.headers.set('User-Agent', agent);
    return ask(request);
  };
  // Без этого iPhone развернул бы ролик на весь экран.
  HTMLMediaElement.prototype.play = function () {
    this.playsInline = true;
    return play.apply(this, arguments);
  };
}

/** Правила безопасности сайта остаются в силе и на странице, которую записали мы. Свой код ставим перед ними. */
function guard(policy) {
  const rules = (policy ?? '').split(';').filter(r => r.trim() && !/^\s*(report-uri|report-to|frame-ancestors|sandbox)\b/.test(r)).join(';');
  return rules ? `<meta http-equiv="Content-Security-Policy" content="${rules.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">` : '';
}

/**
 * Ответ: ready: страница для компьютера открыта, можно работать. leaving: сейчас сменится. alone: нам здесь делать нечего. mobile: человек
 * оставил обычный сайт. stuck: на текстовой странице приложение нас не запускает. Звать первым: запись страницы снимает всех слушателей с document и window. Ошибка: страница не пришла.
 */
export async function desktop() {
  if (location.pathname !== EMPTY) {
    // Без данных веб-приложения это справка, правила или другая посторонняя страница.
    if (ALONE.test(location.pathname) || !document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__')) return 'alone';
    if (!PHONE.test(navigator.userAgent)) return 'ready';
    if (sessionStorage.getItem(KEEP)) return 'mobile';
    const tried = Number(sessionStorage.getItem(TRIED));
    if (tried >= TRIES) return 'stuck';
    sessionStorage.setItem(TRIED, tried + 1);
    location.replace(address(location.pathname + location.search));
    return 'leaving';
  }
  if (!location.hash) return 'alone';
  sessionStorage.removeItem(TRIED);
  document.documentElement.style.background = '#000';
  document.body.hidden = true;
  const answer = await fetch(target(), {headers: agent, signal: AbortSignal.timeout(PATIENCE)}), html = await answer.text();
  if (!answer.ok || !/<head/.test(html) || html.includes('"isMobile":true')) throw new Plain(`страница для компьютера не пришла, ответ ${answer.status}`);
  // Сайт мог увести на другой адрес, например гостя на вход.
  const now = new URL(answer.url);
  if (ALONE.test(now.pathname)) {
    location.replace(now.href);
    return 'leaving';
  }
  history.replaceState(null, '', now.pathname + now.search);
  document.open();
  document.write(html.replace(/<head[^>]*>/, head => `${head}<script>(${disguise})(${JSON.stringify(MAC)})<\/script>${guard(answer.headers.get('content-security-policy'))}`));
  document.close();
  if (document.readyState === 'loading') await new Promise(done => {
    document.addEventListener('DOMContentLoaded', done, {once: true});
    setTimeout(done, PATIENCE);
  });
  return 'ready';
}

/** Куда человек шёл. Чужой адрес сюда не подсунуть: берём только путь на этом же сайте. */
function target() {
  const to = new URL(decodeURIComponent(location.hash.slice(1)) || '/foryou', location.origin);
  return to.origin === location.origin ? to.pathname + to.search : '/foryou';
}

/** Обычный сайт в этой вкладке и обратно. */
export function mobile(on) {
  if (on) sessionStorage.setItem(KEEP, '1');
  else sessionStorage.removeItem(KEEP);
  location.replace(on ? target() : address(location.pathname + location.search));
}
