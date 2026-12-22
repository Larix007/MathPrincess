// Petits outils pour construire la page.

/** el('button.gros', {onclick}, 'texte', autreElement) */
export function el(selecteur, options = {}, ...enfants) {
  const [balise, ...classes] = selecteur.split('.');
  const e = document.createElement(balise || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [cle, val] of Object.entries(options)) {
    if (val === undefined || val === null || val === false) continue;
    if (cle.startsWith('on')) e.addEventListener(cle.slice(2), val);
    else if (cle === 'html') e.innerHTML = val; // seulement pour les SVG écrits dans ce dépôt
    else e.setAttribute(cle, val === true ? '' : val);
  }
  e.append(...enfants.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}

export const annoncer = texte => { document.getElementById('annonces').textContent = texte; };

/** Message court qui apparaît en haut de l'écran, puis disparaît. */
export function bulle(contenu, duree = 1800) {
  const b = el('div.bulle', {}, contenu);
  const zone = document.getElementById('bulles');
  if (zone.children.length > 1) zone.firstChild.remove();
  zone.append(b);
  setTimeout(() => b.remove(), duree);
}

/** Fenêtre modale. Échap et le bouton X la ferment, sauf si `obligatoire`. Le navigateur peut quand même la fermer (Échap ou Retour deux fois) : `siForcee` dit alors quoi faire. */
export function fenetre(titre, contenu, { obligatoire = false, classe = '', alaFermeture, siForcee } = {}) {
  const d = el('dialog', { 'aria-label': titre });
  if (classe) d.classList.add(classe);
  d.append(el('div.fenetre', {},
    el('header', {}, el('h2', {}, titre),
      !obligatoire && el('button.rond', { 'aria-label': 'Fermer', onclick: () => d.close(), html: ICONES.fermer })),
    ...[contenu].flat()));
  d.addEventListener('cancel', e => { if (obligatoire) e.preventDefault(); });
  d.addEventListener('click', e => { if (e.target === d && !obligatoire) d.close(); });
  d.addEventListener('close', () => { d.remove(); alaFermeture?.(); if (obligatoire && d.returnValue !== 'jeu') siForcee?.(); });
  document.body.append(d);
  // Un bouton touché au doigt ou à la souris ne reprend pas le focus ensuite : Entrée reste libre pour le jeu.
  if (document.activeElement?.matches('button:not(:focus-visible)')) document.activeElement.blur();
  d.showModal();
  return d;
}

export const fermerFenetres = () => document.querySelectorAll('dialog').forEach(d => d.close('jeu'));

export const formaterTemps = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const trait = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONES = {
  fermer: trait('<path d="M6 6l12 12M18 6 6 18"/>'),
  retour: trait('<path d="M15 5l-7 7 7 7"/>'),
  suivant: trait('<path d="M9 5l7 7-7 7"/>'),
  pause: trait('<path d="M8 5v14M16 5v14"/>'),
  son: trait('<path d="M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 0 1 0 7"/>'),
  verifier: trait('<path d="M4 12.5l5 5L20 6.5"/>'),
  lettre: trait('<path d="M9 18h6M10 21h4M8.5 15a6.5 6.5 0 1 1 7 0z"/>'),
  liste: trait('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
  effacer: trait('<path d="M21 5H9l-7 7 7 7h12zM12 9l6 6M18 9l-6 6"/>'),
  reglages: trait('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
  coupe: trait('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 20h8"/>'),
  cadenas: trait('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  brouillon: trait('<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>'),
  chrono: trait('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/>'),
};
