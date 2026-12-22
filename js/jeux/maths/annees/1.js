// 1re année : nombres jusqu'à 100, additions et soustractions jusqu'à 20.
import { pave, choix, leurres, cible, trier, ordre } from '../questions.js';
import { OBJETS, PRENOMS, calcul, terme, comparer, surDroite, bonds, enOrdre, relier, couplesUniques } from './communs.js';

const compter = (min, max) => h => {
  const n = h.ent(min, max), [emoji, nom] = h.un(OBJETS);
  return choix(h, `Combien y a-t-il de ${nom} ?`, n, leurres(h, n, [n + 1, n - 1], { min: 1 }), 'Touche chaque image du doigt en comptant.', { visuel: { genre: 'objets', emoji, n } });
};
const trouver = (min, max) => h => {
  const n = h.ent(min, max), [emoji, nom] = h.un(OBJETS), v = k => ({ genre: 'objets', emoji, n: k });
  const autres = leurres(h, n, [n + 1, n - 1], { min: 1 }).map(v);
  return choix(h, `Où y a-t-il ${n} ${nom} ?`, v(n), autres, `Compte jusqu’à ${n}.`);
};
const jetons = (min, max) => h => { const n = h.ent(min, max); return pave('Combien de jetons ?', null, n, 'Une rangée pleine, c’est 5. Une boîte pleine, c’est 10.', { visuel: { genre: 'dix', a: n } }); };

const plus = (min, max, { image = false } = {}) => h => {
  const t = h.ent(min, max), a = h.ent(1, t - 1), b = t - a, v = { genre: 'dix', a, b };
  return calcul(`${a} + ${b} = □`, t, a + b > 10 && a < 10 && b < 10 ? `Fais 10 d’abord : ${a} + ${10 - a}, puis ajoute le reste.` : `Pars de ${Math.max(a, b)} et avance de ${Math.min(a, b)}.`, image ? { visuel: v } : { indiceVisuel: v });
};
const moins = (min, max, { image = false } = {}) => h => {
  const a = h.ent(min, max), b = h.ent(1, Math.min(a - 1, 9)), [emoji] = h.un(OBJETS), v = { genre: 'objets', emoji, n: a, enleves: b };
  return calcul(`${a} − ${b} = □`, a - b, `Pars de ${a} et recule de ${b}.`, image ? { visuel: v } : { indiceVisuel: v });
};
const ami = h => { const a = h.ent(1, 9); return terme(`${a} + □ = 10`, 10 - a, 'Regarde les cases vides de la boîte de dix.', { visuel: { genre: 'dix', a } }); };
const amis = h => { const a = h.ent(1, 9), l = [a, 10 - a]; while (l.length < 6) { const x = h.ent(1, 9); if (!l.includes(x)) l.push(x); } return cible('Choisis 2 nombres qui font 10.', 10, h.melange(l), `${a} va avec ${10 - a}.`, { combien: 2 }); };

const NOMS = ['cercle', 'carré', 'rectangle', 'triangle', 'losange'];
const forme = h => { const nom = h.un(NOMS), couleur = h.un(['rouge', 'bleu', 'jaune', 'vert']); return choix(h, 'Comment s’appelle cette figure ?', nom, h.plusieurs(NOMS.filter(x => x !== nom), 3), nom === 'cercle' ? 'Elle est toute ronde.' : nom === 'triangle' ? 'Compte ses côtés : 3.' : 'Elle a 4 côtés. Regarde leur longueur et leurs coins.', { visuel: { genre: 'forme', nom, couleur } }); };
const cherche = h => { const nom = h.un(NOMS), v = n => ({ genre: 'forme', nom: n, couleur: 'bleu' }); return choix(h, `Où est le ${nom} ?`, v(nom), h.plusieurs(NOMS.filter(x => x !== nom), 3).map(v), nom === 'cercle' ? 'Il est tout rond.' : nom === 'triangle' ? 'Il a 3 côtés.' : nom === 'rectangle' ? 'Il a 4 coins droits, 2 côtés longs et 2 côtés courts.' : nom === 'carré' ? 'Il a 4 côtés pareils et 4 coins droits.' : 'Il a 4 côtés pareils et il est pointu en haut et en bas.'); };
const cotes = h => { const nom = h.un(['carré', 'triangle', 'rectangle', 'losange']); return pave('Combien de côtés a cette figure ?', null, nom === 'triangle' ? 3 : 4, 'Suis le bord avec ton doigt.', { visuel: { genre: 'forme', nom, couleur: 'vert' } }); };
const motif = h => {
  const f = h.plusieurs(['cercle', 'carré', 'triangle', 'losange'], 3), c = h.plusieurs(['rouge', 'bleu', 'jaune', 'vert'], 3), t = [0, 1, 2].map(i => [f[i], c[i]]);
  const regle = h.un([[0, 1], [0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]), n = regle.length === 2 ? 5 : 7;
  const items = Array.from({ length: n }, (_, i) => t[regle[i % regle.length]]), bon = t[regle[n % regle.length]];
  const v = ([nom, couleur]) => ({ genre: 'forme', nom, couleur });
  return choix(h, 'Qu’est-ce qui vient après ?', v(bon), t.filter(x => x !== bon).map(v), 'Dis la suite à voix haute : elle se répète.', { visuel: { genre: 'suite', items: [...items, '?'] } });
};

const blocs = (min, max) => h => { const n = h.ent(min, max), d = Math.floor(n / 10), u = n % 10; return pave('Quel nombre est représenté ?', null, n, 'Une barre vaut 10. Un petit cube vaut 1.', { visuel: { genre: 'blocs', d, u } }); };
const decompose = h => { const d = h.ent(1, 9), u = h.ent(1, 9); return h.oui() ? calcul(`${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} = □`, d * 10 + u, `${d} dizaine${d > 1 ? 's' : ''}, c’est ${d * 10}.`) : calcul(`${d * 10} + ${u} = □`, d * 10 + u, `Compte ${d} dizaine${d > 1 ? 's' : ''}, puis ${u}.`); };
const double = h => { const a = h.ent(2, 10); return calcul(`${a} + ${a} = □`, 2 * a, a > 5 ? `5 + 5 = 10, puis ajoute ${a - 5} + ${a - 5}.` : 'Compte les jetons des deux couleurs.', { indiceVisuel: { genre: 'dix', a, b: a } }); };
const histoire = max => h => {
  const p = h.un(PRENOMS), [emoji, nom] = h.un(OBJETS.slice(0, 2).concat([OBJETS[5]])), a = h.ent(3, max - 4), b = h.ent(1, Math.min(4, a - 1));
  return h.oui()
    ? pave(`${p} a ${a} ${nom}. On lui en donne ${b}. Combien en tout ?`, null, a + b, `On en donne : c’est une addition, ${a} + ${b}.`, { visuel: { genre: 'objets', emoji, groupes: [a, b] } })
    : pave(`${p} a ${a} ${nom} et en mange ${b}. Combien en reste-t-il ?`, null, a - b, `On en enlève : c’est une soustraction, ${a} − ${b}.`, { visuel: { genre: 'objets', emoji, n: a } });
};
const paires1 = max => h => relier(h, couplesUniques(3, () => { const a = h.ent(1, max / 2), b = h.ent(1, max / 2); return [`${a} + ${b}`, a + b]; }), 'Commence par le calcul le plus facile.');

export default [
  { titre: 'Compter jusqu’à 5', lecon: 'Touche chaque objet et compte. Le dernier nombre que tu dis, c’est la réponse.', exemple: { genre: 'objets', emoji: '🍎', n: 3 }, t: 5, jeux: [compter(1, 5), trouver(2, 5)] },
  { titre: 'Compter jusqu’à 10', lecon: 'Une rangée pleine, c’est 5. Pars de 5 et continue.', exemple: { genre: 'dix', a: 7 }, t: 6, jeux: [compter(4, 10), jetons(3, 10), trouver(3, 8)] },
  { titre: 'Plus petit, plus grand', lecon: 'La bouche du signe est grande ouverte vers le plus grand nombre.', exemple: { genre: 'texte', t: '3 < 5' }, t: 6, jeux: [h => { const a = h.ent(1, 10), b = h.oui(0.15) ? a : h.ent(1, 10); return comparer(h, a, b, a, b, 'Le côté ouvert du signe regarde le plus grand.'); }, h => { const [a, b, c] = h.distincts(3, 1, 10), m = Math.max(a, b, c); return choix(h, 'Touche le plus grand nombre.', m, [a, b, c].filter(x => x !== m), 'C’est le dernier qu’on dit quand on compte.'); }] },
  { titre: 'Mettre en ordre', lecon: 'Quand on compte, les nombres sont en ordre : du plus petit au plus grand.', exemple: { genre: 'texte', t: '1   2   3   4   5' }, t: 8, jeux: [h => enOrdre(h, 4, 1, 10, { indice: 'Compte à partir de 1. Lequel dis-tu en premier ?' }), h => { const n = h.ent(1, 8); return h.oui() ? pave('Quel nombre vient juste après ?', `${n}   □`, n + 1, `Compte jusqu’à ${n}, puis dis le suivant.`) : pave('Quel nombre vient juste avant ?', `□   ${n + 1}`, n, `Compte jusqu’à ${n + 1}. Quel nombre dis-tu avant ?`); }] },
  { titre: 'La droite des nombres', lecon: 'Sur la droite, les nombres grandissent vers la droite, un pas à la fois.', exemple: { genre: 'droite', min: 0, max: 10, pas: 1, reperes: 1, marque: 4 }, t: 7, jeux: [h => surDroite(h.ent(1, 9), 0, 10, 1, 5, 'Pars de 0 et compte les pas.'), h => { const v = h.ent(1, 9); return pave('Quel nombre est marqué ?', null, v, 'Pars de 0 et compte les pas.', { visuel: { genre: 'droite', min: 0, max: 10, pas: 1, reperes: 5, marque: v } }); }] },
  { titre: 'Ajouter jusqu’à 5', lecon: 'Ajouter, c’est mettre ensemble. Le signe est +.', exemple: { genre: 'dix', a: 2, b: 1 }, exempleTexte: '2 + 1 = 3', t: 6, jeux: [plus(2, 5, { image: true })] },
  { titre: 'Ajouter jusqu’à 10', lecon: 'Pars du plus grand nombre, puis avance.', exemple: { genre: 'dix', a: 6, b: 2 }, exempleTexte: '6 + 2 = 8', t: 7, jeux: [plus(5, 10, { image: true }), plus(4, 10), paires1(8)] },
  { titre: 'Enlever jusqu’à 5', lecon: 'Enlever, c’est retirer. Le signe est −.', exemple: { genre: 'objets', emoji: '🍎', n: 5, enleves: 2 }, exempleTexte: '5 − 2 = 3', t: 7, jeux: [moins(2, 5, { image: true })] },
  { titre: 'Enlever jusqu’à 10', lecon: 'Pars du grand nombre et recule.', exemple: { genre: 'droite', min: 0, max: 10, pas: 1, reperes: 1, marque: 5 }, exempleTexte: '8 − 3 = 5', t: 8, jeux: [moins(5, 10, { image: true }), moins(5, 10), histoire(9)] },
  { titre: 'Les amis de 10', lecon: 'Deux nombres amis font 10 ensemble.', exemple: { genre: 'dix', a: 7, b: 3 }, exempleTexte: '7 + 3 = 10', t: 8, jeux: [ami, amis] },
  { titre: 'Jusqu’à 20', lecon: '13, c’est 1 dizaine et 3 unités.', exemple: { genre: 'dix', a: 13 }, t: 9, jeux: [jetons(11, 20), blocs(11, 19), h => surDroite(h.ent(11, 19), 10, 20, 1, 5, 'Pars de 10 et compte les pas.')] },
  { titre: 'Les suites', lecon: 'Une suite se répète toujours de la même façon.', exemple: { genre: 'suite', items: [['cercle', 'rouge'], ['carré', 'bleu'], ['cercle', 'rouge'], ['carré', 'bleu']] }, t: 8, jeux: [motif, motif, h => bonds(h, h.ent(1, 12), 1)] },
  { titre: 'Les figures', lecon: 'Le carré a 4 côtés pareils. Le triangle a 3 côtés. Le cercle est rond.', exemple: { genre: 'suite', items: [['cercle', 'rouge'], ['carré', 'bleu'], ['triangle', 'vert'], ['rectangle', 'jaune'], ['losange', 'rose']] }, t: 7, jeux: [forme, cherche, cotes] },
  { titre: 'Les doubles', lecon: 'Un double, c’est deux fois le même nombre.', exemple: { genre: 'dix', a: 6, b: 6 }, exempleTexte: '6 + 6 = 12', t: 8, jeux: [double, double, plus(9, 14)] },
  { titre: 'Ajouter jusqu’à 20', lecon: 'Fais 10 d’abord, puis ajoute le reste.', exemple: { genre: 'dix', a: 8, b: 5 }, exempleTexte: '8 + 5 = 13', t: 10, jeux: [plus(11, 18), paires1(16), histoire(14)] },
  { titre: 'Enlever jusqu’à 20', lecon: 'Recule jusqu’à 10, puis recule encore.', exemple: { genre: 'objets', emoji: '🍪', n: 13, enleves: 5 }, exempleTexte: '13 − 5 = 8', t: 11, jeux: [moins(11, 18), h => { const a = h.ent(2, 9), b = h.ent(2, 9); return terme(`${a} + □ = ${a + b}`, b, `Pars de ${a}. Combien de pas jusqu’à ${a + b} ?`); }, histoire(16)] },
  { titre: 'Jusqu’à 100', lecon: 'Compte les dizaines, puis les unités.', exemple: { genre: 'blocs', d: 3, u: 4 }, exempleTexte: '34', t: 11, jeux: [blocs(21, 69), decompose, h => bonds(h, h.un([0, 10, 20]), h.un([2, 5, 10])), h => ordre(h, h.distincts(4, 11, 99), 'Compare d’abord les dizaines.')] },
];
export { compter, plus, moins, double, blocs, decompose, histoire };
