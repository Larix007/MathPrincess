import niveaux from './niveaux.js';
import { creerMatiere } from '../lire.js';
import { creerJeu } from '../../questions/ecran.js';

export const contenu = creerMatiere(niveaux);
export const { apercu, ouvrir } = creerJeu(contenu, { lireChoix: true });
