// Décors et médailles dessinés en SVG. Lumière à gauche, contour brun, comme dans un livre d'images.
const ENCRE = '#4a2f22';

const nuage = (x, y, k, c = '#fff8e6') => `<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M-90 30a34 34 0 0 1 8-66 52 52 0 0 1 94-14 40 40 0 0 1 58 34 24 24 0 0 1 10 46z"/>`;
const sapin = (x, y, k, a = '#5f8246', b = '#48693a') => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round"><path d="M-8 0h16v-26h-16z" fill="#9a6238"/><path d="M0-150-54-20H54z" fill="${a}"/><path d="M0-150 14-20H54z" fill="${b}" stroke="none"/><path d="M0-150-54-20H54z" fill="none"/></g>`;
const arbre = (x, y, k, a = '#8fa84a', b = '#738c3c') => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round"><path d="M-9 0 -6-50H6L9 0z" fill="#9a6238"/><path d="M-50-52a38 38 0 0 1 6-58 48 48 0 0 1 88 0 38 38 0 0 1 6 58q-50 22-100 0z" fill="${a}"/><path d="M14-138a50 50 0 0 1 30 28 38 38 0 0 1 6 58q-22 10-44 11 38-46 8-97z" fill="${b}" stroke="none"/></g>`;
const fleur = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0v24" stroke="#5f7a2f" stroke-width="4"/><circle cx="-6" r="6" fill="${c}"/><circle cx="6" r="6" fill="${c}"/><circle cy="-6" r="6" fill="${c}"/><circle cy="6" r="6" fill="${c}"/><circle r="4" fill="#ffd35c"/></g>`;
const etoiles = (n, h) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 197 + 60) % 1200}" cy="${(i * 83 + 30) % h}" r="${1.5 + (i % 3)}" fill="#fff3c4"/>`).join('');

function chateau(x, y, k, nuit = false) {
  const mur = nuit ? '#d9b98c' : '#f3cf94', ombre = nuit ? '#b08f69' : '#dfb173', toit = '#ee7d5e', toitO = '#cf5f45', fen = nuit ? '#ffd35c' : '#7a4a30';
  const tour = (tx, h, l, t) => `<path d="M${tx} 0v-${h}h${l}V0z" fill="${mur}"/><path d="M${tx + l * 0.62} 0v-${h}h${l * 0.38}V0z" fill="${ombre}" stroke="none"/><path d="M${tx} 0v-${h}h${l}V0z" fill="none"/>
    <path d="M${tx - 12}-${h} ${tx + l / 2}-${h + t} ${tx + l + 12}-${h}z" fill="${toit}"/><path d="M${tx + l / 2}-${h + t} ${tx + l * 0.62}-${h} ${tx + l + 12}-${h}z" fill="${toitO}" stroke="none"/><path d="M${tx - 12}-${h} ${tx + l / 2}-${h + t} ${tx + l + 12}-${h}z" fill="none"/>
    <path d="M${tx + l / 2 - 8}-${h - 52}v-14a8 8 0 0 1 16 0v14z" fill="${fen}"/>`;
  const fanion = (fx, fy) => `<path d="M${fx}-${fy}v-34" fill="none"/><path d="M${fx}-${fy + 34}l28 9-28 9z" fill="#ffd35c"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ENCRE}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    ${fanion(0, 372)}${tour(-34, 260, 68, 112)}
    ${tour(-168, 176, 62, 96)}${tour(106, 196, 62, 100)}
    <path d="M-118 0v-122h20v-18h26v18h26v-18h26v18h40v-18h26v18h26v-18h26v18h20V0z" fill="${mur}"/>
    <path d="M56 0v-122h-6 16v-18h26v18h26V0z" fill="${ombre}" stroke="none"/>
    <path d="M-118 0v-122h20v-18h26v18h26v-18h26v18h40v-18h26v18h26v-18h26v18h20V0z" fill="none"/>
    <path d="M-30 0v-50a30 30 0 0 1 60 0V0z" fill="#8a5232"/><path d="M0 0v-80M-30-34h60" fill="none" stroke-width="3"/>
    <path d="M-82-52v-14a8 8 0 0 1 16 0v14zM66-52v-14a8 8 0 0 1 16 0v14z" fill="${fen}"/></g>`;
}

const cadre = (ciel, dedans) => `<svg class="decor" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ciel" x2="0" y2="1"><stop stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#ciel)"/>${dedans}</svg>`;

const DECORS = {
  accueil: () => cadre(['#8fcdc6', '#f7ecc9'], `
    ${nuage(250, 150, 1.1)}${nuage(960, 110, 1.3)}${nuage(700, 60, 0.6)}
    <path d="M0 470q150-90 320-40t330-10 300-20 250 20v400H0z" fill="#a9bf78"/>
    <path d="M0 540q300-130 600-130t600 130v280H0z" fill="#b9c25c"/>
    ${chateau(600, 440, 0.74)}
    <path d="M570 436q-30 60 30 110t-20 110-90 144h230q-20-80 30-150t-60-120-60-94z" fill="#f5cf86" stroke="${ENCRE}" stroke-width="5" stroke-linejoin="round"/>
    ${arbre(430, 470, 0.8)}${arbre(360, 500, 1)}${sapin(772, 465, 0.8)}${sapin(842, 500, 1.1)}
    ${arbre(140, 560, 1.5)}${sapin(1060, 560, 1.5)}
    ${fleur(450, 520, '#ee7d5e')}${fleur(480, 560, '#fff8e6')}${fleur(745, 540, '#fff8e6')}${fleur(770, 590, '#ee7d5e')}`),
  1: () => cadre(['#a5d8cf', '#f3f0cd'], `
    ${nuage(330, 130, 1)}${nuage(850, 90, 1.2)}
    <path d="M0 330q260-120 560-30t640-40v560H0z" fill="#c9d07a"/><path d="M0 520q360-120 700-30t500-20v340H0z" fill="#b9c25c"/>
    ${arbre(180, 400, 1.2)}${arbre(1020, 380, 1.3)}${arbre(1090, 420, 1)}
    ${[[440, 760], [520, 420], [760, 740], [690, 450], [130, 690], [270, 610], [930, 640], [1060, 730], [600, 770]].map((p, i) => fleur(...p, ['#ee7d5e', '#fff8e6', '#e79ab0'][i % 3])).join('')}`),
  2: () => cadre(['#c4e0b4', '#f4edc4'], `
    <path d="M0 300q300-80 620-20t580-20v560H0z" fill="#a9bf78"/>
    ${[90, 210, 330, 450, 570, 690, 810, 930, 1050, 1160].map((x, i) => sapin(x, 330 + (i % 3) * 14, 1.1 + (i % 2) * 0.3, '#7d9e5c', '#668549')).join('')}
    <path d="M0 400q300-60 620-10t580-10v430H0z" fill="#8fa84a"/>
    ${sapin(110, 640, 1.7)}${sapin(1090, 660, 1.8)}${sapin(230, 780, 1.4)}${sapin(980, 800, 1.4)}`),
  3: () => cadre(['#bfe4ea', '#fdf3d6'], `
    ${nuage(300, 120, 1)}${nuage(900, 150, 1.1)}
    <path d="M0 300q200-90 420-20t380-30 400 30v200H0z" fill="#a9bf78"/>
    <path d="M0 350h1200v460H0z" fill="#79c0c9"/>
    ${[[200, 430], [560, 400], [900, 450], [380, 560], [760, 600], [120, 660], [1040, 640], [540, 740]].map(([x, y]) => `<path d="M${x} ${y}q20-14 40 0t40 0 40 0" fill="none" stroke="#b7e0e2" stroke-width="6" stroke-linecap="round"/>`).join('')}
    ${sapin(120, 340, 0.9)}${sapin(180, 350, 1.1)}${sapin(1010, 340, 1.1)}${sapin(1080, 350, 0.9)}`),
  4: () => cadre(['#f4c9a8', '#fdeccb'], `
    <g stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round">
    <path d="M-60 470 230 130l250 340z" fill="#c78f72"/><path d="M230 130 300 470h180z" fill="#ab755c" stroke="none"/><path d="M168 203 230 130l54 73-30-10-24 22-28-20z" fill="#fff8e6"/>
    <path d="M680 480 980 90l300 390z" fill="#c78f72"/><path d="M980 90 1050 480h230z" fill="#ab755c" stroke="none"/><path d="M906 186 980 90l74 96-40-14-34 28-36-26z" fill="#fff8e6"/>
    <path d="M330 480 600 190l270 290z" fill="#d9a587"/><path d="M600 190 660 480h210z" fill="#bd866b" stroke="none"/><path d="M537 258 600 190l63 68-34-10-30 24-30-22z" fill="#fff8e6"/></g>
    <path d="M0 460q300-60 620-10t580-10v380H0z" fill="#d7b26a"/><path d="M0 620q300-60 620-10t580-10v220H0z" fill="#c79d57"/>
    ${sapin(150, 560, 1)}${sapin(1070, 560, 1.1)}`),
  5: () => cadre(['#ef9f95', '#fde3c0'], `
    <circle cx="900" cy="230" r="80" fill="#ffd98a"/>
    ${nuage(260, 200, 1.6, '#fbd3c0')}${nuage(980, 330, 1.8, '#fbd3c0')}${nuage(560, 130, 1, '#fbd3c0')}
    ${nuage(180, 480, 2.4)}${nuage(700, 470, 2.2, '#fdeedd')}${nuage(1080, 600, 2.4)}
    ${nuage(420, 740, 3)}${nuage(860, 800, 3.2)}${nuage(60, 800, 2.6)}`),
  6: () => cadre(['#27406b', '#e8a07f'], `
    ${etoiles(34, 330)}<path d="M190 90a62 62 0 1 0 60 92 52 52 0 0 1-60-92z" fill="#fff3c4"/>
    <path d="M0 420q260-90 600-90t600 90v400H0z" fill="#5c7a5a"/>
    ${chateau(600, 350, 0.72, true)}
    <path d="M0 520q300-90 620-40t580-10v340H0z" fill="#4b6850"/>
    ${sapin(130, 560, 1.4, '#3f5c49', '#324a3c')}${sapin(1080, 570, 1.5, '#3f5c49', '#324a3c')}`),
};
export const decor = nom => DECORS[nom]();

export const etoileSvg = pleine => `<svg viewBox="0 0 24 24" class="etoile${pleine ? ' pleine' : ''}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`;
export const etoilesSvg = n => [1, 2, 3].map(i => etoileSvg(i <= n)).join('');

const METAUX = { or: ['#ffd35c', '#e0a526'], argent: ['#e6ebee', '#a9b5bc'], bronze: ['#e9ab78', '#b87443'] };
/** Badge de temps : un chronomètre en or, en argent ou en bronze. */
export const badgeSvg = metal => {
  const [a, b] = METAUX[metal] ?? ['#efe6d6', '#cfc2ad'];
  return `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="${ENCRE}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M20 3h8v6h-8z" fill="${b}"/><circle cx="24" cy="27" r="17" fill="${b}"/><circle cx="24" cy="27" r="12" fill="${a}"/><path d="M24 19v8l5 4" fill="none"/></svg>`;
};

const DESSINS = {
  drapeau: '<path d="M22 48V16M22 17h22l-6 7 6 7H22" fill="#fff8e6"/>',
  etoile: '<path d="M32 14l5 11 12 1.5-9 8 2.5 12L32 40.5 21.5 46.5l2.5-12-9-8L27 25z" fill="#fff8e6"/>',
  chateau: '<path d="M16 46V24h6v5h6v-5h8v5h6v-5h6v22z" fill="#fff8e6"/><path d="M28 46v-7a4 4 0 0 1 8 0v7z" fill="currentColor"/>',
  chrono: '<circle cx="32" cy="33" r="14" fill="#fff8e6"/><path d="M32 25v8l5 4M28 14h8" fill="none"/>',
  ampoule: '<path d="M27 40a12 12 0 1 1 10 0v4H27z" fill="#fff8e6"/><path d="M28 49h8" fill="none"/>',
  livre: '<path d="M32 21q-8-5-17-3v25q9-2 17 3 8-5 17-3V18q-9-2-17 3zM32 21v25" fill="#fff8e6"/>',
};
const FONDS = { drapeau: '#ee7d5e', etoile: '#f0b429', chateau: '#c2788f', chrono: '#4f9fae', ampoule: '#8fa84a', livre: '#b98555' };
export const medailleSvg = (icone, gagnee) => {
  const fond = gagnee ? FONDS[icone] : '#d9cdb9';
  return `<svg viewBox="0 0 64 64" class="medaille" style="color:${fond}" aria-hidden="true" stroke="${gagnee ? ENCRE : '#a3937c'}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="32" r="29" fill="${fond}"/>${gagnee ? DESSINS[icone] : DESSINS[icone].replaceAll('#fff8e6', '#efe6d6')}</svg>`;
};
