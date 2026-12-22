// Une façon de répondre par sorte de question.
//
// Chaque fabrique reçoit (q, ctx) et retourne :
//   zone?      ce qui va sous l'énoncé            image?   remplace le dessin de l'énoncé
//   lire?()    la réponse prête à valider, ou null si elle est incomplète (sans `lire`, tout se joue au toucher)
//   montrer()  affiche la bonne réponse           aider?() ajoute un coup de pouce visuel
//   touche?(e) clavier physique ; retourne vrai si la touche a servi
// ctx : { juste(), faute(), change(), trou }
import { el, bulle, ICONES } from '../../core/dom.js';
import { jouer } from '../../core/sons.js';
import { nb, dec, riche, parole, somme } from './outils.js';
import { dessiner, droiteSvg, planSvg, horlogeSvg, partsFraction, piece } from './dessins.js';
import { juger, bonneReponse } from './questions.js';

/** Taille des cartes selon le texte le plus long : `.moyennes`, `.longues` (voir css/matieres.css). */
const ampleur = (l, moyen, long) => { const m = Math.max(...l.map(t => t.length)); return m > long ? '.longues' : m > moyen ? '.moyennes' : ''; };
const texte = t => el('span', { html: riche(t) });
const svg = (l, h, dedans, attributs = '') => `<svg viewBox="0 0 ${l} ${h}" style="--l:${l};--h:${h}" stroke="#3a2465" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none" ${attributs}>${dedans}</svg>`;
/** Position du doigt dans les unités du dessin. */
function position(image, e) {
  const s = image.querySelector('svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse());
  return [p.x, p.y];
}
function glisser(image, suivre) {
  let actif = false;
  image.addEventListener('pointerdown', e => { actif = true; image.setPointerCapture(e.pointerId); suivre(position(image, e), true); });
  image.addEventListener('pointermove', e => { if (actif) suivre(position(image, e), false); });
  for (const fin of ['pointerup', 'pointercancel']) image.addEventListener(fin, () => { actif = false; });
}
const secouer = e => { e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); };

function pave(q, ctx) {
  let saisie = '';
  const peindre = () => { if (ctx.trou) { ctx.trou.textContent = saisie; ctx.trou.classList.toggle('plein', !!saisie); } ctx.change(); };
  const taper = c => {
    if (c === ',') { if (saisie.includes(',')) return; if (!/\d/.test(saisie)) saisie += '0'; }
    if (c === '−') { saisie = saisie.startsWith('−') ? saisie.slice(1) : `−${saisie}`; } else if (saisie.length < 8) saisie += c;
    jouer('touche');
    peindre();
  };
  const effacer = () => { saisie = saisie.slice(0, -1); peindre(); };
  const touche = c => el('button.touche', { onclick: () => taper(c), 'aria-label': c === ',' ? 'virgule' : c === '−' ? 'moins' : c }, c);
  const zone = el('div.pave', { role: 'group', 'aria-label': 'Chiffres' },
    [...'12345'].map(touche), q.negatif ? touche('−') : q.virgule && touche(','), [...'67890'].map(touche),
    el(`button.touche.effacer${q.negatif || q.virgule ? '' : '.haute'}`, { 'aria-label': 'Effacer', onclick: effacer, html: ICONES.effacer }));
  return {
    zone,
    lire: () => (/\d/.test(saisie) ? saisie : null),
    rate() { saisie = ''; if (ctx.trou) secouer(ctx.trou); peindre(); },
    montrer() { saisie = q.expr?.includes('$') && q.virgule ? dec(q.reponse, 2) : nb(q.reponse); peindre(); },
    touche(e) {
      const c = e.key === '.' ? ',' : e.key === '-' ? '−' : e.key;
      if (/^\d$/.test(c) || (c === ',' && q.virgule) || (c === '−' && q.negatif)) taper(c);
      else if (c === 'Backspace') effacer();
      else return false;
      return true;
    },
  };
}

function choix(q, ctx) {
  const images = q.options.some(o => o.v), long = Math.max(...q.options.map(o => (o.t ?? '').replace(/\{.*?\}/g, 'xx').length));
  const boutons = q.options.map((o, i) => el('button.option', { 'aria-label': o.v ? `Choix ${i + 1} : ${o.v.n ?? 'image'}` : parole(o.t), onclick: () => choisir(i) }, o.v ? el('span.dessin', { html: dessiner(o.v) }) : texte(o.t)));
  function choisir(i) {
    if (juger(q, i)) { montrer(); ctx.juste(); } else { boutons[i].disabled = true; boutons[i].classList.add('fausse'); secouer(boutons[i]); ctx.faute(); }
  }
  function montrer() {
    boutons[q.bon].classList.add('bonne');
    if (ctx.trou && q.options[q.bon].t) { ctx.trou.innerHTML = riche(q.options[q.bon].t); ctx.trou.classList.add('plein'); }
  }
  return {
    zone: el(`div.options.choix${images ? '.images' : ''}${long > 14 ? '.longues' : ''}`, { style: `--n:${boutons.length}` }, boutons),
    grande: images,
    montrer,
    touche(e) { const i = Number(e.key) - 1; if (!boutons[i] || boutons[i].disabled) return false; choisir(i); return true; },
  };
}

function droite(q, ctx) {
  let k = null;
  const n = Math.round((q.max - q.min) / q.pas), valeur = () => Math.round((q.min + k * q.pas) * 1e6) / 1e6;
  const image = el('div.visuel.tactile', { role: 'slider', tabindex: '0', 'aria-label': q.consigne, 'aria-valuemin': 0, 'aria-valuemax': n });
  const peindre = () => {
    const d = droiteSvg({ ...q, marque: k === null ? undefined : q.min + k * q.pas });
    image.innerHTML = svg(d.l, d.h, d.dedans, 'aria-hidden="true"');
    image.setAttribute('aria-valuenow', k ?? 0);
    ctx.change();
  };
  const aller = x => { const m = Math.max(0, Math.min(n, x)); if (m !== k) { k = m; jouer('touche'); peindre(); } };
  glisser(image, ([x]) => aller(Math.round((x - 34) / (640 - 68) * n)));
  const pas = d => aller((k ?? (d > 0 ? -1 : n + 1)) + d);
  peindre();
  return {
    image,
    zone: el('div.fleches', {},
      el('button.rond', { 'aria-label': 'Un pas à gauche', onclick: () => pas(-1), html: ICONES.retour }),
      el('span', {}, q.format ? 'Touche la ligne du temps.' : 'Touche la droite ou les flèches.'),
      el('button.rond', { 'aria-label': 'Un pas à droite', onclick: () => pas(1), html: ICONES.suivant })),
    lire: () => (k === null ? null : Math.abs(q.min + k * q.pas - q.valeur) < q.pas / 1000 ? q.valeur : valeur()),
    rate: () => secouer(image),
    montrer() { k = Math.round((q.valeur - q.min) / q.pas); peindre(); },
    touche(e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false; pas(e.key === 'ArrowLeft' ? -1 : 1); return true; },
  };
}

function ordre(q, ctx) {
  let k = 0;
  const poser = i => { boutons[i].disabled = true; boutons[i].classList.add('bonne'); boutons[i].append(el('i.rang', {}, String(++k))); };
  const boutons = q.cartes.map((t, i) => el('button.option', { 'aria-label': parole(t), onclick: () => {
    if (i !== q.ordre[k]) { secouer(boutons[i]); return ctx.faute(); }
    poser(i);
    if (k === q.ordre.length) ctx.juste(); else jouer('touche');
  } }, texte(t)));
  return {
    zone: el(`div.options${ampleur(q.cartes, 11, 18)}`, { style: `--n:${boutons.length}` }, boutons),
    montrer() { while (k < q.ordre.length) poser(q.ordre[k]); },
  };
}

function paires(q, ctx) {
  let choisi = null, faites = 0;
  const lier = (g, d) => { for (const b of [gauche[g], droite_[d]]) { b.disabled = true; b.classList.remove('choisie'); b.classList.add('bonne', `lien-${g}`); } faites++; };
  const toucher = (cote, i) => {
    const b = [gauche, droite_][cote][i];
    if (!choisi || choisi[0] === cote) {
      if (choisi) [gauche, droite_][cote][choisi[1]].classList.remove('choisie');
      choisi = choisi && choisi[1] === i ? null : [cote, i];
      b.classList.toggle('choisie', !!choisi);
      return jouer('touche');
    }
    const [g, d] = cote ? [choisi[1], i] : [i, choisi[1]], autre = [gauche, droite_][1 - cote][choisi[1]];
    choisi = null;
    autre.classList.remove('choisie');
    if (q.liens[g] !== d) { secouer(b); secouer(autre); return ctx.faute(); }
    lier(g, d);
    if (faites === q.liens.length) ctx.juste(); else jouer('mot');
  };
  const faire = (liste, cote) => liste.map((t, i) => el('button.option', { 'aria-label': parole(t), onclick: () => toucher(cote, i) }, texte(t)));
  const gauche = faire(q.gauche, 0), droite_ = faire(q.droite, 1);
  return {
    zone: el(`div.paires${ampleur([...q.gauche, ...q.droite], 11, 20)}`, {}, el('div', {}, gauche), el('div', {}, droite_)),
    grande: true,
    montrer() { q.liens.forEach((d, g) => { if (!gauche[g].disabled) lier(g, d); }); },
  };
}

function cible(q, ctx) {
  let pris = [], aide = false;
  const montant = v => (v < 100 ? `${v} ¢` : `${v / 100} $`);
  const boutons = q.nombres.map((v, i) => el('button', { class: q.monnaie ? 'piece' : 'option', 'aria-label': q.monnaie ? montant(v) : String(v), onclick: () => prendre(i) },
    q.monnaie ? el('span', { html: svg(60, 60, piece(v), 'aria-hidden="true"') }) : String(v)));
  const bourse = el('div.bourse', { 'aria-live': 'polite' });
  function prendre(i) {
    if (q.repetable) { if (pris.length >= 14) return bulle('Le porte-monnaie est plein.'); pris.push(i); } else if (pris.includes(i)) pris = pris.filter(x => x !== i); else if (!q.combien || pris.length < q.combien) pris.push(i); else pris = [...pris.slice(1), i];
    jouer('touche');
    peindre();
  }
  function peindre() {
    if (q.repetable) {
      const t = somme(pris.map(i => q.nombres[i]));
      bourse.replaceChildren(...(pris.length ? pris.map((i, k) => el('button.jeton', { 'aria-label': `Retirer ${montant(q.nombres[i])}`, onclick: () => { pris.splice(k, 1); peindre(); }, html: svg(60, 60, piece(q.nombres[i]), 'aria-hidden="true"') })) : [el('span', {}, 'Touche l’argent pour payer.')]),
        aide && pris.length ? el('b', {}, `= ${t < 100 ? `${t} ¢` : `${(t / 100).toFixed(2).replace('.', ',')} $`}`) : '');
    } else {
      boutons.forEach((b, i) => { b.classList.toggle('choisie', pris.includes(i)); b.setAttribute('aria-pressed', pris.includes(i)); });
      bourse.textContent = pris.length ? pris.map(i => q.nombres[i]).join(' + ') : 'Touche deux nombres.';
    }
    ctx.change();
  }
  peindre();
  return {
    zone: el('div.cible', {}, bourse, el(q.monnaie ? 'div.pieces' : 'div.options', { style: `--n:${q.monnaie ? 4 : 3}` }, boutons)),
    lire: () => (pris.length ? pris.map(i => q.nombres[i]) : null),
    rate: () => secouer(bourse),
    aider() { aide = true; peindre(); },
    montrer() { pris = []; for (const v of bonneReponse(q)) pris.push(q.nombres.findIndex((x, i) => x === v && (q.repetable || !pris.includes(i)))); aide = true; peindre(); },
  };
}

function trier(q, ctx) {
  const pris = q.cartes.map(() => false);
  const peindre = () => { boutons.forEach((b, i) => { b.classList.toggle('choisie', pris[i]); b.setAttribute('aria-pressed', pris[i]); }); ctx.change(); };
  const boutons = q.cartes.map((t, i) => el('button.option', { 'aria-label': parole(t), onclick: () => { pris[i] = !pris[i]; jouer('touche'); peindre(); } }, texte(t)));
  return {
    zone: el(`div.options.trier${ampleur(q.cartes, 9, 26)}`, { style: '--n:3' }, boutons),
    lire: () => (pris.some(Boolean) ? pris : null),
    rate() { q.bons.forEach((bon, i) => { if (pris[i] && !bon) { pris[i] = false; secouer(boutons[i]); } }); peindre(); },
    montrer() { q.bons.forEach((bon, i) => { pris[i] = false; boutons[i].classList.toggle('bonne', bon); }); peindre(); },
  };
}

function peindreParts(q, ctx) {
  const f = partsFraction(q.forme, q.parts), pris = Array(q.parts).fill(false), compte = () => pris.filter(Boolean).length;
  const image = el('div.visuel.tactile', { role: 'group', 'aria-label': `Figure en ${q.parts} parts`, html: svg(f.l, f.h, f.parts.map((p, i) => p.replace('/>', ` data-part="${i}" role="button" tabindex="0" aria-label="Part ${i + 1}"/>`)).join('')) });
  const formes = [...image.querySelectorAll('[data-part]')];
  const peindre = () => { formes.forEach((p, i) => { p.setAttribute('fill', pris[i] ? '#ff5f6d' : '#fffdf9'); p.setAttribute('aria-pressed', pris[i]); }); ctx.change(); };
  const basculer = i => { pris[i] = !pris[i]; jouer('touche'); peindre(); };
  image.addEventListener('click', e => { const i = e.target.dataset?.part; if (i !== undefined) basculer(Number(i)); });
  peindre();
  return {
    image,
    lire: () => compte() || null,
    rate: () => secouer(image),
    montrer() { pris.fill(false).fill(true, 0, q.but); peindre(); },
    touche(e) { const i = document.activeElement?.dataset?.part; if ((e.key !== ' ' && e.key !== 'Enter') || i === undefined) return false; basculer(Number(i)); return true; },
  };
}

function horloge(q, ctx) {
  let h = 12, m = 0, touchee = false, tenue = null;
  const image = el('div.visuel.tactile', { role: 'img' });
  const peindre = () => { image.innerHTML = svg(220, 220, horlogeSvg(h, m), 'aria-hidden="true"'); image.setAttribute('aria-label', `L’horloge montre ${h} h ${m}`); ctx.change(); };
  const bouger = (dh, dm) => { touchee = true; h = (h + dh + 11) % 12 + 1; m = (m + dm + 60) % 60; jouer('touche'); peindre(); };
  const ecart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  glisser(image, ([x, y], debut) => {
    const a = (Math.atan2(x - 110, 110 - y) * 180 / Math.PI + 360) % 360, r = Math.hypot(x - 110, y - 110);
    if (debut) tenue = ecart(a, h % 12 * 30 + m / 2) + (r > 52 ? 25 : 0) < ecart(a, m * 6) ? 'h' : 'm';
    const [h2, m2] = tenue === 'h' ? [(Math.round((a - m / 2) / 30) + 12) % 12 || 12, m] : [h, Math.round(a / 6 / q.pas) * q.pas % 60];
    if (h2 !== h || m2 !== m) { h = h2; m = m2; touchee = true; jouer('touche'); peindre(); }
  });
  const groupe = (nom, classe, dh, dm) => el(`div.fleches.${classe}`, {},
    el('button.rond', { 'aria-label': `${nom} : reculer`, onclick: () => bouger(-dh, -dm), html: ICONES.retour }), el('span', {}, nom),
    el('button.rond', { 'aria-label': `${nom} : avancer`, onclick: () => bouger(dh, dm), html: ICONES.suivant }));
  peindre();
  return {
    image,
    zone: el('div.aiguilles', {}, groupe('Heures', 'corail', 1, 0), groupe('Minutes', 'bleu', 0, q.pas)),
    lire: () => (touchee ? [h, m] : null),
    rate: () => secouer(image),
    montrer() { h = q.h; m = q.m; peindre(); },
  };
}

function plan(q, ctx) {
  let p = null;
  const image = el('div.visuel.tactile', { role: 'application', tabindex: '0', 'aria-label': 'Plan. Utilise les flèches pour déplacer l’étoile.' });
  const borne = v => Math.max(q.min, Math.min(q.max, v));
  const peindre = () => { const d = planSvg({ min: q.min, max: q.max, x: p?.[0], y: p?.[1] }); image.innerHTML = svg(d.l, d.h, d.dedans, 'aria-hidden="true"'); ctx.change(); };
  const aller = (x, y) => { x = borne(x); y = borne(y); if (p?.[0] !== x || p?.[1] !== y) { p = [x, y]; jouer('touche'); peindre(); } };
  const { l, c } = planSvg({ min: q.min, max: q.max });
  glisser(image, ([x, y]) => aller(q.min + Math.round((x - 34) / c), q.min + Math.round((l - 34 - y) / c)));
  peindre();
  const FLECHES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  return {
    image,
    lire: () => p,
    rate: () => secouer(image),
    montrer() { p = [q.x, q.y]; peindre(); },
    touche(e) { const f = FLECHES[e.key]; if (!f) return false; aller((p?.[0] ?? 0) + f[0], (p?.[1] ?? 0) + f[1]); return true; },
  };
}

const SORTES = { pave, choix, droite, ordre, paires, cible, trier, peindre: peindreParts, horloge, plan };
export const creerReponse = (q, ctx) => SORTES[q.type](q, ctx);
