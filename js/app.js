import { el, fenetre, fermerFenetres, ICONES } from './core/dom.js';
import { decor, etoileSvg, medailleSvg } from './core/illustrations.js';
import { reglages, sauver, toutEffacer } from './core/stockage.js';
import { Progression } from './core/progression.js';
import { listeSucces } from './core/succes.js';
import { afficherChemin } from './core/chemin.js';
import { JEUX } from './jeux/registre.js';

const racine = document.getElementById('app');
/** `remplacer` : le bouton Retour du téléphone ramène au chemin, pas au niveau d'avant. */
const aller = (chemin, remplacer = false) => {
  if (location.hash === chemin) afficher();
  else if (remplacer) location.replace(chemin);
  else location.hash = chemin;
};
let nettoyer = null, tour = 0;

// --- Accueil -----------------------------------------------------------------
const VIGNETTES = {
  'mots-croises': '<svg viewBox="0 0 96 72" aria-hidden="true"><g stroke="#4a2f22" stroke-width="3"><path d="M3 24h90v22H3z" fill="#fff"/><path d="M25 3h22v66H25z" fill="#ffe08a"/><path d="M25 24v22M47 24v22M70 24v22M25 24h22M25 46h22" fill="none"/></g><g font-family="Andika,sans-serif" font-weight="700" font-size="17" fill="#4a2f22" text-anchor="middle"><text x="36" y="20">A</text><text x="14" y="41">J</text><text x="36" y="41">M</text><text x="58" y="41">E</text><text x="36" y="63">I</text></g></svg>',
  'mots-anglais': '<svg viewBox="0 0 96 72" aria-hidden="true"><g stroke="#4a2f22" stroke-width="3"><path d="M3 24h90v22H3z" fill="#fff"/><path d="M25 3h22v66H25z" fill="#f6b9a6"/><path d="M25 24v22M47 24v22M70 24v22M25 24h22M25 46h22" fill="none"/></g><g font-family="Andika,sans-serif" font-weight="700" font-size="17" fill="#4a2f22" text-anchor="middle"><text x="36" y="20">C</text><text x="14" y="41">C</text><text x="36" y="41">A</text><text x="58" y="41">R</text><text x="36" y="63">T</text></g></svg>',
  maths: '<svg viewBox="0 0 96 72" aria-hidden="true"><g stroke="#4a2f22" stroke-width="3" stroke-linejoin="round"><circle cx="25" cy="38" r="21" fill="#fff"/><path d="M52 16h40v44H52z" fill="#bfe3da"/></g><g font-family="Fredoka,sans-serif" font-weight="600" font-size="27" fill="#4a2f22" text-anchor="middle"><text x="25" y="47">7</text><text x="72" y="47">+3</text></g></svg>',
};

function accueil() {
  racine.replaceChildren(el('section.page.accueil', {},
    el('div.fond', { html: decor('accueil') }),
    el('header.barre', {}, el('h1', {}, 'Math Princesse'),
      el('button.rond', { 'aria-label': 'Réglages', onclick: ouvrirReglages, html: ICONES.reglages })),
    el('nav.jeux', { 'aria-label': 'Choisis ton jeu' }, JEUX.map(jeu => {
      if (jeu.bientot) return el('div.jeu.bientot', {}, el('span.vignette', { html: VIGNETTES[jeu.id] }),
        el('span', {}, el('b', {}, jeu.nom), el('small', {}, 'Bientôt')));
      const p = new Progression(jeu), s = p.statistiques();
      return el('button.jeu', { onclick: () => aller(`#/${jeu.id}`) }, el('span.vignette', { html: VIGNETTES[jeu.id] }),
        el('span', {}, el('b', {}, jeu.nom),
          el('small', {}, s.niveaux ? `Continue au niveau ${p.prochain()}` : `${jeu.nbNiveaux} niveaux`),
          s.niveaux ? el('small.compteur', { html: etoileSvg(true) + `${s.etoiles} / ${jeu.nbNiveaux * 3}` }) : null));
    }))));
}

// --- Succès ------------------------------------------------------------------
function pageSucces(jeu, page = 0) {
  const p = new Progression(jeu), stats = p.statistiques(), tous = listeSucces(jeu), parPage = 12;
  const pages = Math.ceil(tous.length / parPage), gagnes = tous.filter(s => p.d.succes[s.id]).length;
  racine.replaceChildren(el('section.page.succes', {},
    el('header.barre', {},
      el('button.rond', { 'aria-label': 'Retour au chemin', onclick: () => aller(`#/${jeu.id}`), html: ICONES.retour }),
      el('h1', {}, 'Mes succès'), el('span.compteur', {}, `${gagnes} / ${tous.length}`)),
    el('ul.medailles', {}, tous.slice(page * parPage, (page + 1) * parPage).map(s => {
      const gagne = !!p.d.succes[s.id];
      return el('li', {}, el('button', {
        'aria-label': `${s.nom}, ${gagne ? 'débloqué' : 'à débloquer'}. ${s.description}`,
        onclick: () => fenetre(s.nom, [
          el('div.grande-medaille', { html: medailleSvg(s.icone, gagne) }), el('p.resume', {}, s.description),
          el('p.discret', {}, gagne ? 'Succès débloqué !' : s.but > 1 ? `Tu en es à ${Math.min(s.valeur(stats), s.but)} sur ${s.but}.` : 'Encore à débloquer.'),
        ], { classe: 'petite' }),
      }, el('span', { html: medailleSvg(s.icone, gagne) }), el('span.nom', {}, s.nom)));
    })),
    el('nav.mondes', { 'aria-label': 'Pages' },
      el('button.rond', { 'aria-label': 'Page précédente', disabled: page === 0, onclick: () => pageSucces(jeu, page - 1), html: ICONES.retour }),
      el('p', {}, `Page ${page + 1} sur ${pages}`),
      el('button.rond', { 'aria-label': 'Page suivante', disabled: page === pages - 1, onclick: () => pageSucces(jeu, page + 1), html: ICONES.suivant }))));
}

// --- Réglages ----------------------------------------------------------------
export function ouvrirReglages() {
  const bascule = (cle, texte) => el('label.reglage', {}, el('span', {}, texte),
    el('input', { type: 'checkbox', role: 'switch', id: `reglage-${cle}`, checked: reglages[cle], onchange: e => changer(cle, e.target.checked) }));
  const changer = (cle, valeur) => { reglages[cle] = valeur; sauver(); dispatchEvent(new Event('reglages')); };
  const effacer = el('button.doux', { onclick: () => {
    if (effacer.dataset.sur) { toutEffacer(); fermerFenetres(); aller('#/'); return; }
    effacer.dataset.sur = 1;
    effacer.textContent = 'Touche encore pour tout effacer';
  } }, 'Effacer ma progression');
  fenetre('Réglages', [
    bascule('sons', 'Sons'), bascule('chrono', 'Montrer le temps'), bascule('lecture', 'Lire les consignes de 1re année'),
    el('label.reglage', {}, el('span', {}, 'Clavier'),
      el('select', { id: 'reglage-clavier', onchange: e => changer('clavier', e.target.value) },
        el('option', { value: 'qwerty', selected: reglages.clavier === 'qwerty' }, 'Comme à l’ordinateur'),
        el('option', { value: 'abc', selected: reglages.clavier === 'abc' }, 'Alphabet (ABC)'))),
    effacer,
  ], { classe: 'petite' });
}

// --- Navigation --------------------------------------------------------------
// #/  ·  #/mots-croises  ·  #/mots-croises/12  ·  #/mots-croises/monde/3  ·  #/mots-croises/succes
async function afficher() {
  const ici = ++tour;
  fermerFenetres();
  nettoyer?.();
  nettoyer = null;
  const [id, a, b] = location.hash.replace(/^#\/?/, '').split('/');
  const jeu = JEUX.find(j => j.id === id && !j.bientot);
  if (!jeu) return accueil();
  if (a === 'succes') return pageSucces(jeu);
  const module = await jeu.charger();
  if (ici !== tour) return; // l'enfant a déjà changé de page
  const progression = new Progression(jeu), ctx = { jeu, progression, module, aller, ouvrirReglages };
  const n = Number(a);
  if (Number.isInteger(n) && n >= 1 && n <= jeu.nbNiveaux && progression.ouvert(n)) nettoyer = module.ouvrir(racine, ctx, n);
  else nettoyer = afficherChemin(racine, ctx, a === 'monde' ? jeu.mondes.find(m => m.numero === Number(b)) : undefined);
}
addEventListener('hashchange', afficher);
afficher();
