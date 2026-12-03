# INTEGRATION.md — Musée des Souvenirs du Futur

> Guide pour les 4 membres. **À lire avant de coder son défi.**
> Règle d'or : **chacun travaille dans SON dossier**. Les seuls fichiers partagés que vous touchez sont les deux `registry.js` (1 ligne chacun).

---

## 1. Lancer le projet

```bash
npm install
cp .env.example .env        # puis mettre GEMINI_API_KEY=...
npm run dev                 # → http://localhost:3000  (front + API, un seul process)
```

| Commande | Effet |
|---|---|
| `npm run dev` | Express + Vite en mode middleware (rechargement à chaud) sur `:3000` |
| `npm run build` | Build du front dans `dist/` |
| `npm start` | Prod locale : Express sert `dist/` + l'API |
| `npm run check:data` | Valide tous les JSON de `data/` |

Prérequis : **Node 20.10+** (Node 22 conseillé). Fonctionne sous Windows, Linux et macOS.

Sans `GEMINI_API_KEY`, le site tourne quand même : l'IA répond avec des textes de repli.

**Déploiement Netlify** : relier le dépôt → Netlify lit `netlify.toml` tout seul. Dans *Site settings → Environment variables* : `GEMINI_API_KEY` (+ `GEMINI_MODEL` en option). Le front est statique, toute l'API (`/api/*` et `/mcp`) passe par **une seule function** `netlify/functions/api.js`.

---

## 2. Arborescence et propriété des dossiers

```
data/                       CONTENU (JSON)                      → national
  halls.json tours.json exhibitions.json
  exhibits/<salle>.json     1 fichier par salle
  index.js                  liste des fichiers (ajouter une salle = 1 import)
server/
  app.js                    app Express                         → national (gelé)
  index.js                  serveur local
  core/                     LOGIQUE MÉTIER sans HTTP            → national (gelé)
    museum.js visitors.js store.js ai.js validate.js
  routes/                   routes HTTP du musée                → national
  challenges/
    registry.js             ⚠ partagé : 1 ligne par défi
    mcp/                    → Kevin
    casino/                 → Gabriel
    decathlon/              → Gabin
netlify/functions/api.js    adaptateur serverless               → national (gelé)
src/
  styles/tokens.css         DESIGN TOKENS                       → national (gelé)
  api/client.js             client fetch (déclenche le loader)  → national (gelé)
  loader/bridge.js          point d'accroche du loader          → national (gelé)
  components/ pages/ hooks/ lib/                                → national
  challenges/
    registry.js             ⚠ partagé : 1 ligne par défi
    decathlon/              → Gabin
    casino/                 → Gabriel
    loader/                 → Nolan
```

**Gelé** = on ne le modifie pas sans prévenir toute l'équipe. Besoin d'un changement dans `core/` ? Demandez-le au lead, ne le patchez pas dans votre branche.

---

## 3. Modèle de données

### Pièce (`data/exhibits/<salle>.json` = tableau de pièces)

```jsonc
{
  "id": "crispr-cas9",               // unique, kebab-case, = slug d'URL
  "title": "Les ciseaux génétiques CRISPR",
  "year": 2012,                      // 2006 → 2046
  "era": "passe",                    // "passe" (réel, sourcé) | "futur" (souvenir du futur, fiction)
  "type": "decouverte",              // "invention" | "decouverte" | "innovation" | "aventure"
  "hall": "sante",                   // id d'une salle de halls.json
  "origin": "equipe",                // "savant" | "inventeur" | "collectif" | "equipe" | "hasard"
  "summary": "1 phrase d'accroche.",
  "story": "L'aventure humaine, 3 à 6 phrases.",
  "impact": "Ce que ça a changé.",
  "people": ["Emmanuelle Charpentier", "Jennifer Doudna"],
  "place": "Umeå, Suède / Berkeley, États-Unis",
  "tags": ["génétique", "médecine"],
  "media": { "icon": "dna", "alt": "Double hélice d'ADN coupée par des ciseaux" },
  "sources": [{ "label": "Nobel Prize 2020", "url": "https://..." }],   // OBLIGATOIRE si era = "passe"
  "details": { ... }                 // VARIE SELON LE TYPE (voir ci-dessous)
}
```

### `details` selon `type` (utile pour la fiche intelligente)

| type | champs de `details` |
|---|---|
| `invention` | `inventor` (string), `howItWorks` (string), `materials` (string[]) |
| `decouverte` | `field` (string), `method` (string), `before` (string), `after` (string) |
| `innovation` | `adoption` (string), `scale` (string), `users` (string) |
| `aventure` | `team` (string), `steps` (string[]), `obstacles` (string[]) |

### Salle (`data/halls.json`)

```jsonc
{ "id": "sante", "name": "Santé & Vivant", "tagline": "...", "description": "...",
  "accent": "--hall-sante", "icon": "heart", "order": 1 }
```
Salles : `sante`, `energie`, `numerique`, `espace`, `collectifs`, `insolite`.

### Visite (`data/tours.json`)

```jsonc
{ "id": "express", "title": "...", "duration": 5, "audience": "tous", "intro": "...",
  "steps": [{ "exhibitId": "crispr-cas9", "narration": "Texte lu par le guide." }] }
```

### Exposition éphémère (`data/exhibitions.json`)

```jsonc
{ "id": "hasards", "title": "...", "intro": "...", "exhibitIds": ["..."] }
```
L'expo « du moment » change chaque jour (rotation sur la date).

### Visiteur (stocké côté serveur, anonyme)

```jsonc
{ "id": "v_k3j2…", "createdAt": "ISO", "restored": ["crispr-cas9"],
  "ns": { "casino": { "tokens": 12 }, "decathlon": { ... } } }   // 1 espace par défi
```
Stockage : **Netlify Blobs** en prod, fichier `.data/store.json` en local. L'id est gardé dans `localStorage["msf.visitorId"]`.

---

## 4. API REST

Base : `/api`. JSON partout.
Erreur → `{ "error": { "code": "NOT_FOUND", "message": "..." } }` avec le bon statut HTTP.
Liste → `{ "items": [...], "total": 24, "limit": 50, "offset": 0 }`.

| Méthode | Route | Paramètres / corps | Réponse |
|---|---|---|---|
| GET | `/api/health` | — | `{ ok, ai: bool, exhibits: n, version }` |
| GET | `/api/halls` | — | `[Salle + count]` |
| GET | `/api/halls/:id` | — | `Salle + exhibits: [Pièce résumée]` |
| GET | `/api/exhibits` | `hall type origin era from to q limit offset` | Liste de pièces résumées |
| GET | `/api/exhibits/:id` | — | `Pièce complète + hallInfo` |
| GET | `/api/exhibits/:id/related` | `limit` (4) | `[Pièce résumée]` |
| GET | `/api/search` | `q` (2 car. min), `limit` | `{ query, items: [Pièce résumée + score] }` |
| GET | `/api/timeline` | — | `[{ year, era, items: [Pièce résumée] }]` |
| GET | `/api/tours` | — | `[Visite sans steps + stepCount]` |
| GET | `/api/tours/:id` | — | `Visite + steps[].exhibit (résumée)` |
| GET | `/api/exhibitions/current` | — | `Expo + exhibits: [Pièce résumée]` |
| GET | `/api/stats` | — | `{ restorations, visitors, memory: 0-100, perExhibit: {id: n} }` |
| POST | `/api/visitors` | — | `Visiteur` (nouveau) |
| GET | `/api/visitors/:id` | — | `Visiteur` |
| POST | `/api/visitors/:id/restore` | `{ exhibitId }` | `{ visitor, firstTime: bool, stats }` |
| GET | `/api/visitors/:id/state/:ns` | — | objet de l'espace `ns` (`{}` par défaut) |
| PATCH | `/api/visitors/:id/state/:ns` | objet JSON (fusion superficielle, 8 Ko max) | objet de l'espace mis à jour |
| POST | `/api/ai/guide` | `{ message, exhibitId?, level?, history? }` | `{ reply, fallback: bool }` |
| POST | `/api/ai/tasks/:task` | `{ input }` | `{ result, fallback: bool }` |
| ALL | `/api/challenges/<nom>/*` | routes propres à chaque défi | — |
| ALL | `/mcp` | serveur MCP (Kevin) | — |

« Pièce résumée » = `id title year era type hall origin summary media tags`.
`level` ∈ `enfant | ado | adulte | expert | facile` (par défaut `adulte`).
`history` = `[{ role: "user" | "model", text }]` (les 8 derniers messages au maximum sont gardés).

---

## 5. Points d'extension par défi

### 5.1 Côté serveur — `server/challenges/registry.js`

```js
// 1 ligne par défi. Décommentez la vôtre quand votre dossier est prêt.
import mcp from './mcp/index.js';
export default [ mcp /*, casino, decathlon */ ];
```

Chaque défi exporte un objet :

```js
// server/challenges/<nom>/index.js
import { Router } from 'express';
import * as museum from '../../core/museum.js';      // lecture du musée
import * as visitors from '../../core/visitors.js';  // état visiteur
import { runTask } from '../../core/ai.js';           // IA via le proxy

const router = Router();
router.get('/ping', (req, res) => res.json({ ok: true }));

export default {
  name: 'casino',          // → monté sur /api/challenges/casino
  router,                  // optionnel
  mount: undefined,        // optionnel : chemin absolu ('/mcp' pour Kevin)
  aiTasks: {               // optionnel : tâches IA appelables via POST /api/ai/tasks/casino.conseil
    'casino.conseil': {
      system: 'Tu es un croupier bienveillant du musée…',
      prompt: (input) => `Le visiteur a ${input.tokens} jetons…`,
      maxTokens: 300,
      json: false,          // true → la réponse est parsée en JSON
      fallback: () => 'Misez sur la curiosité !'
    }
  }
};
```

**Le préfixe d'une tâche IA = le nom du défi** (`casino.*`, `decathlon.*`) pour éviter les collisions.

### 5.2 Fonctions de `server/core` (pour MCP et les routes des défis)

```js
// museum.js — synchrone, données en mémoire
listHalls()                         → Salle[] (+count)
getHall(id)                         → Salle + exhibits | null
listExhibits({hall,type,origin,era,from,to,q,limit,offset}) → { items,total,limit,offset }
getExhibit(id)                      → Pièce complète | null
getRelated(id, limit=4)             → Pièce résumée[]
search(q, limit=10)                 → Pièce résumée[] (+score)
getTimeline()                       → [{ year, era, items }]
listTours() / getTour(id)
getCurrentExhibition(date=new Date())
summarize(exhibit)                  → Pièce résumée
ENUMS                               → { types, origins, eras, levels }

// visitors.js — async (store)
createVisitor()                     → Visiteur
getVisitor(id)                      → Visiteur | null
restoreExhibit(id, exhibitId)       → { visitor, firstTime, stats }
getNamespace(id, ns)                → objet
setNamespace(id, ns, patch)         → objet (fusion superficielle)
getStats()                          → { restorations, visitors, memory, perExhibit }

// ai.js — async
askGuide({ message, exhibitId, level, history }) → { reply, fallback }
runTask(name, input)                → { result, fallback }
registerTask(name, def)             // fait automatiquement depuis aiTasks
aiEnabled()                         → bool
```

### 5.3 MCP (Kevin)

- Dossier `server/challenges/mcp/`, export `{ name: 'mcp', mount: '/mcp', router }`.
- Ajouter `@modelcontextprotocol/sdk` : `npm i @modelcontextprotocol/sdk zod`.
- **Mode Streamable HTTP SANS état** (`sessionIdGenerator: undefined`, `enableJsonResponse: true`) : c'est obligatoire sur Netlify (function serverless, pas de connexion longue).
- Outils suggérés : `lister_salles`, `rechercher_pieces`, `consulter_piece`, `frise`, `lister_visites`, `consulter_visite`, `expo_du_moment`, `restaurer_souvenir`, `demander_au_guide`. Ils appellent directement `core/*`.
- Test : `npx @modelcontextprotocol/inspector` → URL `http://localhost:3000/mcp`.

### 5.4 Côté front — `src/challenges/registry.js`

```js
import decathlon from './decathlon/index.jsx';
export default [ decathlon /*, casino, loader */ ];
```

Chaque défi exporte :

```jsx
// src/challenges/<nom>/index.jsx
export default {
  name: 'casino',
  routes: [{ path: '/casino', element: <CasinoPage /> }],   // ajoutées au routeur
  nav: [{ to: '/casino', label: 'Le Casino du Temps' }],    // ajoutées au menu
  detailViews: {},          // { [type]: Composant } ou { '*': Composant } — fiche détail
  slots: {},                // { 'exhibit.after': Composant, 'home.after': Composant }
  init: () => {}            // appelé une fois au démarrage (ex : brancher le loader)
};
```

### 5.5 Smart description (Gabin)

- `detailViews: { decouverte: Vue, invention: Vue, ... }` ou `{ '*': Vue }` pour tous les types.
- La page `/pieces/:id` utilise votre vue si elle est enregistrée pour le `type` de la pièce, sinon la vue générique.
- Props reçues : `{ exhibit, related, level, setLevel, visitor, restore }`.
- `exhibit.details` contient les champs propres au type (§3).
- Personnalisation IA : déclarez une tâche `decathlon.adapter` côté serveur, puis appelez `api.task('decathlon.adapter', {...})`.

### 5.6 Casino (Gabriel)

- État persistant : `api.state.get('casino')` / `api.state.patch('casino', { tokens: 10 })`.
- Gagner des jetons sans toucher au code du musée → écoutez les événements globaux :

| Événement `window` | `detail` | Quand |
|---|---|---|
| `msf:restored` | `{ exhibitId, firstTime, total }` | une pièce est restaurée |
| `msf:visit` | `{ exhibitId }` | une fiche est ouverte |
| `msf:tour-complete` | `{ tourId }` | une visite guidée est terminée |
| `msf:guide-asked` | `{ exhibitId }` | une question est posée à Écho |

```js
window.addEventListener('msf:restored', (e) => { if (e.detail.firstTime) addTokens(3); });
```

- Afficher un badge ailleurs : `slots: { 'header.after': JetonsBadge }`.

### 5.7 Loader Litha Espresso (Nolan)

- Le composant vit dans son propre dépôt npm. Ici, uniquement `src/challenges/loader/index.jsx` :

```js
import { registerLoader } from '../../loader/bridge.js';
import LithaEspresso from 'litha-espresso';   // votre package npm
export default {
  name: 'loader',
  init: () => {
    const l = LithaEspresso.create({ /* options */ });
    registerLoader({ show: () => l.show(), hide: () => l.hide() });
  }
};
```

- `bridge.js` appelle `show()` / `hide()` automatiquement :
  - au premier chargement de l'application ;
  - pendant chaque appel API (délai anti-clignotement de 200 ms, compteur pour les appels simultanés) ;
  - pendant les changements de page.
- Déclenchement manuel : `import { withLoader } from '../../loader/bridge.js'; await withLoader(promise);`.
- Sans loader enregistré, un loader minimal par défaut s'affiche.

### 5.8 Client API côté front (`src/api/client.js`)

```js
import { api } from '../../api/client.js';
await api.get('/exhibits', { hall: 'sante' });
await api.post('/ai/guide', { message: '...' });
await api.task('casino.conseil', { tokens: 12 });     // → { result, fallback }
await api.state.get('casino');  await api.state.patch('casino', {...});
api.visitorId()                                        // id du visiteur courant
```
Toutes les erreurs lèvent une `ApiError` `{ status, code, message }`.

---

## 5.9 Version anglaise (FR / EN)

- **API** : la langue est lue dans l'en-tête `X-Lang: en` (ou `?lang=en`). Le client `api` l'envoie automatiquement. Les textes du musée reviennent traduits ; les identifiants et les champs `type`, `origin`, `era`, `hall` ne changent jamais.
- **core** : les fonctions de `museum.js` acceptent un dernier paramètre `lang` (`'fr'` par défaut) : `getExhibit(id, 'en')`, `listHalls('en')`, `search(q, 10, 'en')`, `listExhibits({ ..., lang: 'en' })`. `askGuide({ ..., lang })` et `runTask(name, { lang, ... })` répondent dans la langue demandée.
- **Contenu** : le français est la source (`data/`), l'anglais est une surcouche dans `data/en/*.json` (mêmes ids, champs traduits). `npm run check:data` signale les traductions manquantes.
- **Front** : `import { useI18n } from '../../i18n/index.jsx'; const { t, lang, setLang } = useI18n();`. Ajoutez vos propres textes dans **votre dossier** (ex. un petit objet `{ fr: {...}, en: {...} }` lu avec `lang`) plutôt que dans `src/i18n/fr.js` / `en.js`, pour éviter les conflits.

## 6. Design tokens (`src/styles/tokens.css`)

Utilisez **uniquement** les variables, jamais de couleur en dur.

```css
--c-ink --c-ink-2 --c-paper --c-paper-2 --c-surface --c-line   /* textes / fonds (lin, brun anthracite) */
--c-night                                                /* vert forêt : fonds sombres (texte clair dessus) */
--c-memory  --c-memory-ink  --c-gold-light               /* doré sourd (accent) ; doré clair sur fond sombre */
--c-future  --c-future-ink                               /* vert-de-gris « futur » */
--c-past  --c-past-bg  --c-wine                          /* bordeaux « passé réel » */
--c-ok --c-warn --c-danger
--hall-sante --hall-energie --hall-numerique --hall-espace --hall-collectifs --hall-insolite
--f-display --f-body --f-mono                            /* Libre Caslon Display / Atkinson Hyperlegible / Libre Caslon Text */
--fs-xs … --fs-3xl                                       /* échelle typo fluide */
--sp-1 … --sp-8                                          /* espacements (4 → 96 px) */
--r-s --r-m --r-l   --shadow-1 --shadow-2
--dur-fast --dur-med --dur-slow  --ease                  /* passent à 0 si prefers-reduced-motion */
```

Classes utilitaires dispo : `.container .stack .cluster .card .btn .btn--ghost .badge .badge--futur .badge--passe .sr-only .visually-hidden-focusable`.

Préférences d'accessibilité : appliquées comme attributs sur `<html>` → `data-contrast="high"`, `data-motion="reduce"`, `data-fade="off"`, `data-text="lg|xl"`. Votre CSS doit rester lisible dans chacun de ces modes.

---

## 7. Conventions

- **Git** : `main` est protégée et seul Nolan fusionne. Branches : `kevin`, `gabin`, `gabriel`, `nolan`. Commits : `feat(casino): roue des jetons`, `fix(mcp): …`.
- **Nommage** : fichiers en kebab-case, composants React en PascalCase, JS en camelCase, ids de données en kebab-case.
- **ESM partout** (`import`/`export`), `"type": "module"`.
- **Accessibilité obligatoire** dans vos pages : tout est utilisable au clavier, `alt` sur les images, contraste AA, un `aria-label` sur chaque bouton-icône, et vos animations respectent `prefers-reduced-motion`.
- **Aucune clé côté client.** Tout appel IA passe par `/api/ai/*`.
- **Pas de nouvelle dépendance globale** sans prévenir. Une dépendance propre à votre défi se signale dans le README.
- Avant chaque PR : `npm run build` doit passer.
