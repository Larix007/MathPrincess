// Succès à débloquer. La même liste sert à tous les jeux : seuls les noms des mondes et des éléments changent.

export function listeSucces(jeu) {
  const niveaux = [[1, 'Premier pas'], [5, 'En route'], [10, 'Bon départ'], [25, 'Explorateur'], [50, 'À mi-chemin'], [75, 'Presque au sommet'], [100, 'Légende du royaume']];
  const etoiles = [[10, 'Petite constellation'], [50, 'Ciel étoilé'], [150, 'Pluie d’étoiles'], [300, 'Galaxie parfaite']];
  const or = [[1, 'Éclair'], [10, 'Fusée'], [50, 'Vitesse lumière']];
  const series = [[3, 'Sans filet'], [10, 'Grand cerveau']];
  const elements = [[100, 'Collectionneur'], [500, 'Encyclopédie']];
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
