// L'écran de réussite, commun à tous les jeux.
import { el, fenetre, fermerFenetres, formaterTemps } from './dom.js';
import { etoile, badge as imageBadge, medaille, princesse, dragon } from './illustrations.js';
import { feuArtifice } from './effets.js';
import { nomBadge } from './chemin.js';
import { jouer } from './sons.js';

const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Excellent !'];

/**
 * @param {{n, resultat:{etoiles,badge,secondes}, bilan:{record,succes}, astuce, details, aller, jeu, rejouer}} o
 */
export function celebrer({ n, resultat, bilan, astuce, details, aller, jeu, rejouer }) {
  jouer('victoire');
  const { etoiles, badge, secondes } = resultat;
  const suite = n < jeu.nbNiveaux;
  const partir = chemin => { fermerFenetres(); aller(chemin, true); };
  const d = fenetre(BRAVOS[n % BRAVOS.length], [
    el('div.trio.anime', { role: 'img', 'aria-label': `${etoiles} étoile${etoiles > 1 ? 's' : ''} sur 3`, html: [1, 2, 3].map(i => etoile(i <= etoiles)).join('') }),
    el('p.resultat-temps', {}, badge && el('span', { html: imageBadge(badge) }),
      el('span', {}, `${formaterTemps(secondes)}${badge ? `, badge ${nomBadge(badge)}` : ''}${bilan.record ? '. Nouveau record !' : ''}`)),
    astuce && el('p.discret', {}, astuce),
    bilan.succes.length ? el('ul.gagnes', { 'aria-label': 'Succès débloqués' }, bilan.succes.slice(0, 3).map(s =>
      el('li', {}, el('span', { html: medaille(s.icone, true) }), el('span', {}, 'Succès : ', el('b', {}, s.nom))))) : null,
    details,
    el('button.gros', { autofocus: true, onclick: () => partir(suite ? `#/${jeu.id}/${n + 1}` : `#/${jeu.id}`) }, suite ? 'Niveau suivant' : 'Voir le chemin'),
    el('div.duo', {},
      el('button.doux', { onclick: () => { fermerFenetres(); rejouer(); } }, 'Rejouer'),
      suite && el('button.doux', { onclick: () => partir(`#/${jeu.id}`) }, 'Chemin')),
  ], { obligatoire: true, classe: 'fete', siForcee: () => aller(`#/${jeu.id}`, true) });
  for (let i = 1; i <= etoiles; i++) setTimeout(() => d.isConnected && jouer('etoile'), 350 + i * 220);
  if (bilan.succes.length) setTimeout(() => d.isConnected && jouer('succes'), 1300);
  d.prepend(el('div.rayons', { 'aria-hidden': 'true' }), el('div.fans', { 'aria-hidden': 'true', html: princesse('joie') + dragon('joie') }));
  feuArtifice(d, etoiles);
}
