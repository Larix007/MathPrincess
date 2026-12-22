// Fabriques de questions partagées par plusieurs années.
import { nb, somme } from '../outils.js';
import { pave, choix, leurres, droite, ordre, paires } from '../questions.js';

export const PRENOMS = ['Léa', 'Noah', 'Emma', 'Malik', 'Zoé', 'Olivier', 'Inès', 'Tuan', 'Rosalie', 'Samuel'];
export const OBJETS = [['🍎', 'pommes'], ['🍓', 'fraises'], ['🐟', 'poissons'], ['🦆', 'canards'], ['🌷', 'tulipes'], ['🍪', 'biscuits'], ['🐞', 'coccinelles'], ['🍁', 'feuilles']];

export const posee = (op, ...termes) => ({ genre: 'pose', termes, op });
export const estPosable = (a, b) => a > 20 || b > 20;

export const calcul = (expr, reponse, indice, o) => pave('Calcule.', expr, reponse, indice, o);
export const terme = (expr, reponse, indice, o) => pave('Quel nombre manque ?', expr, reponse, indice, o);

/** Balance : a + □ = b + c ou total */
export function balance(gauche, droite_, reponse, indice) {
  return pave('Équilibre la balance.', `${gauche} = ${droite_}`, reponse, indice, { visuel: { genre: 'balance', gauche, droite: droite_ } });
}

export const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
export const comparer = (h, ta, tb, a, b, indice, o) =>
  choix(h, 'Choisis le bon signe.', signe(a, b), ['<', '=', '>'], indice, { fixe: true, expr: `${ta} □ ${tb}`, ...o });

export const surDroite = (v, min, max, pas, reperes, indice, o = {}) =>
  droite(`Place ${o.nom ?? nb(v)} sur la droite.`, min, max, pas, reperes, v, indice, o);

/** Suite de nombres par bonds, avec un trou. */
export function bonds(h, depart, bond, { n = 5, trou = h.ent(2, n - 1) } = {}) {
  const l = Array.from({ length: n }, (_, i) => depart + i * bond);
  return pave('Complète la suite.', l.map((x, i) => (i === trou ? '□' : nb(x))).join('   '), l[trou],
    `On ${bond > 0 ? 'ajoute' : 'enlève'} ${nb(Math.abs(bond))} chaque fois.`);
}

export const relier = (h, couples, indice, consigne = 'Trouve les paires.') => paires(h, consigne, couples, indice);

/** Des couples [texte, valeur] dont toutes les valeurs sont différentes. */
export function couplesUniques(k, faire) {
  const vus = new Map(), textes = new Set();
  for (let i = 0; vus.size < k && i < 500; i++) {
    const [t, v] = faire();
    if (!vus.has(String(v)) && !textes.has(t)) { vus.set(String(v), [t, v]); textes.add(t); }
  }
  return [...vus.values()];
}

export const enOrdre = (h, k, min, max, o = {}) =>
  ordre(h, h.distincts(k, min, max), o.indice ?? 'Compare d’abord les chiffres de gauche.', o);

export function tableFois(h, tables, { max = 10 } = {}) {
  const a = h.un(tables), b = h.ent(2, max), [x, y] = h.oui() ? [a, b] : [b, a];
  const indice = a === 5 || a === 10 || a === 2 ? `Compte par bonds de ${a}.` : a === 9 ? `Calcule 10 × ${b}, puis enlève ${b}.` : a === 4 ? `Double ${b}, puis double encore.` : `Pars de ${a} × ${b - 1} = ${a * (b - 1)}, puis ajoute ${a}.`;
  return calcul(`${x} × ${y} = □`, a * b, indice, b <= 5 && a <= 5 ? { indiceVisuel: { genre: 'objets', emoji: '🍪', groupes: Array(b).fill(a) } } : {});
}
export function tableDivise(h, tables, { max = 10 } = {}) {
  const a = h.un(tables), b = h.ent(2, max);
  return calcul(`${a * b} ÷ ${a} = □`, b, `Cherche : ${a} fois combien donne ${a * b} ?`);
}
export const pairesFois = (h, tables, k = 4) =>
  relier(h, couplesUniques(k, () => { const a = h.un(tables), b = h.ent(2, 9); return [`${a} × ${b}`, a * b]; }), 'Commence par les calculs que tu connais par cœur.');

export const moyenne = l => somme(l) / l.length;
export { nb, leurres };
