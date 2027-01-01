const failed = message => Object.assign(new Error(message), { name: 'DownloadError' });

/** Сваля компресиран (gzip) файл с известен размер и го връща разопакован. */
export async function readPacked({ url, bytes }, onBytes = () => {}) {
  const response = await fetch(url).catch(e => { throw failed(e.message); });
  if (!response.ok) throw failed(`${url}: ${response.status}`);
  let read = 0;
  const count = new TransformStream({
    transform(chunk, controller) {
      read += chunk.length;
      onBytes(chunk.length);
      controller.enqueue(chunk);
    },
  });
  const unpacked = response.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'));
  const data = await new Response(unpacked).arrayBuffer().catch(e => { throw failed(e.message); });
  if (read !== bytes) throw failed(`${url}: ${read} / ${bytes}`);
  return new Uint8Array(data);
}
