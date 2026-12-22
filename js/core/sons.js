// Petits sons fabriqués par le navigateur : aucun fichier à télécharger.
import { reglages } from './stockage.js';

let audio;
function note(frequence, debut, duree, volume = 0.08, type = 'sine') {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + debut;
  o.type = type; o.frequency.value = frequence;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + duree);
}
const AIRS = {
  touche: [[520, 0, 0.05, 0.03, 'triangle']],
  mot: [[659, 0, 0.14], [880, 0.09, 0.22]],
  oups: [[247, 0, 0.18, 0.05, 'triangle'], [220, 0.12, 0.22, 0.05, 'triangle']],
  victoire: [[523, 0, 0.18], [659, 0.12, 0.18], [784, 0.24, 0.18], [1047, 0.36, 0.5]],
  etoile: [[1175, 0, 0.25, 0.05]],
  succes: [[784, 0, 0.15], [988, 0.1, 0.15], [1319, 0.2, 0.45]],
};
export function jouer(nom) {
  if (!reglages.sons) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    for (const n of AIRS[nom]) note(...n);
  } catch { /* pas de son sur cet appareil */ }
}

/** Lecture à voix haute, utile quand on commence à lire. */
export const peutLire = 'speechSynthesis' in globalThis && 'SpeechSynthesisUtterance' in globalThis;
const trouverVoix = langue => {
  const voix = speechSynthesis.getVoices(), base = langue.slice(0, 2);
  return voix.find(v => v.lang.replace('_', '-').toLowerCase() === langue.toLowerCase()) ?? voix.find(v => v.lang.toLowerCase().startsWith(base)) ?? null;
};
if (peutLire) speechSynthesis.getVoices(); // certains navigateurs ne chargent les voix qu'après une première demande
/** Faux seulement si l'appareil a des voix, mais aucune dans cette langue. */
export const voixDisponible = langue => peutLire && (!speechSynthesis.getVoices().length || !!trouverVoix(langue));
export function lireTexte(texte, langue = 'fr-CA') {
  if (!peutLire) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte.replace(/\.\.\.$/, ''));
  u.lang = langue; u.rate = 0.9;
  u.voice = trouverVoix(langue);
  speechSynthesis.speak(u);
}
export const taire = () => { if (peutLire) speechSynthesis.cancel(); };
