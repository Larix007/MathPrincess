// Mots croisés pour apprendre l'anglais : indices en français, mots à écrire en anglais.
import { MOTS, GRILLES } from './donnees.js';
import { creerMotsCroises } from '../mots-croises/ecran.js';

export const { apercu, ouvrir } = creerMotsCroises({ MOTS, GRILLES, anglais: true });
