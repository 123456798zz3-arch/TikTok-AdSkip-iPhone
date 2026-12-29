import {Bounds_Line} from '../out/engine.js';
import {$List} from '../out/jre.js';
import {Bell, now} from './util.js';

/** Просьба прочитать кадр. Пустой список строк значит «текста нет». */
export class Task {
  #bell = new Bell();
  lines = null;
  done = false;

  constructor(shot, clip, order) {
    Object.assign(this, {shot, clip, order});
  }

  finish(lines) {
    this.lines = lines;
    // Прочитанный кадр больше не нужен, а места он занимает много.
    if (lines) this.shot = null;
    this.done = true;
    this.#bell.ring();
  }

  /** Ждёт ответа не дольше ms. false: ещё не готово. */
  async wait(ms) {
    if (!this.done) await this.#bell.rest(ms);
    return this.done;
  }
}

/** Очередь чтения: самый нужный кадр первым. Пока сети читают один, готовит следующий. */
export class Reader {
  #tasks = [];
  #busy = 0;
  #open = false;
  #opening = null;
  spent = 0;
  frames = 0;

  /** eyes: {open(), read(clip, width, height, rgba), close()}. */
  constructor(eyes, fault) {
    this.eyes = eyes;
    this.fault = fault;
  }

  get opened() {
    return this.#open;
  }

  async open() {
    if (this.#open) return;
    // Зовут из двух мест: при запуске и с первым кадром. Открывать дважды нельзя, это лишние 32 МБ.
    await (this.#opening ??= this.eyes.open().finally(() => { this.#opening = null; }));
    this.#open = true;
    this.#go();
  }

  add(task) {
    this.#tasks.push(task);
    this.#go();
  }

  /** Ставит кадр впереди тех, у кого номер больше. */
  first(task, order) {
    if (this.#tasks.includes(task)) task.order = order;
  }

  /** Забывает неначатые просьбы ролика. */
  forget(clip) {
    const gone = this.#tasks.filter(t => t.clip === clip);
    this.#tasks = this.#tasks.filter(t => t.clip !== clip);
    for (const t of gone) t.finish(null);
  }

  /** Отпускает память. Начатый кадр дочитывается, остальные получают ответ «не удалось». */
  close() {
    if (!this.#open) return;
    this.#open = false;
    for (const t of this.#tasks.splice(0)) t.finish(null);
    this.eyes.close();
  }

  #go() {
    while (this.#open && this.#busy < 2 && this.#tasks.length) {
      const task = this.#tasks.reduce((a, b) => b.order < a.order ? b : a);
      this.#tasks.splice(this.#tasks.indexOf(task), 1);
      this.#busy++;
      this.#read(task).finally(() => {
        this.#busy--;
        this.#go();
      });
    }
  }

  async #read(task) {
    try {
      const {shot} = task, rgba = await shot.rgba(), since = now(), {lines, took} = await this.eyes.read(task.clip, shot.width, shot.height, rgba), out = new $List();
      for (const [text, x0, y0, x1, y1] of lines) out.add(new Bounds_Line(text, x0, y0, x1, y1));
      this.spent += took ?? now() - since;
      this.frames++;
      task.finish(out);
    } catch (e) {
      this.fault('чтение кадра', e);
      task.finish(null);
    }
  }
}
