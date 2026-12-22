// Progression commune à tous les jeux : niveaux ouverts, étoiles, badges de temps.
import { donneesJeu, sauver } from './stockage.js';
import { nouveauxSucces } from './succes.js';

const RANG = { or: 3, argent: 2, bronze: 1 };
const meilleurBadge = (a, b) => ((RANG[a] ?? 0) >= (RANG[b] ?? 0) ? a : b) ?? null;

/** Trois étoiles sans aide, deux avec une ou deux aides, une sinon. */
export const calculerEtoiles = aides => (aides === 0 ? 3 : aides <= 2 ? 2 : 1);
/** @param {{or:number, argent:number, bronze:number}} temps  secondes à battre */
export const badgePour = (temps, secondes) => ['or', 'argent', 'bronze'].find(b => secondes <= temps[b]) ?? null;

export class Progression {
  constructor(jeu) { this.jeu = jeu; }
  get d() { return donneesJeu(this.jeu.id); } // relu à chaque fois : la progression peut être effacée

  niveau(n) { return this.d.niveaux[n]; }

  /** Ouvert si le niveau d'avant est réussi. Le premier niveau de chaque monde est toujours ouvert. */
  ouvert(n) {
    return !!this.d.niveaux[n] || !!this.d.niveaux[n - 1] || this.jeu.mondes.some(m => m.debut === n);
  }

  /** Le prochain niveau à jouer, à partir du dernier niveau joué. */
  prochain() {
    let n = this.d.stats.dernier ?? 1;
    while (this.d.niveaux[n] && n < this.jeu.nbNiveaux) n++;
    if (!this.d.niveaux[n]) return n;
    for (let k = 1; k <= this.jeu.nbNiveaux; k++) if (!this.d.niveaux[k]) return k;
    return this.jeu.nbNiveaux;
  }

  statistiques() {
    const faits = Object.values(this.d.niveaux);
    return {
      niveaux: faits.length,
      etoiles: faits.reduce((s, x) => s + x.etoiles, 0),
      or: faits.filter(x => x.badge === 'or').length,
      mots: this.d.stats.elements ?? 0,
      serie: this.d.stats.meilleureSerie ?? 0,
      mondes: this.jeu.mondes.filter(m => { for (let n = m.debut; n <= m.fin; n++) if (!this.d.niveaux[n]) return false; return true; }).map(m => m.numero),
    };
  }

  /**
   * À appeler quand un niveau est réussi.
   * @param {{etoiles:number, badge:?string, secondes:number, elements:number}} r  elements = mots trouvés, calculs réussis...
   * @returns {{record:boolean, succes:Array}}
   */
  terminer(n, r) {
    const { niveaux, stats, enCours } = this.d, avant = niveaux[n];
    niveaux[n] = {
      etoiles: Math.max(avant?.etoiles ?? 0, r.etoiles),
      badge: meilleurBadge(avant?.badge, r.badge),
      secondes: Math.min(avant?.secondes ?? Infinity, r.secondes),
    };
    if (!avant) stats.elements = (stats.elements ?? 0) + r.elements;
    stats.serie = r.etoiles === 3 ? (stats.serie ?? 0) + 1 : 0;
    stats.meilleureSerie = Math.max(stats.meilleureSerie ?? 0, stats.serie);
    stats.dernier = n;
    delete enCours[n];
    const succes = nouveauxSucces(this.jeu, this.statistiques(), this.d.succes);
    for (const s of succes) this.d.succes[s.id] = 1;
    sauver();
    return { record: !!avant && r.secondes < avant.secondes, succes };
  }

  partie(n) { return this.d.enCours[n]; }
  garderPartie(n, etat) { this.d.enCours[n] = etat; this.d.stats.dernier = n; sauver(); }
  oublierPartie(n) { delete this.d.enCours[n]; sauver(); }
}
