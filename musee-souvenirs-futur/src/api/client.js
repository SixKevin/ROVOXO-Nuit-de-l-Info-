// Client API unique du front. Déclenche le loader automatiquement.
// ⚠ Fichier gelé — utilisez-le, ne le modifiez pas.
import { startLoading, stopLoading } from '../loader/bridge.js';

const VID_KEY = 'msf.visitorId';
let currentLang = 'fr';
/** Langue envoyée à l'API (en-tête X-Lang). Réglée par le module i18n. */
export function setApiLang(lang) { currentLang = lang === 'en' ? 'en' : 'fr'; }
export const getApiLang = () => currentLang;

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function safeStorage(action, key, value) {
  try {
    if (action === 'get') return localStorage.getItem(key);
    if (action === 'set') localStorage.setItem(key, value);
    if (action === 'remove') localStorage.removeItem(key);
  } catch {
    return null;
  }
  return null;
}

async function request(method, path, { query, body, silent = false } = {}) {
  const url = new URL('/api' + path, window.location.origin);
  if (query) for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  if (!silent) startLoading();
  try {
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: { 'X-Lang': currentLang, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch {
      throw new ApiError(0, 'NETWORK', currentLang === 'en' ? 'Unable to connect. Check your network and try again.' : 'Connexion impossible. Vérifiez votre réseau puis réessayez.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError(res.status, data?.error?.code || 'HTTP_' + res.status, data?.error?.message || `Erreur ${res.status}`);
    }
    return data;
  } finally {
    if (!silent) stopLoading();
  }
}

let visitorPromise = null;

/** Récupère (ou crée) le visiteur anonyme courant. */
async function ensureVisitor() {
  if (visitorPromise) return visitorPromise;
  visitorPromise = (async () => {
    const saved = safeStorage('get', VID_KEY);
    if (saved) {
      try {
        return await request('GET', `/visitors/${saved}`, { silent: true });
      } catch (e) {
        if (e.status !== 404) throw e;
      }
    }
    const v = await request('POST', '/visitors', { silent: true });
    safeStorage('set', VID_KEY, v.id);
    return v;
  })();
  visitorPromise.catch(() => { visitorPromise = null; });
  return visitorPromise;
}

export const api = {
  get: (path, query, opts) => request('GET', path, { query, ...opts }),
  post: (path, body, opts) => request('POST', path, { body, ...opts }),
  patch: (path, body, opts) => request('PATCH', path, { body, ...opts }),
  del: (path, opts) => request('DELETE', path, opts),

  /** Tâche IA enregistrée côté serveur → { result, fallback } */
  task: (name, input = {}, opts) => request('POST', `/ai/tasks/${name}`, { body: { input }, ...opts }),

  visitorId: () => safeStorage('get', VID_KEY),
  ensureVisitor,

  /** État persistant d'un défi (espace de noms) */
  state: {
    async get(ns) {
      const v = await ensureVisitor();
      return request('GET', `/visitors/${v.id}/state/${ns}`, { silent: true });
    },
    async patch(ns, patch) {
      const v = await ensureVisitor();
      return request('PATCH', `/visitors/${v.id}/state/${ns}`, { body: patch, silent: true });
    }
  }
};

/** Émet un événement global du musée (écouté par les défis, ex. casino). */
export function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(`msf:${name}`, { detail }));
}
