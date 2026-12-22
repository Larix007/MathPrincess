import test from 'node:test';
import assert from 'node:assert/strict';
import { MONDES } from '../js/core/mondes.js';
import { NIVEAUX } from '../js/jeux/maths/niveaux.js';
import { Partie, nbQuestions, tempsBadges } from '../js/jeux/maths/moteur.js';
import { juger, bonneReponse } from '../js/jeux/maths/questions.js';
import { dessiner, partsFraction } from '../js/jeux/maths/dessins.js';
import { hasard, nb, dec, lire, riche, parole } from '../js/jeux/maths/outils.js';

const GRAINES = 60;
/** Valeur d'une expression écrite pour l'enfant, calculée sans passer par les fabriques. */
function valeur(t) {
  if (/^\(.*, .*\)$/.test(t)) return null; // coordonnées
  const js = t.replace(/\{([^/]+)\/([^}]+)\}/g, '(($1)/($2))').replace(/\u00a0/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
  return /^[\d.+\-*/() ]+$/.test(js) ? Function(`return ${js}`)() : null;
}

test('100 niveaux, six mondes, un nom et une leçon par niveau', () => {
  assert.equal(NIVEAUX.length, 100);
  for (const m of MONDES) for (let n = m.debut; n <= m.fin; n++) assert.equal(NIVEAUX[n - 1].monde, m.numero, `niveau ${n}`);
  assert.equal(new Set(NIVEAUX.map(x => x.titre)).size, 100);
  for (const x of NIVEAUX) { assert.ok(x.lecon && x.t && (x.defi || x.jeux.length), x.titre); if (x.exemple) assert.doesNotMatch(dessiner(x.exemple), /NaN|undefined/); }
});

test('chaque question est complète et sa bonne réponse est acceptée', () => {
  for (let n = 1; n <= 100; n++) for (let g = 0; g < GRAINES; g++) {
    const p = new Partie(n, { graine: g * 7919 + n });
    assert.equal(p.questions.length, nbQuestions(n));
    for (const q of p.questions) {
      const ou = `niveau ${n}, graine ${g} : ${JSON.stringify(q)}`, r = bonneReponse(q);
      assert.ok(r !== null && r !== undefined && juger(q, r), ou);
      assert.ok(q.consigne && q.indice, ou);
      assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|Infinity/, ou);
      for (const v of [q.visuel, q.indiceVisuel, ...(q.options ?? []).map(o => o.v)]) if (v) assert.doesNotMatch(dessiner(v), /NaN|undefined/, ou);
      if (q.type === 'choix') {
        assert.ok(q.options.length >= 2 && q.options.length <= 4 && q.bon >= 0, ou);
        assert.equal(new Set(q.options.map(o => JSON.stringify(o))).size, q.options.length, ou);
      }
      if (q.type === 'pave') {
        assert.ok(q.reponse >= 0 || q.negatif, ou);
        assert.ok(nb(q.reponse).length <= 9 && (Number.isInteger(q.reponse) || q.virgule), ou);
      }
      if (q.type === 'ordre') assert.equal(new Set(q.cartes).size, q.cartes.length, ou);
      if (q.type === 'paires') { assert.equal(new Set(q.droite).size, q.droite.length, ou); assert.equal(new Set(q.gauche).size, q.gauche.length, ou); }
      if (q.type === 'trier') assert.ok(q.cartes.length >= 4 && new Set(q.cartes).size === q.cartes.length && q.bons.includes(true) && q.bons.includes(false), ou);
      if (q.type === 'peindre') assert.ok(q.but <= q.parts && partsFraction(q.forme, q.parts).parts.length === q.parts, ou);
      if (q.type === 'droite') { const k = (q.valeur - q.min) / q.pas; assert.ok(Math.abs(k - Math.round(k)) < 1e-6 && q.valeur >= q.min && q.valeur <= q.max, ou); }
      if (q.type === 'plan') assert.ok(q.x >= q.min && q.x <= q.max && q.y >= q.min && q.y <= q.max, ou);
    }
  }
});

test('les égalités et les comparaisons sont vraies', () => {
  let verifiees = 0;
  for (let n = 1; n <= 100; n++) for (let g = 0; g < GRAINES; g++) for (const q of new Partie(n, { graine: g * 104729 + n }).questions) {
    if (!q.expr?.includes('□')) continue;
    const ou = `niveau ${n} : ${q.expr} → ${JSON.stringify(bonneReponse(q))}`;
    if (q.type === 'pave' && q.expr.includes('=')) {
      const [a, b] = q.expr.replace('□', nb(q.reponse)).split('=').map(valeur);
      if (a === null || b === null) continue; // mesures et mots
      assert.ok(Math.abs(a - b) < 1e-9, ou);
      verifiees++;
    } else if (q.type === 'choix') {
      const [a, b] = q.expr.split('□').map(valeur), s = q.options[q.bon].t;
      if (a === null || b === null) continue;
      assert.ok(s === '<' ? a < b - 1e-9 : s === '>' ? a > b + 1e-9 : Math.abs(a - b) < 1e-9, ou);
      verifiees++;
    }
  }
  assert.ok(verifiees > 10000, `${verifiees}`);
});

test('dans un choix, une seule réponse a la bonne valeur', () => {
  for (let n = 1; n <= 100; n++) for (let g = 0; g < GRAINES; g++) for (const q of new Partie(n, { graine: g * 31 + n }).questions) {
    if (q.type !== 'choix' || q.consigne === 'Réduis au maximum.' || q.consigne.includes('facteurs premiers')) continue;
    const v = q.options.map(o => (o.t ? valeur(o.t) : null));
    if (v[q.bon] === null) continue;
    assert.equal(v.filter(x => x !== null && Math.abs(x - v[q.bon]) < 1e-9).length, 1, `niveau ${n} : ${JSON.stringify(q)}`);
  }
});

test('les paires relient des valeurs égales, sans ambiguïté', () => {
  for (let n = 1; n <= 100; n++) for (let g = 0; g < GRAINES; g++) for (const q of new Partie(n, { graine: g * 13 + n }).questions) {
    if (q.type !== 'paires') continue;
    const v = t => (t.endsWith(' %') ? parseInt(t) / 100 : valeur(t)), G = q.gauche.map(v), D = q.droite.map(v);
    if (G.includes(null)) continue;
    G.forEach((x, i) => assert.deepEqual(D.flatMap((y, j) => (Math.abs(x - y) < 1e-9 ? [j] : [])), [q.liens[i]], JSON.stringify(q)));
  }
});

test('une partie se rejoue à l’identique et se reprend', () => {
  const p = new Partie(40, { graine: 5 });
  p.reussir();
  assert.ok(p.seTromper() && !p.seTromper());
  p.abandonner();
  assert.equal(p.aides, 2);
  assert.equal(p.faites, 1);
  assert.equal(p.questions.length, p.total + 1);
  assert.deepEqual(new Partie(40, JSON.parse(JSON.stringify(p.sauvegarder()))).questions, p.questions);
});

test('on finit toujours, même en se trompant partout', () => {
  const p = new Partie(1, { graine: 1 });
  let tours = 0;
  while (!p.terminee) { p.seTromper(); p.seTromper(); p.abandonner(); assert.ok(++tours < 50); }
  assert.equal(p.faites, p.total);
});

test('un indice demandé puis une erreur ne comptent qu’une fois', () => {
  const p = new Partie(3, { graine: 1 });
  p.indice(); p.indice(); p.seTromper();
  assert.equal(p.aides, 1);
});

test('les badges de temps vont du plus rapide au plus lent', () => {
  for (let n = 1; n <= 100; n++) { const t = tempsBadges(n); assert.ok(t.or < t.argent && t.argent < t.bronze); }
});

test('écriture et lecture des nombres', () => {
  assert.equal(nb(1234567.5), '1\u00a0234\u00a0567,5');
  assert.equal(nb(-4), '−4');
  assert.equal(dec(3.5, 2), '3,50');
  assert.equal(lire('−3,25'), -3.25);
  assert.ok(juger({ type: 'pave', reponse: 3.5 }, '3,50'));
  assert.match(riche('{3/4} < 1'), /fraction.*&lt; 1/);
  assert.equal(parole('{3/4} de 8 × 2'), '3 quarts de 8 fois 2');
  assert.equal(hasard(3).ent(1, 1000), hasard(3).ent(1, 1000));
});
