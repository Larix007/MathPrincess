// 6e année : puissances, priorités, opérations sur les fractions et les décimaux, pourcentages, volume, moyenne.
import { pave, choix, ordre, trier, peindre } from '../questions.js';
import { pgcd, premier, somme, dec, argent } from '../outils.js';
import { nb, PRENOMS, calcul, terme, posee, comparer, relier, couplesUniques } from './communs.js';

const puissance = h => { const [b, e] = h.un([[h.ent(2, 12), 2], [h.ent(2, 5), 3], [10, h.ent(2, 5)], [2, h.ent(3, 6)]]); return calcul(`${b}^${e} = □`, b ** e, `${e} facteurs : ${Array(e).fill(b).join(' × ')}.`); };
const exposant = h => { const [b, e] = h.un([[2, 3], [3, 4], [5, 2], [5, 3], [10, 3], [4, 3], [7, 2], [2, 5]]); return h.oui() ? choix(h, 'Comment écrire ce calcul ?', `${b}^${e}`, [`${b} × ${e}`, `${e}^${b}`, `${b}^${e + 1}`], 'L’exposant compte les facteurs.', { expr: Array(e).fill(b).join(' × ') }) : comparer(h, `${b}^${e}`, `${b} × ${e}`, b ** e, b * e, `${b}^${e} = ${Array(e).fill(b).join(' × ')}.`); };
const pairesP = h => relier(h, h.plusieurs([['2^3', 8], ['3^2', 9], ['4^2', 16], ['5^2', 25], ['2^5', 32], ['3^3', 27], ['10^2', 100], ['4^3', 64]], 4), 'L’exposant compte les facteurs.');

const priorite = h => {
  const [a, b, c] = [h.ent(2, 12), h.ent(2, 9), h.ent(2, 9)], d = h.ent(1, Math.min(9, b * c - 1));
  return h.un([
    () => calcul(`${a} + ${b} × ${c} = □`, a + b * c, `La multiplication d’abord : ${b} × ${c} = ${b * c}.`),
    () => calcul(`(${a} + ${b}) × ${c} = □`, (a + b) * c, `Les parenthèses d’abord : ${a} + ${b} = ${a + b}.`),
    () => calcul(`${b} × ${c} − ${d} = □`, b * c - d, `La multiplication d’abord : ${b} × ${c} = ${b * c}.`),
    () => calcul(`${a + b} − ${b * c} ÷ ${c} = □`, a, `La division d’abord : ${b * c} ÷ ${c} = ${b}.`),
    () => calcul(`${b}^2 + ${c} × ${d} = □`, b * b + c * d, `La puissance d’abord : ${b * b}. Puis ${c} × ${d}.`),
  ])();
};

const reduire = h => { const [n, d] = h.un([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [3, 10], [7, 10]]), k = h.ent(2, 7); return choix(h, 'Réduis au maximum.', `{${n}/${d}}`, [...new Set([k % 2 ? `{${n * (k - 1)}/${d * (k - 1)}}` : `{${n * k / 2}/${d * k / 2}}`, `{${n}/${d + 1}}`, `{${n + 1}/${d + 1}}`, `{${n + 1}/${d + 2}}`])].filter(x => x !== `{${n}/${d}}`).slice(0, 3), `Divise le haut et le bas par ${k}.`, { expr: `{${n * k}/${d * k}}` }); };
const irreductible = h => { const ok = new Set(), non = new Set(); while (ok.size < 3 || non.size < 3) { const d = h.ent(4, 15), n = h.ent(2, d - 1), s = pgcd(n, d) === 1 ? ok : non; if (s.size < 3) s.add(`{${n}/${d}}`); } return trier(h, 'Touche les fractions irréductibles.', [...ok], [...non], 'Irréductible : aucun nombre ne divise à la fois le haut et le bas, sauf 1.'); };

const F = (n, d) => { const g = pgcd(n, d); return d === g ? `${n / g}` : `{${n / g}/${d / g}}`; };
const plusF = h => { const d = h.ent(2, 6), k = h.ent(2, 4), D = d * k, a = h.ent(1, d - 1), b = h.ent(1, D - 1); return a * k > b && h.oui()
  ? calcul(`{${a}/${d}} − {${b}/${D}} = {□/${D}}`, a * k - b, `{${a}/${d}} = {${a * k}/${D}}. Puis soustrais les nombres du haut.`)
  : calcul(`{${a}/${d}} + {${b}/${D}} = {□/${D}}`, a * k + b, `{${a}/${d}} = {${a * k}/${D}}. Puis additionne les nombres du haut.`); };
const tarte = h => { const [d, D] = h.un([[2, 4], [2, 8], [4, 8], [3, 6], [2, 6]]), k = D / d, b = h.ent(1, D - k - 1 || 1), p = h.un(PRENOMS); return pave(`${p} mange {1/${d}} de la tarte et Mila en mange {${b}/${D}}. Quelle fraction est mangée ?`, `{□/${D}}`, k + b, `{1/${d}} = {${k}/${D}}.`); };
const foisF = h => { const d = h.ent(3, 9), n = h.ent(1, d - 1), k = h.ent(2, 6); return calcul(`${k} × {${n}/${d}} = {□/${d}}`, k * n, `Multiplie seulement le haut : ${k} × ${n}.`); };
const foisF2 = h => { const d = h.ent(2, 6), n = h.ent(1, d - 1), k = d * h.ent(2, 6); return calcul(`${k} × {${n}/${d}} = □`, k * n / d, `${k} ÷ ${d} = ${k / d}, puis fois ${n}.`); };

const foisD = h => { const b = h.ent(3, 9), a = h.un([() => h.ent(11, 99) / 10, () => h.ent(105, 899) / 100])(), n = String(a).split('.')[1]?.length ?? 0, k = 10 ** n; return calcul(`${nb(a)} × ${b} = □`, Math.round(a * k) * b / k, `Calcule ${Math.round(a * k)} × ${b}, puis replace la virgule.`, { virgule: true }); };
const foisDD = h => { const a = h.ent(2, 29), b = h.ent(2, 9); return calcul(`${nb(a / 10)} × ${nb(b / 10)} = □`, a * b / 100, `${a} × ${b} = ${a * b}. Des dixièmes fois des dixièmes donnent des centièmes.`, { virgule: true }); };
const achat = h => { const p = 5 * h.ent(25, 190), n = h.ent(3, 8), [un, q] = h.un([['cahier', 'cahiers'], ['jus', 'jus'], ['muffin', 'muffins'], ['billet de tirage', 'billets de tirage']]); return pave(`Un ${un} coûte ${argent(p / 100)}. Combien coûtent ${n} ${q} ?`, '□ $', p * n / 100, `${n} × ${argent(p / 100)}.`, { virgule: true }); };
const diviseD = h => { const b = h.ent(2, 9), q = h.un([() => h.ent(11, 99) / 10, () => h.ent(105, 499) / 100])(), a = Math.round(q * 100) * b / 100; return calcul(`${nb(a)} ÷ ${b} = □`, q, 'Divise comme d’habitude. Mets la virgule dans la réponse quand tu la passes.', { virgule: true }); };
const partageD = h => { const n = h.ent(3, 8), q = 25 * h.ent(9, 50); return pave(`${n} amis partagent également une facture de ${argent(q * n / 100)}. Combien chacun paie-t-il ?`, '□ $', q / 100, `${argent(q * n / 100)} ÷ ${n}.`, { virgule: true }); };

const TRIOS = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 20, 5]];
const pourcent = h => { const [n, d, p] = h.un(TRIOS); return h.un([
  () => pave('Écris en pourcentage.', `{${n}/${d}} = □ %`, p, `Mets la fraction sur 100 : ${d} × ${100 / d} = 100.`),
  () => pave('Écris en pourcentage.', `${nb(p / 100)} = □ %`, p, 'Compte les centièmes.'),
  () => pave('Écris en nombre à virgule.', `${p} % = □`, p / 100, `${p} %, c’est ${p} centièmes.`),
])(); };
const pairesPc = h => relier(h, h.plusieurs(TRIOS, 4).map(([n, d, p]) => [`{${n}/${d}}`, h.oui() ? `${p} %` : nb(p / 100)]), 'Mets chaque fraction sur 100.');
const grille = h => { const p = h.ent(5, 95); return pave('Quel pourcentage est colorié ?', '□ %', p, 'Une rangée vaut 10 %. Une case vaut 1 %.', { visuel: { genre: 'fraction', forme: 'grille', parts: 100, pleines: p } }); };
const pcDe = h => { const p = h.un([10, 20, 25, 50, 75, 5, 30]), n = (p % 25 === 0 ? 4 : p === 5 ? 20 : 10) * h.ent(2, 20); return calcul(`${p} % de ${n} = □`, p * n / 100, p === 50 ? 'C’est la moitié.' : p === 25 ? 'C’est le quart : divise par 4.' : p === 75 ? 'Trouve le quart, puis prends-en 3.' : p === 5 ? '10 %, puis la moitié.' : `10 % de ${n}, c’est ${n / 10}.`); };
const rabais = h => { const p = h.un([10, 20, 25, 50]), n = (p === 25 ? 4 : 10) * h.ent(2, 15), q = h.un(['Un chandail', 'Une paire de patins', 'Un jeu', 'Un sac']); return pave(`${q} de ${n} $ est en rabais de ${p} %. Quel est le nouveau prix ?`, '□ $', n - p * n / 100, `Le rabais est de ${nb(p * n / 100)} $. Enlève-le du prix.`); };

const facteurs = n => { const l = []; for (let p = 2; n > 1; p++) while (n % p === 0) { l.push(p); n /= p; } return l; };
const COMPOSES = [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60, 63, 66, 70, 72, 75, 84, 90, 100];
const decompose = h => { const n = h.un(COMPOSES), bon = facteurs(n).join(' × '), autres = h.melange([...h.plusieurs(COMPOSES.filter(x => x !== n && Math.abs(x - n) < 30), 2).map(x => facteurs(x).join(' × ')), `${facteurs(n)[0]} × ${n / facteurs(n)[0]}`]).filter(x => x !== bon); return choix(h, `Quelle est la décomposition de ${n} en facteurs premiers ?`, bon, autres, 'Tous les facteurs doivent être premiers. Vérifie le produit.'); };
const facteurManque = h => { const l = facteurs(h.un(COMPOSES)), i = h.ent(0, l.length - 1), n = l.reduce((a, b) => a * b); return terme(`${n} = ${l.map((x, j) => (i === j ? '□' : x)).join(' × ')}`, l[i], `Multiplie les facteurs connus, puis divise ${n}.`); };

const volume = (max, unite) => h => { const l = h.ent(2, max), p = h.ent(2, Math.min(max, 5)), H = h.ent(2, Math.min(max, 5)); return pave(unite ? 'Quel est le volume ?' : 'Combien de petits cubes en tout ?', unite ? `□ ${unite}³` : '□ cubes', l * p * H, `Un étage : ${l} × ${p} = ${l * p}. Il y a ${H} étages.`, { visuel: { genre: 'cubes', l, p, h: H, unite } }); };
const hauteur = h => { const b = h.ent(6, 20), H = h.ent(2, 9); return pave(`Une boîte a un volume de ${b * H} cm³. Sa base a une aire de ${b} cm². Quelle est sa hauteur ?`, '□ cm', H, `Volume = aire de la base × hauteur : ${b * H} ÷ ${b}.`); };

const CONV = [['kg', 'g', 1000], ['L', 'mL', 1000], ['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10]];
const mesure = h => { const [g, p, f] = h.un(CONV), n = h.ent(12, 95) / 10; return h.oui() ? pave('Convertis.', `${nb(n)} ${g} = □ ${p}`, Math.round(n * f * 10) / 10, `1 ${g} = ${nb(f)} ${p}.`, { virgule: true }) : pave('Convertis.', `${nb(n * f)} ${p} = □ ${g}`, n, `${nb(f)} ${p} = 1 ${g}. Divise par ${nb(f)}.`, { virgule: true }); };
const compM = h => { const [g, p, f] = h.un(CONV.slice(0, 3)), n = h.ent(11, 60) / 10, m = Math.round(n * f) + h.un([-450, -50, 0, 50, 900]); return comparer(h, `${nb(n)} ${g}`, `${nb(m)} ${p}`, Math.round(n * f), m, `1 ${g} = ${nb(f)} ${p}.`); };
const verres = h => { const v = h.un([200, 250, 500]), n = h.ent(1, 4); return pave(`Combien de verres de ${v} mL peut-on remplir avec ${n} L d’eau ?`, null, n * 1000 / v, `${n} L = ${nb(n * 1000)} mL. Divise par ${v}.`); };

const serie = (h, k, m) => { for (;;) { const l = Array.from({ length: k - 1 }, () => h.ent(Math.max(1, m - 8), m + 8)), x = m * k - somme(l); if (x > 0 && x <= m + 12) return h.melange([...l, x]); } };
const moyenneQ = h => { const k = h.un([3, 4, 5]), m = h.ent(6, 20), l = serie(h, k, m); return pave('Quelle est la moyenne ?', `${l.join('   ')}`, m, `Total : ${somme(l)}. Divise par ${k}, car il y a ${k} nombres.`); };
const moyenneM = h => { const m = h.ent(6, 14), l = serie(h, 4, m); return pave(`La moyenne de ces 4 nombres est ${m}. Lequel manque ?`, `${l.slice(0, 3).join('   ')}   □`, l[3], `Le total doit être 4 × ${m} = ${4 * m}.`); };
const tableauM = h => { const m = h.ent(5, 12), l = serie(h, 4, m), p = h.plusieurs(PRENOMS, 4); return pave('Combien de buts en moyenne par joueur ?', null, m, `Additionne les buts, puis divise par 4.`, { visuel: { genre: 'tableau', lignes: [p, l] } }); };

const circulaire = h => { const [noms, sujet] = h.un([[['Hockey', 'Soccer', 'Danse', 'Autre'], 'élèves'], [['Pomme', 'Banane', 'Fraise', 'Autre'], 'élèves'], [['À pied', 'Autobus', 'Vélo', 'Auto'], 'élèves']]), v = h.un([[50, 25, 15, 10], [40, 30, 20, 10], [25, 25, 40, 10], [35, 30, 20, 15]]), l = h.melange(v), i = h.ent(0, 3), t = 100 * h.ent(1, 4); const parts = cache => noms.map((n, j) => [n, l[j], j === cache ? '?' : `${l[j]} %`]);
  return h.oui() ? pave(`On a questionné ${t} ${sujet}. Combien ont choisi « ${noms[i]} » ?`, null, t * l[i] / 100, `${l[i]} % de ${t}.`, { visuel: { genre: 'circulaire', parts: parts(-1) } }) : pave(`Quel pourcentage représente « ${noms[i]} » ?`, '□ %', l[i], 'Le cercle entier vaut 100 %. Enlève les autres parts.', { visuel: { genre: 'circulaire', parts: parts(i) } }); };

const divise2 = h => { const b = h.ent(11, 35), q = h.ent(12, 60); return calcul(`${nb(b * q)} ÷ ${b} = □`, q, `${b} × 10 = ${b * 10}. Combien de fois ${b * 10} dans ${nb(b * q)} ?`); };
const etapes = h => { const p = h.un(PRENOMS), n = h.ent(3, 6), a = h.ent(12, 25), b = h.ent(2, 9), c = h.ent(24, 40); return h.un([
  () => pave(`${p} achète ${n} billets à ${a} $ et une collation à ${b} $. Quel est le total ?`, '□ $', n * a + b, `D’abord ${n} × ${a}, puis ajoute ${b}.`),
  () => pave(`Un autobus fait ${c * n} km en ${n} heures. À cette vitesse, combien de kilomètres en ${n + 2} heures ?`, '□ km', c * (n + 2), `En 1 heure : ${c * n} ÷ ${n} = ${c} km.`),
  () => pave(`Une école de ${c * 10} élèves en envoie 20 % au musée, en ${n > 4 ? 4 : 2} groupes égaux. Combien d’élèves par groupe ?`, null, c * 2 / (n > 4 ? 4 : 2), `20 % de ${c * 10}, c’est ${c * 2}. Partage ensuite en ${n > 4 ? 4 : 2}.`),
])(); };

export default [
  { titre: 'Les puissances', lecon: 'L’exposant dit combien de fois on écrit le facteur.', exemple: { genre: 'texte', t: '4^3 = 4 × 4 × 4' }, exempleTexte: '4^3 = 64', t: 13, jeux: [puissance, exposant, pairesP] },
  { titre: 'L’ordre des opérations', lecon: 'Parenthèses, exposants, × et ÷, puis + et −.', exemple: { genre: 'texte', t: '2 + 3 × 4 = 14' }, exempleTexte: '3 × 4 d’abord, puis + 2', t: 18, jeux: [priorite] },
  { titre: 'Réduire des fractions', lecon: 'Divise le haut et le bas par le même nombre, jusqu’au bout.', exemple: { genre: 'texte', t: '{12/18} = {2/3}' }, exempleTexte: 'On divise par 6', t: 14, jeux: [reduire, reduire, irreductible] },
  { titre: 'Additionner des fractions', lecon: 'Mets d’abord les deux fractions sur le même nombre du bas.', exemple: { genre: 'texte', t: '{1/2} + {1/4} = {3/4}' }, exempleTexte: 'car {1/2} = {2/4}', t: 19, jeux: [plusF, plusF, tarte] },
  { titre: 'Multiplier une fraction', lecon: 'Multiplie seulement le nombre du haut.', exemple: { genre: 'texte', t: '3 × {2/5} = {6/5}' }, t: 13, jeux: [foisF, foisF2] },
  { titre: 'Multiplier des décimaux', lecon: 'Calcule sans la virgule, puis replace-la.', exemple: { genre: 'texte', t: '2,4 × 3 = 7,2' }, exempleTexte: '24 × 3 = 72', t: 28, jeux: [foisD, foisDD, achat] },
  { titre: 'Diviser des décimaux', lecon: 'Divise la partie entière, place la virgule, puis continue.', exemple: { genre: 'texte', t: '7,5 ÷ 3 = 2,5' }, t: 32, jeux: [diviseD, diviseD, partageD] },
  { titre: 'Les pourcentages', lecon: 'Pour cent veut dire « sur 100 ».', exemple: { genre: 'fraction', forme: 'grille', parts: 100, pleines: 25 }, exempleTexte: '25 % = {25/100} = 0,25', t: 12, jeux: [pourcent, pairesPc, grille] },
  { titre: 'Pourcentage d’un nombre', lecon: '10 %, c’est diviser par 10. Le reste se calcule à partir de là.', exemple: { genre: 'texte', t: '20 % de 60 = 12' }, exempleTexte: '10 % de 60 = 6, puis fois 2', t: 20, jeux: [pcDe, pcDe, rabais] },
  { titre: 'Facteurs premiers', lecon: 'Tout nombre composé est un produit de nombres premiers.', exemple: { genre: 'texte', t: '60 = 2 × 2 × 3 × 5' }, t: 18, jeux: [decompose, facteurManque] },
  { titre: 'Le volume', lecon: 'Volume = longueur × largeur × hauteur.', exemple: { genre: 'cubes', l: 4, p: 2, h: 3 }, exempleTexte: '4 × 2 × 3 = 24 cubes', t: 19, jeux: [volume(5, ''), volume(9, 'cm'), hauteur] },
  { titre: 'Kilos, litres, kilomètres', lecon: '1 kg = 1000 g, 1 L = 1000 mL, 1 km = 1000 m.', exemple: { genre: 'texte', t: '2,5 kg = 2 500 g' }, t: 17, jeux: [mesure, mesure, compM, verres] },
  { titre: 'La moyenne', lecon: 'Additionne tout, puis divise par le nombre de données.', exemple: { genre: 'texte', t: '(4 + 6 + 8) ÷ 3 = 6' }, t: 25, jeux: [moyenneQ, moyenneM, tableauM] },
  { titre: 'Le diagramme circulaire', lecon: 'Le cercle entier vaut 100 %.', exemple: { genre: 'circulaire', parts: [['Hockey', 50, '50 %'], ['Soccer', 30, '30 %'], ['Danse', 20, '20 %']] }, t: 19, jeux: [circulaire] },
  { titre: 'Problèmes à étapes', lecon: 'Fais une étape à la fois et note chaque réponse.', exemple: { genre: 'texte', t: '1 000 ÷ 25 = 40' }, t: 40, jeux: [divise2, etapes, etapes] },
  { titre: 'Le grand défi du château', lecon: 'Dernière épreuve ! Tout le royaume compte sur toi.', defi: true, t: 28 },
];
