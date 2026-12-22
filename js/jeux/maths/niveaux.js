// Les 100 niveaux, dans l'ordre. Chaque niveau : { titre, lecon, exemple?, exempleTexte?, t, jeux, defi? }
// `t` : secondes par question pour le badge en or ; `jeux` : fabriques de questions h => question.
import { MONDES } from '../../core/mondes.js';
import a1 from './annees/1.js';
import a2 from './annees/2.js';
import a3 from './annees/3.js';
import a4 from './annees/4.js';
import a5 from './annees/5.js';
import a6 from './annees/6.js';

export const NIVEAUX = [a1, a2, a3, a4, a5, a6].flatMap((annee, i) => annee.map((niveau, k) => ({ ...niveau, monde: MONDES[i].numero, rang: k })));

/** Les niveaux déjà vus dans le même monde. */
export const precedents = n => NIVEAUX.slice(n - 1 - NIVEAUX[n - 1].rang, n - 1);
