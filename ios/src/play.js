import {Bounds_Seg, Clip} from '../out/engine.js';
import {$List} from '../out/jre.js';
import {fault} from './log.js';
import {now} from './util.js';

const PLAYING = 3, PAUSED = 2, STAY = -1;
/** Ролик, который появился на экране раньше этого места, мс, показывают с начала. */
const HEAD = 1500;
/** Как часто смотреть, где стоит ролик, в мс. Сайт сам сообщает об этом всего четыре раза в секунду. */
export const BEAT = 100;

/** Что известно об одном ролике: найденные вставки и то, что с ними сделал человек. */
export class Track {
  /** Здесь от него нужны плеер и счёт пропусков. */
  clip;
  found = new $List();
  draft = null;
  /** Поиск закончен, и удачно ли. */
  over = false;
  failed = false;
  /** Номер в журнале. */
  number = 0;
  /** Какую версию файла разбирали. */
  source = 0;
  #known = new Map();

  constructor(id) {
    this.id = id;
    this.clip = new Clip(id, 0, 0, null, false, null);
  }

  get player() {
    return this.clip._player;
  }

  /** Плеер отличает вставку от уже пропущенной по самому объекту, поэтому на одну и ту же вставку объект один. */
  #same({n, start, end}) {
    // Номера выдаёт поток поиска, а он мог начать заново, поэтому время тоже часть имени.
    const name = `${n} ${start} ${end}`;
    if (!this.#known.has(name)) this.#known.set(name, new Bounds_Seg(start, end, 0, false, true, null, null));
    return this.#known.get(name);
  }

  take({found, draft, over, failed, source, number}) {
    this.found = $List.from(found.map(s => this.#same(s)));
    this.draft = draft && this.#same(draft);
    this.over = over;
    this.failed = failed;
    this.source = source;
    this.number = number;
  }
}

/** Перематывает ролик на экране. told: (ролик, вставка, откуда, куда), мс. */
export class Play {
  #video = null;
  #track = null;
  #timer = 0;
  /** Ролик только что появился на экране. */
  #fresh = false;
  /** Сколько мс заняла последняя перемотка, для отчёта. */
  took = 0;

  constructor(told) {
    this.told = told;
  }

  /** Теперь на экране этот ролик. */
  watch(video, track) {
    if (video === this.#video && track === this.#track) return;
    clearTimeout(this.#timer);
    if (track !== this.#track) this.#fresh = true;
    this.#video = video;
    this.#track = track;
  }

  /** Человек нажал «Вернуть». */
  back(track, s) {
    track.player.giveBack(s);
    if (track === this.#track) this.beat();
  }

  beat() {
    const v = this.#video, t = this.#track;
    if (!v || !t || !(v.duration > 0) || !Number.isFinite(v.duration)) return;
    const pos = Math.round(v.currentTime * 1000), p = t.player;
    if (this.#fresh && pos < HEAD) {
      // Новый показ: реклама пропускается заново. Сам плеер этого не заметит, если в прошлый раз ролик пролистали сразу после перемотки.
      p._target = STAY;
      p._seen.clear();
      p._watched.clear();
    }
    this.#fresh = false;
    const to = p.tick(now(), v.paused || v.ended ? PAUSED : PLAYING, pos, Math.round(v.duration * 1000), t.found, t.draft);
    if (to !== STAY) this.#go(v, t, pos, to);
    else if (p._soon) {
      // Вставка начнётся раньше следующего взгляда: перемотаем точно перед ней.
      const s = p._soon;
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => this.#due(v, t, s), Math.max(0, p._wait));
    }
  }

  #due(v, t, s) {
    if (v !== this.#video || t !== this.#track || v.paused || v.seeking) return;
    const pos = Math.round(v.currentTime * 1000), to = t.player.due(now(), pos, Math.round(v.duration * 1000), s);
    if (to !== STAY) this.#go(v, t, pos, to);
  }

  #go(v, t, pos, to) {
    clearTimeout(this.#timer);
    const since = now(), played = !v.paused;
    v.addEventListener('seeked', () => {
      this.took = Math.round(now() - since);
      // Safari после перемотки иногда забывает продолжить.
      if (played && v.paused && !v.ended && v === this.#video) v.play().catch(e => fault('ролик не продолжился', e));
    }, {once: true});
    v.currentTime = Math.min(v.duration, to / 1000);
    if (t.player._skipped) this.told(t, t.player._skipped, pos, to);
  }
}
