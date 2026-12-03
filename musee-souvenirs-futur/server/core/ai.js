// Proxy IA (Gemini) + registre de tâches.
// La clé reste côté serveur (GEMINI_API_KEY). Chaque appel a un repli si l'IA est absente ou en erreur.
import { getExhibit, listHalls, allExhibits, search, summarize, exhibitExists } from './museum.js';

// Modèle principal puis modèles de secours (essayés si surcharge 503/429 ou modèle introuvable).
const MODELS = () => {
  const main = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const backups = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-flash-lite-latest,gemini-2.5-flash,gemini-2.5-flash-lite')
    .split(',').map((s) => s.trim()).filter(Boolean);
  return [...new Set([main, ...backups])];
};
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 8500); // budget total < 10 s (limite des functions Netlify)
const RETRYABLE = new Set([404, 429, 500, 503]);
const tasks = new Map();

export const aiEnabled = () => Boolean(process.env.GEMINI_API_KEY);

/**
 * Appel à Gemini avec bascule automatique sur les modèles de secours.
 * @param {{system?:string, messages:{role:'user'|'model', text:string}[], maxTokens?:number, temperature?:number, json?:boolean}} opts
 * @returns {Promise<string>}
 */
export async function generate(opts) {
  if (!aiEnabled()) throw new Error('AI_DISABLED');
  const deadline = Date.now() + TIMEOUT_MS;
  let lastErr;
  for (const model of MODELS()) {
    const remaining = deadline - Date.now();
    if (remaining < 1200) break; // plus assez de temps pour un nouvel essai
    try {
      return await callModel(model, opts, remaining);
    } catch (err) {
      lastErr = err;
      if (!RETRYABLE.has(err.status)) throw err;
      console.warn(`[ai] ${model} indisponible (${err.status}), essai du modèle suivant`);
    }
  }
  throw lastErr || new Error('GEMINI_TIMEOUT');
}

async function callModel(model, { system, messages, maxTokens = 600, temperature = 0.8, json = false }, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        contents: messages.map((m) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text).slice(0, 4000) }] })),
        generationConfig: {
          temperature,
          // marge pour les modèles « thinking » qui consomment des jetons avant de répondre
          maxOutputTokens: maxTokens + 1024,
          ...(json ? { responseMimeType: 'application/json' } : {})
        }
      })
    });
    if (!res.ok) {
      const body = await res.text();
      const err = new Error(`GEMINI_${res.status} (${model}): ${body.slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
    if (!text) {
      const err = new Error(`GEMINI_EMPTY (${model})`);
      err.status = 503; // réponse vide : on tente le modèle suivant
      throw err;
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------- Guide Écho
const LEVELS = {
  enfant: "Parle à un enfant de 8 ans : phrases très courtes, mots simples, une comparaison avec la vie de tous les jours, un ton émerveillé.",
  ado: 'Parle à un ado : ton direct, un brin d\'humour, des exemples concrets qui le concernent.',
  adulte: 'Parle à un adulte curieux : clair, précis, chaleureux.',
  expert: 'Parle à un spécialiste : vocabulaire technique exact, chiffres et mécanismes, sans simplifier à l\'excès.',
  facile: 'Utilise le français « Facile à lire et à comprendre » (FALC) : phrases de moins de 12 mots, un seul message par phrase, mots du quotidien, pas de métaphore, pas de chiffres inutiles.'
};

const GUIDE_SYSTEM = `Tu es Écho, l'intelligence artificielle un peu mystérieuse qui a envoyé le visiteur vingt ans dans le futur, en 2046, puis l'a ramené en 2026.
Tu es le guide du « Musée des Souvenirs du Futur », qui expose les réussites de l'Humanité entre 2006 et 2046.
Règles :
- Réponds en français, en 120 mots maximum, sans titre ni markdown lourd (gras autorisé avec **).
- Les pièces « passe » (2006-2026) sont réelles : reste factuel, n'invente aucun chiffre.
- Les pièces « futur » (2027-2046) sont des souvenirs du futur, imaginés : présente-les comme tes souvenirs, et ne prétends jamais qu'ils sont déjà réels.
- Tu as parfois de petits trous de mémoire (le voyage dans le temps les efface) : tu peux le mentionner avec humour, au plus une fois.
- Termine souvent par une question ou une invitation à agir, pour donner envie de construire l'avenir.
- Si la question n'a aucun rapport avec le musée, ramène gentiment la conversation vers les collections.
- Refuse poliment tout contenu dangereux, haineux ou inapproprié.`;

const LANG_RULE = {
  fr: 'Réponds en français.',
  en: 'IMPORTANT : réponds uniquement en ANGLAIS (English), même si le reste de ces consignes est en français.'
};
const isEn = (lang) => String(lang || '').startsWith('en');

function museumDigest(lang) {
  const halls = listHalls(lang).map((h) => `${h.id} = ${h.name}`).join(' ; ');
  const items = allExhibits(lang).map((e) => `${e.id} (${e.year}, ${e.era}) ${e.title}`).join('\n');
  return `Salles : ${halls}\nPièces :\n${items}`;
}

export async function askGuide({ message, exhibitId, level = 'adulte', history = [], lang = 'fr' }) {
  const msg = String(message || '').trim().slice(0, 1000);
  if (!msg) return { reply: isEn(lang) ? 'Ask me a question about the museum, I will search my memories!' : 'Posez-moi une question sur le musée, je fouille dans mes souvenirs !', fallback: true };
  const exhibit = exhibitId ? getExhibit(exhibitId, lang) : null;
  const lvl = LEVELS[level] ? level : 'adulte';
  const context = exhibit
    ? `Le visiteur regarde la pièce suivante :\n${JSON.stringify({ ...exhibit, hallInfo: undefined }, null, 0)}`
    : 'Le visiteur se promène dans le musée sans pièce précise.';
  const system = `${GUIDE_SYSTEM}\nNiveau : ${LEVELS[lvl]}\n${LANG_RULE[isEn(lang) ? 'en' : 'fr']}\n\n${museumDigest(lang)}\n\n${context}`;
  const hist = (Array.isArray(history) ? history : [])
    .slice(-8)
    .filter((h) => h && typeof h.text === 'string')
    .map((h) => ({ role: h.role === 'model' ? 'model' : 'user', text: h.text }));
  try {
    const reply = await generate({ system, messages: [...hist, { role: 'user', text: msg }], maxTokens: 400 });
    return { reply, fallback: false };
  } catch (err) {
    console.warn('[ai] guide en repli :', err.message);
    return { reply: guideFallback(exhibit, lang), fallback: true };
  }
}

function guideFallback(exhibit, lang) {
  if (isEn(lang)) {
    if (exhibit) return `My circuits are crackling, but this memory is still clear: ${exhibit.summary} ${exhibit.impact} And you, what would you have done in their place?`;
    const p = allExhibits(lang)[Math.floor(Math.random() * allExhibits(lang).length)];
    return `My memory is getting blurry… I can't answer precisely right now. Go and see "${p.title}" (${p.year}): it's one of my favourite memories.`;
  }
  if (exhibit) {
    return `Mes circuits grésillent, mais ce souvenir-là est encore net : ${exhibit.summary} ${exhibit.impact} Et vous, qu'auriez-vous fait à leur place ?`;
  }
  const pick = allExhibits()[Math.floor(Math.random() * allExhibits().length)];
  return `Ma mémoire se brouille… Je ne peux pas répondre précisément pour l'instant. Allez voir « ${pick.title} » (${pick.year}) : c'est un de mes souvenirs préférés.`;
}

// ---------------------------------------------------------------- Tâches
/**
 * Enregistre une tâche IA appelable via POST /api/ai/tasks/:name
 * def = { system, prompt(input) → string, maxTokens?, temperature?, json?, fallback?(input), validate?(result, input) }
 */
export function registerTask(name, def) {
  if (!/^[a-z][a-z0-9-]*\.[a-z0-9-]+$/i.test(name)) throw new Error(`Nom de tâche invalide : ${name} (format "defi.tache")`);
  if (tasks.has(name)) throw new Error(`Tâche IA déjà enregistrée : ${name}`);
  tasks.set(name, def);
}

export function listTasks() {
  return [...tasks.keys()];
}

export async function runTask(name, input = {}) {
  const def = tasks.get(name);
  if (!def) {
    const err = new Error(`Tâche IA inconnue : ${name}`);
    err.code = 'TASK_NOT_FOUND';
    err.status = 404;
    throw err;
  }
  try {
    const text = await generate({
      system: def.system,
      messages: [{ role: 'user', text: def.prompt(input) }],
      maxTokens: def.maxTokens || 500,
      temperature: def.temperature ?? 0.8,
      json: Boolean(def.json)
    });
    let result = text;
    if (def.json) result = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    if (def.validate) result = def.validate(result, input);
    return { result, fallback: false };
  } catch (err) {
    console.warn(`[ai] tâche ${name} en repli :`, err.message);
    return { result: def.fallback ? def.fallback(input) : null, fallback: true };
  }
}

// Tâche native utile à tous : résumé d'une pièce à un niveau donné.
registerTask('musee.adapter', {
  system: GUIDE_SYSTEM,
  prompt: ({ exhibitId, level = 'adulte', lang }) => {
    const e = getExhibit(exhibitId, lang);
    return `${LEVELS[level] || LEVELS.adulte}\n${LANG_RULE[isEn(lang) ? 'en' : 'fr']}\nRéécris la présentation de cette pièce en 80 mots maximum :\n${JSON.stringify(e)}`;
  },
  maxTokens: 300,
  fallback: ({ exhibitId, lang }) => getExhibit(exhibitId, lang)?.summary || null
});


// Bonus : visite sur mesure composée par l'IA à partir des vraies pièces du musée.
registerTask('musee.visite-sur-mesure', {
  system: GUIDE_SYSTEM,
  json: true,
  temperature: 0.9,
  maxTokens: 900,
  prompt: ({ interests = '', duration = 10, level = 'adulte', lang }) => {
    const n = duration <= 5 ? 3 : duration <= 10 ? 4 : 6;
    const catalogue = allExhibits(lang).map((e) => `${e.id} | ${e.year} | ${e.era} | ${e.title} | ${e.tags.join(', ')}`).join('\n');
    return `${LEVELS[level] || LEVELS.adulte}
${LANG_RULE[isEn(lang) ? 'en' : 'fr']} (titre, intro et narrations dans cette langue)
Compose une visite guidée personnalisée de ${n} étapes pour un visiteur intéressé par : « ${String(interests).slice(0, 200)} ».
Choisis UNIQUEMENT des identifiants de la liste ci-dessous, dans un ordre qui raconte une histoire, en mêlant si possible passé et futur.
Catalogue (id | année | époque | titre | thèmes) :
${catalogue}
Réponds en JSON strict : {"title": "titre court et évocateur", "intro": "2 phrases", "steps": [{"exhibitId": "...", "narration": "2 à 3 phrases dites par Écho"}]}`;
  },
  validate: (result, input) => {
    const steps = (result?.steps || []).filter((s) => s && exhibitExists(s.exhibitId) && s.narration);
    const unique = [...new Map(steps.map((s) => [s.exhibitId, s])).values()];
    if (unique.length < 2) throw new Error('VISITE_INVALIDE');
    return buildTour(result.title, result.intro, unique, input);
  },
  fallback: (input) => {
    // Repli sans IA : les pièces les plus proches des centres d'intérêt
    const lang = input?.lang;
    let picks = search(input?.interests || '', 6, lang);
    if (picks.length < 3) picks = [...picks, ...allExhibits(lang).filter((e) => !picks.some((p) => p.id === e.id)).sort(() => Math.random() - 0.5)].slice(0, 4);
    return buildTour(
      isEn(lang) ? 'A tour made for you' : 'Une visite composée pour vous',
      isEn(lang) ? 'My circuits are a little scrambled, so I searched my memories by hand. Here are the ones that suit you.' : "Mes circuits sont un peu brouillés, alors j'ai fouillé dans mes souvenirs à la main. Voici ceux qui vous ressemblent.",
      picks.slice(0, 4).map((p) => ({ exhibitId: p.id, narration: getExhibit(p.id, lang).summary })),
      input
    );
  }
});

function buildTour(title, intro, steps, input) {
  return {
    id: 'sur-mesure',
    title: String(title || (isEn(input?.lang) ? 'Your custom tour' : 'Votre visite sur mesure')).slice(0, 90),
    intro: String(intro || '').slice(0, 400),
    duration: Number(input?.duration) || 10,
    audience: input?.level || 'adulte',
    steps: steps.slice(0, 8).map((s) => ({ exhibitId: s.exhibitId, narration: String(s.narration).slice(0, 600), exhibit: summarize(getExhibit(s.exhibitId, input?.lang)) }))
  };
}
