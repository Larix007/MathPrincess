// 4e année : nombres jusqu'à 100 000, calcul écrit, fractions, décimaux, aire, plan.
import { pave, choix, leurres, cible, ordre, trier, peindre, plan } from '../questions.js';
import { pgcd, dec, argent } from '../outils.js';
import { nb, PRENOMS, calcul, terme, posee, comparer, surDroite, enOrdre, relier, tableFois, tableDivise, couplesUniques } from './communs.js';
import { valeurChiffre, enChiffres, voisins, plusN, moinsN, perimetreR } from './3.js';

const RANGS = { 10: 'à la dizaine', 100: 'à la centaine', 1000: 'au millier', 10000: 'à la dizaine de mille', 100000: 'à la centaine de mille' };
export const arrondir = (rangs, max) => h => {
  const p = h.un(rangs); let n; do n = h.ent(p * 2, max); while (n % p === 0);
  const bon = Math.round(n / p) * p, bas = Math.floor(n / p) * p, d = Math.floor(n % p / (p / 10));
  return choix(h, `Arrondis ${nb(n)} ${RANGS[p]} près.`, bon, [bon === bas ? bas + p : bas, bas - p, bas + 2 * p].filter(x => x >= 0), `Il est entre ${nb(bas)} et ${nb(bas + p)}. Le chiffre suivant est ${d} : ${d >= 5 ? '5 ou plus, on monte' : 'moins que 5, on descend'}.`);
};
export const parDix = facteurs => h => { const p = h.un(facteurs), a = h.ent(3, 99), z = Math.log10(p); return h.oui() ? calcul(`${a} × ${nb(p)} = □`, a * p, `Chaque chiffre avance de ${z} rang${z > 1 ? 's' : ''} vers la gauche.`) : calcul(`${nb(a * p)} ÷ ${nb(p)} = □`, a, `Chaque chiffre recule de ${z} rang${z > 1 ? 's' : ''} vers la droite.`); };
const dizaines = h => { const a = h.ent(2, 9), b = h.ent(2, 9) * 10; return calcul(`${a} × ${b} = □`, a * b, `Calcule ${a} × ${b / 10}, puis multiplie par 10.`); };
const fois1 = (min, max) => h => { const a = h.ent(min, max), b = h.ent(3, 9), r = a % 100, parts = [Math.floor(a / 100) * 100, Math.floor(r / 10) * 10, r % 10].filter(Boolean); return calcul(`${a} × ${b} = □`, a * b, `Décompose : ${parts.map(x => `${x} × ${b} = ${nb(x * b)}`).join(', ')}.`, { indiceVisuel: posee('×', a, b) }); };
const divise1 = (min, max) => h => { const b = h.ent(3, 9), q = h.ent(min, max), a = b * q, g = Math.floor(q / 10) * 10; return calcul(`${a} ÷ ${b} = □`, q, q % 10 ? `${b} × ${g} = ${b * g}. Il reste ${a - b * g} à partager en ${b}.` : `${b} fois combien donne ${a} ?`); };

const surDroiteF = h => { const p = h.un([2, 3, 4, 5, 6, 8]), n = h.ent(1, p - 1), v = n / p; return surDroite(v, 0, 1, 1 / p, 1, `De 0 à 1, il y a ${p} parts. Avance de ${n}.`, { nom: `{${n}/${p}}` }); };
const demi = h => { let n, p; do { p = h.ent(3, 10); n = h.ent(1, p - 1); } while (2 * n === p && h.oui(0.6)); return comparer(h, `{${n}/${p}}`, '{1/2}', 2 * n, p, `La moitié de ${p}, c’est ${nb(p / 2)}. Compare avec ${n}.`); };
export const compF = h => { if (h.oui()) { const p = h.ent(4, 10), [a, b] = h.distincts(2, 1, p - 1); return comparer(h, `{${a}/${p}}`, `{${b}/${p}}`, a, b, 'Les parts sont pareilles. Compare combien on en prend.'); } const [p, q] = h.distincts(2, 2, 10); return comparer(h, `{1/${p}}`, `{1/${q}}`, 1 / p, 1 / q, 'Plus on partage, plus les parts sont petites.'); };
const ordreF = h => { const p = h.ent(7, 10); return ordre(h, h.distincts(4, 1, p - 1).map(n => [`{${n}/${p}}`, n]), 'Les parts sont pareilles. Regarde le nombre du haut.'); };
const partie = h => { const p = h.un([2, 3, 4, 5]), k = h.ent(2, 5), n = p * k; return pave(`Combien font {1/${p}} de ${n} ?`, null, k, `Partage ${n} en ${p} groupes pareils.`, { visuel: { genre: 'objets', emoji: '🍓', n } }); };

const dixiemes = h => { const n = h.ent(1, 9); return h.oui() ? pave('Écris la partie coloriée en nombre à virgule.', null, n / 10, `${n} parts sur 10, c’est ${n} dixièmes.`, { visuel: { genre: 'fraction', forme: 'barre', parts: 10, pleines: n } }) : peindre(`Colorie ${nb(n / 10)} de la barre.`, 'barre', 10, n, `${nb(n / 10)}, c’est ${n} dixièmes.`); };
const droite10 = h => { const a = h.ent(0, 6), v = a * 10 + h.ent(1, 19); return surDroite(v / 10, a, a + 2, 0.1, 1, 'Entre deux nombres entiers, il y a 10 petits pas de 0,1.'); };
const centiemes = h => { const n = h.ent(3, 98); return h.oui(0.65) ? pave('Écris la partie coloriée en nombre à virgule.', null, n / 100, 'Une rangée pleine vaut 0,10. Une petite case vaut 0,01.', { visuel: { genre: 'fraction', forme: 'grille', parts: 100, pleines: n } }) : pave('Écris cette fraction en nombre à virgule.', `{${n}/100} = □`, n / 100, 'Les centièmes occupent 2 places après la virgule.'); };
const compD = h => { const e = h.ent(0, 9), a = h.ent(1, 9), b = h.ent(1, 99), [x, y] = h.oui() ? [`${e},${a}`, `${e},${String(b).padStart(2, '0')}`] : [`${e},${a}`, `${e},${a}0`]; const v = t => Math.round(Number(t.replace(',', '.')) * 100); return comparer(h, x, y, v(x), v(y), `Ajoute un zéro : ${x} = ${x}0.`); };
const ordreD = h => ordre(h, h.distincts(4, 1, 99).map(n => (n % 10 ? [dec(n / 100, 2), n] : [dec(n / 100, 1), n])), 'Mets deux chiffres après la virgule partout, puis compare.');

const payer = h => { const p = 25 * h.ent(9, 60), quoi = h.un(['Le livre', 'La toupie', 'Le chandail', 'Le casse-tête']); return cible(`${quoi} coûte ${argent(p / 100)}. Donne le montant exact.`, p, [25, 100, 200, 500], 'Commence par les billets, puis les pièces de 2 $ et de 1 $.', { repetable: true, monnaie: true }); };
const monnaieRendue = h => { const p = 5 * h.ent(21, 190), b = p < 500 ? 5 : 10; return pave(`Ça coûte ${argent(p / 100)}. Je paie avec un billet de ${b} $. Combien me rend-on ?`, '□ $', (b * 100 - p) / 100, `Avance de ${argent(p / 100)} jusqu’à ${b} $.`, { virgule: true, indiceVisuel: posee('−', b, p / 100) }); };
export const plusD = (n, max) => h => { const k = 10 ** n, f = () => h.ent(k + 1, max * k) / k, a = f(), b = f(), g = Math.max(a, b), p = Math.min(a, b); return h.oui() || a === b
  ? calcul(`${nb(a)} + ${nb(b)} = □`, (Math.round(a * k) + Math.round(b * k)) / k, 'Aligne les virgules, puis additionne comme d’habitude.', { virgule: true, indiceVisuel: posee('+', a, b) })
  : calcul(`${nb(g)} − ${nb(p)} = □`, (Math.round(g * k) - Math.round(p * k)) / k, 'Aligne les virgules, puis soustrais comme d’habitude.', { virgule: true, indiceVisuel: posee('−', g, p) }); };

const aireQ = h => { const l = h.ent(3, 9), H = h.ent(2, 6); return pave('Combien de carrés dans ce rectangle ?', '□ carrés', l * H, `${H} rangées de ${l} : ${H} × ${l}.`, { visuel: { genre: 'rectangle', l, h: H, unite: '', quadrille: true } }); };
export const aireR = (min, max, unite = 'cm') => h => { const l = h.ent(min + 1, max), H = h.ent(min, l); return pave('Quelle est l’aire du rectangle ?', `□ ${unite}²`, l * H, `Aire = longueur × largeur : ${l} × ${H}.`, { visuel: { genre: 'rectangle', l, h: H, unite } }); };

const toucherP = (min, max) => h => { const x = h.ent(min, max), y = h.ent(min, max); return plan(`Le trésor est au point (${nb(x)}, ${nb(y)}). Touche-le !`, x, y, min, max, `Pars de 0. D’abord ${nb(Math.abs(x))} vers la ${x < 0 ? 'gauche' : 'droite'}, puis ${nb(Math.abs(y))} vers le ${y < 0 ? 'bas' : 'haut'}.`); };
const lireP = (min, max) => h => { const [x, y] = h.distincts(2, min, max), t = (a, b) => `(${nb(a)}, ${nb(b)})`; const autres = [t(y, x), t(x, y === max ? y - 1 : y + 1), t(x === max ? x - 1 : x + 1, y), t(-x, y), t(x, -y)].filter((v, i, l) => v !== t(x, y) && l.indexOf(v) === i && (min < 0 || !v.includes('−'))); return choix(h, 'Où est l’étoile ?', t(x, y), autres.slice(0, 3), 'Le premier nombre, c’est vers la droite ou la gauche. Le deuxième, vers le haut ou le bas.', { visuel: { genre: 'plan', min, max, x, y } }); };
export { toucherP, lireP };

const U = { m: 1000, dm: 100, cm: 10, mm: 1 };
const convertir = h => { const [g, p] = h.un([['m', 'cm'], ['m', 'dm'], ['dm', 'cm'], ['cm', 'mm'], ['m', 'mm']]), f = U[g] / U[p], n = h.ent(2, 9); return h.oui() ? pave('Convertis.', `${n} ${g} = □ ${p}`, n * f, `1 ${g} = ${nb(f)} ${p}.`) : pave('Convertis.', `${nb(n * f)} ${p} = □ ${g}`, n, `${nb(f)} ${p} = 1 ${g}.`); };
const pairesU = h => relier(h, h.plusieurs([['1 m', '100 cm'], ['1 cm', '10 mm'], ['1 dm', '10 cm'], ['1 km', nb(1000) + ' m'], ['2 m', '20 dm'], ['1 m', nb(1000) + ' mm']], 6).filter((c, i, l) => l.findIndex(x => x[0] === c[0]) === i).slice(0, 4), 'km, puis m, dm, cm, mm : chaque pas vaut 10, sauf de km à m.');
const compU = h => { const [ta, a] = h.un([['3 m', 3000], ['25 cm', 250], ['4 dm', 400], ['90 mm', 90]]), [tb, b] = h.un([['300 cm', 3000], ['2 dm', 200], ['45 cm', 450], ['8 cm', 80], ['5 m', 5000]]); return comparer(h, ta, tb, a, b, 'Mets les deux longueurs dans la même unité.'); };

const histoire4 = h => { const p = h.un(PRENOMS), a = h.ent(12, 25), b = h.ent(3, 8), c = h.ent(10, 30); return h.un([
  () => pave(`${p} remplit ${b} paniers de ${a} pommes, puis en donne ${c}. Combien de pommes reste-t-il ?`, null, a * b - c, `D’abord ${b} × ${a}, puis enlève ${c}.`),
  () => pave(`${a * b} élèves partent en ${b} autobus égaux. Combien d’élèves par autobus ?`, null, a, `On partage : ${a * b} ÷ ${b}.`),
  () => pave(`Un billet coûte ${a} $. Combien coûtent ${b} billets ?`, '□ $', a * b, `${b} fois ${a} $.`),
])(); };

export default [
  { titre: 'Jusqu’à 100 000', lecon: 'On laisse une petite espace après les milliers : 45 280.', exemple: { genre: 'texte', t: '40 000 + 5 000 + 200 + 80' }, exempleTexte: '45 280', t: 11, jeux: [valeurChiffre(5), enChiffres(5), voisins(10000, 99999, [1, 10, 100, 1000, 9000]), h => enOrdre(h, 4, 10000, 99999)] },
  { titre: 'Arrondir', lecon: 'Regarde le chiffre suivant. 5 ou plus : on monte. Moins que 5 : on descend.', exemple: { genre: 'droite', min: 340, max: 350, pas: 1, reperes: 10, marque: 347 }, exempleTexte: '347 est plus près de 350', t: 11, jeux: [arrondir([10, 100], 999), arrondir([100, 1000], 9999)] },
  { titre: 'Toutes les tables', lecon: 'Multiplier et diviser sont des opérations contraires.', exemple: { genre: 'texte', t: '7 × 8 = 56' }, exempleTexte: '56 ÷ 8 = 7', t: 9, jeux: [h => tableFois(h, [3, 4, 6, 7, 8, 9]), h => tableDivise(h, [3, 4, 6, 7, 8, 9]), h => relier(h, couplesUniques(4, () => { const a = h.ent(3, 9), b = h.ent(3, 9); return [`${a * b} ÷ ${a}`, b]; }), 'Pense à la multiplication.')] },
  { titre: 'Fois 10, fois 100', lecon: 'Fois 10 : chaque chiffre avance d’un rang.', exemple: { genre: 'texte', t: '24 × 10 = 240' }, exempleTexte: '24 × 100 = 2 400', t: 9, jeux: [parDix([10, 100, 1000]), parDix([10, 100, 1000]), dizaines] },
  { titre: 'Grandes multiplications', lecon: 'Décompose : multiplie les unités, les dizaines, puis les centaines.', exemple: posee('×', 124, 3), exempleTexte: '300 + 60 + 12 = 372', t: 28, jeux: [fois1(13, 98), fois1(112, 480)] },
  { titre: 'Grandes divisions', lecon: 'Partage les dizaines d’abord, puis ce qui reste.', exemple: { genre: 'texte', t: '84 ÷ 6 = 14' }, exempleTexte: '6 × 10 = 60, reste 24. 6 × 4 = 24.', t: 28, jeux: [divise1(11, 29), divise1(21, 95)] },
  { titre: 'Des problèmes à résoudre', lecon: 'Lis, trouve la question, choisis l’opération, puis vérifie.', exemple: { genre: 'texte', t: '+   −   ×   ÷' }, t: 30, jeux: [histoire4] },
  { titre: 'Fractions sur la droite', lecon: 'Le nombre du bas dit en combien de parts on coupe entre 0 et 1.', exemple: { genre: 'droite', min: 0, max: 1, pas: 0.25, reperes: 1, marque: 0.75 }, exempleTexte: '{3/4}', t: 9, jeux: [surDroiteF, partie] },
  { titre: 'Comparer des fractions', lecon: 'Mêmes parts : compare les nombres du haut. Plus on coupe, plus les parts sont petites.', exemple: { genre: 'texte', t: '{1/3} > {1/4}' }, t: 11, jeux: [compF, demi, ordreF] },
  { titre: 'Les dixièmes', lecon: 'Une unité coupée en 10 parts donne des dixièmes.', exemple: { genre: 'fraction', forme: 'barre', parts: 10, pleines: 4 }, exempleTexte: '{4/10} = 0,4', t: 9, jeux: [dixiemes, droite10] },
  { titre: 'Les centièmes', lecon: 'Une unité coupée en 100 parts donne des centièmes.', exemple: { genre: 'fraction', forme: 'grille', parts: 100, pleines: 36 }, exempleTexte: '{36/100} = 0,36', t: 12, jeux: [centiemes, compD, ordreD] },
  { titre: 'L’argent', lecon: 'Les cents s’écrivent après la virgule : 4,25 $, c’est 4 $ et 25 ¢.', exemple: { genre: 'monnaie', pieces: [200, 200, 25] }, exempleTexte: '4,25 $', t: 22, jeux: [payer, monnaieRendue] },
  { titre: 'Additions à virgule', lecon: 'Aligne les virgules, puis calcule comme d’habitude.', exemple: posee('+', 3.45, 1.8), exempleTexte: '3,45 + 1,8 = 5,25', t: 26, jeux: [plusD(1, 20), plusD(2, 10)] },
  { titre: 'L’aire', lecon: 'L’aire, c’est la surface à l’intérieur. Compte les carrés, ou multiplie.', exemple: { genre: 'rectangle', l: 5, h: 3, unite: '', quadrille: true }, exempleTexte: '3 × 5 = 15 carrés', t: 13, jeux: [aireQ, aireR(3, 12), aireR(3, 12), perimetreR(3, 12)] },
  { titre: 'La carte au trésor', lecon: 'Dans (4, 2), avance de 4 vers la droite, puis de 2 vers le haut.', exemple: { genre: 'plan', min: 0, max: 6, x: 4, y: 2 }, exempleTexte: '(4, 2)', t: 9, jeux: [toucherP(0, 8), lireP(0, 8)] },
  { titre: 'm, dm, cm, mm', lecon: '1 m = 10 dm = 100 cm = 1000 mm.', exemple: { genre: 'texte', t: '1 m = 100 cm' }, exempleTexte: '1 cm = 10 mm', t: 12, jeux: [convertir, convertir, pairesU, compU] },
  { titre: 'Le grand défi de la montagne', lecon: 'Tu connais déjà tout. Montre ce que tu sais faire !', defi: true, t: 22 },
];
export { fois1, divise1 };
