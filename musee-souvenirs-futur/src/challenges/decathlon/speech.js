// Lecture à voix haute propre au Vestiaire (le module du musée, lib/speech.js, reste intact).
// - choisit une voix FÉMININE et naturelle quand le navigateur en propose une ;
// - réécrit les symboles techniques (±, →, mm, Wh, CO₂e…) pour qu'ils soient prononcés correctement ;
// - lit phrase par phrase (évite les coupures de Chrome sur les textes longs).
import { useEffect, useRef, useState } from 'react';
import { getApiLang } from '../../api/client.js';

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Prénoms des voix féminines courantes (Windows, macOS, Android, Chrome, Edge, Linux).
const FEMALE = /(female|femme|\+f\d|amélie|amelie|audrey|aurélie|aurelie|marie|julie|céline|celine|hortense|denise|eloise|éloïse|vivienne|brigitte|virginie|chantal|léa|lea|google français|google us english|samantha|victoria|karen|moira|tessa|serena|susan|zira|hazel|libby|sonia|jenny|aria|emma|ava|allison)/i;
const MALE = /(male|homme|\+m\d|thomas|nicolas|daniel|henri|paul|claude|jacques|antoine|rémy|remy|alex|fred|george|david|mark|guy|ryan|christopher|eric)/i;
const QUALITY = /(natural|neural|online|enhanced|premium|google)/i;

function pickVoice(lang) {
  const all = window.speechSynthesis.getVoices();
  const sameLang = all.filter((v) => v.lang?.toLowerCase().startsWith(lang));
  const score = (v) =>
    (FEMALE.test(v.name) && !/\bmale\b/i.test(v.name) ? 10 : 0) +
    (MALE.test(v.name) && !FEMALE.test(v.name) ? -10 : 0) +
    (QUALITY.test(v.name) ? 4 : 0) +
    (v.lang?.toLowerCase() === (lang === 'en' ? 'en-gb' : 'fr-fr') ? 1 : 0);
  return sameLang.sort((a, b) => score(b) - score(a))[0] || null;
}

/** Rend le texte prononçable : symboles et unités écrits en toutes lettres. */
export function speakable(text, lang = 'fr') {
  const fr = lang !== 'en';
  const rules = [
    [/±\s*/g, fr ? 'plus ou moins ' : 'plus or minus '],
    [/\s*→\s*/g, fr ? ' à ' : ' to '],
    [/\s*×\s*/g, fr ? ' fois ' : ' by '],
    [/CO₂e/g, fr ? 'équivalent CO2' : 'CO2 equivalent'],
    [/₂/g, '2'],
    [/(\d)\s*%/g, fr ? '$1 pour cent' : '$1 percent'],
    [/(\d)\s*mm\b/g, fr ? '$1 millimètres' : '$1 millimetres'],
    [/(\d)\s*cm\b/g, fr ? '$1 centimètres' : '$1 centimetres'],
    [/(\d)\s*km\b/g, fr ? '$1 kilomètres' : '$1 kilometres'],
    [/(\d)\s*kg\b/g, fr ? '$1 kilos' : '$1 kilograms'],
    [/(\d)\s*g\b/g, fr ? '$1 grammes' : '$1 grams'],
    [/(\d)\s*Wh\b/g, fr ? '$1 watts-heure' : '$1 watt-hours'],
    [/(\d)\s*W\b/g, fr ? '$1 watts' : '$1 watts'],
    [/(\d)\s*lm\b/g, fr ? '$1 lumens' : '$1 lumens'],
    [/(\d)\s*ms\b/g, fr ? '$1 millisecondes' : '$1 milliseconds'],
    [/(\d)\s*°/g, fr ? '$1 degrés' : '$1 degrees'],
    [/(\d)\s*€/g, fr ? '$1 euros' : '$1 euros'],
    [/(\d)-(\d)/g, fr ? '$1 à $2' : '$1 to $2'],
    [/\s*\+\s*/g, fr ? ' et ' : ' and '],
    [/[«»"]/g, ''],
    [/\s*[;:]\s*/g, ', ']
  ];
  return rules.reduce((s, [re, by]) => s.replace(re, by), text).replace(/\s{2,}/g, ' ').trim();
}

/** Hook : { speaking, speak(text), stop(), supported } */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const queue = useRef([]);

  useEffect(() => {
    if (!speechSupported()) return undefined;
    // Les voix arrivent parfois après le chargement de la page.
    const warm = () => window.speechSynthesis.getVoices();
    warm();
    window.speechSynthesis.addEventListener?.('voiceschanged', warm);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warm);
      window.speechSynthesis.cancel();
    };
  }, []);

  function stop() {
    if (!speechSupported()) return;
    queue.current = [];
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function speak(text) {
    if (!speechSupported()) return;
    window.speechSynthesis.cancel();
    const lang = getApiLang();
    const voice = pickVoice(lang);
    queue.current = speakable(text, lang).split(/(?<=[.!?])\s+/).filter(Boolean);
    setSpeaking(true);
    const next = () => {
      const sentence = queue.current.shift();
      if (!sentence) { setSpeaking(false); return; }
      const u = new SpeechSynthesisUtterance(sentence);
      u.lang = lang === 'en' ? 'en-GB' : 'fr-FR';
      if (voice) u.voice = voice;
      u.rate = 0.92;   // un peu plus lent : plus compréhensible
      u.pitch = 1.08;  // timbre légèrement plus aigu (utile si seule une voix neutre existe)
      u.onend = next;
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    };
    next();
  }

  return { speaking, speak, stop, supported: speechSupported() };
}
