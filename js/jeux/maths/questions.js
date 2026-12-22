// Les sortes de questions. Une question est un simple objet : l'écran la dessine, `juger` la corrige.
//
// { type, consigne, expr?, visuel?, indice, indiceVisuel?, ... }
//   pave     taper un nombre                     reponse, virgule, negatif
//   choix    toucher la bonne réponse            options [{ t } ou { v: visuel }], bon
//   droite   placer un nombre sur la droite      min, max, pas, reperes, valeur, format
//   ordre    toucher les cartes en ordre         cartes [texte], ordre [positions]
//   paires   relier ce qui va ensemble           gauche, droite [texte], liens [gauche → droite]
//   cible    choisir des nombres pour un total   cible, nombres, repetable, monnaie
//   trier    toucher tous les bons               cartes [texte], bons [booléen]
//   peindre  colorier une fraction               forme, parts, but
//   horloge  placer les aiguilles                h, m, pas
//   plan     toucher un point                    x, y, min, max
import { nb, lire, egaux, somme } from './outils.js';

export const pave = (consigne, expr, reponse, indice, o = {}) =>
  ({ type: 'pave', consigne, expr, reponse, indice, virgule: !Number.isInteger(reponse), negatif: reponse < 0, ...o });

const option = x => (typeof x === 'object' ? { v: x } : { t: typeof x === 'number' ? nb(x) : x });

/** `fixe` garde l'ordre donné dans `leurres` (bonne réponse comprise). */
export function choix(h, consigne, bon, leurres, indice, { fixe = false, ...o } = {}) {
  const brut = fixe ? leurres : h.melange([bon, ...leurres]);
  return { type: 'choix', consigne, options: brut.map(option), bon: brut.indexOf(bon), indice, ...o };
}

/** Trois mauvaises réponses plausibles : les erreurs fréquentes d'abord, puis des voisins. */
export function leurres(h, bon, erreurs = [], { min = 0, k = 3, pas = 1 } = {}) {
  const s = [];
  const essayer = x => { if (s.length < k && x >= min && !egaux(x, bon) && !s.some(y => egaux(x, y))) s.push(x); };
  h.melange(erreurs).forEach(essayer);
  for (let d = 1; s.length < k; d++) h.melange([bon + d * pas, bon - d * pas]).forEach(essayer);
  return s;
}

export const droite = (consigne, min, max, pas, reperes, valeur, indice, o = {}) =>
  ({ type: 'droite', consigne, min, max, pas, reperes, valeur, indice, ...o });

/** valeurs : nombres, ou [texte, valeur] */
export function ordre(h, valeurs, indice, { decroissant = false, consigne } = {}) {
  const l = h.melange(valeurs.map(v => (Array.isArray(v) ? v : [nb(v), v])));
  const o = l.map((_, i) => i).sort((a, b) => (decroissant ? l[b][1] - l[a][1] : l[a][1] - l[b][1]));
  return { type: 'ordre', consigne: consigne ?? (decroissant ? 'Touche du plus grand au plus petit.' : 'Touche du plus petit au plus grand.'), cartes: l.map(x => x[0]), ordre: o, indice };
}

export function paires(h, consigne, couples, indice) {
  const ordreDroite = h.melange(couples.map((_, i) => i));
  return { type: 'paires', consigne, gauche: couples.map(c => String(c[0])), droite: ordreDroite.map(i => String(couples[i][1])), liens: couples.map((_, i) => ordreDroite.indexOf(i)), indice };
}

export const cible = (consigne, but, nombres, indice, o = {}) =>
  ({ type: 'cible', consigne, cible: but, nombres, indice, ...o });

/** bons et autres : listes de textes */
export function trier(h, consigne, bons, autres, indice) {
  const l = h.melange([...bons.map(t => [t, true]), ...autres.map(t => [t, false])]);
  return { type: 'trier', consigne, cartes: l.map(x => String(x[0])), bons: l.map(x => x[1]), indice };
}

export const peindre = (consigne, forme, parts, but, indice, o = {}) =>
  ({ type: 'peindre', consigne, forme, parts, but, indice, ...o });
export const horloge = (consigne, h, m, pas, indice) => ({ type: 'horloge', consigne, h, m, pas, indice });
export const plan = (consigne, x, y, min, max, indice) => ({ type: 'plan', consigne, x, y, min, max, indice });

/** Vrai si la réponse `r` est bonne. */
export function juger(q, r) {
  switch (q.type) {
    case 'pave': return egaux(lire(r), q.reponse);
    case 'choix': return r === q.bon;
    case 'droite': return egaux(r, q.valeur);
    case 'ordre': return r.length === q.ordre.length && r.every((x, i) => x === q.ordre[i]);
    case 'paires': return q.liens.every((x, i) => r[i] === x);
    case 'cible': return egaux(somme(r), q.cible) && (!q.combien || r.length === q.combien);
    case 'trier': return q.bons.every((b, i) => b === !!r[i]);
    case 'peindre': return r === q.but;
    case 'horloge': return r[0] % 12 === q.h % 12 && r[1] === q.m;
    case 'plan': return r[0] === q.x && r[1] === q.y;
  }
}

/** Une bonne réponse, pour la montrer à l'enfant (et pour les tests). */
export function bonneReponse(q) {
  switch (q.type) {
    case 'pave': return nb(q.reponse);
    case 'choix': return q.bon;
    case 'droite': return q.valeur;
    case 'ordre': return q.ordre;
    case 'paires': return q.liens;
    case 'cible': return trouverSomme(q);
    case 'trier': return q.bons;
    case 'peindre': return q.but;
    case 'horloge': return [q.h, q.m];
    case 'plan': return [q.x, q.y];
  }
}

function trouverSomme({ cible: but, nombres, repetable, combien }) {
  const tries = [...nombres].sort((a, b) => b - a);
  const chercher = (reste, i, pris) => {
    if (egaux(reste, 0)) return !combien || pris.length === combien ? pris : null;
    if (reste < 0 || i >= tries.length || pris.length > 14) return null;
    return chercher(reste - tries[i], repetable ? i : i + 1, [...pris, tries[i]]) ?? chercher(reste, i + 1, pris);
  };
  return chercher(but, 0, []);
}
