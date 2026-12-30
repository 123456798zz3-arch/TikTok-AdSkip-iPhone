import {Link} from '../../src/link.js';
import {fault, relay} from '../../src/log.js';

/**
 * Невидимая страница внутри приложения TikTok. Поиск рекламы в ней тот же, что в версии для Safari, а лента, плеер и сеть остаются
 * у мода: он говорит, какие ролики смотреть, и сам перематывает найденное. Разговаривают они сообщениями: сюда через $hear, отсюда
 * через обработчик adskip.
 */
const send = m => webkit.messageHandlers.adskip.postMessage(m);

// Журнал один на всех и живёт у мода.
relay(text => send({t: 'say', text}));
addEventListener('error', e => fault('непойманная', e.error ?? {name: e.message}));
addEventListener('unhandledrejection', e => fault('непойманная', e.reason));

if (typeof VideoDecoder === 'function') start();
else send({t: 'old'});

function start() {
  const link = new Link(send);
  link.onready = () => send({t: 'ready', place: link.place});
  // Поиск начал заново и о роликах ничего не помнит.
  link.onfall = () => send({t: 'fell'});
  globalThis.$hear = m => {
    if (m.t === 'hide') link.hide(m.on);
    else if (m.t === 'report') link.report(m.ask, m.ms).then(text => send({t: 'reported', n: m.n, text}));
    else link.post(m);
  };
  send({t: 'open'});
}
