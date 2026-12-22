import a1 from './1.js';
import a2 from './2.js';
import a3 from './3.js';
import a4 from './4.js';
import a5 from './5.js';
import a6 from './6.js';
import { creerMatiere } from '../lire.js';
import { creerJeu } from '../../questions/ecran.js';

export const contenu = creerMatiere([a1, a2, a3, a4, a5, a6].join('===\n'));
export const { apercu, ouvrir } = creerJeu(contenu, { lireChoix: true });
