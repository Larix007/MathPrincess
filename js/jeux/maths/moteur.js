// Le contenu d'une partie de maths : combien de questions, et lesquelles.
import * as commun from '../questions/moteur.js';
import { NIVEAUX, precedents } from './niveaux.js';

export const nbQuestions = n => { const { defi, monde } = NIVEAUX[n - 1]; return defi ? 10 : monde === 1 ? 6 : monde === 2 ? 7 : 8; };

/** Les fabriques du niveau : surtout le sujet du jour, avec deux retours sur les niveaux d'avant. */
function fabriques(n, h) {
  const niveau = NIVEAUX[n - 1], avant = precedents(n), total = nbQuestions(n);
  if (niveau.defi) return h.plusieurs(avant, total).map(x => h.un(x.jeux));
  const revisions = avant.length ? [2, total - 2] : [];
  let k = 0;
  return Array.from({ length: total }, (_, i) => (revisions.includes(i) ? h.un(h.un(avant).jeux) : niveau.jeux[k++ % niveau.jeux.length]));
}

export const MATHS = { niveaux: NIVEAUX, nbQuestions, fabriques };
export const tempsBadges = n => commun.tempsBadges(MATHS, n);
export class Partie extends commun.Partie {
  constructor(n, sauvegarde) { super(MATHS, n, sauvegarde); }
}
