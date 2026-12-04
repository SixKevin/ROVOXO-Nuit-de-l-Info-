// Mode 2046 (easter egg Konami) : état partagé et déclencheur.
// Le composant <Future2046 /> joue la séquence de saut temporel puis pose data-theme="2046" sur <html>.
import { useEffect, useState } from 'react';

export const isFuture = () => document.documentElement.getAttribute('data-theme') === '2046';

/** Demande un saut vers 2046 (on = true) ou un retour en 2026 (on = false). */
export function requestFuture(on = !isFuture()) {
  window.dispatchEvent(new CustomEvent('msf:future', { detail: { on } }));
}

/** Vrai tant que le site est en 2046. Suit l'attribut data-theme de <html>. */
export function useFuture() {
  const [on, setOn] = useState(isFuture);
  useEffect(() => {
    const obs = new MutationObserver(() => setOn(isFuture()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return on;
}
