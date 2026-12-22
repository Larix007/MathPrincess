// Les jeux offerts à l'accueil. Pour ajouter un jeu, voir « Ajouter un jeu » dans README.md.
import { MONDES_MOTS } from './mots-croises/mondes.js';

export const JEUX = [
  {
    id: 'mots-croises',
    nom: 'Mots croisés',
    elements: 'mots',
    nbNiveaux: 100,
    mondes: MONDES_MOTS,
    charger: () => import('./mots-croises/index.js'),
  },
  { id: 'maths', nom: 'Mathématiques', bientot: true },
];
