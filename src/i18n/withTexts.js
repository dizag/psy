function place(node, [key, ...rest], text) {
  const copy = Array.isArray(node) ? [...node] : { ...node };
  copy[key] = rest.length ? place(node[key], rest, text) : text;
  return copy;
}

/** Данните с преведени текстове. texts е { "questions.0.text": "…" }: пътят казва
 *  кой текст се заменя, а точките и ключовете остават само в основния файл. */
export const withTexts = (data, texts) =>
  Object.entries(texts).reduce((now, [path, text]) => place(now, path.split('.'), text), data);
