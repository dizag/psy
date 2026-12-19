import { createContext, useContext } from 'react';
import bg from './bg.js';
import { translator } from './translate.js';

/** Текущият език като функция t(ключ, стойности). Друг език = друга стойност на контекста. */
export const TextContext = createContext(translator(bg));

export const useText = () => useContext(TextContext);
