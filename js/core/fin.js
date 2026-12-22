// L'écran de réussite, commun à tous les jeux.
import { el, fenetre, fermerFenetres, formaterTemps } from './dom.js';
import { etoileSvg, badgeSvg, medailleSvg } from './illustrations.js';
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
    el('div.trio.anime', { role: 'img', 'aria-label': `${etoiles} étoile${etoiles > 1 ? 's' : ''} sur 3`, html: [1, 2, 3].map(i => etoileSvg(i <= etoiles)).join('') }),
    el('p.resultat-temps', {}, badge && el('span', { html: badgeSvg(badge) }),
      el('span', {}, `${formaterTemps(secondes)}${badge ? `, badge ${nomBadge(badge)}` : ''}${bilan.record ? '. Nouveau record !' : ''}`)),
    astuce && el('p.discret', {}, astuce),
    bilan.succes.length ? el('ul.gagnes', { 'aria-label': 'Succès débloqués' }, bilan.succes.slice(0, 3).map(s =>
      el('li', {}, el('span', { html: medailleSvg(s.icone, true) }), el('span', {}, 'Succès : ', el('b', {}, s.nom))))) : null,
    details,
    el('button.gros', { autofocus: true, onclick: () => partir(suite ? `#/${jeu.id}/${n + 1}` : `#/${jeu.id}`) }, suite ? 'Niveau suivant' : 'Voir le chemin'),
    el('div.duo', {},
      el('button.doux', { onclick: () => { fermerFenetres(); rejouer(); } }, 'Rejouer'),
      suite && el('button.doux', { onclick: () => partir(`#/${jeu.id}`) }, 'Chemin')),
  ], { obligatoire: true, classe: 'fete', siForcee: () => aller(`#/${jeu.id}`, true) });
  for (let i = 1; i <= etoiles; i++) setTimeout(() => d.isConnected && jouer('etoile'), 350 + i * 220);
  if (bilan.succes.length) setTimeout(() => d.isConnected && jouer('succes'), 1300);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const couleurs = ['#ee7d5e', '#ffd35c', '#8fa84a', '#4f9fae', '#e79ab0'];
    d.append(el('div.confettis', { 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) =>
      el('i', { style: `left:${(i * 37) % 100}%;background:${couleurs[i % 5]};animation-delay:${(i % 9) * 0.09}s;animation-duration:${1.8 + (i % 5) * 0.25}s` }))));
  }
}
