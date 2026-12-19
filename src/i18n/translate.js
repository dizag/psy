/** Слага стойностите на местата {име} в шаблона. Без стойност мястото остава видимо. */
export const fill = (template, values = {}) =>
  template.replace(/\{(\w+)\}/g, (place, name) => values[name] ?? place);

/** t(ключ, стойности) за един речник; липсващ ключ се взима от резервния. */
export const translator = (dictionary, fallback = {}) => (key, values) =>
  fill(dictionary[key] ?? fallback[key] ?? key, values);
