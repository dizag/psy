import { useSyncExternalStore } from 'react';
import { currentTheme, setTheme, subscribeTheme } from '../lib/theme.js';

export const useTheme = () => [useSyncExternalStore(subscribeTheme, currentTheme), setTheme];
