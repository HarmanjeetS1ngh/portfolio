import { useSyncExternalStore } from 'react';

const key = 'harmonic.landing.theme';
const listeners = new Set();

function initialMode() {
  try { const v = localStorage.getItem(key);
    return v === 'light' || v === 'blueprint' ? v : 'dark'; }
  catch { return 'dark'; }
}

let mode = initialMode();
const syncBoot = () => document.documentElement.classList.toggle('dark-boot', mode === 'dark');
if (typeof document !== 'undefined') syncBoot();
export const currentMode = () => mode;

export function subscribeTheme(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Blueprint only exists on the landing page and the Epic Gains case study.
export const effectiveMode = (m, blueprint) => (m === 'blueprint' && !blueprint ? 'light' : m);
// Cycle: light -> dark -> blueprint -> light (blueprint skipped where unavailable).
export const nextMode = (m, blueprint) =>
  m === 'light' ? 'dark' : m === 'dark' ? (blueprint ? 'blueprint' : 'light') : 'light';

export function toggleTheme(blueprint = true) {
  mode = nextMode(effectiveMode(mode, blueprint), blueprint);
  try { localStorage.setItem(key, mode); } catch { /* Session-only fallback. */ }
  syncBoot();
  listeners.forEach(fn => fn());
}

export function useTheme() {
  return useSyncExternalStore(subscribeTheme, currentMode, currentMode);
}
