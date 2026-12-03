// Agrège ce que les défis apportent (routes, menu, vues de fiche, slots).
import challenges from '../challenges/registry.js';

const list = challenges.filter(Boolean);

export const challengeRoutes = list.flatMap((c) => c.routes || []);
export const challengeNav = list.flatMap((c) => c.nav || []);

/** Vue de fiche enregistrée pour un type (ou '*'), sinon null. */
export function detailViewFor(type) {
  for (const c of list) {
    const v = c.detailViews?.[type] || c.detailViews?.['*'];
    if (v) return v;
  }
  return null;
}

/** Composants injectés dans un emplacement nommé ('header.after', 'home.after', 'exhibit.after'…). */
export function slotComponents(name) {
  return list.map((c) => c.slots?.[name]).filter(Boolean);
}

let initialized = false;
export function initChallenges() {
  if (initialized) return;
  initialized = true;
  for (const c of list) {
    try {
      c.init?.();
    } catch (e) {
      console.error(`[défi ${c.name}] init a échoué`, e);
    }
  }
}
