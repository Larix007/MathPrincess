import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTS, GRILLES } from '../js/jeux/mots-croises/donnees.js';
import { MONDES_MOTS } from '../js/jeux/mots-croises/mondes.js';
import { preparer, Partie, normaliser, calculerEtoiles, badgeTemps, tempsBadges } from '../js/jeux/mots-croises/moteur.js';

const plans = GRILLES.map(g => preparer(g, MOTS));
const resoudre = p => { for (const m of p.plan.mots) { if (p.trouves.has(m.id)) continue; p.allerAuMot(m.id); for (const [k, i] of m.cases.entries()) { p.curseur = i; p.sens = m.sens; p.ecrire(m.cle[k]); } } };

test('100 niveaux, répartis sans trou dans les mondes', () => {
  assert.equal(GRILLES.length, 100);
  let n = 1;
  for (const m of MONDES_MOTS) { assert.equal(m.debut, n); n = m.fin + 1; }
  assert.equal(n, 101);
});

test('chaque suite de lettres de la grille est un vrai mot avec un indice', () => {
  plans.forEach((p, n) => {
    const { colonnes: C, lignes: L, cases } = p, attendus = new Set(p.mots.map(m => `${m.sens}-${m.cases[0]}-${m.cle}`));
    assert.equal(new Set(p.mots.map(m => m.cle)).size, p.mots.length, `niveau ${n + 1} : mot répété`);
    let vus = 0;
    for (const sens of [0, 1]) for (let a = 0; a < (sens ? C : L); a++) {
      let mot = '', debut = 0;
      for (let b = 0; b <= (sens ? L : C); b++) {
        const i = sens ? b * C + a : a * C + b, k = b < (sens ? L : C) ? cases[i] : null;
        if (k) { if (!mot) debut = i; mot += k.solution; continue; }
        if (mot.length > 1) { vus++; assert.ok(attendus.has(`${sens}-${debut}-${mot}`), `niveau ${n + 1} : ${mot}`); }
        mot = '';
      }
    }
    assert.equal(vus, p.mots.length);
  });
});

test('tous les mots d’une grille sont reliés entre eux', () => {
  for (const p of plans) {
    const vus = new Set([0]), file = [0];
    while (file.length) for (const i of p.mots[file.pop()].cases) for (const id of p.cases[i].mots) if (id !== null && !vus.has(id)) { vus.add(id); file.push(id); }
    assert.equal(vus.size, p.mots.length);
  }
});

test('la difficulté monte doucement et la grille reste jouable sur un téléphone', () => {
  plans.forEach((p, n) => {
    assert.ok(p.colonnes <= 11 && p.lignes <= 11);
    if (n) { const d = p.mots.length - plans[n - 1].mots.length; assert.ok(d >= 0 && d <= 1, `niveau ${n + 1}`); }
    const monde = MONDES_MOTS.find(m => n + 1 >= m.debut && n + 1 <= m.fin);
    assert.ok(p.mots.every(m => m.annee <= monde.numero), `niveau ${n + 1} : mot trop avancé`);
  });
});

test('les 100 niveaux se terminent', () => {
  for (const plan of plans) { const p = new Partie(plan); resoudre(p); assert.ok(p.terminee); }
});

test('accents, ligatures et minuscules sont acceptés', () => {
  assert.equal(normaliser('sœur'), 'SOEUR');
  assert.equal(normaliser('Éléphant'), 'ELEPHANT');
  const p = new Partie(plans[0]);
  p.ecrire('é');
  assert.ok(p.lettres.includes('E'));
  assert.deepEqual(p.ecrire('3'), []);
});

test('Tab fait le tour des mots, Maj+Tab revient', () => {
  const p = new Partie(plans[20]), depart = p.motActif.id;
  p.motSuivant(1); assert.notEqual(p.motActif.id, depart);
  p.motSuivant(-1); assert.equal(p.motActif.id, depart);
  for (let i = 0; i < p.plan.mots.length; i++) p.motSuivant(1);
  assert.equal(p.motActif.id, depart);
});

test('un mot trouvé est verrouillé, un mot faux ne l’est pas', () => {
  const p = new Partie(plans[5]), m = p.motActif;
  for (let k = 0; k < m.cle.length; k++) p.ecrire(m.cle[k] === 'X' ? 'Y' : 'X');
  assert.equal(p.trouves.size, 0);
  assert.equal(p.motActif.id, m.id);
  assert.equal(p.verifier(), m.cle.length);
  m.cases.forEach((i, k) => { p.curseur = i; p.sens = m.sens; p.ecrire(m.cle[k]); });
  assert.ok(p.trouves.has(m.id));
  assert.equal(p.erreurs.size, 0);
  p.curseur = m.cases[0]; p.effacer();
  assert.equal(p.lettres[m.cases[0]], m.cle[0]);
});

test('retour arrière efface la case, puis recule', () => {
  const p = new Partie(plans[30]), m = p.motActif;
  p.ecrire('Q'); p.ecrire('Q');
  p.effacer();
  assert.deepEqual([p.lettres[m.cases[0]], p.lettres[m.cases[1]]], ['Q', '']);
  p.effacer();
  assert.equal(p.lettres[m.cases[0]], '');
  assert.equal(p.curseur, m.cases[0]);
});

test('les lettres données suffisent à finir et coûtent des étoiles', () => {
  const p = new Partie(plans[0]);
  for (let i = 0; i < 100 && !p.terminee; i++) { if (!p.reveler().length) p.motSuivant(1); }
  assert.ok(p.terminee);
  assert.equal(calculerEtoiles(p.aides), 1);
  assert.deepEqual([0, 1, 2, 3].map(calculerEtoiles), [3, 2, 2, 1]);
});

test('une partie sauvegardée reprend au même endroit', () => {
  const a = new Partie(plans[40]);
  for (const c of a.motActif.cle) a.ecrire(c);
  a.reveler(); a.secondes = 42;
  const b = new Partie(plans[40], JSON.parse(JSON.stringify(a.sauvegarder())));
  assert.deepEqual([b.lettres, [...b.trouves].sort(), b.aides, b.secondes], [a.lettres, [...a.trouves].sort(), a.aides, 42]);
});

test('badges de temps', () => {
  const t = tempsBadges(plans[50]);
  assert.ok(t.or < t.argent && t.argent < t.bronze);
  assert.deepEqual([t.or, t.argent, t.bronze, t.bronze + 1].map(s => badgeTemps(plans[50], s)), ['or', 'argent', 'bronze', null]);
});
