// Internationalisation FR / EN, sans dépendance.
// Usage : const { t, lang, setLang } = useI18n();  t('nav.halls')  t('gauge.mine', { n: 3 })
// Une entrée de dictionnaire peut être une chaîne (avec {variables}) ou une fonction (vars) => chaîne.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import fr from './fr.js';
import en from './en.js';
import { setApiLang } from '../api/client.js';

const DICTS = { fr, en };
const KEY = 'msf.lang';
const I18nContext = createContext(null);

function initialLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch { /* stockage indisponible */ }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

// Langue appliquée dès le chargement du module (avant le premier appel API)
const startLang = initialLang();
setApiLang(startLang);

export function translate(lang, key, vars) {
  const entry = DICTS[lang]?.[key] ?? DICTS.fr[key];
  if (entry === undefined) return key;
  if (typeof entry === 'function') return entry(vars || {});
  if (typeof entry !== 'string') return entry; // tableaux / objets (listes de suggestions, pistes…)
  return vars ? entry.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? '')) : entry;
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(startLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    setApiLang(lang);
    try { localStorage.setItem(KEY, lang); } catch { /* rien */ }
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang: (l) => { setApiLang(l); setLangState(l); },
    t: (key, vars) => translate(lang, key, vars)
  }), [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
