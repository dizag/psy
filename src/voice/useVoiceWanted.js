import { useSyncExternalStore } from 'react';
import { isVoiceWanted, setVoiceWanted, subscribeVoiceWanted } from './preference.js';

export const useVoiceWanted = () => [useSyncExternalStore(subscribeVoiceWanted, isVoiceWanted), setVoiceWanted];
