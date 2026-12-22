// Lit les listes 1.txt à 6.txt d'un dossier (« mots » ou « mots-anglais ») et les convertit en banque de mots.
// En anglais, chaque ligne a une traduction : « mot;traduction;indice;image ».
import fs from 'node:fs';
import { normaliser } from '../js/jeux/mots-croises/moteur.js';

export function lireMots(dossier = 'mots') {
  const anglais = dossier === 'mots-anglais';
  const banque = {};
  for (let annee = 1; annee <= 6; annee++) {
    const texte = fs.readFileSync(new URL(`./${dossier}/${annee}.txt`, import.meta.url), 'utf8');
    for (const ligne of texte.split('\n')) {
      if (!ligne.trim() || ligne.startsWith('#')) continue;
      const [brut, ...reste] = ligne.split(';').map(s => s.trim());
      const traduction = anglais ? reste.shift() : null, [indice, image] = reste;
      const mot = brut.split('=').pop(); // « soeur=sœur » : la forme affichée est à droite
      const cle = normaliser(mot);
      if (banque[cle]) throw new Error(`Mot en double : ${mot}`);
      if (!/^[A-Z]{2,11}$/.test(cle)) throw new Error(`Mot invalide : ${mot}`);
      if (!indice) throw new Error(`Indice manquant : ${mot}`);
      if (anglais) { if (!traduction) throw new Error(`Traduction manquante : ${mot}`); banque[cle] = [mot, annee, indice, image ?? '', traduction]; }
      else banque[cle] = image ? [mot, annee, indice, image] : [mot, annee, indice];
    }
  }
  return banque;
}
