import {Plain, now} from './util.js';
import {fault, say} from './log.js';
import {agent} from './desk.js';
import {read} from './item.js';

/** Сколько роликов помнить. Через сколько мс спрашивать снова: с каждой неудачей дольше, но не дольше минуты. */
const KEEP = 300, PAUSE = 3000, LONGEST = 60_000, PATIENCE = 10_000;
/** Ссылки на файлы живут несколько часов. С запасом считаем, что час. */
const FRESH = 3_600_000;

/** Данные страницы, которые сайт кладёт в неё для себя. null: в этом тексте их нет. */
function scope(text) {
  return text ? JSON.parse(text).__DEFAULT_SCOPE__ ?? null : null;
}

/** Что сайт знает о роликах: адреса файлов, субтитры, реклама ли это. Данные лежат в странице самого ролика. */
export class Items {
  #all = new Map();
  /** Какие варианты плеера сайт включил этому человеку. Для отчёта: поломка бывает только у одного из них. */
  kinds = '';

  /** told: пришли данные о ролике. */
  constructor(told) {
    this.told = told;
    try {
      const s = scope(document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__')?.textContent) ?? {}, one = s['webapp.video-detail']?.itemInfo?.itemStruct;
      const tests = s['webapp.app-context']?.abTestVersion?.parameters ?? {};
      this.kinds = ['anchor_1col_player', 'tt_player_reuse'].map(k => tests[k]?.vid ?? '-').join(' ');
      for (const item of [...s['webapp.updated-items'] ?? [], ...s['webapp.foryou.video']?.itemList ?? [], ...one ? [one] : []]) if (item?.id) this.#put(String(item.id), {clip: read(item)});
    } catch (e) {
      // Первые ролики спросим по одному, как все остальные.
      fault('данные страницы', e);
    }
  }

  #put(id, what) {
    this.#all.delete(id);
    this.#all.set(id, {tries: 0, since: now(), ...what});
    while (this.#all.size > KEEP) this.#all.delete(this.#all.keys().next().value);
  }

  /** Ролик или null, пока о нём ничего не известно. Незнакомый сразу запрашивается. */
  get(id, author = '') {
    const was = this.#all.get(id);
    if (was?.clip && now() - was.since < FRESH) return was.clip;
    if (was?.busy || was && !was.clip && now() < was.later) return null;
    const mine = {busy: true, tries: (was?.tries ?? 0) + 1};
    this.#put(id, mine);
    this.#ask(id, author).then(clip => {
      this.#put(id, {clip});
      this.told(clip);
    }, e => {
      fault('данные ролика', e);
      this.#put(id, {tries: mine.tries, later: now() + Math.min(LONGEST, PAUSE * mine.tries)});
    });
    return was?.clip ?? null;
  }

  /** Ссылки этого ролика не сработали: в следующий раз возьмём свежие. */
  forget(id) {
    this.#all.delete(id);
  }

  async #ask(id, author) {
    const since = now(), answer = await fetch(`/@${encodeURIComponent(author)}/video/${id}`, {headers: agent, credentials: 'include', signal: AbortSignal.timeout(PATIENCE)});
    if (!answer.ok) throw new Plain(`ответ ${answer.status}`);
    const text = /<script[^>]*\bid="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([^<]+)</.exec(await answer.text())?.[1], item = scope(text)?.['webapp.video-detail']?.itemInfo?.itemStruct;
    if (String(item?.id) !== id) throw new Plain('в ответе нет этого ролика');
    say(`данные ролика за ${Math.round(now() - since)} мс`);
    return read(item);
  }
}
