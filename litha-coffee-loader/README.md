# ☕ Litha Coffee Loader

> **« Faites couler le café, pas les performances ! »**
> Un loader en fenêtre modale à l'effigie d'une machine **Litha Espresso** : le café coule et remplit le verre au rythme de vos chargements.

Défi **Litha Coffee Loading**, proposé par [Litha Espresso](https://www.litha-espresso.fr/) ([agence de Chartres](https://www.litha-espresso.fr/nos-agences/machine-a-cafe-professionnelle-chartres/)) · Nuit de l'Info 2026 · Équipe ROVOXO, IUT de Calais.

- **Web Component** sans aucune dépendance, utilisable avec ou sans framework.
- **Styles isolés** dans un Shadow DOM : rien ne fuit vers votre page, et rien de votre page ne casse le loader.
- **Deux modes** : progression réelle (0 → 100 %) ou durée indéterminée.
- **Écran de la machine façon radio-réveil** : le pourcentage s'affiche en chiffres 7 segments.
- **3 boissons** (espresso, café long, cappuccino), thèmes, messages personnalisables (dont des messages humoristiques), vapeur, grains de café, son facultatif (désactivé par défaut).
- **Accessible** : `role="dialog"`, `aria-modal`, barre de progression ARIA, annonces aux lecteurs d'écran, focus géré, touche Échap, `prefers-reduced-motion` respecté.
- **Léger** : environ 9 Ko gzippé, aucune image : tout est dessiné en SVG. L'écran de la machine affiche le pourcentage, et les animations se mettent en pause quand l'onglet est caché.

🔗 **Démo interactive** : https://rovoxo-nuit-de-l-info.netlify.app/litha/

---

## Installation

```bash
npm install @rovoxo/litha-coffee-loader
```

Ou sans outil de build, via CDN :

```html
<script src="https://unpkg.com/@rovoxo/litha-coffee-loader"></script>
<script>
  const loader = createLithaLoader();
</script>
```

## Utilisation

```js
import { createLithaLoader } from '@rovoxo/litha-coffee-loader';

const loader = createLithaLoader({ drink: 'espresso' });

// 1. Durée indéterminée
loader.start();
await fetch('/api/data');
loader.stop();                 // « Café prêt » puis fermeture automatique

// 2. Progression réelle
loader.start({ progress: 0 });
loader.setProgress(64);        // 0..100 (valeurs hors bornes ramenées dans l'intervalle)
loader.stop();

// 3. Autour d'une promesse (avec ou sans progression)
const data = await loader.track(fetch('/api/data').then((r) => r.json()));
await loader.track(async (onProgress) => { onProgress(30); /* … */ onProgress(90); });
```

Vous pouvez aussi utiliser la balise directement : `<litha-coffee-loader></litha-coffee-loader>`, puis `document.querySelector('litha-coffee-loader').start()`.

## API

| Méthode | Effet |
|---|---|
| `start({ mode?, progress?, message?, drink? })` | Ouvre la modale. Sans `progress` : mode indéterminé. |
| `setProgress(n)` | Progression réelle de 0 à 100. Passe en mode déterminé. |
| `stop({ success = true, message? })` | Termine : verre plein, « Café prêt », puis fermeture si `autoClose`. `success: false` affiche un message d'erreur. |
| `close()` | Ferme immédiatement. |
| `track(promise \| (onProgress) => promise)` | Affiche le loader pendant la promesse, renvoie son résultat, propage l'erreur. |
| `setMessage(text)` · `setDrink(d)` · `setTheme(t)` · `setSound(b)` | Changements à chaud. |
| `configure(options)` | Fusionne de nouvelles options. |
| `show()` / `hide()` | Alias de `start()` / `stop()`. |
| `destroy()` | Ferme et retire l'élément. |
| `isOpen` · `progress` · `mode` · `state` | Lecture de l'état. |

### Événements

| Événement | `detail` |
|---|---|
| `litha-start` | `{ mode }` |
| `litha-progress` | `{ progress }` |
| `litha-done` | `{ success }` |
| `litha-close` | `{}` |

```js
loader.addEventListener('litha-done', (e) => console.log('Café prêt', e.detail.success));
```

## Options

| Option | Défaut | Description |
|---|---|---|
| `locale` | `'fr'` | `'fr'` ou `'en'` |
| `drink` | `'espresso'` | `'espresso'`, `'long'`, `'cappuccino'` |
| `theme` | — | Couleurs, voir ci-dessous |
| `messages` | — | Textes, voir ci-dessous |
| `humor` | `false` | Ajoute des messages humoristiques à la rotation |
| `messageInterval` | `2600` | Rotation des messages en ms (`0` = pas de rotation) |
| `delay` | `0` | **Anti-clignotement** : délai avant affichage. Un chargement plus court ne montre rien. |
| `minVisible` | `600` | Durée minimale d'affichage une fois visible |
| `autoClose` | `true` | Fermeture automatique après `stop()` |
| `autoCloseDelay` | `1400` | Délai avant cette fermeture, pour laisser « déguster » |
| `countdown` | `false` | Compte à rebours sur le bouton : « Déguster (Fermer - 3s) » |
| `closeOnEscape` | `true` | Fermeture avec la touche Échap |
| `closeOnBackdrop` | `false` | Fermeture au clic sur le fond |
| `lockScroll` | `true` | Bloque le défilement de la page pendant l'affichage |
| `sound` | `false` | Ambiance sonore générée par WebAudio, sans fichier audio |
| `reducedMotion` | `'auto'` | `'auto'` suit `prefers-reduced-motion` ; `'reduce'` ou `'no-preference'` pour forcer |
| `effects` | `{ steam: true, beans: false }` | Vapeur et grains de café |

### Thème

```js
createLithaLoader({
  theme: {
    card: '#FAF7F2', text: '#2B2925', muted: '#6F6A62',
    machine: '#3B3C3A', machineShade: '#464745', outline: '#1D1D1B',
    accent: '#2F6B4A',           // badge « Litha »
    button: '#557A65', buttonText: '#FFFFFF',
    metal: '#C9CDCC', backdrop: 'rgba(24,21,17,.55)',
    screen: '#FF4B33',           // afficheur 7 segments (style radio-réveil)
    coffee: '#4a2a17', crema: '#c98a4b'   // sinon : couleurs de la boisson
  }
});
```

Ou en CSS, sans JavaScript :

```css
litha-coffee-loader { --litha-card: #F5F2EB; --litha-button: #1B3B2B; --litha-z: 9999; }
```

Les parties sont stylables avec `::part()` : `backdrop`, `card`, `title`, `machine`, `message`, `button`.

### Messages

```js
createLithaLoader({
  messages: {
    title: 'État en cours ({p}%)',        // {p} = pourcentage
    titleIndeterminate: 'État en cours',
    titleDone: 'Café prêt (100%)',
    loading: ['Extraction du souvenir…', 'Mouture des grains…'],
    humor: ['Le serveur prend un ristretto…'],
    done: 'Votre café est prêt !',
    error: 'Oups, la machine a toussé.',
    button: 'Déguster (Fermer)',
    buttonCountdown: 'Déguster (Fermer - {s}s)'   // {s} = secondes restantes
  }
});
```

## Exemples d'intégration

Ils sont dans [`examples/`](examples/) :

| Framework | Fichier | Principe |
|---|---|---|
| Vanilla JS | `vanilla.html` | Balise `<script>` + `createLithaLoader()` |
| React | `react.jsx` | Hook `useLithaLoader()` |
| Vue 3 | `vue.vue` | `<script setup>` + `onBeforeUnmount` |
| Angular | `angular.service.ts` | Service injectable, et exemple d'`HttpInterceptor` |

## Accessibilité

- Fenêtre `role="dialog"` + `aria-modal="true"`. Le focus va dans la modale à l'ouverture et revient à l'élément précédent à la fermeture.
- Focus piégé dans la modale. Échap ferme.
- La machine est une `progressbar` ARIA : `aria-valuenow` en mode déterminé, `aria-valuetext` et `aria-busy` en mode indéterminé.
- Annonces polies aux lecteurs d'écran : début, paliers 25/50/75 %, fin. Pas à chaque pourcent.
- Contrastes AA : texte et bouton, par défaut.
- `prefers-reduced-motion` : vapeur figée, plus d'écoulement animé ni de grains, niveau mis à jour sans transition.
- Mode contraste forcé de Windows pris en charge (`forced-colors`).
- Responsive : la carte s'adapte jusqu'aux petits écrans et aux écrans peu hauts.

## Performances

« Faites couler le café, pas les performances ! » : mesures réelles, Chrome headless, médiane de 12 ouvertures à froid.

| Mesure | Valeur |
|---|---|
| Poids du bundle | **≈ 9,6 Ko gzippé**, aucune dépendance, aucune image, aucune police téléchargée (l'afficheur « réveil » est dessiné en SVG) |
| Analyse du script | ≈ 5 ms |
| Appel `start()` (création du Shadow DOM + premier rendu) | ≈ 5 ms |
| Première image de la modale à l'écran | ≈ 23 ms |
| Coût quand la modale est fermée | **0** : aucune minuterie, aucun écouteur, aucune animation |
| Coût quand l'onglet est caché | Animations en pause (`animation-play-state`), rotation des messages suspendue, son coupé, reprise automatique au retour |
| Afficheur 7 segments | Mis à jour seulement quand le pourcentage affiché change (au plus 101 fois par chargement) |

- Les animations n'utilisent que `transform` et `opacity` (composition GPU, pas de recalcul de mise en page).
- L'écran de la machine et le verre sont mis à jour par simple changement de texte et de `transform`.
- `delay` + `minVisible` évitent les clignotements sur les chargements instantanés.
- Le contexte audio n'est créé que si `sound: true`.

## Développement

```bash
npm install
npm run build      # dist/ : ESM, CJS, UMD minifiés
npm test           # 16 tests automatisés (node:test + jsdom)
npm run demo       # sert le dossier ; ouvrir /demo/
```

Publication : `npm publish --access public`. `prepublishOnly` lance le build et les tests.

## Licence

MIT — Équipe ROVOXO (IUT de Calais), Nuit de l'Info 2026. « Litha Espresso » est la marque du partenaire du défi.
