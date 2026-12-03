// Logique métier du musée : lecture, filtres, recherche, frise, visites.
// AUCUNE dépendance HTTP → réutilisable par l'API REST, le serveur MCP et les défis.
// Multilingue : chaque fonction accepte un paramètre `lang` ('fr' par défaut, ou 'en').
// Le français est la source ; l'anglais est une surcouche (data/en/*.json) fusionnée à la lecture.
import { halls as rawHalls, exhibits as rawExhibits, tours as rawTours, exhibitions as rawExhibitions, secret as rawSecret, en } from '../../data/index.js';

export const LANGS = ['fr', 'en'];
export const normLang = (l) => (String(l || '').toLowerCase().startsWith('en') ? 'en' : 'fr');

export const ENUMS = {
  types: ['invention', 'decouverte', 'innovation', 'aventure'],
  origins: ['savant', 'inventeur', 'collectif', 'equipe', 'hasard'],
  eras: ['passe', 'futur'],
  levels: ['enfant', 'ado', 'adulte', 'expert', 'facile'],
  langs: LANGS
};

export const LABELS = {
  types: { invention: 'Invention', decouverte: 'Découverte', innovation: 'Innovation', aventure: 'Aventure humaine' },
  origins: { savant: 'Savant un peu fou', inventeur: 'Inventeur', collectif: 'Collectif passionné', equipe: 'Équipe engagée', hasard: 'Hasard heureux' },
  eras: { passe: 'Réel (2006-2026)', futur: 'Souvenir du futur (2026-2046)' }
};

/** Fusion profonde simple : les objets sont fusionnés, le reste (texte, tableaux) est remplacé. */
function merge(base, over) {
  if (!over) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? merge(base[k], v) : v;
  }
  return out;
}

const sortedHalls = [...rawHalls].sort((a, b) => a.order - b.order);
const sortedExhibits = [...rawExhibits].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));

// Données précalculées par langue
const DB = {};
for (const lang of LANGS) {
  const ov = lang === 'en' ? en : {};
  const halls = sortedHalls.map((h) => merge(h, ov.halls?.[h.id]));
  const exhibits = sortedExhibits.map((e) => merge(e, ov.exhibits?.[e.id]));
  const tours = rawTours.map((t) => {
    const o = ov.tours?.[t.id];
    if (!o) return t;
    return { ...t, ...(o.title ? { title: o.title } : {}), ...(o.intro ? { intro: o.intro } : {}), steps: t.steps.map((s, i) => ({ ...s, narration: o.steps?.[i] || s.narration })) };
  });
  const exhibitions = rawExhibitions.map((x) => merge(x, ov.exhibitions?.[x.id]));
  const secret = ov.secret
    ? { ...rawSecret, title: ov.secret.title || rawSecret.title, intro: ov.secret.intro || rawSecret.intro, items: rawSecret.items.map((it) => merge(it, ov.secret.items?.[it.id])) }
    : rawSecret;
  DB[lang] = {
    halls,
    exhibits,
    tours,
    exhibitions,
    secret,
    byId: new Map(exhibits.map((e) => [e.id, e])),
    hallById: new Map(halls.map((h) => [h.id, h])),
    searchIndex: exhibits.map((e) => ({
      id: e.id,
      title: norm(e.title),
      tags: norm(e.tags.join(' ')),
      summary: norm(`${e.summary} ${e.impact}`),
      body: norm(`${e.story} ${e.people.join(' ')} ${e.place} ${e.year}`)
    }))
  };
}
const db = (lang) => DB[normLang(lang)];

/** Normalise un texte pour la recherche (minuscules, sans accents). */
export function norm(s = '') {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Version courte d'une pièce (listes, cartes, MCP). */
export function summarize(e) {
  if (!e) return null;
  const { id, title, year, era, type, hall, origin, summary, media, tags } = e;
  return { id, title, year, era, type, hall, origin, summary, media, tags };
}

export function listHalls(lang) {
  const d = db(lang);
  return d.halls.map((h) => ({ ...h, count: d.exhibits.filter((e) => e.hall === h.id).length }));
}

export function getHall(id, lang) {
  const d = db(lang);
  const h = d.hallById.get(id);
  if (!h) return null;
  return { ...h, exhibits: d.exhibits.filter((e) => e.hall === id).map(summarize) };
}

export function listExhibits({ hall, type, origin, era, from, to, q, limit = 50, offset = 0, lang } = {}) {
  let items = db(lang).exhibits;
  if (hall) items = items.filter((e) => e.hall === hall);
  if (type) items = items.filter((e) => e.type === type);
  if (origin) items = items.filter((e) => e.origin === origin);
  if (era) items = items.filter((e) => e.era === era);
  if (from) items = items.filter((e) => e.year >= Number(from));
  if (to) items = items.filter((e) => e.year <= Number(to));
  if (q && String(q).trim().length >= 2) {
    const ids = new Set(search(q, 1000, lang).map((r) => r.id));
    items = items.filter((e) => ids.has(e.id));
  }
  const lim = clamp(Number(limit) || 50, 1, 200);
  const off = Math.max(0, Number(offset) || 0);
  return { items: items.slice(off, off + lim).map(summarize), total: items.length, limit: lim, offset: off };
}

export function getExhibit(id, lang) {
  const d = db(lang);
  const e = d.byId.get(id);
  if (!e) return null;
  return { ...e, hallInfo: d.hallById.get(e.hall) || null };
}

/** Pièces liées : même salle, tags communs, origine commune, années proches. */
export function getRelated(id, limit = 4, lang) {
  const d = db(lang);
  const e = d.byId.get(id);
  if (!e) return [];
  const base = DB.fr.byId.get(id); // tags français comme référence commune
  const tags = new Set(base.tags.map(norm));
  return d.exhibits
    .filter((o) => o.id !== id)
    .map((o) => {
      const ob = DB.fr.byId.get(o.id);
      let s = 0;
      if (o.hall === e.hall) s += 3;
      if (o.origin === e.origin) s += 2;
      if (o.type === e.type) s += 1;
      s += ob.tags.filter((t) => tags.has(norm(t))).length * 2;
      s += Math.max(0, 2 - Math.abs(o.year - e.year) / 5);
      return { o, s };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, clamp(Number(limit) || 4, 1, 12))
    .map(({ o }) => summarize(o));
}

export function search(q, limit = 10, lang) {
  const d = db(lang);
  const terms = norm(q).split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  if (!terms.length) return [];
  const results = [];
  for (const idx of d.searchIndex) {
    let score = 0;
    let matched = 0;
    for (const t of terms) {
      let s = 0;
      if (idx.title.includes(t)) s += 5;
      if (idx.tags.includes(t)) s += 3;
      if (idx.summary.includes(t)) s += 2;
      if (idx.body.includes(t)) s += 1;
      if (s) matched++;
      score += s;
    }
    if (score > 0) results.push({ id: idx.id, score: score * (matched / terms.length) });
  }
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, clamp(Number(limit) || 10, 1, 1000))
    .map((r) => ({ ...summarize(d.byId.get(r.id)), score: Math.round(r.score * 10) / 10 }));
}

export function getTimeline(lang) {
  const map = new Map();
  for (const e of db(lang).exhibits) {
    if (!map.has(e.year)) map.set(e.year, []);
    map.get(e.year).push(summarize(e));
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, items]) => ({ year, era: year <= 2026 ? 'passe' : 'futur', items }));
}

export function listTours(lang) {
  return db(lang).tours.map(({ steps, ...t }) => ({ ...t, stepCount: steps.length }));
}

export function getTour(id, lang) {
  const d = db(lang);
  const t = d.tours.find((x) => x.id === id);
  if (!t) return null;
  return { ...t, steps: t.steps.map((s) => ({ ...s, exhibit: summarize(d.byId.get(s.exhibitId)) })).filter((s) => s.exhibit) };
}

/** Expo éphémère : change chaque jour (rotation déterministe sur la date). */
export function getCurrentExhibition(date = new Date(), lang) {
  const d = db(lang);
  if (!d.exhibitions.length) return null;
  const day = Math.floor(date.getTime() / 86400000);
  const x = d.exhibitions[day % d.exhibitions.length];
  const tomorrow = new Date((day + 1) * 86400000);
  return { ...x, endsAt: tomorrow.toISOString(), exhibits: x.exhibitIds.map((id) => summarize(d.byId.get(id))).filter(Boolean) };
}

/** Salle secrète « 20 ans de Nuit de l'Info » (débloquée côté front, en jouant). */
export function getSecretRoom(lang) {
  return db(lang).secret;
}

export function exhibitExists(id) {
  return DB.fr.byId.has(id);
}

export function countExhibits() {
  return DB.fr.exhibits.length;
}

/** Données (lecture seule) pour les défis qui en ont besoin. */
export function allExhibits(lang) {
  return db(lang).exhibits;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
