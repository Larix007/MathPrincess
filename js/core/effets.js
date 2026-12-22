// Particules : confettis, éclats et petite vie dans les décors. Rien ne bouge si l'appareil demande moins d'animations.
const calme = { get matches() { return matchMedia('(prefers-reduced-motion: reduce)').matches; } };
const VIVES = ['#ff5f7e', '#ffcb2e', '#5fd048', '#3fa9ff', '#b06bff', '#ff96cb'];
const hasard = (a, b) => a + Math.random() * (b - a);
const parmi = liste => liste[Math.floor(Math.random() * liste.length)];

function etoile(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; c.lineTo(q * Math.cos(a), q * Math.sin(a)); }
  c.closePath();
}

/** Lance des particules dans `parent`, puis retire la toile quand tout est retombé. */
function lancer(parent, creer) {
  if (calme.matches || !parent) return;
  const toile = document.createElement('canvas'), c = toile.getContext('2d'), k = Math.min(devicePixelRatio || 1, 2);
  toile.className = 'feu';
  toile.setAttribute('aria-hidden', 'true');
  toile.width = innerWidth * k; toile.height = innerHeight * k;
  parent.append(toile);
  let grains = creer(), avant = performance.now();
  requestAnimationFrame(function image(t) {
    if (!toile.isConnected) return;
    const dt = Math.min(0.04, (t - avant) / 1000);
    avant = t;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const g of grains) {
      if ((g.attente -= dt) > 0) continue;
      g.vie -= dt; g.vy += g.poids * dt; g.vx *= 1 - g.air * dt; g.vy *= 1 - g.air * dt;
      g.x += g.vx * dt; g.y += g.vy * dt; g.angle += g.tour * dt;
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, g.vie * 2.5));
      c.translate(g.x, g.y); c.rotate(g.angle);
      c.fillStyle = g.couleur;
      if (g.forme === 'ruban') { c.scale(1, Math.cos(g.angle * 2.3)); c.fillRect(-g.r, -g.r * 0.6, 2 * g.r, 1.2 * g.r); }
      else if (g.forme === 'etoile') { etoile(c, g.r); c.fill(); }
      else { c.beginPath(); c.arc(0, 0, g.r * 0.6, 0, 7); c.fill(); }
      c.restore();
    }
    grains = grains.filter(g => g.vie > 0 && g.y < innerHeight + 40);
    if (grains.length) requestAnimationFrame(image); else toile.remove();
  });
}
const grain = (x, y, angle, vitesse, o) => ({ x, y, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse, angle: hasard(0, 6), tour: hasard(-7, 7), r: hasard(5, 9), vie: 1, poids: 700, air: 1.4, attente: 0, couleur: parmi(VIVES), forme: 'ruban', ...o });

/** Petites étoiles qui jaillissent d'un ou de plusieurs éléments. */
export function eclats(...elements) {
  lancer(document.body, () => elements.flatMap((e, i) => {
    const r = e.getBoundingClientRect(), nombre = elements.length > 1 ? 6 : 26;
    return Array.from({ length: nombre }, () => grain(r.left + r.width / 2, r.top + r.height / 2, hasard(0, 6.3), hasard(120, elements.length > 1 ? 280 : 520),
      { forme: parmi(['etoile', 'etoile', 'rond']), vie: hasard(0.5, 0.9), attente: elements.length > 1 ? i * 0.045 : 0, poids: 500, couleur: parmi(['#ffcb2e', '#ffe873', '#ffffff', ...VIVES.slice(0, 2)]) }));
  }));
}

/** Deux canons à confettis, puis une pluie. Plus il y a d'étoiles, plus la fête est grande. */
export function feuArtifice(parent, etoiles) {
  const L = innerWidth, H = innerHeight, n = 24 + etoiles * 22;
  lancer(parent, () => [
    ...Array.from({ length: n }, (_, i) => grain(i % 2 ? L + 10 : -10, H * 0.8, i % 2 ? hasard(-2.5, -1.9) : hasard(-1.25, -0.65), hasard(700, 1500) * Math.min(1.1, H / 800 + 0.2), { vie: hasard(2, 3.2), attente: 0.3 + (i % 3) * 0.22, forme: parmi(['ruban', 'ruban', 'etoile', 'rond']) })),
    ...Array.from({ length: n }, () => grain(hasard(0, L), -20, 1.57, hasard(60, 160), { vie: 4.5, poids: 120, air: 0.7, attente: hasard(0.9, 2.6) })),
  ]);
}

/** La vie du décor : pétales, lucioles, reflets, neige ou étoiles. Retourne une fonction pour l'arrêter. */
const AMBIANCES = {
  accueil: { couleurs: ['#ffb3d1', '#ffffff', '#ffd9e8'], vy: [14, 34], vx: [8, 26], r: [3, 6], forme: 'petale', n: 22 },
  1: { couleurs: ['#ffb3d1', '#ffffff', '#ffd9e8'], vy: [14, 34], vx: [8, 26], r: [3, 6], forme: 'petale', n: 20 },
  2: { couleurs: ['#fff7a8', '#d8ff9c'], vy: [-12, 6], vx: [-9, 9], r: [2, 4], forme: 'lueur', n: 26 },
  3: { couleurs: ['#ffffff'], vy: [0, 0], vx: [-3, 3], r: [4, 9], forme: 'reflet', n: 26 },
  4: { couleurs: ['#ffffff'], vy: [28, 62], vx: [-12, 14], r: [2, 5], forme: 'rond', n: 48 },
  5: { couleurs: ['#fff3b0', '#ffffff'], vy: [-10, -3], vx: [-4, 4], r: [4, 9], forme: 'reflet', n: 26 },
  6: { couleurs: ['#ffd76a', '#ffb3f0', '#9fe4ff'], vy: [-14, -3], vx: [-8, 8], r: [2, 4.5], forme: 'lueur', n: 34 },
};
export function ambiance(fond, nom) {
  if (calme.matches || !fond) return () => {};
  const a = AMBIANCES[nom], toile = document.createElement('canvas'), c = toile.getContext('2d');
  toile.className = 'ambiance';
  fond.append(toile);
  let L = 0, H = 0, arret = false, avant = 0;
  const taille = () => { L = toile.width = fond.clientWidth; H = toile.height = fond.clientHeight; };
  taille();
  const vol = Array.from({ length: a.n }, () => ({ x: hasard(0, L), y: hasard(0, H), vx: hasard(...a.vx), vy: hasard(...a.vy), r: hasard(...a.r), phase: hasard(0, 6), couleur: parmi(a.couleurs) }));
  requestAnimationFrame(function image(t) {
    if (arret) return;
    requestAnimationFrame(image);
    if (t - avant < 32 || document.hidden) return; // 30 images par seconde suffisent, la pile dure plus longtemps
    const dt = Math.min(0.08, (t - avant) / 1000);
    avant = t;
    c.clearRect(0, 0, L, H);
    for (const g of vol) {
      g.phase += dt * 1.6;
      g.x = (g.x + (g.vx + Math.sin(g.phase) * 12) * dt + L + 20) % (L + 20);
      g.y = (g.y + g.vy * dt + H + 20) % (H + 20);
      const eclat = 0.5 + 0.5 * Math.sin(g.phase * 1.4);
      c.save();
      c.translate(g.x - 10, g.y - 10);
      c.fillStyle = g.couleur;
      if (a.forme === 'petale') { c.rotate(g.phase); c.scale(1, 0.55 + 0.4 * Math.sin(g.phase * 1.3)); c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, 0, g.r, g.r * 0.62, 0, 0, 7); c.fill(); }
      else if (a.forme === 'lueur') { c.globalAlpha = eclat * 0.28; c.beginPath(); c.arc(0, 0, g.r * 3, 0, 7); c.fill(); c.globalAlpha = eclat; c.beginPath(); c.arc(0, 0, g.r, 0, 7); c.fill(); }
      else if (a.forme === 'reflet') { const q = g.r * eclat; c.globalAlpha = eclat; c.beginPath(); c.moveTo(0, -q); c.quadraticCurveTo(0, 0, q, 0); c.quadraticCurveTo(0, 0, 0, q); c.quadraticCurveTo(0, 0, -q, 0); c.quadraticCurveTo(0, 0, 0, -q); c.fill(); }
      else { c.globalAlpha = 0.85; c.beginPath(); c.arc(0, 0, g.r, 0, 7); c.fill(); }
      c.restore();
    }
  });
  addEventListener('resize', taille);
  return () => { arret = true; removeEventListener('resize', taille); };
}
