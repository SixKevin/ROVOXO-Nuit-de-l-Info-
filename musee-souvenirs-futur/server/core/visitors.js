// Visiteurs anonymes, restauration des souvenirs, espaces de noms par défi, stats collectives.
import crypto from 'node:crypto';
import * as store from './store.js';
import { exhibitExists, countExhibits } from './museum.js';

const VID = /^v_[a-z0-9]{10,32}$/;
const NS = /^[a-z][a-z0-9-]{1,31}$/;
const MAX_NS_BYTES = 8 * 1024;

export class DomainError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const key = (id) => `visitor:${id}`;
const STATS_KEY = 'stats';
const emptyStats = () => ({ restorations: 0, visitors: 0, perExhibit: {} });

export async function createVisitor() {
  const id = 'v_' + crypto.randomBytes(9).toString('hex');
  const visitor = { id, createdAt: new Date().toISOString(), restored: [], ns: {} };
  await store.set(key(id), visitor);
  await store.update(STATS_KEY, (s) => ({ ...s, visitors: (s.visitors || 0) + 1 }), emptyStats());
  return visitor;
}

export async function getVisitor(id) {
  if (!VID.test(id || '')) return null;
  return store.get(key(id));
}

async function requireVisitor(id) {
  const v = await getVisitor(id);
  if (!v) throw new DomainError('VISITOR_NOT_FOUND', 'Visiteur inconnu', 404);
  return v;
}

export async function restoreExhibit(id, exhibitId) {
  const visitor = await requireVisitor(id);
  if (!exhibitExists(exhibitId)) throw new DomainError('EXHIBIT_NOT_FOUND', 'Pièce inconnue', 404);
  const firstTime = !visitor.restored.includes(exhibitId);
  let stats;
  if (firstTime) {
    visitor.restored.push(exhibitId);
    visitor.lastRestoredAt = new Date().toISOString();
    await store.set(key(id), visitor);
    stats = await store.update(
      STATS_KEY,
      (s) => {
        s.restorations = (s.restorations || 0) + 1;
        s.perExhibit = s.perExhibit || {};
        s.perExhibit[exhibitId] = (s.perExhibit[exhibitId] || 0) + 1;
        return s;
      },
      emptyStats()
    );
  } else {
    stats = (await store.get(STATS_KEY)) || emptyStats();
  }
  return { visitor, firstTime, stats: withMemory(stats) };
}

export async function getNamespace(id, ns) {
  if (!NS.test(ns || '')) throw new DomainError('BAD_NAMESPACE', 'Espace de noms invalide');
  const v = await requireVisitor(id);
  return v.ns?.[ns] ?? {};
}

export async function setNamespace(id, ns, patch) {
  if (!NS.test(ns || '')) throw new DomainError('BAD_NAMESPACE', 'Espace de noms invalide');
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new DomainError('BAD_BODY', 'Le corps doit être un objet JSON');
  const v = await requireVisitor(id);
  v.ns = v.ns || {};
  const next = { ...(v.ns[ns] || {}), ...patch };
  if (Buffer.byteLength(JSON.stringify(next)) > MAX_NS_BYTES) throw new DomainError('TOO_LARGE', 'État trop volumineux (8 Ko max)', 413);
  v.ns[ns] = next;
  await store.set(key(id), v);
  return next;
}

export async function getStats() {
  return withMemory((await store.get(STATS_KEY)) || emptyStats());
}

/**
 * Jauge « L'Humanité se souvient à X % ».
 * Chaque pièce est « pleinement restaurée » après 5 visiteurs ; la jauge est la moyenne.
 */
function withMemory(s) {
  const total = countExhibits() || 1;
  const per = s.perExhibit || {};
  let sum = 0;
  for (const n of Object.values(per)) sum += Math.min(1, n / 5);
  return { restorations: s.restorations || 0, visitors: s.visitors || 0, perExhibit: per, memory: Math.round((sum / total) * 100) };
}
