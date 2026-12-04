// Lecture audio via la synthèse vocale du navigateur (aucune dépendance, aucun appel serveur).
// Le visiteur choisit sa voix sur la page Accessibilité : automatique, féminine, masculine ou « Écho » (robotique),
// ainsi que la vitesse. Les voix disponibles dépendent du navigateur et du système : si aucune voix du genre
// demandé n'existe, on ajuste la hauteur de la voix par défaut pour que la différence reste audible.
import { useEffect, useState } from 'react';
import { getApiLang } from '../api/client.js';

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export const VOICE_STYLES = ['auto', 'female', 'male', 'echo'];
export const VOICE_RATES = { slow: 0.8, normal: 0.98, fast: 1.2 };

// Noms de voix courants (Windows, macOS, Android, Chrome, Edge, Linux) classés par genre
const FEMALE = /(female|femme|woman|amélie|amelie|audrey|aurélie|aurelie|julie|marie|virginie|hortense|denise|céline|celine|léa|lea|eloise|éloïse|vivienne|brigitte|chantal|sylvie|samantha|victoria|karen|moira|tessa|zira|jenny|aria|sonia|libby|susan|hazel|serena|fiona|kate|emma|amy|joanna|salli)/i;
const MALE = /(\bmale\b|homme|\bman\b|thomas|paul|henri|claude|mathieu|nicolas|antoine|jérôme|jerome|rémy|remy|guillaume|yves|daniel|alex\b|fred|david|mark|george|ryan|guy|james|arthur|oliver|brian|matthew|joey|justin)/i;

function readPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('msf.prefs') || '{}');
    return { voice: VOICE_STYLES.includes(p.voice) ? p.voice : 'auto', rate: VOICE_RATES[p.voiceRate] ? p.voiceRate : 'normal' };
  } catch {
    return { voice: 'auto', rate: 'normal' };
  }
}

function voicesFor(lang) {
  return window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith(lang));
}

/** Choisit la voix et les réglages (hauteur, vitesse) pour un style donné. */
export function pickVoice(lang, style) {
  const all = voicesFor(lang);
  const preferred = (list) => list.find((v) => /google|natural|online|neural|premium|enhanced/i.test(v.name)) || list[0] || null;
  const female = all.filter((v) => FEMALE.test(v.name) && !MALE.test(v.name));
  const male = all.filter((v) => MALE.test(v.name) && !FEMALE.test(v.name));
  switch (style) {
    case 'female':
      return female.length ? { voice: preferred(female), pitch: 1.05 } : { voice: preferred(all), pitch: 1.35 };
    case 'male':
      return male.length ? { voice: preferred(male), pitch: 0.95 } : { voice: preferred(all), pitch: 0.7 };
    case 'echo': // voix de l'IA du musée : grave, légèrement mécanique
      return { voice: preferred(male) || preferred(all), pitch: 0.45, rateFactor: 0.92 };
    default:
      return { voice: preferred(all), pitch: 1 };
  }
}

/** Lit un texte avec les préférences du visiteur (ou un style forcé, pour les essais). */
export function speakText(text, { style, rate, onEnd } = {}) {
  if (!speechSupported()) return;
  const prefs = readPrefs();
  const lang = getApiLang();
  const chosen = pickVoice(lang, style || prefs.voice);
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-GB' : 'fr-FR';
  if (chosen.voice) u.voice = chosen.voice;
  u.pitch = chosen.pitch;
  u.rate = (VOICE_RATES[rate || prefs.rate] || 0.98) * (chosen.rateFactor || 1);
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

/** Hook : { speaking, speak(text), stop(), supported } */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => speechSupported() && window.speechSynthesis.cancel(), []);

  function speak(text) {
    if (!speechSupported()) return;
    setSpeaking(true);
    speakText(text, { onEnd: () => setSpeaking(false) });
  }

  function stop() {
    if (!speechSupported()) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return { speaking, speak, stop, supported: speechSupported() };
}

/** Les voix arrivent parfois après le chargement de la page (Chrome) : ce hook se met à jour quand elles sont prêtes. */
export function useVoicesReady() {
  const [count, setCount] = useState(() => (speechSupported() ? window.speechSynthesis.getVoices().length : 0));
  useEffect(() => {
    if (!speechSupported()) return;
    const update = () => setCount(window.speechSynthesis.getVoices().length);
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', update);
  }, []);
  return count;
}
