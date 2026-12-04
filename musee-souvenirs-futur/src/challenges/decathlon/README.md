# Défi Decathlon Digital — « La Description Produit Caméléon »

Intégré au musée comme une salle à part : **le Vestiaire du futur** (`/vestiaire`).
Trois objets : des chaussettes (2026), un vélo gravel (2026) et un vélo de 2046, présenté comme un « souvenir du futur ».

## Arborescence

```
server/challenges/decathlon/
  products.json      données produit (source unique, servie par l'API)
  index.js           GET /api/challenges/decathlon/products[/:id][?profile=]
                     + tâches IA decathlon.adapter et decathlon.avis (avec repli sans clé)
src/challenges/decathlon/
  index.jsx          routes, menu, slots (encart accueil, lien depuis la pièce « repair-cafe »)
  ShopPage.jsx       liste du Vestiaire (chaque carte prend déjà le thème de sa fiche)
  ProductPage.jsx    ★ LA FICHE CAMÉLÉON : choisit la présentation selon le produit
  MuseumRoom.jsx     salle du vélo (d'après la maquette) : vitrine, histoire, fiche, chronologie,
                     impact, témoignages, regard du musée, puis « la salle en détail »
  LevelDialog.jsx    fenêtre « Avant d'entrer dans la salle » : choix débutant / expert
  Comfort.jsx        confort de lecture (épurée, dyslexie, taille du texte)
  prefs.js           niveau et réglages mémorisés
  Sponsor.jsx        habillage Decathlon du site tant qu'on est dans le Vestiaire + bandeau « Salle présentée par »
  assets/            photo de vitrine de l'ORBIT (remplaçable)
  modules.jsx        modules : bénéfices, caractéristiques, géométrie, tailles, terrain,
                     atelier, écosystème, accessoires, avis, IA « fiche sur mesure »
  engine.js          logique pure (sans React) : layoutFor, visibleSpecs, adviseSize,
                     rankAccessories, sortReviews, readAloudText…
  i18n.js            textes FR/EN du défi
  DkIcon.jsx         icônes (vélo, chaussette, casque…)
  decathlon.css      3 présentations, uniquement avec les tokens du musée
```

## Comment la fiche s'adapte

| Ce qui change | Piloté par | Où |
|---|---|---|
| Présentation, toujours dans la DA du musée (cartel sur bandeau lin / fiche d'inventaire sur bandeau vert forêt / souvenir du futur) | `product.theme` | `decathlon.css` |
| Bloc d'achat (tarif façon catalogue en une colonne / encadré latéral avec taille, atelier, location) | `product.kind` | `PackBuy` / `TechBuy` |
| Modules affichés et leur ordre | `product.sections[profil]` | `layoutFor()` |
| Caractéristiques visibles (débutant : `level: "debutant"` + phrase `plain` ; expert : toutes, avec les valeurs brutes) | `spec.level`, `spec.plain` | `visibleSpecs()` |
| Texte d'accroche | `product.pitch[profil]` | `Hero` |
| Conseil de taille quand on hésite entre deux (débutant : plus grand et stable ; expert : plus petit et vif) | profil | `adviseSize()` |
| Accessoires proposés | `accessory.for`, pratique choisie | `rankAccessories()` |
| Tri par défaut des avis (débutant : « profil comme moi ») | profil | `sortReviews()` |

Ajouter un produit = ajouter un objet dans `products.json`. Un module dont les données manquent ne s'affiche pas.

## Les 4 niveaux

1. **Interface à géométrie variable** : thème, bloc d'achat, sommaire collant sur les fiches techniques, géométrie avec schéma SVG.
2. **UX et écosystème** : guide des tailles (pointure, taille et entrejambe, géométrie adaptative), accessoires contextuels, indice de réparabilité, seconde vie et reprise, location, créneaux d'atelier, mise en situation sur le terrain.
3. **Accessibilité** : radios natives (clavier), `aria-live` pour le panier et la taille, lecture épurée, police dyslexie, A / A+ / A++ (préférence globale du musée), synthèse vocale adaptée au profil, compatible avec le contraste renforcé et le mouvement réduit du musée.
4. **IA (présentée comme Écho, le guide du musée)** : `decathlon.adapter` réécrit la fiche selon le profil et la pratique décrite ; `decathlon.avis` résume les avis. Sans `GEMINI_API_KEY`, un repli calculé est renvoyé.

Le profil débutant ou expert est synchronisé avec le niveau du guide Écho (`prefs.level`) et gardé dans l'état visiteur (`api.state` → `decathlon`).

> Les données produit sont des fiches de démonstration plausibles, pas des fiches officielles. Le contenu produit est en français ; l'interface est en FR et en EN.

## Habillage sponsor

Dans le Vestiaire, `useSponsorTheme()` pose `data-sponsor="decathlon"` sur `<html>` ; la fin de `decathlon.css` remplace alors les tokens du musée par la charte Decathlon (bleu #3643BA, fond blanc, titres sans-serif gras). L'attribut est retiré en quittant le Vestiaire. Le mode contraste renforcé reste prioritaire.

Logo : déposez le fichier officiel dans `assets/decathlon-logo.svg` (ou `.png` / `.webp`). Il est détecté automatiquement ; sans lui, le nom « Decathlon » s'affiche en texte.
