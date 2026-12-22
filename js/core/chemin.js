// Le chemin de progression, commun à tous les jeux. Un monde = un écran, sans défilement.
import { el, fenetre, fermerFenetres, formaterTemps, ICONES } from './dom.js';
import { decor, etoile, etoiles, badge, objet, princesse } from './illustrations.js';
import { ambiance } from './effets.js';

const NOMS_BADGES = { or: 'or', argent: 'argent', bronze: 'bronze' };
export const nomBadge = b => NOMS_BADGES[b];

/** Place `n` étapes en serpentin, du bas vers le haut. */
export function serpentin(n, largeur, hauteur) {
  const margeX = 44, haut = 40, bas = 52;
  let colonnes = 3;
  for (let c = 3; c <= n; c++) {
    const pasX = (largeur - 2 * margeX) / (c - 1), pasY = (hauteur - haut - bas) / Math.max(1, Math.ceil(n / c) - 1);
    colonnes = c;
    if (pasY >= (largeur > 700 ? 125 : 92) || (pasX < 84 && pasY >= 62) || pasX < 64) break; // sur un écran très bas, des étapes plus serrées plutôt qu'empilées
  }
  const rangees = Math.ceil(n / colonnes);
  const pasX = Math.min(150, (largeur - 2 * margeX) / (colonnes - 1));
  const pasY = Math.min(150, rangees > 1 ? (hauteur - haut - bas) / (rangees - 1) : 0);
  const x0 = (largeur - pasX * (colonnes - 1)) / 2, y0 = hauteur - bas - (hauteur - haut - bas - pasY * (rangees - 1)) / 2;
  const vague = Math.min(11, Math.max(0, (pasY - 74) / 2));
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / colonnes), k = i % colonnes, c = r % 2 ? colonnes - 1 - k : k;
    return [x0 + c * pasX, y0 - r * pasY + (c % 2 ? -vague : vague)];
  });
}

function courbe(points) {
  let d = `M${points[0]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    const t = 0.19;
    d += `C${p1[0] + (p2[0] - p0[0]) * t} ${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t} ${p2[1] - (p3[1] - p1[1]) * t} ${p2}`;
  }
  return d;
}

/**
 * @param {{jeu, progression, module, aller:(chemin:string)=>void}} ctx
 * module.apercu(n) → { titre?: 'Les fractions', resume: '5 mots', temps: {or, argent, bronze} }
 */
export function afficherChemin(racine, ctx, monde) {
  const { jeu, progression, module, aller } = ctx;
  const prochain = progression.prochain();
  monde ??= jeu.mondes.find(m => prochain >= m.debut && prochain <= m.fin);
  const total = monde.fin - monde.debut + 1;
  const zone = el('div.etapes');
  const changer = delta => {
    const m = jeu.mondes[jeu.mondes.indexOf(monde) + delta];
    if (m) aller(`#/${jeu.id}/monde/${m.numero}`);
  };
  const premier = monde === jeu.mondes[0], dernier = monde === jeu.mondes.at(-1);
  const page = el('section.page.chemin', { 'data-monde': monde.numero },
    el('div.fond', { html: decor(monde.numero) }),
    el('header.barre', {},
      el('button.rond', { 'aria-label': 'Accueil', onclick: () => aller('#/'), html: ICONES.retour }),
      el('h1', {}, jeu.nom),
      el('span.compteur', { 'aria-label': `${progression.statistiques().etoiles} étoiles`, html: etoile(true) + progression.statistiques().etoiles }),
      el('button.rond', { 'aria-label': 'Succès', onclick: () => aller(`#/${jeu.id}/succes`), html: objet('coupe') })),
    zone,
    el('nav.mondes', { 'aria-label': 'Mondes' },
      el('button.rond', { 'aria-label': 'Monde précédent', disabled: premier, onclick: () => changer(-1), html: ICONES.retour }),
      el('div', {}, el('h2', {}, monde.nom), el('p', {}, `${monde.annee} · niveaux ${monde.debut} à ${monde.fin}`)),
      el('button.rond', { 'aria-label': 'Monde suivant', disabled: dernier, onclick: () => changer(1), html: ICONES.suivant })));
  racine.replaceChildren(page);

  let depart = null; // glisser du doigt pour changer de monde
  zone.addEventListener('pointerdown', e => { depart = [e.clientX, e.clientY]; });
  zone.addEventListener('pointerup', e => {
    if (!depart) return;
    const dx = e.clientX - depart[0], dy = e.clientY - depart[1];
    depart = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) changer(dx < 0 ? 1 : -1);
  });

  const etapes = Array.from({ length: total }, (_, i) => {
    const n = monde.debut + i, fait = progression.niveau(n), ouvert = progression.ouvert(n);
    const etat = fait ? `réussi, ${fait.etoiles} étoile${fait.etoiles > 1 ? 's' : ''}` : ouvert ? 'à jouer' : 'verrouillé';
    return el(`button.etape${fait ? '.faite' : ''}${n === prochain ? '.active' : ''}`,
      { 'aria-label': `Niveau ${n}, ${etat}`, disabled: !ouvert, onclick: () => presenter(n) },
      ouvert ? el('span.numero', {}, String(n)) : el('span.numero', { html: objet('cadenas') }),
      fait && el('span.etoiles', { html: etoiles(fait.etoiles) }),
      fait?.badge && el('span.badge', { html: badge(fait.badge) }));
  });

  const placer = () => {
    const { width: l, height: h } = zone.getBoundingClientRect();
    if (!l || !h) return;
    const points = serpentin(total, l, h);
    const faits = etapes.filter(e => !e.disabled).length;
    const ecart = points.length > 1 ? Math.min(...points.slice(1).map((p, i) => Math.max(Math.abs(p[1] - points[i][1]), Math.abs(p[0] - points[i][0])))) : 150;
    zone.replaceChildren(
      el('div.route', { html: `<svg width="${l}" height="${h}" aria-hidden="true">${['ombre', 'bord', 'sable'].map(c => `<path class="${c}" d="${courbe(points)}"/>`).join('')}${faits > 1 && progression.niveau(monde.debut) ? `<path class="parcouru" d="${courbe(points.slice(0, faits))}"/>` : ''}<path class="pointille" d="${courbe(points)}"/></svg>` }),
      ...etapes);
    etapes.forEach((e, i) => { e.style.left = `${points[i][0]}px`; e.style.top = `${points[i][1]}px`; });
    // La princesse se tient sur le prochain niveau, s'il y a la place.
    const ici = points[prochain - monde.debut];
    if (ici && ecart >= 62) {
      const taille = Math.min(92, Math.max(50, ecart * 0.72));
      zone.append(el('span.heroine', { style: `left:${ici[0]}px;top:${Math.max(taille + 2, ici[1] - 24)}px;height:${taille}px`, html: princesse(), 'aria-hidden': 'true' }));
    }
  };
  const suivi = new ResizeObserver(placer);
  suivi.observe(zone);

  function presenter(n) {
    const fait = progression.niveau(n), { titre, resume, temps } = module.apercu(n);
    fenetre(`Niveau ${n}`, [
      titre && el('p.sujet', {}, titre),
      el('div.trio', { html: etoiles(fait?.etoiles ?? 0) }),
      el('p.resume', {}, resume),
      el('ul.temps', { 'aria-label': 'Badges de temps' }, ['bronze', 'argent', 'or'].map(b =>
        el('li', { class: fait?.badge === b ? 'gagne' : '' }, el('span', { html: badge(b) }), formaterTemps(temps[b])))),
      fait && el('p.discret', {}, `Ton meilleur temps : ${formaterTemps(fait.secondes)}`),
      el('button.gros', { autofocus: true, onclick: () => { fermerFenetres(); aller(`#/${jeu.id}/${n}`); } },
        progression.partie(n) ? 'Continuer' : fait ? 'Rejouer' : 'Jouer'),
    ], { classe: 'petite' });
  }
  const arreter = ambiance(page.querySelector('.fond'), monde.numero);
  return () => { suivi.disconnect(); arreter(); };
}
