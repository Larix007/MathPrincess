// Les images du jeu. Elles sont modélisées et calculées en 3D : voir outils/visuels/README.md.
const image = (chemin, classe = '') => `<img src="img/${chemin}.webp"${classe && ` class="${classe}"`} alt="" draggable="false">`;

/** Décor plein écran : `accueil`, ou le numéro d'un monde. `flou` : version adoucie, derrière une partie. */
export function decor(nom, flou = false) {
  const base = `img/decors/${nom === 'accueil' ? nom : `monde-${nom}`}`;
  if (flou) return `<picture class="decor"><img src="${base}-flou.webp" alt=""></picture>`;
  return `<picture class="decor"><source media="(orientation:portrait)" srcset="${base}-p.webp"><img src="${base}-l.webp" alt=""></picture>`;
}

/** Les deux héros. Humeurs : `salut`, `joie`, `oups`. */
export const princesse = (humeur = 'salut', classe = '') => image(`perso/princesse-${humeur}`, classe);
export const dragon = (humeur = 'salut', classe = '') => image(`perso/dragon-${humeur}`, classe);

export const iconeJeu = id => image(`jeux/${id}`);
export const objet = nom => image(`objets/${nom}`);

export const etoile = pleine => image(pleine ? 'objets/etoile' : 'objets/etoile-vide', `etoile${pleine ? ' pleine' : ''}`);
export const etoiles = n => [1, 2, 3].map(i => etoile(i <= n)).join('');
/** Badge de temps : un chronomètre en or, en argent ou en bronze. */
export const badge = metal => image(`objets/chrono-${metal}`);
export const medaille = (icone, gagnee) => image(`objets/medaille-${icone}`, `medaille${gagnee ? '' : ' a-gagner'}`);

/** Garde en mémoire les images qui apparaissent d'un coup pendant une partie. */
export function precharger() {
  for (const nom of ['perso/princesse-joie', 'perso/princesse-oups', 'perso/dragon-joie', 'perso/dragon-oups', 'objets/etoile', 'objets/etoile-vide']) new Image().src = `img/${nom}.webp`;
}
