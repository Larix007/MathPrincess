// L'écran des jeux de questions (maths et autres matières) : une question à la fois, la princesse avance vers le château.
import { el, fenetre, fermerFenetres, bulle, annoncer, formaterTemps, ICONES } from '../../core/dom.js';
import { celebrer } from '../../core/fin.js';
import { jouer, lireTexte, taire, peutLire } from '../../core/sons.js';
import { reglages } from '../../core/stockage.js';
import { calculerEtoiles, badgePour } from '../../core/progression.js';
import { Partie, tempsBadges } from './moteur.js';
import { riche, parole } from '../maths/outils.js';
import { dessiner } from '../maths/dessins.js';
import { juger } from '../maths/questions.js';
import { creerReponse } from '../maths/reponses.js';

const PRINCESSE = '<svg viewBox="0 0 40 52" aria-hidden="true" stroke="#4a2f22" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 25Q4 12 12 9h16q8 3 3 16l-3 6H12z" fill="#8a5232"/><path d="M20 26 5 49q15 4 30 0z" fill="#ee7d5e"/><circle cx="20" cy="18" r="9" fill="#f7cfa8"/><path d="M11 17q3-7 9-7t9 7q-6-1-9-4-3 3-9 4z" fill="#8a5232"/><path d="M12 10V2l4 3 4-4 4 4 4-3v8z" fill="#ffd35c"/><path d="M17 19v1M23 19v1M17.500 23q2.500 2 5 0" fill="none"/></svg>';
const CHATEAU = '<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#4a2f22" stroke-width="2.4" stroke-linejoin="round"><path d="M4 45V20h7v5h7V16h12v9h7v-5h7v25z" fill="#f3cf94"/><path d="M15 16 24 3l9 13z" fill="#ee7d5e"/><path d="M19 45v-9a5 5 0 0 1 10 0v9z" fill="#8a5232"/></svg>';

/** Les réponses offertes, pour l'enfant qui ne lit pas encore. */
const choixLus = q => { const l = q.options?.map(o => o.t) ?? q.cartes ?? (q.gauche && [...q.gauche, ...q.droite]); return l?.every(Boolean) ? ` ${l.map(parole).join('. ')}.` : ''; };

/**
 * Les deux fonctions attendues par l'application, pour un contenu { niveaux, nbQuestions, fabriques }.
 * `brouillon` offre une feuille pour calculer ; `lireChoix` lit aussi les réponses à voix haute.
 */
export const creerJeu = (contenu, options = {}) => ({
  apercu: n => ({ titre: contenu.niveaux[n - 1].titre, resume: `${contenu.nbQuestions(n)} questions`, temps: tempsBadges(contenu, n) }),
  ouvrir: (racine, ctx, n) => ouvrir(racine, ctx, n, contenu, options),
});

function ouvrir(racine, ctx, n, contenu, options) {
  const { jeu, progression, aller } = ctx, niveau = contenu.niveaux[n - 1], temps = tempsBadges(contenu, n);
  const monde = jeu.mondes.find(m => n >= m.debut && n <= m.fin), sauvee = progression.partie(n);
  const partie = new Partie(contenu, n, sauvee);
  let reponse = null, attente = false, fini = false, minuterie; // attente : on montre un résultat, le temps est arrêté

  // --- Construction ---
  const chrono = el('span.chrono');
  const pierres = Array.from({ length: partie.total }, () => el('i'));
  const princesse = el('span.princesse', { html: PRINCESSE });
  const parcours = el('div.parcours', { role: 'progressbar', 'aria-label': 'Questions réussies', 'aria-valuemin': 0, 'aria-valuemax': partie.total },
    el('div.pierres', {}, pierres, princesse), el('span.but', { html: CHATEAU }));
  const scene = el('div.scene'), zone = el('div.zone-reponse'), actions = el('div.actions'), cote = el('div.cote', {}, zone, actions);
  const page = el(`section.page.partie.maths${options.lireChoix ? '.matieres' : ''}`, { 'data-monde': monde.numero },
    el('header.barre', {},
      el('button.rond', { 'aria-label': 'Retour au chemin', onclick: () => aller(`#/${jeu.id}/monde/${monde.numero}`), html: ICONES.retour }),
      el('h1', {}, `Niveau ${n}`), chrono,
      el('button.rond', { 'aria-label': 'Pause', onclick: pause, html: ICONES.pause })),
    parcours, scene, cote);
  racine.replaceChildren(page);
  page.addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); }); // au doigt, Entrée reste libre pour « Valider »

  const indice = el('button.outil', { onclick: demanderIndice }, el('i', { html: ICONES.lettre }), 'Indice');
  const brouillon = options.brouillon && monde.numero > 2 && el('button.outil', { onclick: ouvrirBrouillon }, el('i', { html: ICONES.brouillon }), 'Brouillon');
  const valider = el('button.outil.valider', { onclick: verifier }, el('i', { html: ICONES.verifier }), 'Valider');

  // --- Affichage ---
  function peindreParcours() {
    const k = Math.min(partie.faites, partie.total);
    pierres.forEach((p, i) => p.classList.toggle('faite', i < k));
    princesse.style.left = `${k / partie.total * 100}%`;
    parcours.setAttribute('aria-valuenow', k);
  }
  function peindreChrono() {
    chrono.hidden = !reglages.chrono;
    chrono.textContent = formaterTemps(partie.secondes);
  }
  const phrase = q => `${q.consigne} ${q.expr && !/^\{?□/.test(q.expr) ? parole(q.expr) : ''}${options.lireChoix ? choixLus(q) : ''}`;

  function poser() {
    const q = partie.question;
    attente = false;
    const expr = q.type === 'pave' && !q.expr?.includes('□') ? `${q.expr ? `${q.expr}\n` : ''}□` : q.expr;
    const ligneExpr = expr && el('p.expression', { html: riche(expr) });
    reponse = creerReponse(q, {
      trou: ligneExpr?.querySelector('.trou'),
      juste: reussir, faute: seTromper,
      change: () => { valider.disabled = reponse ? reponse.lire?.() == null : true; },
    });
    const image = reponse.image ?? (q.visuel && el('div.visuel', { html: dessiner(q.visuel) }));
    scene.className = `scene${image ? '' : ' sans-image'}`;
    scene.replaceChildren(
      el('div.consigne', {}, el('p', { html: riche(q.consigne) }),
        peutLire && el('button.rond', { 'aria-label': 'Écouter la question', onclick: () => lireTexte(phrase(q)), html: ICONES.son })),
      ...[image, ligneExpr].filter(Boolean));
    zone.replaceChildren(...[reponse.zone].filter(Boolean));
    cote.classList.toggle('grande', !!reponse.grande);
    cote.classList.remove('solution');
    page.classList.toggle('paires-en-jeu', q.type === 'paires');
    indice.disabled = false;
    valider.disabled = true;
    actions.replaceChildren(...[indice, brouillon, reponse.lire && valider].filter(Boolean));
    annoncer(phrase(q));
    if (monde.numero === 1 && reglages.lecture && !document.querySelector('dialog')) lireTexte(phrase(q));
  }

  function montrerIndice() {
    const q = partie.question;
    indice.disabled = true;
    reponse.aider?.();
    scene.querySelector('.indice-texte')?.remove();
    if (q.indiceVisuel && !scene.querySelector('.visuel')) {
      scene.classList.remove('sans-image');
      scene.insertBefore(el('div.visuel', { html: dessiner(q.indiceVisuel) }), scene.querySelector('.expression'));
    }
    scene.append(el('p.indice-texte', { html: riche(q.indice) }));
    annoncer(`Indice : ${parole(q.indice)}`);
  }

  // --- Actions ---
  const garder = () => progression.garderPartie(n, partie.sauvegarder());

  function demanderIndice() {
    if (attente || fini) return;
    partie.indice();
    montrerIndice();
    garder();
    if (monde.numero === 1 && reglages.lecture) lireTexte(parole(partie.question.indice));
  }

  function verifier() {
    if (attente || fini) return;
    const r = reponse.lire?.();
    if (r === null || r === undefined) return;
    if (juger(partie.question, r)) reussir(); else { reponse.rate?.(); seTromper(); }
  }

  function reussir() {
    if (attente || fini) return;
    attente = true;
    taire();
    partie.reussir();
    jouer('mot');
    peindreParcours();
    page.classList.add('juste');
    scene.append(el('span.coche', { html: ICONES.verifier, 'aria-hidden': 'true' }));
    annoncer('Bonne réponse !');
    if (partie.serie > 0 && partie.serie % 3 === 0 && !partie.terminee) bulle(`${partie.serie} de suite !`);
    avancer(750);
  }

  function seTromper() {
    if (attente || fini) return;
    jouer('oups');
    if (partie.seTromper()) {
      bulle('Presque ! Regarde l’indice.');
      montrerIndice();
      return garder();
    }
    // Deuxième erreur : on montre la réponse, puis une question semblable reviendra plus tard.
    attente = true;
    taire();
    if (!scene.querySelector('.indice-texte')) montrerIndice();
    reponse.montrer();
    cote.classList.add('solution');
    zone.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const suite = el('button.gros', { onclick: () => { partie.abandonner(); peindreParcours(); avancer(0); } }, 'J’ai compris');
    actions.replaceChildren(el('p.voici', {}, 'Voici la réponse.'), suite);
    suite.focus({ preventScroll: true });
    annoncer('Voici la bonne réponse.');
  }

  function avancer(delai) {
    garder();
    clearTimeout(minuterie);
    minuterie = setTimeout(() => {
      page.classList.remove('juste');
      if (partie.terminee) terminer(); else poser();
    }, delai);
  }

  function terminer() {
    fini = true;
    const { secondes, aides } = partie;
    const resultat = { etoiles: calculerEtoiles(aides), badge: badgePour(temps, secondes), secondes, elements: partie.total };
    const bilan = progression.terminer(n, resultat);
    celebrer({
      n, resultat, bilan, jeu, aller, rejouer: recommencer,
      astuce: aides ? `Avec ${aides} aide${aides > 1 ? 's' : ''}. Rejoue sans aide pour gagner 3 étoiles.` : null,
    });
  }

  function recommencer() {
    clearTimeout(minuterie);
    fini = false;
    page.classList.remove('juste');
    partie.commencer();
    progression.oublierPartie(n);
    peindreParcours(); peindreChrono(); poser();
  }

  // --- Fenêtres ---
  function montrerLecon(debut) {
    const { titre, lecon, exemple, exempleTexte } = niveau;
    const lire = () => lireTexte(parole(`${titre}. ${lecon}`));
    fenetre(titre, [
      exemple && el('div.visuel.exemple', { html: dessiner(exemple) }),
      exempleTexte && el('p.expression', { html: riche(exempleTexte) }),
      el('p.resume', { html: riche(lecon) }),
      el('div.duo.lecon', {},
        peutLire && el('button.rond', { 'aria-label': 'Écouter la leçon', onclick: lire, html: ICONES.son }),
        el('button.gros', { autofocus: true, onclick: fermerFenetres }, debut ? 'C’est parti !' : 'Continuer')),
    ], { classe: 'petite', alaFermeture: () => {
      taire();
      if (debut && page.isConnected && monde.numero === 1 && reglages.lecture) lireTexte(phrase(partie.question));
    } });
    if (debut && monde.numero === 1 && reglages.lecture) lire();
  }

  function pause() {
    fenetre('Pause', [
      el('p.resume', {}, `${niveau.titre} : ${partie.faites} sur ${partie.total}`),
      el('button.gros', { autofocus: true, onclick: fermerFenetres }, 'Continuer'),
      el('button.doux', { onclick: () => { fermerFenetres(); montrerLecon(false); } }, 'Revoir la leçon'),
      el('div.duo', {},
        el('button.doux', { onclick: () => { fermerFenetres(); recommencer(); } }, 'Recommencer'),
        el('button.doux', { onclick: () => { fermerFenetres(); ctx.ouvrirReglages(); } }, 'Réglages')),
      el('ul.aide', {},
        el('li', {}, 'Sans aide ni erreur : 3 étoiles. Une ou deux aides : 2 étoiles.'),
        el('li', {}, `Badge or en moins de ${formaterTemps(temps.or)}. Lire une réponse n’use pas de temps.`),
        el('li', {}, `Au clavier : ${options.brouillon ? 'tape les chiffres, puis Entrée. Les' : 'les'} touches 1 à 4 choisissent une réponse.`)),
    ], { classe: 'petite' });
  }

  /** Une feuille pour calculer au doigt. Le temps continue. */
  function ouvrirBrouillon() {
    const q = partie.question, toile = el('canvas'), c = toile.getContext('2d');
    let trace = false;
    const point = e => { const r = toile.getBoundingClientRect(); return [(e.clientX - r.left) * toile.width / r.width, (e.clientY - r.top) * toile.height / r.height]; };
    toile.addEventListener('pointerdown', e => { trace = true; toile.setPointerCapture(e.pointerId); c.beginPath(); c.moveTo(...point(e)); c.lineTo(...point(e)); c.stroke(); });
    toile.addEventListener('pointermove', e => { if (trace) { c.lineTo(...point(e)); c.stroke(); } });
    for (const f of ['pointerup', 'pointercancel']) toile.addEventListener(f, () => { trace = false; });
    const preparer = () => { const r = toile.getBoundingClientRect(), k = devicePixelRatio || 1; toile.width = r.width * k; toile.height = r.height * k; Object.assign(c, { lineWidth: 3.5 * k, lineCap: 'round', lineJoin: 'round', strokeStyle: '#4a2f22' }); };
    fenetre('Brouillon', [
      el('p.resume', { html: riche(q.expr && !/^\{?□[^=+]*$/.test(q.expr) ? q.expr : q.consigne) }), toile,
      el('div.duo', {}, el('button.doux', { onclick: preparer }, 'Tout effacer'), el('button.doux', { onclick: fermerFenetres }, 'Revenir')),
    ], { classe: 'brouillon' });
    preparer();
  }

  // --- Clavier physique ---
  function surTouche(e) {
    if (document.querySelector('dialog') || e.ctrlKey || e.metaKey || e.altKey || fini) return;
    if (e.key === 'Escape') { e.preventDefault(); return pause(); }
    if (attente) return;
    if (reponse.touche?.(e)) return e.preventDefault();
    if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); verifier(); }
  }

  const horloge = setInterval(() => {
    if (fini || attente || document.hidden || document.querySelector('dialog:not(.brouillon)')) return;
    partie.secondes++;
    peindreChrono();
    if (partie.secondes % 5 === 0) garder();
  }, 1000);

  peindreParcours();
  peindreChrono();
  addEventListener('keydown', surTouche);
  addEventListener('reglages', peindreChrono);
  if (partie.terminee) minuterie = setTimeout(terminer); // fermé juste avant l'écran de réussite
  else {
    if (!sauvee && !progression.niveau(n)) montrerLecon(true);
    poser();
  }
  return () => {
    clearInterval(horloge);
    clearTimeout(minuterie);
    taire();
    removeEventListener('keydown', surTouche);
    removeEventListener('reglages', peindreChrono);
  };
}
