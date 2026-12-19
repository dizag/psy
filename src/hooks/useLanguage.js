import { useSyncExternalStore } from 'react';
import { currentLanguage, setLanguage, subscribeLanguage } from '../lib/language.js';

export const useLanguage = () => [useSyncExternalStore(subscribeLanguage, currentLanguage), setLanguage];
