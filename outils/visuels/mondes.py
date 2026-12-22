"""Décors des six mondes et de l'accueil, en deux formats : -l (paysage) et -p (portrait).
Usage : python mondes.py [monde-1-l monde-1-p ...]   ESSAI=0.4 pour un essai rapide.

Le sol se courbe au loin, comme une petite planète. Les objets sont placés en coordonnées d'écran
(u de -1 à 1 de gauche à droite, v de 0 en haut à 1 en bas), pour garder le milieu libre pour le chemin."""
import sys
from atelier import *
from atelier import _fin
from objets import chateau_obj, bloc
from bpy_extras.object_utils import world_to_camera_view

FORMATS = {'l': (1600, 910, 40), 'p': (828, 1472, 52)}  # largeur, hauteur, angle de vue vertical


class Scene:
    """Une scène vue de haut : caméra, sol courbe et placement à l'écran."""

    def __init__(s, fmt, relief=None, sol=('#7ed957', '#5cc944'), hauteur=15, plongee=41, bosses=.35, rugueux=.75, vernis=0):
        s.fmt = fmt; s.l, s.h, s.angle = FORMATS[fmt]
        s.cam = Vector((0, -17, hauteur)); s.p = math.radians(plongee + (3 if fmt == 'p' else 0))
        s.tv = math.tan(math.radians(s.angle / 2)); s.th = s.tv * s.l / s.h
        s.relief, s.bosses = relief, bosses
        c = camera(s.cam, s.cam + Vector((0, math.cos(s.p), -math.sin(s.p)))); c.data.sensor_fit = 'VERTICAL'; c.data.angle = math.radians(s.angle)
        nx, ny = 170, 150; v, f = [], []
        for j in range(ny):
            y = -15 + 50 * (j / (ny - 1)) ** 1.25
            for i in range(nx): x = (i / (nx - 1) * 2 - 1) * 34; v.append((x, y, s.z(x, y)))
        for j in range(ny - 1):
            for i in range(nx - 1): a = j * nx + i; f.append((a, a + 1, a + nx + 1, a + nx))
        s.sol = objet('sol', v, f, mat(sol[0], rugueux, vernis, grain2=sol[1], echelle=.28))

    def u(s, x, y):
        d = Vector((x, y, 0)) - s.cam
        av = d.y * math.cos(s.p) - d.z * math.sin(s.p)
        return x / max(av, .1) / s.th

    def z(s, x, y):
        q = -.021 * max(0, y - 5) ** 2 - .004 * max(0, abs(x) - 8) ** 2 + s.bosses * noise.noise((x * .17, y * .17, 3.3))
        return q + (s.relief(s, x, y) if s.relief else 0)

    def sol_a(s, u, v):
        """Point du sol sous le point d'écran (u, v)."""
        w = 1 - 2 * v
        d = Vector((u * s.th, math.cos(s.p) + w * s.tv * math.sin(s.p), -math.sin(s.p) + w * s.tv * math.cos(s.p))).normalized()
        t = 5
        while t < 70:
            q = s.cam + d * t
            if q.z < s.z(q.x, q.y): return Vector((q.x, q.y, s.z(q.x, q.y)))
            t += .08
        return None

    def poser(s, g, u, v, ech=1, rz=None, bas=0):
        p = s.sol_a(u, v)
        if p is None: return None
        return copier(g, p - Vector((0, 0, bas)), random.uniform(-.5, .5) if rz is None else rz, ech)

    def semer(s, gs, n, libre=.5, ech=(.8, 1.2), v=(.12, 1.1), bord=1.15, ecart=.12, haut=None):
        """Sème des objets au hasard, hors de la bande du milieu (|u| < libre)."""
        mis, essais = [], 0
        while len(mis) < n and essais < n * 40:
            essais += 1
            a = random.uniform(-bord, bord); b = random.uniform(*v)
            if abs(a) < libre and (haut is None or b > haut): continue
            if any((a - c) ** 2 * (s.l / s.h) ** 2 + (b - d) ** 2 * 1.6 < ecart ** 2 for c, d in mis): continue
            if s.poser(random.choice(gs), a, b, random.uniform(*ech), random.uniform(0, 6.28)): mis.append((a, b))


def loin(g):
    """Range l'original hors de la vue : seules ses copies se voient."""
    g.location = (0, 0, -400); return g


# --- Végétation et petits objets ---------------------------------------------------------------
def arbre(c='#4fbf3f', c2='#8be04e', tronc='#9a5a33', k=1):
    g = groupe(ech=k)
    tube([(0, 0, -.2), (.03, 0, .7), (0, 0, 1.4)], [.26, .17, .16], mat(tronc, .7, .1), g)
    for i, (x, y, z, r) in enumerate(((0, 0, 2.1, .95), (-.65, -.1, 1.7, .62), (.66, -.05, 1.75, .64), (.1, -.5, 1.65, .6), (-.25, .3, 2.65, .62), (.35, -.15, 2.7, .55))):
        boule((x, y, z), r, mat(c, .6, .12, grain2=c2, echelle=.9), g, seg=28)
    return loin(g)


def sapin(c='#1f9e5a', c2='#35c06c', neige=None, k=1):
    g = groupe(ech=k)
    tube([(0, 0, -.2), (0, 0, .5)], .19, mat('#8a4a2c', .7, .1), g, False)
    for i, (r, z, h) in enumerate(((1.0, .35, 1.25), (.8, 1.0, 1.15), (.58, 1.65, 1.05), (.36, 2.25, .95))):
        tour([(0, z + .1), (r * .8, z), (r, z + .06), (r * .86, z + .24), (r * .4, z + h * .66), (.03, z + h), (0, z + h)], mat(c, .55, .15, grain2=c2, echelle=.7), parent=g, seg=28)
        if neige: tour([(r * .74, z + .34), (r * .8, z + .36), (r * .74, z + .5), (r * .4, z + h * .74), (.03, z + h + .08), (0, z + h + .08)], mat(neige, .55, .1), parent=g, seg=28)
    return loin(g)


def fleur(c, coeur='#ffd34d', k=1):
    g = groupe(ech=k); tube([(0, 0, -.1), (0, 0, .42)], .03, '#3fae3a', g, False)
    for i in range(6): a = i * math.pi / 3; boule((.15 * math.cos(a), .15 * math.sin(a), .45), (.115, .115, .06), mat(c, .5, .2), g, seg=14)
    boule((0, 0, .48), (.1, .1, .07), mat(coeur, .5, .2), g, seg=14)
    return loin(g)


def touffe(c='#4fbf3a'):
    g = groupe()
    for i in range(5): a = i * 1.26; tube([(.05 * math.cos(a), .05 * math.sin(a), -.05), (.17 * math.cos(a), .17 * math.sin(a), .3)], [.05, .012], mat(c, .7, 0), g, False)
    return loin(g)


def buisson(c='#45b63c', c2='#7fdc4c', baies=None):
    g = groupe()
    for x, y, z, r in ((0, 0, .32, .5), (-.42, .05, .22, .36), (.44, 0, .24, .38), (.08, -.25, .2, .36)): boule((x, y, z), r, mat(c, .6, .12, grain2=c2, echelle=1), g, seg=24)
    if baies:
        for i in range(8): a = i * .8; boule((.42 * math.cos(a) * 1.1, -.25 + .28 * math.sin(a) - .1, .52 + .16 * math.sin(i * 2.3)), .065, mat(baies, .2, .8), g, seg=12)
    return loin(g)


def champignon(c='#ff4458', k=1):
    g = groupe(ech=k)
    tour([(0, -.1), (.2, -.1), (.17, .2), (.13, .5), (0, .52)], mat('#fff3dc', .6, .1), parent=g, seg=24)
    tour([(0, .42), (.42, .42), (.5, .48), (.42, .72), (.2, .9), (0, .93)], mat(c, .3, .6), parent=g, seg=32)
    for i in range(7): a = i * .9 + .3; q = .4 if i % 2 else .22; boule((q * math.cos(a), q * math.sin(a), .72 if i % 2 else .89), (.075, .075, .04), '#ffffff', g, (0, q * 1.6, a), 12)
    return loin(g)


def rocher(c='#b9b6cf', c2='#9d99bb', graine=0, neige=None):
    g = groupe()
    def r(k, z, m, bas=0):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
        for w in bm.verts: w.co *= k * (.82 + .3 * noise.noise(w.co * 1.1 + Vector((graine, 0, 0)))); w.co.z = w.co.z * .7 + z
        me = bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o); _ = o.data.materials.append(m); me.shade_smooth(); o.parent = g
    r(.75, .22, mat(c, .7, .1, grain2=c2, echelle=1))
    if neige: r(.62, .46, mat(neige, .6, .1))
    return loin(g)


def mouton():
    g = groupe(); l = mat('#fffdf7', .8, 0); n = mat('#4a3a5e', .5, .2)
    random.seed(2)
    for i in range(26): a, b = random.uniform(0, 6.28), random.uniform(-.5, 1.3); boule((.42 * math.cos(a) * math.cos(b), .3 * math.sin(a) * math.cos(b), .62 + .28 * math.sin(b)), .2, l, g, seg=16)
    boule((0, 0, .6), (.45, .33, .32), l, g)
    for x in (-.24, .24):
        for y in (-.14, .14): tube([(x, y, 0), (x, y, .4)], .07, n, g, False)
    boule((-.55, -.12, .82), (.19, .18, .21), n, g); boule((-.5, -.1, .99), (.18, .17, .12), l, g)
    for s in (-1, 1): boule((-.6, -.26 if s < 0 else .02, .87), (.035, .035, .05), '#ffffff', g, seg=12); boule((-.47, -.12 + s * .2, .85), (.06, .12, .05), n, g, seg=12)
    return loin(g)


def maison(mur='#fff1d8', toit='#ff6f61', neige=None, lueur=0):
    g = groupe()
    boite((0, 0, .6), (1.7, 1.3, 1.4), mat(mur, .6, .15), .08, g)
    f = [(-1.05, 0), (-1.05, 0), (1.05, 0), (1.05, 0), (0, 1.0), (0, 1.0)]
    forme([f], .72, .09, mat(toit, .45, .3), (0, 0, 1.28), parent=g, doux=False)
    if neige: forme([[(-1.0, .14), (1.0, .14), (0, 1.08)]], .7, .13, mat(neige, .6, .1), (0, 0, 1.34), parent=g, doux=False)
    boite((.5, .2, 2.0), (.28, .28, .8), mat('#c9826a', .6, .1), .04, g)
    boule((0, -.64, .3), (.25, .06, .46), mat('#9a5a33', .5, .3), g)
    fen = mat('#ffd34d', .3, .3, lueur=lueur) if lueur else mat('#7fd4ff', .15, .8)
    for x in (-.55, .55): boite((x, -.65, .72), (.36, .06, .38), fen, .03, g); boite((x, -.68, .5), (.46, .12, .07), mat('#ffffff'), .02, g)
    boule((0, -.8, 1.72), .17, fen, g)
    return loin(g)


def moulin():
    g = groupe()
    tour([(.95, 0), (.95, 0), (.75, 1.4), (.6, 2.5), (.6, 2.5)], mat('#fff1d8', .6, .15), parent=g)
    tour([(.82, 2.45), (.82, 2.45), (.6, 2.9), (.05, 3.5), (0, 3.5)], mat('#ff6f61', .4, .4), parent=g)
    boule((0, -.85, .42), (.27, .1, .46), '#9a5a33', g); boule((0, -.7, 1.65), (.18, .08, .24), mat('#7fd4ff', .15, .8), g)
    h = groupe((0, -.85, 2.55), (0, .35, 0), 1, g); boule((0, -.05, 0), .15, OR(), h)
    for i in range(4):
        q = groupe((0, 0, 0), (0, i * math.pi / 2, 0), 1, h); tube([(0, 0, 0), (0, 0, 1.75)], .045, '#9a5a33', q, False); boite((.17, 0, 1.1), (.4, .05, 1.2), mat('#ffffff', .6, .1), .03, q)
    return loin(g)


def nuage(c='#ffffff', c2='#ffffff', k=1, lueur=.06):
    g = groupe(ech=k); m = mat(c, .9, 0, lueur=lueur, grain2=c2, echelle=.5)
    for x, y, z, r in ((0, 0, 0, .8), (-.85, .05, -.15, .58), (.85, 0, -.12, .62), (-.38, .1, .42, .6), (.42, .05, .4, .55), (1.45, 0, -.3, .36), (-1.4, 0, -.3, .36), (0, -.45, -.2, .5)): boule((x, y, z), (r, r * .85, r * .85), m, g, seg=28)
    return loin(g)


def nenuphar(fl=True):
    g = groupe()
    forme([[(.02, 0)] + [(.6 * math.cos(a), .6 * math.sin(a)) for a in [.3 + i * (2 * math.pi - .6) / 20 for i in range(21)]]], .01, .03, mat('#38b765', .4, .4), (0, 0, .05), (0, 0, 0), parent=g, doux=False)
    if fl:
        for j, (n, r, z, t) in enumerate(((7, .2, .16, .5), (5, .1, .24, .9))):
            for i in range(n): a = i * 2 * math.pi / n + j; boule((r * math.cos(a), r * math.sin(a), z), (.16, .075, .045), mat('#ff8fc4' if j == 0 else '#ffd3e8', .4, .3), g, (0, -t, a), 14)
        boule((0, 0, .24), .07, '#ffd34d', g, seg=14)
    return loin(g)


def canard():
    g = groupe(); j = mat('#ffd034', .5, .3)
    boule((0, 0, .2), (.45, .32, .28), j, g); boule((-.32, 0, .58), .23, j, g); boule((-.55, 0, .54), (.13, .1, .05), '#ff8a2b', g); boule((.42, 0, .34), (.15, .1, .1), j, g, (0, .6, 0))
    for s in (-1, 1): boule((.05, s * .28, .26), (.25, .08, .15), mat('#ffbe1f', .5, .3), g); boule((-.44, s * .13, .65), .04, '#2b1840', g, seg=12)
    return loin(g)


def voilier():
    g = groupe()
    tour([(0, 0), (.3, 0), (.52, .2), (.6, .42), (.6, .42), (.5, .42), (0, .36)], mat('#ff5f6d', .35, .5), parent=g).scale = (1.7, .8, 1)
    tube([(0, 0, .3), (0, 0, 2.6)], .05, '#9a5a33', g, False)
    forme([[(.08, .6), (.08, .6), (.6, .56), (1.1, .62), (1.1, .62), (.6, 1.6), (.08, 2.5), (.08, 2.5)]], .01, .03, mat('#ffffff', .7, .1), parent=g); forme([[(-.08, .62), (-.08, .62), (-.75, .64), (-.75, .64), (-.4, 1.3), (-.08, 2.1), (-.08, 2.1)]], .01, .03, mat('#ffd34d', .7, .1), parent=g)
    return loin(g)


def roseaux():
    g = groupe()
    for i in range(7):
        x, y, h = random.uniform(-.4, .4), random.uniform(-.25, .25), random.uniform(.9, 1.5)
        tube([(x, y, -.2), (x * 1.1, y, h * .6), (x * 1.3, y, h)], [.04, .03, .012], '#58b848', g)
        if i % 2: boule((x * 1.3, y, h), (.065, .065, .2), mat('#a3562b', .7, .1), g, seg=12)
    return loin(g)


def bonhomme():
    g = groupe(); b = mat('#ffffff', .6, .1); n = mat('#3a2465')
    boule((0, 0, .5), (.62, .6, .55), b, g); boule((0, 0, 1.25), .45, b, g); boule((0, -.02, 1.82), .34, b, g)
    tube([(0, -.32, 1.82), (0, -.66, 1.78)], [.06, .012], '#ff8a2b', g, False)
    for s in (-1, 1): boule((s * .12, -.31, 1.92), .04, n, g, seg=12); tube([(s * .4, 0, 1.35), (s * .85, -.05, 1.65)], .035, '#8a4a2c', g, False)
    tore((0, 0, 1.55), .3, .09, mat('#ff4458', .7, .1), g); tube([(.2, -.28, 1.5), (.26, -.42, 1.15)], .09, mat('#ff4458', .7, .1), g, False)
    tour([(.34, 0), (.34, 0), (.36, .1), (.28, .32), (.08, .42), (0, .42)], mat('#2fb4f5', .7, .1), (0, 0, 2.0), g); boule((0, 0, 2.46), .11, b, g)
    return loin(g)


def cristal(c='#b06bff'):
    g = groupe()
    for x, y, h, r, a in ((0, 0, 1.4, .26, 0), (-.32, .05, .85, .19, -.32), (.34, 0, .95, .2, .35), (.08, -.28, .6, .15, .12)):
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=r * .82, depth=h); o = bpy.context.object; o.location = (x, y, h / 2 - .1); o.rotation_euler = (0, a, 0)
        _fin(o, mat(c, .12, 1, lueur=.55), False, g); bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r * .82, radius2=.01, depth=r * 1.6); q = bpy.context.object
        q.parent = o; q.location = (0, 0, h / 2 + r * .8); _fin(q, mat(c, .12, 1, lueur=.8), False, o)
    return loin(g)


def lanterne():
    g = groupe(); n = mat('#5b3f9e', .4, .5)
    tube([(0, 0, -.1), (0, 0, 1.4)], .06, n, g, False); boule((0, 0, 1.68), (.24, .24, .28), mat('#ffb52e', .3, .2, lueur=2.5), g); tour([(.32, 0), (.32, 0), (.05, .24), (0, .24)], n, (0, 0, 1.86), g); boule((0, 0, 1.42), (.22, .22, .07), n, g)
    return loin(g)


def montgolfiere(c=('#ff5f6d', '#ffd34d', '#ffffff')):
    g = groupe(); n = 12
    for i in range(n):
        a = 2 * math.pi * i / n
        pr = lisser([(.12, .1), (.55, .7), (1.02, 1.55), (.98, 2.25), (.5, 2.85), (.02, 3.0)], 6); v = []; f = []
        for r, z in pr:
            for k in range(5): b = a + 2 * math.pi / n * k / 4; q = r * (1 + .07 * math.sin(math.pi * k / 4)); v.append((q * math.cos(b), q * math.sin(b), z))
        for j in range(len(pr) - 1):
            for k in range(4): f.append((j * 5 + k, j * 5 + k + 1, j * 5 + k + 6, j * 5 + k + 5))
        objet('toile', v, f, mat(c[i % len(c)], .4, .4), True, g)
    boite((0, 0, -.55), (.5, .5, .4), mat('#b8622e', .7, .1), .08, g)
    for x in (-.2, .2):
        for y in (-.2, .2): tube([(x, y, -.4), (x * .8, y * .8, .25)], .015, '#8a4a2c', g, False)
    return loin(g)


def ile(c='#7ed957'):
    g = groupe()
    tour([(0, -1.6), (.12, -1.5), (.5, -.9), (.95, -.35), (1.25, -.05), (1.2, .0), (0, .02)], mat('#c08a63', .8, 0, grain2='#a06b4b', echelle=1), parent=g)
    boule((0, 0, 0), (1.36, 1.3, .24), mat(c, .7, .05), g)
    return g


def arc(R, u, sc, k=.2, y=16, z=-9):
    for i, c in enumerate(('#ff5f6d', '#ff9f3a', '#ffd83d', '#5fd65a', '#3fb2ff', '#a06bff')):
        r = R - i * k * 1.9; tube([(u + r * math.cos(a), y, z + r * math.sin(a)) for a in [math.pi * j / 40 for j in range(41)]], k, mat(c, .6, .1, lueur=.25), None, False)


def tapis(s, sortes, n, v=(.1, 1.05)):
    """Petites touffes et fleurs partout, assez discrètes pour laisser lire le chemin."""
    for _ in range(n): s.poser(random.choice(sortes), random.uniform(-1.1, 1.1), random.uniform(*v), random.uniform(.6, 1.1), random.uniform(0, 6))


def jour(chaud='#fff1d6', force=3.4, amb=.85, bas='#fff0dd', haut='#bfe2ff'):
    ciel(bas, haut, amb); soleil((48, 0, -38), force, 6, chaud)


# --- Les mondes ---------------------------------------------------------------------------------
def pre(fmt):
    s = Scene(fmt, sol=('#93e052', '#6fd048')); jour(); P = fmt == 'p'
    a, b = arbre(), arbre('#2fb06a', '#6fdc7c'); r = arbre('#ff8fb8', '#ffc0d8')
    s.poser(moulin(), -.55 if P else -.6, .265 if P else .27, 1.3 if P else 1.45, .25); s.poser(maison(), .55 if P else .5, .245 if P else .2, 1.15, -.35); s.poser(maison(toit='#5b9cff'), .16 if P else .3, .222 if P else .165, .9, .2)
    for u, v, k in ((-.86, .4, 1.1), (.88, .36, 1.2), (.8, .3, 1.05)): s.poser([mouton(), mouton(), mouton()][0], u, v, k)
    s.semer([a, a, b, r], 20 if P else 30, .8 if P else .56, (.85, 1.35), (.17, 1.12), 1.2, .16)
    s.semer([buisson(), buisson(baies='#ff4f7d')], 9 if P else 16, .76 if P else .5, (.8, 1.2), (.3, 1.05), 1.1, .12)
    s.semer([rocher()], 6, .7, (.4, .7), (.3, 1), 1)
    tapis(s, [fleur('#ffffff'), fleur('#ff8fc4'), fleur('#ffd83d', '#ff9f3a'), fleur('#b58bff')], 60 if P else 90); tapis(s, [touffe()], 260)
    return ('#5cc6ff', '#d8f5ff'), 5


def foret(fmt):
    s = Scene(fmt, sol=('#4fb85a', '#3aa352')); jour('#ffe9b8', 3.3, .8, '#d8f5c8', '#a8e4d8'); P = fmt == 'p'
    S = [sapin(), sapin('#178a5c', '#2bb374'), sapin('#4bb04a', '#86d455')]
    s.poser(maison('#d99a63', '#8b5cf6', lueur=2), .55, .22 if P else .27, 1.3, -.3)
    s.semer(S, 34, 0, (1.0, 1.5), (.205, .235) if P else (.165, .2), 1.2, .05)
    s.semer(S, 24 if P else 44, .8 if P else .55, (1.0, 1.75), (.2, 1.15), 1.2, .13)
    s.semer([champignon(k=1.5), champignon('#ff8a2b', 1.2), champignon('#b06bff', 1.3)], 12 if P else 20, .72 if P else .46, (.7, 1.4), (.28, 1.02), 1.0, .1)
    s.semer([buisson('#2f9e4c', '#5cc95a', '#ff4458'), rocher('#a9b8c4', '#8496a8')], 10 if P else 18, .72 if P else .5, (.6, 1.1), (.25, 1.05), 1.1, .12)
    tapis(s, [fleur('#d9f7ff'), fleur('#ffe27a', '#ffffff')], 40); tapis(s, [touffe('#2f9e4c'), touffe('#6fce55')], 330)
    return ('#54cdbb', '#e6fbd0'), 4


def lac(fmt):
    P = fmt == 'p'
    def rive(s, x, y):
        k = abs(s.u(x, y)) + .13 * noise.noise((x * .3, y * .3, 9)); a = max(0, min(1, (k - (.76 if P else .58)) / .22)); b = max(0, min(1, (y - 12) / 2.5)); a = max(a, b)
        return -1.0 + 1.35 * a * a * (3 - 2 * a)
    s = Scene(fmt, rive, sol=('#8edc55', '#6acb4c')); jour('#fff3dc', 3.4, .9)
    sable = objet('sable', [(v.co.x, v.co.y, v.co.z + .16 - .55 * max(0, min(1, (v.co.z - s0) * 3 + .4))) for v in s.sol.data.vertices for s0 in [-.021 * max(0, v.co.y - 5) ** 2 - .004 * max(0, abs(v.co.x) - 8) ** 2]], [tuple(p.vertices) for p in s.sol.data.polygons], mat('#ffe3a3', .8, 0))
    v, f, n = [], [], 180
    for j in range(n):
        for i in range(n):
            x, y = (i / (n - 1) * 2 - 1) * 34, -15 + 50 * j / (n - 1)
            v.append((x, y, -.42 - .021 * max(0, y - 5) ** 2 - .004 * max(0, abs(x) - 8) ** 2 + .035 * noise.noise((x * .8, y * 1.6, 0))))
    objet('eau', v, f + [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], mat('#22c3e6', .16, .7, grain2='#4fdcee', echelle=.3))
    def flot(g, u, v, k=1, rz=0):
        p = s.sol_a(u, v)
        if p: copier(g, (p.x, p.y, -.4 - .021 * max(0, p.y - 5) ** 2 - .004 * max(0, abs(p.x) - 8) ** 2), rz, k)
    nf, nn = nenuphar(), nenuphar(False)
    flot(voilier(), -.4 if P else -.36, .27 if P else .3, 1.35, .3); flot(voilier(), .3, .2 if P else .23, .9, -.3)
    for u, v, k in ((-.6, .47, 1.2), (-.5, .53, .8), (.62, .72, 1.1)): flot(canard(), u if P else u * .75, v, k, .3)
    for i in range(26): flot(random.choice([nf, nn]), random.choice([-1, 1]) * random.uniform(.5, .74) * (1 if P else .78), random.uniform(.3, 1), random.uniform(.8, 1.4), random.uniform(0, 6))
    s.poser(maison('#ffffff', '#3aa8ff'), .8 if P else .74, .33 if P else .4, 1.15, -.5)
    s.semer([arbre(), arbre('#2fb06a', '#6fdc7c'), sapin()], 18 if P else 34, .97 if P else .8, (.8, 1.3), (.16, 1.12), 1.25, .13); s.semer([arbre(), sapin()], 18, 0, (.7, 1), (.2, .215) if P else (.16, .175), 1.2, .07)
    s.semer([rocher(), roseaux()], 14 if P else 22, .84 if P else .7, (.6, 1), (.25, 1.05), 1.0, .1); tapis(s, [touffe()], 10)
    return ('#4fc0ff', '#e2f8ff'), 5


def montagne(fmt):
    P = fmt == 'p'
    s = Scene(fmt, sol=('#f4faff', '#dcecff'), bosses=.6); jour('#ffe6cc', 3.0, .8, '#ffe4ef', '#a9cdff')
    neige = '#ffffff'
    for u, y, k, h in ((-9, 19, 6, 8.5), (0, 23, 7, 11.5), (9.5, 19, 6.4, 9), (-17, 21, 7, 8), (18, 21, 7, 8.6)):
        if P: u *= .62; k *= .8
        for (a, b, m) in ((0, 1, mat('#8f9be0', .8, 0, grain2='#7583cf', echelle=.4)), (.5, 1.035, mat(neige, .7, .05))):
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=72, radius1=k * (1 - a) * b, radius2=.02, depth=h * (1 - a)); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True)
            for w in bm.verts:
                q = noise.noise(Vector((w.co.x * .5 + u, w.co.y * .5, w.co.z * .2))) * .9
                w.co.x *= 1 + q * .22; w.co.y *= 1 + q * .22
                if a and w.co.z < -h * (1 - a) / 2 + .1: w.co.z += .9 * math.sin(math.atan2(w.co.y, w.co.x) * 7)
            me = bpy.data.meshes.new('mont'); bm.to_mesh(me); bm.free(); me.materials.append(m); me.shade_smooth()
            o = bpy.data.objects.new('mont', me); bpy.context.collection.objects.link(o); o.location = (u, y, s.z(0, y) - 1.5 + h * a + h * (1 - a) / 2 + (.12 if a else 0))
    S = [sapin('#2a9d86', '#3bb79a', neige), sapin('#23897c', '#35a893', neige)]
    s.poser(maison('#d08a55', '#a3562b', neige, 3), -.62 if P else -.52, .3 if P else .33, 1.45, .35); s.poser(maison('#e2a06a', '#a3562b', neige, 3), .7 if P else .6, .27, 1.1, -.4)
    s.poser(bonhomme(), .84 if P else .62, .56 if P else .6, 1.35, -.3); s.poser(bonhomme(), -.84 if P else -.64, .84, 1.1, .3)
    s.semer(S, 22 if P else 42, .8 if P else .55, (.9, 1.6), (.2, 1.14), 1.2, .14)
    s.semer([rocher('#a9b2e0', '#8c97d0', 1, neige)], 9 if P else 16, .72 if P else .5, (.6, 1.3), (.26, 1.05), 1.05, .12)
    s.semer([cristal('#6fd8ff')], 5, .8 if P else .6, (.5, .8), (.35, 1), 1, .2)
    return ('#6f9dff', '#ffe1ec'), 4


def nuages(fmt):
    P = fmt == 'p'
    s = Scene(fmt, sol=('#ffe9f4', '#ffd6ea'), bosses=.9, rugueux=.95); jour('#ffe2c4', 2.7, .95, '#ffd9ec', '#cfc4ff')
    N = [nuage('#ffffff', '#ffeaf5'), nuage('#ffd9ec', '#fff0f7'), nuage('#e6dcff', '#f7f0ff')]
    s.semer(N, 40 if P else 70, .8 if P else .56, (.9, 1.9), (.15, 1.12), 1.25, .1)
    s.semer(N, 30, 0, (1.1, 1.8), (.2, .225) if P else (.16, .185), 1.3, .05)
    for _ in range(70): s.poser(random.choice(N), random.uniform(-1, 1), random.uniform(.24, 1.05), random.uniform(.5, .95), bas=random.uniform(.18, .4))
    arc(9 if P else 13, -1 if P else -9, 1, .3 if P else .42, 17, -8)
    a = arbre('#ff8fc4', '#ffc4e0'); b = arbre('#8f7bff', '#c0b0ff')
    for u, v, k, up in ((-.7, .4, 1.15, 1.4), (.78, .56, 1.0, 1.5), (-.84, .78, .9, 1.2)) if P else ((-.66, .5, 1.35, 1.5), (.68, .62, 1.3, 1.5), (.52, .3, 1.0, 1.5)):
        p = s.sol_a(u, v)
        if p:
            i = ile(random.choice(['#7ed957', '#8fe0c0'])); i.location = p + Vector((0, 0, up)); i.scale = (k,) * 3
            copier(a, p + Vector((-.3 * k, 0, up)), 0, .62 * k); copier(b, p + Vector((.55 * k, -.2, up)), 1, .42 * k)
    for u, v, k, c in ((.45, .24, .95, ('#ff5f6d', '#ffd34d', '#ffffff')), (-.42, .23, .7, ('#3aa8ff', '#ffffff', '#b06bff'))) if P else ((.62, .24, 1.1, ('#ff5f6d', '#ffd34d', '#ffffff')), (-.86, .28, .9, ('#3aa8ff', '#ffffff', '#b06bff'))):
        p = s.sol_a(u, v + .06); copier(montgolfiere(c), p + Vector((0, 0, 1.6)), .3, k)
    for u, v in ((-.6, .6), (.86, .4), (-.9, .55), (.6, .85), (-.5, .33)):
        p = s.sol_a(u, v)
        if p: e = forme([etoile_pts(.42, .25)], .05, .09, mat('#ffd34d', .25, .8, lueur=.5), p + Vector((0, 0, 1.0)), (1.1, random.uniform(-.3, .3), 0))
    return ('#8f8bff', '#ffd9e6'), 6


def chateau(fmt):
    P = fmt == 'p'
    s = Scene(fmt, sol=('#7d8cf0', '#6673dc')); ciel('#8a6fe0', '#4a5fd8', .75); soleil((42, 0, -40), 2.4, 5, '#b9ccff')
    k = 1.65 if P else 1.2; p = s.sol_a(0, .24 if P else .275); c = chateau_obj(k, p - Vector((0, 0, .1)), True)
    for x in (-3, 0, 3): lampe((p.x + x, p.y - 5, p.z + 2.5), (p.x + x * .5, p.y, p.z + 3), 120, 2, '#ffc890')
    S = [sapin('#3a55c0', '#4f74dc'), sapin('#5a48c4', '#7a63e0'), arbre('#8a5be0', '#b98aff', '#5a3a8a'), arbre('#4a7be0', '#7fb0ff', '#5a3a8a')]
    s.semer(S, 20 if P else 40, .82 if P else .55, (.85, 1.45), (.2, 1.14), 1.2, .15)
    L = lanterne()
    for u, v in ((-.66, .4), (.66, .4), (-.76, .62), (.76, .62), (-.86, .88), (.86, .88)):
        u = u if P else u * .74; q = s.poser(L, u, v, 1.25, 0)
        pt = bpy.data.lights.new('pt', 'POINT'); pt.energy = 90; pt.color = rgb('#ffb85c')[:3]; pt.shadow_soft_size = .4; o = bpy.data.objects.new('pt', pt); bpy.context.collection.objects.link(o); o.location = q.location + Vector((0, -.5, 2.2))
    s.semer([cristal('#c77dff'), cristal('#4fd8ff'), cristal('#ff7fd0')], 10 if P else 18, .74 if P else .5, (.6, 1.25), (.3, 1.04), 1.05, .13)
    s.semer([buisson('#4a58c8', '#6f86ec', '#ffd34d'), rocher('#7f86cc', '#666db8')], 10 if P else 18, .74 if P else .5, (.6, 1.1), (.28, 1.05), 1.1, .1)
    tapis(s, [fleur('#ffb3f0'), fleur('#9fe4ff'), fleur('#ffffff')], 60); tapis(s, [touffe('#4c62cc'), touffe('#6a7fe6')], 260)
    return ('#2a1c78', '#c66fd0'), 0


def accueil(fmt):
    P = fmt == 'p'
    s = Scene(fmt, sol=('#93e052', '#6fd048'), plongee=33 if not P else 36); jour('#fff0d0', 3.5, .9)
    p = s.sol_a(0, .335 if P else .42); chateau_obj(1.85 if P else 2.1, p - Vector((0, 0, .1)))
    arc(10 if P else 15, 0, 1, .32 if P else .45, 19, -8)
    S = [arbre(), arbre('#2fb06a', '#6fdc7c'), arbre('#ff8fb8', '#ffc0d8'), sapin()]
    s.semer(S, 34 if P else 60, .5 if P else .42, (.85, 1.4), (.24 if P else .3, 1.12), 1.25, .12)
    s.semer([buisson(), buisson(baies='#ff4f7d'), rocher()], 20, .4, (.7, 1.1), (.35, 1.05), 1.1, .12)
    s.semer([mouton()], 5, .4, (.9, 1.1), (.42, 1), .95, .3)
    tapis(s, [fleur('#ffffff'), fleur('#ff8fc4'), fleur('#ffd83d', '#ff9f3a'), fleur('#b58bff')], 110, (.36, 1.05)); tapis(s, [touffe()], 300, (.36, 1.05))
    return ('#3fb4ff', '#d5f3ff'), 7


MONDES = {'accueil': accueil, 'monde-1': pre, 'monde-2': foret, 'monde-3': lac, 'monde-4': montagne, 'monde-5': nuages, 'monde-6': chateau}


def fond_de_ciel(nom, l, h, couleurs, nb):
    """Le ciel est peint en 2D derrière le rendu : dégradé, nuages doux ou étoiles."""
    from PIL import Image, ImageDraw, ImageFilter
    haut, bas = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in couleurs]
    im = Image.new('RGB', (1, 100)); lim = 34
    for y in range(100): t = min(1, y / lim); im.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(haut, bas)))
    im = im.resize((l, h), Image.BICUBIC).convert('RGBA'); random.seed(nom)
    if nb:
        c = Image.new('RGBA', (l, h), (255, 255, 255, 0)); d = ImageDraw.Draw(c); k = max(l, h) / 1600
        for i in range(nb):
            x, y, r = (i + random.random()) * l / nb, random.uniform(.03, .15) * h, random.uniform(24, 42) * k
            for j in range(7): a = (j - 3) * r * .75; q = r * (1.25 - abs(j - 3) * .24); d.ellipse((x + a - q, y - q * .9, x + a + q, y + q * .75), fill=(255, 255, 255, 235))
        im.alpha_composite(c.filter(ImageFilter.GaussianBlur(2.2 * k)))
    else:
        c = Image.new('RGBA', (l, h), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
        for _ in range(130): x, y, r = random.random() * l, random.random() ** 1.3 * h * .3, random.uniform(.8, 2.6); d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 246, 214, random.randint(120, 255)))
        x, y, r = l * .8, h * .1, min(l, h) * .055; halo = Image.new('RGBA', (l, h), (0, 0, 0, 0)); ImageDraw.Draw(halo).ellipse((x - 2.4 * r, y - 2.4 * r, x + 2.4 * r, y + 2.4 * r), fill=(255, 236, 190, 70))
        im.alpha_composite(halo.resize((l // 4, h // 4)).filter(ImageFilter.GaussianBlur(r / 5)).resize((l, h))); d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 243, 208, 255)); im.alpha_composite(c)
    return im


def flous():
    """Versions adoucies et éclaircies, derrière les parties : petites, donc légères à afficher."""
    from PIL import Image, ImageFilter
    for m in MONDES:
        im = Image.open(os.path.join(SORTIE, 'decors', m + '-l.webp')).convert('RGB').resize((640, 364), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
        Image.blend(im, Image.new('RGB', im.size, '#ffffff'), .1).save(os.path.join(SORTIE, 'decors', m + '-flou.webp'), quality=78, method=6)


if __name__ == '__main__':
    from PIL import Image
    if sys.argv[1:] == ['flous']: sys.exit(flous())
    for nom in sys.argv[1:] or [f'{m}-{f}' for m in MONDES for f in 'lp']:
        m, f = nom.rsplit('-', 1); random.seed(m); neuf()
        couleurs, nb = MONDES[m](f)
        l, h, _ = FORMATS[f]
        rendre('decors/' + nom, l, h, 40, True)
        chemin = os.path.join(SORTIE, 'decors', nom + '.webp')
        rendu = Image.open(os.path.join(tempfile.gettempdir(), 'decors_' + nom + '.png')).convert('RGBA')
        im = fond_de_ciel(nom, *rendu.size, couleurs, nb); im.alpha_composite(rendu)
        im.convert('RGB').save(chemin, quality=80, method=6)
    if not sys.argv[1:]: flous()
