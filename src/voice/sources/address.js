/** Пълният адрес на файл до приложението. */
export const besideApp = path => new URL(path, globalThis.document?.baseURI ?? 'http://localhost/').href;
