import {through} from './util.js';

/** Собирает zip. Файлы: [имя, байты, сжимать ли]. Ролик уже сжат, второй раз не сжимаем. */
export async function zip(files) {
  const parts = [], list = [], name = new TextEncoder(), stamp = time(new Date());
  let at = 0;
  for (const [title, data, press] of files) {
    const body = press && typeof CompressionStream === 'function' ? await through(new CompressionStream('deflate-raw'), data) : data, title8 = name.encode(title);
    // Общая часть записи: 0x800 значит имя в UTF-8, 8 и 0 способ сжатия.
    const facts = words([[2, 20], [2, 0x800], [2, body === data ? 0 : 8], [4, stamp], [4, crc(data)], [4, body.length], [4, data.length], [2, title8.length], [2, 0]]);
    parts.push(words([[4, 0x04034b50]]), facts, title8, body);
    list.push(words([[4, 0x02014b50], [2, 20]]), facts, words([[2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), title8);
    at += 4 + facts.length + title8.length + body.length;
  }
  const size = list.reduce((n, p) => n + p.length, 0);
  return new Blob([...parts, ...list, words([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], {type: 'application/zip'});
}

/** Числа подряд, младший байт первым: [сколько байт, число]. */
function words(list) {
  const out = [];
  for (const [n, v] of list) for (let i = 0; i < n; i++) out.push(v / 2 ** (8 * i) & 255);
  return Uint8Array.from(out);
}

/** Время так, как его пишут в zip с восьмидесятых: по две секунды. */
const time = d => ((d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate()) * 65536 + (d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1)) >>> 0;

let table = null;
function crc(data) {
  table ??= Int32Array.from({length: 256}, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1;
    return n;
  });
  let c = -1;
  for (const b of data) c = table[(c ^ b) & 255] ^ c >>> 8;
  return (c ^ -1) >>> 0;
}
