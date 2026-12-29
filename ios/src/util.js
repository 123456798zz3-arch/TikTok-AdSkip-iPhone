// Мелочи, общие для страницы и для потока просмотра.

export const now = () => performance.now();

/** Ожидание, которое можно прервать: спящие просыпаются по звонку или по времени. */
export class Bell {
  #asleep = new Set();

  ring() {
    for (const wake of [...this.#asleep]) wake();
  }

  rest(ms) {
    return new Promise(done => {
      const wake = () => {
        clearTimeout(timer);
        this.#asleep.delete(wake);
        done();
      };
      const timer = setTimeout(wake, ms);
      this.#asleep.add(wake);
    });
  }
}

/** Отдаёт ход остальным: сообщениям, таймерам, а на странице и рисованию. setTimeout не годится, он ждёт не меньше 4 мс. */
export const breathe = (() => {
  const waiting = [], {port1, port2} = new MessageChannel();
  port1.onmessage = () => waiting.shift()();
  return () => new Promise(done => {
    waiting.push(done);
    port2.postMessage(0);
  });
})();

/** Причина словами. Чужие сообщения об ошибке содержат адреса, поэтому слова берём только у своих. */
export function why(e) {
  if (e instanceof Plain) return e.message;
  return e && e.name ? e.name : 'неизвестная ошибка';
}

/** Ошибка с нашими словами: её можно писать в журнал. */
export class Plain extends Error {
  constructor(text) {
    super(text);
    this.name = 'Plain';
  }
}

/**
 * Прогоняет данные через CompressionStream или DecompressionStream. Привычный blob.stream().pipeThrough() не годится: в мире
 * расширения Safari считает куски такого потока чужими и отвечает ошибкой.
 */
export async function through(stream, data) {
  const to = stream.writable.getWriter();
  // Поломка приходит во все три обещания, поэтому ждём их вместе.
  const [out] = await Promise.all([new Response(stream.readable).arrayBuffer(), to.write(data), to.close()]);
  return new Uint8Array(out);
}
