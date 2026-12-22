// Les règles d'une partie de questions, sans page web. Commun aux maths et aux autres matières.
import { hasard } from '../maths/outils.js';

const REPRISES_MAX = 3;

/** @param {{niveaux: {t:number}[], nbQuestions: (n:number)=>number}} jeu */
export function tempsBadges({ niveaux, nbQuestions }, n) {
  const base = nbQuestions(n) * (niveaux[n - 1].t + 2), arrondi = s => Math.ceil(s / 10) * 10;
  return { or: arrondi(base), argent: arrondi(base * 1.7), bronze: arrondi(base * 2.8) };
}

const signature = q => JSON.stringify([q.consigne, q.expr, q.visuel, q.reponse, q.cartes, q.gauche, q.valeur, q.but]);

export class Partie {
  /** @param {{fabriques: (n:number, h:object)=>Function[]}} jeu  `fabriques` choisit les questions du niveau, avec le hasard `h` */
  constructor(jeu, n, sauvegarde) {
    this.jeu = jeu;
    this.n = n;
    this.commencer(sauvegarde ?? {});
  }

  commencer({ graine = Math.floor(Math.random() * 2 ** 31), i = 0, aides = 0, secondes = 0, reprises = [] } = {}) {
    Object.assign(this, { graine, i: 0, aides, secondes, reprises: [], fautes: 0, indiceVu: false, serie: 0 });
    this.h = hasard(graine);
    this.vues = new Set();
    this.fabriques = this.jeu.fabriques(this.n, this.h);
    this.total = this.fabriques.length;
    this.questions = this.fabriques.map(f => this.creer(f));
    for (const k of reprises) this.reprendre(k);
    this.i = i;
  }

  creer(fabrique) {
    let q;
    for (let essai = 0; essai < 25; essai++) {
      q = fabrique(this.h);
      if (!this.vues.has(signature(q))) break;
    }
    this.vues.add(signature(q));
    return q;
  }

  /** Une question ratée revient plus tard, avec d'autres nombres. */
  reprendre(k) {
    this.reprises.push(k);
    this.fabriques.push(this.fabriques[k]);
    this.questions.push(this.creer(this.fabriques[k]));
  }

  get question() { return this.questions[this.i]; }
  get faites() { return this.i - this.reprises.length; }
  get terminee() { return this.i >= this.questions.length; }

  /** La première aide d'une question compte une fois, qu'elle soit demandée ou reçue après une erreur. */
  indice() {
    if (!this.indiceVu) this.aides++;
    this.indiceVu = true;
  }

  reussir() {
    this.serie = this.fautes ? 0 : this.serie + 1;
    this.suivante();
  }

  /** @returns {boolean} vrai s'il reste un essai */
  seTromper() {
    this.serie = 0;
    this.fautes++;
    if (this.fautes === 1) { this.indice(); return true; }
    this.aides++;
    return false;
  }

  /** Après avoir vu la réponse. */
  abandonner() {
    if (this.reprises.length < REPRISES_MAX) this.reprendre(this.i);
    this.suivante();
  }

  suivante() { this.i++; this.fautes = 0; this.indiceVu = false; }

  sauvegarder() {
    const { graine, i, aides, secondes, reprises } = this;
    return { graine, i, aides, secondes, reprises };
  }
}
