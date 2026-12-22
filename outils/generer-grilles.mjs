// Génère donnees.js (banque de mots + 100 grilles) pour un des deux jeux de mots croisés.
// Usage : node outils/generer-grilles.mjs [anglais] [-v]
// Le hasard est semé : les mêmes mots donnent toujours les mêmes grilles.
// ATTENTION : changer les grilles après la mise en ligne change les niveaux déjà joués.
import fs from 'node:fs';
import { lireMots } from './lire-mots.mjs';

const NIVEAUX = 100, ESSAIS = 200;
const anglais = process.argv.includes('anglais');
const banque = lireMots(anglais ? 'mots-anglais' : 'mots');
const cles = Object.keys(banque);

let graine = 20261222;
const hasard = () => { // mulberry32
  graine = (graine + 0x6D2B79F5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** La difficulté monte d'un tout petit cran à chaque niveau. */
export function reglages(n) {
  const p = (n - 1) / (NIVEAUX - 1);
  const annee = Math.min(6, Math.floor((n - 1) * 6 / NIVEAUX) + 1);
  const debut = Math.ceil((annee - 1) * NIVEAUX / 6) + 1;
  const dansMonde = (n - debut) / 16;
  return {
    annee,
    mots: Math.round(3 + 13 * p),
    // Plus large que haute : sur un téléphone, le clavier prend le bas de l'écran.
    colonnes: Math.round(5 + 6 * Math.sqrt(p)),
    lignes: Math.round(4 + 5 * Math.sqrt(p)),
    longueur: Math.min(11, Math.round(4 + 7 * Math.sqrt(p))),
    partNouveaux: annee === 1 ? 1 : 0.35 + 0.4 * dansMonde, // mots de l'année ; le reste révise les années d'avant
  };
}

const usages = Object.fromEntries(cles.map(c => [c, []]));

function essayer(r, n, reserve) {
  const T = r.colonnes, H = r.lignes, g = Array(T * H).fill(''), pris = Array(T * H).fill(0); // pris : bit 1 = horizontal, 2 = vertical
  const places = [], mis = new Set();
  const dedans = (x, y) => x >= 0 && y >= 0 && x < T && y < H;
  const lettre = (x, y) => (dedans(x, y) ? g[y * T + x] : '');

  function evaluer(mot, x, y, sens) {
    const dx = sens ? 0 : 1, dy = 1 - dx, L = mot.length;
    if (x < 0 || y < 0 || !dedans(x + dx * (L - 1), y + dy * (L - 1))) return null;
    if (lettre(x - dx, y - dy) || lettre(x + dx * L, y + dy * L)) return null;
    let croix = 0; const annexes = [];
    for (let i = 0; i < L; i++) {
      const cx = x + dx * i, cy = y + dy * i, deja = lettre(cx, cy);
      if (deja) {
        if (deja !== mot[i] || pris[cy * T + cx] & (sens ? 2 : 1)) return null;
        croix++;
        continue;
      }
      // Mot formé en travers par les voisines : il doit exister dans la réserve.
      let a = 0, b = 0;
      while (lettre(cx - dy * (a + 1), cy - dx * (a + 1))) a++;
      while (lettre(cx + dy * (b + 1), cy + dx * (b + 1))) b++;
      if (a + b) {
        let s = '';
        for (let k = -a; k <= b; k++) { // une voisine déjà dans un mot de ce sens : on allongerait ce mot
          if (k && pris[(cy + dx * k) * T + cx + dy * k] & (sens ? 1 : 2)) return null;
        }
        for (let k = -a; k <= b; k++) s += k ? lettre(cx + dy * k, cy + dx * k) : mot[i];
        if (!reserve.has(s) || mis.has(s) || s === mot || annexes.some(q => q[0] === s)) return null;
        annexes.push([s, cx - dy * a, cy - dx * a, 1 - sens]);
        croix++;
      }
    }
    return { croix, annexes };
  }
  function poser(mot, x, y, sens) {
    for (let i = 0; i < mot.length; i++) {
      const k = (y + (sens ? i : 0)) * T + x + (sens ? 0 : i);
      g[k] = mot[i]; pris[k] |= sens ? 2 : 1;
    }
    mis.add(mot); places.push([mot, x, y, sens]);
  }

  let candidats = [...reserve.keys()].map(c => [hasard() * reserve.get(c), c]).sort((a, b) => b[0] - a[0]).map(c => c[1]);
  const autres = candidats.splice(110);
  const premier = candidats.slice(0, 12).sort((a, b) => b.length - a.length)[0];
  poser(premier, Math.floor((T - premier.length) * hasard()), Math.floor(H * hasard()), 0);
  while (places.length < r.mots) {
    let meilleur = null, note = -1;
    for (const mot of candidats) {
      if (mis.has(mot)) continue;
      for (let k = 0; k < T * H; k++) {
        if (!g[k] || pris[k] === 3) continue;
        const sens = pris[k] & 1 ? 1 : 0;
        for (let i = mot.indexOf(g[k]); i >= 0; i = mot.indexOf(g[k], i + 1)) {
          const x = k % T - (sens ? 0 : i), y = Math.floor(k / T) - (sens ? i : 0);
          const e = evaluer(mot, x, y, sens);
          if (!e || places.length + 1 + e.annexes.length > r.mots) continue;
          const s = e.croix * 3 + (mot.length > 6 ? -0.5 * (mot.length - 6) : 0) + reserve.get(mot) + hasard() * 2.5;
          if (s > note) { note = s; meilleur = [mot, x, y, sens, e.annexes]; }
        }
      }
    }
    if (!meilleur) { // plus rien n'entre : on pioche plus loin dans la réserve
      if (!autres.length) return null;
      candidats = autres.splice(0, 200);
      continue;
    }
    const [mot, x, y, sens, annexes] = meilleur;
    poser(mot, x, y, sens);
    for (const a of annexes) poser(...a);
  }
  // Recadrer sur la partie utile.
  const xs = [], ys = [];
  g.forEach((c, k) => { if (c) { xs.push(k % T); ys.push(Math.floor(k / T)); } });
  const x0 = Math.min(...xs), y0 = Math.min(...ys), c = Math.max(...xs) - x0 + 1, l = Math.max(...ys) - y0 + 1;
  const densite = xs.length / (c * l);
  const nouveaux = places.filter(p => banque[p[0]][1] === r.annee).length / places.length;
  const fraicheur = places.reduce((s, p) => s + (usages[p[0]].length ? 0 : 1), 0) / places.length;
  const faciles = places.filter(p => banque[p[0]][1] < r.annee - 2).length;
  const courts = places.filter(p => p[0].length === 2).length;
  const note = densite * 2.2 + fraicheur * 0.9 - Math.abs(nouveaux - r.partNouveaux) * 1.2
    - Math.max(0, courts - 1 - r.mots / 9) * 0.3 - faciles * 0.12;
  return { note, densite, grille: { c, l, m: places.map(([m, x, y, s]) => [m, x - x0, y - y0, s]) } };
}

const grilles = [];
for (let n = 1; n <= NIVEAUX; n++) {
  const r = reglages(n);
  const reserve = new Map();
  for (const c of cles) {
    const annee = banque[c][1], vus = usages[c];
    if (annee > r.annee || c.length > r.longueur) continue;
    if (vus.length && n - vus.at(-1) < 10) continue;
    const poidsAnnee = annee === r.annee ? 1 + r.partNouveaux : annee === r.annee - 1 ? 1 : annee === r.annee - 2 ? 0.5 : 0.08;
    reserve.set(c, poidsAnnee / (1 + vus.length * 1.5));
  }
  let meilleur = null;
  for (let e = 0; e < ESSAIS || !meilleur; e++) {
    const s = essayer(r, n, reserve);
    if (s && (!meilleur || s.note > meilleur.note)) meilleur = s;
    if (e > 5000) throw new Error(`Niveau ${n} impossible`);
  }
  for (const [m] of meilleur.grille.m) usages[m].push(n);
  grilles.push(meilleur.grille);
  if (process.argv.includes('-v')) console.log(n, `${meilleur.grille.c}x${meilleur.grille.l}`, r.mots, meilleur.densite.toFixed(2), meilleur.grille.m.map(m => m[0]).join(' '));
}

const utiles = Object.fromEntries(cles.filter(c => usages[c].length).map(c => [c, banque[c]]));
fs.writeFileSync(new URL(`../js/jeux/${anglais ? 'mots-anglais' : 'mots-croises'}/donnees.js`, import.meta.url),
  `// Fichier généré par outils/generer-grilles.mjs : ne pas modifier à la main.\n` +
  `// MOTS : clé sans accents → [mot, année du primaire, indice, image facultative${anglais ? ', traduction' : ''}]\n` +
  `export const MOTS = {\n${Object.entries(utiles).map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',\n')}\n};\n` +
  `// GRILLES : c = colonnes, l = lignes, m = [clé, colonne, ligne, sens (0 horizontal, 1 vertical)]\n` +
  `export const GRILLES = [\n${grilles.map(g => JSON.stringify(g)).join(',\n')}\n];\n`);
console.log(`${NIVEAUX} grilles, ${Object.keys(utiles).length} mots utilisés sur ${cles.length}.`);
