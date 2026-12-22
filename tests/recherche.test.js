// Ce que Google lit : les pages du plan existent, et la présentation nomme chaque jeu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { JEUX } from '../js/jeux/registre.js';

const BASE = 'https://larix007.github.io/MathPrincess/';
const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('chaque page du plan existe et porte sa propre adresse', () => {
  const pages = [...lire('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(pages.length, 2);
  for (const url of pages) {
    assert.ok(url.startsWith(BASE));
    const html = lire(url.slice(BASE.length) || 'index.html');
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), url);
    const image = html.match(/og:image" content="([^"]+)"/)[1];
    assert.ok(existsSync(new URL(`../${image.slice(BASE.length)}`, import.meta.url)), image);
  }
});

test('la présentation montre chaque jeu avec son nombre de niveaux', () => {
  const html = lire('parents.html');
  for (const { id, nom, nbNiveaux } of JEUX) {
    const bloc = html.split('<li>').find(b => b.includes(`href="./#/${id}"`));
    assert.ok(bloc?.includes(nom) && bloc.includes(`${nbNiveaux} niveaux`), nom);
  }
});
