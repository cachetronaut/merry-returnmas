"""The clay itself. Shapes are balls, ropes and slabs, pushed together per colour, voxel-remeshed, smoothed a little
and knocked about with a soft cloud texture. Runs on the Sprite with Blender's bpy, Cycles on the CPU.

Space: x is right, z is up, y is away from the camera. A model is roughly 4 units tall.
"""
import math
import random

import bpy  # first: the others live inside it
import bmesh
import numpy as np
from mathutils import Matrix, Vector

C = dict(pink='#ff6fb0', hot='#ff1f8a', blush='#ffa3cb', red='#d8121f', green='#12913a', dark='#075025', lime='#7bdc2b', snow='#eef4fb', white='#f3efe4',
         yellow='#ffc60a', gold='#d99a12', brown='#7a431c', tan='#c58743', cream='#ffd9ab', skin='#f2a274', teal='#0fb0a6', blue='#1f4fe0', sky='#5cc3f2',
         purple='#7a2be0', orange='#ff7411', black='#17101c', grey='#8d8f99', maroon='#6d0a35', tooth='#e9c33c', plum='#4b1260', denim='#2f5794', mint='#9be8c4')


def srgb(h):
    h = C.get(h, h).lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in v] + [1]


# ---------- primitives: each returns (verts, faces)
def _sphere(n=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1)
    v = np.array([p.co[:] for p in bm.verts])
    f = [[q.index for q in p.verts] for p in bm.faces]
    bm.free()
    return v, f


UNIT = {n: _sphere(n) for n in (1, 2, 3)}


def rot2(deg):
    a = math.radians(deg)
    return np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]])


def E(x, z, rx, rz=None, ry=None, y=0, r=0, n=3):
    """A ball, or an egg."""
    rz = rx if rz is None else rz
    ry = min(rx, rz) if ry is None else ry
    v, f = UNIT[n]
    return (v * [rx, ry, rz]) @ rot2(r).T + [x, y, z], f


def curve(pts, step=.07):
    """A smooth line through the points."""
    p = np.array([[q[0], q[2] if len(q) > 2 else 0, q[1]] for q in pts], float)
    if len(p) == 2:
        n = max(2, int(np.linalg.norm(p[1] - p[0]) / step))
        return p[0] + (p[1] - p[0]) * np.linspace(0, 1, n)[:, None]
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        n = max(2, int(np.linalg.norm(q[i + 1] - q[i]) / step))
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = q[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [q[-2][None]])


def T(pts, r, r2=None, raw=False):
    """A rope of clay. r to r2 tapers it."""
    line = np.array([[q[0], q[2] if len(q) > 2 else 0, q[1]] for q in pts], float) if raw else curve(pts, step=max(.03, min(r, r2 or r) * .5))
    if raw:
        line = np.vstack([a + (b - a) * np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / max(.03, r * .5))))[:, None] for a, b in zip(line, line[1:])])
    v, f = UNIT[2]
    rr = np.linspace(r, r if r2 is None else r2, len(line))
    k = len(v)
    return np.vstack([v * q + c for c, q in zip(line, rr)]), [[i + n * k for i in face] for n in range(len(line)) for face in f]


def B(x, z, w, h, d=.5, y=0, r=0, soft=.35):
    """A block with soft corners."""
    v, f = UNIT[3]
    e = soft
    s = np.sign(v) * np.abs(v) ** e
    s = s / np.abs(s).max(axis=1, keepdims=True) ** (1 - e) if e < 1 else s
    m = np.maximum(np.abs(s).max(axis=1, keepdims=True), 1e-6)
    s = s / m ** .5
    return (s * [w / 2, d / 2, h / 2]) @ rot2(r).T + [x, y, z], f


def PL(pts, d=.5, y=0, puff=True, smooth=False):
    """A flat shape cut from a slab, a bit fatter in the middle."""
    p = np.array(pts, float)
    if smooth:
        c = curve([(a, b) for a, b in pts] + [tuple(pts[0])], .12)
        p = c[:-1][:, [0, 2]]
    mid = p.mean(axis=0)
    V, F = [], []
    for k, t in (((1, .62), (.9, .85), (.76, 1)) if puff else ((1, 1),)):
        q = mid + (p - mid) * k
        n = len(q)
        o = sum(len(a) for a in V)
        V.append(np.array([[a, y - d * t / 2, b] for a, b in q] + [[a, y + d * t / 2, b] for a, b in q]))
        area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])
        idx = list(range(n)) if area > 0 else list(range(n))[::-1]
        F.append([o + i for i in idx])
        F.append([o + n + i for i in reversed(idx)])
        F += [[o + idx[i], o + n + idx[i], o + n + idx[(i + 1) % n], o + idx[(i + 1) % n]] for i in range(n)]
    return np.vstack(V), F


# ---------- letters are ropes too, so an S is always an S
LETTERS = {
    'A': [[(.08, 0), (.5, 1.2), (.92, 0)], [(.26, .42), (.76, .42)]], 'B': [[(.16, .6), (.16, 1.2), (.62, 1.16), (.68, .8), (.2, .62), (.78, .5), (.72, .06), (.16, 0), (.16, .6)]],
    'C': ['~', (.86, 1.0), (.5, 1.2), (.14, .8), (.14, .4), (.5, 0), (.88, .22)], 'D': [[(.16, 0), (.16, 1.2)], ['~', (.16, 1.2), (.7, 1.05), (.86, .6), (.7, .12), (.16, 0)]],
    'E': [[(.82, 1.18), (.16, 1.2), (.18, 0), (.86, .02)], [(.18, .6), (.7, .62)]], 'F': [[(.84, 1.18), (.16, 1.2), (.18, 0)], [(.18, .6), (.68, .62)]],
    'G': ['~', (.86, 1.0), (.5, 1.2), (.13, .75), (.2, .2), (.55, 0), (.86, .25), (.84, .52), (.56, .5)], 'H': [[(.14, 0), (.14, 1.2)], [(.86, 0), (.86, 1.2)], [(.14, .6), (.86, .6)]],
    'I': [[(.5, 0), (.5, 1.2)]], 'K': [[(.16, 0), (.16, 1.2)], [(.82, 1.2), (.2, .58), (.86, 0)]], 'L': [[(.18, 1.2), (.18, 0), (.84, .02)]], 'M': [[(.08, 0), (.16, 1.2), (.5, .5), (.84, 1.2), (.92, 0)]],
    'N': [[(.14, 0), (.14, 1.2), (.86, .02), (.86, 1.2)]], 'O': ['~', (.5, 1.2), (.14, .9), (.14, .3), (.5, 0), (.86, .3), (.86, .9), (.5, 1.2)], 'P': [[(.18, 0), (.16, 1.2)], ['~', (.16, 1.2), (.7, 1.14), (.78, .82), (.6, .58), (.2, .56)]],
    'R': [[(.18, 0), (.16, 1.2)], ['~', (.16, 1.2), (.68, 1.15), (.78, .85), (.6, .62), (.2, .58)], [(.42, .58), (.84, 0)]], 'S': ['~', (.84, .98), (.62, 1.18), (.34, 1.16), (.17, .92), (.32, .69), (.66, .53), (.85, .28), (.65, .03), (.34, .02), (.13, .24)],
    'T': [[(.06, 1.18), (.94, 1.2)], [(.5, 1.18), (.52, 0)]], 'U': ['~', (.14, 1.2), (.14, .4), (.3, .05), (.68, .05), (.86, .4), (.86, 1.2)], 'V': [[(.08, 1.2), (.5, 0), (.92, 1.2)]], 'W': [[(.04, 1.2), (.26, 0), (.5, .8), (.74, 0), (.96, 1.2)]],
    'X': [[(.12, 1.2), (.88, 0)], [(.88, 1.2), (.12, 0)]], 'Y': [[(.08, 1.2), (.5, .6), (.92, 1.2)], [(.5, .6), (.5, 0)]], 'Z': [[(.14, 1.2), (.86, 1.18), (.14, .02), (.88, 0)]], 'J': [[(.3, 1.2), (.9, 1.2)], ['~', (.64, 1.2), (.64, .3), (.42, .02), (.14, .24)]], 'Q': [['~', (.5, 1.2), (.14, .9), (.14, .3), (.5, 0), (.86, .3), (.86, .9), (.5, 1.2)], [(.55, .35), (.95, -.08)]],
    '5': ['~', (.8, 1.18), (.26, 1.18), (.22, .68), (.6, .74), (.84, .4), (.6, .02), (.16, .14)], '-': [[(.2, .6), (.8, .6)]], '4': [[(.62, 0), (.62, 1.2), (.1, .4), (.92, .4)]], '7': [[(.12, 1.2), (.86, 1.18), (.4, 0)]], '9': ['~', (.8, .85), (.5, .55), (.2, .85), (.5, 1.2), (.8, .9), (.76, .4), (.4, 0)], '2': [['~', (.16, .9), (.45, 1.2), (.82, .92), (.6, .5), (.16, .02)], [(.16, .02), (.88, .02)]],
    '0': ['~', (.5, 1.2), (.16, .9), (.16, .3), (.5, 0), (.84, .3), (.84, .9), (.5, 1.2)],
    '1': [[(.24, .95), (.52, 1.2), (.52, 0)]], '%': [[(.85, 1.2), (.15, 0)], ['~', (.24, 1.15), (.12, 1.0), (.24, .85), (.36, 1.0), (.24, 1.15)], ['~', (.76, .35), (.64, .2), (.76, .05), (.88, .2), (.76, .35)]],
    '!': [[(.5, 1.2), (.5, .42)], [(.5, .03), (.5, .06)]], '?': [['~', (.16, .92), (.3, 1.17), (.66, 1.17), (.82, .92), (.56, .62), (.5, .38)], [(.5, .02), (.5, .05)]], '$': [['~', (.84, .92), (.5, 1.06), (.17, .86), (.5, .6), (.84, .34), (.5, .12), (.14, .28)], [(.5, 1.28), (.5, -.08)]],
}


def letter(ch, x, z, s, r, y=0, tilt=0):
    strokes = LETTERS[ch]
    if strokes and (strokes[0] == '~'):
        strokes = [strokes]
    out = []
    for st in strokes:
        raw = st[0] != '~'
        pts = st if raw else st[1:]
        a = math.radians(tilt)
        move = [((px - .5) * s * math.cos(a) - (pz - .6) * s * math.sin(a) + x, (px - .5) * s * math.sin(a) + (pz - .6) * s * math.cos(a) + z, y) for px, pz in pts]
        out.append(T(move, r, raw=raw and len(pts) > 2) if len(pts) > 1 else E(*move[0][:2], r, y=y))
    return out


# ---------- materials
def material(colour, kind):
    name = f'{colour}|{kind}'
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    rgb = srgb(colour)

    def node(t, **kw):
        n = N.new(t)
        for k, v in kw.items():
            if k in n.inputs:
                n.inputs[k].default_value = v
            else:
                setattr(n, k, v)
        return n

    def math_(op, a, b=None, c=None):
        n = N.new('ShaderNodeMath')
        n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L.new(v, n.inputs[i])
        return n.outputs[0]

    if kind == 'glow':
        b.inputs['Base Color'].default_value = rgb
        b.inputs['Emission Color'].default_value = rgb
        b.inputs['Emission Strength'].default_value = .75
        b.inputs['Roughness'].default_value = .18
        return m
    if kind == 'gloss':
        b.inputs['Base Color'].default_value = rgb
        b.inputs['Roughness'].default_value = .07
        b.inputs['Specular IOR Level'].default_value = .8
        b.inputs['Coat Weight'].default_value = .8
        b.inputs['Coat Roughness'].default_value = .04
        return m

    co = node('ShaderNodeTexCoord').outputs['Object']
    # each part gets its own patch of thumbs
    off = node('ShaderNodeObjectInfo').outputs['Random']
    shift = node('ShaderNodeVectorMath', operation='ADD')
    comb = node('ShaderNodeCombineXYZ')
    for i in range(3):
        L.new(math_('MULTIPLY', off, 37.0 + 11 * i), comb.inputs[i])
    L.new(co, shift.inputs[0])
    L.new(comb.outputs[0], shift.inputs[1])
    co = shift.outputs[0]

    smudge = node('ShaderNodeTexNoise', Scale=1.5, Detail=4.0, Roughness=.62)
    L.new(co, smudge.inputs['Vector'])
    hsv = node('ShaderNodeHueSaturation')
    hsv.inputs['Color'].default_value = rgb
    L.new(math_('MULTIPLY_ADD', smudge.outputs[0], .5, .75), hsv.inputs['Value'])
    L.new(math_('MULTIPLY_ADD', smudge.outputs[0], .05, .475), hsv.inputs['Hue'])
    L.new(hsv.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .27 if kind == 'metal' else .5
    b.inputs['Metallic'].default_value = .75 if kind == 'metal' else 0
    b.inputs['Specular IOR Level'].default_value = .42
    if kind != 'metal':
        b.inputs['Subsurface Weight'].default_value = .14
        b.inputs['Subsurface Radius'].default_value = (.16, .08, .06)
        b.inputs['Subsurface Scale'].default_value = .5

    # fingerprints: rings around scattered points, bent by noise, only in patches
    warp = node('ShaderNodeTexNoise', Scale=1.1, Detail=1.0)
    L.new(co, warp.inputs['Vector'])
    bend = node('ShaderNodeVectorMath', operation='MULTIPLY_ADD')
    L.new(warp.outputs['Color'], bend.inputs[0])
    bend.inputs[1].default_value = (.55, .55, .55)
    L.new(co, bend.inputs[2])
    vor = node('ShaderNodeTexVoronoi', Scale=1.05, Randomness=1.0)
    L.new(bend.outputs[0], vor.inputs['Vector'])
    ridge = math_('SINE', math_('MULTIPLY', vor.outputs['Distance'], 104.0))
    patch = node('ShaderNodeTexNoise', Scale=.95, Detail=0.0)
    L.new(co, patch.inputs['Vector'])
    mask = node('ShaderNodeMapRange')
    mask.inputs['From Min'].default_value = .47
    mask.inputs['From Max'].default_value = .6
    L.new(patch.outputs[0], mask.inputs[0])
    prints = math_('MULTIPLY', ridge, mask.outputs[0])
    dent = node('ShaderNodeTexNoise', Scale=5.5, Detail=3.0, Roughness=.55)
    L.new(co, dent.inputs['Vector'])
    height = math_('ADD', math_('MULTIPLY', prints, .0085), math_('MULTIPLY', dent.outputs[0], .11))
    if kind == 'knit':  # wool, as told by somebody with a fork
        sep = node('ShaderNodeSeparateXYZ')
        L.new(node('ShaderNodeTexCoord').outputs['Object'], sep.inputs[0])
        zig = math_('PINGPONG', math_('MULTIPLY', sep.outputs[0], 5.2), .5)
        rows = math_('SINE', math_('MULTIPLY', math_('ADD', sep.outputs[2], math_('MULTIPLY', zig, .2)), 48.0))
        height = math_('ADD', height, math_('MULTIPLY', math_('ADD', rows, math_('SINE', math_('MULTIPLY', sep.outputs[0], 32.7))), .02))
    bump = node('ShaderNodeBump', Strength=.85, Distance=1.0)
    L.new(height, bump.inputs['Height'])
    L.new(bump.outputs[0], b.inputs['Normal'])
    return m


# ---------- the bench
class Bench:
    def __init__(self, pose=0, seed=1):
        self.p = pose
        self.seed = seed
        self.M = [np.eye(4)]
        self.objs = []
        self.rnd = random.Random(seed)

    def wob(self, a, k=0):
        """A small nudge that changes with the pose, so it twitches."""
        return [0, a, -a][(self.p + k) % 3]

    def at(self, x=0, z=0, y=0, r=0, s=1, flip=False, turn=0):
        """Everything added inside `with b.at(...)` moves, tilts and scales together."""
        m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(-math.radians(r), 4, 'Y') @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Diagonal((-s if flip else s, s, s, 1))
        self.M.append(self.M[-1] @ np.array(m))
        return self

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.M.pop()

    def add(self, colour, *prims, v=.045, lump=.045, k='clay', smooth=3):
        flat = []
        for p in prims:
            flat += p if isinstance(p, list) else [p]
        V, F, o = [], [], 0
        for vs, fs in flat:
            V.append(vs)
            F += [[i + o for i in f] for f in fs]
            o += len(vs)
        V = np.vstack(V)
        m = self.M[-1]
        V = V @ m[:3, :3].T + m[:3, 3]
        if np.linalg.det(m[:3, :3]) < 0:
            F = [f[::-1] for f in F]
        scale = abs(np.linalg.det(m[:3, :3])) ** (1 / 3)
        me = bpy.data.meshes.new('clay')
        me.from_pydata(V.tolist(), [], F)
        ob = bpy.data.objects.new('clay', me)
        bpy.context.scene.collection.objects.link(ob)
        ob.data.materials.append(material(colour, k))
        n = len(self.objs)
        if v and k not in ('gloss', 'glow'):
            size = float(np.ptp(V, axis=0).max())
            r = ob.modifiers.new('r', 'REMESH')
            r.mode = 'VOXEL'
            r.voxel_size = max(.012, min(v * scale, size / 14))
            r.use_smooth_shade = True
            if smooth:
                q = ob.modifiers.new('s', 'SMOOTH')
                q.factor = .5
                q.iterations = smooth
            if lump:
                for size_, amt in ((.62, lump * 1.9), (.2, lump * .75)):
                    t = bpy.data.textures.new('t', 'CLOUDS')
                    t.noise_scale = size_ * max(.35, scale)
                    e = bpy.data.objects.new('e', None)  # moving the empty moves the lumps: new pose, new thumbs
                    bpy.context.scene.collection.objects.link(e)
                    e.location = (n * 3.1 + self.p * .16 * size_ / .62 + self.seed, self.p * .11, n * 1.7)
                    d = ob.modifiers.new('d', 'DISPLACE')
                    d.texture = t
                    d.texture_coords = 'OBJECT'
                    d.texture_coords_object = e
                    d.strength = amt * max(.35, scale)
                    d.mid_level = .5
        else:
            for f in me.polygons:
                f.use_smooth = True
        self.objs.append(ob)
        return ob

    # ---- things everybody needs
    def dots(self, colour, pts, r, y=0, k='clay'):
        """Many little balls, too small to need sculpting."""
        self.add(colour, *[E(q[0], q[1], r * (q[3] if len(q) > 3 else 1), y=(q[2] if len(q) > 2 else y), n=2) for q in pts], v=0, k=k)

    def eye(self, x, z, r, y=0, look=(0, 0), pupil=.42, white='#fffdf2'):
        self.add(white, E(x, z, r, r * 1.05, r, y=y), k='gloss')
        lx, lz = look
        d = math.sqrt(max(.05, 1 - lx * lx - lz * lz))
        self.add('black', E(x + lx * r * .82, z + lz * r * .82, r * pupil, r * pupil, r * pupil * .5, y=y - d * r * (1.07 - pupil * .5)), k='gloss')
        self.add('#ffffff', E(x + lx * r * .82 - r * .13, z + lz * r * .82 + r * .15, r * .1, y=y - d * r * (1.07 - pupil * .5) - r * pupil * .46, n=2), k='glow')

    def googly(self, x, z, r, y=0, gap=1.15, r2=None, cross=.35):
        """The desk standard: two eyes that have never agreed."""
        r2 = r2 or r * .72
        self.eye(x - r * gap * .85, z, r, y, (cross + self.wob(.05), -.12), .4)
        self.eye(x + r * gap * .85, z + r * .12, r2, y, (-cross, .22 + self.wob(.06, 1)), .5)

    def brows(self, x, z, w, y=0, c='black', t=.06, angry=1):
        d = self.wob(.03)
        self.add(c, T([(x - w, z + .16 * angry + d, y), (x - w * .3, z - .06 * angry, y)], t), v=.03)
        self.add(c, T([(x + w, z + .2 * angry - d, y), (x + w * .3, z - .04 * angry, y)], t * .9), v=.03)

    def teeth(self, x, z, w, y=0, n=4, s=.08, c='tooth'):
        for i in range(n):
            k = (i + .5) / n - .5
            self.add(c, E(x + k * w, z - self.rnd.random() * s * .5, s * (.7 + .5 * self.rnd.random()), s * (1.0 + .6 * self.rnd.random()), s * .6, y=y, r=self.rnd.randint(-20, 20), n=2), v=0)

    def grin(self, x, z, w, y=0, c='plum', open_=.2, n=4):
        self.add(c, T([(x - w / 2, z + w * .13, y), (x, z - w * .1 + self.wob(.015), y), (x + w / 2, z + w * .16, y)], open_ * .55), v=.03, lump=.02)
        self.teeth(x, z + .03, w * .75, y - open_ * .42, n, open_ * .4)

    def bulb(self, x, z, r=.12, y=0, c='red', tilt=0):
        self.add(c, E(x, z, r * .85, r * 1.25, y=y, r=tilt, n=2), k='glow')
        a = math.radians(tilt)
        self.add('dark', E(x + math.sin(-a) * r * 1.25, z + math.cos(a) * r * 1.25, r * .5, r * .42, y=y, n=2), v=0)

    def lights(self, pts, y=0, r=.1, every=.42, wire='dark', t=.035):
        line = curve([(q[0], q[1], q[2] if len(q) > 2 else y) for q in pts], .05)
        self.add(wire, T([(a, c, b) for a, b, c in line[::3]] + [(line[-1][0], line[-1][2], line[-1][1])], t), v=.028, lump=.01, smooth=1)
        go, i = every * .5, 0
        for a, b in zip(line, line[1:]):
            go += np.linalg.norm(b - a)
            if go >= every:
                go = 0
                self.bulb(a[0], a[2] - r * 1.3, r, a[1] - r * .4, ('red', 'yellow', 'sky', 'hot', 'lime', 'orange', 'purple')[i % 7], tilt=self.wob(9, i))
                i += 1

    def santahat(self, x, z, s=1, y=0, r=0, flip=False, c='red'):
        with self.at(x, z, y, r, s, flip):
            w = self.wob(.05)
            self.add(c, T([(0, .05), (.08, .5), (.45, .82 + w), (.85, .55), (1.0, .18 + w)], .52, .12), E(0, .05, .62, .3, .6))
            self.add('snow', *[E(math.cos(a) * .62, .0 + .05 * math.sin(a * 3), .19, y=math.sin(a) * .58, n=2) for a in np.linspace(0, 6.28, 13)[:-1]], lump=.06)
            self.add('snow', E(1.02, .06 + w, .2, n=2), lump=.06)

    def antlers(self, x, z, s=1, y=0, c='tan', lit=True):
        for side in (-1, 1):
            with self.at(x, z, y, 0, s, side < 0):
                w = self.wob(.04, side)
                self.add(c, T([(.2, 0), (.38, .42), (.8, .6), (.95, 1.05 + w)], .1, .06), T([(.5, .46), (.42, .85), (.5, 1.1 + w)], .08, .06), T([(.78, .6), (1.15, .66 + w)], .07, .05), v=.035)
                if lit:
                    self.bulb(.95, 1.14 + w, .11, 0, 'red' if side > 0 else 'yellow')
                    self.bulb(.5, 1.2 + w, .1, 0, 'sky' if side > 0 else 'hot')

    def word(self, text, x, z, s, colour, r=.12, y=0, gap=1.02, jitter=5, arc=0):
        w = s * gap
        x0 = x - w * (len(text) - 1) / 2
        for i, ch in enumerate(text):
            if ch == ' ':
                continue
            c = colour[i % len(colour)] if isinstance(colour, (list, tuple)) else colour
            t = self.rnd.uniform(-jitter, jitter) + self.wob(1.2, i)
            u = (i - (len(text) - 1) / 2)
            self.add(c, *letter(ch, x0 + i * w, z - arc * u * u, s, r, y, t - arc * u * 40), v=min(.04, r * .3), lump=min(.045, r * .3))

    def bow(self, x, z, s=1, y=0, c='red'):
        with self.at(x, z, y, 0, s):
            self.add(c, T([(0, 0), (-.5, .4), (-.75, .05), (0, -.02)], .13), T([(0, 0), (.45, .45), (.8, .1), (0, -.02)], .13), E(0, .02, .19), T([(0, 0), (-.2, -.45)], .11), T([(0, 0), (.32, -.4)], .11), v=.035)


# ---------- studio
def studio(samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .05
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2
    s.cycles.glossy_bounces = 2
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .72, .9, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .5

    def area(loc, power, size, colour):
        d = bpy.data.lights.new('l', 'AREA')
        d.energy, d.size, d.color = power, size, colour
        o = bpy.data.objects.new('l', d)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        s.collection.objects.link(o)
    area((-4.6, -6.2, 6.2), 860, 1.7, (1, .87, .68))   # one warm lamp
    area((6.5, -5, 1.5), 210, 5, (.62, .8, 1))         # a cool fill
    area((3.8, 5.5, 4.2), 620, 2.5, (1, .22, .62))     # pink from behind
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    o = bpy.data.objects.new('c', cam)
    s.collection.objects.link(o)
    s.camera = o
    return s


def shoot(name, build, out, px=320, poses=3, seed=1, samples=20, tilt=7, pad=.05):
    """Build each pose, frame it once, render, and stack the poses in one strip. Returns the strip's size."""
    from PIL import Image
    import os
    frames, frame = [], None
    for p in range(poses):
        s = studio(samples)
        b = Bench(p, seed)
        build(b)
        dg = bpy.context.evaluated_depsgraph_get()
        cam = s.camera
        cam.rotation_euler = (math.radians(90 - tilt), 0, 0)
        inv = np.array(cam.rotation_euler.to_matrix().inverted())
        if frame is None:
            lo, hi = np.full(3, 1e9), np.full(3, -1e9)
            for ob in b.objs:
                e = ob.evaluated_get(dg)
                n = len(e.data.vertices)
                a = np.empty(n * 3, 'f')
                e.data.vertices.foreach_get('co', a)
                q = a.reshape(-1, 3) @ inv.T
                lo, hi = np.minimum(lo, q.min(0)), np.maximum(hi, q.max(0))
            c, w, h = (lo + hi) / 2, hi[0] - lo[0], hi[1] - lo[1]
            m = pad * max(w, h)
            frame = (c, w + 2 * m, h + 2 * m)
        c, w, h = frame
        back = np.array(cam.rotation_euler.to_matrix())
        cam.location = Vector(back @ np.array([c[0], c[1], c[2] + 14]))
        cam.data.ortho_scale = max(w, h)
        cam.data.clip_end = 60
        k = px / max(w, h)
        s.render.resolution_x, s.render.resolution_y = max(8, round(w * k)), max(8, round(h * k))
        s.render.filepath = f'/tmp/clay-{os.getpid()}-{name}-{p}.png'
        bpy.ops.render.render(write_still=True)
        im = Image.open(s.render.filepath).convert('RGBA')
        im.load()
        os.remove(s.render.filepath)
        frames.append(im)
    W, H = frames[0].size
    strip = Image.new('RGBA', (W, H * poses))
    for i, im in enumerate(frames):
        strip.paste(im, (0, H * i))
    strip.save(out, 'WEBP', quality=80, method=6)
    return W, H
