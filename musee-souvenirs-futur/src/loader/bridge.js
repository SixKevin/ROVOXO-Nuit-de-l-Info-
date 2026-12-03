// Point d'accroche du loader (défi Litha Espresso).
// Le loader du défi s'enregistre via registerLoader({ show, hide }).
// Sans loader enregistré, un indicateur minimal par défaut est utilisé.
// ⚠ Fichier gelé.

const DELAY_MS = 200; // anti-clignotement : rien ne s'affiche pour les chargements rapides
let impl = null;
let pending = 0;
let timer = null;
let visible = false;

const defaultLoader = {
  show() {
    let el = document.getElementById('msf-default-loader');
    if (!el) {
      el = document.createElement('div');
      el.id = 'msf-default-loader';
      el.setAttribute('role', 'status');
      el.innerHTML = '<span class="msf-default-loader__bar"></span><span class="sr-only">Chargement…</span>';
      document.body.appendChild(el);
    }
    el.hidden = false;
  },
  hide() {
    const el = document.getElementById('msf-default-loader');
    if (el) el.hidden = true;
  }
};

const current = () => impl || defaultLoader;

/** Enregistre le loader du défi. { show(): void, hide(): void } */
export function registerLoader(loader) {
  if (visible) current().hide();
  impl = loader;
  if (visible) current().show();
}

export function startLoading() {
  pending++;
  if (pending === 1 && !visible && !timer) {
    timer = setTimeout(() => {
      timer = null;
      if (pending > 0) {
        visible = true;
        try { current().show(); } catch (e) { console.warn('[loader]', e); }
      }
    }, DELAY_MS);
  }
}

export function stopLoading() {
  pending = Math.max(0, pending - 1);
  if (pending === 0) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (visible) {
      visible = false;
      try { current().hide(); } catch (e) { console.warn('[loader]', e); }
    }
  }
}

/** Affiche le loader pendant une promesse. */
export async function withLoader(promise) {
  startLoading();
  try {
    return await promise;
  } finally {
    stopLoading();
  }
}

/** Écran de démarrage : affiché immédiatement (sans délai) jusqu'au premier rendu. */
export function bootLoader() {
  pending++;
  visible = true;
  try { current().show(); } catch { /* rien */ }
  return () => stopLoading();
}
