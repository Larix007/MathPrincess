# Math Princesse

Des jeux pour apprendre en s'amusant, de la 1re à la 6e année du primaire au Québec. Site statique, sans compte ni donnée envoyée : la progression reste sur l'appareil (`localStorage`).

- **Mots croisés** : 100 niveaux en français, six mondes, un par année du primaire.
- **Mots croisés en anglais** : 100 niveaux pour apprendre l'anglais. Les indices et l'interface sont en français, les mots à écrire sont en anglais (orthographe canadienne : *neighbour*, *grey*). Les nouveaux mots de chaque niveau sont présentés avec leur traduction et leur prononciation avant de jouer.
- **Mathématiques** : 100 niveaux, de compter jusqu'à 5 aux problèmes à étapes de 6e année. Une notion par niveau, avec une courte leçon et des retours sur les niveaux d'avant.
- **Science et technologie** et **Histoire et géographie** : 100 niveaux chacun (10 en 1re et en 2e année, 20 par année ensuite, avec un défi tous les dix niveaux).
- **Culture et citoyenneté**, **Arts**, **Sport et santé** : 30 niveaux chacun, cinq par année.

## Essayer et tester

```sh
npm run serve     # http://localhost:8080
npm test          # vérifie les 200 grilles, les 390 niveaux de questions, les moteurs et la progression (Node 22, aucune dépendance)
npm run grilles   # régénère les grilles après un changement dans outils/mots/ (environ une minute)
npm run grilles:anglais   # la même chose pour outils/mots-anglais/
```

Régénérer les grilles change le contenu des niveaux déjà joués.

## Organisation

| Dossier | Rôle |
| --- | --- |
| `js/core/` | Commun à tous les jeux : chemin, étoiles, badges, succès, sons, sauvegarde, décors |
| `js/jeux/registre.js` | Les jeux offerts à l'accueil |
| `js/jeux/mots-croises/` | `moteur.js` (règles, sans page web), `ecran.js` (écran, commun au français et à l'anglais), `donnees.js` (généré) |
| `js/jeux/mots-anglais/` | Les mots croisés en anglais : `donnees.js` (généré) et le réglage de l'écran commun |
| `js/jeux/maths/annees/` | Les niveaux de maths, un fichier par année : titre, leçon et fabriques de questions |
| `js/jeux/maths/` | `questions.js` (sortes de questions et correction), `dessins.js` (images), `reponses.js` (façons de répondre), `moteur.js` (choix des questions) |
| `js/jeux/questions/` | L'écran et les règles d'une partie de questions, communs aux maths et aux autres matières |
| `js/jeux/matieres/` | Un dossier par matière. Les niveaux sont du texte ; `lire.js` explique le format et le transforme en questions |
| `js/core/illustrations.js`, `js/core/effets.js` | Les images et les particules (confettis, pétales, neige, lucioles) |
| `img/`, `outils/visuels/` | Les images 3D et les scripts Blender qui les fabriquent |
| `outils/mots/` | Les mots et leurs indices, un fichier par année : `mot;indice;image` |
| `outils/mots-anglais/` | Les mots anglais : `mot;traduction;indice;image` |

## Changer un niveau de maths

Un niveau est un objet `{ titre, lecon, exemple, t, jeux }`. `t` est le temps visé par question, en secondes, pour le badge en or. `jeux` contient des fonctions `h => question`, où `h` donne le hasard : une même graine redonne les mêmes questions, ce qui permet de reprendre une partie. `npm test` recalcule les égalités et vérifie qu'un choix n'a qu'une bonne réponse.

Les notions suivent la *Progression des apprentissages* du ministère, qui les donne par cycle. La répartition entre les deux années d'un cycle est un choix de ce projet.

## Changer un niveau d'une autre matière

Chaque niveau est un petit bloc de texte : un titre, une image, une leçon, puis cinq lignes de questions. Le format est en tête de `js/jeux/matieres/lire.js`. `npm test` vérifie les longueurs, les doublons et les images trop récentes ; il ne peut pas vérifier les faits.

Les notions viennent de la *Progression des apprentissages* du ministère (science et technologie ; géographie, histoire et éducation à la citoyenneté ; culture et citoyenneté québécoise), lue par cycle pour les deux premières. Celles d'arts et d'éducation physique, et la répartition par année, sont des choix de ce projet. L'éducation à la sexualité, prévue en culture et citoyenneté québécoise, n'est pas abordée.

## Ajouter un jeu

1. Ajouter l'icône du jeu et ses couleurs (voir `outils/visuels/README.md`). Dans `registre.js`, donner `id`, `nom`, `elements` (« mots », « calculs »), `nbNiveaux`, `mondes` et `charger`.
2. Le module chargé exporte deux fonctions :
   - `apercu(n)` retourne `{ titre, resume, temps: { or, argent, bronze } }` ;
   - `ouvrir(racine, ctx, n)` affiche le niveau et retourne une fonction de nettoyage.
3. À la réussite, appeler `ctx.progression.terminer(n, { etoiles, badge, secondes, elements })`, puis `celebrer(...)` de `js/core/fin.js`.

Le chemin, les étoiles, les badges de temps et les succès fonctionnent alors sans autre code.

## Recherche Google

Google lit deux pages : `index.html` (le jeu) et `parents.html` (la présentation, avec le vrai texte sur chaque jeu, ouverte depuis les réglages). Les adresses en `#/` ne comptent pas comme des pages. Quand un jeu s'ajoute, l'ajouter aussi à `parents.html`. `sitemap.xml` liste les deux pages ; il se soumet dans Google Search Console, car un `robots.txt` placé dans ce dossier serait ignoré. `img/partage.jpg` est l'image affichée quand on partage le lien.

## Règles d'interface

Tout tient dans un écran, sans défilement. Finir un niveau donne toujours au moins une étoile : trois sans aide, deux avec une ou deux aides. Dans les jeux de questions, une erreur compte comme une aide : l'enfant reçoit l'indice, puis la réponse expliquée, et une question semblable revient plus tard. Le temps est un bonus et peut être caché.

Si l'appareil demande moins d'animations, rien ne bouge. Les couleurs des boutons sont en tête de `css/style.css`.

Polices : Andika et Fredoka, sous licence SIL Open Font (voir `fonts/`).
