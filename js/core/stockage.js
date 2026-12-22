// Sauvegarde sur l'appareil. Aucun compte, aucune donnée envoyée ailleurs.
const CLE = 'math-princesse-v1';
const vide = () => ({ reglages: { sons: true, chrono: true, lecture: true, clavier: 'qwerty' }, jeux: {} });

let donnees = vide();
try {
  const lu = JSON.parse(localStorage.getItem(CLE));
  if (lu) donnees = { ...vide(), ...lu, reglages: { ...vide().reglages, ...lu.reglages } };
} catch { /* navigation privée ou données abîmées : on repart à neuf */ }

export const reglages = donnees.reglages;

export function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(donnees)); } catch { /* la partie continue sans sauvegarde */ }
}

export const donneesJeu = id =>
  donnees.jeux[id] ??= { niveaux: {}, enCours: {}, stats: {}, succes: {} };

export function toutEffacer() {
  donnees.jeux = {};
  sauver();
}
