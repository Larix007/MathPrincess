import test from 'node:test';
import assert from 'node:assert/strict';
import { JEUX } from '../js/jeux/registre.js';
import { Partie } from '../js/jeux/questions/moteur.js';
import { juger, bonneReponse } from '../js/jeux/maths/questions.js';
import { dessiner } from '../js/jeux/maths/dessins.js';
import { parole } from '../js/jeux/maths/outils.js';
import { Progression } from '../js/core/progression.js';
import { listeSucces } from '../js/core/succes.js';

const matieres = await Promise.all(JEUX.filter(j => !['maths', 'mots-croises', 'mots-anglais'].includes(j.id))
  .map(async jeu => ({ jeu, contenu: (await import(`../js/jeux/matieres/${jeu.id}/index.js`)).contenu })));
/** Images arrivées en 2020 ou après : carrés vides sur les vieux appareils. */
const RECENTES = /[\u{1F6D6}-\u{1F6DF}\u{1F6FB}-\u{1F6FF}\u{1F90C}\u{1F972}\u{1F977}\u{1F978}\u{1F979}\u{1F9A3}\u{1F9A4}\u{1F9AB}-\u{1F9AD}\u{1F9CB}\u{1F9CC}\u{1FA74}-\u{1FA77}\u{1FA7B}-\u{1FA7F}\u{1FA83}-\u{1FA8F}\u{1FA96}-\u{1FAFF}]/u;
const LIMITES = { ordre: 44, trier: 44, paires: 34, choix: 62 };

for (const { jeu, contenu } of matieres) {
  test(`${jeu.nom} : ${jeu.nbNiveaux} niveaux bien rangés, titres uniques`, () => {
    assert.equal(contenu.niveaux.length, jeu.nbNiveaux);
    for (const m of jeu.mondes) for (let n = m.debut; n <= m.fin; n++) assert.equal(contenu.niveaux[n - 1].monde, m.numero, `niveau ${n}`);
    assert.equal(new Set(contenu.niveaux.map(x => x.titre)).size, jeu.nbNiveaux);
    for (const x of contenu.niveaux) {
      assert.ok(x.defi || x.jeux.length === 5, x.titre);
      assert.ok(x.lecon.length > 30 && x.lecon.length <= 215, `${x.titre} : leçon de ${x.lecon.length}`);
      assert.doesNotMatch(x.exemple.t, RECENTES, x.titre);
    }
    for (const m of jeu.mondes) assert.ok(contenu.niveaux[m.fin - 1].defi, `le monde ${m.numero} finit par un défi`);
  });

  test(`${jeu.nom} : questions complètes, lisibles et sans doublon`, () => {
    for (let n = 1; n <= jeu.nbNiveaux; n++) for (let g = 0; g < 40; g++) {
      const p = new Partie(contenu, n, { graine: g * 7919 + n });
      assert.equal(p.questions.length, contenu.nbQuestions(n));
      const signatures = p.questions.map(q => JSON.stringify([q.consigne, q.options, q.cartes, q.gauche, q.valeur]));
      assert.equal(new Set(signatures).size, signatures.length, `doublon au niveau ${n}`);
      for (const q of p.questions) {
        const ou = `niveau ${n} : ${JSON.stringify(q)}`, textes = q.options?.map(o => o.t) ?? q.cartes ?? [...(q.gauche ?? []), ...(q.droite ?? [])];
        assert.ok(juger(q, bonneReponse(q)), ou);
        assert.ok(q.consigne && q.consigne.length <= 125 && q.indice && q.indice.length <= 90, ou);
        assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|\bnull\b| = | \| | > | \/ /, ou);
        assert.doesNotMatch(JSON.stringify(q), RECENTES, ou);
        assert.ok(textes.every(t => t && t.length <= LIMITES[q.type]), ou);
        for (const liste of [q.options?.map(o => o.t), q.cartes, q.gauche, q.droite]) if (liste) assert.equal(new Set(liste).size, liste.length, ou);
        if (q.type === 'choix') assert.ok(q.options.length >= 2 && q.options.length <= 4, ou);
        if (q.type === 'trier') assert.ok(q.bons.filter(Boolean).length >= 2 && q.bons.includes(false), ou);
        if (q.type === 'paires') assert.ok(q.gauche.length >= 2, ou);
        if (q.type === 'droite') assert.ok(Number.isInteger((q.valeur - q.min) / q.pas) && q.valeur >= q.min && q.valeur <= q.max, ou);
        if (q.visuel) assert.doesNotMatch(dessiner(q.visuel), /undefined/, ou);
      }
    }
  });

  test(`${jeu.nom} : tous les succès sont possibles`, () => {
    const p = new Progression(jeu), vus = new Set();
    for (let n = 1; n <= jeu.nbNiveaux; n++) for (const s of p.terminer(n, { etoiles: 3, badge: 'or', secondes: 9, elements: contenu.nbQuestions(n) }).succes) vus.add(s.id);
    assert.deepEqual(listeSucces(jeu).filter(s => !vus.has(s.id)).map(s => s.id), []);
  });
}

test('la voix ne lit pas les images, sauf si elles sont seules', () => {
  assert.equal(parole('🐶 le chien'), 'le chien');
  assert.equal(parole('👩‍🚒 pompière'), 'pompière');
  assert.equal(parole('🌧️'), '🌧️');
  assert.equal(parole('4 + 3'), '4 plus 3');
});
