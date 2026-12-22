// Les jeux offerts à l'accueil. Pour ajouter un jeu, voir « Ajouter un jeu » dans README.md.
import { MONDES, creerMondes } from '../core/mondes.js';

const questions = { elements: 'bonnes réponses' };
/** Les notions de science et d'univers social commencent surtout en 3e année au programme : les deux premiers mondes sont plus courts. */
const MONDES_100 = creerMondes([10, 10, 20, 20, 20, 20]), MONDES_30 = creerMondes([5, 5, 5, 5, 5, 5]);

export const JEUX = [
  { id: 'mots-croises', nom: 'Mots croisés', elements: 'mots', nbNiveaux: 100, mondes: MONDES, charger: () => import('./mots-croises/index.js') },
  { id: 'mots-anglais', nom: 'Mots croisés en anglais', elements: 'mots', nbNiveaux: 100, mondes: MONDES, charger: () => import('./mots-anglais/index.js') },
  { id: 'maths', nom: 'Mathématiques', ...questions, nbNiveaux: 100, mondes: MONDES, charger: () => import('./maths/index.js') },
  { id: 'science', nom: 'Science et technologie', ...questions, nbNiveaux: 100, mondes: MONDES_100, charger: () => import('./matieres/science/index.js') },
  { id: 'univers-social', nom: 'Histoire et géographie', ...questions, nbNiveaux: 100, mondes: MONDES_100, charger: () => import('./matieres/univers-social/index.js') },
  { id: 'culture-citoyennete', nom: 'Culture et citoyenneté', ...questions, nbNiveaux: 30, mondes: MONDES_30, charger: () => import('./matieres/culture-citoyennete/index.js') },
  { id: 'arts', nom: 'Arts', ...questions, nbNiveaux: 30, mondes: MONDES_30, charger: () => import('./matieres/arts/index.js') },
  { id: 'sante', nom: 'Sport et santé', ...questions, nbNiveaux: 30, mondes: MONDES_30, charger: () => import('./matieres/sante/index.js') },
];
