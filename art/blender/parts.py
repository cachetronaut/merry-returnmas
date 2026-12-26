"""Shapes that several models share: garments, flamingo bits, palms, boxes. Models live in the cast_*.py files."""
import math

import numpy as np

from clay import B, E, PL, T

MODELS = {}


def model(name, kind, label, px=300, **kw):
    """Register a model. kind is one of the seven shelves in the design."""
    def keep(fn):
        assert name not in MODELS, name
        MODELS[name] = dict(name=name, kind=kind, label=label, px=px, build=fn, **kw)
        return fn
    return keep


def ring(n, rx, rz=None, x=0, z=0, a0=0, a1=360):
    rz = rx if rz is None else rz
    return [(x + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), z + rz * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n)]


def star(x, z, r, n=5, inner=.45, turn=90):
    return [(x + (r if i % 2 == 0 else r * inner) * math.cos(math.radians(turn + 180 * i / n)), z + (r if i % 2 == 0 else r * inner) * math.sin(math.radians(turn + 180 * i / n))) for i in range(2 * n)]


# ---------- garments
def body(b, c, w=1.0, h=1.0, k='knit'):
    b.add(c, PL([(-.95 * w, 1.35 * h), (-.5 * w, 1.5 * h), (0, 1.38 * h), (.5 * w, 1.5 * h), (.95 * w, 1.35 * h), (1.05 * w, .4), (1.08 * w, -1.3 * h), (0, -1.38 * h), (-1.08 * w, -1.3 * h), (-1.05 * w, .4)], .95), k=k, lump=.05, smooth=6)


def sleeves(b, c, cuff, w=1.0, l=1.0, down=1.0, k='knit', r=.36):
    for s in (-1, 1):
        d = b.wob(.03, s)
        end = (s * (1.72 * w * l ** .4), 1.0 - 1.95 * l * down + d)
        b.add(c, T([(s * .78 * w, 1.12), (s * 1.32 * w, .75), end], r, r * .84), k=k)
        if cuff:
            b.add(cuff, T([(end[0] - .3, end[1] - .06, -.02), (end[0] + .3, end[1] - .02, -.02)], .15), T([(end[0] - .3, end[1] - .06, .2), (end[0] + .3, end[1] - .02, .2)], .15), k='knit')


def neck(b, c, style='crew', w=1.0, h=1.0):
    if style == 'turtle':
        b.add(c, *[T([(-.42 * w, 1.52 * h + i * .17, -.12), (0, 1.46 * h + i * .17, -.36), (.42 * w, 1.52 * h + i * .17, -.12)], .13) for i in range(3)], E(0, 1.7 * h, .42 * w, .32, .34), k='knit')
    elif style == 'vee':
        b.add(c, T([(-.5 * w, 1.5 * h, -.22), (-.27 * w, 1.16 * h, -.5), (0, .76 * h, -.56), (.27 * w, 1.16 * h, -.5), (.5 * w, 1.5 * h, -.22)], .1), v=.035)
        b.add('plum', PL([(-.4 * w, 1.46 * h), (.4 * w, 1.46 * h), (0, .84 * h)], .2, y=-.4))
    else:
        b.add('plum', E(0, 1.42 * h, .42 * w, .15, .3, y=-.12), v=.035, lump=.01)
        b.add(c, T([(-.5 * w, 1.52 * h, -.1), (-.2 * w, 1.3 * h, -.42), (.2 * w, 1.3 * h, -.42), (.5 * w, 1.52 * h, -.1)], .12), k='knit')


def hem(b, c, w=1.0, h=1.0):
    b.add(c, T([(-1.02 * w, -1.32 * h, -.2), (0, -1.42 * h, -.3), (1.02 * w, -1.32 * h, -.2)], .16), T([(-1.0 * w, -1.32 * h, .15), (1.0 * w, -1.32 * h, .15)], .16), k='knit')


def zigzag(b, c, z, w=.95, n=9, a=.09, r=.055, y=-.5):
    b.add(c, T([(-w + 2 * w * i / (n - 1), z + (a if i % 2 else -a), y + .1 * abs(i / (n - 1) - .5)) for i in range(n)], r, raw=True), v=.03, lump=.02)


def pullover(b, c, trim, style='crew', **kw):
    w = kw.get('w', 1.0)
    h = kw.get('h', 1.0)
    sleeves(b, kw.get('sleeve', c), trim, w, kw.get('l', 1.0), kw.get('down', 1.0))
    body(b, c, w, h)
    neck(b, trim, style, w, h)
    hem(b, trim, w, h)


# ---------- flamingo bits
def beak(b, x, z, s=1, y=0, r=0, flip=False, shut=False):
    with b.at(x, z, y, r, s, flip):
        w = b.wob(.02)
        b.add('cream', T([(0, .06), (.34, .1), (.6, -.06)], .21, .16), v=.03)
        b.add('black', T([(.58, -.04), (.78, -.24), (.76, -.56)], .175, .05), v=.028, lump=.02)
        b.add('#ffb27d', T([(-.02, -.2), (.3, -.24 + w), (.56, -.38 + w)], .13, .09), v=.028)
        if not shut:
            b.add('plum', T([(.0, -.08, -.08), (.32, -.08, -.1), (.6, -.24, -.06)], .06), v=.025, lump=.01)
            b.teeth(.3, -.13, .5, -.17, 5, .06)
        b.add('maroon', E(.3, .16, .035, y=-.19, n=2), v=0)


def flamingo_head(b, x, z, s=1, y=0, flip=False, hat=True, look=.3, c='pink', r=0):
    with b.at(x, z, y, r, s, flip):
        b.add(c, E(0, 0, .46, .4, .38))
        beak(b, .34, -.06, .95)
        b.eye(-.02, .16, .21, -.3, (look + b.wob(.06), -.05))
        b.eye(.32, .22, .14, -.24, (-look, .1), .5)
        b.add('maroon', T([(-.24, .43, -.36), (.08, .32, -.44)], .05), T([(.5, .44, -.3), (.3, .35, -.4)], .045), v=.025, lump=.01)
        if hat:
            b.santahat(-.02, .36, .52, 0, -8)


def flamingo_body(b, x, z, s=1, y=0, c='pink', wing='hot', flip=False):
    with b.at(x, z, y, 0, s, flip):
        b.add(c, E(0, 0, .95, .58, .55, r=8), T([(-.6, .05), (-1.05, .3), (-1.3, .22)], .3, .1))
        b.add(wing, T([(.45, .1, -.42), (-.2, .12, -.55), (-.95, .3 + b.wob(.03), -.36)], .27, .08), T([(.3, -.12, -.44), (-.3, -.1, -.52), (-.85, .02, -.36)], .2, .06))
        b.add(wing, *[T([(-1.0, .2 + i * .1), (-1.42 - .05 * i, .16 + i * .2 + b.wob(.03, i))], .11, .05) for i in range(3)], v=.035)


def legs(b, x, z, floor, bent=True, y=0, c='orange'):
    b.add(c, T([(x, z, y), (x + .02, floor, y)], .07), T([(x - .02, floor + .04, y - .02), (x + .32, floor, y - .1)], .06, .05), T([(x, floor + .04, y), (x - .16, floor, y - .12)], .05), v=.03, lump=.02)
    b.add(c, E(x, (z + floor) / 2, .1), v=0)
    if bent:
        b.add(c, T([(x + .3, z, y), (x + .62, z - .62, y - .05), (x + .16, z - .78, y - .1)], .065), v=.03, lump=.02)


# ---------- palms
def trunk(b, x0, z0, x1, z1, bend=.3, n=11, r=.3, r2=.19, c=('brown', '#94582a')):
    pts = []
    n = max(n, round(math.hypot(x1 - x0, z1 - z0) / ((r + r2) / 2 * 1.15)))  # no gaps between the beads
    for i in range(n):
        k = i / (n - 1)
        pts.append((x0 + (x1 - x0) * k + math.sin(k * math.pi) * bend, z0 + (z1 - z0) * k, r + (r2 - r) * k))
    b.add(c[0], *[E(x, z, q * 1.12, q * .82, q) for x, z, q in pts[::2]], smooth=2)
    b.add(c[1], *[E(x, z, q * 1.12, q * .82, q) for x, z, q in pts[1::2]], smooth=2)
    return pts


def wrap(b, pts, r=.085, turns=4.5, every=.36):
    """Fairy lights wound round a trunk."""
    line = []
    for i in range(int(turns * 10)):
        k = i / (turns * 10 - 1)
        j = k * (len(pts) - 1)
        a, c = pts[int(j)], pts[min(len(pts) - 1, int(j) + 1)]
        f = j - int(j)
        x, z, q = (a[m] + (c[m] - a[m]) * f for m in range(3))
        t = k * turns * 2 * math.pi
        line.append((x + math.cos(t) * q * 1.2, z, -math.sin(t) * q * 1.2))
    b.lights(line, r=r, every=every)


def fronds(b, x, z, n=8, l=1.45, snow=True, c=('dark', 'green'), droop=.75):
    for i in range(n):
        a = math.radians(200 - 220 * i / (n - 1) + b.wob(2, i) + (9 if i % 3 == 1 else -5))
        dx, dz, dy = math.cos(a), math.sin(a), (-.55 if i % 2 else .45)
        if abs(dx) < .4:  # the ones in the middle flop towards you
            dy, dz = -1.6, -.35
        tip = (x + dx * l, z + dz * l * .62 - droop * abs(dx) - .1, dy * .8)
        mid = (x + dx * l * .55, z + dz * l * .55 + .24, dy * .5)
        rib = [(x, z, 0), mid, tip]
        side = []
        for t in np.linspace(.28, .96, 7):
            p = [(1 - t) ** 2 * u + 2 * t * (1 - t) * v + t * t * w for u, v, w in zip(rib[0], (mid[0], mid[1] + .16, mid[2]), tip)]
            q = .42 * (1 - abs(t - .5)) + .06
            side += [T([p, (p[0] + dx * .14, p[1] - q, p[2] - .12)], .09, .035), T([p, (p[0] + dx * .2, p[1] - q * .55, p[2] + .16)], .08, .035)]
        b.add(c[i % 2], T(rib, .12, .05), *side, v=.04, lump=.03, smooth=1)
        if snow:
            b.add('snow', *[E((1 - t) ** 2 * x + 2 * t * (1 - t) * mid[0] + t * t * tip[0], (1 - t) ** 2 * z + 2 * t * (1 - t) * (mid[1] + .16) + t * t * tip[1] + .1, .17 - .09 * abs(t - .4), .12, .16, y=(2 * t * (1 - t) * mid[2] + t * t * tip[2]) - .02, n=2) for t in np.linspace(.12, .86, 9)], lump=.05)
    if snow:
        b.add('snow', E(x, z + .16, .34, .22, .32))


def coconuts(b, x, z, face=False):
    b.add('#5a2f12', E(x - .19, z - .14, .19, y=-.2), E(x + .2, z - .18, .2, y=-.16))


def drift(b, x, z, w, h=.3, d=.7, y=0):
    b.add('snow', E(x, z, w, h, d, y=y), E(x - w * .55, z - h * .2, w * .5, h * .7, d * .8, y=y - .1), E(x + w * .5, z - h * .15, w * .55, h * .75, d * .8, y=y - .15), lump=.07)


# ---------- faces on things that shouldn't have faces
def face(b, x, z, s=1, y=0, mouth=True, brow=True, open_=.2):
    with b.at(x, z, y, 0, s):
        b.googly(0, .2, .26)
        if brow:
            b.brows(0, .55, .5, -.12)
        if mouth:
            b.grin(0, -.28, .62, -.1, open_=open_)
