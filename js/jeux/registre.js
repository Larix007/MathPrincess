// Les jeux offerts à l'accueil. Pour ajouter un jeu, voir « Ajouter un jeu » dans README.md.
import { MONDES } from '../core/mondes.js';

export const JEUX = [
  {
    id: 'mots-croises',
    nom: 'Mots croisés',
    elements: 'mots',
    nbNiveaux: 100,
    mondes: MONDES,
    charger: () => import('./mots-croises/index.js'),
  },
  {
    id: 'mots-anglais',
    nom: 'Mots croisés en anglais',
    elements: 'mots',
    nbNiveaux: 100,
    mondes: MONDES,
    charger: () => import('./mots-anglais/index.js'),
  },
  {
    id: 'maths',
    nom: 'Mathématiques',
    elements: 'bonnes réponses',
    nbNiveaux: 100,
    mondes: MONDES,
    charger: () => import('./maths/index.js'),
  },
];
