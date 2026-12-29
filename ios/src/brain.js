import {Bell, Plain, breathe} from './util.js';
import {Eyes} from './eyes.js';
import {Reader} from './reader.js';
import {Watch} from './watch.js';
import {fault, relay, say} from './log.js';

/**
 * Просмотр роликов отдельно от страницы. Со страницей говорит только сообщениями, поэтому одинаково работает и в своём потоке, и
 * прямо на странице, если Safari поток не дал. Сеть и экран остаются у страницы: файлы ролика отдаются только ей.
 * port: {post(сообщение, что передать без копии), hear(кому отдавать входящие)}. eyes: чтение текста.
 */
export function brain(port, eyes) {
  const asked = new Map(), numbers = new WeakMap(), last = new Map();
  let count = 0, segments = 0;
  /** Просьба к странице. needed проверяется, пока ответа нет: файл мог стать ненужным. */
  async function ask(what, needed = () => true) {
    const n = ++count, bell = new Bell(), reply = {};
    asked.set(n, answer => {
      Object.assign(reply, answer, {done: true});
      bell.ring();
    });
    port.post({...what, n});
    while (!reply.done) {
      if (!needed()) {
        asked.delete(n);
        port.post({t: 'drop', n});
        return null;
      }
      await bell.rest(200);
    }
    if (reply.plain) throw new Plain(reply.plain);
    if (reply.lost) throw Object.assign(new Error(reply.lost), {name: reply.lost});
    return reply.data;
  }

  /** Найденное для страницы. Номер у вставки постоянный: плеер отличает по нему новую от той, что уже пропускал. */
  const plain = s => {
    if (!numbers.has(s)) numbers.set(s, ++segments);
    return {n: numbers.get(s), start: s._start, end: s._end};
  };

  function told(c) {
    const s = c._scan, draft = c.draft(), next = {
      t: 'clip', id: c._id, number: c._number, found: [...c.segments()].map(plain), draft: draft && plain(draft),
      over: c._over, failed: c._failures > 0, rough: Boolean(c._over || s?.rough()), source: c._source,
    }, text = JSON.stringify(next);
    if (last.get(c._id) === text) return;
    last.set(c._id, text);
    if (last.size > 300) last.delete(last.keys().next().value);
    port.post(next);
  }

  const reader = new Reader(eyes, fault);
  const watch = new Watch({
    reader, say, fault, told,
    net: {
      file: (source, patient, needed) => ask({t: 'file', urls: source._urls, size: source._size, patient}, needed),
      text: urls => ask({t: 'text', urls}),
    },
  });

  port.hear(m => {
    if (m.t === 'want') watch.want(m.list, m.light);
    else if (m.t === 'at') {
      const c = watch.clip(m.id);
      if (c) c.position = m.pos;
    } else if (m.t === 'hide') watch.hide(m.on);
    else if (m.t === 'ping') eyes.ping().then(() => port.post({t: 'pong'}));
    else if (m.t === 'got') {
      asked.get(m.n)?.(m);
      asked.delete(m.n);
    } else if (m.t === 'report') watch.report(m).then(text => port.post({t: 'reported', n: m.n, text}), e => {
      fault('текст отчёта', e);
      port.post({t: 'reported', n: m.n, text: ''});
    });
  });
}

/** Разговор с потоком или с дверью в него. */
const wire = to => ({
  post: (m, move = []) => to.postMessage(m, move),
  hear: run => {
    to.onmessage = e => run(e.data);
  },
});

/** Точка входа потока. Первым сообщением страница говорит, кем ему быть. */
export function thread() {
  self.onmessage = ({data: {role, port, models}}) => {
    self.onmessage = null;
    relay(text => self.postMessage({t: 'say', text}));
    if (role === 'eyes') serveEyes(wire(port), () => models);
    else brain(wire(self), new FarEyes(wire(port)));
    self.postMessage({t: 'ready', role});
  };
}

/** Чтение текста в отдельном потоке. port такой же, как у brain. */
function serveEyes(port, models) {
  const eyes = new Eyes(models);
  port.hear(async m => {
    try {
      if (m.t === 'close') eyes.close();
      else if (m.t === 'ping') port.post({n: m.n});
      else if (m.t === 'open') {
        await eyes.open();
        port.post({n: m.n});
      } else port.post({n: m.n, data: await eyes.read(m.clip, m.width, m.height, new Uint8Array(m.rgba))});
    } catch (e) {
      port.post({n: m.n, name: e?.name ?? 'Error', message: e?.message ?? String(e)});
    }
  });
}

/** То же чтение с той стороны, откуда спрашивают. */
class FarEyes {
  #count = 0;
  #asked = new Map();

  constructor(port) {
    this.port = port;
    port.hear(m => {
      const a = this.#asked.get(m.n);
      this.#asked.delete(m.n);
      if (!a) return;
      if (m.name) a.fail(Object.assign(new Error(m.message), {name: m.name}));
      else a.done(m.data);
    });
  }

  #ask(m, move) {
    return new Promise((done, fail) => {
      m.n = ++this.#count;
      this.#asked.set(m.n, {done, fail});
      this.port.post(m, move);
    });
  }

  open() {
    return this.#ask({t: 'open'});
  }

  /** Отзовётся, если поток чтения жив. */
  ping() {
    return this.#ask({t: 'ping'});
  }

  read(clip, width, height, rgba) {
    const whole = rgba.byteLength === rgba.buffer.byteLength ? rgba.buffer : rgba.slice().buffer;
    return this.#ask({t: 'read', clip, width, height, rgba: whole}, [whole]);
  }

  close() {
    this.port.post({t: 'close'});
  }
}

/** Чтение на самой странице, если поток не дали: работает короткими шагами. */
export const nearEyes = models => new Eyes(models, breathe);
