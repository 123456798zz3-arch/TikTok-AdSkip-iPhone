// Только для сверки: ONNX Runtime вместо своей сети, с тем же лицом, что у ../ocr/net.js.
export const openKernels = async () => {
  if (!globalThis.ort) {
    const from = `${globalThis.location.origin}/ort/`;
    if (globalThis.importScripts) importScripts(from + 'ort.wasm.min.js');
    else await new Promise((done, fail) => document.head.append(Object.assign(document.createElement('script'), {src: from + 'ort.wasm.min.js', onload: done, onerror: fail})));
    ort.env.wasm.wasmPaths = from;
    ort.env.wasm.numThreads = 1;
    ort.env.logLevel = 'error';
  }
  return ort;
};
export class Net {
  static async open(ort, bytes) {
    const net = new Net();
    net.s = await ort.InferenceSession.create(bytes, {executionProviders: ['wasm'], logSeverityLevel: 3});
    return net;
  }
  async run(data, h, w, pause) {
    await pause?.();
    const out = await this.s.run({[this.s.inputNames[0]]: new ort.Tensor('float32', data, [1, 3, h, w])}), t = out[this.s.outputNames[0]];
    return {data: t.data, shape: t.dims};
  }
  close() { this.s.release(); }
}
