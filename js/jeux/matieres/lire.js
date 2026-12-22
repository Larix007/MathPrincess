// Lit les niveaux écrits en texte, pour que le contenu reste facile à relire et à corriger.
//
//   # Titre | image | leçon                                 commence un niveau
//   ? [image] question = bonne / mauvaise / mauvaise > indice     choix ; [image] est facultatif
//   V phrase vraie | phrase vraie || phrase fausse > indice       vrai ou faux, une phrase au hasard
//   T consigne = bon / bon / bon | autre / autre / autre > indice toucher tous les bons
//   P consigne = gauche : droite / gauche : droite > indice       relier ; une même droite peut servir deux fois
//   O consigne = premier / deuxième / troisième > indice          mettre en ordre
//   D consigne = année min max pas reperes > indice               placer sur la ligne du temps
//   X consigne = x y min max > indice                             placer sur un plan
//   ! Titre                                                 un défi : des questions de tout ce qui précède dans l'année
//   ===                                                     change d'année
import { choix, trier, paires, ordre, droite, plan } from '../maths/questions.js';

const couper = (t, sep) => t.split(sep).map(x => x.trim());
/** Coupe en deux à la première occurrence. */
const couperEn2 = (t, sep) => { const i = t.indexOf(sep); return i < 0 ? [t.trim()] : [t.slice(0, i).trim(), t.slice(i + sep.length).trim()]; };
const annee = v => String(v);

const FABRIQUES = {
  '?'(consigne, reponses) {
    const [, image, question] = consigne.match(/^(?:\[(.+?)\] )?(.*)$/), [bonne, ...autres] = couper(reponses, ' / ');
    return (h, indice) => choix(h, question, bonne, autres, indice, image ? { visuel: { genre: 'image', t: image } } : {});
  },
  T(consigne, listes) {
    const [bons, autres] = couper(listes, ' | ').map(l => couper(l, ' / '));
    return (h, indice, annee) => {
      const total = Math.min(annee > 1 ? 6 : 4, bons.length + autres.length);
      const k = h.ent(Math.max(2, total - autres.length), Math.min(annee > 1 ? 4 : 3, bons.length, total - 1));
      return trier(h, consigne, h.plusieurs(bons, k), h.plusieurs(autres, total - k), indice);
    };
  },
  P(consigne, liste) {
    const couples = couper(liste, ' / ').map(c => couperEn2(c, ' : '));
    return (h, indice, annee) => {
      const pris = [];
      for (const c of h.melange(couples)) if (pris.length < (annee > 1 ? 4 : 3) && !pris.some(p => p[1] === c[1])) pris.push(c);
      return paires(h, consigne, pris, indice);
    };
  },
  O: (consigne, liste) => (h, indice) => ordre(h, couper(liste, ' / ').map((t, i) => [t, i]), indice, { consigne }),
  D(consigne, nombres) {
    const [valeur, min, max, pas, reperes] = nombres.split(' ').map(Number);
    return (h, indice) => droite(consigne, min, max, pas, reperes, valeur, indice, { format: annee });
  },
  X(consigne, nombres) {
    const [x, y, min, max] = nombres.split(' ').map(Number);
    return (h, indice) => plan(consigne, x, y, min, max, indice);
  },
};

function vraiOuFaux(texte) {
  const [vraies, fausses] = couper(texte, ' || ').map(l => couper(l, ' | '));
  return (h, indice) => {
    const vrai = h.oui();
    return choix(h, `Vrai ou faux ? ${h.un(vrai ? vraies : fausses)}`, vrai ? 'Vrai' : 'Faux', ['Vrai', 'Faux'], indice, { fixe: true });
  };
}

function lireLigne(ligne, monde) {
  const sorte = ligne[0], [corps, indice] = couperEn2(ligne.slice(2), ' > ');
  if (sorte !== 'V' && !FABRIQUES[sorte]) throw new Error(`Ligne inconnue : ${ligne}`);
  const fabrique = sorte === 'V' ? vraiOuFaux(corps) : FABRIQUES[sorte](...couperEn2(corps, ' = '));
  return h => fabrique(h, indice, monde);
}

/** Secondes par question pour le badge en or, par année. */
const RYTHME = [14, 14, 13, 13, 13, 13];

/** @returns {{titre, lecon, monde, rang, t, jeux?: Function[], defi?: boolean}[]} */
function lireNiveaux(texte) {
  return texte.split(/^===$/m).flatMap((t, i) => {
    const niveaux = [];
    for (const ligne of t.trim().split('\n').filter(Boolean)) {
      const commun = { monde: i + 1, rang: niveaux.length, t: RYTHME[i] };
      if (ligne[0] === '#') {
        const [titre, image, lecon] = couper(ligne.slice(2), ' | ');
        niveaux.push({ ...commun, titre, lecon, exemple: { genre: 'image', t: image }, jeux: [] });
      } else if (ligne[0] === '!') {
        niveaux.push({ ...commun, titre: ligne.slice(2).trim(), lecon: 'Des questions sur tout ce que tu as vu depuis le début de cette année. Bonne chance !', exemple: { genre: 'image', t: '🏆' }, defi: true });
      } else niveaux.at(-1).jeux.push(lireLigne(ligne, i + 1));
    }
    return niveaux;
  });
}

/** Le contenu d'une matière, prêt pour `creerJeu`. */
export function creerMatiere(texte) {
  const niveaux = lireNiveaux(texte);
  const precedentes = n => niveaux.slice(n - 1 - niveaux[n - 1].rang, n - 1).flatMap(x => x.jeux ?? []);
  /** Les cinq questions du jour (quatre en 1re année) et deux retours. Le tout premier niveau d'une année est plus court. */
  const nbQuestions = n => { const { defi, monde, rang } = niveaux[n - 1]; return defi ? 10 : rang === 0 ? 5 : monde === 1 ? 6 : 7; };
  function fabriques(n, h) {
    const niveau = niveaux[n - 1], avant = precedentes(n), total = nbQuestions(n);
    if (niveau.defi) return h.plusieurs(avant, total);
    const retours = niveau.rang ? h.plusieurs(avant, 2) : [], liste = h.plusieurs(niveau.jeux, total - retours.length);
    if (retours.length) { liste.splice(2, 0, retours[0]); liste.splice(total - 2, 0, retours[1]); }
    return liste;
  }
  return { niveaux, nbQuestions, fabriques };
}
