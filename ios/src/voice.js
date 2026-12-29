import {busy} from './deck.js';
import {say} from './log.js';
import {draw, make, root, tap} from './ui.js';
import {now, why} from './util.js';

/** Кнопки звука у самого сайта. */
const SITE = '[data-key-interaction*="mute"], [data-e2e*="volume"], [data-e2e*="sound"]';
/** Сколько мс верим, что звук пропал от нажатия на кнопку сайта. */
const RECENT = 800;
/** Сколько раз включать звук одному ролику: если сайт его снова выключает, спорить с ним не надо. */
const TRIES = 3;

const go = v => v.play().catch(e => say(`звук: ролик не запустился, ${why(e)}`));

/** Звук туда и обратно. В ответ на нажатие это снимает с ролика запрет, насовсем. Без нажатия Safari останавливает ролик: продолжаем. */
function loosen(v) {
  const goes = !v.paused;
  v.muted = !v.muted;
  v.muted = !v.muted;
  if (goes && v.paused) go(v);
}

/**
 * Звук. Сайт в Safari начинает без него: iPhone разрешает звук каждому <video> отдельно и только по нажатию, а листание нажатием не
 * считает. Но разрешён и тот ролик, который запускают сразу после конца уже разрешённого. Поэтому человек нажимает один раз, а дальше
 * свой разрешённый ролик объявляет о конце перед тем, как включить звук следующему.
 */
export class Voice {
  #key = make('video', {muted: true, playsInline: true});
  #free = false;
  /** Человек хочет звук. */
  #want = false;
  #video = null;
  #clip = '';
  #tries = 0;
  #site = -RECENT;
  #button = make('button', {className: 'voice', onclick: tap('звук', () => this.#on())}, draw('voice'), 'Включить звук');

  constructor() {
    for (const name of ['touchend', 'click']) addEventListener(name, () => this.#touch(), {capture: true, passive: true});
    addEventListener('click', e => {
      if (e.target.closest?.(SITE)) this.#site = now();
    }, {capture: true, passive: true});
    // Без этого Safari до 18.4 открывает ролик своим плеером на весь экран.
    for (const v of document.querySelectorAll('video')) v.playsInline = true;
    document.addEventListener('loadstart', e => {
      if (e.target.tagName === 'VIDEO') e.target.playsInline = true;
    }, true);
  }

  /** Для отчёта. */
  get state() {
    return `${this.#want ? 'включён' : 'выключен'}, ${this.#free ? 'разрешён' : 'не разрешён'}`;
  }

  #touch() {
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    // Плееров у сайта несколько, и ходят они по кругу. Разрешаем сразу всем: так звук останется, даже если приём с концом ролика уберут.
    for (const v of [this.#key, ...document.querySelectorAll('video, audio')]) loosen(v);
    this.#free = true;
  }

  #on() {
    this.#want = true;
    this.#tries = 0;
    this.#show(false);
    if (this.#video) this.#unmute(this.#video);
  }

  #unmute(v) {
    const goes = !v.paused;
    this.#key.dispatchEvent(new Event('ended'));
    // Сначала запуск: он снимает запрет с ролика.
    if (goes) go(v);
    v.muted = false;
    if (!goes || !v.paused) return;
    // Запрет остался, и Safari остановил ролик прямо в прошлой строке. Пусть играет хотя бы без звука, а человек нажмёт ещё раз.
    say('[внимание] звук не разрешён');
    this.#want = false;
    v.muted = true;
    go(v);
  }

  /** Зовётся вместе с плеером. id: ролик, v: его <video> или музыка фотографий. */
  beat(id, v) {
    if (v !== this.#video || id !== this.#clip) {
      this.#video = v;
      this.#clip = id;
      this.#tries = 0;
    }
    if (!v) return this.#show(false);
    const goes = !v.paused && v.currentTime > 0;
    if (goes && !v.muted) this.#want = true;
    else if (goes && this.#want) {
      if (now() - this.#site < RECENT) this.#want = false;
      else if (this.#free && this.#tries++ < TRIES) this.#unmute(v);
    }
    this.#show(v.muted && !this.#want && !busy());
  }

  #show(on) {
    if (on === this.#button.isConnected) return;
    if (on) root().append(this.#button);
    else this.#button.remove();
  }
}
