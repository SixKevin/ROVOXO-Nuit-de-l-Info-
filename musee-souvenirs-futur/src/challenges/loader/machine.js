// Instance unique du loader Litha pour tout le musée + réglages choisis par le visiteur.
import { createLithaLoader } from '@rovoxo/litha-coffee-loader';
import { getApiLang } from '../../api/client.js';

const KEY = 'msf.litha';

// Ambiances de la carte (le thème « litha » = couleurs par défaut du paquet, celles du visuel de référence)
export const THEMES = {
  litha: {},
  bordeaux: { card: '#FBF6F1', text: '#2A1F1D', muted: '#6A5650', button: '#6E1E2A', accent: '#6E1E2A', machine: '#3A2F2D', machineShade: '#463936' },
  musee: { card: '#F5F2EB', text: '#22201E', muted: '#5A524A', button: '#1B3B2B', accent: '#6E1E2A', machine: '#2E2B28' },
  nuit: { card: '#1F2522', text: '#F3EEE6', muted: '#C9C2AE', button: '#B89758', buttonText: '#22201E', machine: '#4A4D4B', backdrop: 'rgba(0, 0, 0, .72)' }
};

// when : 'always' (chargements + souvenirs) | 'memories' (souvenirs seulement) | 'never' (barre discrète)
// autoClose : true = compte à rebours de 3 s sur le bouton (« Déguster (Fermer - 3s) ») puis fermeture ;
//             false = la fenêtre attend le clic sur « Déguster (Fermer) » (ou Échap)
export const DEFAULT_PREFS = { drink: 'espresso', theme: 'litha', humor: true, sound: false, steam: true, beans: false, when: 'always', autoClose: true };

// Messages adaptés à l'univers du musée (FR / EN)
export const MESSAGES = {
  fr: {
    loading: ['Extraction du souvenir…', 'Torréfaction des archives…', 'Écho moud les années 2030…', 'Infusion de vingt ans d\'Histoire…'],
    humor: ['Le percolateur temporel monte en pression…', 'Détartrage de la machine à remonter le temps…', 'Un ristretto pour Écho, et ça repart…'],
    done: 'Votre souvenir est servi !',
    error: 'La machine temporelle a toussé. Réessayez.',
    button: 'Déguster (Fermer)',
    buttonCountdown: 'Déguster (Fermer - {s}s)'
  },
  en: {
    loading: ['Extracting the memory…', 'Roasting the archives…', 'Écho is grinding the 2030s…', 'Brewing twenty years of History…'],
    humor: ['The time percolator is building pressure…', 'Descaling the time machine…', 'One ristretto for Écho, and off we go…'],
    done: 'Your memory is served!',
    error: 'The time machine coughed. Please try again.',
    button: 'Enjoy (Close)',
    buttonCountdown: 'Enjoy (Close - {s}s)'
  }
};

export function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs) {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* stockage indisponible */ }
}

let loader = null;
let loaderTheme = null;

/** Renvoie le loader configuré avec la langue du site et les réglages du visiteur. */
export function getLoader() {
  const prefs = loadPrefs();
  // Changer de thème : on recrée le loader (les couleurs précédentes ne doivent pas rester)
  if (loader && loaderTheme !== prefs.theme && !loader.isOpen) {
    loader.destroy();
    loader = null;
  }
  if (!loader) {
    loader = createLithaLoader({
      minVisible: 900,     // jamais un éclair : au moins 0,9 s une fois visible
      autoCloseDelay: 3000, // café prêt : 3 s de compte à rebours sur le bouton avant fermeture
      countdown: true,
      delay: 0,            // l'anti-clignotement de 200 ms est déjà géré par src/loader/bridge.js
      theme: THEMES[prefs.theme] || {}
    });
    loaderTheme = prefs.theme;
  }
  const lang = getApiLang();
  loader.configure({
    locale: lang,
    messages: MESSAGES[lang],
    drink: prefs.drink,
    autoClose: Boolean(prefs.autoClose),
    humor: prefs.humor,
    sound: prefs.sound,
    effects: { steam: prefs.steam, beans: prefs.beans }
  });
  return loader;
}

/* Barre de chargement discrète, pour les visiteurs qui préfèrent ne pas voir la machine */
export function showBar() {
  let el = document.getElementById('msf-default-loader');
  if (!el) {
    el = document.createElement('div');
    el.id = 'msf-default-loader';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="msf-default-loader__bar"></span><span class="sr-only">Chargement…</span>';
    document.body.appendChild(el);
  }
  el.hidden = false;
}
export function hideBar() {
  const el = document.getElementById('msf-default-loader');
  if (el) el.hidden = true;
}
