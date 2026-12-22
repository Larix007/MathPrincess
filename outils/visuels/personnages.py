"""La princesse et son dragon. Usage : python personnages.py [nom ...]"""
import sys
from atelier import *

PEAU, CHEVEUX, ROBE, ROBE2 = '#f2b48c', '#6b3420', '#ff5f7e', '#ff9db0'


def sur(c, r, az, el, d=1.0):
    """Point sur une tête (ellipsoïde), avec la rotation qui le fait regarder dehors."""
    a, e = math.radians(az), math.radians(el)
    n = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    return Vector(c) + Vector((n.x * r[0], n.y * r[1], n.z * r[2])) * d, (e, 0, a)


def yeux(g, c, r, az=23, el=-6, t=.17, humeur='ouverts', couleur='#2b1840'):
    for s in (-1, 1):
        if humeur == 'joie':
            pts = [sur(c, r, s * az + dx, el + dz, 1.0)[0] for dx, dz in ((-9, -4), (-5, 4), (0, 7), (5, 4), (9, -4))]
            tube(pts, .035 * t / .17, couleur, g)
            continue
        p, ro = sur(c, r, s * az, el, .985)
        boule(p, (t * .85, t * .3, t * 1.15), mat(couleur, .12, 1), g, ro)
        # iris et reflets, posés sur l'œil dans son propre repère
        o = groupe(p, ro, t, g)
        boule((0, -.17, -.42), (.6, .2, .55), mat('#8a4fd0', .2, 1), o)
        boule((-.24, -.27, .42), (.34, .12, .36), mat('#ffffff', .2, 1, lueur=.7), o)
        boule((.3, -.29, -.38), (.17, .1, .17), mat('#ffffff', .2, 1, lueur=.7), o)


def visage(g, c, r, humeur, joues='#ff7f8a'):
    yeux(g, c, r, t=.185, humeur='joie' if humeur == 'joie' else 'ouverts')
    for s in (-1, 1):
        p, ro = sur(c, r, s * 41, -21, .965)
        boule(p, (.12, .05, .085), mat(joues, .6, 0), g, ro)
        haut = 15 if humeur != 'oups' else 17
        pts = [sur(c, r, s * a, haut + z, 1.0)[0] for a, z in ((15, 0), (22, 3 if humeur != 'oups' else 2), (30, 0 if humeur != 'oups' else -4))]
        tube(pts, .021, '#54281a', g)
    p, ro = sur(c, r, 0, -15, 1.0); boule(p, (.045, .035, .035), mat('#eb9c78', .5, .2), g, ro)
    if humeur == 'joie':
        p, ro = sur(c, r, 0, -29, .97)
        boule(p, (.17, .05, .125), mat('#8e1f3a', .5, .2), g, ro)
        p, ro = sur(c, r, 0, -34, .985); boule(p, (.1, .045, .05), mat('#ff7f8a', .5, .3), g, ro)
    elif humeur == 'oups':
        p, ro = sur(c, r, 0, -29, .985); boule(p, (.05, .03, .055), mat('#8e1f3a', .5, .2), g, ro)
    else:
        tube([sur(c, r, a, z, 1.0)[0] for a, z in ((-11, -25), (-5, -29), (0, -30), (5, -29), (11, -25))], .024, '#a2324a', g)


def couronne(g, p, k=1, rot=(0, 0, 0)):
    q = groupe(p, rot, k, g); o = OR()
    tour([(.36, 0), (.36, 0), (.4, .02), (.4, .12), (.36, .14), (.36, .14)], o, parent=q)
    n = 5
    for i in range(n):
        a = -math.pi / 2 + 2 * math.pi * i / n
        x, y = math.cos(a), math.sin(a)
        tube([(x * .37, y * .37, .08), (x * .42, y * .42, .38)], [.13, .035], o, q, False)
        boule((x * .43, y * .43, .43), .062, mat('#fff4d0', .15, 1), q, seg=20)
        b = a + math.pi / n
        boule((math.cos(b) * .4, math.sin(b) * .4, .08), .045, mat('#35c4f0', .1, 1), q, seg=16)
    boule((0, -.42, .12), (.075, .05, .085), mat('#ff3d71', .1, 1), q)
    return q


def princesse(humeur='salut', p=(0, 0, 0), rz=0, ech=1):
    g = groupe(p, (0, 0, rz), ech)
    robe, clair, peau, chev = mat(ROBE, .5, .25), mat(ROBE2, .5, .25), mat(PEAU, .5, .12, chair=.25), mat(CHEVEUX, .32, .5)
    for s in (-1, 1): boule((s * .2, -.1, .1), (.17, .24, .13), mat('#ffd34d', .3, .6), g)
    # robe à plis
    prof = lisser([(.3, 1.28), (.3, 1.15), (.4, .92), (.62, .6), (.8, .3), (.84, .2)], 8)
    seg = 96; v = []; f = []
    for i, (r, z) in enumerate(prof):
        t = i / len(prof)
        for k in range(seg):
            a = 2 * math.pi * k / seg; q = r * (1 + .07 * t * math.cos(10 * a))
            v.append((q * math.cos(a), q * math.sin(a) * .9, z))
    for i in range(len(prof) - 1):
        for k in range(seg): a, b = i * seg + k, i * seg + (k + 1) % seg; f.append((a, a + seg, b + seg, b))
    objet('robe', v, f, robe, True, g)
    n = 10
    for k in range(n * 2):  # volant
        a = math.pi * k / n; q = .84 * (1 + .07 * math.cos(10 * a))
        boule((q * math.cos(a), q * math.sin(a) * .9, .21), (.125, .125, .085), clair, g, (0, 0, a), 20)
    tore((0, 0, 1.0), .345, .05, OR(), g, ech=(1, .92, 1))
    boule((0, -.36, 1.0), (.085, .05, .085), mat('#35c4f0', .1, 1), g)
    boule((0, 0, 1.2), (.31, .27, .26), robe, g)
    tore((0, -.02, 1.37), .2, .05, clair, g)
    # bras
    poses = {'salut': [((-.33, -.02, 1.27), (-.6, -.12, 1.03), (-.55, -.36, .86)), ((.33, -.02, 1.27), (.8, -.16, 1.16), (1.2, -.3, 1.62))],
             'joie': [((-.33, -.02, 1.27), (-.86, -.3, 1.26), (-1.2, -.45, 1.72)), ((.33, -.02, 1.27), (.86, -.3, 1.26), (1.2, -.45, 1.72))],
             'oups': [((-.33, -.02, 1.27), (-.6, -.12, 1.03), (-.52, -.4, .9)), ((.33, -.02, 1.27), (.68, -.3, 1.02), (.36, -.76, 1.3))]}
    for a, b, c in poses[humeur]:
        tube([a, b, c], [.115, .1, .09], peau, g); boule(c, .125, peau, g); boule(a, (.2, .19, .18), clair, g)
    # tête
    c, r = (0, 0, 2.02), (.8, .74, .72)
    boule((0, 0, 1.4), (.13, .13, .15), peau, g)
    t = groupe((0, 0, 0), (0, math.radians({'salut': 3, 'joie': 0, 'oups': -5}[humeur]), 0), 1, g)
    boule(c, r, peau, t, seg=48)
    for s in (-1, 1): boule((s * .79, .02, 1.93), (.1, .09, .13), peau, t)
    boule((0, .17, 2.14), (.88, .78, .78), chev, t, seg=48)
    for x, z, a, k in ((-.44, 2.43, -46, 1.1), (.04, 2.5, -14, 1.16), (.47, 2.41, 44, 1.1)):  # frange
        boule((x, -.44 + abs(x) * .3, z), (.36 * k, .25, .2 * k), chev, t, (.35, math.radians(-a), 0))
    for s in (-1, 1):  # longues mèches
        tube([(s * .72, .02, 2.32), (s * .92, .02, 1.85), (s * .84, -.02, 1.4), (s * .95, .0, 1.02), (s * .8, -.06, .86)], [.2, .23, .2, .14, .03], chev, t)
        for k in (-1, 1): boule((s * .95 + k * .1, -.16, 1.62), (.12, .07, .1), mat('#ffd34d', .4, .4), t, (0, k * .5, 0))
        boule((s * .95, -.2, 1.62), .06, mat('#ffb81f', .4, .4), t)
    tube([(0, .6, 2.3), (0, .72, 1.7), (0, .6, 1.1), (0, .5, .8)], [.55, .5, .42, .1], chev, t)
    visage(t, c, r, humeur)
    couronne(t, (0, .1, 2.82), 1.0, (-.12, 0, 0))
    return g


def dragon(humeur='salut', p=(0, 0, 0), rz=0, ech=1):
    g = groupe(p, (0, 0, rz), ech)
    corps, ventre, corne, aile = mat('#28c9a7', .42, .4), mat('#fff0bd', .5, .2), mat('#ffb327', .35, .5), mat('#ff8a5c', .45, .3)
    boule((0, .05, .62), (.55, .5, .62), corps, g, seg=40)
    boule((0, -.13, .58), (.41, .37, .5), ventre, g)
    for z in (.36, .54, .72): tube([(-.24, -.455 + (z - .54) ** 2, z), (0, -.51 + (z - .54) ** 2, z - .03), (.24, -.455 + (z - .54) ** 2, z)], .014, '#e9c880', g)
    for s in (-1, 1):
        boule((s * .4, -.22, .16), (.23, .33, .17), corps, g, (0, 0, s * -.25))
        for k in (-1, 0, 1): boule((s * .44 + k * .1, -.5, .12), (.045, .07, .05), ventre, g)
    tube([(0, .4, .35), (.45, .75, .22), (1.0, .6, .25), (1.2, .2, .5)], [.3, .22, .13, .05], corps, g)
    boule((1.22, .14, .62), (.16, .06, .2), aile, g, (0, .5, 0))
    lever = humeur == 'joie'
    for s in (-1, 1):
        a = (s * .42, -.12, .92); b = (s * .72, -.24, 1.02 if lever else .76); c = (s * .86, -.3, 1.34) if lever or (s == -1 and humeur == 'salut') else (s * .5, -.52, .74)
        tube([a, b, c], [.14, .11, .1], corps, g); boule(c, .125, corps, g)
        w = [(0, 0), (.3, .42), (.72, .62), (.66, .3), (.78, .02), (.46, .05), (.3, -.16)]
        forme([[(s * x, y) for x, y in w]], .02, .045, aile, (s * .34, .42, .9), (math.pi / 2, 0, s * .35), 1.05, g)
    c, r = (0, -.08, 1.62), (.72, .64, .6)
    t = groupe((0, 0, 0), (0, math.radians({'salut': -4, 'joie': 0, 'oups': 7}[humeur]), 0), 1, g)
    boule(c, r, corps, t, seg=48)
    boule((0, -.52, 1.42), (.42, .32, .28), mat('#7fe8cb', .45, .35), t)
    for s in (-1, 1):
        boule((s * .13, -.82, 1.52), (.04, .03, .05), '#157a68', t)
        tube([(s * .36, .1, 2.08), (s * .46, .14, 2.3), (s * .4, .12, 2.52)], [.13, .1, .02], corne, t)
        boule((s * .72, .06, 1.72), (.2, .07, .14), corps, t, (0, s * -.5, 0)); boule((s * .73, .01, 1.72), (.13, .05, .08), aile, t, (0, s * -.5, 0))
        p2, ro = sur(c, r, s * 46, -14, .97); boule(p2, (.1, .04, .07), mat('#ff8fa3', .6, 0), t, ro)
    yeux(t, c, r, 26, 12, .185, 'joie' if humeur == 'joie' else 'ouverts', '#1b2340')
    for i, (y, z, k) in enumerate(((-.32, 2.2, .8), (-.02, 2.27, 1), (.3, 2.15, .95), (.5, 1.85, .85))):
        boule((0, y, z), (.06 * k, .15 * k, .17 * k), corne, t)
    if humeur == 'joie': boule((0, -.8, 1.33), (.16, .06, .09), mat('#8e1f3a', .5, .2), t)
    elif humeur == 'oups': boule((0, -.83, 1.34), (.05, .03, .04), mat('#8e1f3a', .5, .2), t)
    else: tube([(-.17, -.79, 1.38), (-.07, -.845, 1.33), (.07, -.845, 1.33), (.17, -.79, 1.38)], .018, '#157a68', t)
    return g


def _seul(fab, humeur, haut, larg, nom, l, h):
    neuf(); studio(); fab(humeur); dx = .16 if fab is dragon else .05
    camera((dx, -12, haut * .5 + .75), (dx, 0, haut * .5), 50, max(larg * h / l, haut) * 1.01)
    rendre(nom, l, h)


TOUT = {f'princesse-{x}': (lambda x=x: _seul(princesse, x, 3.36, 2.86, f'perso/princesse-{x}', 480, 640)) for x in ('salut', 'joie', 'oups')}
TOUT |= {f'dragon-{x}': (lambda x=x: _seul(dragon, x, 2.72, 2.85, f'perso/dragon-{x}', 480, 480)) for x in ('salut', 'joie', 'oups')}

if __name__ == '__main__':
    for nom in sys.argv[1:] or TOUT: TOUT[nom]()
