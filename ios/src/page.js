import {now} from './util.js';
import {fault, say} from './log.js';
import {Link} from './link.js';
import {Items} from './items.js';
import {BEAT, Play, Track} from './play.js';
import {add} from './stats.js';
import {EXTRA, ask, tell} from './complain.js';
import {save} from './save.js';
import {Voice} from './voice.js';
import {done, hint, left, note, resumed} from './ui.js';
import {busy, kind, owner, promo, scene} from './deck.js';

/** Как часто, в мс, искать ролик на экране, сообщать поиску место в нём и напоминать о неудавшихся. */
const LOOK = 250, TELL = 500, REMIND = 10_000;
/** Сколько взглядов подряд чужая карточка должна стоять на месте, чтобы пролистнуть её, и через сколько пробовать снова. */
const SETTLED = 2, AGAIN = 8;
/** Через сколько взглядов верить общему слою, если сверить автора не с чем. */
const LAYER = 6;
/** Через сколько мс на паузе предлагать сообщить об ошибке: двойное нажатие и перемотка тоже ненадолго ставят паузу. */
const STILL = 500;
/** Сколько роликов помнить. */
const KEEP = 200;

/** Лента: что на экране, что за ним, и всё, что с этими роликами происходит. */
export class Page {
  #tracks = new Map();
  /** На экране: {id, card, video, clip, track}. */
  #on = null;
  #wanted = '';
  #wantedAt = 0;
  #told = 0;
  #stopped = 0;
  #refused = new Set();
  voice = new Voice();
  /** Листание: место карточки в ленте, куда листал человек и сколько взглядов карточка стоит. */
  #place = -1;
  #way = 1;
  #still = 0;
  /** Сколько взглядов эта карточка на экране. */
  #looks = 0;

  /** facts: строки о телефоне для отчёта. */
  constructor(facts) {
    this.facts = facts;
    this.play = new Play((track, s, from, to) => this.#skipped(track, s, from, to));
    this.items = new Items(() => this.look());
    this.link = new Link(m => this.#news(m));
    this.link.onfall = () => { this.#wanted = ''; };
    const safe = (what, run) => () => {
      try {
        run();
      } catch (e) {
        fault(what, e);
      }
    };
    setInterval(safe('лента', () => this.look()), LOOK);
    setInterval(safe('плеер', () => this.#beat()), BEAT);
    document.addEventListener('visibilitychange', safe('видимость', () => this.link.hide(document.hidden)));
    if (document.hidden) this.link.hide(true);
    this.look();
  }

  #track(id) {
    let t = this.#tracks.get(id);
    if (!t) t = new Track(id);
    this.#tracks.delete(id);
    this.#tracks.set(id, t);
    if (this.#tracks.size > KEEP) this.#tracks.delete(this.#tracks.keys().next().value);
    return t;
  }

  /** Ролик на экране, если о нём уже всё известно. */
  get clip() {
    return this.#on?.clip ?? null;
  }

  look() {
    const {id, author, card, video, next, before, after} = scene();
    this.#pass(card, before, after, id, author);
    if (id !== this.#on?.id) {
      left();
      this.#stopped = 0;
    }
    if (!id) {
      this.#on = null;
      this.play.watch(null, null);
      return;
    }
    const clip = this.items.get(id, author), track = this.#track(id);
    this.#on = {id, card, video, clip, track};
    this.play.watch(video, track);
    const list = [clip, next && this.items.get(next)].filter(c => c && this.#fits(c)), text = list.map(c => c.id).join();
    // Повторяем и без перемен: у неудавшихся роликов поиск ждёт свежих ссылок.
    if (text === this.#wanted && now() - this.#wantedAt < REMIND || !clip && !list.length) return;
    this.#wanted = text;
    this.#wantedAt = now();
    this.link.post({t: 'want', light: false, list: list.map(({id, length, files, paid, voice, link}) => ({id, length, files, paid, voice, link}))});
  }

  /** Эфиры и рекламу от TikTok листаем сами, туда же, куда листал человек. */
  #pass(card, before, after, id, author) {
    const place = Number(card?.dataset.scrollIndex ?? -1);
    if (place !== this.#place) {
      this.#way = place > this.#place ? 1 : -1;
      this.#place = place;
      this.#still = this.#looks = 0;
    }
    this.#looks++;
    if (place < 0 || busy() || kind(card) !== 'live' && !this.#promo(card, id, author)) return;
    // Пока палец на экране или лента ещё едет, сайт сам решает, где остановиться.
    if (Math.abs(card.getBoundingClientRect().top - card.parentElement.getBoundingClientRect().top) > 3) this.#still = 0;
    else if (++this.#still % AGAIN === SETTLED) {
      say(`карточка ${place}: ${kind(card) === 'live' ? 'эфир' : 'реклама TikTok'}, листаем`);
      ((this.#way > 0 ? after : before) ?? after)?.scrollIntoView({behavior: 'instant', block: 'start'});
    }
  }

  /** Реклама ли это от TikTok. В общем слое может ещё висеть подпись прошлой карточки, поэтому сверяем автора. */
  #promo(card, id, author) {
    const where = promo(card);
    if (where !== 'layer') return where !== '';
    const clip = id ? this.items.get(id, author) : null;
    return clip && author ? clip.author === author : this.#looks >= LAYER;
  }

  #fits(clip) {
    if (!clip.why) return true;
    if (!this.#refused.has(clip.id)) {
      this.#refused.add(clip.id);
      say(`ролик не смотрим: ${clip.why}`);
    }
    return false;
  }

  #news(m) {
    const track = this.#track(m.id);
    if (m.failed && !track.failed) this.items.forget(m.id);
    track.take(m);
    if (track === this.#on?.track) this.play.beat();
  }

  #beat() {
    if (document.hidden) return;
    const on = this.#on, v = on?.video;
    this.voice.beat(on?.id ?? '', v ?? on?.card?.querySelector('audio') ?? null);
    if (!v) return;
    // Между взглядами сайт мог отдать этот плеер другому ролику, а вставки у нас ещё от прошлого.
    const own = owner(v);
    if (own && own !== on.id) return this.look();
    this.play.beat();
    if (now() - this.#told > TELL) {
      this.#told = now();
      this.link.post({t: 'at', id: on.id, pos: v.currentTime});
    }
    // Ролик, который ещё не начинался, стоит не потому, что его остановили.
    if (!v.paused || v.ended || v.seeking || v.currentTime < .3) {
      if (this.#stopped) resumed();
      this.#stopped = 0;
    } else if (!this.#stopped) this.#stopped = now();
    else if (this.#stopped > 0 && now() - this.#stopped > STILL && on.clip && !on.clip.photos.length && !busy()) {
      this.#stopped = -1;
      hint(on.track.clip.touched() ? 'Пропуск сработал не так?' : 'Реклама не пропустилась?', () => ask(this.#about(on)));
    }
  }

  // --- Что говорим человеку --------------------------------------------

  #about({clip, track, video}) {
    return {clip, track, at: video?.currentTime ?? 0, link: this.link, facts: this.facts};
  }

  #skipped(track, s, from, to) {
    say(`ролик ${track.number}: ${from} -> ${to} мс`);
    add(...track.clip.skip(from, to));
    note('Реклама пропущена', 'Вернуть', () => this.#back(track, s));
  }

  /** Человек вернул кусок. Скорее всего это была не реклама, поэтому сразу предлагаем сообщить. */
  #back(track, s) {
    this.play.back(track, s);
    const [count, time] = track.clip.restore(Math.round(s._start * 1000), Math.round(s._end * 1000)), on = this.#on;
    add(-count, -time);
    if (on?.track === track && on.clip) note('Возвращено', 'Сообщить об ошибке', () => tell({...this.#about(on), at: s._start}, EXTRA));
  }

  /** Ролик на экране, о котором уже всё известно. Нет такого: говорим об этом, молчащая кнопка хуже отказа. */
  #ready() {
    this.look();
    if (this.#on?.clip) return this.#on;
    done(this.#on ? 'Ролик ещё загружается, нажми через секунду' : 'Сначала открой ролик');
    return null;
  }

  complain() {
    const on = this.#ready();
    if (on) ask(this.#about(on));
  }

  save() {
    const on = this.#ready();
    return on && save(on.clip);
  }
}
