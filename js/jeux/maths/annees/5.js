// 5e année : nombres jusqu'à 1 000 000, divisibilité, fractions équivalentes, millièmes, entiers négatifs, angles, durées.
import { pave, choix, leurres, ordre, trier, peindre } from '../questions.js';
import { pgcd, premier, dec, somme } from '../outils.js';
import { nb, PRENOMS, calcul, terme, posee, comparer, surDroite, enOrdre, relier } from './communs.js';
import { valeurChiffre, enChiffres, voisins } from './3.js';
import { arrondir, plusD, toucherP, lireP } from './4.js';

export const fois2 = (min, max) => h => { const a = h.ent(min, max), b = h.ent(12, 69), d = Math.floor(b / 10) * 10, u = b % 10; return calcul(`${a} × ${b} = □`, a * b, u ? `${a} × ${u} = ${nb(a * u)} et ${a} × ${d} = ${nb(a * d)}. Additionne.` : `Calcule ${a} × ${d / 10}, puis multiplie par 10.`, { indiceVisuel: posee('×', a, b) }); };
const reste = h => { const b = h.ent(3, 9), q = h.ent(6, 40), r = h.ent(1, b - 1), a = b * q + r; return h.oui() ? pave(`Quel est le reste de ${a} ÷ ${b} ?`, null, r, `Le plus grand multiple de ${b} sans dépasser ${a}, c’est ${b * q}.`) : pave('Trouve le quotient.', `${a} ÷ ${b} = □ reste ${r}`, q, `Enlève le reste : ${a - r} ÷ ${b}.`); };
const boites = h => { const b = h.ent(4, 8), q = h.ent(6, 15), r = h.ent(1, b - 1); return pave(`On range ${b * q + r} muffins dans des boîtes de ${b}. Combien de boîtes faut-il pour tout ranger ?`, null, q + 1, `${b} × ${q} = ${b * q}. Il reste ${r} muffin${r > 1 ? 's' : ''} à ranger aussi.`); };

const equivalente = h => { const d = h.ent(2, 8), n = h.ent(1, d - 1), k = h.ent(2, 6); return h.oui() ? terme(`{${n}/${d}} = {□/${d * k}}`, n * k, `${d} × ${k} = ${d * k}. Fais pareil en haut : ${n} × ${k}.`) : terme(`{${n * k}/${d * k}} = {${n}/□}`, d, `${n * k} ÷ ${k} = ${n}. Fais pareil en bas : ${d * k} ÷ ${k}.`); };
const colorieE = h => { const d = h.un([2, 3, 4, 5]), n = h.ent(1, d - 1), k = h.ent(2, d > 3 ? 2 : 3); return peindre(`Colorie {${n}/${d}} de la figure.`, h.un(['disque', 'barre']), d * k, n * k, `{${n}/${d}} = {${n * k}/${d * k}} : colorie ${n * k} parts.`); };
const REDUITES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]];
const pairesE = h => relier(h, h.plusieurs(REDUITES, 4).map(([n, d]) => { const k = h.ent(2, 5); return [`{${n}/${d}}`, `{${n * k}/${d * k}}`]; }), 'Multiplie le haut et le bas par le même nombre.');
const compE = h => { const d = h.un([2, 3, 4, 5]), k = h.ent(2, 4), a = h.ent(1, d - 1), b = h.ent(1, d * k - 1); return comparer(h, `{${a}/${d}}`, `{${b}/${d * k}}`, a * k, b, `{${a}/${d}} = {${a * k}/${d * k}}. Compare maintenant.`); };
const ordreE = h => { const l = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [5, 12], [7, 12], [11, 12]]; return ordre(h, h.plusieurs(l, 4).map(([a, b]) => [`{${a}/${b}}`, a * 12 / b]), 'Mets-les toutes sur 12.'); };

const triP = h => { const l = h.melange(Array.from({ length: 48 }, (_, i) => i + 2)); const ok = l.filter(premier).slice(0, h.ent(2, 4)); return trier(h, 'Touche tous les nombres premiers.', ok, l.filter(x => !premier(x) && x % 10).slice(0, 6 - ok.length), 'Un nombre premier se divise seulement par 1 et par lui-même.'); };
const estP = h => { const p = h.oui(), n = h.un(Array.from({ length: 60 }, (_, i) => i + 2).filter(x => premier(x) === p && (p || x % 2))) ?? 9; return choix(h, `${n} est un nombre…`, p ? 'premier' : 'composé', ['premier', 'composé'], 'Essaie de le diviser par 2, 3, 5 et 7.', { fixe: true }); };
const diviseurs = h => { const n = h.un([12, 16, 18, 20, 24, 28, 30, 36, 40]), ok = [], non = []; for (let i = 2; i < n; i++) (n % i ? non : ok).push(i); return trier(h, `Touche les diviseurs de ${n}.`, h.plusieurs(ok, 3), h.plusieurs(non.filter(x => x < 15), 3), `Un diviseur partage ${n} sans reste.`); };
const REGLES = { 2: 'Il finit par 0, 2, 4, 6 ou 8.', 3: 'La somme de ses chiffres se divise par 3.', 4: 'Ses deux derniers chiffres se divisent par 4.', 5: 'Il finit par 0 ou 5.', 6: 'Il se divise par 2 et par 3.', 9: 'La somme de ses chiffres se divise par 9.', 10: 'Il finit par 0.' };
const divisible = h => { const d = h.un([2, 3, 4, 5, 6, 9, 10]), ok = new Set(), non = new Set(); while (ok.size < 3) ok.add(d * h.ent(Math.ceil(100 / d), Math.floor(990 / d))); while (non.size < 3) { const x = h.ent(101, 989); if (x % d) non.add(x); } return trier(h, `Touche les nombres divisibles par ${d}.`, [...ok], [...non], REGLES[d]); };

const plusMeme = h => { const d = h.ent(5, 12), a = h.ent(1, d - 2), b = h.ent(1, d - 1 - a); return h.oui() ? calcul(`{${a}/${d}} + {${b}/${d}} = {□/${d}}`, a + b, `Les parts sont pareilles : ajoute les nombres du haut, ${a} + ${b}.`) : calcul(`{${a + b}/${d}} − {${b}/${d}} = {□/${d}}`, a, `Les parts sont pareilles : ${a + b} − ${b}.`); };
const complement = h => { const d = h.ent(3, 12), a = h.ent(1, d - 1); return terme(`{${a}/${d}} + {□/${d}} = 1`, d - a, `Un tout, c’est {${d}/${d}}.`); };

const milliemes = h => { const e = h.ent(0, 9), n = h.ent(1, 999), t = dec(e + n / 1000, 3); return choix(h, 'Quel nombre est-ce ?', t, [...new Set([dec(e + n / 100, 2), dec(e + (n % 100) / 1000 + 0.1, 3), `${e},${String(n).padStart(4, '0')}`, dec(e + n / 1000 + 0.01, 3)])].filter(x => x !== t).slice(0, 3), 'Les millièmes occupent 3 places après la virgule.', { expr: `${e} et {${n}/1000}` }); };
const ordreM = h => { const e = h.ent(0, 9); return ordre(h, h.distincts(4, 1, 999).map(n => [nb(e + n / 1000), n]), 'Mets trois chiffres après la virgule partout, puis compare.'); };
const parDixD = h => { const p = h.un([10, 100, 1000]), k = h.un([10, 100]), a = h.ent(11, 989), z = Math.log10(p); return h.oui() ? calcul(`${nb(a / k)} × ${nb(p)} = □`, a * p / k, `La virgule avance de ${z} rang${z > 1 ? 's' : ''} vers la droite.`, { virgule: true }) : calcul(`${nb(a)} ÷ ${nb(p)} = □`, a / p, `La virgule recule de ${z} rang${z > 1 ? 's' : ''} vers la gauche.`, { virgule: true }); };

const deNombre = h => { const d = h.ent(3, 8), n = h.ent(2, d - 1), k = h.ent(3, 12); return pave(`Combien font {${n}/${d}} de ${d * k} ?`, null, n * k, `{1/${d}} de ${d * k}, c’est ${k}. Prends ${n} fois ${k}.`); };
const classe = h => { const d = h.un([3, 4, 5]), n = h.ent(2, d - 1), k = h.ent(4, 7), p = h.un(PRENOMS); return pave(`Dans la classe, il y a ${d * k} élèves. {${n}/${d}} jouent au hockey. Combien d’élèves jouent au hockey ?`, null, n * k, `Partage ${d * k} en ${d}, puis prends ${n} parts.`); };

/** Un thermomètre de 20 degrés autour de la température : les traits restent lisibles sur un téléphone. */
const thermometre = v => ({ genre: 'thermo', v, min: v < 0 ? -15 : -5, max: v < 0 ? 5 : 15 });
const thermo = h => { const v = h.ent(-14, 14); return pave('Quelle température fait-il ?', '□ °C', v, v < 0 ? 'Sous zéro, on met le signe −. Compte les degrés à partir de 0.' : 'Compte les degrés à partir de 0.', { negatif: true, visuel: thermometre(v) }); };
const monte = h => { const a = h.ent(-15, 5), b = h.ent(3, 14); return h.oui() ? pave(`Il fait ${nb(a)} °C. La température monte de ${b} degrés. Combien fait-il ?`, '□ °C', a + b, 'Pars de la température et avance vers la droite sur le thermomètre.', { negatif: true, indiceVisuel: { genre: 'thermo', v: a } }) : pave(`Il fait ${nb(a)} °C. La température baisse de ${Math.min(b, a + 20) || 1} degrés. Combien fait-il ?`, '□ °C', a - (Math.min(b, a + 20) || 1), 'Pars de la température et recule vers la gauche sur le thermomètre.', { negatif: true, indiceVisuel: { genre: 'thermo', v: a } }); };
const entiersD = h => surDroite(h.ent(-9, 9) || -3, -10, 10, 1, 5, 'Les nombres négatifs sont à gauche de 0.');
const ordreN = h => ordre(h, h.distincts(4, -20, 12), 'Plus un nombre négatif est loin de 0, plus il est petit.');

const mesureA = h => { const deg = 10 * h.un([2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16]); return pave('Combien de degrés mesure cet angle ?', '□ °', deg, 'Pars du 0 à droite et lis le nombre sous l’autre côté. Un petit trait vaut 10.', { visuel: { genre: 'angle', deg, rapporteur: true } }); };
const estimeA = h => { const deg = h.un([30, 60, 90, 120, 150]); return choix(h, 'Estime la mesure de cet angle.', `${deg}°`, [30, 60, 90, 120, 150].filter(x => x !== deg).sort((a, b) => Math.abs(b - deg) - Math.abs(a - deg)).slice(0, 3).map(x => `${x}°`), 'Compare avec un angle droit : 90°.', { visuel: { genre: 'angle', deg } }); };
const complementA = h => { const a = 5 * h.ent(3, 15); return pave(`Un angle droit est coupé en deux parties. Une partie mesure ${a}°. Combien mesure l’autre ?`, '□ °', 90 - a, `Un angle droit mesure 90° : 90 − ${a}.`); };

const heureTexte = t => `${Math.floor(t / 60) % 24} h${t % 60 ? ` ${String(t % 60).padStart(2, '0')}` : ''}`;
const duree = h => { const a = 5 * h.ent(97, 190), d = 5 * h.ent(5, 23), q = h.un(['Le film', 'La partie de soccer', 'Le spectacle']); return pave(`${q} commence à ${heureTexte(a)} et finit à ${heureTexte(a + d)}. Combien de minutes dure l’activité ?`, '□ min', d, `Avance jusqu’à l’heure suivante, puis continue. 1 h = 60 min.`); };
const convT = h => { const [g, p, f] = h.un([['h', 'min', 60], ['min', 's', 60], ['jours', 'h', 24]]), n = h.ent(2, g === 'jours' ? 5 : 9); return h.oui() ? pave('Convertis.', `${n} ${g} = □ ${p}`, n * f, `${g === 'jours' ? '1 jour' : `1 ${g}`} = ${f} ${p}.`) : pave('Convertis.', `${n * f} ${p} = □ ${g}`, n, `${f} ${p} = ${g === 'jours' ? '1 jour' : `1 ${g}`}.`); };
const convT2 = h => { const a = h.ent(1, 4), b = 5 * h.ent(1, 11); return pave('Convertis.', `${a} h ${b} min = □ min`, a * 60 + b, `${a} h = ${a * 60} min. Ajoute ${b}.`); };

const probaR = h => { const n = h.un([4, 5, 6, 8]), k = h.ent(1, n - 1), [a, b, c] = h.plusieurs(['rouge', 'bleu', 'jaune', 'vert'], 3), s = h.melange([...Array(k).fill(a), ...Array.from({ length: n - k }, (_, i) => (i % 2 ? b : c))]); return choix(h, `Quelle est la probabilité d’obtenir ${a} ?`, `{${k}/${n}}`, [...new Set([`{${n - k}/${n}}`, `{1/${k + 1}}`, `{${k}/${n + 1}}`, `{${Math.min(n, k + 1)}/${n}}`])].filter(x => { const [p, q] = x.slice(1, -1).split('/'); return p / q !== k / n; }).slice(0, 3), `Il y a ${n} secteurs pareils. Compte les secteurs « ${a} ».`, { visuel: { genre: 'roulette', secteurs: s } }); };
const probaD = h => { const [q, k] = h.un([['un nombre pair', 3], ['un 5', 1], ['plus que 4', 2], ['moins que 6', 5], ['un nombre de 1 à 4', 4]]); return pave(`Je lance un dé à 6 faces. Quelle est la probabilité d’obtenir ${q} ?`, '{□/6}', k, 'Compte les faces qui conviennent parmi 1, 2, 3, 4, 5, 6.'); };
const arbre = h => { const a = h.ent(2, 5), b = h.ent(2, 4); return pave(`J’ai ${a} chandails et ${b} pantalons. Combien d’ensembles différents puis-je faire ?`, null, a * b, `Chaque chandail va avec ${b} pantalons : ${a} × ${b}.`); };

const M = 1e6;
export default [
  { titre: 'Jusqu’à 1 000 000', lecon: 'Lis les milliers d’abord : 325 400, c’est 325 mille 400.', exemple: { genre: 'texte', t: '325 400' }, exempleTexte: '300 000 + 25 000 + 400', t: 13, jeux: [valeurChiffre(6), enChiffres(6), voisins(100000, 999999, [1, 10, 100, 1000, 10000, 90000]), arrondir([1000, 10000, 100000], M - 100001)] },
  { titre: 'Multiplier par 2 chiffres', lecon: 'Multiplie par les unités, puis par les dizaines, et additionne.', exemple: posee('×', 46, 23), exempleTexte: '46 × 3 = 138 et 46 × 20 = 920. Total : 1 058', t: 45, jeux: [fois2(12, 98), fois2(12, 98), fois2(105, 320)] },
  { titre: 'Diviser avec un reste', lecon: 'Le reste est toujours plus petit que le diviseur.', exemple: { genre: 'texte', t: '17 ÷ 5 = 3 reste 2' }, exempleTexte: '5 × 3 = 15, il reste 2', t: 22, jeux: [reste, reste, boites] },
  { titre: 'Fractions équivalentes', lecon: 'Multiplie le haut et le bas par le même nombre : la fraction garde sa valeur.', exemple: { genre: 'fraction', forme: 'barre', parts: 6, pleines: 3 }, exempleTexte: '{1/2} = {3/6}', t: 12, jeux: [equivalente, colorieE, pairesE] },
  { titre: 'Ordonner des fractions', lecon: 'Mets les fractions sur le même nombre du bas, puis compare.', exemple: { genre: 'texte', t: '{2/3} = {4/6}' }, exempleTexte: 'donc {2/3} < {5/6}', t: 16, jeux: [compE, compE, ordreE] },
  { titre: 'Nombres premiers', lecon: 'Un nombre premier a exactement 2 diviseurs : 1 et lui-même.', exemple: { genre: 'texte', t: '2   3   5   7   11' }, t: 13, jeux: [triP, estP, diviseurs] },
  { titre: 'La divisibilité', lecon: 'Pour 3 et 9, additionne les chiffres du nombre.', exemple: { genre: 'texte', t: '471 : 4 + 7 + 1 = 12' }, exempleTexte: '12 se divise par 3, donc 471 aussi', t: 20, jeux: [divisible] },
  { titre: 'Ajouter des fractions', lecon: 'Mêmes parts : ajoute les nombres du haut. Le bas ne change pas.', exemple: { genre: 'fraction', forme: 'barre', parts: 8, pleines: 5 }, exempleTexte: '{2/8} + {3/8} = {5/8}', t: 10, jeux: [plusMeme, plusMeme, complement] },
  { titre: 'Les millièmes', lecon: 'Après la virgule : les dixièmes, les centièmes, puis les millièmes.', exemple: { genre: 'texte', t: '{275/1000} = 0,275' }, t: 16, jeux: [milliemes, ordreM, plusD(2, 20)] },
  { titre: 'Décimaux fois 10, 100, 1000', lecon: 'Fois 10 : la virgule avance d’un rang vers la droite.', exemple: { genre: 'texte', t: '3,75 × 10 = 37,5' }, exempleTexte: '37,5 ÷ 10 = 3,75', t: 12, jeux: [parDixD] },
  { titre: 'Fraction d’un nombre', lecon: 'Divise par le nombre du bas, puis multiplie par celui du haut.', exemple: { genre: 'objets', emoji: '🍁', groupes: [4, 4, 4] }, exempleTexte: '{2/3} de 12 = 8', t: 16, jeux: [deNombre, deNombre, classe] },
  { titre: 'Sous zéro', lecon: 'Les nombres négatifs sont plus petits que 0, comme les températures d’hiver.', exemple: { genre: 'thermo', v: -8 }, exempleTexte: '−8 °C', t: 13, jeux: [thermo, entiersD, ordreN, monte] },
  { titre: 'Le grand plan cartésien', lecon: 'À gauche et en bas de 0, les nombres sont négatifs.', exemple: { genre: 'plan', min: -4, max: 4, x: -3, y: 2 }, exempleTexte: '(−3, 2)', t: 11, jeux: [toucherP(-5, 5), lireP(-5, 5)] },
  { titre: 'Mesurer des angles', lecon: 'On mesure les angles en degrés. Un angle droit mesure 90°.', exemple: { genre: 'angle', deg: 60, rapporteur: true }, exempleTexte: '60°', t: 12, jeux: [mesureA, mesureA, estimeA, complementA] },
  { titre: 'Les durées', lecon: '1 h = 60 min et 1 min = 60 s.', exemple: { genre: 'horloge', h: 2, m: 45 }, exempleTexte: 'De 2 h 45 à 3 h 10 : 25 min', t: 24, jeux: [duree, convT, convT2] },
  { titre: 'Les probabilités', lecon: 'En haut, les cas voulus. En bas, tous les cas possibles.', exemple: { genre: 'roulette', secteurs: ['rouge', 'bleu', 'bleu', 'bleu'] }, exempleTexte: 'Rouge : {1/4}', t: 14, jeux: [probaR, probaR, probaD, arbre] },
  { titre: 'Le grand défi des nuages', lecon: 'Tu connais déjà tout. Montre ce que tu sais faire !', defi: true, t: 26 },
];
