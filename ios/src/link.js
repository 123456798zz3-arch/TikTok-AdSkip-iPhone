import {brain, nearEyes} from './brain.js';
import {Plain} from './util.js';
import {fault, say} from './log.js';
import {film, text} from './load.js';
import {code} from './self.js';
import {models} from './nets.js';

/** Сколько мс ждать, пока поток отзовётся. На холодном телефоне разбор кода занимает заметное время. */
const PATIENCE = 8000, STEP = 250;

/**
 * Зовёт run, если ждать пришлось дольше PATIENCE. Считаем шаги, а не часы: свёрнутую страницу Safari замораживает вместе с потоками, и
 * по часам вышло бы, что они молчали всё это время. Ответ: как перестать ждать.
 */
function patience(run) {
  let left = PATIENCE / STEP;
  const timer = setInterval(() => {
    if (document.hidden || --left > 0) return;
    clearInterval(timer);
    run();
  }, STEP);
  return () => clearInterval(timer);
}

/**
 * Окно, в котором можно завести поток. Страница сайта разрешает потоки только со своих адресов, и на расширение этот запрет тоже
 * действует. У текстовой страницы того же сайта запретов нет, поэтому поток заводим из неё.
 */
function room() {
  return new Promise((done, fail) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'display:none';
    frame.src = '/robots.txt';
    const calm = patience(() => fail(new Error('страница для потока не открылась')));
    frame.onload = () => {
      calm();
      let own = null;
      try {
        own = frame.contentWindow.Worker && frame.contentWindow;
      } catch (e) {
        // Сервер запретил показывать страницу в рамке: вместо неё чужая пустая.
        fault('рамка для потока', e);
      }
      if (own) done(own);
      else fail(new Error('страница для потока закрыта'));
    };
    document.documentElement.append(frame);
  });
}

/**
 * Связь страницы с поиском. Поиск и чтение текста живут в двух потоках: так они не мешают прокрутке и друг другу. Если потока не
 * дали или он умер, поиск работает прямо здесь короткими шагами.
 * told: пришли новости о ролике.
 */
export class Link {
  #port = null;
  #threads = [];
  #waiting = [];
  #unwanted = new Set();
  #asked = new Map();
  #count = 0;
  #near = false;
  /** Перестать ждать потоки. */
  #calm = () => {};
  /** Поиск готов работать. fell: он начал заново и о роликах ничего не знает. */
  onready = () => {};
  onfall = () => {};

  constructor(told) {
    this.told = told;
    this.#far().catch(e => {
      fault('поток не создан', e);
      this.#fall('потоков нет');
    });
  }

  /** Для отчёта: где идёт поиск. */
  get place() {
    return this.#near ? 'на странице' : 'в потоке';
  }

  async #far() {
    const {Worker} = await room();
    const url = URL.createObjectURL(new Blob([`const $make = ${code};\n$make().$brain$src.thread();`], {type: 'text/javascript'})), door = new MessageChannel(), ready = new Set();
    const [search, eyes] = this.#threads = [new Worker(url), new Worker(url)], since = performance.now();
    this.#calm = patience(() => this.#fall('поток молчит'));
    for (const [role, w] of [['brain', search], ['eyes', eyes]]) {
      w.onerror = e => {
        e.preventDefault?.();
        this.#fall(`поток ${role} остановился${e.lineno ? `, ${e.lineno}:${e.colno}` : ''}`);
      };
      w.onmessage = ({data}) => {
        if (data.t !== 'ready') {
          this.#hear(data);
          return;
        }
        ready.add(role);
        if (ready.size < 2) return;
        this.#calm();
        URL.revokeObjectURL(url);
        say(`потоки готовы за ${Math.round(performance.now() - since)} мс`);
        this.#port = m => search.postMessage(m.m, m.move);
        this.#flush();
        this.onready();
      };
    }
    search.postMessage({role: 'brain', port: door.port1}, [door.port1]);
    models().then(files => {
      if (!this.#near) eyes.postMessage({role: 'eyes', port: door.port2, models: files}, [door.port2, files.kernels.buffer, files.find.buffer, files.read.buffer]);
    }, e => this.#fall(`файлы сетей не распаковались, ${e?.name}`));
  }

  /** Потоков больше нет: продолжаем на странице. Начатое придётся повторить. */
  #fall(why) {
    if (this.#near) return;
    say(`[внимание] ${why}, поиск пойдёт на странице`);
    this.#calm();
    for (const w of this.#threads) {
      w.onmessage = null;
      w.terminate();
    }
    this.#unwanted.clear();
    this.#here();
    this.onfall();
    this.onready();
  }

  #here() {
    this.#near = true;
    let hear = () => {};
    brain({post: m => queueMicrotask(() => this.#hear(m)), hear: run => { hear = run; }}, nearEyes(models));
    this.#port = ({m}) => queueMicrotask(() => hear(m));
    this.#flush();
  }

  /** Страница скрылась или вернулась. В фоне Safari может убить поток молча, поэтому после возвращения спрашиваем, живы ли оба. */
  hide(on) {
    this.post({t: 'hide', on});
    if (on || this.#near || !this.#port) return;
    this.#calm();
    this.#calm = patience(() => this.#fall('поток не вернулся из фона'));
    this.post({t: 'ping'});
  }

  #flush() {
    for (const m of this.#waiting.splice(0)) this.#port(m);
  }

  post(m, move = []) {
    if (this.#port) this.#port({m, move});
    else this.#waiting.push({m, move});
  }

  #hear(m) {
    if (m.t === 'say') say(m.text);
    else if (m.t === 'clip') this.told(m);
    else if (m.t === 'pong') this.#calm();
    else if (m.t === 'file' || m.t === 'text') this.#fetch(m);
    else if (m.t === 'drop') this.#unwanted.add(m.n);
    else if (m.t === 'reported') {
      this.#asked.get(m.n)?.(m.text);
      this.#asked.delete(m.n);
    }
  }

  /** Файлы ролика сервер отдаёт только странице сайта, поэтому качает она. */
  async #fetch(m) {
    // Новый поиск считает просьбы заново. Ответ на просьбу прежнего достался бы чужому ролику.
    const port = this.#port, asks = () => port === this.#port;
    try {
      const data = m.t === 'file' ? await film(m, () => asks() && !this.#unwanted.has(m.n)) : await text(m.urls);
      if (data && asks()) this.post({t: 'got', n: m.n, data}, data.buffer ? [data.buffer] : []);
    } catch (e) {
      if (asks()) this.post({t: 'got', n: m.n, ...e instanceof Plain ? {plain: e.message} : {lost: e?.name || 'Error'}});
    } finally {
      if (asks()) this.#unwanted.delete(m.n);
    }
  }

  /** Текст отчёта. Поиск мог умереть, поэтому ждём не вечно. */
  report(ask, ms) {
    const n = ++this.#count;
    return new Promise(done => {
      this.#asked.set(n, done);
      setTimeout(() => {
        if (this.#asked.delete(n)) done('');
      }, ms + 3000);
      this.post({t: 'report', n, ms, ...ask});
    });
  }
}
