import {TextReader, TextReader_Known} from '../out/engine.js';
import {Session} from '../out/jre.js';
import {Net, openKernels} from '../ocr/net.js';
import {now} from './util.js';

/** Две сети: первая находит строки на кадре, вторая их читает. */
export class Eyes {
  #reader = null;
  #nets = [];

  /** models: откуда взять файлы сетей. pause: чем занять перерывы, если работаем не в своём потоке. */
  constructor(models, pause) {
    this.models = models;
    this.pause = pause;
  }

  async open() {
    if (this.#reader) return;
    const {kernels, find, read, chars} = await this.models(), core = await openKernels(kernels);
    this.#nets = [await Net.open(core, find, this.pause), await Net.open(core, read, this.pause)];
    const [a, b] = this.#nets.map(n => new Session(n, this.pause));
    this.#reader = new TextReader(null, a, b, chars, new TextReader_Known());
  }

  /** Ответ: строки [текст, x0, y0, x1, y1] в долях кадра и сколько мс заняло чтение. */
  async read(clip, width, height, rgba) {
    const since = now(), lines = [];
    for (const l of await this.#reader.scan(rgba, 0, width, height, clip)) lines.push([l._text, l._x0, l._y0, l._x1, l._y1]);
    return {lines, took: now() - since};
  }

  close() {
    for (const n of this.#nets.splice(0)) n.close();
    this.#reader = null;
  }
}
