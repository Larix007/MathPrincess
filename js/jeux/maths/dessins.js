// Les images des énoncés, en SVG. Chaque dessin reçoit un objet { genre, ... } et retourne du texte.
import { nb, riche, somme, argent } from './outils.js';

const ENCRE = '#3a2465', CORAIL = '#ff5f6d', SOLEIL = '#ffcb2e', BLEU = '#2fa3f0', VERT = '#43c46a', ROSE = '#ff96c8', PAPIER = '#fffdf9', BRUN = '#bd7a43';
export const TEINTES = [CORAIL, BLEU, SOLEIL, VERT, ROSE, BRUN];
export const COULEURS = { rouge: CORAIL, bleu: BLEU, jaune: SOLEIL, vert: VERT, rose: ROSE };

const svg = (l, h, dedans, titre) => `<svg viewBox="0 0 ${l} ${h}" style="--l:${l};--h:${h}" role="img" aria-label="${titre}" stroke="${ENCRE}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${dedans}</svg>`;
const texte = (x, y, t, taille = 16, o = '') => `<text x="${x}" y="${y}" font-size="${taille}" text-anchor="middle" fill="${ENCRE}" stroke="none" ${o}>${t}</text>`;
const rond = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
const rect = (x, y, l, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${c}"/>`;
const ligne = (x1, y1, x2, y2, o = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" ${o}/>`;
const polaire = (cx, cy, r, deg) => [cx + r * Math.cos((deg - 90) * Math.PI / 180), cy + r * Math.sin((deg - 90) * Math.PI / 180)].map(v => +v.toFixed(2));
const part = (cx, cy, r, a, b, c) => {
  if (b - a >= 359.9) return rond(cx, cy, r, c);
  return `<path d="M${cx} ${cy}L${polaire(cx, cy, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${polaire(cx, cy, r, b)}z" fill="${c}"/>`;
};

const poly = (pts, c) => `<path d="M${pts.map(p => p.join(' ')).join('L')}z" fill="${c}"/>`;
const regulier = (n, r = 42, depart = 0) => Array.from({ length: n }, (_, i) => polaire(50, 50, r, depart + i * 360 / n));

export const FORMES = {
  cercle: c => rond(50, 50, 40, c),
  carré: c => rect(14, 14, 72, 72, c),
  rectangle: c => rect(6, 26, 88, 48, c),
  triangle: c => poly([[50, 10], [92, 84], [8, 84]], c),
  losange: c => poly([[50, 6], [84, 50], [50, 94], [16, 50]], c),
  pentagone: c => poly(regulier(5), c),
  hexagone: c => poly(regulier(6), c),
  octogone: c => poly(regulier(8, 44, 22.5), c),
  trapèze: c => poly([[30, 24], [70, 24], [94, 78], [6, 78]], c),
  parallélogramme: c => poly([[30, 26], [96, 26], [70, 76], [4, 76]], c),
  'triangle rectangle': c => poly([[16, 12], [16, 86], [90, 86]], c) + '<path d="M16 74h12v12"/>',
  'triangle isocèle': c => poly([[50, 6], [78, 90], [22, 90]], c) + '<path d="M31 46l8 4M69 46l-8 4"/>',
  'triangle scalène': c => poly([[22, 20], [94, 84], [6, 76]], c),
};
const SOLIDES = {
  cube: `${rect(14, 34, 52, 52, SOLEIL)}<path d="M14 34l20-20h52L66 34z" fill="#fff0ad"/><path d="M66 34l20-20v52L66 86z" fill="#f0a018"/>`,
  cylindre: `<path d="M20 24v54c0 8 13 13 30 13s30-5 30-13V24" fill="${BLEU}"/><ellipse cx="50" cy="24" rx="30" ry="12" fill="#a5dcff"/>`,
  boule: `${rond(50, 50, 40, CORAIL)}<path d="M10 50c0 8 18 14 40 14s40-6 40-14" stroke-width="1.5"/>`,
  cône: `<path d="M50 8 18 78c0 8 14 13 32 13s32-5 32-13z" fill="${VERT}"/><path d="M18 78c0-7 14-12 32-12s32 5 32 12" stroke-width="1.5" stroke-dasharray="4 5"/>`,
  'pyramide à base carrée': `<path d="M50 8 10 74l46 18z" fill="${ROSE}"/><path d="M50 8 56 92l34-30z" fill="#d9609a"/>`,
  'prisme à base rectangulaire': `${rect(6, 48, 64, 34, SOLEIL)}<path d="M6 48l24-20h64L70 48z" fill="#fff0ad"/><path d="M70 48l24-20v34L70 82z" fill="#f0a018"/>`,
};
export const NOMS_SOLIDES = Object.keys(SOLIDES);

const PIECES = {
  5: [17, '#e6ebee', '5 ¢'], 10: [15, '#e6ebee', '10 ¢'], 25: [20, '#e6ebee', '25 ¢'],
  100: [22, SOLEIL, '1 $'], 200: [24, '#e6ebee', '2 $'], 500: ['#a9c3dd', '5 $'], 1000: ['#c9b1d6', '10 $'], 2000: ['#b7d0a0', '20 $'],
};
/** Une pièce ou un billet canadien (valeur en cents), dans un carré de 60. */
export function piece(v) {
  const p = PIECES[v];
  if (p.length === 2) return `<g>${rect(2, 14, 56, 32, p[0], 4)}${rond(30, 30, 12, PAPIER)}${texte(30, 35, p[1], 14)}</g>`;
  const [r, c, t] = p;
  return `<g>${rond(30, 30, r, c)}${v === 200 ? rond(30, 30, 16, SOLEIL) : `<circle cx="30" cy="30" r="${r - 3}" stroke-width="1" opacity=".5"/>`}${texte(30, 34.5, t, v <= 10 ? 11 : 13)}</g>`;
}

/** Graduations d'une droite numérique. Sert aussi à la droite à toucher. */
export function droiteSvg({ min, max, pas, reperes, marque, format = nb }) {
  const L = 640, X = v => 34 + (v - min) / (max - min) * (L - 68), n = Math.round((max - min) / pas);
  let s = ligne(14, 60, L - 14, 60, 'stroke-width="4"');
  for (let i = 0; i <= n; i++) {
    const v = min + i * pas, grand = Math.abs(v / reperes - Math.round(v / reperes)) < 1e-6 || i === 0 || i === n;
    s += ligne(X(v), grand ? 46 : 52, X(v), grand ? 74 : 68, `stroke-width="${grand ? 4 : 2.5}"`);
    if (grand) s += texte(X(v), 104, format(v), 25);
  }
  if (marque !== undefined) s += `<path d="M${X(marque)} 48l-15-26a17 17 0 1 1 30 0z" fill="${CORAIL}" stroke-width="3"/>`;
  return { l: L, h: 116, X, dedans: s };
}

export function planSvg({ min, max, x, y, lettres = [] }) {
  const n = max - min, c = 30, T = n * c + 56, X = v => 34 + (v - min) * c, Y = v => T - 34 - (v - min) * c;
  let s = '';
  for (let v = min; v <= max; v++) {
    s += ligne(X(v), Y(min), X(v), Y(max), `stroke-width="${v === 0 ? 4 : 1.2}" opacity="${v === 0 ? 1 : 0.4}"`);
    s += ligne(X(min), Y(v), X(max), Y(v), `stroke-width="${v === 0 ? 4 : 1.2}" opacity="${v === 0 ? 1 : 0.4}"`);
    if (min === 0 || v % 2 === 0) {
      if (v !== 0 || min === 0) s += texte(X(v), Y(0) + 19, nb(v), 14, 'class="cerne"');
      if (v !== 0) s += texte(X(0) - 14, Y(v) + 5, nb(v), 14, 'class="cerne"');
    }
  }
  for (const [nom, a, b] of lettres) s += rond(X(a), Y(b), 7, CORAIL) + texte(X(a) + 14, Y(b) - 8, nom, 18, 'font-weight="600" class="cerne"');
  if (x !== undefined) s += `<path d="M${X(x)} ${Y(y)}m0-13 4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="${SOLEIL}"/>`;
  return { l: T, h: T, X, Y, c, dedans: s };
}

/** Parts d'une figure à colorier : liste de tracés. */
export function partsFraction(forme, parts) {
  if (forme === 'disque') return { l: 200, h: 200, parts: Array.from({ length: parts }, (_, i) => part(100, 100, 92, i * 360 / parts, (i + 1) * 360 / parts, '@')) };
  if (forme === 'grille') {
    const col = parts === 100 ? 10 : Math.ceil(Math.sqrt(parts * 1.6)), rangs = parts / col, c = parts === 100 ? 20 : 48;
    if (Number.isInteger(rangs)) return { l: col * c + 8, h: rangs * c + 8, parts: Array.from({ length: parts }, (_, i) => rect(4 + (i % col) * c, 4 + Math.floor(i / col) * c, c, c, '@')) };
  }
  const c = 320 / parts;
  return { l: 328, h: 88, parts: Array.from({ length: parts }, (_, i) => rect(4 + i * c, 4, c, 80, '@')) };
}

export function horlogeSvg(h, m) {
  const aiguille = (deg, r, e, c) => { const [x, y] = polaire(110, 110, r, deg); return ligne(110, 110, x, y, `stroke-width="${e}" stroke="${c}"`); };
  let s = rond(110, 110, 102, PAPIER);
  for (let i = 0; i < 60; i++) { const g = i % 5 === 0, [a, b] = polaire(110, 110, 100, i * 6), [c, d] = polaire(110, 110, g ? 90 : 95, i * 6); s += ligne(a, b, c, d, `stroke-width="${g ? 3.5 : 1.5}"`); }
  for (let i = 1; i <= 12; i++) { const [x, y] = polaire(110, 110, 75, i * 30); s += texte(x, y + 8, i, 23); }
  return s + `<g data-aiguille="m">${aiguille(m * 6, 63, 6, BLEU)}</g><g data-aiguille="h">${aiguille((h % 12) * 30 + m / 2, 42, 9, CORAIL)}</g>${rond(110, 110, 6, ENCRE)}`;
}

const GENRES = {
  /** groupes : nombre d'objets par paquet ; enleves : objets barrés à la fin */
  objets({ emoji, n, enleves = 0, groupes }) {
    if (groupes) {
      const cols = groupes.length > 4 ? Math.ceil(groupes.length / 2) : groupes.length, G = 104;
      const max = Math.max(...groupes), k = max <= 4 ? 2 : 3, H = Math.max(1, Math.ceil(max / k)) * 32 + 14;
      return svg(cols * (G + 10), Math.ceil(groupes.length / cols) * (H + 10), groupes.map((g, i) => {
        const x = (i % cols) * (G + 10) + 5, y = Math.floor(i / cols) * (H + 10) + 5;
        return rect(x, y, G, H, PAPIER, 16) + Array.from({ length: g }, (_, j) => texte(x + G / 2 + ((j % k) - (Math.min(g, k) - 1) / 2) * 32, y + 31 + Math.floor(j / k) * 32, emoji, 25)).join('');
      }).join(''), `${groupes.length} groupes : ${groupes.join(', ')}`);
    }
    const cols = Math.min(5, n), r = Math.ceil(n / 5);
    return svg(cols * 48 + 4, r * 48 + 4, Array.from({ length: n }, (_, i) => {
      const x = (i % 5) * 48 + 26, y = Math.floor(i / 5) * 48 + 26;
      return texte(x, y + 13, emoji, 36) + (i >= n - enleves ? `<path d="M${x - 17} ${y - 17}l34 34M${x + 17} ${y - 17}l-34 34" stroke="#c41f45" stroke-width="5"/>` : '');
    }).join(''), enleves ? `${n} objets, ${enleves} barrés` : `${n} objets`);
  },
  /** Boîtes de dix : a jetons corail, puis b jetons bleus */
  dix({ a, b = 0 }) {
    const boites = Math.max(1, Math.ceil((a + b) / 10));
    let s = '';
    for (let k = 0; k < boites; k++) for (let i = 0; i < 10; i++) {
      const x = 4 + k * 214 + (i % 5) * 40, y = 4 + Math.floor(i / 5) * 40, r = k * 10 + i;
      s += rect(x, y, 40, 40, PAPIER) + (r < a ? rond(x + 20, y + 20, 14, CORAIL) : r < a + b ? rond(x + 20, y + 20, 14, BLEU) : '');
    }
    return svg(boites * 214 - 6, 88, s, b ? `${a} jetons rouges et ${b} jetons bleus` : `${a} jetons`);
  },
  /** Blocs de base dix */
  blocs({ m = 0, c = 0, d = 0, u = 0 }) {
    let x = 4, s = '';
    const quadrille = (x0, y0, k) => Array.from({ length: 9 }, (_, i) => ligne(x0 + (i + 1) * k, y0, x0 + (i + 1) * k, y0 + 10 * k, 'stroke-width=".7"') + ligne(x0, y0 + (i + 1) * k, x0 + 10 * k, y0 + (i + 1) * k, 'stroke-width=".7"')).join('');
    for (let i = 0; i < m; i++) { s += `<path d="M${x} 24l18-18h80l-18 18z" fill="#ffb3bb"/><path d="M${x + 80} 24l18-18v80l-18 18z" fill="#d93a50"/>` + rect(x, 24, 80, 80, CORAIL) + quadrille(x, 24, 8); x += 106; }
    for (let i = 0; i < c; i++) { const dx = x + (i % 5) * 26, dy = 24 - (i % 5) * 4; s += rect(dx, dy, 80, 80, '#a5dcff') + quadrille(dx, dy, 8); if (i === c - 1 || i % 5 === 4) x = dx + 90; }
    for (let i = 0; i < d; i++) { s += rect(x, 24, 9, 80, SOLEIL) + Array.from({ length: 9 }, (_, k) => ligne(x, 32 + k * 8, x + 9, 32 + k * 8, 'stroke-width=".7"')).join(''); x += i % 5 === 4 ? 20 : 14; }
    if (d) x += 4;
    for (let i = 0; i < u; i++) s += rect(x + (i % 3) * 14, 94 - Math.floor(i / 3) * 14, 10, 10, ROSE);
    if (u) x += Math.min(u, 3) * 14;
    return svg(x + 2, 108, s, [m && `${m} milliers`, c && `${c} centaines`, d && `${d} dizaines`, u && `${u} unités`].filter(Boolean).join(', '));
  },
  forme: ({ nom, couleur = 'jaune' }) => svg(100, 100, FORMES[nom](COULEURS[couleur]), 'figure'),
  solide: ({ nom }) => svg(100, 100, SOLIDES[nom], 'solide'),
  /** Suite de figures ou de nombres, avec une case vide pour « ? » */
  suite: ({ items }) => svg(items.length * 64 + 4, 68, items.map((it, i) => {
    const x = 4 + i * 64;
    if (it === '?') return rect(x + 2, 4, 56, 60, PAPIER, 12).replace('/>', ' stroke-dasharray="6 6"/>') + texte(x + 30, 45, '?', 32);
    const [f, c] = it;
    return `<g transform="translate(${x + 2} 6) scale(.56)" stroke-width="4">${FORMES[f](COULEURS[c])}</g>`;
  }).join(''), `suite : ${items.map(i => (i === '?' ? 'à trouver' : i.join(' '))).join(', ')}`),
  horloge: ({ h, m }) => svg(220, 220, horlogeSvg(h, m), 'horloge'),
  regle({ longueur, max = 12, debut = 0 }) {
    const X = v => 20 + v * 44;
    let s = `<path d="M${X(debut)} 24h${longueur * 44 - 14}l14 9-14 9h-${longueur * 44 - 14}z" fill="${CORAIL}"/><path d="M${X(debut)} 24h12v18h-12z" fill="${ROSE}"/>` + rect(6, 52, max * 44 + 28, 58, SOLEIL, 6);
    for (let i = 0; i <= max * 2; i++) s += ligne(X(i / 2), 52, X(i / 2), i % 2 ? 64 : 74, 'stroke-width="2"') + (i % 2 ? '' : texte(X(i / 2), 97, i / 2, 21));
    return svg(max * 44 + 40, 116, s, 'crayon et règle en centimètres');
  },
  fraction({ forme = 'disque', parts, pleines }) {
    const f = partsFraction(forme, parts);
    return svg(f.l, f.h, f.parts.map((p, i) => p.replace('@', i < pleines ? CORAIL : PAPIER)).join(''), `${parts} parts, ${pleines} coloriées`);
  },
  /** Figure à côtés mesurés */
  rectangle({ l, h, unite = 'cm', quadrille = false, colorie = false }) {
    const k = Math.min(300 / l, 170 / h, 46), L = l * k, H = h * k;
    let s = rect(40, 8, L, H, colorie || !quadrille ? '#bdeede' : PAPIER);
    if (quadrille) { for (let i = 1; i < l; i++) s += ligne(40 + i * k, 8, 40 + i * k, 8 + H, 'stroke-width="1"'); for (let i = 1; i < h; i++) s += ligne(40, 8 + i * k, 40 + L, 8 + i * k, 'stroke-width="1"'); }
    if (unite) s += texte(40 + L / 2, H + 32, `${nb(l)} ${unite}`, 19) + texte(L + 74, 8 + H / 2 + 6, `${nb(h)} ${unite}`, 19);
    return svg(L + (unite ? 114 : 48), H + (unite ? 42 : 16), s, unite ? `rectangle de ${nb(l)} ${unite} sur ${nb(h)} ${unite}` : `rectangle quadrillé`).replace('viewBox="0 0', `viewBox="${unite ? 0 : 32} 0`);
  },
  triangle: ({ a, b, c, unite = 'cm' }) => svg(270, 170, `<path d="M135 10 230 136H40z" fill="#bdeede"/>` + texte(135, 162, `${a} ${unite}`, 19) + texte(48, 72, `${b} ${unite}`, 19) + texte(222, 72, `${c} ${unite}`, 19), `triangle de côtés ${a}, ${b} et ${c} ${unite}`),
  angle({ deg, rapporteur = false, tourne = 0 }) {
    const cx = 160, cy = 160, bout = (a, r) => polaire(cx, cy, r, 90 - a - tourne);
    let s = '';
    if (rapporteur) {
      s += `<path d="M20 160a140 140 0 0 1 280 0z" fill="#e4f2f4"/>`;
      for (let a = 0; a <= 180; a += 10) s += ligne(...bout(a, 140), ...bout(a, a % 30 ? 130 : 122), 'stroke-width="1.6"') + (a % 30 ? '' : texte(bout(a, 107)[0], bout(a, 107)[1] + (a % 180 ? 5 : -4), a, 14));
    }
    const r = rapporteur ? 152 : 130;
    s += ligne(cx, cy, ...bout(0, r), 'stroke-width="6"') + ligne(cx, cy, ...bout(deg, r), 'stroke-width="6"');
    s += deg === 90 && !rapporteur ? `<path d="M${bout(0, 26)}L${polaire(cx, cy, 26 * Math.SQRT2, 45 - tourne)}L${bout(90, 26)}" stroke="${CORAIL}" stroke-width="4"/>` : `<path d="M${bout(0, 34)}A34 34 0 0 0 ${bout(deg, 34)}" stroke="${CORAIL}" stroke-width="5"/>`;
    return svg(320, 176, s, rapporteur ? 'angle sur un rapporteur' : 'angle').replace('viewBox="0 0 320 176"', tourne ? 'viewBox="0 0 320 300"' : 'viewBox="0 0 320 176"').replace('--h:176', `--h:${tourne ? 300 : 176}`);
  },
  bandes({ titre, noms, valeurs, pas }) {
    const max = Math.ceil(Math.max(...valeurs) / pas) * pas, H = 150, Y = v => 24 + H - v / max * H, n = noms.length;
    let s = texte(60 + n * 35, 15, titre, 16);
    for (let v = 0; v <= max; v += pas) s += ligne(46, Y(v), 52 + n * 72, Y(v), 'stroke-width="1" opacity=".35"') + texte(28, Y(v) + 5, nb(v), 14);
    s += valeurs.map((v, i) => rect(60 + i * 72, Y(v), 46, Y(0) - Y(v), TEINTES[i % 6]) + texte(83 + i * 72, 194, noms[i], 15)).join('') + `<path d="M46 24v${H}h${n * 72 + 6}" stroke-width="3"/>`;
    return svg(60 + n * 72, 200, s, `diagramme à bandes : ${noms.join(', ')}`);
  },
  circulaire({ parts }) {
    const t = somme(parts.map(p => p[1]));
    let a = 0;
    return svg(330, 176, parts.map(([nom, v, afficher], i) => {
      const s = part(88, 88, 80, a, a + v / t * 360, TEINTES[i]), [x, y] = polaire(88, 88, 50, a + v / t * 180);
      a += v / t * 360;
      return s + (afficher ? texte(x, y + 5, afficher, 15) : '') + rect(190, 26 + i * 34, 20, 20, TEINTES[i], 4) + `<text x="220" y="${42 + i * 34}" font-size="17" fill="${ENCRE}" stroke="none">${nom}</text>`;
    }).join(''), `diagramme circulaire : ${parts.map(p => `${p[0]} ${p[2] ?? ''}`).join(', ')}`);
  },
  tableau: ({ lignes }) => {
    const c = 92;
    return svg(lignes[0].length * c + 8, lignes.length * 36 + 8, lignes.map((l, i) => l.map((t, j) => rect(4 + j * c, 4 + i * 36, c, 36, i ? PAPIER : SOLEIL) + texte(4 + j * c + c / 2, 28 + i * 36, t, 16)).join('')).join(''), `tableau : ${lignes.map(l => l.join(' ')).join(' ; ')}`);
  },
  thermo({ v, min = -20, max = 20 }) {
    const X = t => 40 + (t - min) / (max - min) * 400;
    let s = `<path d="M34 34h410a10 10 0 0 1 0 20H34z" fill="${PAPIER}"/><path d="M26 38h${X(v) - 26}v12H26z" fill="${CORAIL}" stroke="none"/>` + rond(22, 44, 18, CORAIL);
    for (let t = min; t <= max; t++) s += ligne(X(t), 56, X(t), t % 5 ? 64 : 72, `stroke-width="${t % 5 ? 1.5 : 3}"`) + (t % 5 ? '' : texte(X(t), 94, nb(t), 17));
    return svg(464, 102, s + ligne(X(v), 28, X(v), 58, 'stroke-width="3"') + texte(X(v), 21, '°C', 15), 'thermomètre');
  },
  roulette: ({ secteurs }) => svg(200, 200, secteurs.map((c, i) => part(100, 100, 90, i * 360 / secteurs.length, (i + 1) * 360 / secteurs.length, COULEURS[c])).join('') + `<path d="M100 100 88 88 100 40l12 48z" fill="${PAPIER}"/>` + rond(100, 100, 8, ENCRE), `roulette : ${secteurs.join(', ')}`),
  sac: ({ billes }) => svg(240, 150, `<path d="M40 30q-40 60-20 100 100 24 200 0 20-40-20-100-20 12-40 0-20 12-40 0-20 12-40 0-20 12-40 0z" fill="#f1e2ff"/>` + billes.map((c, i) => rond(52 + (i % 5) * 34, 66 + Math.floor(i / 5) * 36, 14, COULEURS[c])).join(''), `sac de billes : ${billes.join(', ')}`),
  /** Prisme fait de cubes d'une unité */
  cubes({ l, p, h, unite }) {
    const k = Math.min(34, 190 / (l + p * 0.5), 150 / (h + p * 0.5)), d = k * 0.5, X = 6, Y = 6 + p * d;
    const L = l * k, H = h * k, D = p * d;
    let s = rect(X, Y, L, H, SOLEIL) + `<path d="M${X} ${Y}l${D}-${D}h${L}l-${D} ${D}z" fill="#fff0ad"/><path d="M${X + L} ${Y}l${D}-${D}v${H}l-${D} ${D}z" fill="#f0a018"/>`;
    const fin = 'stroke-width="1.3"';
    for (let i = 1; i < l; i++) s += `<path d="M${X + i * k} ${Y + H}V${Y}l${D}-${D}" ${fin}/>`;
    for (let i = 1; i < h; i++) s += `<path d="M${X} ${Y + i * k}h${L}l${D}-${D}" ${fin}/>`;
    for (let i = 1; i < p; i++) s += `<path d="M${X + i * d} ${Y - i * d}h${L}v${H}" ${fin}/>`;
    if (unite) s += texte(X + L / 2, Y + H + 22, `${l} ${unite}`, 17) + texte(X + L + D + 28, Y - D + H / 2 + 6, `${h} ${unite}`, 17) + texte(X + L + D / 2 + 26, Y + H + 6 - D / 2 + 8, `${p} ${unite}`, 17);
    return svg(X + L + D + (unite ? 62 : 6), Y + H + (unite ? 32 : 6), s, `prisme de ${l} sur ${p} sur ${h}`);
  },
  balance: ({ gauche, droite: d }) => svg(340, 130, `<path d="M170 34v82M130 118h80M50 34h240" stroke-width="5"/>` + rond(170, 28, 10, SOLEIL) +
    `<path d="M50 34 22 74M50 34l28 40M290 34l-28 40M290 34l28 40" stroke-width="2"/>` +
    [[50, gauche], [290, d]].map(([x, t]) => `<path d="M${x - 48} 74h96q-8 26-48 26t-48-26z" fill="${CORAIL}"/>` + texte(x, 68, t.replace('□', '?'), 21, 'class="cerne"')).join(''), `balance en équilibre : ${gauche} et ${d}`),
  /** valeurs en cents */
  monnaie: ({ pieces }) => {
    const cols = Math.min(5, pieces.length);
    return svg(cols * 60, Math.ceil(pieces.length / 5) * 56, pieces.map((v, i) => `<g transform="translate(${(i % 5) * 60} ${Math.floor(i / 5) * 56 - 2})">${piece(v)}</g>`).join(''), `monnaie : ${pieces.map(v => (v < 100 ? `${v} ¢` : argent(v / 100))).join(', ')}`);
  },
  droite: v => { const d = droiteSvg(v); return svg(d.l, d.h, d.dedans, 'droite numérique'); },
  plan: v => { const p = planSvg(v); return svg(p.l, p.h, p.dedans, 'plan cartésien'); },
  /** Opération posée : les chiffres alignés à la virgule */
  pose({ termes, op }) {
    const t = termes.map(x => String(x).replace('.', ',')), dn = Math.max(...t.map(x => (x.split(',')[1] ?? '').length));
    const al = op === '×' ? t : t.map(x => { const [e, d = ''] = x.split(','); return dn ? `${e},${d.padEnd(dn, '0')}` : e; });
    const w = Math.max(...al.map(x => x.length)), c = 28, L = (w + 1) * c + 16;
    const rang = (x, y) => [...x].map((ch, i) => texte(L - 8 - (x.length - i - 0.5) * c, y, ch, 34)).join('');
    return svg(L, al.length * 40 + 54, al.map((x, i) => rang(x, 34 + i * 40)).join('') + texte(8 + c / 2, 34 + (al.length - 1) * 40, op, 34) + ligne(4, al.length * 40 + 8, L - 4, al.length * 40 + 8, 'stroke-width="4"') + texte(L - 8 - c / 2, al.length * 40 + 42, '?', 32), `opération posée : ${al.join(` ${op} `)}`);
  },
  image: ({ t }) => svg(96, 84, texte(48, 66, t, 64, 'aria-hidden="true"'), 'image'),
  texte: ({ t }) => `<span class="grand-texte">${riche(t)}</span>`,
};
export const dessiner = v => GENRES[v.genre](v);
