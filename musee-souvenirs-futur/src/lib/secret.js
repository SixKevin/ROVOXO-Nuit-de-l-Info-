// Salle secrète : état « débloquée » gardé sur l'appareil du visiteur.
import { useEffect, useState } from 'react';

const KEY = 'msf.secret';
export const SECRET_UNLOCK_AT = 6; // souvenirs à restaurer pour ouvrir la porte

export function isSecretUnlocked() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

/** Débloque la salle (idempotent). Émet msf:secret-unlocked la première fois. */
export function unlockSecret(reason = 'restored') {
  if (isSecretUnlocked()) return false;
  try { localStorage.setItem(KEY, '1'); } catch { /* stockage indisponible */ }
  window.dispatchEvent(new CustomEvent('msf:secret-unlocked', { detail: { reason } }));
  return true;
}

export function useSecretUnlocked() {
  const [unlocked, setUnlocked] = useState(isSecretUnlocked);
  useEffect(() => {
    const fn = () => setUnlocked(true);
    window.addEventListener('msf:secret-unlocked', fn);
    return () => window.removeEventListener('msf:secret-unlocked', fn);
  }, []);
  return unlocked;
}

/** Affiche un message éphémère (géré par EasterEggs). */
export function toast(message) {
  window.dispatchEvent(new CustomEvent('msf:toast', { detail: { message } }));
}
