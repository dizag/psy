/** Пуска непроменената sherpa-onnx (WebAssembly) в обикновен worker: {scripts, wasm} → модула ѝ. */
export function startSherpa({ scripts, wasm }) {
  return new Promise((resolve, reject) => {
    const module = {
      locateFile: () => wasm,
      getPreloadedPackage: () => new ArrayBuffer(0), // тук програмата чака свой примерен модел; нашият се подава после
      onRuntimeInitialized: () => resolve(module),
      onAbort: reason => reject(new Error(`WebAssembly: ${reason}`)),
      print: () => {},
      printErr: line => console.debug(line),
    };
    globalThis.Module = module;
    importScripts(...scripts);
  });
}
