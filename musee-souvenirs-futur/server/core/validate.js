// Validation du contenu JSON. Lancement : npm run check:data
// Aussi appelée au démarrage du serveur (avertissements seulement).
import { halls, exhibits, tours, exhibitions, en } from '../../data/index.js';
import { ENUMS } from './museum.js';

const DETAILS = {
  invention: ['inventor', 'howItWorks', 'materials'],
  decouverte: ['field', 'method', 'before', 'after'],
  innovation: ['adoption', 'scale', 'users'],
  aventure: ['team', 'steps', 'obstacles']
};
const REQUIRED = ['id', 'title', 'year', 'era', 'type', 'hall', 'origin', 'summary', 'story', 'impact', 'people', 'place', 'tags', 'media', 'details'];

export function validateData() {
  const errors = [];
  const hallIds = new Set(halls.map((h) => h.id));
  const ids = new Set();

  for (const e of exhibits) {
    const where = `pièce "${e.id || e.title || '?'}"`;
    for (const k of REQUIRED) if (e[k] === undefined || e[k] === '') errors.push(`${where} : champ manquant "${k}"`);
    if (ids.has(e.id)) errors.push(`${where} : id en double`);
    ids.add(e.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) errors.push(`${where} : id non kebab-case`);
    if (!(e.year >= 2006 && e.year <= 2046)) errors.push(`${where} : année hors 2006-2046`);
    if (!ENUMS.eras.includes(e.era)) errors.push(`${where} : era invalide`);
    if (e.era === 'passe' && e.year > 2026) errors.push(`${where} : era "passe" mais année > 2026`);
    if (e.era === 'futur' && e.year <= 2026) errors.push(`${where} : era "futur" mais année ≤ 2026`);
    if (!ENUMS.types.includes(e.type)) errors.push(`${where} : type invalide`);
    if (!ENUMS.origins.includes(e.origin)) errors.push(`${where} : origin invalide`);
    if (!hallIds.has(e.hall)) errors.push(`${where} : salle inconnue "${e.hall}"`);
    if (e.era === 'passe' && !(e.sources && e.sources.length)) errors.push(`${where} : sources obligatoires pour une pièce réelle`);
    if (!e.media?.alt) errors.push(`${where} : media.alt manquant (accessibilité)`);
    for (const k of DETAILS[e.type] || []) if (e.details?.[k] === undefined) errors.push(`${where} : details.${k} manquant pour le type ${e.type}`);
  }
  for (const t of tours) for (const s of t.steps) if (!ids.has(s.exhibitId)) errors.push(`visite "${t.id}" : pièce inconnue "${s.exhibitId}"`);
  for (const x of exhibitions) for (const id of x.exhibitIds) if (!ids.has(id)) errors.push(`expo "${x.id}" : pièce inconnue "${id}"`);
  // Version anglaise : chaque élément doit avoir sa traduction
  for (const e of exhibits) if (!en.exhibits[e.id]) errors.push(`EN : traduction manquante pour la pièce "${e.id}" (data/en/exhibits.json)`);
  for (const h of halls) if (!en.halls[h.id]) errors.push(`EN : traduction manquante pour la salle "${h.id}"`);
  for (const t of tours) if ((en.tours[t.id]?.steps?.length || 0) !== t.steps.length) errors.push(`EN : visite "${t.id}" non traduite ou nombre d'étapes différent`);
  for (const x of exhibitions) if (!en.exhibitions[x.id]) errors.push(`EN : traduction manquante pour l'expo "${x.id}"`);
  return errors;
}

// Exécution directe : node server/core/validate.js
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('server/core/validate.js')) {
  const errors = validateData();
  if (errors.length) {
    console.error(`✗ ${errors.length} erreur(s) :\n- ` + errors.join('\n- '));
    process.exit(1);
  }
  console.log(`✓ Données valides : ${exhibits.length} pièces, ${halls.length} salles, ${tours.length} visites, ${exhibitions.length} expos.`);
}
