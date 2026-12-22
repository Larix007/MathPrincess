# Les images du jeu

Toutes les images de `img/` sont des modèles 3D écrits en Python, calculés par Blender. Aucune image ne vient d'ailleurs.

```sh
python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.1 pillow fonttools brotli
cd outils/visuels
../../.venv/bin/python personnages.py                    # la princesse et le dragon
../../.venv/bin/python objets.py                         # icônes des jeux, étoiles, badges, médailles
../../.venv/bin/python mondes.py                         # les décors (30 à 60 minutes sans carte graphique)
ESSAI=0.35 SORTIE=/tmp/essai ../../.venv/bin/python mondes.py monde-3-l   # un essai rapide, hors du dépôt
```

| Fichier | Rôle |
| --- | --- |
| `atelier.py` | Matières, formes rondes, lumières, caméra et rendu |
| `personnages.py` | Les deux héros, en trois humeurs : `salut`, `joie`, `oups` |
| `objets.py` | Les petits objets, et le château |
| `mondes.py` | Un décor par monde, en paysage (`-l`), en portrait (`-p`) et en version floue derrière les parties |

Le milieu des décors reste dégagé, parce que le chemin y passe. Pour un nouveau jeu, ajouter une icône dans `objets.py` sous le nom `jeux/<id du jeu>` et ses trois couleurs dans `css/style.css`, à la règle `[data-jeu=...]`.
