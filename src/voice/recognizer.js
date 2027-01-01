/** Порт „разпознаване“: load, accept, finish, dispose; събитията идват в onEvent. */
export class Recognizer {
  #request; #worker = null;
  onEvent = () => {};

  constructor(request) { this.#request = request; }

  load() {
    const worker = this.#worker = new Worker(new URL('./recognition.worker.js', import.meta.url));
    worker.onmessage = ({ data }) => { if (this.#worker === worker) this.onEvent(data); };
    worker.onerror = e => { if (this.#worker === worker) this.onEvent({ type: 'error', message: e.message }); };
    worker.postMessage({ type: 'load', ...this.#request });
  }

  accept(samples, sampleRate) { this.#worker?.postMessage({ type: 'audio', samples, sampleRate }, [samples.buffer]); }
  finish() { this.#worker?.postMessage({ type: 'finish' }); }
  dispose() { this.#worker?.terminate(); this.#worker = null; }
}
