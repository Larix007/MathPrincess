import test from 'node:test';
import assert from 'node:assert/strict';
import { Progression } from '../js/core/progression.js';
import { listeSucces } from '../js/core/succes.js';
import { MONDES } from '../js/core/mondes.js';

const jeu = id => ({ id, elements: 'mots', nbNiveaux: 100, mondes: MONDES });
const parfait = { etoiles: 3, badge: 'or', secondes: 20, elements: 5 };

test('un niveau réussi ouvre le suivant ; chaque monde a une porte d’entrée', () => {
  const p = new Progression(jeu('a'));
  assert.ok(p.ouvert(1) && !p.ouvert(2) && p.ouvert(18));
  p.terminer(1, parfait);
  assert.ok(p.ouvert(2) && !p.ouvert(3));
  assert.equal(p.prochain(), 2);
});

test('rejouer ne fait jamais perdre une étoile ni un badge', () => {
  const p = new Progression(jeu('b'));
  p.terminer(1, parfait);
  p.terminer(1, { etoiles: 1, badge: null, secondes: 90, elements: 5 });
  assert.deepEqual(p.niveau(1), { etoiles: 3, badge: 'or', secondes: 20 });
  assert.equal(p.statistiques().mots, 5);
  assert.ok(p.terminer(1, { ...parfait, secondes: 10 }).record);
});

test('chaque succès se débloque une seule fois, et tous sont possibles', () => {
  const p = new Progression(jeu('c')), vus = [];
  assert.deepEqual(p.terminer(1, parfait).succes.map(s => s.id), ['niveaux-1', 'or-1']);
  for (let n = 2; n <= 100; n++) vus.push(...p.terminer(n, { ...parfait, elements: 10 }).succes.map(s => s.id));
  assert.equal(new Set(vus).size, vus.length);
  assert.equal(vus.length + 2, listeSucces(jeu('c')).length);
});

test('une sauvegarde incomplète ou abîmée n’empêche pas de jouer', async () => {
  let k = 0;
  for (const lu of ['{abîmé', 'null', '{}', '{"jeux":null}', '{"jeux":{"d":null}}', '{"jeux":{"d":{"niveaux":{"1":{"etoiles":3}}}}}']) {
    globalThis.localStorage = { getItem: () => lu, setItem() {} };
    const { donneesJeu, reglages } = await import(`../js/core/stockage.js?${k++}`);
    assert.equal(reglages.sons, true, lu);
    assert.deepEqual(Object.keys(donneesJeu('d')).sort(), ['enCours', 'niveaux', 'stats', 'succes'], lu);
  }
  delete globalThis.localStorage;
});

test('les images des indices s’affichent sur les appareils d’avant 2022', async () => {
  for (const jeu of ['mots-croises', 'mots-anglais']) {
    const { MOTS } = await import(`../js/jeux/${jeu}/donnees.js`);
    for (const [mot, , , image] of Object.values(MOTS)) assert.doesNotMatch(image ?? '', /[\u{1F6DC}-\u{1F6DF}\u{1FA75}-\u{1FA77}\u{1FA7B}-\u{1FA7F}\u{1FAA9}-\u{1FAAF}\u{1FAB7}-\u{1FABF}\u{1FAC3}-\u{1FACF}\u{1FAD7}-\u{1FAFF}]/u, mot);
  }
});
