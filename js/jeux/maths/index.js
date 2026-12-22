import { creerJeu } from '../questions/ecran.js';
import { MATHS } from './moteur.js';

export const { apercu, ouvrir } = creerJeu(MATHS, { brouillon: true });
