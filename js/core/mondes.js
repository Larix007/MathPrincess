// Un monde par année du primaire. `numero` choisit aussi le décor (voir illustrations.js).
const NOMS = [['Le pré', '1re année'], ['La forêt', '2e année'], ['Le lac', '3e année'], ['La montagne', '4e année'], ['Les nuages', '5e année'], ['Le château', '6e année']];

/** @param {number[]} tailles  nombre de niveaux dans chaque monde */
export function creerMondes(tailles) {
  let fin = 0;
  return tailles.map((k, i) => ({ numero: i + 1, nom: NOMS[i][0], annee: NOMS[i][1], debut: fin + 1, fin: fin += k }));
}
/** Les mondes des jeux de mots et de maths. */
export const MONDES = creerMondes([17, 17, 16, 17, 17, 16]);
