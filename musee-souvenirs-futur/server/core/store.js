// Stockage clé/valeur minimal.
// - Prod Netlify : Netlify Blobs (persistant, gratuit).
// - Local : fichier .data/store.json (créé automatiquement).
// API : get(key) / set(key, value) / update(key, fn)  — valeurs JSON.
import fs from 'node:fs/promises';
import path from 'node:path';

let driver = 'file';
let blobStore = null;
const FILE = path.resolve(process.cwd(), '.data/store.json');
let cache = null;
let writing = Promise.resolve();

/** Appelé par la function Netlify pour basculer sur Netlify Blobs. */
export async function useBlobs() {
  if (driver === 'blobs') return;
  const { getStore } = await import('@netlify/blobs');
  // Pas de consistency 'strong' : non supportée en mode Lambda (connectLambda) → erreur « uncachedEdgeURL ».
  blobStore = getStore('musee');
  driver = 'blobs';
}

async function loadFile() {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    cache = {};
  }
  return cache;
}

function saveFile() {
  // écritures sérialisées pour éviter les fichiers corrompus
  writing = writing.then(async () => {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(cache, null, 2));
  }).catch((e) => console.error('[store] écriture impossible', e.message));
  return writing;
}

export async function get(key) {
  if (driver === 'blobs') return (await blobStore.get(key, { type: 'json' })) ?? null;
  const data = await loadFile();
  return data[key] ?? null;
}

export async function set(key, value) {
  if (driver === 'blobs') return blobStore.setJSON(key, value);
  const data = await loadFile();
  data[key] = value;
  await saveFile();
}

/** Lecture-modification-écriture (non atomique en prod, suffisant pour ce projet). */
export async function update(key, fn, initial = null) {
  const current = (await get(key)) ?? initial;
  const next = await fn(structuredClone(current));
  await set(key, next);
  return next;
}

export function driverName() {
  return driver;
}
