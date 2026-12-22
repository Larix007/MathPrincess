// Lit les listes outils/mots/1.txt à 6.txt et les convertit en banque de mots.
import fs from 'node:fs';
import { normaliser } from '../js/jeux/mots-croises/moteur.js';

export function lireMots() {
  const banque = {};
  for (let annee = 1; annee <= 6; annee++) {
    const texte = fs.readFileSync(new URL(`./mots/${annee}.txt`, import.meta.url), 'utf8');
    for (const ligne of texte.split('\n')) {
      if (!ligne.trim() || ligne.startsWith('#')) continue;
      const [brut, indice, image] = ligne.split(';').map(s => s.trim());
      const mot = brut.split('=').pop(); // « soeur=sœur » : la forme affichée est à droite
      const cle = normaliser(mot);
      if (banque[cle]) throw new Error(`Mot en double : ${mot}`);
      if (!/^[A-Z]{2,11}$/.test(cle)) throw new Error(`Mot invalide : ${mot}`);
      if (!indice) throw new Error(`Indice manquant : ${mot}`);
      banque[cle] = image ? [mot, annee, indice, image] : [mot, annee, indice];
    }
  }
  return banque;
}
