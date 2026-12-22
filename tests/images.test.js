// Chaque image demandée par le jeu existe, et l'ensemble reste léger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { decor, princesse, dragon, iconeJeu, objet, etoile, badge, medaille } from '../js/core/illustrations.js';
import { listeSucces } from '../js/core/succes.js';
import { JEUX } from '../js/jeux/registre.js';

const chemins = html => [...html.matchAll(/(?:src|srcset)="([^"]+)"/g)].map(m => m[1]);

test('les images existent', () => {
  const html = [
    ...['accueil', 1, 2, 3, 4, 5, 6].flatMap(n => [decor(n), decor(n, true)]),
    ...['salut', 'joie', 'oups'].flatMap(h => [princesse(h), dragon(h)]),
    ...JEUX.map(j => iconeJeu(j.id)), ...['couronne', 'chateau', 'cadenas'].map(objet),
    etoile(true), etoile(false), ...['or', 'argent', 'bronze'].map(badge),
    ...JEUX.flatMap(listeSucces).map(s => medaille(s.icone, true)),
  ].join('');
  for (const c of new Set(chemins(html))) {
    assert.ok(existsSync(new URL(`../${c}`, import.meta.url)), `${c} manque`);
    assert.ok(statSync(new URL(`../${c}`, import.meta.url)).size < 420_000, `${c} est trop lourde`);
  }
});
