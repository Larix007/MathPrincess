"""Boîte à outils 3D : matières « jouet verni », formes rondes, éclairage et rendu. Voir README.md dans ce dossier."""
import math, os, random, tempfile
import bpy, bmesh
from mathutils import Vector, Matrix, noise

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
SORTIE = os.environ.get('SORTIE', os.path.join(RACINE, 'img'))
ESSAI = float(os.environ.get('ESSAI', 1))  # ESSAI=0.5 : rendu réduit de moitié, pour vérifier vite

_mats, _police = {}, None


def neuf():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    global _police
    _police = None


def rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(couleur, rugueux=.38, vernis=.35, metal=0, lueur=0, chair=0, verre=0, alpha=1, grain=0, grain2=None, echelle=1.5):
    cle = (couleur, rugueux, vernis, metal, lueur, chair, verre, alpha, grain, grain2, echelle)
    if cle in _mats:
        return _mats[cle]
    m = bpy.data.materials.new(couleur)
    m.use_nodes = True
    n = m.node_tree.nodes['Principled BSDF']
    s = lambda k, v: setattr(n.inputs[k], 'default_value', v)
    s('Base Color', rgb(couleur)); s('Roughness', rugueux); s('Metallic', metal)
    s('Coat Weight', vernis); s('Coat Roughness', .12)
    if chair: s('Subsurface Weight', chair); s('Subsurface Radius', (.25, .1, .06)); s('Subsurface Scale', .25)
    if lueur: s('Emission Color', rgb(couleur)); s('Emission Strength', lueur)
    if verre: s('Transmission Weight', verre); s('IOR', 1.25)
    if alpha < 1: s('Alpha', alpha)
    if grain2:  # deux teintes mêlées par un bruit doux
        t = m.node_tree
        c = t.nodes.new('ShaderNodeTexCoord'); b = t.nodes.new('ShaderNodeTexNoise'); r = t.nodes.new('ShaderNodeValToRGB')
        b.inputs['Scale'].default_value = echelle; b.inputs['Detail'].default_value = 3
        r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .62
        r.color_ramp.elements[0].color = rgb(couleur); r.color_ramp.elements[1].color = rgb(grain2)
        t.links.new(c.outputs['Object'], b.inputs['Vector']); t.links.new(b.outputs['Fac'], r.inputs['Fac']); t.links.new(r.outputs['Color'], n.inputs['Base Color'])
    _mats[cle] = m
    return m


M = lambda c, **k: c if isinstance(c, bpy.types.Material) else mat(c, **k)
OR = lambda: mat('#ffc62b', .22, .6, .35)


def _fin(o, m, lisse=True, parent=None):
    if m is not None:
        o.data.materials.clear(); o.data.materials.append(M(m))
    if lisse and o.type == 'MESH':
        o.data.shade_smooth()
    if parent: o.parent = parent
    return o


def objet(nom, verts, faces, m, lisse=True, parent=None):
    me = bpy.data.meshes.new(nom); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    return _fin(o, m, lisse, parent)


def boule(p, r, m, parent=None, rot=(0, 0, 0), seg=32):
    r = (r, r, r) if isinstance(r, (int, float)) else r
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    me = bpy.data.meshes.new('boule'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('boule', me); bpy.context.collection.objects.link(o)
    o.location, o.scale, o.rotation_euler = p, r, rot
    return _fin(o, m, True, parent)


def tour(profil, m, p=(0, 0, 0), parent=None, seg=48, rot=(0, 0, 0), ech=1):
    """Objet tourné : profil = [(rayon, hauteur), ...], adouci par une courbe."""
    pts = lisser(profil)
    v, f = [], []
    for r, z in pts:
        v += [(r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z) for k in range(seg)]
    for i in range(len(pts) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            f.append((a, b, b + seg, a + seg))
    f.append(tuple(range(seg))[::-1]); f.append(tuple((len(pts) - 1) * seg + k for k in range(seg)))
    o = objet('tour', v, f, m, True, parent)
    o.location, o.rotation_euler, o.scale = p, rot, (ech,) * 3
    return o


def lisser(pts, n=8):
    """Catmull-Rom. Un point répété garde un angle vif."""
    out = []
    P = [Vector(p) for p in pts]
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        if (b - c).length < 1e-6: continue
        for k in range(n):
            t = k / n
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-1]]


def tube(pts, r, m, parent=None, lisse=True, fin=None):
    """Tube arrondi. `r` : un rayon, ou un rayon par point."""
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.use_fill_caps = True
    rs = r if isinstance(r, (list, tuple)) else [r] * len(pts)
    P = lisser([(*p, q) if False else Vector((*p, q)) for p, q in zip(pts, rs)], 10) if lisse and len(pts) > 2 else [Vector((*p, q)) for p, q in zip(pts, rs)]
    s = cu.splines.new('POLY'); s.points.add(len(P) - 1)
    for sp, p in zip(s.points, P): sp.co = (p[0], p[1], p[2], 1); sp.radius = max(p[3], .001)
    o = bpy.data.objects.new('tube', cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(M(m))
    if parent: o.parent = parent
    for p in (P[0], P[-1]): boule(p[:3], max(p[3], .001) * .995, m, parent, seg=20)
    return o


def boite(p, d, m, rayon=.08, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = rayon; b.segments = 5
    o.location, o.rotation_euler = p, rot
    return _fin(o, m, True, parent)


def tore(p, R, r, m, parent=None, rot=(0, 0, 0), ech=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16)
    o = bpy.context.object
    o.location, o.rotation_euler, o.scale = p, rot, ech
    return _fin(o, m, True, parent)


def _remplir(o, epais, biseau, m, p, rot, ech, parent, res=5):
    c = o.data
    c.extrude, c.bevel_depth, c.bevel_resolution = epais, biseau, res
    o.location, o.rotation_euler, o.scale = p, rot, (ech,) * 3
    c.materials.append(M(m))
    if parent: o.parent = parent
    return o


def forme(contours, epais, biseau, m, p=(0, 0, 0), rot=(math.pi / 2, 0, 0), ech=1, parent=None, doux=True):
    """Découpe épaisse aux bords ronds. contours = [[(x, y), ...], ...], le premier est l'extérieur."""
    c = bpy.data.curves.new('forme', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    for pts in contours:
        pts = lisser(list(pts) + [pts[0]], 6)[:-1] if doux else pts
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for sp, q in zip(s.points, pts): sp.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new('forme', c); bpy.context.collection.objects.link(o)
    return _remplir(o, epais, biseau, m, p, rot, ech, parent)


def lettre(t, taille, epais, biseau, m, p=(0, 0, 0), rot=(math.pi / 2, 0, 0), parent=None):
    global _police
    if _police is None:
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(RACINE, 'fonts', 'fredoka-latin-700-normal.woff2')); f.flavor = None
        chemin = os.path.join(tempfile.gettempdir(), 'fredoka700.ttf'); f.save(chemin)
        _police = bpy.data.fonts.load(chemin)
    c = bpy.data.curves.new('lettre', 'FONT'); c.body = t; c.font = _police; c.size = taille
    c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = bpy.data.objects.new('lettre', c); bpy.context.collection.objects.link(o)
    return _remplir(o, epais, biseau, m, p, rot, 1, parent)


def etoile_pts(R=1, r=.56, n=5, arrondi=.16):
    """Étoile dodue : les pointes sont remplacées par de petits arcs."""
    pts = []
    for i in range(2 * n):
        a = math.pi / 2 + i * math.pi / n
        q = R if i % 2 == 0 else r
        if i % 2 == 0:
            for d in (-arrondi, 0, arrondi): pts.append(((q - abs(d) * .55) * math.cos(a + d), (q - abs(d) * .55) * math.sin(a + d)))
        else: pts.append((q * math.cos(a), q * math.sin(a)))
    return pts


def coeur_pts(k=1, n=40):
    return [(k * .062 * 16 * math.sin(t) ** 3, k * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 1.5)) for t in [.32 + (2 * math.pi - .64) * i / (n - 1) for i in range(n)]]


def groupe(p=(0, 0, 0), rot=(0, 0, 0), ech=1, parent=None):
    o = bpy.data.objects.new('groupe', None); bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = p, rot, (ech,) * 3 if isinstance(ech, (int, float)) else ech
    if parent: o.parent = parent
    return o


def copier(g, p, rz=0, ech=1):
    """Copie légère (même maillage) d'un groupe entier."""
    def cp(o, parent):
        q = o.copy(); bpy.context.collection.objects.link(q)
        if parent: q.parent = parent; q.matrix_parent_inverse = o.matrix_parent_inverse.copy()
        for e in o.children: cp(e, q)
        return q
    q = cp(g, None)
    q.location, q.rotation_euler, q.scale = p, (0, 0, rz), (ech,) * 3
    return q


def lampe(p, vers, force, taille, couleur='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.energy, l.size, l.color = force, taille, rgb(couleur)[:3]
    o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o)
    o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o


def soleil(rot, force, angle=8, couleur='#ffffff'):
    l = bpy.data.lights.new('s', 'SUN'); l.energy, l.angle, l.color = force, math.radians(angle), rgb(couleur)[:3]
    o = bpy.data.objects.new('s', l); bpy.context.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
    return o


def ciel(bas, haut, force=1):
    """Lumière d'ambiance et, si le film est opaque, dégradé du ciel."""
    w = bpy.data.worlds.new('ciel'); bpy.context.scene.world = w; w.use_nodes = True
    t = w.node_tree; f = t.nodes['Background']; f.inputs['Strength'].default_value = force
    c = t.nodes.new('ShaderNodeTexCoord'); s = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = rgb(bas), rgb(haut)
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0, .55
    t.links.new(c.outputs['Generated'], s.inputs[0]); t.links.new(s.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], f.inputs[0])


def camera(p, vers, focale=50, ortho=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    c.lens = focale; c.sensor_fit = 'AUTO'
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    bpy.context.scene.camera = o
    return o


def rendre(nom, l, h, rayons=48, transparent=True, qualite=86):
    """Rend la scène en WebP dans img/."""
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = rayons
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transmission_bounces, s.cycles.transparent_max_bounces = 6, 2, 2, 6, 6
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = int(l * ESSAI), int(h * ESSAI), 100
    s.render.film_transparent = transparent
    if os.environ.get('FILS'): s.render.threads_mode, s.render.threads = 'FIXED', int(os.environ['FILS'])
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    png = os.path.join(tempfile.gettempdir(), nom.replace('/', '_') + '.png')
    s.render.filepath = png
    bpy.ops.render.render(write_still=True)
    from PIL import Image
    os.makedirs(os.path.dirname(os.path.join(SORTIE, nom)), exist_ok=True)
    Image.open(png).save(os.path.join(SORTIE, nom + '.webp'), quality=qualite, method=6)


def studio():
    """Éclairage des personnages et des objets : grande lumière chaude, contre-jour rose, fond bleuté."""
    ciel('#ffe9d6', '#dfeaff', .75)
    lampe((-4, -6, 7), (0, 0, 1), 620, 4, '#fff3e0')
    lampe((5, -4, 3), (0, 0, 1), 160, 5, '#d9e6ff')
    lampe((3, 5, 5), (0, 0, 1.2), 520, 3, '#ffd0ea')
