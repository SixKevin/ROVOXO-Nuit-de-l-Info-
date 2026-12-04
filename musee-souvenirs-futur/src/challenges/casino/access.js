// Porte du casino : fermée au début, comme la salle secrète.
// Elle s'ouvre après CASINO_UNLOCK_AT souvenirs restaurés, ou en ramassant le
// Chrono-Jeton égaré sous une vitrine de la salle Insolite. État gardé sur l'appareil.
import { useEffect, useState } from 'react';
import { scheduleCasinoSave } from './persist.js';

const KEY = 'msf.casino';
const EVENT = 'msf:casino-unlocked';
export const CASINO_UNLOCK_AT = 6;
export const LOST_TOKEN_HALL = 'insolite';

export function isCasinoUnlocked() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

/** Ouvre la porte (idempotent). Renvoie true la première fois. */
export function unlockCasino(reason = 'restored') {
  if (isCasinoUnlocked()) return false;
  try { localStorage.setItem(KEY, '1'); } catch { /* stockage indisponible */ }
  scheduleCasinoSave();
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { reason } }));
  return true;
}

export function useCasinoUnlocked() {
  const [unlocked, setUnlocked] = useState(isCasinoUnlocked);
  useEffect(() => {
    const fn = () => setUnlocked(isCasinoUnlocked());
    window.addEventListener(EVENT, fn);
    return () => window.removeEventListener(EVENT, fn);
  }, []);
  return unlocked;
}
