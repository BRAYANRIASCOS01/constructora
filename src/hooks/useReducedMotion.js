import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
const getPreference = () => window.matchMedia(query).matches;

function subscribe(callback) {
  const preference = window.matchMedia(query);
  preference.addEventListener('change', callback);
  return () => preference.removeEventListener('change', callback);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getPreference);
}
