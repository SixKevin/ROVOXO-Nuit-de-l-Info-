// Préférences d'accessibilité, persistées en localStorage et appliquées sur <html>.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'msf.prefs';
const DEFAULTS = { text: 'm', contrast: 'normal', motion: 'auto', fade: 'on', level: 'adulte', voice: 'auto', voiceRate: 'normal' };
const PrefsContext = createContext(null);

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(load);

  useEffect(() => {
    const root = document.documentElement;
    const set = (k, v) => (v ? root.setAttribute(k, v) : root.removeAttribute(k));
    set('data-text', prefs.text !== 'm' ? prefs.text : null);
    set('data-contrast', prefs.contrast === 'high' ? 'high' : null);
    set('data-motion', prefs.motion === 'reduce' ? 'reduce' : null);
    set('data-fade', prefs.fade === 'off' ? 'off' : null);
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
  }, [prefs]);

  const value = useMemo(() => ({
    prefs,
    setPref: (k, v) => setPrefs((p) => ({ ...p, [k]: v })),
    reset: () => setPrefs(DEFAULTS)
  }), [prefs]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export const usePrefs = () => useContext(PrefsContext);

/** true si les animations doivent être réduites (système ou préférence). */
export function useReducedMotion() {
  const { prefs } = usePrefs();
  const [sys, setSys] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const fn = () => setSys(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return sys || prefs.motion === 'reduce';
}
