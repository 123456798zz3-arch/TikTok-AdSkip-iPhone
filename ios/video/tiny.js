// Уменьшенная картинка кадра: 40 точек в ширину, бит в бит как Tiny.java. Складывает по четыре байта сразу: байты числа
// расходятся по двум половинам в 16 бит. Участвуют все точки кадра.

export const WIDE = 40;
const EACH = 0x00ff00ff, f = Math.fround;
const RED = f(1.793), GREEN = f(.213), OLIVE = f(.533), BLUE = f(2.112), LIGHT = f(1.164);

const clip = v => v < 0 ? 0 : v > 255 ? 255 : v;

/** Высота картинки. */
export const high = (width, height) => Math.max(12, Math.min(90, Math.round(f(f(WIDE * height) / width))));

/** Рабочие массивы одни на все кадры, поэтому один экземпляр служит одному ролику. */
export class Tiny {
  #even = new Int32Array(0);
  #odd = new Int32Array(0);
  #luma = new Int32Array(0);
  #blue = new Int32Array(0);
  #red = new Int32Array(0);
  #words = new Int32Array(0);

  /**
   * Средние по клеткам одной плоскости, умноженные на 256. twin: сюда же за один проход считается вторая плоскость, если её байты
   * стоят через один с первой, как в NV12.
   */
  #cells(data, from, stride, step, w, h, tall, out, twin) {
    const n = w * step + 3 >> 2, base = data.byteOffset + from, line = stride >> 2;
    // Число можно брать целиком, только если строки начинаются с кратного четырём и последнее не выходит за память.
    if ((base | stride) & 3 || (base >> 2) + (h - 1) * line + n > this.#words.length) {
      this.#slow(data, from, stride, step, w, h, tall, out);
      if (twin) this.#slow(data, from + 1, stride, step, w, h, tall, twin);
      return;
    }
    if (this.#even.length < n) {
      this.#even = new Int32Array(n);
      this.#odd = new Int32Array(n);
    }
    const words = this.#words, even = this.#even, odd = this.#odd;
    for (let j = 0, o = 0; j < tall; j++, o += WIDE) {
      const y0 = Math.floor(j * h / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / tall));
      const top = (base >> 2) + y0 * line, end = (base >> 2) + y1 * line;
      let i = 0;
      // По столбцам, а не по строкам: суммы живут в регистрах, иначе на каждое число по два обращения к памяти.
      for (; i + 1 < n; i += 2) {
        let a = 0, b = 0, c = 0, d = 0;
        for (let p = top + i; p < end; p += line) {
          const v = words[p], u = words[p + 1];
          a = a + (v & EACH) | 0;
          b = b + (v >>> 8 & EACH) | 0;
          c = c + (u & EACH) | 0;
          d = d + (u >>> 8 & EACH) | 0;
        }
        even[i] = a;
        odd[i] = b;
        even[i + 1] = c;
        odd[i + 1] = d;
      }
      if (i < n) {
        let a = 0, b = 0;
        for (let p = top + i; p < end; p += line) {
          a = a + (words[p] & EACH) | 0;
          b = b + (words[p] >>> 8 & EACH) | 0;
        }
        even[i] = a;
        odd[i] = b;
      }
      for (let k = 0; k < WIDE; k++) {
        const x0 = Math.floor(k * w / WIDE), x1 = Math.max(x0 + 1, Math.floor((k + 1) * w / WIDE)), all = (y1 - y0) * (x1 - x0);
        let sum = 0, more = 0;
        if (step === 1) for (let x = x0; x < x1; x++) sum += (x & 1 ? odd[x >> 2] : even[x >> 2]) >>> (x & 2) * 8 & 0xffff;
        else for (let x = x0; x < x1; x++) {
          sum += even[x >> 1] >>> (x & 1) * 16 & 0xffff;
          more += odd[x >> 1] >>> (x & 1) * 16 & 0xffff;
        }
        out[o + k] = Math.floor((sum * 256 + (all >> 1)) / all);
        if (twin) twin[o + k] = Math.floor((more * 256 + (all >> 1)) / all);
      }
    }
  }

  /** То же по одному байту. */
  #slow(data, from, stride, step, w, h, tall, out) {
    for (let j = 0, o = 0; j < tall; j++) {
      const y0 = Math.floor(j * h / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / tall));
      for (let i = 0; i < WIDE; i++, o++) {
        const x0 = Math.floor(i * w / WIDE), x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / WIDE)), all = (y1 - y0) * (x1 - x0);
        let sum = 0;
        for (let y = y0; y < y1; y++) for (let x = x0, p = from + y * stride + x0 * step; x < x1; x++, p += step) sum += data[p];
        out[o] = Math.floor((sum * 256 + (all >> 1)) / all);
      }
    }
  }

  /**
   * Точка лежит в одном числе: красный, зелёный и синий по десять бит. at описывает плоскости кадра в data: {y, yStride, u, v,
   * uvStride, uvStep, left, top, width, height, full}, где y, u и v это смещения. uvStep: 1 для I420, 2 для NV12.
   * full: декодер растянул яркость до 0..255, хотя в файле она 16..235. Так отдаёт кадры iPhone. Возвращаем обратно.
   */
  make(data, at, tall = high(at.width, at.height)) {
    const {width, height, left = 0, top = 0, uvStride, uvStep} = at, n = WIDE * tall, cw = width + 1 >> 1, ch = height + 1 >> 1;
    if (this.#words.buffer !== data.buffer) this.#words = new Int32Array(data.buffer, 0, data.buffer.byteLength >> 2);
    if (this.#luma.length !== n) {
      this.#luma = new Int32Array(n);
      this.#blue = new Int32Array(n);
      this.#red = new Int32Array(n);
    }
    const luma = this.#luma, blue = this.#blue, red = this.#red, shift = (top >> 1) * uvStride + (left >> 1) * uvStep;
    this.#cells(data, at.y + top * at.yStride + left, at.yStride, 1, width, height, tall, luma, null);
    if (uvStep === 2 && at.v === at.u + 1) this.#cells(data, at.u + shift, uvStride, 2, cw, ch, tall, blue, red);
    else {
      this.#cells(data, at.u + shift, uvStride, uvStep, cw, ch, tall, blue, null);
      this.#cells(data, at.v + shift, uvStride, uvStep, cw, ch, tall, red, null);
    }
    if (at.full) for (let i = 0; i < n; i++) {
      luma[i] = 4096 + Math.round(luma[i] * 219 / 255);
      blue[i] = 32768 + Math.round((blue[i] - 32768) * 224 / 255);
      red[i] = 32768 + Math.round((red[i] - 32768) * 224 / 255);
    }
    const out = new Int32Array(n);
    // Java считает в float. Округление после каждого действия даёт те же биты.
    for (let i = 0; i < n; i++) {
      const c = f(LIGHT * (luma[i] / 256 - 16)), b = blue[i] / 256 - 128, r = red[i] / 256 - 128;
      out[i] = clip(Math.round(f(c + f(RED * r)))) << 20 | clip(Math.round(f(f(c - f(GREEN * b)) - f(OLIVE * r)))) << 10
        | clip(Math.round(f(c + f(BLUE * b))));
    }
    return out;
  }

  /** То же из готовых цветов, когда плоскостей браузер не даёт. По четыре байта на точку, swap: первым стоит синий. */
  mix(data, width, height, swap, tall = high(width, height)) {
    const words = new Int32Array(data.buffer, data.byteOffset, width * height), out = new Int32Array(WIDE * tall);
    for (let j = 0, o = 0; j < tall; j++) {
      const y0 = Math.floor(j * height / tall), y1 = Math.max(y0 + 1, Math.floor((j + 1) * height / tall));
      for (let i = 0; i < WIDE; i++, o++) {
        const x0 = Math.floor(i * width / WIDE), x1 = Math.max(x0 + 1, Math.floor((i + 1) * width / WIDE)), all = (y1 - y0) * (x1 - x0);
        let low = 0, green = 0, top = 0;
        for (let y = y0; y < y1; y++) for (let p = y * width + x0, end = y * width + x1; p < end; p++) {
          low += words[p] & 255;
          green += words[p] >> 8 & 255;
          top += words[p] >> 16 & 255;
        }
        const mean = v => Math.floor((v + (all >> 1)) / all);
        out[o] = mean(swap ? top : low) << 20 | mean(green) << 10 | mean(swap ? low : top);
      }
    }
    return out;
  }
}
