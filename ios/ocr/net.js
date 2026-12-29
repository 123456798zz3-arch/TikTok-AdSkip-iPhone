// Свой счёт двух сетей чтения текста вместо ONNX Runtime. Обе живут в одной памяти WebAssembly.
//
//   const kernels = await openKernels(kernelsWasm);
//   const find = await Net.open(kernels, findBin), read = await Net.open(kernels, readBin);
//   const {data, shape} = await find.run(input, h, w, pause);   // вход: три плоскости подряд, 3*h*w чисел
//
// Картинка внутри лежит точками: все каналы первой точки, потом второй.

const BASE = 4096;                      // начало памяти занято черновиком ядер
const PAGE = 65536;
const WAIT = 6;                         // через столько миллисекунд отдаём поток, если просили
const PORTION = 2e6;                    // умножений между взглядами на часы: доля миллисекунды
const BLOCK = 24576;                    // столько байт входа матрицы держим в ближней памяти
const NEVER = -1e30;                    // сдвиг лишних мест перед softmax: их доля обращается в ноль

const even = n => n + 7 & ~7;
const bad = text => new Error(text);

export async function openKernels(bytes) {
  let made;
  try {
    made = await WebAssembly.instantiate(bytes);
  } catch (e) {
    throw new Error('Ядра чтения текста не запустились: ' + e.message, {cause: e});
  }
  return new Kernels(made.instance.exports);
}

class Kernels {
  constructor(api) {
    this.api = api;
    this.blocks = [];                   // занятые куски памяти: [начало, конец] по возрастанию
    this.turn = Promise.resolve();      // сети считают по очереди: рабочая память у них общая
    this.work = 0;
    this.workSize = 0;
    // Бесконечность минус бесконечность: у нечисла на Intel стоит знак, на ARM нет. Способ из XNNPACK.
    const p = this.take(48), v = this.reals(p, 12);
    v.set([Infinity, 0, 0, 0, -Infinity, 0, 0, 0]);
    api.sum(p, p + 16, p + 32, 1);
    this.mul = new Int32Array(api.memory.buffer, p + 32, 1)[0] < 0 ? api.mul : api.mulArm;
    this.drop(p);
  }

  // Память при росте получает новый буфер, старые виды на неё пустеют. Поэтому вид всегда берём заново.
  reals(at, n) { return new Float32Array(this.api.memory.buffer, at, n); }

  /** Первое подходящее место, при нужде память растёт. */
  take(size) {
    size = size + 63 & ~63;
    let at = BASE, i = 0;
    while (i < this.blocks.length && this.blocks[i][0] - at < size) at = this.blocks[i++][1];
    const memory = this.api.memory, need = at + size + 64 - memory.buffer.byteLength;
    if (need > 0) {
      try {
        memory.grow(Math.ceil(need / PAGE));
      } catch (e) {
        throw new Error(`Чтению текста не хватило памяти: нужно ещё ${Math.ceil(need / 1048576)} МБ`, {cause: e});
      }
    }
    this.blocks.splice(i, 0, [at, at + size]);
    return at;
  }

  drop(at) {
    const i = this.blocks.findIndex(b => b[0] === at);
    if (i < 0) throw bad('Этой памяти нет среди занятой');
    this.blocks.splice(i, 1);
  }

  /** Общая рабочая память под все промежуточные картинки. */
  room(size) {
    if (size > this.workSize) {
      if (this.workSize) this.drop(this.work);
      this.workSize = 0;
      this.work = this.take(size);
      this.workSize = size;
    }
    return this.work;
  }

  act(act, at, n) {
    if (!act) return;
    const [kind, k, b] = act, {api} = this;
    if (kind === 'hswish') api.hswish(at, n >> 2, k, b);
    else api[kind](at, n >> 2);
  }
}

// --- Файл сети ----------------------------------------

const TABLES = 29, SIGNS = 64, LOW = 1 << 23;
// Знак алфавита хранит длину числа и два бита после старшего: отсюда начало числа и сколько бит у него осталось.
const TAIL = Uint8Array.from({length: SIGNS}, (_, y) => Math.max(0, (y >> 2) - 3));
const START = Int32Array.from({length: SIGNS}, (_, y) => y ? (1 << Math.min(2, (y >> 2) - 1)) + (y & 3) << TAIL[y] : 0);

/** Отдаёт поток чисел кусками. */
function parts(stream) {
  let at = 0;
  return n => {
    if (at + n > stream.length) throw bad('В файле сети не хватает весов');
    return stream.subarray(at, at += n);
  };
}

/** Файл сети: заголовок с действиями и потоки чисел. Как он устроен, написано в pack.py. */
class Weights {
  static async open(bytes) {
    const packed = bytes?.byteLength ? new Uint8Array(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength) : [];
    if (packed[0] !== 0x1f || packed[1] !== 0x8b) throw bad('Это не файл сети чтения текста');
    let raw;
    try {
      // Контрольную сумму и длину сверяет сама распаковка. blob.stream().pipeThrough() в мире расширения Safari отвечает TypeError.
      const zip = new DecompressionStream('gzip'), to = zip.writable.getWriter();
      [raw] = await Promise.all([new Response(zip.readable).arrayBuffer(), to.write(packed), to.close()]);
    } catch (e) {
      throw new Error('Файл сети чтения текста повреждён: ' + e.message, {cause: e});
    }
    const [mark, head] = raw.byteLength > 8 ? new Uint32Array(raw, 0, 2) : [];
    if (mark !== 0x4e534441) throw bad('Это не файл сети чтения текста');
    const file = Object.assign(new Weights(), JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, head)))), [f, q, n, c] = file.sizes;
    let at = 8 + head;
    file.reals = parts(new Float32Array(raw, at, f));
    const freq = file.freq = new Uint16Array(raw, at += f * 4, q), first = file.first = new Uint16Array(q), sign = file.sign = new Uint8Array(q * 64);
    file.smalls = parts(new Int8Array(raw, at += q * 2, n));
    const code = file.code = new Uint8Array(raw, at + n, c);
    // Каждой из 4096 долей таблицы: какому знаку она принадлежит. first: с какой доли знак начинается.
    for (let j = 0, from = 0; j < q; j++) {
      if (j % SIGNS === 0) from = j * 64;
      first[j] = from & 4095;
      sign.fill(j % SIGNS, from, from += freq[j]);
    }
    file.x = code[0] << 24 | code[1] << 16 | code[2] << 8 | code[3];
    file.at = 4;
    return file;
  }

  /** Степени двойки с шагом в четверть. */
  powers(n) { return Float64Array.from(this.smalls(n), p => [1, 1.189207115002721, 1.4142135623730951, 1.681792830507429][p & 3] * 2 ** (p >> 2)); }

  /** Веса [выходы, входы]. Целые раскодирует rANS: одно обращение к таблице на число, младшие биты лежат как есть. */
  matrix(rows, cols, kind) {
    if (kind === 'f') return this.reals(rows * cols);
    const s = this.powers(rows), t = this.powers(cols), high = this.smalls(rows), wide = this.smalls(cols);
    const W = new Float32Array(rows * cols), {code, freq, first, sign} = this;
    let {x, at} = this;
    for (let o = 0, i = 0; o < rows; o++) {
      for (let k = 0; k < cols; k++, i++) {
        const table = Math.max(0, Math.min(TABLES - 1, high[o] + wide[k])), part = x & 4095, y = sign[table << 12 | part], j = table << 6 | y;
        x = freq[j] * (x >> 12) + part - first[j];
        while (x < LOW) x = x << 8 | code[at++];
        if (y === 0) continue;
        const n = TAIL[y] + 1, bits = x & (1 << n) - 1, q = START[y] + (bits >> 1);
        x >>= n;
        while (x < LOW) x = x << 8 | code[at++];
        W[i] = (bits & 1 ? -q : q) * s[o] * t[k];
      }
    }
    this.x = x;
    this.at = at;
    return W;
  }

  /** После последнего веса счётчик обязан вернуться к началу, иначе прочитано не то. */
  end() { if (this.code.length && (this.x !== LOW || this.at !== this.code.length)) throw bad('Файл сети чтения текста не сошёлся'); }
}

// --- Веса в памяти ----------------------------------------

const strips = (outputs, inputs) => Math.ceil(outputs / 8) * (inputs + 1) * 32;      // байт под матрицу полосами по 8 выходов

/** Раскладывает матрицу полосами: 8 сдвигов, потом по 8 весов на каждый вход. */
function lay(M, W, b, outputs, inputs, spare = 0) {
  M.fill(0);
  for (let o = 0; o < even(outputs); o++) {
    const at = (o >> 3) * (inputs + 1) * 8 + (o & 7);
    M[at] = o < outputs ? b ? b[o] : 0 : spare;
    if (o < outputs) for (let k = 0; k < inputs; k++) M[at + k * 8 + 8] = W[o * inputs + k];
  }
}

// Веса ядра 3 на 3 для способа Винограда, точки те же, что в kernels.mjs.
const A = Math.SQRT1_2, B = Math.SQRT2;
const G = [[1, 0, 0], ...[[A, -2 / 3], [-A, -2 / 3], [B, 1 / 6], [-B, 1 / 6]].map(([p, n]) => [n, n * p, n * p * p]), [0, 0, 1]];

/** Одна из 36 матриц: W идёт как [выход, строка, столбец, вход]. */
function wino(W, outputs, inputs, y, x) {
  const out = new Float32Array(outputs * inputs), part = G[y].flatMap(a => G[x].map(b => a * b));
  for (let o = 0; o < outputs; o++) {
    for (let k = 0; k < inputs; k++) {
      let s = 0;
      for (let i = 0; i < 9; i++) s += W[(o * 9 + i) * inputs + k] * part[i];
      out[o * inputs + k] = s;
    }
  }
  return out;
}

// --- Действия ----------------------------------------
// size: байт под веса. fill: разложить веса. shape: размер ответа. draft: байт черновика.
// run: сам счёт, генератор: между порциями он отдаёт управление. x: входы, y: ответ, at: веса, tmp: черновик.
// Картинка описана как {at, h, w, c, wide}, wide: чисел на точку в памяти, обычно кратно восьми.

const rowBytes = v => v.w * v.wide * 4;
const slide = (size, k, s, p) => Math.floor((size + 2 * p - k) / s) + 1;
/** Сколько строк матрицы брать за раз, чтобы вход оставался в ближней памяти. */
const few = inputs => Math.max(4, Math.min(64, BLOCK / 4 / inputs & ~3));

const image = (h, w, c, wide = even(c)) => ({h, w, c, wide});

const OPS = {
  conv: {
    init(op) {
      const [kh, kw, c] = op.k;
      op.inputs = kh * kw * c;
      op.wino = kh === 3 && kw === 3 && op.s[0] === 1 && op.s[1] === 1 && op.p[0] === 1 && op.p[1] === 1 && c % 8 === 0;
      if (op.inputs > c && c % 8 && c !== 3) throw bad('Такая свёртка не поддержана');
    },
    size: op => op.wino ? 36 * strips(op.c, op.k[2]) + even(op.c) * 4 : strips(op.c, op.inputs),
    fill(op, file, view) {
      const b = file.reals(op.c), W = file.matrix(op.c, op.inputs, op.f);
      if (!op.wino) return lay(view(0, strips(op.c, op.inputs)), W, b, op.c, op.inputs, op.act?.[0] === 'softmax' ? NEVER : 0);
      const step = strips(op.c, op.k[2]);
      for (let i = 0; i < 36; i++) lay(view(i * step, step), wino(W, op.c, op.k[2], i / 6 | 0, i % 6), null, op.c, op.k[2]);
      const last = view(36 * step, even(op.c) * 4);
      last.fill(0);
      last.set(b);
    },
    shape: (op, [x]) => image(slide(x.h, op.k[0], op.s[0], op.p[0]), slide(x.w, op.k[1], op.s[1], op.p[1]), op.c),
    draft(op, [x]) {
      if (op.wino) return 36 * Math.min(24, Math.ceil(x.w / 4)) * (x.wide + even(op.c)) * 4 + 36 * x.wide * 4;
      return op.k[0] * op.k[1] > 1 ? few(op.inputs) * op.inputs * 4 : 0;
    },
    run(k, op, [x], y, at, tmp) { return op.wino ? tiles(k, op, x, y, at, tmp) : op.k[0] * op.k[1] > 1 ? patches(k, op, x, y, at, tmp) : dense(k, op, x, y, at); },
  },

  dw: {
    init(op) { if (op.c % 8) throw bad('Такая послойная свёртка не поддержана'); },
    size: op => op.c * (op.k[0] * op.k[1] + 1) * 4,
    fill(op, file, view) {
      const taps = op.k[0] * op.k[1], b = file.reals(op.c), W = file.matrix(op.c, taps, op.f), M = view(0, op.c * (taps + 1) * 4);
      for (let c = 0; c < op.c; c++) {
        const at = (c >> 2) * (taps + 1) * 4 + (c & 3);
        M[at] = b[c];
        for (let i = 0; i < taps; i++) M[at + i * 4 + 4] = W[c * taps + i];
      }
    },
    shape: (op, [x]) => image(slide(x.h, op.k[0], op.s[0], op.p[0]), slide(x.w, op.k[1], op.s[1], op.p[1]), op.c),
    *run(k, op, [x], y, at) {
      const [kh, kw] = op.k, [sh, sw] = op.s, [ph, pw] = op.p, px = x.wide * 4, row = rowBytes(x), out = rowBytes(y), {dw} = k.api;
      const fast = k.api[`dw${kw}${sw}`], groups = op.c / 4, size = (kh * kw + 1) * 16;
      // Точки, которым хватает ширины картинки, считаются четвёрками. Остаток накрывает ещё одна, внахлёст.
      const first = Math.ceil(pw / sw), last = Math.floor((x.w - kw + pw) / sw) + 1, whole = fast && last - first >= 4;
      const from = whole ? first : y.w, to = whole ? last : y.w;
      for (let r = 0, cost = 0; r < y.h; r++) {
        const top = r * sh - ph, cut = Math.max(0, -top), ny = Math.min(kh, x.h - top) - cut;
        const src = x.at + (top + cut) * row, dst = y.at + r * out, skip = 16 + cut * kw * 16;
        const one = i => {
          const left = i * sw - pw, off = Math.max(0, -left), nx = Math.min(kw, x.w - left) - off;
          dw(src + (left + off) * px, row, px, at, dst + i * px, ny, nx, skip + off * 16, (kw - nx) * 16, groups, size);
        };
        const four = (i, n) => fast(src + (i * sw - pw) * px, row, px, at, dst + i * px, ny, skip, n, groups, size);
        for (let i = 0; i < from; i++) one(i);
        if (whole) {
          four(from, to - from >> 2);
          if (to - from & 3) four(to - 4, 1);
        }
        for (let i = to; i < y.w; i++) one(i);
        k.act(op.act, dst, y.w * y.wide);
        if ((cost += y.w * op.c * kh * kw) > PORTION / 4) { cost = 0; yield; }
      }
    },
  },

  // Обратная свёртка 2 на 2 с шагом 2: каждая точка входа даёт квадрат из четырёх точек, это четыре матрицы.
  up: {
    size: op => op.c === 1 ? strips(4, op.k) : 4 * strips(op.c, op.k),
    fill(op, file, view) {
      const b = file.reals(op.c), W = file.matrix(4 * op.c, op.k, op.f), step = strips(op.c, op.k);
      if (op.c === 1) return lay(view(0, step), W, [b[0], b[0], b[0], b[0]], 4, op.k);
      for (let i = 0; i < 4; i++) lay(view(i * step, step), W.subarray(i * op.c * op.k, (i + 1) * op.c * op.k), b, op.c, op.k);
    },
    shape: (op, [x]) => image(x.h * 2, x.w * 2, op.c, op.c === 1 ? 1 : even(op.c)),
    draft: (op, [x]) => op.c === 1 ? x.w * 32 : 0,
    *run(k, op, [x], y, at, tmp) {
      const px = y.wide * 4, out = rowBytes(y), step = strips(op.c, op.k);
      for (let r = 0, cost = 0; r < x.h; r++) {
        const src = x.at + r * rowBytes(x), dst = y.at + r * 2 * out;
        if (op.c === 1) {
          k.mul(x.w, op.k, src, x.wide * 4, at, tmp, 32, 1);
          k.api.fan(tmp, dst, dst + out, x.w);
        } else for (let i = 0; i < 4; i++) k.mul(x.w, op.k, src, x.wide * 4, at + i * step, dst + (i >> 1) * out + (i & 1) * px, px * 2, y.wide / 8);
        k.act(op.act, dst, 2 * y.w * y.wide);
        if ((cost += x.w * op.k * 4 * y.wide) > PORTION) { cost = 0; yield; }
      }
    },
  },

  // Веса каналов: среднее по картинке, две матрицы и умножение на месте.
  se: {
    size: op => strips(op.m, op.c) + strips(op.c, op.m) + (2 * op.c + even(op.m)) * 4,
    fill(op, file, view) {
      const one = strips(op.m, op.c), b1 = file.reals(op.m), W1 = file.matrix(op.m, op.c, op.f[0]), b2 = file.reals(op.c), W2 = file.matrix(op.c, op.m, op.f[1]);
      lay(view(0, one), W1, b1, op.m, op.c);
      lay(view(one, strips(op.c, op.m)), W2, b2, op.c, op.m);
    },
    same: true,
    shape: (op, [x]) => image(x.h, x.w, x.c, x.wide),
    *run(k, op, [x], y, at) {
      const {api} = k, n = op.c / 4, second = at + strips(op.m, op.c), mean = second + strips(op.c, op.m), gate = mean + op.c * 4, mid = gate + op.c * 4;
      const part = Math.max(1, Math.floor(PORTION / 4 / (x.w * op.c)));
      k.reals(mean, op.c).fill(0);
      for (let r = 0; r < x.h; r += part) { api.pool(x.at + r * rowBytes(x), Math.min(part, x.h - r) * x.w, n, mean); yield; }
      const v = k.reals(mean, op.c), g = k.reals(gate, op.c);
      for (let i = 0; i < op.c; i++) v[i] /= x.h * x.w;
      k.mul(1, op.c, mean, 0, at, mid, 0, even(op.m) / 8);
      api.relu(mid, even(op.m) / 4);
      k.mul(1, op.m, mid, 0, second, gate, 0, op.c / 8);
      for (let i = 0; i < op.c; i++) g[i] = Math.min(1, Math.max(0, g[i] * op.alpha + op.beta)) + op.plus;
      for (let r = 0; r < x.h; r += part) { api.weigh(y.at + r * rowBytes(y), Math.min(part, x.h - r) * x.w, n, gate); yield; }
    },
  },

  add: {
    shape(op, [a, b]) {
      if (a.h !== b.h * op.f || a.w !== b.w * op.f || a.c !== b.c) throw bad('Размер картинки этой сети не подходит');
      return image(a.h, a.w, a.c, a.wide);
    },
    *run(k, op, [a, b], y) {
      const n = a.wide / 4;
      for (let r = 0, cost = 0; r < a.h; r++) {
        const from = a.at + r * rowBytes(a), low = b.at + Math.floor(r / op.f) * rowBytes(b), to = y.at + r * rowBytes(y);
        if (op.f === 2) k.api.sum2(from, low, to, b.w, n); else k.api.sum(from, low, to, n * a.w);
        if ((cost += a.w * a.wide) > PORTION / 4) { cost = 0; yield; }
      }
    },
  },

  // Каналы нескольких картинок рядом, маленькие картинки растягиваются.
  cat: {
    shape(op, xs) {
      const [h, w] = [xs[0].h * op.f[0], xs[0].w * op.f[0]];
      if (xs.some((x, i) => x.h * op.f[i] !== h || x.w * op.f[i] !== w || x.c % 8)) throw bad('Размер картинки этой сети не подходит');
      return image(h, w, xs.reduce((s, x) => s + x.c, 0));
    },
    *run(k, op, xs, y) {
      for (let r = 0, cost = 0; r < y.h; r++) {
        let to = y.at + r * rowBytes(y);
        xs.forEach((x, i) => {
          k.api.spread(x.at + Math.floor(r / op.f[i]) * rowBytes(x), to, x.c / 4, x.w, op.f[i], y.wide * 4);
          to += x.c * 4;
        });
        if ((cost += y.w * y.c) > PORTION / 4) { cost = 0; yield; }
      }
    },
  },

  norm: {
    init(op) { if (op.c % 8) throw bad('Такое выравнивание не поддержано'); },
    size: op => op.c * 8,
    fill(op, file, view) { view(0, op.c * 4).set(file.reals(op.c)); view(op.c * 4, op.c * 4).set(file.reals(op.c)); },
    shape: (op, [x]) => image(x.h, x.w, x.c),
    *run(k, op, [x], y, at) { k.api.norm(x.at, y.at, x.h * x.w, op.c / 4, 1 / op.c, op.eps, at, at + op.c * 4); yield; },
  },

  // Внимание. На входе у каждой буквы подряд вопросы, ключи и значения всех голов.
  attn: {
    // Запас в точке: последняя полоса последней головы пишет одно число за свой край.
    shape(op, [x]) {
      if (x.h !== 1) throw bad('Высота картинки этой сети не подходит');
      return image(1, x.w, op.heads * op.dim, even(op.heads * op.dim + 1));
    },
    draft: (op, [x]) => (even(x.w) * (op.dim + 1) + even(op.dim) * (x.w + 1) + x.w * even(x.w)) * 4,
    *run(k, op, [x], y, at, tmp) {
      const {heads, dim} = op, n = x.w, wide = even(n), all = heads * dim, vals = tmp + wide * (dim + 1) * 4, marks = vals + even(dim) * (n + 1) * 4;
      const X = k.reals(x.at, n * x.wide), K = k.reals(tmp, wide * (dim + 1)), V = k.reals(vals, even(dim) * (n + 1));
      K.fill(0);
      V.fill(0);
      for (let h = 0; h < heads; h++) {
        for (let i = 0; i < wide; i++) {
          const to = (i >> 3) * (dim + 1) * 8 + (i & 7), from = i * x.wide + all + h * dim;
          K[to] = i < n ? 0 : NEVER;
          if (i < n) for (let d = 0; d < dim; d++) K[to + d * 8 + 8] = X[from + d] * op.scale;
        }
        k.mul(n, dim, x.at + h * dim * 4, x.wide * 4, tmp, marks, wide * 4, wide / 8);
        k.api.soft(marks, n, wide / 4);
        for (let d = 0; d < dim; d++) {
          const to = (d >> 3) * (n + 1) * 8 + (d & 7), from = 2 * all + h * dim + d;
          for (let i = 0; i < n; i++) V[to + i * 8 + 8] = X[i * x.wide + from];
        }
        k.mul(n, n, marks, wide * 4, vals, y.at + h * dim * 4, y.wide * 4, even(dim) / 8);
      }
      yield;
    },
  },
};

/** Матрица на каждую точку: вход и выход уже лежат строками. */
function* dense(k, op, x, y, at) {
  const count = x.h * x.w, step = few(op.inputs), as = x.wide * 4, cs = y.wide * 4;
  for (let i = 0, cost = 0; i < count; i += step) {
    const n = Math.min(step, count - i), to = y.at + i * cs;
    k.mul(n, op.inputs, x.at + i * as, as, at, to, cs, y.wide / 8);
    if (op.act?.[0] === 'softmax') k.api.soft(to, n, y.wide / 4); else k.act(op.act, to, n * y.wide);
    if ((cost += n * op.inputs * y.wide) > PORTION) { cost = 0; yield; }
  }
}

/** Обычная свёртка: куски картинки складываются в строки, дальше та же матрица. */
function* patches(k, op, x, y, at, tmp) {
  const [kh, kw] = op.k, [sh, sw] = op.s, [ph, pw] = op.p, step = few(op.inputs), cs = y.wide * 4;
  for (let r = 0, cost = 0; r < y.h; r++) {
    for (let i = 0; i < y.w; i += step) {
      const n = Math.min(step, y.w - i);
      k.api.patch(x.at, rowBytes(x), x.wide * 4, x.h, x.w, r * sh - ph, i * sw - pw, kh, kw, sw, tmp, n);
      k.mul(n, op.inputs, tmp, op.inputs * 4, at, y.at + (r * y.w + i) * cs, cs, y.wide / 8);
    }
    k.act(op.act, y.at + r * y.w * cs, y.w * y.wide);
    if ((cost += y.w * op.inputs * y.wide) > PORTION) { cost = 0; yield; }
  }
}

/** Свёртка 3 на 3 плитками 4 на 4 точки: умножений вчетверо меньше. */
function* tiles(k, op, x, y, at, tmp) {
  const {api} = k, px = x.wide * 4, row = rowBytes(x), cs = y.wide * 4, out = rowBytes(y), c = x.wide / 4, groups = y.wide / 4;
  const across = Math.ceil(x.w / 4), most = Math.min(24, across), stepW = strips(op.c, op.k[2]), bias = at + 36 * stepW;
  const V = tmp + 36 * px, M = V + 36 * most * px;
  for (let ty = 0; ty < y.h; ty += 4) {
    for (let first = 0; first < across; first += most) {
      const n = Math.min(most, across - first), stepV = n * px, stepM = n * cs;
      for (let i = 0; i < n; i++) {
        const top = ty - 1, left = (first + i) * 4 - 1;
        if (top >= 0 && left >= 0 && top + 6 <= x.h && left + 6 <= x.w) api.winoIn(x.at + top * row + left * px, row, px, V + i * px, stepV, c);
        else {
          api.patch(x.at, row, px, x.h, x.w, top, left, 6, 6, 1, tmp, 1);
          api.winoIn(tmp, 6 * px, px, V + i * px, stepV, c);
        }
      }
      for (let i = 0; i < 36; i++) k.mul(n, op.k[2], V + i * stepV, px, at + i * stepW, M + i * stepM, cs, y.wide / 8);
      for (let i = 0; i < n; i++) {
        const left = (first + i) * 4, high = Math.min(4, y.h - ty), wide = Math.min(4, y.w - left), to = y.at + ty * out + left * cs;
        if (high === 4 && wide === 4) api.winoOut(M + i * cs, stepM, to, out, cs, bias, groups);
        else {
          // Плитка торчит за край: считаем в черновик и берём нужный угол.
          api.winoOut(M + i * cs, stepM, tmp, 4 * cs, cs, bias, groups);
          for (let r = 0; r < high; r++) api.spread(tmp + r * 4 * cs, to + r * out, groups, wide, 1, cs);
        }
      }
      yield;
    }
    const from = y.at + ty * out;
    k.act(op.act, from, Math.min(4, y.h - ty) * y.w * y.wide);
  }
}

// --- Сеть ----------------------------------------

export class Net {
  /** Готовит сеть к работе. pause: как у run, нужна только на главном потоке. */
  static async open(kernels, bytes, pause) {
    const net = new Net(), file = await Weights.open(bytes);
    net.kernels = kernels;
    net.ops = file.ops;
    net.last = [];
    let size = 0;
    net.ops.forEach((op, i) => {
      const kind = OPS[op.t];
      if (!kind) throw bad(`Действие ${op.t} этой сборке не знакомо`);
      kind.init?.(op);
      op.i.forEach(x => { net.last[x] = i; });
      op.at = size;
      op.size = kind.size?.(op) ?? 0;
      size += op.size + 63 & ~63;
    });
    net.at = kernels.take(size);
    try {
      const rest = clock(pause, 2);
      for (const op of net.ops) {
        op.at += net.at;
        OPS[op.t].fill?.(op, file, (from, n) => kernels.reals(op.at + from, n / 4));
        if (rest.due()) await rest.now();
      }
      file.end();
    } catch (e) {
      kernels.drop(net.at);
      throw e;
    }
    return net;
  }

  /**
   * Считает ответ. input: 3*h*w чисел плоскостями. Если дана pause, она вызывается между порциями, когда с прошлого
   * раза прошло больше WAIT миллисекунд. Вызовы обеих сетей сами встают в очередь.
   */
  async run(input, h, w, pause) {
    const {kernels} = this, before = kernels.turn;
    let done;
    kernels.turn = new Promise(ok => { done = ok; });
    await before;
    try {
      return await this.count(input, h, w, pause);
    } finally {
      done();
    }
  }

  async count(input, h, w, pause) {
    this.alive();
    if (!(h > 0 && w > 0 && Number.isInteger(h) && Number.isInteger(w)) || input?.length !== 3 * h * w) throw bad(`Вход не подходит к размеру ${w} на ${h}`);
    const k = this.kernels, {images, size} = this.plan(h, w), base = k.room(size), rest = clock(pause);
    for (const v of images) v.at += base;
    // Три плоскости кладём в конец рабочей памяти, она там ещё свободна.
    const flat = base + size - 12 * h * w;
    k.reals(flat, 3 * h * w).set(input);
    k.api.mix(flat, 4 * h * w, images[0].at, h * w);
    for (let i = 0; i < this.ops.length; i++) {
      for (const _ of this.step(i, images, base)) {
        if (rest.due()) { await rest.now(); this.alive(); }
      }
    }
    const y = images.at(-1), n = y.h * y.w, from = k.reals(y.at, n * y.wide), data = new Float32Array(n * y.c);
    if (y.wide === y.c) data.set(from);
    else for (let i = 0; i < n; i++) data.set(from.subarray(i * y.wide, i * y.wide + y.c), i * y.c);
    return {data, shape: y.c === 1 ? [1, 1, y.h, y.w] : [1, n, y.c]};
  }

  step(i, images, base) {
    const op = this.ops[i], y = images[i + 1];
    return OPS[op.t].run(this.kernels, op, op.i.map(x => images[x]), y, op.at, y.tmp + base);
  }

  /** Размеры и места всех картинок. Место освобождается, когда картинка больше не нужна. */
  plan(h, w) {
    const images = [image(h, w, 3, 3)], live = [];
    let size = 0;
    const put = bytes => {
      bytes = bytes + 63 & ~63;
      let at = 0, i = 0;
      while (i < live.length && live[i][0] - at < bytes) at = live[i++][1];
      const spot = [at, at + bytes];
      live.splice(i, 0, spot);
      size = Math.max(size, at + bytes);
      return spot;
    };
    const free = spot => live.splice(live.indexOf(spot), 1);
    const spots = [put(12 * h * w)];
    images[0].at = 0;
    size = 24 * h * w + 64;
    this.ops.forEach((op, i) => {
      const kind = OPS[op.t], xs = op.i.map(x => images[x]), y = kind.shape(op, xs);
      if (y.h < 1 || y.w < 1 || op.k?.length === 3 && op.k[2] !== xs[0].c) throw bad(`Картинка ${w} на ${h} этой сети не подходит`);
      // Сложение и веса каналов пишут поверх входа, если он больше никому не нужен.
      const over = (kind.same || op.t === 'add') && this.last[op.i[0]] === i;
      if (kind.same && !over) throw bad('Действие испортит нужную картинку');
      const spot = over ? spots[op.i[0]] : put(y.h * rowBytes(y)), need = kind.draft?.(op, xs) ?? 0, tmp = need ? put(need) : null;
      y.at = spot[0];
      y.tmp = tmp ? tmp[0] : 0;
      if (tmp) free(tmp);
      for (const x of new Set(op.i)) if (this.last[x] === i && !(over && x === op.i[0])) free(spots[x]);
      images.push(y);
      spots.push(spot);
    });
    return {images, size};
  }

  alive() { if (this.closed) throw bad('Сеть чтения текста уже закрыта'); }

  /** Освобождает память весов. Идущий счёт остановится на ближайшей паузе. */
  close() {
    if (this.closed) return;
    this.closed = true;
    const {kernels} = this;
    kernels.turn = kernels.turn.then(() => kernels.drop(this.at));
  }
}

function clock(pause, wait = WAIT) {
  let last = performance.now();
  return {
    due: () => pause && performance.now() - last > wait,
    async now() { await pause(); last = performance.now(); },
  };
}
