# Math Princesse

Des jeux pour apprendre en s'amusant, de la 1re à la 6e année du primaire au Québec. Site statique, sans compte ni donnée envoyée : la progression reste sur l'appareil (`localStorage`).

- **Mots croisés** : 100 niveaux en français, six mondes, un par année du primaire.
- **Mathématiques** : à venir.

## Essayer et tester

```sh
npm run serve     # http://localhost:8080
npm test          # vérifie les 100 grilles, le moteur et la progression (Node 22, aucune dépendance)
npm run grilles   # régénère les grilles après un changement dans outils/mots/ (environ une minute)
```

Régénérer les grilles change le contenu des niveaux déjà joués.

## Organisation

| Dossier | Rôle |
| --- | --- |
| `js/core/` | Commun à tous les jeux : chemin, étoiles, badges, succès, sons, sauvegarde, décors |
| `js/jeux/registre.js` | Les jeux offerts à l'accueil |
| `js/jeux/mots-croises/` | `moteur.js` (règles, sans page web), `index.js` (écran), `donnees.js` (généré) |
| `outils/mots/` | Les mots et leurs indices, un fichier par année : `mot;indice;image` |

## Ajouter un jeu

1. Dans `registre.js`, donner `id`, `nom`, `elements` (« mots », « calculs »), `nbNiveaux`, `mondes` et `charger`.
2. Le module chargé exporte deux fonctions :
   - `apercu(n)` retourne `{ resume, temps: { or, argent, bronze } }` ;
   - `ouvrir(racine, ctx, n)` affiche le niveau et retourne une fonction de nettoyage.
3. À la réussite, appeler `ctx.progression.terminer(n, { etoiles, badge, secondes, elements })`, puis `celebrer(...)` de `js/core/fin.js`.

Le chemin, les étoiles, les badges de temps et les 24 succès fonctionnent alors sans autre code.

## Règles d'interface

Tout tient dans un écran, sans défilement. Finir un niveau donne toujours au moins une étoile : trois sans aide, deux avec une ou deux aides. Le temps est un bonus et peut être caché.

Polices : Andika et Fredoka, sous licence SIL Open Font (voir `fonts/`).
