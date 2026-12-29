// Подставной VideoDecoder: ведёт себя как Safari разных версий или ломается заданным образом. Картинки в нём настоящие, их заранее
// раскодировал Chrome. Правила поведения выписаны из исходников WebKit: порядок выхода, очередь, растянутая яркость, вид кадра.
import {parse} from '../mp4.js';
import {fetched} from './check.js';

const clip = v => v < 0 ? 0 : v > 255 ? 255 : v;

/** В WebKit для Windows нет WebCodecs. Там вместо кадра браузера такой: copyTo раскладывает точки по тем же правилам. */
class Paper {
  constructor(data, {format, codedWidth, codedHeight, timestamp, colorSpace}) {
    Object.assign(this, {data, format, codedWidth, codedHeight, timestamp, colorSpace, visibleRect: {x: 0, y: 0, width: codedWidth, height: codedHeight}});
  }

  async copyTo(to, {layout}) {
    if (!this.data) throw new DOMException('VideoFrame is detached', 'InvalidStateError');
    const {codedWidth: w, codedHeight: h, data} = this, cw = w + 1 >> 1, ch = h + 1 >> 1;
    const planes = this.format === 'NV12' ? [[w, h], [2 * cw, ch]] : [[w, h], [cw, ch], [cw, ch]];
    let from = 0;
    planes.forEach(([wide, tall], k) => {
      for (let y = 0; y < tall; y++, from += wide) to.set(data.subarray(from, from + wide), layout[k].offset + y * layout[k].stride);
    });
    return layout;
  }

  close() {
    this.data = null;
  }
}

if (typeof VideoFrame === 'undefined') {
  globalThis.VideoFrame = Paper;
  globalThis.EncodedVideoChunk = class {
    constructor({type, timestamp, data}) {
      Object.assign(this, {type, timestamp, byteLength: data.byteLength});
    }
  };
}

/** Ролик и все его кадры плоскостями I420. */
export async function film(name) {
  const [bytes, want] = await fetched(name), track = parse(bytes), {samples, width, height} = track;
  const index = samples.map((_, i) => i).sort((a, b) => samples[a].time - samples[b].time || a - b), rank = [];
  index.forEach((i, r) => { rank[i] = r; });
  const pictures = [], jobs = [];
  if (typeof VideoDecoder === 'undefined') {
    const all = new Uint8Array(await (await fetch(`/clips/${name}.yuv`)).arrayBuffer()), size = width * height * 3 / 2;
    for (let r = 0; r < samples.length; r++) pictures.push(all.subarray(r * size, r * size + size));
  } else await new Promise((done, fail) => {
    const real = new VideoDecoder({error: fail, output: frame => {
      const r = Math.round(frame.timestamp / 1000);
      pictures[r] = new Uint8Array(width * height * 3 / 2);
      const n = width * height, half = width / 2;
      jobs.push(frame.copyTo(pictures[r], {layout: [{offset: 0, stride: width}, {offset: n, stride: half}, {offset: n * 5 / 4, stride: half}]}).then(() => frame.close()));
    }});
    real.configure({codec: track.codec, description: track.description, codedWidth: width, codedHeight: height, hardwareAcceleration: 'prefer-software'});
    samples.forEach((s, i) => real.decode(new EncodedVideoChunk({type: s.key ? 'key' : 'delta', timestamp: rank[i] * 1000, data: bytes.subarray(s.offset, s.offset + s.size)})));
    real.flush().then(() => {
      real.close();
      done();
    }, fail);
  });
  await Promise.all(jobs);
  return {bytes, want, track, samples, index, rank, pictures, width, height};
}

/** Плоскости в другой раскладке. wide: растянуть яркость до 0..255, как делает видеоблок iPhone по просьбе Safari. */
export function dress(data, w, h, format, wide) {
  const n = w * h, cw = w + 1 >> 1, c = cw * (h + 1 >> 1), y = data.slice(0, n), u = data.slice(n, n + c), v = data.slice(n + c, n + 2 * c);
  if (wide) {
    for (let i = 0; i < n; i++) y[i] = clip(Math.round((y[i] - 16) * 255 / 219));
    for (const p of [u, v]) for (let i = 0; i < c; i++) p[i] = clip(Math.round((p[i] - 128) * 255 / 224 + 128));
  }
  if (format === 'I420') {
    const out = new Uint8Array(n + 2 * c);
    out.set(y);
    out.set(u, n);
    out.set(v, n + c);
    return out;
  }
  if (format === 'NV12') {
    const out = new Uint8Array(n + 2 * c);
    out.set(y);
    for (let i = 0; i < c; i++) {
      out[n + 2 * i] = u[i];
      out[n + 2 * i + 1] = v[i];
    }
    return out;
  }
  const out = new Uint8Array(n * 4), red = format[0] === 'R' ? 0 : 2;
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
    const l = 298 * (y[j * w + i] - 16) + 128, k = (j >> 1) * cw + (i >> 1), b = u[k] - 128, r = v[k] - 128;
    out[o + red] = clip(l + 459 * r >> 8);
    out[o + 1] = clip(l - 55 * b - 136 * r >> 8);
    out[o + 2 - red] = clip(l + 541 * b >> 8);
    out[o + 3] = 255;
  }
  return out;
}

/**
 * order: 'file' как Safari 16.4..17.2, число: очередь по времени показа такой длины, как в 17.4 и новее. work: мс на кадр.
 * format, wide: вид кадра. none: кадр без формата, copyTo отказывает. drop: места в показе, которые не выйдут никогда.
 * late: flush отвечает раньше последних кадров. fail: {место в файле: сколько раз сломаться}. stall: с этого места молчит.
 * refuse, throws, breaks: какие настройки отвергает isConfigSupported, configure или первый кадр. reshape: меняет кадр.
 * ghost: после close всё равно досылает кадры. shy: начав с середины, теряет кадр сразу за опорным, как FFmpeg в Chrome.
 * В count.chain пишутся нарушения порядка подачи.
 */
export function fake(film, rules = {}) {
  const {order = 2, work = 0, format = 'NV12', wide = false, none = false, drop = [], late = 0, fail = {}, stall = Infinity} = rules;
  const count = {alive: 0, most: 0, made: 0, configs: [], chain: [], outs: 0};

  const picture = r => {
    let {width: w, height: h} = film, data = film.pictures[r], more = {};
    if (rules.reshape) ({w, h, data, more} = {w, h, data, more, ...rules.reshape(r, w, h, data)});
    const frame = new VideoFrame(dress(data, w, h, format, wide), {format, codedWidth: w, codedHeight: h, timestamp: r * 1000,
      colorSpace: {matrix: 'bt709', primaries: 'bt709', transfer: 'bt709', fullRange: wide}, ...more.init});
    if (none) {
      Object.defineProperty(frame, 'format', {value: null});
      frame.copyTo = () => Promise.reject(new DOMException('VideoFrame has no format', 'NotSupportedError'));
    }
    if (more.box) Object.defineProperty(frame, 'visibleRect', {value: more.box});
    const {close} = frame;
    let open = true;
    count.most = Math.max(count.most, ++count.alive);
    frame.close = () => {
      if (open) count.alive--;
      open = false;
      close.call(frame);
    };
    return frame;
  };

  return Object.assign(class {
    static async isConfigSupported(config) {
      count.configs.push(`${config.codec} ${config.hardwareAcceleration}`);
      if (rules.hang) await new Promise(() => {});
      if (rules.strange?.(config)) throw new TypeError('Config is not valid');
      return {supported: !rules.refuse?.(config), config};
    }

    constructor({output, error}) {
      Object.assign(this, {state: 'unconfigured', output, error, queue: [], held: [], last: -1, busy: false, waiting: [], fresh: true});
      count.made++;
    }

    configure(config) {
      if (rules.throws?.(config)) throw new TypeError('Config is not valid');
      this.state = 'configured';
      if (!rules.breaks?.(config)) return;
      this.busy = true;
      setTimeout(() => this.crash('NotSupportedError'), 1);
    }

    decode(chunk) {
      if (this.state !== 'configured') throw new DOMException('VideoDecoder is not configured', 'InvalidStateError');
      if (this.fresh && chunk.type !== 'key') throw new DOMException('Key frame is required', 'DataError');
      const r = Math.round(chunk.timestamp / 1000), i = film.index[r];
      if (!chunk.byteLength) count.chain.push(`пустой кадр ${i}`);
      // Пропускать можно только кадры, которые показываются раньше опорного.
      if (!this.fresh) for (let k = this.last + 1; k < i; k++) if (film.samples[k].size && film.rank[k] > film.rank[this.start]) count.chain.push(`пропущен кадр ${k}`);
      if (this.fresh) this.start = i;
      if (i <= this.last) count.chain.push(`кадр ${i} после ${this.last}`);
      this.fresh = false;
      this.last = i;
      this.queue.push(r);
      this.step();
    }

    async step() {
      if (this.busy) return;
      this.busy = true;
      while (this.queue.length) {
        await new Promise(go => work ? setTimeout(go, work) : queueMicrotask(go));
        if (this.state === 'closed' && !rules.ghost) return;
        const r = this.queue.shift(), i = film.index[r];
        if (i >= stall) return;
        if (fail[i] > 0) {
          fail[i]--;
          this.crash('EncodingError');
          return;
        }
        if (drop.includes(r) || rules.shy && this.start && r === film.rank[this.start] + 1) continue;
        this.held.push(r);
        if (order !== 'file') this.held.sort((a, b) => a - b);
        while (this.held.length > (order === 'file' ? 0 : order)) this.put(this.held.shift());
      }
      this.busy = false;
      for (const done of this.waiting.splice(0)) {
        const send = () => { for (const r of this.held.splice(0)) this.put(r); };
        if (late) {
          setTimeout(send, late);
          done();
        } else {
          send();
          done();
        }
      }
    }

    put(r) {
      if (this.state === 'closed' && !rules.ghost) return;
      count.outs++;
      this.output(picture(r));
    }

    crash(name) {
      if (this.state === 'closed') return;
      const e = new DOMException('Decoder failure', name);
      this.state = 'closed';
      this.abort?.(e);
      this.error(e);
    }

    async flush() {
      if (this.state !== 'configured') throw new DOMException('VideoDecoder is not configured', 'InvalidStateError');
      this.fresh = true;
      await new Promise((done, stop) => {
        this.abort = (e = new DOMException('Close called', 'AbortError')) => stop(e);
        this.waiting.push(done);
        this.step();
      });
    }

    close() {
      if (this.state === 'closed') throw new DOMException('VideoDecoder is closed', 'InvalidStateError');
      this.state = 'closed';
      this.abort?.();
    }
  }, {count});
}
