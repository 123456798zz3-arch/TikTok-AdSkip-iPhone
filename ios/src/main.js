import {desktop, mobile} from './desk.js';
import {fault, last, say} from './log.js';
import {Page} from './page.js';
import {menu} from './menu.js';
import {Phone} from './phone.js';
import {Sheet, done} from './ui.js';

// Журнал виден из консоли на компьютере, когда айфон подключён к Mac.
globalThis.$adskipLog = last;

if (document.body) start();
else addEventListener('DOMContentLoaded', start, {once: true});

async function start() {
  try {
    const state = await desktop();
    if (state === 'mobile') done('Реклама не пропускается', 'Включить', () => mobile(false), 15_000);
    if (state === 'stuck') explain();
    if (state !== 'ready') return;
    // Ошибки, которые никто не поймал. На айфоне их больше нигде не увидеть, а в отчёте они будут. Чужие, самого сайта, не нужны: в их
    // следе есть адреса, а наш код Safari адреса не имеет.
    const mine = e => typeof e?.stack === 'string' && !/https?:\/\//.test(e.stack);
    addEventListener('error', e => mine(e.error) && fault('непойманная', e.error));
    addEventListener('unhandledrejection', e => mine(e.reason) && fault('непойманная', e.reason));
    if (typeof VideoDecoder === 'function') run();
    else done('Обнови iOS: пропуску рекламы нужен Safari 16.4 или новее', null, null, 15_000);
  } catch (e) {
    fault('запуск', e);
    failed();
  }
}

function run() {
  const page = new Page(facts), phone = new Phone({
    skip: () => menu([
      ['Скачать без водяного знака', () => page.save()],
      ['Пожаловаться на пропуск', () => page.complain()],
      ['Вид для телефона', () => phone.toggle(), phone.on ? 'включён' : 'выключен'],
    ]),
    save: () => page.save(),
  });
  page.link.onready = () => done('Пропуск рекламы включён', null, null, 2500);
  say(`страница открыта, ${facts().replaceAll('\n', ', ')}`);

  /** Телефон и условия для отчёта: ничего, по чему можно узнать человека. */
  function facts() {
    const safari = `${/Version\/([\d.]+)/.exec(navigator.userAgent)?.[1] ?? '?'} (${/\((\w+)/.exec(navigator.userAgent)?.[1] ?? '?'}, ${navigator.platform})`, app = typeof GM_info === 'object' ? GM_info.scriptHandlerVersion : '?';
    return [`Safari ${safari}, Userscripts ${app}, экран ${screen.width}x${screen.height} x${devicePixelRatio}, окно ${innerWidth}x${innerHeight}`,
      `Ядер ${navigator.hardwareConcurrency ?? '?'}, поиск ${page?.link.place ?? 'не начат'}, вид для телефона ${phone?.on ? 'включён' : 'выключен'}, вёрстка ${phone?.kind ?? '?'} ${page?.items.kinds ?? ''}`,
      `Звук ${page?.voice.state ?? '?'}, последняя перемотка ${page?.play.took ?? 0} мс`].join('\n');
  }
}

/** Сами открыть страницу для компьютера не смогли: пусть это сделает Safari. */
function explain() {
  new Sheet().head('Включи версию для компьютера', 'Реклама пропускается только в ней. Вид останется удобным для телефона.')
    .steps(['Нажми значок слева от адреса сайта', 'Открой «Настройки сайта». Если их не видно, сначала нажми три точки', 'Включи версию для компьютера и обнови страницу']).last('Понятно');
}

/** Страница для компьютера не пришла. */
function failed() {
  const sheet = new Sheet().head('TikTok не открылся', 'Проверь интернет или VPN и попробуй ещё раз.');
  sheet.row('Попробовать ещё раз', () => location.reload());
  sheet.row('Открыть обычный сайт, без пропуска рекламы', () => mobile(true));
  sheet.last('Закрыть');
}
