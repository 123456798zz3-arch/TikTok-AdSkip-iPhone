// Прослойка: выполняет в Worker функцию из файла проверок и присылает ответ.
onmessage = async ({data: {file, call, args}}) => {
  try {
    postMessage({value: await (await import(file))[call](...args)});
  } catch (e) {
    postMessage({error: `${e.name}: ${e.message}\n${e.stack}`});
  }
};
