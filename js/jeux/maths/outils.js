// Hasard reproductible, écriture des nombres et mise en forme des énoncés.

/** Une même graine redonne toujours les mêmes questions : on peut reprendre une partie. */
export function hasard(graine) {
  let a = graine >>> 0;
  const suivant = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const h = {
    ent: (min, max) => min + Math.floor(suivant() * (max - min + 1)),
    un: liste => liste[Math.floor(suivant() * liste.length)],
    oui: (p = 0.5) => suivant() < p,
    melange: liste => {
      const l = [...liste];
      for (let i = l.length - 1; i > 0; i--) { const j = h.ent(0, i); [l[i], l[j]] = [l[j], l[i]]; }
      return l;
    },
    plusieurs: (liste, k) => h.melange(liste).slice(0, k),
    /** k entiers différents entre min et max. */
    distincts: (k, min, max) => {
      const s = new Set();
      while (s.size < k) s.add(h.ent(min, max));
      return [...s];
    },
  };
  return h;
}

const arrondi = x => Math.round(x * 1e6) / 1e6;
export const egaux = (a, b) => Math.abs(a - b) < 1e-9;

/** 12345.6 → « 12 345,6 » */
export function nb(x) {
  const [e, d] = String(Math.abs(arrondi(x))).split('.');
  return (x < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (d ? `,${d}` : '');
}
/** Avec un nombre fixe de décimales : 3.5 → « 3,50 » */
export const dec = (x, n) => {
  const [e, d] = Math.abs(x).toFixed(n).split('.');
  return (x < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (d ? `,${d}` : '');
};
export const argent = x => `${dec(x, 2)}\u00a0$`;
/** « 3,5 » ou « −4 » → nombre ; NaN si ce n'en est pas un. */
export const lire = t => (/\d/.test(t) ? Number(t.replace(/\s/g, '').replace(',', '.').replace('−', '-')) : NaN);

export const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export const premier = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const somme = l => l.reduce((a, b) => a + b, 0);

const espaces = t => t.replace(/ ([?!:;%$¢»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** `{3/4}` devient une fraction, `5^2` un exposant, `□` la case à remplir. */
export const riche = t => espaces(String(t))
  .replace(/</g, '&lt;')
  .replace(/\{([^/}]+)\/([^}]+)\}/g, '<span class="fraction"><span>$1</span><span>$2</span></span>')
  .replace(/\^(\d+)/g, '<sup>$1</sup>')
  .replace(/□/g, '<span class="trou"></span>');

const PARTS = { 2: 'demi', 3: 'tiers', 4: 'quart' };
const ORDINAUX = { 5: 'cinquième', 6: 'sixième', 7: 'septième', 8: 'huitième', 9: 'neuvième', 10: 'dixième', 12: 'douzième', 100: 'centième' };
function direFraction(a, b) {
  const nom = PARTS[b] ?? ORDINAUX[b];
  if (!nom || !/^\d+$/.test(a)) return `${a} sur ${b}`;
  return `${a === '1' ? 'un' : a} ${nom}${a === '1' || nom === 'tiers' ? '' : 's'}`;
}
/** Retire les images qui accompagnent un texte. Une image seule reste. */
const sansImages = t => t.replace(/\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f\p{Emoji_Modifier}]*/gu, '').trim() || t;
/** Le même énoncé, prêt pour la lecture à voix haute. */
export const parole = t => sansImages(String(t))
  .replace(/\{([^/}]+)\/([^}]+)\}/g, (_, a, b) => direFraction(a, b))
  .replace(/(\d)\u00a0(?=\d)/g, '$1')
  .replace(/\^2\b/g, ' au carré').replace(/\^3\b/g, ' au cube').replace(/\^(\d+)/g, ' exposant $1')
  .replace(/□/g, ' combien ').replace(/−(?=\d)/g, ' moins ').replace(/−/g, ' moins ').replace(/×/g, ' fois ')
  .replace(/÷/g, ' divisé par ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ').replace(/</g, ' plus petit que ').replace(/>/g, ' plus grand que ')
  .replace(/cm²/g, 'centimètres carrés').replace(/m²/g, 'mètres carrés').replace(/cm³/g, 'centimètres cubes')
  .replace(/\s+/g, ' ').trim();
