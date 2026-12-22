// Mots croisés en français.
import { MOTS, GRILLES } from './donnees.js';
import { creerMotsCroises } from './ecran.js';

export const { apercu, ouvrir } = creerMotsCroises({ MOTS, GRILLES });
