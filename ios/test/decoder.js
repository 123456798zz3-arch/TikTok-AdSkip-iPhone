// Подставной разбор видео для WebKit на Windows: своего там нет, а движок и правила страницы те же, что в Safari. Кадры заранее
// раскодировал ffmpeg, двойник сайта отдаёт их по номеру. Кадр ведёт себя как у Safari: две плоскости NV12, яркость как в файле.
if (typeof VideoDecoder === 'undefined') {
  const clip = {};
  globalThis.VideoFrame = class {
    constructor(data, {codedWidth, codedHeight, timestamp}) {
      Object.assign(this, {data, format: 'NV12', codedWidth, codedHeight, displayWidth: codedWidth, displayHeight: codedHeight, timestamp, colorSpace: {matrix: 'bt709', primaries: 'bt709', transfer: 'bt709', fullRange: false}, visibleRect: {x: 0, y: 0, width: codedWidth, height: codedHeight}});
    }

    allocationSize() {
      return this.codedWidth * this.codedHeight * 3 / 2;
    }

    async copyTo(to, {layout} = {}) {
      const {codedWidth: w, codedHeight: h, data} = this, planes = layout ?? [{offset: 0, stride: w}, {offset: w * h, stride: w}];
      if (!data) throw new DOMException('VideoFrame is detached', 'InvalidStateError');
      for (let y = 0; y < h; y++) to.set(data.subarray(y * w, y * w + w), planes[0].offset + y * planes[0].stride);
      const u = w * h, v = u + (w >> 1) * (h >> 1);
      for (let y = 0; y < h >> 1; y++) for (let x = 0, o = planes[1].offset + y * planes[1].stride, i = y * (w >> 1); x < w >> 1; x++, i++) {
        to[o++] = data[u + i];
        to[o++] = data[v + i];
      }
      return planes;
    }

    close() {
      this.data = null;
    }
  };
  globalThis.EncodedVideoChunk = class {
    constructor({type, timestamp, data}) {
      Object.assign(this, {type, timestamp, byteLength: data.byteLength});
    }
  };
  globalThis.VideoDecoder = class {
    static async isConfigSupported(config) {
      return {supported: /^avc1/.test(config.codec), config};
    }

    constructor({output, error}) {
      Object.assign(this, {output, error, state: 'unconfigured', decodeQueueSize: 0, line: Promise.resolve()});
    }

    configure(config) {
      this.config = config;
      this.state = 'configured';
    }

    decode({timestamp}) {
      this.decodeQueueSize++;
      // Просим кадр сразу, отдаём по очереди.
      const {codedWidth: w, codedHeight: h} = this.config, got = fetch(`https://www.tiktok.com/frame/${w}x${h}/${timestamp / 1000}`).then(r => r.arrayBuffer());
      this.line = this.line.then(() => got).then(data => {
        this.decodeQueueSize--;
        if (this.state !== 'closed') this.output(new VideoFrame(new Uint8Array(data), {codedWidth: w, codedHeight: h, timestamp}));
      }).catch(e => this.state !== 'closed' && this.error(e));
    }

    flush() {
      return this.line;
    }

    reset() {
      this.state = 'unconfigured';
    }

    close() {
      this.state = 'closed';
    }
  };
}
