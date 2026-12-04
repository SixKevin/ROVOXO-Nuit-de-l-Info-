// Sauvegarde de la progression du casino côté serveur (espace de noms « casino » du visiteur),
// en plus du localStorage. Si le navigateur perd ses données locales mais garde le visiteur,
// la progression revient toute seule au chargement suivant.
import { api } from '../../api/client.js';

export const SAVED_KEYS = [
  'musee_chrono_jetons_v1', // solde
  'musee_chrono_salles_v1', // salles restaurées
  'musee_casino_quiz_v1', // questions du quiz réussies
  'musee_casino_aide_vue', // encart d'aide déjà vu
  'msf.casino', // porte du casino ouverte
  'musee_casino_mission_v1', // mission du jour
  'musee_casino_avatar_v1', // avatar choisi
  'musee_casino_777_v1', // easter egg 777 (jetons offerts une seule fois)
];
export const RESTORED_EVENT = 'msf:casino-restored';
const NS = 'casino';

let ready = false; // pas d'envoi tant que la restauration n'est pas terminée (sinon on écraserait la sauvegarde)
let timer = null;

const read = (k) => {
  try { return localStorage.getItem(k); } catch { return null; }
};

async function save() {
  const data = {};
  for (const k of SAVED_KEYS) {
    const v = read(k);
    if (v !== null) data[k] = v;
  }
  try { await api.state.patch(NS, { data, savedAt: Date.now() }); } catch { /* hors ligne : on réessaiera au prochain changement */ }
}

/** À appeler après chaque écriture dans le localStorage du casino. */
export function scheduleCasinoSave() {
  if (!ready) return;
  clearTimeout(timer);
  timer = setTimeout(save, 800);
}

/** Au démarrage du site : remet les clés absentes depuis la sauvegarde serveur. */
export async function restoreCasinoFromServer() {
  const missing = SAVED_KEYS.filter((k) => read(k) === null); // relevé avant le premier rendu
  try {
    const state = await api.state.get(NS);
    const data = state?.data || {};
    const back = missing.filter((k) => typeof data[k] === 'string');
    for (const k of back) {
      try { localStorage.setItem(k, data[k]); } catch { /* stockage indisponible */ }
    }
    ready = true;
    if (back.length) {
      window.dispatchEvent(new CustomEvent(RESTORED_EVENT));
      if (back.includes('msf.casino')) window.dispatchEvent(new CustomEvent('msf:casino-unlocked', { detail: { reason: 'restored-save' } }));
    }
    scheduleCasinoSave();
  } catch {
    ready = true; // serveur injoignable : on continue avec le localStorage seul
  }
}
