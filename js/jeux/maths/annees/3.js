// 3e année : multiplication et division, nombres jusqu'à 10 000, fractions, périmètre, angles.
import { pave, choix, leurres, trier, peindre } from '../questions.js';
import { nb, OBJETS, PRENOMS, calcul, terme, posee, comparer, surDroite, bonds, enOrdre, relier, tableFois, tableDivise, pairesFois, couplesUniques } from './communs.js';
import { heure, placer } from './2.js';

const groupes = h => { const g = h.ent(2, 5), n = h.ent(g === 2 ? 3 : 2, 5), [emoji] = h.un(OBJETS); return h.oui()
  ? calcul(`${g} × ${n} = □`, g * n, `${g} groupes de ${n} : ${Array(g).fill(n).join(' + ')}.`, { visuel: { genre: 'objets', emoji, groupes: Array(g).fill(n) } })
  : choix(h, 'Quel calcul va avec l’image ?', `${g} × ${n}`, [`${g} + ${n}`, `${g} × ${n + 1}`, `${g + 1} × ${n}`], `Il y a ${g} groupes. Combien d’objets dans chacun ?`, { visuel: { genre: 'objets', emoji, groupes: Array(g).fill(n) } }); };
const repetee = h => { const g = h.ent(2, 5), n = h.ent(2, 6); return terme(`${Array(g).fill(n).join(' + ')} = □ × ${n}`, g, `Combien de fois vois-tu le ${n} ?`); };
const partage = h => { const g = h.ent(2, 5), n = h.ent(2, 5), [emoji, nom] = h.un([OBJETS[0], OBJETS[1], OBJETS[5]]); return pave(`Partage ${g * n} ${nom} entre ${g} enfants. Combien chacun ?`, `${g * n} ÷ ${g} = □`, n, `Donne 1 à chaque enfant, puis recommence. ${g} fois combien donne ${g * n} ?`, { visuel: { genre: 'objets', emoji, n: g * n } }); };
const bonsMultiples = h => { const a = h.un([2, 3, 4, 5, 10]), ok = h.distincts(3, 2, 10).map(x => x * a), non = []; while (non.length < 3) { const x = h.ent(5, a * 10); if (x % a && !non.includes(x)) non.push(x); } return trier(h, `Touche les nombres de la table de ${a}.`, ok, non, `Compte par bonds de ${a}.`); };

const mille = h => { const [m, c, d, u] = [h.ent(1, 3), h.ent(0, 4), h.ent(0, 4), h.ent(1, 6)]; return pave('Quel nombre est représenté ?', null, m * 1000 + c * 100 + d * 10 + u, 'Le gros cube vaut 1000, la plaque 100, la barre 10, le petit cube 1.', { visuel: { genre: 'blocs', m, c, d, u } }); };
/** « Que vaut le 7 dans 4 725 ? » pour des nombres de `k` chiffres. */
export const valeurChiffre = k => h => {
  const ch = h.plusieurs([1, 2, 3, 4, 5, 6, 7, 8, 9], k), n = Number(ch.join('')), i = h.ent(0, k - 2), p = 10 ** (k - 1 - i);
  return choix(h, `Que vaut le ${ch[i]} dans ce nombre ?`, ch[i] * p, [ch[i] * p / 10, ch[i] * p * 10, ch[i] === 1 || p === 10 ? ch[i] * p * 100 : ch[i]], 'Compte les chiffres qui le suivent : chacun ajoute un zéro.', { expr: nb(n) });
};
export const enChiffres = k => h => {
  const ch = Array.from({ length: k }, (_, i) => (i ? h.ent(0, 9) : h.ent(1, 9))), p = ch.map((c, i) => c * 10 ** (k - 1 - i)), n = p.reduce((a, b) => a + b);
  return calcul(`${p.filter(Boolean).map(nb).join(' + ')} = □`, n, 'Un rang absent s’écrit 0.');
};
export const voisins = (min, max, ecarts) => h => { const a = h.ent(min, max), b = Math.max(min, Math.min(max, a + h.un(ecarts) * h.un([-1, 1]))); return comparer(h, nb(a), nb(b), a, b, 'Compare les chiffres un par un, à partir de la gauche.'); };

export const plusN = (min, max) => h => { const a = h.ent(min, max), b = h.ent(min, max); return calcul(`${nb(a)} + ${nb(b)} = □`, a + b, 'Pose l’opération. Commence par les unités et pense aux retenues.', { indiceVisuel: posee('+', a, b) }); };
export const moinsN = (min, max) => h => { const a = h.ent(Math.round(min + (max - min) / 2), max), b = h.ent(min, a - 10); return calcul(`${nb(a)} − ${nb(b)} = □`, a - b, 'Pose l’opération. Commence par les unités et pense aux échanges.', { indiceVisuel: posee('−', a, b) }); };

const NOMP = { 2: 'demi', 3: 'tiers', 4: 'quarts', 5: 'cinquièmes', 6: 'sixièmes', 8: 'huitièmes' };
const lireFraction = h => { const p = h.un([3, 4, 5, 6, 8]), n = h.ent(1, p - 1); return choix(h, 'Quelle fraction est coloriée ?', `{${n}/${p}}`, [...new Set([`{${p - n}/${p}}`, `{${n}/${p + 1}}`, `{${p}/${n}}`, `{${n + 1}/${p + 1}}`])].filter(x => x !== `{${n}/${p}}`).slice(0, 3), 'En bas : toutes les parts. En haut : les parts coloriées.', { visuel: { genre: 'fraction', forme: h.un(['disque', 'barre']), parts: p, pleines: n } }); };
export const colorier = h => { const p = h.un([3, 4, 5, 6, 8]), n = h.ent(2, p - 1); return peindre(`Colorie {${n}/${p}} de la figure.`, h.un(['disque', 'barre']), p, n, `La figure a ${p} parts. Colories-en ${n}.`); };
const motsFraction = h => { const p = h.un([3, 4, 5, 6, 8]), n = h.ent(2, p - 1); return pave(`Écris « ${n} ${NOMP[p]} » en fraction.`, `{□/${p}}`, n, 'Le nombre du haut compte les parts qu’on prend.'); };

export const perimetreR = (min, max, unite = 'cm') => h => { const l = h.ent(min + 2, max), H = h.ent(min, l); return pave('Quel est le périmètre ?', `□ ${unite}`, 2 * (l + H), `Fais le tour : ${l} + ${H} + ${l} + ${H}.`, { visuel: { genre: 'rectangle', l, h: H, unite } }); };
const perimetreT = h => { const a = h.ent(5, 12), b = h.ent(5, 12), c = h.ent(Math.max(5, Math.abs(a - b) + 1), Math.min(12, a + b - 1)); return pave('Quel est le périmètre ?', '□ cm', a + b + c, `Fais le tour : ${a} + ${b} + ${c}.`, { visuel: { genre: 'triangle', a, b, c } }); };
const cloture = h => { const c = h.ent(3, 12); return pave(`Un jardin carré a des côtés de ${c} m. Quelle longueur de clôture faut-il pour en faire le tour ?`, '□ m', 4 * c, `Un carré a 4 côtés pareils : 4 × ${c}.`); };

const TYPES = ['droit', 'aigu', 'obtus'];
const angle = h => { const t = h.un(TYPES), deg = t === 'droit' ? 90 : t === 'aigu' ? h.ent(25, 70) : h.ent(112, 155); return choix(h, 'Quelle sorte d’angle est-ce ?', t, TYPES, 'Compare avec le coin d’une feuille : c’est un angle droit. Aigu : plus fermé. Obtus : plus ouvert.', { fixe: true, visuel: { genre: 'angle', deg } }); };
const chercheAngle = h => { const t = h.un(TYPES), v = { droit: 90, aigu: h.ent(25, 65), obtus: h.ent(115, 150) }; const o = x => ({ genre: 'angle', deg: v[x] }); return choix(h, `Où est l’angle ${t} ?`, o(t), TYPES.filter(x => x !== t).map(o), 'L’angle droit est comme le coin d’une feuille.'); };
const quadri = h => { const [q, bon, visuel] = h.un([['Combien d’angles droits a un rectangle ?', 4, 'rectangle'], ['Combien d’angles droits a un carré ?', 4, 'carré'], ['Combien d’angles droits a ce triangle ?', 1, 'triangle rectangle']]); return pave(q, null, bon, 'Vérifie chaque coin avec le coin d’une feuille.', { visuel: { genre: 'forme', nom: visuel } }); };

const SUJETS = [['Nos fruits préférés', ['Pomme', 'Banane', 'Fraise', 'Raisin']], ['Nos sports préférés', ['Hockey', 'Soccer', 'Natation', 'Danse']], ['Nos animaux', ['Chat', 'Chien', 'Poisson', 'Lapin']]];
const diagramme = h => {
  const [titre, noms] = h.un(SUJETS), pas = h.un([2, 5]), v = h.distincts(4, 1, 7).map(x => x * pas), visuel = { genre: 'bandes', titre, noms, valeurs: v, pas }, [i, j] = h.plusieurs([0, 1, 2, 3], 2).sort((a, b) => v[b] - v[a]), max = Math.max(...v);
  return h.un([
    () => pave(`Combien d’élèves ont choisi « ${noms[i]} » ?`, null, v[i], 'Suis le haut de la bande jusqu’au nombre à gauche.', { visuel }),
    () => pave(`Combien d’élèves de plus pour « ${noms[i]} » que pour « ${noms[j]} » ?`, null, v[i] - v[j], `Lis les deux bandes, puis soustrais : ${v[i]} − ${v[j]}.`, { visuel }),
    () => choix(h, 'Quel est le choix le plus populaire ?', noms[v.indexOf(max)], noms.filter((_, k) => v[k] !== max), 'C’est la bande la plus haute.', { visuel }),
  ])();
};

const histoire3 = h => { const p = h.un(PRENOMS), g = h.ent(3, 6), n = h.ent(3, 9); return h.un([
  () => pave(`${p} achète ${g} boîtes de ${n} crayons. Combien de crayons en tout ?`, null, g * n, `${g} groupes de ${n} : c’est une multiplication.`),
  () => pave(`On place ${g * n} élèves en ${g} équipes égales. Combien d’élèves par équipe ?`, null, n, `On partage : ${g * n} ÷ ${g}.`),
  () => pave(`Un traîneau a ${g} rangées de ${n} places. ${n - 1} places sont vides. Combien de places sont prises ?`, null, g * n - n + 1, `D’abord ${g} × ${n}, puis enlève ${n - 1}.`),
])(); };

const hasardMots = h => { const [q, bon] = h.un([['Demain, un caribou va conduire l’autobus.', 'impossible'], ['Après lundi, ce sera mardi.', 'certain'], ['Il va neiger cette semaine.', 'possible'], ['Avec un dé ordinaire, j’obtiens 7.', 'impossible'], ['Avec un dé ordinaire, j’obtiens 4.', 'possible'], ['Avec un dé ordinaire, j’obtiens moins de 7.', 'certain'], ['Je lance une pièce et j’obtiens pile.', 'possible'], ['Un glaçon laissé au soleil l’été va fondre.', 'certain']]); return choix(h, q, bon, ['impossible', 'possible', 'certain'], 'Impossible : jamais. Certain : toujours. Possible : peut-être.', { fixe: true }); };
const sac = h => { const [a, b] = h.plusieurs(['rouge', 'bleu', 'jaune', 'vert'], 2), n = h.ent(1, 3), m = h.ent(4, 6), plus = h.oui(); return choix(h, `Je pige sans regarder. Quelle couleur est la ${plus ? 'plus' : 'moins'} probable ?`, plus ? b : a, [plus ? a : b, 'pareil'], 'Compte les billes de chaque couleur.', { visuel: { genre: 'sac', billes: h.melange([...Array(n).fill(a), ...Array(m).fill(b)]) } }); };

export default [
  { titre: 'Des groupes pareils', lecon: 'Multiplier, c’est compter des groupes pareils. 3 × 4, c’est 3 groupes de 4.', exemple: { genre: 'objets', emoji: '🍓', groupes: [4, 4, 4] }, exempleTexte: '3 × 4 = 12', t: 11, jeux: [groupes, groupes, repetee] },
  { titre: 'Tables de 2, 5 et 10', lecon: 'Compte par bonds de 2, de 5 ou de 10.', exemple: { genre: 'texte', t: '5   10   15   20' }, exempleTexte: '4 × 5 = 20', t: 9, jeux: [h => tableFois(h, [2, 5, 10]), h => tableFois(h, [2, 5, 10]), h => pairesFois(h, [2, 5, 10])] },
  { titre: 'Tables de 3 et 4', lecon: 'Pour multiplier par 4, double, puis double encore.', exemple: { genre: 'objets', emoji: '🐟', groupes: [3, 3, 3, 3] }, exempleTexte: '4 × 3 = 12', t: 10, jeux: [h => tableFois(h, [3, 4]), h => tableFois(h, [3, 4]), h => pairesFois(h, [3, 4]), bonsMultiples] },
  { titre: 'Partager', lecon: 'Diviser, c’est partager en groupes pareils.', exemple: { genre: 'objets', emoji: '🍪', groupes: [4, 4, 4] }, exempleTexte: '12 ÷ 3 = 4', t: 12, jeux: [partage, h => tableDivise(h, [2, 3, 4, 5, 10])] },
  { titre: 'Jusqu’à 10 000', lecon: '1 millier, c’est 10 centaines.', exemple: { genre: 'blocs', m: 2, c: 1, d: 3, u: 4 }, exempleTexte: '2 134', t: 12, jeux: [mille, valeurChiffre(4), enChiffres(4), h => enOrdre(h, 4, 1000, 9999)] },
  { titre: 'Additions à 3 chiffres', lecon: 'Aligne les unités, les dizaines et les centaines.', exemple: posee('+', 358, 274), exempleTexte: '358 + 274 = 632', t: 23, jeux: [plusN(125, 495)] },
  { titre: 'Soustractions à 3 chiffres', lecon: 'S’il en manque, échange 1 dizaine contre 10 unités, ou 1 centaine contre 10 dizaines.', exemple: posee('−', 542, 267), exempleTexte: '542 − 267 = 275', t: 25, jeux: [moinsN(115, 980)] },
  { titre: 'Tables de 6 et 7', lecon: 'Pars d’un calcul connu. 6 × 7, c’est 5 × 7 plus encore 7.', exemple: { genre: 'texte', t: '5 × 7 + 7 = 42' }, exempleTexte: '6 × 7 = 42', t: 11, jeux: [h => tableFois(h, [6, 7]), h => tableFois(h, [6, 7]), h => pairesFois(h, [6, 7])] },
  { titre: 'Tables de 8 et 9', lecon: 'Pour multiplier par 9, multiplie par 10, puis enlève un groupe.', exemple: { genre: 'texte', t: '10 × 6 − 6 = 54' }, exempleTexte: '9 × 6 = 54', t: 12, jeux: [h => tableFois(h, [8, 9]), h => tableFois(h, [8, 9]), h => pairesFois(h, [8, 9])] },
  { titre: 'L’heure à 5 minutes', lecon: 'Entre deux nombres, la grande aiguille avance de 5 minutes.', exemple: { genre: 'horloge', h: 4, m: 20 }, exempleTexte: '4 h 20', t: 13, jeux: [heure(5), placer(5)] },
  { titre: 'Les fractions', lecon: 'En bas, le nombre de parts. En haut, les parts qu’on prend.', exemple: { genre: 'fraction', parts: 4, pleines: 3 }, exempleTexte: '{3/4}, trois quarts', t: 10, jeux: [lireFraction, colorier, motsFraction] },
  { titre: 'Le périmètre', lecon: 'Le périmètre, c’est la longueur du tour.', exemple: { genre: 'rectangle', l: 6, h: 3 }, exempleTexte: '6 + 3 + 6 + 3 = 18 cm', t: 15, jeux: [perimetreR(2, 12), perimetreT, cloture] },
  { titre: 'Les angles', lecon: 'L’angle droit est comme le coin d’une feuille. Aigu : plus fermé. Obtus : plus ouvert.', exemple: { genre: 'angle', deg: 90 }, exempleTexte: 'un angle droit', t: 8, jeux: [angle, chercheAngle, quadri] },
  { titre: 'Les diagrammes', lecon: 'La hauteur de la bande donne le nombre. Lis-le à gauche.', exemple: { genre: 'bandes', titre: 'Nos animaux', noms: ['Chat', 'Chien', 'Lapin'], valeurs: [8, 6, 4], pas: 2 }, t: 14, jeux: [diagramme] },
  { titre: 'Hasard et histoires', lecon: 'Ce qui arrive toujours est certain. Ce qui n’arrive jamais est impossible.', exemple: { genre: 'sac', billes: ['rouge', 'rouge', 'bleu', 'rouge', 'rouge'] }, exempleTexte: 'Rouge est plus probable', t: 15, jeux: [hasardMots, sac, histoire3] },
  { titre: 'Le grand défi du lac', lecon: 'Tu connais déjà tout. Montre ce que tu sais faire !', defi: true, t: 18 },
];
export { bonsMultiples };
