# Musée des Souvenirs du Futur

> Nuit de l'Info 2026, 20e édition. Défi national : *le musée des réussites de l'Humanité, de 2006 à 2046.*
> Équipe **ROVOXO**, BUT2 Informatique, IUT de Calais.

| | |
|---|---|
| 🌐 Site en ligne | **https://rovoxo-musee-souvenirs.netlify.app/** |
| 💻 Code source | **https://github.com/SixKevin/ROVOXO-Nuit-de-l-Info-** |
| 📦 Paquet du loader Litha | **https://github.com/SixKevin/ROVOXO-Nuit-de-l-Info-/releases/tag/litha-v1.0.0** |
| 🔌 Serveur MCP | **https://rovoxo-musee-souvenirs.netlify.app/mcp** |

---

## Le concept

*« En saisissant n'importe quoi dans le prompt d'une obscure IA, vous vous êtes retrouvé projeté vingt ans dans le futur… »*

Cette IA, c'est **Écho**. Elle vous a envoyé en 2046 puis ramené en 2026, la tête pleine de réussites de l'Humanité. Mais **vos souvenirs du futur s'effacent** : dans le musée, les pièces sont pâlies et leurs lettres disparaissent. Chaque pièce ouverte est **restaurée**, pour vous et pour tous les visiteurs. Une jauge collective, « L'Humanité se souvient à X % », additionne les visites de tout le monde.

Le sujet dit « le temps presse, vos souvenirs s'effacent » : nous en avons fait la mécanique centrale du site, et non un simple décor.

**Le vrai et l'imaginé.**
- **2006 → 2026 : des réussites réelles**, toutes accompagnées de leurs sources.
- **2027 → 2046 : des « souvenirs du futur »**, imaginés et toujours signalés par un badge.

Le musée fait rêver sans jamais faire passer une fiction pour un fait.

## Fonctionnalités

**Le musée**
- **6 salles thématiques** et **24 pièces** : 12 réelles et sourcées, 12 imaginées.
- Des **origines variées**, comme le demande le sujet : savants un peu fous, inventeurs du concours Lépine, collectifs, équipes, hasards heureux.
- Une **fiche par pièce** : l'aventure humaine, son impact, des détails propres à chaque type (invention, découverte, innovation, aventure), les sources, et des pièces liées.
- Une **frise de 2006 à 2046**, avec le repère « Aujourd'hui, 2026 » qui sépare le réel du futur.
- Une **exposition éphémère** qui change chaque jour.
- Une **recherche** plein texte.

**Une salle secrète** se débloque après plusieurs restaurations.

**Visites et guide**
- **3 visites guidées** pas à pas : express, hasards heureux, jeune public. Narration d'Écho et lecture à voix haute.
- **Visite sur mesure** : le visiteur donne ses centres d'intérêt, l'IA compose un parcours avec de vraies pièces du musée.
- **Écho, le guide IA**, disponible sur toutes les pages. Il connaît la pièce affichée et adapte son discours à 5 niveaux : enfant, ado, adulte, expert et lecture facile (FALC).

**Mémoire et fin de parcours**
- **Effacement et restauration** des souvenirs, avec une jauge de mémoire collective.
- **« Construire 2046 »** : un appel à l'action concret en fin de visite, avec trois premiers pas par thème.

**Accessibilité et langues**
- Taille du texte, contraste renforcé, réduction des animations, désactivation de l'effet d'effacement.
- **Choix de la voix de lecture** (automatique, féminine, masculine, ou la voix d'Écho) et de la vitesse, avec un exemple à écouter.
- Police Atkinson Hyperlegible, navigation complète au clavier, lecture audio.
- Site entièrement **bilingue français / anglais**, y compris les réponses d'Écho.

**Mentions légales et données personnelles**
- Pages **Mentions légales** et **Confidentialité** (LCEN, RGPD) : éditeur, hébergeur, données stockées, droits, contact CNIL.
- Pas de compte, pas de publicité, pas de cookie de suivi ni de mesure d'audience. Les réglages restent dans le navigateur, avec un bouton pour tout effacer.
- Polices auto-hébergées : aucune requête vers Google Fonts.

### Easter eggs 🥚

- Tapez **« n'importe quoi »** dans la recherche : un saut temporel s'ouvre.
- Le **Konami code** (↑ ↑ ↓ ↓ ← → ← → B A) fait basculer le site en thème 2046.

### Défis partenaires intégrés au musée

- **Machine à café Litha Espresso** (`/machine-a-cafe`) : notre loader npm `@rovoxo/litha-coffee-loader` prépare un café pendant les chargements. La page permet de choisir la boisson, le thème et les effets.
- **Le Vestiaire du futur, salle prêtée par Decathlon** (`/vestiaire`) : descriptions intelligentes de produits.
- **L'Archive des Probabilités** : le casino du musée, où l'on mise des Chrono-Jetons pour restaurer les salles.
- **Serveur MCP** : une IA peut visiter le musée (voir plus bas).

## Lancer le projet

Prérequis : **Node.js 20.10 ou plus** (Node 22 conseillé).

```bash
cd musee-souvenirs-futur
npm install
cp .env.example .env        # puis renseigner GEMINI_API_KEY
npm run dev                 # http://localhost:3000
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement (API + front avec rechargement à chaud) |
| `npm run build` | Construit le front dans `dist/` |
| `npm start` | Lance la version de production en local |
| `npm run check:data` | Vérifie le contenu JSON (champs, types, sources obligatoires) |

Sans clé Gemini, le site fonctionne entièrement : Écho et la visite sur mesure utilisent des réponses de repli.

**Déploiement** : Netlify, via la CLI. La configuration est dans le `netlify.toml` à la racine du dépôt. Variables d'environnement : `GEMINI_API_KEY`, et en option `GEMINI_MODEL`.

```bash
cd musee-souvenirs-futur
npx netlify-cli login            # une seule fois
npx netlify-cli deploy --prod    # build + mise en ligne
```

## Serveur MCP : une IA visite le musée

Le site expose un serveur **MCP** (Model Context Protocol) : une IA (Claude, Cursor, ChatGPT, un modèle local…) peut utiliser le musée comme un vrai visiteur, en langage naturel.

- **URL** : `https://rovoxo-musee-souvenirs.netlify.app/mcp` (en local : `http://localhost:3000/mcp`)
- **Transport** : Streamable HTTP sans état (obligatoire sur Netlify, qui n'a pas de connexion longue)
- **Code** : `server/challenges/mcp/` (`index.js` = serveur, `tools.js` = les outils). Les outils appellent directement `server/core/`, comme l'API REST.

| Outil | Ce qu'il fait |
|---|---|
| `lister_salles` | les 6 salles et leur nombre de pièces |
| `rechercher_pieces` | recherche par mots-clés et filtres (salle, type, origine, réel/imaginé, années) |
| `consulter_piece` | fiche complète d'une pièce + pièces liées |
| `frise` | la frise 2006 → 2046 |
| `lister_visites` / `consulter_visite` | les visites guidées et leurs étapes |
| `expo_du_moment` | l'exposition éphémère du jour |
| `etat_memoire` | la jauge « L'Humanité se souvient à X % » |
| `restaurer_souvenir` | restaure une pièce (agit sur le site : la jauge monte pour tout le monde) |
| `demander_au_guide` | pose une question à Écho, le guide IA |

**Tester**

```bash
npm run dev
npx @modelcontextprotocol/inspector     # puis Streamable HTTP → http://localhost:3000/mcp
```

**Brancher Claude Desktop** (`claude_desktop_config.json`) :

```json
{
  "mcpServers": {
    "musee": { "command": "npx", "args": ["-y", "mcp-remote", "https://rovoxo-musee-souvenirs.netlify.app/mcp"] }
  }
}
```

Exemples à demander à l'IA : « Quelles inventions de la santé datent d'avant 2026 ? », « Fais-moi visiter la salle espace puis restaure la pièce qui te plaît le plus », « À combien de % l'Humanité se souvient-elle ? »

## Choix techniques

| Couche | Choix | Pourquoi |
|---|---|---|
| Front | React 18 + Vite + React Router | Rapide à développer, composants modulaires |
| API | Node.js + Express | Une seule couche métier pour le site, le serveur MCP et les défis |
| Hébergement | Netlify : front statique + une function serverless pour toute l'API | Gratuit, URL publique, mise en ligne en une commande (Netlify CLI) |
| Données | Fichiers JSON typés (`data/`) | Faciles à enrichir, validés par `npm run check:data` |
| État visiteur | Netlify Blobs (fichier JSON en local) | Persistant, sans base de données à administrer |
| IA | Gemini, appelé uniquement côté serveur | Clé jamais exposée, modèles de secours si surcharge |
| Style | CSS natif + design tokens (`src/styles/tokens.css`) | Cohérence visuelle, aucune dépendance |

**Architecture en 3 couches :**
1. `data/` : le contenu.
2. `server/core/` : la logique métier, sans aucun code HTTP.
3. `server/routes/` et `src/` : l'API REST et l'interface.

Le serveur MCP et les défis annexes réutilisent directement `server/core/`. Chaque défi vit dans son propre dossier et se branche par une ligne dans un fichier `registry.js` (voir **[INTEGRATION.md](musee-souvenirs-futur/INTEGRATION.md)**).

**Direction artistique : Patrimoine & Beaux-Arts.** Le site reprend les codes d'un grand musée : papier ivoire (`#F5F2EB`), encre (`#22201E`), vert galerie (`#1B3B2B`), bordeaux (`#6E1E2A`) et or patiné (`#B89758`), avec des titres en Libre Caslon. Sur l'accueil, un compteur façon compteur de vitesse place l'aiguille sur 2026, entre ce qui est arrivé et ce qu'on a vu du futur.

**Dépendances** : en production, react, react-dom, react-router-dom, express, serverless-http, @netlify/blobs, @modelcontextprotocol/sdk et zod (serveur MCP), les polices @fontsource (auto-hébergées) et notre propre paquet @rovoxo/litha-coffee-loader ; pour le développement, vite et @vitejs/plugin-react.

## Accessibilité

- Audit automatique **axe-core** (WCAG 2.1 A/AA + bonnes pratiques) sur les 13 pages principales, sur ordinateur et sur mobile : **0 violation**.
- Navigation complète au clavier : lien d'évitement, focus visible, focus replacé à chaque changement de page.
- Contrastes AA, et un mode contraste renforcé.
- `prefers-reduced-motion` respecté, avec en plus un réglage propre au site.
- Le texte « effacé » est lu en entier par les lecteurs d'écran ; l'effet est purement visuel et peut être désactivé.
- Lecture audio des fiches et des visites (synthèse vocale du navigateur), avec choix de la voix et de la vitesse.
- Écho peut répondre en « Facile à lire et à comprendre » (FALC).
- Aucun compte demandé : le visiteur est anonyme.

## Usage de l'IA

- **Dans le site** : Écho et la visite sur mesure utilisent Gemini via un proxy serveur (`server/core/ai.js`).
  - Les prompts restent côté serveur, et le nombre de requêtes par visiteur est limité.
  - Si un modèle est surchargé, le serveur bascule automatiquement sur un autre.
  - Si l'IA est indisponible, des réponses de repli prennent le relais.
  - Les identifiants de pièces renvoyés par l'IA sont vérifiés côté serveur, pour éviter toute pièce inventée.
- **Pendant le développement** : nous avons utilisé un assistant IA (Claude) pour l'architecture, le code et la rédaction du contenu. Les faits des pièces réelles ont été relus et sont accompagnés de leurs sources.

## Difficultés rencontrées

- **Modèle Gemini surchargé** (erreurs 503) pendant la nuit → bascule automatique sur des modèles de secours.
- **Netlify Blobs en mode Lambda** : la cohérence « strong » n'est pas disponible → passage en cohérence par défaut.
- **Concilier l'effet « souvenirs qui s'effacent » et l'accessibilité** → texte complet pour les lecteurs d'écran, effet désactivable, contraste renforcé sans effet.
- **Serveur MCP sur Netlify** : en local tout marchait, mais derrière `serverless-http` le transport MCP ne voyait pas les en-têtes de la requête (erreurs 415 et 400) → on remplit `req.rawHeaders` à la main avant de passer la requête au transport.
- **Crédits Netlify épuisés à 4 h du matin** : les déploiements de production du compte d'équipe se sont mis en pause → nouveau projet Netlify, mis en ligne avec la CLI depuis un poste. L'adresse du site a changé.
- **Travailler à 4 en parallèle sans conflits** → un contrat d'API écrit en premier (INTEGRATION.md), un dossier par défi, des registres d'extension.

## Équipe et rôles

| Membre | Défi national | Défi annexe |
|---|---|---|
| Nolan | Intégration, déploiement, tests | Loader Litha Espresso (composant npm) |
| Kevin | Tests de l'API | Serveur MCP |
| Gabin | Relecture du contenu | Smart description Decathlon |
| Gabriel | Tests des parcours | Casino |

## Arborescence

```
musee-souvenirs-futur/
├─ data/                 contenu JSON (salles, pièces, visites, expositions)
├─ server/
│  ├─ core/              logique métier (musée, visiteurs, IA, stockage, validation)
│  ├─ routes/            API REST
│  └─ challenges/        défis annexes côté serveur (MCP, casino, decathlon)
├─ netlify/functions/    adaptateur serverless
├─ src/
│  ├─ styles/            design tokens + styles
│  ├─ components/ pages/ hooks/ lib/
│  ├─ loader/            point d'accroche du loader
│  └─ challenges/        défis annexes côté front
└─ INTEGRATION.md        guide technique de l'équipe (API, extensions, conventions)

netlify.toml             à la racine du dépôt (pas dans ce dossier)
```