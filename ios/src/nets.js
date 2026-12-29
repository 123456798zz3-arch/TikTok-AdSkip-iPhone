import {chars, find, kernels, read} from './models.js';
import {through} from './util.js';

/** Файлы двух сетей и счётного ядра. В скрипте они лежат текстом. */
export async function models() {
  return {kernels: await open(kernels), find: await open(find), read: await open(read), chars};
}

const open = text => through(new DecompressionStream('deflate-raw'), bytes(text));

function bytes(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const plain = atob(text), out = new Uint8Array(plain.length);
  for (let i = 0; i < out.length; i++) out[i] = plain.charCodeAt(i);
  return out;
}
