// 2e année : nombres jusqu'à 1000, additions et soustractions à deux chiffres.
import { pave, choix, leurres, cible, trier, ordre, peindre, horloge } from '../questions.js';
import { NOMS_SOLIDES } from '../dessins.js';
import { nb, OBJETS, PRENOMS, calcul, terme, balance, posee, comparer, surDroite, bonds, enOrdre, relier, couplesUniques } from './communs.js';

const faits = h => {
  const a = h.ent(3, 10), b = h.ent(3, 10);
  return h.oui() ? calcul(`${a} + ${b} = □`, a + b, `Fais 10 d’abord : ${a} + ${10 - a}, puis ajoute le reste.`) : calcul(`${a + b} − ${b} = □`, a, `Cherche : ${b} plus combien donne ${a + b} ?`);
};
const pairesFaits = h => relier(h, couplesUniques(4, () => { const a = h.ent(3, 10), b = h.ent(3, 10); return h.oui() ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]; }), 'Commence par les calculs que tu connais par cœur.');

const pairs = h => { const p = h.oui(), l = h.distincts(12, 1, 60), ok = l.filter(x => (x % 2 === 0) === p).slice(0, 3), non = l.filter(x => (x % 2 === 0) !== p).slice(0, 3); return trier(h, p ? 'Touche tous les nombres pairs.' : 'Touche tous les nombres impairs.', ok.length ? ok : [p ? 8 : 7], non, p ? 'Un nombre pair finit par 0, 2, 4, 6 ou 8.' : 'Un nombre impair finit par 1, 3, 5, 7 ou 9.'); };

/** Addition à deux chiffres, avec ou sans retenue. */
export const plus2 = retenue => h => {
  let a, b;
  do { a = h.ent(12, 79); b = h.ent(11, 99 - a > 11 ? 99 - a : 11); } while (((a % 10) + (b % 10) >= 10) !== retenue || a + b > 99 || b % 10 === 0);
  return calcul(`${a} + ${b} = □`, a + b, retenue ? `Les unités : ${a % 10} + ${b % 10} = ${a % 10 + b % 10}. Écris ${(a % 10 + b % 10) % 10} et retiens 1 dizaine.` : 'Ajoute les unités, puis les dizaines.', { indiceVisuel: posee('+', a, b) });
};
export const moins2 = emprunt => h => {
  let a, b;
  do { a = h.ent(31, 98); b = h.ent(11, a - 5); } while ((a % 10 < b % 10) !== emprunt || b % 10 === 0);
  return calcul(`${a} − ${b} = □`, a - b, emprunt ? `${a % 10} est trop petit pour enlever ${b % 10} : échange 1 dizaine contre 10 unités.` : 'Enlève les unités, puis les dizaines.', { indiceVisuel: posee('−', a, b) });
};
const manque = h => {
  const a = h.ent(3, 15), b = h.ent(2, 12), c = h.ent(1, Math.min(9, a + b - 1));
  return h.un([() => balance(`${a} + □`, `${a + b}`, b, `Pars de ${a}. Combien de pas jusqu’à ${a + b} ?`), () => balance(`${a + b}`, `□ + ${b}`, a, `Enlève ${b} à ${a + b}.`), () => balance(`${a} + ${b}`, `□ + ${c}`, a + b - c, `Le côté gauche vaut ${a + b}. Il faut ${a + b} des deux côtés.`)])();
};
const cent = h => { const c = h.ent(1, 5), d = h.ent(0, 6), u = h.ent(1, 9); return pave('Quel nombre est représenté ?', null, c * 100 + d * 10 + u, 'Une plaque vaut 100, une barre 10, un petit cube 1.', { visuel: { genre: 'blocs', c, d, u } }); };
const position = h => { const n = h.distincts(3, 1, 9), i = h.ent(0, 2), noms = ['centaines', 'dizaines', 'unités']; return choix(h, `Quel est le chiffre des ${noms[i]} ?`, n[i], n.filter((_, j) => j !== i), 'De gauche à droite : centaines, dizaines, unités.', { expr: n.join('') }); };
const recompose = h => { const [c, d, u] = [h.ent(1, 9), h.ent(1, 9), h.ent(1, 9)], p = h.melange([c * 100, d * 10, u]); return calcul(`${p.join(' + ')} = □`, c * 100 + d * 10 + u, 'Place les centaines, les dizaines, puis les unités.'); };

const heure = pas => h => {
  const H = h.ent(1, 12), m = pas * h.ent(0, 60 / pas - 1), t = (a, b) => `${a} h${b ? ` ${String(b).padStart(2, '0')}` : ''}`, suivante = H % 12 + 1;
  const autres = [t(suivante, m), m ? t(H, 0) : t(H, 30), t(m ? (m / 5 || 12) : 12, (H % 12) * 5)].filter(x => x !== t(H, m));
  return choix(h, 'Quelle heure est-il ?', t(H, m), [...new Set(autres)].slice(0, 3), 'La petite aiguille rouge montre l’heure. La grande aiguille bleue montre les minutes.', { visuel: { genre: 'horloge', h: H, m } });
};
const placer = pas => h => { const H = h.ent(1, 12), m = pas * h.ent(0, 60 / pas - 1); return horloge(`Mets l’horloge à ${H} h${m ? ` ${String(m).padStart(2, '0')}` : ''}.`, H, m, pas, m ? `La grande aiguille va sur le ${m / 5 || 12} : ${m} minutes.` : 'La grande aiguille va sur le 12.'); };

const compteSous = h => { const l = h.melange([25, 25, 10, 10, 5, 5, 100]).slice(0, h.ent(3, 4)).sort((a, b) => b - a), t = l.reduce((a, b) => a + b); return pave('Combien de cents en tout ?', '□ ¢', t, 'Commence par la pièce qui vaut le plus. 1 $ = 100 ¢.', { visuel: { genre: 'monnaie', pieces: l } }); };
const payeSous = h => { const p = 5 * h.ent(3, 19), quoi = h.un(['La pomme', 'Le crayon', 'Le ruban', 'L’autocollant']); return cible(`${quoi} coûte ${p} ¢. Donne le montant exact.`, p, [5, 10, 25], 'Commence par les pièces de 25 ¢.', { repetable: true, monnaie: true }); };

const mesurer = h => { const l = h.ent(3, 11); return pave('Quelle est la longueur du crayon ?', '□ cm', l, 'Le crayon commence à 0. Lis le nombre sous sa pointe.', { visuel: { genre: 'regle', longueur: l } }); };
const mesurer2 = h => { const d = h.ent(1, 4), l = h.ent(3, 7); return pave('Attention au départ ! Quelle est la longueur du crayon ?', '□ cm', l, `Le crayon commence à ${d}. Compte les espaces.`, { visuel: { genre: 'regle', longueur: l, debut: d } }); };
const unite = h => { const [q, bon] = h.un([['la longueur d’un crayon', 'cm'], ['la hauteur d’une maison', 'm'], ['la largeur d’une main', 'cm'], ['la longueur d’un autobus', 'm'], ['la hauteur d’un arbre', 'm'], ['la longueur d’une gomme à effacer', 'cm']]); return choix(h, `Pour mesurer ${q}, on utilise…`, bon === 'cm' ? 'le centimètre' : 'le mètre', ['le centimètre', 'le mètre'], 'Un centimètre, c’est la largeur d’un doigt. Un mètre, c’est un grand pas.', { fixe: true }); };

const NOMF = { 2: 'la moitié', 3: 'le tiers', 4: 'le quart' };
const colorie = h => { const p = h.ent(2, 4); return peindre(`Colorie ${NOMF[p]} de la figure.`, h.un(['disque', 'barre']), p, 1, `La figure a ${p} parts pareilles. Colorie 1 part.`); };
const lireF = h => { const p = h.ent(2, 4), v = { genre: 'fraction', forme: h.un(['disque', 'barre']), parts: p, pleines: 1 }; return choix(h, 'Quelle partie est coloriée ?', `{1/${p}}`, [2, 3, 4].filter(x => x !== p).map(x => `{1/${x}}`), 'Compte les parts pareilles : c’est le nombre du bas.', { visuel: v }); };
const moitie = h => { const n = 2 * h.ent(2, 6), [emoji, nom] = h.un(OBJETS); return pave(`Quelle est la moitié de ${n} ${nom} ?`, null, n / 2, 'Partage en 2 groupes pareils.', { visuel: { genre: 'objets', emoji, n } }); };

const INFOS = { cube: 'Toutes ses faces sont des carrés.', cylindre: 'Il a deux faces rondes, comme une boîte de conserve.', boule: 'Elle roule dans tous les sens.', cône: 'Il a une pointe et une face ronde.', 'pyramide à base carrée': 'Ses faces en triangle se rejoignent en pointe.', 'prisme à base rectangulaire': 'Il ressemble à une boîte de céréales.' };
const solide = h => { const nom = h.un(NOMS_SOLIDES); return choix(h, 'Comment s’appelle ce solide ?', nom, h.plusieurs(NOMS_SOLIDES.filter(x => x !== nom), 3), INFOS[nom], { visuel: { genre: 'solide', nom } }); };
const roule = h => { const ronds = ['boule', 'cylindre', 'cône'], nom = h.un(NOMS_SOLIDES); return choix(h, 'Est-ce que ce solide peut rouler ?', ronds.includes(nom) ? 'Oui' : 'Non', ['Oui', 'Non'], 'Un solide roule s’il a une partie courbe.', { fixe: true, visuel: { genre: 'solide', nom } }); };
const devine = h => { const nom = h.un(NOMS_SOLIDES), v = n => ({ genre: 'solide', nom: n }); return choix(h, INFOS[nom], v(nom), h.plusieurs(NOMS_SOLIDES.filter(x => x !== nom), 3).map(v), 'Imagine l’objet dans ta main.'); };

const histoire2 = h => {
  const p = h.un(PRENOMS), a = h.ent(24, 58), b = h.ent(12, 38);
  return h.un([
    () => pave(`À la cabane à sucre, il y a ${a} enfants et ${b} adultes. Combien de personnes en tout ?`, null, a + b, `On met ensemble : ${a} + ${b}.`, { indiceVisuel: posee('+', a, b) }),
    () => pave(`${p} a cueilli ${a + b} bleuets et en a mangé ${b}. Combien en reste-t-il ?`, null, a, `On enlève : ${a + b} − ${b}.`, { indiceVisuel: posee('−', a + b, b) }),
    () => pave(`Une équipe a compté ${a} buts, l’autre ${a + b}. Combien de buts de plus ?`, null, b, `On cherche la différence : ${a + b} − ${a}.`, { indiceVisuel: posee('−', a + b, a) }),
  ])();
};

export default [
  { titre: 'Calculs jusqu’à 20', lecon: 'Une addition aide à faire une soustraction.', exemple: { genre: 'texte', t: '8 + 5 = 13' }, exempleTexte: '13 − 5 = 8', t: 9, jeux: [faits, faits, pairesFaits] },
  { titre: 'Pairs et impairs', lecon: 'Un nombre pair se partage en 2 groupes pareils. Il finit par 0, 2, 4, 6 ou 8.', exemple: { genre: 'objets', emoji: '🍪', groupes: [3, 3] }, exempleTexte: '6 est pair', t: 9, jeux: [pairs, h => { const n = h.ent(5, 99); return choix(h, `${n} est un nombre…`, n % 2 ? 'impair' : 'pair', ['pair', 'impair'], 'Regarde le dernier chiffre.', { fixe: true }); }] },
  { titre: 'Bonds de 2, 5 et 10', lecon: 'Compter par bonds, c’est ajouter toujours le même nombre.', exemple: { genre: 'texte', t: '5   10   15   20' }, t: 9, jeux: [h => bonds(h, h.ent(0, 9) * 2, 2), h => bonds(h, h.ent(1, 12) * 5, 5), h => bonds(h, h.ent(3, 49), 10), h => bonds(h, h.ent(8, 9) * 10, -10)] },
  { titre: 'Additions à 2 chiffres', lecon: 'Ajoute les unités ensemble, puis les dizaines ensemble.', exemple: posee('+', 34, 25), exempleTexte: '34 + 25 = 59', t: 13, jeux: [plus2(false)] },
  { titre: 'Soustractions à 2 chiffres', lecon: 'Enlève les unités, puis les dizaines.', exemple: posee('−', 58, 23), exempleTexte: '58 − 23 = 35', t: 14, jeux: [moins2(false), moins2(false), plus2(false)] },
  { titre: 'La balance', lecon: 'Le signe = veut dire « pareil des deux côtés ».', exemple: { genre: 'balance', gauche: '5 + 3', droite: '8' }, t: 12, jeux: [manque] },
  { titre: 'Additions avec retenue', lecon: 'Quand les unités font 10 ou plus, on retient 1 dizaine.', exemple: posee('+', 37, 25), exempleTexte: '7 + 5 = 12 : écris 2, retiens 1. Total : 62', t: 17, jeux: [plus2(true)] },
  { titre: 'Soustractions avec emprunt', lecon: 'S’il manque des unités, échange 1 dizaine contre 10 unités.', exemple: posee('−', 52, 27), exempleTexte: '12 − 7 = 5, puis 4 − 2 = 2. Réponse : 25', t: 19, jeux: [moins2(true)] },
  { titre: 'Des histoires de nombres', lecon: 'Ensemble ou en tout : on ajoute. Il reste ou de plus : on soustrait.', exemple: { genre: 'texte', t: '+  ou  −' }, t: 24, jeux: [histoire2] },
  { titre: 'L’heure', lecon: 'La petite aiguille montre l’heure. La grande sur le 12 : heure juste. Sur le 6 : et demie.', exemple: { genre: 'horloge', h: 3, m: 30 }, exempleTexte: '3 h 30', t: 11, jeux: [heure(30), placer(30)] },
  { titre: 'Jusqu’à 1000', lecon: '1 centaine, c’est 10 dizaines ou 100 unités.', exemple: { genre: 'blocs', c: 2, d: 3, u: 5 }, exempleTexte: '235', t: 12, jeux: [cent, position, recompose] },
  { titre: 'Comparer jusqu’à 1000', lecon: 'Compare les centaines d’abord, puis les dizaines, puis les unités.', exemple: { genre: 'texte', t: '427 > 419' }, t: 10, jeux: [h => { const a = h.ent(100, 999), b = Math.max(100, Math.min(999, a + h.un([-100, -10, -1, 1, 10, 100, 9, -9]))); return comparer(h, a, b, a, b, 'Compare les centaines, puis les dizaines, puis les unités.'); }, h => enOrdre(h, 4, 100, 999), h => surDroite(10 * h.ent(11, 19), 100, 200, 10, 50, 'Chaque trait vaut 10.')] },
  { titre: 'Les sous', lecon: 'La pièce argentée du caribou vaut 25 ¢. Quatre fois 25 ¢ font 1 $.', exemple: { genre: 'monnaie', pieces: [25, 10, 5] }, exempleTexte: '25 + 10 + 5 = 40 ¢', t: 15, jeux: [compteSous, payeSous] },
  { titre: 'Mesurer en centimètres', lecon: 'Place le début de l’objet sur le 0 et lis le nombre à l’autre bout.', exemple: { genre: 'regle', longueur: 6 }, exempleTexte: '6 cm', t: 9, jeux: [mesurer, mesurer2, unite] },
  { titre: 'Moitié, tiers, quart', lecon: 'Une fraction, c’est une part d’un tout partagé en parts pareilles.', exemple: { genre: 'fraction', parts: 4, pleines: 1 }, exempleTexte: '{1/4}, un quart', t: 9, jeux: [colorie, lireF, moitie] },
  { titre: 'Les solides', lecon: 'Un solide a du volume : on peut le prendre dans ses mains.', exemple: { genre: 'solide', nom: 'cube' }, exempleTexte: 'un cube', t: 9, jeux: [solide, devine, roule] },
  { titre: 'Le grand défi de la forêt', lecon: 'Tu connais déjà tout. Montre ce que tu sais faire !', defi: true, t: 17 },
];
export { heure, placer, ordre, leurres, nb, terme };
