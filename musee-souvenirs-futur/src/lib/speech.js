// Lecture audio via la synthèse vocale du navigateur (aucune dépendance, aucun appel serveur).
import { useEffect, useState } from 'react';
import { getApiLang } from '../api/client.js';

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function voiceFor(lang) {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang?.toLowerCase().startsWith(lang) && /google|natural|online/i.test(v.name)) || voices.find((v) => v.lang?.toLowerCase().startsWith(lang)) || null;
}

/** Hook : { speaking, speak(text), stop(), supported } */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => speechSupported() && window.speechSynthesis.cancel(), []);

  function speak(text) {
    if (!speechSupported()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const lang = getApiLang();
    u.lang = lang === 'en' ? 'en-GB' : 'fr-FR';
    u.rate = 0.98;
    const v = voiceFor(lang);
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  function stop() {
    if (!speechSupported()) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return { speaking, speak, stop, supported: speechSupported() };
}
