// L'écran du mot croisé, commun aux versions française et anglaise : grille, indices, clavier physique et clavier virtuel.
import { el, fenetre, fermerFenetres, bulle, annoncer, formaterTemps, ICONES } from '../../core/dom.js';
import { decor } from '../../core/illustrations.js';
import { eclats } from '../../core/effets.js';
import { celebrer } from '../../core/fin.js';
import { jouer, lireTexte, taire, peutLire, voixDisponible } from '../../core/sons.js';
import { reglages } from '../../core/stockage.js';
import { preparer, nouveauxMots, Partie, calculerEtoiles, badgeTemps, tempsBadges } from './moteur.js';

const CLAVIERS = { qwerty: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], abc: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'] };
const SENS = ['Horizontal', 'Vertical'];

/** Fabrique le module d'un jeu. `anglais` : les mots sont en anglais, avec leur traduction dans la banque. */
export function creerMotsCroises({ MOTS, GRILLES, anglais = false }) {
  return {
    apercu(n) {
      const plan = preparer(GRILLES[n - 1], MOTS);
      return { resume: `${plan.mots.length} mots${anglais ? ' anglais' : ''} à trouver`, temps: tempsBadges(plan) };
    },
    ouvrir: (racine, ctx, n) => ouvrir({ MOTS, GRILLES, anglais }, racine, ctx, n),
  };
}

/** Dit un mot anglais. Retourne faux si l'appareil n'a pas de voix anglaise. */
function direEnAnglais(mot) {
  if (!voixDisponible('en-CA')) return false;
  lireTexte(mot, 'en-CA');
  return true;
}

function ouvrir({ MOTS, GRILLES, anglais }, racine, ctx, n) {
  const { jeu, progression, aller } = ctx;
  const plan = preparer(GRILLES[n - 1], MOTS);
  let partie = new Partie(plan, progression.partie(n));
  let fini = false;
  const monde = jeu.mondes.find(m => n >= m.debut && n <= m.fin);

  // --- Construction ---
  const cases = plan.cases.map((k, i) => {
    if (!k) return el('div.noire');
    return el('button.case', { tabindex: '-1', onclick: () => { partie.toucher(i); peindre(); } },
      k.numero && el('span.num', {}, String(k.numero)), el('span.lettre'));
  });
  const grille = el('div.grille', { role: 'group', 'aria-label': `Grille de ${plan.lignes} lignes et ${plan.colonnes} colonnes`, style: `--colonnes:${plan.colonnes};--lignes:${plan.lignes}` }, cases);
  const zoneGrille = el('div.zone-grille', {}, grille);
  const chrono = el('span.chrono');
  const reperes = el('span.repere'), texteIndice = el('span.texte'), image = el('span.image', { 'aria-hidden': 'true' });
  const indice = el('div.indice', {},
    el('button.rond', { 'aria-label': 'Mot précédent', onclick: () => { partie.motSuivant(-1); peindre(); }, html: ICONES.retour }),
    el('button.definition', { 'aria-label': 'Changer de sens', onclick: () => { partie.basculer(); peindre(); } }, image, el('span', {}, reperes, texteIndice)),
    peutLire && el('button.rond.ecouter', { 'aria-label': 'Écouter l’indice', onclick: () => lireTexte(partie.motActif.indice), html: ICONES.son }),
    el('button.rond', { 'aria-label': 'Mot suivant', onclick: () => { partie.motSuivant(1); peindre(); }, html: ICONES.suivant }));
  const clavier = el('div.clavier', { role: 'group', 'aria-label': 'Clavier' });
  const outils = el('div.outils', {},
    el('button.outil', { onclick: verifier }, el('i', { html: ICONES.verifier }), 'Vérifier'),
    el('button.outil', { onclick: reveler }, el('i', { html: ICONES.lettre }), 'Une lettre'),
    el('button.outil', { onclick: montrerListe }, el('i', { html: ICONES.liste }), 'Indices'));
  const liste = construireListe();
  const page = el('section.page.partie', { 'data-monde': monde.numero },
    el('div.fond', { html: decor(monde.numero, true) }),
    el('header.barre', {},
      el('button.rond', { 'aria-label': 'Retour au chemin', onclick: () => aller(`#/${jeu.id}/monde/${monde.numero}`), html: ICONES.retour }),
      el('h1', {}, `${anglais ? 'Anglais' : 'Niveau'} ${n}`), chrono,
      el('button.rond', { 'aria-label': 'Pause', onclick: pause, html: ICONES.pause })),
    zoneGrille,
    el('div.cote', {}, indice, el('div.zone-liste', {}, liste), clavier, outils));
  racine.replaceChildren(page);
  // Un bouton touché ne garde pas le focus : Espace et Entrée restent réservés à la grille.
  page.addEventListener('click', e => e.target.closest('button')?.blur());

  function construireListe(alaSelection) {
    return el('div.liste-indices', {}, [0, 1].map(sens => {
      const mots = plan.mots.filter(m => m.sens === sens);
      return mots.length ? el('section', {}, el('h2', {}, SENS[sens]), el('ol', {}, mots.map(m =>
        el('li', {}, el('button', { 'data-mot': m.id, tabindex: '-1', onclick: () => { partie.allerAuMot(m.id); peindre(); alaSelection?.(); } },
          el('b', {}, String(m.numero)), el('span', {}, m.indice)))))) : null;
    }));
  }

  function construireClavier() {
    const touche = (lettre) => el('button.touche', { tabindex: '-1', onclick: () => ecrire(lettre) }, lettre);
    const effacer = el('button.touche.large', { tabindex: '-1', 'aria-label': 'Effacer', onclick: () => { partie.effacer(); apres(); }, html: ICONES.effacer });
    const rangees = CLAVIERS[reglages.clavier] ?? CLAVIERS.qwerty;
    clavier.replaceChildren(...rangees.map((r, i) => el('div.rangee', {}, [...r].map(touche), i === 2 && effacer)));
  }

  // --- Affichage ---
  function peindre() {
    const mot = partie.motActif, actives = new Set(mot.cases);
    cases.forEach((c, i) => {
      const k = plan.cases[i];
      if (!k) return;
      const trouvee = k.mots.some(id => id !== null && partie.trouves.has(id));
      c.classList.toggle('mot', actives.has(i));
      c.classList.toggle('curseur', i === partie.curseur);
      c.classList.toggle('trouvee', trouvee);
      c.classList.toggle('fausse', partie.erreurs.has(i));
      c.classList.toggle('revelee', partie.reveles.has(i));
      c.lastChild.textContent = partie.lettres[i];
      c.setAttribute('aria-label', `Ligne ${Math.floor(i / plan.colonnes) + 1}, colonne ${i % plan.colonnes + 1}, ${partie.lettres[i] || 'vide'}${partie.erreurs.has(i) ? ', à corriger' : ''}`);
    });
    const repere = `${mot.numero} ${SENS[mot.sens].toLowerCase()}, ${mot.cases.length} lettres`;
    if (texteIndice.textContent !== mot.indice) annoncer(`${repere}. ${mot.indice}`);
    reperes.textContent = repere;
    texteIndice.textContent = mot.indice;
    image.textContent = mot.image ?? '';
    image.hidden = !mot.image || monde.numero > 2; // les images aident ceux qui commencent à lire
    page.querySelectorAll('.liste-indices button').forEach(b => {
      const id = Number(b.dataset.mot);
      b.classList.toggle('actif', id === mot.id);
      b.classList.toggle('fait', partie.trouves.has(id));
    });
  }

  function peindreChrono() {
    chrono.hidden = !reglages.chrono;
    chrono.textContent = formaterTemps(partie.secondes);
  }

  // --- Actions ---
  function ecrire(lettre) {
    if (fini) return;
    const nouveaux = partie.ecrire(lettre);
    if (!nouveaux.length) jouer('touche');
    apres(nouveaux);
  }

  function apres(nouveaux = []) {
    for (const m of nouveaux) {
      eclats(...m.cases.map(i => cases[i]));
      m.cases.forEach((i, k) => {
        cases[i].style.setProperty('--delai', `${k * 45}ms`);
        cases[i].classList.remove('saute');
        void cases[i].offsetWidth; // relance l'animation
        cases[i].classList.add('saute');
      });
      const texte = anglais ? `${m.mot} = ${m.traduction}` : m.mot; // le mot avec ses accents
      bulle([el('i', { html: ICONES.verifier }), texte], anglais ? 2600 : undefined);
      annoncer(`Mot trouvé : ${texte}`);
    }
    if (anglais && nouveaux.length && reglages.sons) direEnAnglais(nouveaux.map(m => m.mot).join(', '));
    peindre();
    if (partie.terminee) return terminer();
    if (nouveaux.length) jouer('mot');
    else if (partie.pleine && !apres.averti) { bulle('Presque ! Il reste des lettres à corriger.', 2600); jouer('oups'); }
    apres.averti = partie.pleine;
    progression.garderPartie(n, partie.sauvegarder());
  }

  function verifier() {
    if (fini) return;
    const erreurs = partie.verifier();
    if (erreurs === null) return bulle('Écris d’abord quelques lettres.');
    jouer(erreurs ? 'oups' : 'mot');
    bulle(erreurs ? `${erreurs} lettre${erreurs > 1 ? 's' : ''} à corriger` : 'Tout est bon jusqu’ici !');
    apres();
  }

  function reveler() { if (!fini) apres(partie.reveler()); }

  function montrerListe() {
    const contenu = construireListe(() => fermerFenetres());
    const d = fenetre('Indices', el('div.cadre-liste', {}, contenu), { classe: 'indices' });
    d.querySelectorAll('[data-mot]').forEach(b => {
      b.removeAttribute('tabindex');
      b.classList.toggle('fait', partie.trouves.has(Number(b.dataset.mot)));
    });
    ajusterTexte(contenu);
  }

  /** En anglais : les mots vus pour la première fois sont présentés avant de jouer. Le temps ne court pas. */
  function presenterMots() {
    const nouveaux = nouveauxMots(GRILLES, n).map(cle => MOTS[cle]);
    if (!nouveaux.length) return;
    fenetre(nouveaux.length > 1 ? 'Nouveaux mots' : 'Nouveau mot', [
      el('ul.lexique', {}, nouveaux.map(([mot, , , , traduction]) => {
        const contenu = [el('b', { lang: 'en' }, mot), el('span', {}, traduction)];
        return el('li', {}, peutLire
          ? el('button', { 'aria-label': `Écouter ${mot}, ${traduction}`, onclick: () => { if (!direEnAnglais(mot)) bulle('Pas de voix anglaise sur cet appareil.', 2600); } }, el('i', { html: ICONES.son }), el('span', {}, contenu))
          : el('div', {}, contenu));
      })),
      el('button.gros', { autofocus: true, onclick: fermerFenetres }, 'Jouer'),
    ], { classe: 'mots-nouveaux', alaFermeture: taire });
  }

  function pause() {
    const t = tempsBadges(plan);
    fenetre('Pause', [
      el('p.resume', {}, `${partie.trouves.size} mot${partie.trouves.size > 1 ? 's' : ''} sur ${plan.mots.length}`),
      el('button.gros', { autofocus: true, onclick: fermerFenetres }, 'Continuer'),
      el('div.duo', {},
        el('button.doux', { onclick: () => { fermerFenetres(); recommencer(); } }, 'Recommencer'),
        el('button.doux', { onclick: () => { fermerFenetres(); ctx.ouvrirReglages(); } }, 'Réglages')),
      el('ul.aide', {},
        el('li', {}, anglais ? 'Lis l’indice en français, puis écris le mot en anglais.' : 'Dans la grille, on écrit sans accents : É devient E.'),
        el('li', {}, 'Touche deux fois une case pour changer de sens.'),
        el('li', {}, 'Au clavier : Tab va au mot suivant, Maj + Tab au mot précédent, Espace change de sens.'),
        el('li', {}, `Sans aide : 3 étoiles. Badge or en moins de ${formaterTemps(t.or)}.`)),
    ], { classe: 'petite' });
  }

  function recommencer() {
    fini = false;
    apres.averti = false;
    partie.recommencer();
    progression.oublierPartie(n);
    peindre(); peindreChrono();
    if (anglais) presenterMots();
  }

  function terminer() {
    fini = true;
    if (!anglais) taire(); // en anglais, on laisse finir la prononciation du dernier mot
    const resultat = { etoiles: calculerEtoiles(partie.aides), badge: badgeTemps(plan, partie.secondes), secondes: partie.secondes, elements: plan.mots.length };
    const bilan = progression.terminer(n, resultat);
    const aides = partie.aides;
    setTimeout(() => {
      if (!page.isConnected) return;
      celebrer({
        n, resultat, bilan, jeu, aller, rejouer: recommencer,
        astuce: aides ? `Avec ${aides} aide${aides > 1 ? 's' : ''}. Rejoue sans aide pour gagner 3 étoiles.` : null,
      });
    }, 900);
  }

  // --- Clavier physique ---
  function surTouche(e) {
    if (document.querySelector('dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (fini) return;
    const actions = {
      Tab: () => partie.motSuivant(e.shiftKey ? -1 : 1),
      Enter: () => partie.motSuivant(e.shiftKey ? -1 : 1),
      ' ': () => partie.basculer(),
      ArrowLeft: () => partie.fleche(-1, 0), ArrowRight: () => partie.fleche(1, 0),
      ArrowUp: () => partie.fleche(0, -1), ArrowDown: () => partie.fleche(0, 1),
      Home: () => partie.debutOuFin(false), End: () => partie.debutOuFin(true),
    };
    if (e.key === 'Escape') { e.preventDefault(); pause(); }
    else if (e.key === 'Backspace') { e.preventDefault(); partie.effacer(); apres(); }
    else if (e.key === 'Delete') { e.preventDefault(); partie.supprimer(); apres(); }
    else if (actions[e.key]) { e.preventDefault(); actions[e.key](); peindre(); }
    else if (e.key.length === 1 && /\p{L}/u.test(e.key)) { e.preventDefault(); ecrire(e.key); }
  }

  // --- Dimensions : tout doit tenir dans l'écran ---
  function ajusterTexte(contenu) {
    contenu.hidden = false;
    for (const taille of [17, 16, 15, 14, 13]) {
      contenu.style.fontSize = `${taille}px`;
      if (contenu.scrollHeight <= contenu.parentElement.clientHeight + 1) return true;
    }
    return false;
  }
  function dimensionner() {
    const { width, height } = zoneGrille.getBoundingClientRect();
    const cote = Math.floor(Math.min((width - 16) / plan.colonnes - 2, (height - 21) / plan.lignes - 2, 76));
    grille.style.setProperty('--case', `${cote}px`);
    page.classList.add('avec-liste'); // on lui laisse la place avant de mesurer
    liste.hidden = !(liste.parentElement.clientHeight > 90 && ajusterTexte(liste));
    page.classList.toggle('avec-liste', !liste.hidden);
  }
  const suivi = new ResizeObserver(dimensionner);

  // --- Chronomètre : en pause quand une fenêtre est ouverte ou que la page est cachée ---
  const horloge = setInterval(() => {
    if (fini || document.hidden || document.querySelector('dialog')) return;
    partie.secondes++;
    peindreChrono();
    if (partie.secondes % 5 === 0) progression.garderPartie(n, partie.sauvegarder());
  }, 1000);
  const surReglages = () => { construireClavier(); peindreChrono(); };

  construireClavier();
  peindre();
  peindreChrono();
  suivi.observe(zoneGrille);
  suivi.observe(liste.parentElement);
  addEventListener('keydown', surTouche);
  addEventListener('reglages', surReglages);
  if (anglais && !progression.partie(n)) presenterMots();
  return () => {
    clearInterval(horloge);
    suivi.disconnect();
    taire();
    removeEventListener('keydown', surTouche);
    removeEventListener('reglages', surReglages);
  };
}
