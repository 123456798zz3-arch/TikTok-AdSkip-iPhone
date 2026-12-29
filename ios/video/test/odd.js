// Необычное: чужие и испорченные файлы, повадки Safari, поломки декодера. Каждая проверка идёт в своём Worker и возвращает строку
// с числами или бросает ошибку.
import {Frames, Unfit} from '../frames.js';
import {Tiny} from '../tiny.js';
import {chance, compare, fetched, mix} from './check.js';
import {dress, fake, film} from './fake.js';

const must = (ok, why) => { if (!ok) throw new Error(why); };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const upTo = n => Array.from({length: n}, (_, i) => i);

async function failure(work) {
  try {
    await work;
  } catch (e) {
    return e;
  }
  throw new Error('ошибки не было');
}

/** Отличие двух уменьшенных картинок по каналам. */
function gap(a, b, total) {
  must(a.length === b.length, `картинка длиной ${a.length}, а не ${b.length}`);
  for (let i = 0; i < a.length; i++) for (const shift of [0, 10, 20]) {
    const d = Math.abs((a[i] >> shift & 1023) - (b[i] >> shift & 1023));
    total.worst = Math.max(total.worst, d);
    total.sum += d;
    total.n++;
  }
}

/** Проходит кадры до конца и сверяет с образцом. Возвращает места в показе и отличие. */
async function walk(f, frames, {look = () => true} = {}) {
  const tiny = new Tiny(), {width, height} = f, n = width * height, half = width / 2, seen = [], total = {worst: 0, sum: 0, n: 0};
  const when = f.index.map(i => f.samples[i].time - frames.start);
  while (await frames.next()) {
    const r = when.indexOf(frames.at), got = await frames.load(false);
    seen.push(r);
    if (look(r)) gap(got, tiny.make(f.pictures[r], {y: 0, yStride: width, u: n, v: n * 5 / 4, uvStride: half, uvStep: 1, width, height}), total);
  }
  return {seen, worst: total.worst, mean: total.sum / Math.max(1, total.n)};
}

/** Полный проход и переходы при заданном поведении декодера. most, mean: допустимое отличие канала, наибольшее и среднее. */
async function play(name, rules, {most = 0, mean = 0, seeks = 12} = {}) {
  const f = await film(name), {count} = globalThis.VideoDecoder = fake(f, rules), all = f.samples.length;
  const since = performance.now(), frames = await Frames.open(f.bytes), r = await walk(f, frames), took = performance.now() - since;
  must(same(r.seen, upTo(all)), `порядок кадров: ${r.seen.length} из ${all}, начало ${r.seen.slice(0, 12)}`);
  must(r.worst <= most && r.mean <= mean, `отличие ${r.worst}, в среднем ${r.mean}`);
  const next = chance(3), last = f.samples[f.index[all - 1]].time, when = f.index.map(i => f.samples[i].time - frames.start);
  for (let k = 0; k < seeks; k++) {
    const t = next() * last;
    frames.seek(t);
    must(await frames.next(), 'кадра нет');
    must(frames.at === when.find(s => s >= t), `переход на ${t}: ${frames.at}`);
  }
  frames.close();
  await new Promise(go => setTimeout(go, 50));
  must(count.alive === 0, `не закрыто кадров: ${count.alive}`);
  must(!count.chain.length, count.chain.slice(0, 3).join('; '));
  return `кадров ${all}, отличие до ${r.worst} из 255, в среднем ${r.mean.toFixed(3)}; открыто не больше ${count.most}, ${took.toFixed(0)} мс`;
}

/** Готовые цвета уже обрезаны до 0..255, а Java обрезает среднее. Поэтому у ярких краёв клетка может отличаться заметно. */
const SHARP = {most: 45, mean: 2};
/** Растянутая яркость округлена ещё до нас, отсюда единица или две. */
const WIDE = {most: 2, mean: .5};

export const tests = {
  async 'Safari 16.4: порядок файла, I420, растянутая яркость, кадры после close'() {
    return play('plain', {order: 'file', format: 'I420', wide: true, ghost: true, work: 1}, WIDE);
  },
  async 'Safari 17.4..26: очередь по времени, NV12, растянутая яркость'() {
    return play('plain', {order: 2, wide: true, work: 1}, WIDE);
  },
  async 'новый WebKit: NV12, яркость как в файле'() {
    return play('plain', {order: 2, work: 1});
  },
  async 'очередь в 11 кадров, как у роликов TikTok в Safari 26'() {
    return play('v01', {order: 11, wide: true}, {...WIDE, seeks: 6});
  },
  async 'декодер придерживает больше, чем записано в потоке'() {
    return play('plain', {order: 20});
  },
  async 'последние кадры выходят после ответа flush'() {
    return play('plain', {order: 2, late: 60});
  },
  async 'кадр без формата: через холст'() {
    return play('plain', {none: true}, SHARP);
  },
  async 'BGRX'() {
    return play('plain', {format: 'BGRX'}, SHARP);
  },
  async 'RGBA'() {
    return play('plain', {format: 'RGBA'}, SHARP);
  },
  async 'медленный декодер'() {
    return play('h03', {order: 0, work: 40}, {seeks: 3});
  },
  async 'первая настройка не работает, вторую configure отвергает'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {breaks: c => c.hardwareAcceleration === 'prefer-hardware', throws: c => c.hardwareAcceleration === 'no-preference'});
    const frames = await Frames.open(f.bytes), r = await walk(f, frames);
    must(same(r.seen, upTo(90)) && !r.worst, `кадров ${r.seen.length}`);
    must(frames.name.includes('prefer-software'), frames.name);
    return `${frames.name}, запусков ${count.made}`;
  },
  async 'ни одна настройка не работает'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {breaks: () => true}), since = performance.now();
    const e = await failure((await Frames.open(f.bytes)).next());
    must(!(e instanceof Unfit) && count.made === 3, `${e.message}, запусков ${count.made}`);
    return `${e.message}; ${Math.round(performance.now() - since)} мс`;
  },
  async 'порядок настроек: software'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {refuse: c => c.hardwareAcceleration !== 'prefer-hardware'});
    const frames = await Frames.open(f.bytes, {software: true});
    must(count.configs.map(c => c.split(' ')[1]).join() === 'prefer-software,no-preference,prefer-hardware', count.configs.join());
    return frames.name;
  },
  async 'уровень 6.2, а Safari берёт не выше 5.2'() {
    const f = await film('level'), seen = [], {count} = globalThis.VideoDecoder = fake(f, {refuse: c => {
      seen.push(c);
      return parseInt(c.codec.slice(-2), 16) > 52;
    }});
    const frames = await Frames.open(f.bytes), {description, codec} = seen.at(-1), r = await walk(f, frames);
    must(codec === 'avc1.640034' && description[3] === 52 && description[11] === 52, `${codec} ${description[3]} ${description[11]}`);
    must(f.track.description[3] === 62, 'описание в файле изменилось');
    must(same(r.seen, upTo(90)) && !r.worst, 'кадры');
    return `${count.configs.length} вопроса, взят ${frames.name}`;
  },
  async 'avc3: Safari знает только avc1 и отвечает TypeError'() {
    const f = await film('other');
    globalThis.VideoDecoder = fake(f, {strange: c => !c.codec.startsWith('avc1.')});
    const frames = await Frames.open(f.bytes), r = await walk(f, frames);
    must(same(r.seen, upTo(90)) && frames.name.startsWith('avc1.640015'), frames.name);
    return frames.name;
  },
  async 'браузер не берёт этот файл вовсе'() {
    const f = await film('plain');
    globalThis.VideoDecoder = fake(f, {refuse: () => true});
    const e = await failure(Frames.open(f.bytes));
    must(e instanceof Unfit, String(e));
    return e.message;
  },
  async 'браузер без VideoDecoder'() {
    const [bytes] = await fetched('plain');
    globalThis.VideoDecoder = undefined;
    const e = await failure(Frames.open(bytes));
    must(e instanceof Error && !(e instanceof Unfit), String(e));
    return e.message;
  },
  async 'декодер споткнулся один раз в середине'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {fail: {40: 1}, work: 1});
    const r = await walk(f, await Frames.open(f.bytes));
    must(same(r.seen, upTo(90)) && !r.worst, `кадры ${r.seen}`);
    must(count.alive === 0, `не закрыто ${count.alive}`);
    return `все 90 кадров по одному разу, запусков ${count.made}`;
  },
  async 'три сбоя в разных местах, как после ухода в фон'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {fail: {10: 1, 47: 1, 80: 1}, work: 1});
    const r = await walk(f, await Frames.open(f.bytes));
    must(same(r.seen, upTo(90)) && !r.worst, `кадры ${r.seen}`);
    return `все 90 кадров по одному разу, запусков ${count.made}`;
  },
  async 'новый декодер сначала тоже не даётся, как в фоне'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {fail: {24: 2, 60: 1}, work: 1}), frames = await Frames.open(f.bytes);
    frames.seek(f.samples[f.index[20]].time);
    await frames.next();
    frames.seek(f.samples[f.index[30]].time);
    must(await frames.next() && frames.at === f.samples[f.index[30]].time, String(frames.at));
    let n = 1;
    while (await frames.next()) n++;
    must(n === 60 && count.alive === 0, `кадров ${n}, не закрыто ${count.alive}`);
    return `все 60 кадров, запусков ${count.made}`;
  },
  async 'кадр, на котором декодер ломается всегда'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {fail: {40: 1e9}, work: 1}), frames = await Frames.open(f.bytes);
    let n = 0;
    const e = await failure((async () => { while (await frames.next()) n++; })());
    frames.close();
    must(count.alive === 0 && count.made < 25, `не закрыто ${count.alive}, запусков ${count.made}`);
    return `вышло ${n} кадров, запусков ${count.made}, ${e.message}`;
  },
  async 'декодер замолчал'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {stall: 30}), frames = await Frames.open(f.bytes);
    let n = 0, last = 0;
    const e = await failure((async () => { for (; await frames.next(); n++) last = performance.now(); })()), wait = (performance.now() - last) / 1000;
    must(wait > 3.5 && wait < 5.5, `ждали ${wait} с`);
    must(count.alive === 0, `не закрыто ${count.alive}`);
    return `вышло ${n} кадров, ${e.message} через ${wait.toFixed(1)} с`;
  },
  async 'браузер не отвечает, годится ли настройка'() {
    const f = await film('plain'), since = performance.now();
    globalThis.VideoDecoder = fake(f, {hang: true});
    const e = await failure(Frames.open(f.bytes)), wait = (performance.now() - since) / 1000;
    must(wait > 3.5 && wait < 5, `ждали ${wait} с`);
    return `${e.message} через ${wait.toFixed(1)} с`;
  },
  async 'часть кадров не вышла'() {
    const f = await film('plain'), drop = [5, 6, 40, 89], {count} = globalThis.VideoDecoder = fake(f, {drop});
    const frames = await Frames.open(f.bytes), since = performance.now(), r = await walk(f, frames), took = Math.round(performance.now() - since);
    must(same(r.seen, upTo(90).filter(i => !drop.includes(i))) && !r.worst, `кадры ${r.seen}`);
    must(frames.lost === 4, `потеряно ${frames.lost}`);
    // О пропаже надо узнавать по следующим кадрам, а не ждать конца ролика: иначе они копятся открытыми.
    must(count.most < 10 && took < 2000, `открыто до ${count.most}, ${took} мс`);
    return `остальные 86 на месте, потеряно ${frames.lost}, открыто не больше ${count.most}, ${took} мс`;
  },
  async 'декодер молча пропускает кадры до следующего опорного'() {
    const f = await film('plain');
    globalThis.VideoDecoder = fake(f, {drop: upTo(48).slice(24)});
    const frames = await Frames.open(f.bytes), since = performance.now();
    frames.seek(f.samples[f.index[24]].time);
    must(await frames.next() && frames.at === f.samples[f.index[48]].time && frames.lost === 24, `${frames.at}, потеряно ${frames.lost}`);
    return `продолжил с кадра 48 через ${((performance.now() - since) / 1000).toFixed(1)} с`;
  },
  async 'кадр за опорным выходит, только если начать раньше'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {shy: true}), frames = await Frames.open(f.bytes), out = [];
    for (const k of f.samples.keys().filter(i => f.samples[i].key).toArray().reverse()) {
      const before = count.made, r = f.rank[k] + 1, t = f.samples[f.index[r]].time;
      frames.seek(t);
      must(await frames.next() && frames.at === t && !frames.lost, `${r}: ${frames.at}`);
      must(count.made - before === (k ? 2 : 1), `${r}: запусков ${count.made - before}`);
      out.push(`кадр ${r}: запусков ${count.made - before}`);
    }
    return out.join(', ');
  },
  async 'не вышло ни одного кадра'() {
    const f = await film('plain');
    globalThis.VideoDecoder = fake(f, {drop: upTo(90)});
    return (await failure((await Frames.open(f.bytes)).next())).message;
  },
  async 'кадр другого размера в середине'() {
    const f = await film('plain'), small = new Uint8Array(100 * 60 * 3 / 2).fill(128);
    globalThis.VideoDecoder = fake(f, {reshape: r => r === 30 ? {w: 100, h: 60, data: small} : {}});
    const frames = await Frames.open(f.bytes), r = await walk(f, frames, {look: i => i !== 30});
    must(same(r.seen, upTo(90)) && !r.worst, `кадры ${r.seen.length}, отличие ${r.worst}`);
    frames.seek(f.samples[f.index[30]].time);
    await frames.next();
    const image = await frames.load(true), shot = frames.shot();
    must(image.length === 40 * 71 && shot.width === 100 && shot.height === 60 && (await shot.rgba()).length === 24000, `${image.length} ${shot.width}x${shot.height}`);
    return 'картинка той же длины, кадр своего размера';
  },
  async 'видимая часть внутри большего кадра, и с нечётного места'() {
    const f = await film('plain'), out = [];
    for (const [left, top, box] of [[16, 8, false], [6, 2, false], [5, 3, true]]) {
      const W = 320, H = 544, embed = (r, w, h, data) => {
        const big = new Uint8Array(W * H * 3 / 2).fill(77), n = w * h;
        for (let y = 0; y < h; y++) big.set(data.subarray(y * w, y * w + w), (y + top) * W + left);
        for (const [from, to] of [[n, W * H], [n * 5 / 4, W * H * 5 / 4]]) for (let y = 0; y < h / 2; y++)
          big.set(data.subarray(from + y * w / 2, from + y * w / 2 + w / 2), to + (y + (top >> 1)) * W / 2 + (left >> 1));
        const visibleRect = {x: left, y: top, width: w, height: h};
        return {w: W, h: H, data: big, more: box ? {box: visibleRect} : {init: {visibleRect}}};
      };
      for (const format of ['NV12', 'I420']) {
        globalThis.VideoDecoder = fake(f, {format, reshape: embed});
        const frames = await Frames.open(f.bytes);
        frames.seek(1);
        await frames.next();
        await frames.load(true);
        const color = mix(await frames.shot().rgba()), again = mix(await new Shotless(f, frames.at).rgba());
        must(color === again, `${format} ${left},${top}: другой цвет`);
        frames.seek(0);
        const r = await walk(f, frames);
        must(same(r.seen, upTo(90)) && !r.worst, `${format} ${left},${top}: отличие ${r.worst}`);
        out.push(`${format} ${left},${top}`);
      }
    }
    return out.join(', ');
  },
  async 'нечётный размер кадра'() {
    const f = await film('plain'), w = 287, h = 511, cw = 144, ch = 256, out = [], cut = (r, W, H, data) => {
      const small = new Uint8Array(w * h + 2 * cw * ch), n = W * H;
      for (let y = 0; y < h; y++) small.set(data.subarray(y * W, y * W + w), y * w);
      for (const [from, to] of [[n, w * h], [n * 5 / 4, w * h + cw * ch]]) small.set(data.subarray(from, from + cw * ch), to);
      return {w, h, data: small};
    };
    for (const format of ['NV12', 'I420', 'BGRX']) {
      globalThis.VideoDecoder = fake(f, {format, reshape: cut});
      const frames = await Frames.open(f.bytes);
      for (let r = 0; await frames.next(); r++) {
        const got = await frames.load(true), {data} = cut(r, 288, 512, f.pictures[r]), total = {worst: 0, sum: 0, n: 0};
        gap(got, new Tiny().make(data, {y: 0, yStride: w, u: w * h, v: w * h + cw * ch, uvStride: cw, uvStep: 1, width: w, height: h}), total);
        must(total.worst <= (format === 'BGRX' ? SHARP.most : 0) && total.sum / total.n <= SHARP.mean, `${format} кадр ${r}: отличие ${total.worst}`);
        if (r % 30) continue;
        const want = dress(data, w, h, 'RGBA', false), shot = frames.shot(), pack = await frames.packed();
        must(shot.width === w && shot.height === h && mix(await shot.rgba()) === mix(want), `${format} кадр ${r}: другой цвет`);
        must(pack.width === w && pack.bytes < shot.bytes / 3 && (await pack.rgba()).length === want.length, 'сжатый кадр');
      }
      out.push(format);
    }
    return out.join(', ');
  },
  async 'close посреди ожидания'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {work: 60}), frames = await Frames.open(f.bytes);
    for (let i = 0; i < 5; i++) await frames.next();
    const waiting = failure((async () => { while (await frames.next()); })());
    setTimeout(() => frames.close(), 130);
    const since = performance.now(), e = await waiting, took = performance.now() - since;
    await new Promise(go => setTimeout(go, 300));
    must(count.alive === 0 && took < 250, `не закрыто ${count.alive}, ${took} мс`);
    must((await failure(frames.next())).message === e.message, 'next после close');
    frames.close();
    return `${e.message}, открытых кадров ${count.alive}`;
  },
  async 'close сразу после open и во время load'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {});
    (await Frames.open(f.bytes)).close();
    const frames = await Frames.open(f.bytes);
    await frames.next();
    const e = failure(frames.load(true));
    frames.close();
    await e;
    must(count.alive === 0, `не закрыто ${count.alive}`);
    return (await e).message;
  },
  async 'сжатые кадры: похожи, легче, подмена и отказ холста'() {
    const f = await film('plain'), real = OffscreenCanvas.prototype.convertToBlob, out = [];
    const take = async () => {
      const frames = await Frames.open(f.bytes);
      frames.seek(1);
      await frames.next();
      await frames.load(true);
      const shot = frames.shot(), pack = await frames.packed(), a = await shot.rgba(), b = await pack.rgba();
      let far = 0;
      for (let i = 0; i < a.length; i++) far += Math.abs(a[i] - b[i]);
      const second = await frames.packed();
      const why = frames.trouble && frames.trouble.message;
      frames.close();
      return {far: far / a.length * 4 / 3, ratio: shot.bytes / pack.bytes, pack, shot, second, why, length: b.length};
    };
    const good = await take();
    must(good.far > 0 && good.far < 4 && good.ratio > 5 && good.length === 288 * 512 * 4 && !good.why, JSON.stringify(good));
    out.push(`отличие ${good.far.toFixed(2)} из 255, в ${good.ratio.toFixed(1)} раза легче`);
    OffscreenCanvas.prototype.convertToBlob = async function () {
      const other = new OffscreenCanvas(this.width, this.height), to = other.getContext('2d');
      to.fillStyle = '#0f0';
      to.fillRect(0, 0, this.width, this.height);
      return real.call(other, {type: 'image/jpeg'});
    };
    const swapped = await take();
    must(swapped.far === 0 && swapped.pack.bytes === swapped.shot.bytes && swapped.why, 'подмена не замечена');
    out.push(swapped.why);
    OffscreenCanvas.prototype.convertToBlob = () => Promise.reject(new DOMException('нет', 'EncodingError'));
    const refused = await take();
    must(refused.far === 0 && refused.second.bytes === refused.shot.bytes && refused.why, 'отказ');
    const kept = globalThis.OffscreenCanvas;
    globalThis.OffscreenCanvas = undefined;
    const none = await take();
    globalThis.OffscreenCanvas = kept;
    must(none.far === 0 && none.pack.bytes === none.shot.bytes, 'без холста');
    out.push('без холста отдаёт обычную копию');
    return out.join('; ');
  },
  async 'несколько packed сразу не путаются'() {
    const f = await film('plain'), frames = await Frames.open(f.bytes), jobs = [];
    while (await frames.next()) {
      await frames.load(true);
      if (jobs.length < 12) jobs.push([frames.shot(), frames.packed()]);
    }
    let worst = 0;
    for (const [shot, work] of jobs) {
      const a = await shot.rgba(), b = await (await work).rgba();
      let far = 0;
      for (let i = 0; i < a.length; i += 7) far += Math.abs(a[i] - b[i]);
      worst = Math.max(worst, far / (a.length / 7));
    }
    must(worst < 4, `отличие ${worst}`);
    return `${jobs.length} кадров, худшее отличие ${worst.toFixed(2)}`;
  },
  async 'работа вперёд без сброса'() {
    const f = await film('plain'), {count} = globalThis.VideoDecoder = fake(f, {}), frames = await Frames.open(f.bytes), t = r => f.samples[f.index[r]].time;
    frames.seek(t(2));
    await frames.next();
    for (const r of [5, 9, 9.5, 23]) {
      frames.seek(r === 9.5 ? t(9) + .001 : t(r));
      await frames.next();
      must(frames.at === t(Math.ceil(r)), `${r}: ${frames.at}`);
    }
    must(count.made === 1, `запусков ${count.made}`);
    frames.seek(t(75));
    await frames.next();
    must(frames.at === t(75) && count.made === 2, `вперёд через опорные: запусков ${count.made}`);
    frames.seek(t(74));
    await frames.next();
    must(frames.at === t(74) && count.made === 3, `назад: запусков ${count.made}`);
    frames.seek(1e9);
    must(!await frames.next(), 'за концом');
    frames.seek(-5);
    await frames.next();
    must(frames.at === 0, 'до начала');
    return 'сброс только когда нужен';
  },
  async 'нарушения порядка вызовов'() {
    const [bytes] = await fetched('plain'), frames = await Frames.open(bytes), out = [];
    out.push((await failure(frames.load(false))).message);
    out.push((await failure(frames.packed())).message);
    await frames.next();
    const a = await frames.load(false), b = await frames.load(true);
    must(same(a, b), 'повторный load');
    const to = new Uint8Array(288 * 512 * 4), shot = frames.shot();
    must(await shot.rgba(to) === to && same(to, await shot.rgba()), 'массив не взят повторно');
    must((await shot.rgba(new Uint8Array(5))).length === to.length, 'неподходящий массив');
    frames.close();
    return out.join(', ');
  },
  async 'кадры до начала записи'() {
    const [bytes] = await fetched('before'), [, want] = await fetched('plain'), frames = await Frames.open(bytes), first = [];
    for (let i = 0; await frames.next(); i++) {
      const at = Math.trunc(Math.round((want.times[i] - 2048e6 / 15360) * 15360 / 1e6) * 1e6 / 15360) / 1e6;
      must(Math.abs(frames.at - at) < 1.1e-6 && mix(await frames.load(false)) === want.hashes[i], `кадр ${i}: ${frames.at}, а не ${at}`);
      if (i < 5) first.push(frames.at);
    }
    frames.seek(0);
    await frames.next();
    must(frames.at === 0, `после перехода на ноль ${frames.at}`);
    return `начало ${first.join(' ')}, после перехода на ноль ${frames.at}`;
  },
  async 'H.265 10 бит'() {
    const [bytes] = await fetched('hevcten'), frames = await Frames.open(bytes), eight = await (await fetch('/clips/hevcten.rgb')).arrayBuffer(), want = new Int32Array(eight);
    const total = {worst: 0, sum: 0, n: 0};
    let i = 0;
    for (; await frames.next(); i++) gap(await frames.load(false), want.subarray(i * 40 * 71, (i + 1) * 40 * 71), total);
    // Матрица цвета в файле не названа, и холст берёт свою. Отсюда разница больше, чем у обычных цветов.
    must(i === 40 && total.worst <= SHARP.most && total.sum / total.n <= 3, `кадров ${i}, отличие ${total.worst}, в среднем ${total.sum / total.n}`);
    return `${frames.name}: кадров ${i}, отличие до ${total.worst}, в среднем ${(total.sum / total.n).toFixed(2)}`;
  },
  async 'испорченные данные кадров в настоящем декодере'() {
    const f = await film('plain'), next = chance(11), out = {whole: 0, broken: 0};
    let slowest = 0;
    await Promise.all(upTo(12).map(async k => {
      const bytes = f.bytes.slice();
      for (let n = 0; n < 1 + k * 3; n++) {
        const s = f.samples[Math.floor(next() * f.samples.length)];
        bytes[s.offset + 4 + Math.floor(next() * (s.size - 4))] ^= 1 << Math.floor(next() * 8);
      }
      const frames = await Frames.open(bytes, {software: k % 2 === 1}), since = performance.now();
      let last = -1, n = 0;
      try {
        for (; await frames.next(); n++) {
          must(frames.at > last, `время пошло назад: ${frames.at}`);
          last = frames.at;
          must((await frames.load(false)).length === 2840, 'картинка');
        }
        out.whole++;
      } catch (e) {
        must(/^декодер /.test(e.message), e.stack);
        out.broken++;
      }
      frames.close();
      slowest = Math.max(slowest, performance.now() - since);
    }));
    must(slowest < 6000, `${slowest} мс`);
    return `до конца ${out.whole}, с ошибкой ${out.broken}, дольше всего ${Math.round(slowest)} мс`;
  },
  async 'звук, поворот и чужой кодек'() {
    const out = [];
    for (const name of ['sound', 'turned', 'foreign']) {
      const e = await failure(Frames.open(new Uint8Array(await (await fetch(`/clips/${name}.mp4`)).arrayBuffer())));
      must(e instanceof Unfit, `${name}: ${e}`);
      out.push(e.message);
    }
    return out.join(', ');
  },
  async 'в странице и в Worker: всё одним обычным файлом через blob'() {
    // Так код поедет на iPhone: без import, три файла подряд, Worker из строки.
    const parts = await Promise.all(['mp4', 'tiny', 'frames'].map(async n => (await (await fetch(`/video/${n}.js`)).text()).replace(/^import .*$/gm, '').replace(/^export /gm, '')));
    const code = `(() => {${parts.join('\n')}
      onmessage = async ({data}) => {
        try {
          const frames = await Frames.open(data), out = [];
          while (await frames.next()) {
            await frames.load(true);
            out.push([frames.at, ...await frames.load(true)]);
          }
          const pack = await (frames.seek(1), await frames.next(), await frames.load(true), frames.packed());
          postMessage({out, bytes: pack.bytes, name: frames.name});
        } catch (e) {
          postMessage({error: e.stack});
        }
      };
    })()`;
    const [bytes, want] = await fetched('plain'), url = URL.createObjectURL(new Blob([code], {type: 'text/javascript'})), worker = new Worker(url);
    try {
      const {out, bytes: size, name, error} = await new Promise((done, fail) => {
        worker.onmessage = e => done(e.data);
        worker.onerror = e => fail(new Error(e.message));
        worker.postMessage(bytes);
      });
      must(!error, error);
      must(out.length === 90 && out.every(([at, ...small], i) => at === want.times[i] / 1e6 && mix(small) === want.hashes[i]), 'кадры');
      return `кадров ${out.length}, сжатый ${size} байт, ${name}`;
    } finally {
      worker.terminate();
      URL.revokeObjectURL(url);
    }
  },
  async 'в странице и в Worker одинаково'() {
    const r = await compare('plain', {seeks: 10});
    must(!r.bad, r.why.join());
    return `кадров ${r.frames}, после переходов ${r.read}, ${typeof document === 'object' ? 'страница' : 'Worker'}`;
  },
};

/** Образец цвета прямо из плоскостей ролика. */
class Shotless {
  constructor(f, at) {
    this.data = f.pictures[f.index.findIndex(i => f.samples[i].time === at)];
    this.f = f;
  }

  async rgba() {
    return dress(this.data, this.f.width, this.f.height, 'RGBA', false);
  }
}

/** Чего без настоящих кадров и холста не проверить. */
const REAL = /холст|BGRX|RGBA|видимая часть|нечётный|packed|сжатые|H\.265|настоящем|одинаково|blob|очередь в 11|медленный|нарушения|до начала записи/;

export const names = kind => Object.keys(tests).filter(n => kind === 'chrome' || !REAL.test(n));
export const test = name => tests[name]();
