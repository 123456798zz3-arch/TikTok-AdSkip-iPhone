const get = name => fetch(`/${name}`), bytes = async name => new Uint8Array(await (await get(name)).arrayBuffer());

/** Файлы двух сетей и счётного ядра. Лежат внутри мода рядом со страницей. */
export const models = async () => ({kernels: await bytes('kernels.wasm'), find: await bytes('find.bin'), read: await bytes('read.bin'), chars: await (await get('chars.json')).json()});
