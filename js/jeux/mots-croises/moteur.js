// Moteur du mot croisé : aucune dépendance à la page, donc facile à tester.
import { badgePour, calculerEtoiles } from '../../core/progression.js';

/** « Sœur » devient « SOEUR » : dans une grille, on écrit sans accents. */
export const normaliser = texte =>
  texte.replace(/œ/gi, 'oe').replace(/æ/gi, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/**
 * Prépare une grille : cases, numéros et liste des mots.
 * @param {{c:number,l:number,m:Array}} grille  m = [clé, colonne, ligne, sens] (0 = horizontal, 1 = vertical)
 */
export function preparer(grille, banque) {
  const { c: colonnes, l: lignes } = grille;
  const cases = Array(colonnes * lignes).fill(null);
  const mots = grille.m.map(([cle, x, y, sens]) => {
    const [mot, annee, indice, image, traduction] = banque[cle];
    const pas = sens ? colonnes : 1;
    const indices = [...cle].map((_, i) => y * colonnes + x + i * pas);
    return { cle, mot, annee, indice, image, traduction, sens, cases: indices };
  });
  mots.sort((a, b) => a.cases[0] - b.cases[0] || a.sens - b.sens);
  let numero = 0, precedente = -1;
  mots.forEach((m, id) => {
    if (m.cases[0] !== precedente) { numero++; precedente = m.cases[0]; }
    m.numero = numero;
    m.id = id;
    m.cases.forEach((i, k) => {
      const kase = cases[i] ??= { solution: m.cle[k], mots: [null, null] };
      if (kase.solution !== m.cle[k]) throw new Error(`Croisement impossible : ${m.cle}`);
      kase.mots[m.sens] = id;
      if (k === 0) kase.numero = numero;
    });
  });
  // Ordre de Tab : tous les horizontaux, puis tous les verticaux.
  const ordre = [...mots].sort((a, b) => a.sens - b.sens || a.numero - b.numero).map(m => m.id);
  return { colonnes, lignes, cases, mots, ordre };
}

/** Les mots du niveau `n` qu'aucun niveau d'avant ne contient. */
export function nouveauxMots(grilles, n) {
  const vus = new Set(grilles.slice(0, n - 1).flatMap(g => g.m.map(m => m[0])));
  return grilles[n - 1].m.map(m => m[0]).filter(cle => !vus.has(cle));
}

/** Une partie en cours : lettres, curseur, mots trouvés et aides utilisées. */
export class Partie {
  constructor(plan, sauvegarde) {
    this.plan = plan;
    const n = plan.cases.length;
    this.lettres = Array(n).fill('');
    this.trouves = new Set();
    this.reveles = new Set();
    this.erreurs = new Set();
    this.aides = 0;
    this.secondes = 0;
    if (sauvegarde?.lettres?.length === n) {
      this.lettres = [...sauvegarde.lettres].map(c => (c === '.' ? '' : c));
      this.reveles = new Set(sauvegarde.reveles);
      this.aides = sauvegarde.aides | 0;
      this.secondes = sauvegarde.secondes | 0;
      this.#chercherMots();
    }
    const depart = plan.ordre.map(id => plan.mots[id]).find(m => !this.trouves.has(m.id)) ?? plan.mots[0];
    this.sens = depart.sens;
    this.curseur = this.#premiereVide(depart) ?? depart.cases[0];
  }

  get motActif() { return this.plan.mots[this.plan.cases[this.curseur].mots[this.sens]]; }
  get terminee() { return this.trouves.size === this.plan.mots.length; }
  get pleine() { return this.plan.cases.every((k, i) => !k || this.lettres[i]); }

  /** Une case d'un mot trouvé ne se modifie plus. */
  verrouillee(i) { return this.reveles.has(i) || this.plan.cases[i].mots.some(id => id !== null && this.trouves.has(id)); }

  sauvegarder() {
    return { lettres: this.lettres.map(c => c || '.').join(''), reveles: [...this.reveles], aides: this.aides, secondes: this.secondes };
  }

  // --- Déplacements ---------------------------------------------------------
  toucher(i) {
    const kase = this.plan.cases[i];
    if (!kase) return;
    if (i === this.curseur) this.basculer();
    else {
      this.curseur = i;
      if (kase.mots[this.sens] === null) this.sens = 1 - this.sens;
    }
  }

  basculer() {
    if (this.plan.cases[this.curseur].mots[1 - this.sens] !== null) this.sens = 1 - this.sens;
  }

  allerAuMot(id) {
    const mot = this.plan.mots[id];
    this.sens = mot.sens;
    this.curseur = this.#premiereVide(mot) ?? mot.cases[0];
  }

  /** Tab (+1) ou Maj+Tab (-1) : prochain mot qui n'est pas encore trouvé. */
  motSuivant(direction = 1) {
    const { ordre } = this.plan, n = ordre.length, ici = ordre.indexOf(this.motActif.id);
    for (let k = 1; k <= n; k++) {
      const id = ordre[(ici + direction * k + n * k) % n];
      if (!this.trouves.has(id) || this.terminee) return this.allerAuMot(id);
    }
  }

  /** Flèches : la première change le sens s'il le faut, les suivantes déplacent (en sautant les cases noires). */
  fleche(dx, dy) {
    const sens = dy ? 1 : 0;
    if (sens !== this.sens && this.plan.cases[this.curseur].mots[sens] !== null) { this.sens = sens; return; }
    const { colonnes, lignes, cases } = this.plan;
    let x = this.curseur % colonnes + dx, y = Math.floor(this.curseur / colonnes) + dy;
    while (x >= 0 && y >= 0 && x < colonnes && y < lignes) {
      const i = y * colonnes + x;
      if (cases[i]) {
        this.curseur = i;
        if (cases[i].mots[this.sens] === null) this.sens = 1 - this.sens;
        return;
      }
      x += dx; y += dy;
    }
  }

  debutOuFin(fin) { this.curseur = this.motActif.cases.at(fin ? -1 : 0); }

  // --- Écriture -------------------------------------------------------------
  /** Écrit une lettre et avance. Retourne les mots que cette lettre vient de compléter. */
  ecrire(caractere) {
    const lettre = normaliser(caractere)[0];
    if (!/^[A-Z]$/.test(lettre ?? '') || this.terminee) return [];
    const i = this.curseur;
    if (!this.verrouillee(i)) { this.lettres[i] = lettre; this.erreurs.delete(i); }
    const nouveaux = this.#chercherMots();
    this.#avancer();
    return nouveaux;
  }

  effacer() {
    const i = this.curseur;
    if (this.lettres[i] && !this.verrouillee(i)) return this.#vider(i);
    const { cases } = this.motActif;
    for (let k = cases.indexOf(i) - 1; k >= 0; k--) {
      if (this.verrouillee(cases[k])) continue;
      this.curseur = cases[k];
      return this.#vider(cases[k]);
    }
  }

  supprimer() { if (!this.verrouillee(this.curseur)) this.#vider(this.curseur); }

  // --- Aides ----------------------------------------------------------------
  /** Marque les lettres fausses. Ne coûte une aide que s'il y a des lettres à vérifier. */
  verifier() {
    const aVerifier = this.lettres.map((c, i) => (c && !this.verrouillee(i) ? i : -1)).filter(i => i >= 0);
    if (!aVerifier.length) return null;
    this.aides++;
    this.erreurs = new Set(aVerifier.filter(i => this.lettres[i] !== this.plan.cases[i].solution));
    return this.erreurs.size;
  }

  /** Donne la lettre de la case active (ou la première à corriger du mot). */
  reveler() {
    const juste = i => this.lettres[i] === this.plan.cases[i].solution;
    const i = !juste(this.curseur) ? this.curseur : this.motActif.cases.find(k => !juste(k));
    if (i === undefined) return [];
    this.aides++;
    this.lettres[i] = this.plan.cases[i].solution;
    this.reveles.add(i);
    this.erreurs.delete(i);
    this.curseur = i;
    const nouveaux = this.#chercherMots();
    this.#avancer();
    return nouveaux;
  }

  recommencer() {
    this.lettres.fill('');
    this.trouves.clear(); this.reveles.clear(); this.erreurs.clear();
    this.aides = 0; this.secondes = 0;
    this.allerAuMot(this.plan.ordre[0]);
  }

  // --- Interne --------------------------------------------------------------
  #vider(i) { this.lettres[i] = ''; this.erreurs.delete(i); }

  #premiereVide(mot) { return mot.cases.find(i => !this.lettres[i]); }

  #chercherMots() {
    const nouveaux = this.plan.mots.filter(m =>
      !this.trouves.has(m.id) && m.cases.every((i, k) => this.lettres[i] === m.cle[k]));
    for (const m of nouveaux) { this.trouves.add(m.id); m.cases.forEach(i => this.erreurs.delete(i)); }
    return nouveaux;
  }

  #avancer() {
    if (this.terminee) return;
    const mot = this.motActif, k = mot.cases.indexOf(this.curseur);
    if (this.trouves.has(mot.id)) return this.motSuivant();
    const vide = mot.cases.slice(k + 1).find(i => !this.lettres[i]) ?? this.#premiereVide(mot);
    if (vide !== undefined) this.curseur = vide;
    else if (k < mot.cases.length - 1) this.curseur = mot.cases[k + 1]; // mot plein mais faux : on reste dessus
  }
}

export { calculerEtoiles };

/** Temps (en secondes) à battre pour chaque badge, selon la taille de la grille. */
export function tempsBadges(plan) {
  const base = plan.mots.length * 10 + plan.cases.filter(Boolean).length * 3;
  const arrondi = s => Math.ceil(s / 10) * 10;
  return { or: arrondi(base), argent: arrondi(base * 1.7), bronze: arrondi(base * 2.8) };
}

export const badgeTemps = (plan, secondes) => badgePour(tempsBadges(plan), secondes);
