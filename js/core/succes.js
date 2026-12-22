// Succès à débloquer. La même liste sert à tous les jeux : seuls les noms des mondes et des éléments changent.

export function listeSucces(jeu) {
  const paliers = jeu.nbNiveaux >= 100
    ? { niveaux: [1, 5, 10, 25, 50, 75, 100], etoiles: [10, 50, 150, 300], or: [1, 10, 50], elements: [100, 500] }
    : { niveaux: [1, 3, 5, 10, 15, 20, 30], etoiles: [10, 30, 60, 90], or: [1, 5, 15], elements: [50, 150] };
  const nommer = (liste, noms) => liste.map((but, i) => [but, noms[i]]);
  const niveaux = nommer(paliers.niveaux, ['Premier pas', 'En route', 'Bon départ', 'Explorateur', 'À mi-chemin', 'Presque au sommet', 'Légende du royaume']);
  const etoiles = nommer(paliers.etoiles, ['Petite constellation', 'Ciel étoilé', 'Pluie d’étoiles', 'Galaxie parfaite']);
  const or = nommer(paliers.or, ['Éclair', 'Fusée', 'Vitesse lumière']);
  const series = [[3, 'Sans filet'], [10, 'Grand cerveau']];
  const elements = nommer(paliers.elements, ['Collectionneur', 'Encyclopédie']);
  const faire = (type, liste, icone, texte, valeur) => liste.map(([but, nom]) => ({
    id: `${type}-${but}`, nom, icone, chiffre: but, but, description: texte(but), valeur,
  }));
  return [
    ...faire('niveaux', niveaux, 'drapeau', n => (n > 1 ? `Réussis ${n} niveaux.` : 'Réussis ton premier niveau.'), s => s.niveaux),
    ...faire('etoiles', etoiles, 'etoile', n => `Gagne ${n} étoiles.`, s => s.etoiles),
    ...jeu.mondes.map(m => ({
      id: `monde-${m.numero}`, nom: m.nom, icone: 'chateau', chiffre: m.numero, but: 1,
      description: `Réussis tous les niveaux du monde ${m.numero}.`, valeur: s => +s.mondes.includes(m.numero),
    })),
    ...faire('or', or, 'chrono', n => (n > 1 ? `Gagne ${n} badges de temps en or.` : 'Gagne un badge de temps en or.'), s => s.or),
    ...faire('serie', series, 'ampoule', n => `Réussis ${n} niveaux de suite sans aide.`, s => s.serie),
    ...faire('elements', elements, 'livre', n => `Trouve ${n} ${jeu.elements}.`, s => s.mots),
  ];
}

export const nouveauxSucces = (jeu, stats, deja) =>
  listeSucces(jeu).filter(s => !deja[s.id] && s.valeur(stats) >= s.but);
