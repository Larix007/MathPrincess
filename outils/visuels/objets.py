"""Icônes des jeux, récompenses et boutons du chemin. Usage : python objets.py [nom ...]"""
import sys
from atelier import *
from personnages import couronne, visage, PEAU
import personnages

BLANC = '#fffaf2'


def bloc(t, p, rz, c1, c2, k=1):
    g = groupe(p, (0, 0, rz), k)
    boite((0, 0, .5), (1, 1, 1), mat(c1, .3, .6), .16, g)
    for r in (0, math.pi / 2):
        q = groupe((0, 0, .5), (0, 0, r), 1, g)
        boite((0, -.49, 0), (.76, .06, .76), mat(BLANC, .4, .3), .09, q)
        lettre(t, .82, .03, .02, mat(c2, .3, .6), (0, -.54, 0), parent=q)


def mots_croises():
    bloc('A', (-.56, 0, 0), .22, '#ff5f6d', '#ff4458'); bloc('B', (.6, -.1, 0), -.25, '#2fb4f5', '#168fe0'); bloc('C', (.02, .05, 1.0), .1, '#ffc21f', '#f59a00')


def mots_anglais():
    b = lisser([(-1.05, .1), (-.95, -.62), (-.45, -.78), (-.62, -1.25), (0, -.82), (.85, -.72), (1.1, .1), (.85, .82), (0, .95), (-.85, .8), (-1.05, .1)], 6)[:-1]
    g = groupe((0, 0, 1.1), (0, 0, .28))
    forme([[(x * 1.06, y * 1.06) for x, y in b]], .1, .16, mat('#8b5cf6', .28, .7), (0, .06, 0), doux=False, parent=g)
    for t, x in (('H', -.42), ('i', .16), ('!', .5)): lettre(t, 1.45, .06, .03, mat('#ffffff', .3, .5), (x, -.3, .03), parent=g)


def maths():
    lettre('1', 1.5, .14, .07, mat('#ff5f6d', .25, .7), (-.86, .1, .72), (math.pi / 2, 0, .2))
    lettre('2', 1.5, .14, .07, mat('#ffbe1f', .25, .7), (-.02, -.18, .72), (math.pi / 2, 0, .02))
    lettre('3', 1.5, .14, .07, mat('#22c38e', .25, .7), (.88, .1, .72), (math.pi / 2, 0, -.2))
    for x, a, c in ((-.42, .15, '#3aa8ff'), (.5, .78, '#b06bff')):
        for k in (0, 1): e = groupe((x, .3, 1.78), (0, a + k * math.pi / 2, 0)); tube([(-.24, 0, 0), (.24, 0, 0)], .1, mat(c, .25, .7), e, False)


def science():
    v = mat('#e4f6ff', .05, .3, alpha=.24)
    tour([(0, .06), (.75, .06), (.95, .2), (.86, .42), (.3, 1.2), (.24, 1.35), (.24, 1.75), (.24, 1.75)], v)
    tour([(0, .12), (.7, .12), (.87, .22), (.79, .42), (.52, .8), (.52, .8), (0, .8)], mat('#3ddc6a', .2, .8, lueur=.25))
    tore((0, 0, 1.78), .26, .075, mat('#3aa8ff', .3, .6))
    for x, y, z, r in ((-.3, -.55, .4, .12), (.25, -.6, .3, .09), (.1, -.5, .58, .07), (-.05, -.1, 2.05, .13), (.2, -.1, 2.35, .09), (-.16, 0, 2.48, .065)): boule((x, y, z), r, mat('#b9ffc9', .1, 1, lueur=.3))
    tube([(-.62, -.42, .34), (-.4, -.42, .72), (-.2, -.27, 1.12)], .035, mat('#ffffff', .2, .5, lueur=.6))
    for x, z, k, c in ((.98, 1.75, .2, '#ffc21f'), (-.92, 1.5, .15, '#ff7fb2')): forme([etoile_pts(k * 1.3, k * .7)], .03, .035, mat(c, .3, .6, lueur=.15), (x, -.1, z), (math.pi / 2, .2, 0))


def univers_social():
    g = groupe((0, 0, 1.28), (0, math.radians(20), 0))
    boule((0, 0, 0), .84, mat('#29a9f2', .25, .7), g, seg=64)
    # continents : une sphère bosselée qui dépasse par endroits
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1)
    for w in bm.verts:
        q = noise.noise(w.co * 1.5 + Vector((3.1, 7.7, 1.2))) + .35 * noise.noise(w.co * 3.6)
        w.co *= .8 + .09 * max(0, min(1, (q - .02) * 7))
    me = bpy.data.meshes.new('terres'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('terres', me); bpy.context.collection.objects.link(o); _fin_(o, '#4fcf5c', g)
    a = [(1.02 * math.sin(t), 0, 1.02 * math.cos(t)) for t in [math.radians(x) for x in range(-5, 190, 15)]]
    tube(a, .055, OR(), g); boule((0, 0, 1.0), .1, OR(), g); boule((0, 0, -1.0), .1, OR(), g)
    tour([(.62, 0), (.62, 0), (.64, .08), (.5, .16), (.14, .2), (.1, .34)], mat('#a3562b', .35, .6))
    e = groupe((-.34, -.72, 1.5), (.25, 0, -.42)); boule((0, 0, .46), .2, mat('#ff4458', .2, .8), e); tube([(0, 0, .38), (0, 0, .02)], [.15, .015], mat('#ff4458', .2, .8), e, False); boule((0, -.15, .48), .085, '#ffffff', e)


def _fin_(o, c, g):
    o.data.materials.append(mat(c, .5, .25)); o.data.shade_smooth(); o.parent = g


def culture():
    for x, peau, chev, hab, rz in ((-.62, '#8a5232', '#22150f', '#2fb4f5', .16), (.62, '#f7c6a0', '#d9822b', '#ff6f61', -.16)):
        g = groupe((x, 0, 0), (0, 0, rz), .92)
        tour([(0, 0), (.5, 0), (.52, .1), (.4, .55), (.2, .72)], mat(hab, .5, .25), parent=g)
        c, r = (0, 0, 1.15), (.6, .56, .55)
        boule(c, r, mat(peau, .5, .1, chair=.15), g, seg=48); boule((0, .13, 1.25), (.66, .58, .59), mat(chev, .45, .3), g)
        for s in (-1, 1):
            boule((s * .59, .02, 1.1), (.08, .07, .1), mat(peau, .5, .1), g)
            if x < 0: boule((s * .55, .12, 1.68), .27, mat(chev, .6, .2), g)
        boule((.1, -.3, 1.6), (.34, .24, .16), mat(chev, .45, .3), g, (.3, .25, 0))
        personnages.yeux(g, c, r, 23, -4, .125, 'ouverts')
        tube([personnages.sur(c, r, a, z)[0] for a, z in ((-14, -24), (0, -31), (14, -24))], .024, '#8e1f3a', g)
        for s in (-1, 1): p, ro = personnages.sur(c, r, s * 42, -20, .965); boule(p, (.09, .04, .065), mat('#ff7f8a', .6, 0), g, ro)
    forme([coeur_pts(.27)], .05, .08, mat('#ff3d71', .2, .8), (0, -.3, 2.03), doux=False)


def arts():
    p = [(-1.1, .1), (-.95, .7), (-.3, 1.02), (.55, .95), (1.1, .45), (1.08, -.05), (.62, -.2), (.42, -.42), (.5, -.8), (.1, -1.0), (-.6, -.8), (-1.0, -.4)]
    t = [(.02 + .16 * math.cos(a), -.55 + .13 * math.sin(a)) for a in [2 * math.pi * k / 12 for k in range(12)]]
    g = groupe((0, 0, 1.05), (.32, 0, .1)); forme([p, t], .05, .08, mat('#e8a25c', .35, .6), parent=g)
    for x, y, c in ((-.68, .02, '#ff4458'), (-.45, .56, '#ffc21f'), (.12, .7, '#3ddc6a'), (.64, .42, '#2f9bff'), (-.52, -.46, '#b06bff')): boule((x, -.14, y), (.21, .1, .19), mat(c, .15, 1), g)
    b = groupe((.72, -.45, 1.0), (.1, .55, 0)); tube([(0, 0, -1.0), (0, 0, .35)], [.045, .075], mat('#ff7fb2', .25, .8), b, False); tube([(0, 0, .33), (0, 0, .58)], .09, OR(), b, False); tube([(0, 0, .58), (0, 0, .78), (.03, 0, 1.05)], [.09, .13, .015], mat('#2f9bff', .4, .5), b)


def sante():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    bmesh.ops.bevel(bm, geom=bm.verts[:], offset=0.3505, segments=1, affect='VERTICES', offset_type='OFFSET')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002)
    noirs = [f for f in bm.faces if len(f.verts) == 5]
    ns = {f.index for f in noirs}
    bm.faces.index_update(); ns = {f.index for f in bm.faces if len(f.verts) == 5}
    cent = [(f.calc_center_median().copy(), [w.co.copy() for w in f.verts], f.index in ns) for f in bm.faces]
    bm.free(); g = groupe((-.12, .1, .86), (.35, .25, .2), .84)
    boule((0, 0, 0), .975, mat('#c9ccd8', .5, .2), g, seg=64)
    for c, vs, noir in cent:  # chaque panneau est un petit coussin
        v = []; f = []; n = len(vs); N = 6
        for i in range(N + 1):
            for k in range(n):
                for j in range(4):
                    q = vs[k].lerp(vs[(k + 1) % n], j / 4); q = c.lerp(q, i / N * .955).normalized(); v.append(q * (1.03 - .045 * (i / N) ** 6))
        K = n * 4
        for i in range(N):
            for k in range(K): f.append((i * K + k, i * K + (k + 1) % K, (i + 1) * K + (k + 1) % K, (i + 1) * K + k))
        objet('panneau', v, f, mat('#35295e' if noir else '#ffffff', .3, .5), True, g)
    forme([coeur_pts(.38)], .07, .1, mat('#ff3d71', .2, .8), (.72, -.62, 1.62), (math.pi / 2, .18, -.1), doux=False)


def etoile(c='#ffc81a', metal=.25):
    forme([etoile_pts(1, .6)], .1, .19, mat(c, .2, .8, metal), (0, 0, 0), (math.pi / 2, 0, 0))
    if metal: forme([etoile_pts(.62, .37)], .06, .1, mat('#ffeb8f', .25, .8, .1), (0, -.2, -.01))


def etoile_vide(): etoile('#a99bc9', 0)


def cadenas():
    tube([(-.42, 0, .1), (-.42, 0, .55), (-.25, 0, .88), (.25, 0, .88), (.42, 0, .55), (.42, 0, .1)], .13, mat('#ffffff', .2, .7, .2))
    boite((0, 0, -.4), (1.35, .6, 1.1), mat('#ffc62b', .25, .7, .2), .2)
    boule((0, -.3, -.3), (.17, .06, .17), '#3a2465'); tube([(0, -.31, -.34), (0, -.31, -.62)], [.06, .09], '#3a2465', None, False)


def chrono(c, c2):
    m = mat(c, .2, .7, .5)
    boule((0, .05, 0), (1, .42, 1), m, seg=64); tore((0, -.22, 0), .82, .13, m, rot=(math.pi / 2, 0, 0))
    boule((0, -.22, 0), (.76, .22, .76), mat(BLANC, .35, .6), seg=48)
    tube([(0, 0, .95), (0, 0, 1.22)], .15, m, None, False); boite((0, 0, 1.3), (.5, .34, .2), mat(c2, .25, .7, .4), .08)
    tube([(.72, 0, .74), (.88, 0, .9)], .11, m, None, False)
    tube([(0, -.46, 0), (0, -.46, .46)], .07, '#ff4458', None, False); tube([(0, -.46, 0), (.32, -.44, -.16)], .07, '#3a2465', None, False); boule((0, -.47, 0), .1, '#3a2465')


def coupe():
    tour([(0, .85), (.2, .87), (.66, 1.1), (.8, 1.6), (.84, 2.05), (.9, 2.1), (.84, 2.15), (.74, 2.08), (.7, 1.9), (0, 1.85)], OR())
    tour([(0, .3), (.42, .3), (.4, .4), (.13, .5), (.12, .75), (.24, .9), (0, .95)], OR())
    for s in (-1, 1): tube([(s * .76, 0, 1.9), (s * 1.2, 0, 1.9), (s * 1.16, 0, 1.4), (s * .62, 0, 1.15)], .1, OR())
    boite((0, 0, .16), (1.15, 1.0, .32), mat('#7b4bd6', .3, .6), .09)
    forme([etoile_pts(.36, .21)], .04, .06, mat('#ffffff', .25, .6), (0, -.8, 1.62), (math.pi / 2 - .1, 0, 0))


def chateau_obj(k=1, p=(0, 0, 0), nuit=False, detail=True):
    """Le château. Sert à l'icône, au décor de l'accueil et au dernier monde."""
    g = groupe(p, (0, 0, 0), k)
    mur, mur2 = mat('#ffeccf' if not nuit else '#e6d3f2', .6, .15), mat('#ffd9a8' if not nuit else '#c9b1ea', .6, .15)
    toit, toit2 = mat('#ff5f7e' if not nuit else '#7c4dff', .3, .5), mat('#7b5cf0' if not nuit else '#ff5fa2', .3, .5)
    fen = mat('#5a3fa8', .2, .8) if not nuit else mat('#ffd34d', .3, .2, lueur=5)
    def donjon(x, y, r, h, t, m):
        tour([(r * 1.12, 0), (r * 1.12, 0), (r, .18), (r, h), (r, h)], mur, (x, y, 0), g)
        tour([(r * 1.0, h - .12), (r * 1.2, h), (r * 1.22, h + .1), (r * 1.22, h + .1), (0, h + .1)], mur2, (x, y, 0), g)
        tour([(r * 1.42, h + .08), (r * 1.42, h + .08), (r * 1.3, h + .16), (r * .62, h + t * .55), (.05, h + t), (.0, h + t)], m, (x, y, 0), g)
        boule((x, y, h + t), .07, OR(), g)
        tube([(x, y, h + t), (x, y, h + t + .42)], .022, OR(), g, False)
        forme([[(0, 0), (.2, .05), (.38, -.02), (.36, .16), (.2, .25), (0, .22)]], .005, .015, m, (x + .02, y, h + t + .16), parent=g)
        for z in ([h * .72, h * .4] if h > 1.7 else [h * .66]):
            boule((x, y - r * .93, z), (r * .24, .09, r * .36), fen, g); tore((x, y - r * .97, z), r * .27, .025, mur2, g, (math.pi / 2, 0, 0), (1, 1.45, 1))
    donjon(0, .55, .55, 2.75, 1.5, toit); donjon(-.95, .35, .42, 1.95, 1.15, toit2); donjon(.95, .35, .42, 2.15, 1.2, toit2)
    donjon(-1.55, -.35, .36, 1.2, .95, toit); donjon(1.55, -.35, .36, 1.2, .95, toit)
    boite((0, 0, .55), (2.9, .75, 1.1), mur, .06, g)
    for i in range(7): boite((-1.2 + i * .4, -.3, 1.16), (.22, .2, .24), mur2, .04, g)
    boule((0, -.38, .42), (.38, .08, .5), mat('#8a4a26', .5, .3), g); tore((0, -.4, .42), .4, .06, mur2, g, (math.pi / 2, 0, 0), (1, 1.27, 1)); boite((0, -.4, -.12), (1.1, .5, .24), mur2, .04, g)
    for x in (-.85, .85): boule((x, -.38, .62), (.12, .05, .18), fen, g)
    return g


def medaille(icone):
    c = {'drapeau': '#ff5f6d', 'etoile': '#ff9f1c', 'chateau': '#ff6fae', 'chrono': '#2fb4f5', 'ampoule': '#35c26b', 'livre': '#8b5cf6'}[icone]
    boule((0, .1, 0), (1, .16, 1), OR(), seg=64); tore((0, 0, 0), .9, .13, OR(), rot=(math.pi / 2, 0, 0)); boule((0, -.02, 0), (.83, .1, .83), mat(c, .3, .7), seg=64)
    b, y = mat(BLANC, .3, .5), -.16; j = mat('#ffd34d', .25, .7, .2)
    if icone == 'drapeau': tube([(-.3, y, -.5), (-.3, y, .5)], .05, b, None, False); forme([[(0, 0), (.35, .06), (.7, -.02), (.6, .22), (.72, .46), (.35, .52), (0, .46)]], .02, .05, j, (-.26, y, .02))
    elif icone == 'etoile': forme([etoile_pts(.56, .34)], .04, .09, b, (0, y, -.02))
    elif icone == 'chateau':
        boite((0, y, -.2), (.95, .18, .5), b, .04)
        for x, h in ((-.42, .5), (0, .72), (.42, .5)): boite((x, y - .03, -.45 + h / 2), (.28, .22, h), b, .04); tour([(.2, 0), (.2, 0), (.0, .34)], j, (x, y - .03, -.45 + h))
        boule((0, y - .16, -.32), (.1, .03, .14), mat('#7b4bd6'))
    elif icone == 'chrono': boule((0, y, -.05), (.48, .12, .48), b); tore((0, y - .05, -.05), .46, .06, j, rot=(math.pi / 2, 0, 0)); tube([(0, y, .42), (0, y, .56)], .08, j, None, False); tube([(0, y - .14, -.05), (0, y - .14, .22)], .04, '#ff4458', None, False); tube([(0, y - .14, -.05), (.18, y - .14, -.12)], .04, '#3a2465', None, False)
    elif icone == 'ampoule': boule((0, y, .13), (.4, .16, .42), mat('#ffe45c', .2, .8, lueur=.3)); boite((0, y, -.34), (.3, .2, .16), b, .05); boite((0, y, -.5), (.22, .16, .12), b, .04)
    else:
        for s in (-1, 1): forme([[(0, -.4), (0, -.4), (s * .3, -.3), (s * .62, -.36), (s * .62, -.36), (s * .62, .34), (s * .62, .34), (s * .3, .42), (0, .3), (0, .3)]], .02, .04, b, (0, y, 0))
        tube([(0, y - .07, -.4), (0, y - .07, .3)], .035, j, None, False)
        for s in (-1, 1):
            for z in (.16, -.02, -.2): tube([(s * .16, y - .07, z), (s * .5, y - .07, z + .02)], .022, mat('#b7a4ea'), None, False)


# nom : (fabrique, centre z, hauteur vue, largeur px, hauteur px, plongée)
O = {
    'jeux/mots-croises': (mots_croises, .98, 2.5, 320, 320, .32), 'jeux/mots-anglais': (mots_anglais, 1.0, 2.75, 320, 320, .05), 'jeux/maths': (maths, 1.02, 2.65, 320, 320, .12),
    'jeux/science': (science, 1.28, 2.75, 320, 320, .1), 'jeux/univers-social': (univers_social, 1.18, 2.6, 320, 320, .1), 'jeux/culture-citoyennete': (culture, 1.14, 2.86, 320, 320, .06),
    'jeux/arts': (arts, 1.05, 2.65, 320, 320, .05), 'jeux/sante': (sante, 1.05, 2.45, 320, 320, .1),
    'objets/etoile': (etoile, 0, 2.45, 192, 192, .06), 'objets/etoile-vide': (etoile_vide, 0, 2.45, 192, 192, .06), 'objets/cadenas': (cadenas, -.02, 2.45, 128, 128, .06),
    'objets/chrono-or': (lambda: chrono('#ffbe2e', '#ff8f1f'), .15, 2.65, 160, 160, .05), 'objets/chrono-argent': (lambda: chrono('#cfd8ea', '#8fa3c4'), .15, 2.65, 160, 160, .05), 'objets/chrono-bronze': (lambda: chrono('#e2915a', '#a8562a'), .15, 2.65, 160, 160, .05),
    'objets/coupe': (coupe, 1.08, 2.85, 256, 256, .08), 'objets/chateau': (chateau_obj, 2.15, 5.3, 320, 320, .08),
    'objets/couronne': (lambda: couronne(None, (0, 0, 0), 1), .22, 1.12, 256, 192, .12),
    **{f'objets/medaille-{i}': (lambda i=i: medaille(i), 0, 2.25, 224, 224, .03) for i in ('drapeau', 'etoile', 'chateau', 'chrono', 'ampoule', 'livre')},
}

if __name__ == '__main__':
    for nom in sys.argv[1:] or O:
        f, z, vue, l, h, plongee = O[nom]
        neuf(); studio()
        if nom.startswith('objets/') and nom != 'objets/chateau': lampe((0, -6, 1), (0, 0, z), 150, 3)
        f()
        camera((0, -14 * math.cos(plongee), z + 14 * math.sin(plongee)), (0, 0, z), 50, vue * max(1, l / h))
        rendre(nom, l, h, 64)
