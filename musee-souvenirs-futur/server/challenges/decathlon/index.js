// Défi Decathlon Digital — « La Description Produit Caméléon ».
// Monté sur /api/challenges/decathlon (voir INTEGRATION.md §5.1).
import { Router } from 'express';
import products from './products.json' with { type: 'json' };

const byId = new Map(products.map((p) => [p.id, p]));
const isEn = (lang) => String(lang || '').startsWith('en');
const PROFILES = ['debutant', 'expert'];

/** Version courte pour la liste du Vestiaire. */
function summary(p) {
  const { id, name, displayName, brand, sport, category, era, year, kind, theme, tagline, price, currency, rating, media } = p;
  return { id, name, displayName, brand, sport, category, era, year, kind, theme, tagline, price, currency, rating, media };
}

/** Moteur côté serveur : ne garde que ce qu'un profil doit voir (utile pour MCP ou un client léger). */
export function forProfile(p, profile = 'debutant') {
  const expert = profile === 'expert';
  return {
    ...p,
    specs: p.specs.filter((s) => expert || s.level === 'debutant'),
    geometry: p.geometry && { ...p.geometry, rows: p.geometry.rows.filter((r) => expert || r.level === 'debutant') },
    pitch: p.pitch[expert ? 'expert' : 'debutant'],
    sections: p.sections[expert ? 'expert' : 'debutant']
  };
}

const router = Router();

router.get('/products', (req, res) => res.json(products.map(summary)));

router.get('/products/:id', (req, res) => {
  const p = byId.get(req.params.id);
  if (!p) return res.status(404).json({ error: { code: 'NOT_FOUND', message: `Produit inconnu : ${req.params.id}` } });
  const profile = PROFILES.includes(req.query.profile) ? req.query.profile : null;
  res.json(profile ? forProfile(p, profile) : p);
});

// ------------------------------------------------------------------ IA
const SYSTEM = `Tu es le conseiller sportif du « Vestiaire du futur », une salle du Musée des Souvenirs du Futur réalisée avec Decathlon.
Tu adaptes une fiche produit au profil d'un sportif. Règles :
- N'invente aucune caractéristique : utilise seulement les données fournies.
- Débutant : bénéfices concrets, mots simples, zéro jargon, phrases courtes.
- Expert : chiffres exacts, composants, arguments techniques pointus.
- Si le produit est de 2046 (era "futur"), c'est un souvenir du futur imaginé : ne prétends jamais qu'il existe déjà.
- Aucun markdown.`;

function compact(p) {
  const { reviews, accessories, sections, ...rest } = p;
  return rest;
}

function pitchFallback({ productId, profile = 'debutant', practice = '' }) {
  const p = byId.get(productId);
  if (!p) return null;
  const expert = profile === 'expert';
  const specs = p.specs.filter((s) => expert || s.level === 'debutant').slice(0, 3);
  const scenario = practice
    ? p.scenarios.find((s) => practice.toLowerCase().split(/\W+/).some((w) => w.length > 3 && s.label.toLowerCase().includes(w)))
    : null;
  return {
    headline: expert ? `${p.name} : ${p.specs[0].value}` : p.tagline,
    pitch: p.pitch[expert ? 'expert' : 'debutant'],
    keyPoints: specs.map((s) => (expert ? `${s.label} : ${s.value}` : s.plain || `${s.label} : ${s.value}`)),
    watchOut: scenario ? scenario.note[expert ? 'expert' : 'debutant'] : (p.scenarios[0]?.note[expert ? 'expert' : 'debutant'] || '')
  };
}

export function reviewsDigest(p) {
  const pros = {};
  const cons = {};
  for (const r of p.reviews) for (const t of r.tags) {
    const bucket = t.startsWith('-') ? cons : pros;
    const k = t.replace(/^[+-]/, '');
    bucket[k] = (bucket[k] || 0) + 1;
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  return { pros: top(pros), cons: top(cons) };
}

function reviewsFallback({ productId }) {
  const p = byId.get(productId);
  if (!p) return null;
  const { pros, cons } = reviewsDigest(p);
  return {
    verdict: `${p.rating.avg}/5 sur ${p.rating.count} avis : les clients sont globalement très satisfaits.`,
    pros: pros.map((k) => `Souvent cité : ${k}`),
    cons: cons.map((k) => `À surveiller : ${k}`),
    forWho: 'Résumé calculé localement à partir des mots-clés des avis.'
  };
}

export default {
  name: 'decathlon',
  router,
  aiTasks: {
    // POST /api/ai/tasks/decathlon.adapter  { input: { productId, profile, practice } }
    'decathlon.adapter': {
      system: SYSTEM,
      json: true,
      temperature: 0.6,
      maxTokens: 450,
      prompt: ({ productId, profile = 'debutant', practice = '', lang }) => {
        const p = byId.get(productId);
        if (!p) throw new Error('PRODUIT_INCONNU');
        return `${isEn(lang) ? 'Answer in ENGLISH.' : 'Réponds en français.'}
Profil : ${profile === 'expert' ? 'EXPERT' : 'DÉBUTANT'}.
Pratique décrite par le client : « ${String(practice).slice(0, 200) || 'non précisée'} ».
Fiche produit (JSON) : ${JSON.stringify(compact(p))}
Réponds en JSON strict : {"headline": "accroche de 10 mots max", "pitch": "2 à 3 phrases adaptées au profil ET à la pratique", "keyPoints": ["3 points clés"], "watchOut": "1 point de vigilance honnête pour cette pratique"}`;
      },
      validate: (r) => {
        if (!r?.pitch || !Array.isArray(r.keyPoints)) throw new Error('REPONSE_INVALIDE');
        return { headline: String(r.headline || ''), pitch: String(r.pitch), keyPoints: r.keyPoints.slice(0, 4).map(String), watchOut: String(r.watchOut || '') };
      },
      fallback: pitchFallback
    },

    // POST /api/ai/tasks/decathlon.avis  { input: { productId, profile } }
    'decathlon.avis': {
      system: SYSTEM,
      json: true,
      temperature: 0.4,
      maxTokens: 400,
      prompt: ({ productId, profile = 'debutant', lang }) => {
        const p = byId.get(productId);
        if (!p) throw new Error('PRODUIT_INCONNU');
        return `${isEn(lang) ? 'Answer in ENGLISH.' : 'Réponds en français.'}
Résume ces avis clients pour un lecteur ${profile === 'expert' ? 'expert' : 'débutant'}. Note moyenne ${p.rating.avg}/5 (${p.rating.count} avis).
Avis : ${JSON.stringify(p.reviews.map(({ profile: pr, rating, title, text }) => ({ pr, rating, title, text })))}
Réponds en JSON strict : {"verdict": "1 phrase", "pros": ["3 max"], "cons": ["3 max"], "forWho": "1 phrase : pour qui ce produit est fait"}`;
      },
      validate: (r) => {
        if (!r?.verdict) throw new Error('REPONSE_INVALIDE');
        return { verdict: String(r.verdict), pros: (r.pros || []).slice(0, 3).map(String), cons: (r.cons || []).slice(0, 3).map(String), forWho: String(r.forWho || '') };
      },
      fallback: reviewsFallback
    }
  }
};
