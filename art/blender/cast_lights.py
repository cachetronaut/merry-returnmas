"""Twenty lights, ornaments and signs."""
import math

from clay import B, E, PL, T
from parts import *


def light(name, label, **kw):
    return model(name, 'light', label, **kw)


@light('bulbs', 'A string of bulbs, one is a tooth', px=860)
def _(b):
    pts = []
    for s in range(3):
        for i in range(8):
            k = i / 8
            pts.append((-7.2 + (s + k) * 4.8, .55 - 1.05 * math.sin(k * math.pi)))
    pts.append((7.2, .55))
    b.add('dark', T(pts, .075), v=.04, lump=.02)
    b.add('gold', *[E(-7.2 + s * 4.8, .6, .16) for s in range(4)], k='metal')
    line = [(x, z) for i, (x, z) in enumerate(pts) if i % 8 and i % 2]
    line = [(pts[i][0], pts[i][1]) for i in range(1, 24) if i % 8]
    for i, (x, z) in enumerate(line):
        if i == 9:
            b.add('tooth', E(x, z - .38, .2, .3, .2), lump=.06)
            b.add('dark', E(x, z - .1, .13, .12))
            continue
        b.bulb(x, z - .42, .27, 0, ('red', 'yellow', 'sky', 'hot', 'lime', 'orange', 'purple')[i % 7], b.wob(6, i))


@light('sign', 'RETURNS (ring for regret)', px=420)
def _(b):
    b.add('white', B(0, 0, 5.3, 2.3, .5, r=-2), v=.05, smooth=5)
    b.add('red', *[T(p, .1) for p in ([(-2.65, 1.2, -.2), (2.6, 1.02, -.2)], [(-2.6, -1.0, -.2), (2.68, -1.2, -.2)])], v=.04)
    b.word('RETURNS', 0, .34, .82, 'red', .115, -.34, .82, 4)
    b.word('RING FOR REGRET', 0, -.6, .4, 'dark', .055, -.32, .76, 4)


@light('sign-open', 'OPEN, unfortunately')
def _(b):
    b.add('gold', T([(-1.3, .5), (0, 1.7), (1.3, .5)], .04), v=.025)
    b.add('purple', B(0, -.12, 3.8, 2.1, .4, r=b.wob(2)), smooth=4)
    b.word('OPEN', 0, .22, .8, 'lime', .12, -.3, .96)
    b.word('SADLY', 0, -.72, .36, 'white', .05, -.28, 1.15)
    b.dots('yellow', [(-1.72 + i * .313, -.12 + s * .97) for i in range(12) for s in (-1, 1)], .07, -.24, 'glow')


@light('bulb-face', 'Not the brightest')
def _(b):
    b.add('yellow', E(0, -.4, 1.05, 1.15, 1.0), T([(0, .4), (0, 1.0)], .7, .5), k='gloss', lump=0)
    b.add('grey', *[T([(-.48, 1.05 + i * .2, -.2), (0, 1.0 + i * .2, -.5), (.48, 1.05 + i * .2, -.2)], .12) for i in range(3)], E(0, 1.3, .48, .38, .45), k='metal')
    face(b, 0, -.4, .95, -.92)


@light('ornament-face', 'Ornament who has seen things')
def _(b):
    b.add('red', E(0, -.2, 1.35, 1.32, 1.2), v=.06)
    b.add('gold', B(0, 1.2, .55, .35, .5), T(ring(12, .24, .28, 0, 1.6, 0, 400), .05), k='metal')
    b.eye(-.42, .05, .42, -1.0, (.2, .3 + b.wob(.1)), .22); b.eye(.5, .1, .36, -.98, (-.2, .3), .22)
    b.add('plum', E(.02, -.72 + b.wob(.03), .24, .32, .2, y=-1.02)); b.teeth(.02, -.5, .34, -1.2, 3, .08)
    zigzag(b, 'lime', -1.12, .7, 9, .07, .05, -.72)


@light('disco', 'Ornament from the disco years')
def _(b):
    b.add('#777a88', E(0, -.1, 1.2, y=0), v=.06)
    cols = ('white', 'sky', 'hot', 'grey', 'yellow', 'purple', 'white')
    for i in range(9):
        t = math.radians(-72 + i * 18)
        n = max(4, int(11 * math.cos(t)))
        for j in range(n):
            a = math.pi * (j + .5) / n
            x, y, z = 1.22 * math.cos(t) * math.cos(a), -1.22 * math.cos(t) * math.sin(a), 1.22 * math.sin(t) - .1
            b.add(cols[(i * 5 + j * 3 + b.p * 2) % 7], E(x, z, .145, .14, .12, y=y, n=2), v=0, k='gloss')
    b.add('gold', B(0, 1.2, .4, .3, .4), T([(0, 1.3), (0, 2.1)], .04), k='metal')
    b.santahat(-.3, 1.0, .5, -.5, 14)


@light('bell', 'Ring for regret', px=260)
def _(b):
    b.add('gold', PL([(-1.0, -.35), (-.92, .3), (-.55, .72), (0, .86), (.55, .72), (.92, .3), (1.0, -.35)], 1.4), k='metal', smooth=8)
    b.add('maroon', E(0, -.48, 1.25, .2, .9)); b.add('gold', E(0, .98 + b.wob(.05), .16, .2), k='metal')
    b.eye(-.3, .2, .22, -.72, (.2, .2)); b.eye(.32, .24, .16, -.7, (-.3, .2), .5)


@light('star-topper', 'Star, second place')
def _(b):
    b.add('gold', T([(0, -1.0), (0, -1.9)], .28, .36), k='metal'); b.add('yellow', PL(star(0, .1, 1.7, 5, .5), .7), smooth=5)
    b.googly(0, .3, .26, -.4); b.add('maroon', T([(-.34, -.26, -.42), (0, -.12 + b.wob(.02), -.46), (.36, -.28, -.42)], .06))
    b.add('sky', T([(.42, .05, -.44), (.46, -.35 + b.wob(.06), -.42)], .05, .09), k='gloss'); b.word('2', 1.0, -1.35, .7, 'red', .1, -.3)


@light('wreath', 'Wreath with opinions')
def _(b):
    for i in range(26):
        a = i / 26 * 2 * math.pi
        b.add(('dark', 'green')[i % 2], E(1.3 * math.cos(a), 1.3 * math.sin(a), .42, .3, .4, r=math.degrees(a) + 40 + b.wob(4, i)), lump=.12)
    for i, a in enumerate(range(20, 380, 45)):
        b.bulb(1.3 * math.cos(math.radians(a)), 1.3 * math.sin(math.radians(a)), .13, -.45, ('red', 'yellow', 'sky', 'hot')[i % 4])
    face(b, 0, .05, 1.0, -.1); b.bow(0, -1.35, 1.1, -.5, 'red')


@light('candy-pole', 'North Pole, FL')
def _(b):
    for i in range(16):
        b.add('red' if i % 2 else 'white', T([(-.25, -2.0 + i * .23, 0), (.25, -1.9 + i * .23, 0)], .24), v=.04)
    b.add('gold', E(0, 1.95, .45), k='metal'); b.add('snow', E(0, -2.1, 1.0, .25, .6), lump=.07)
    b.add('teal', PL([(-1.5, .95), (1.2, .95), (1.75, .5), (1.2, .05), (-1.5, .05)], .3, -.45), smooth=3)
    b.word('NORTH', -.1, .5, .46, 'white', .07, -.64, .98); b.add('hot', E(-1.2, 1.12 + b.wob(.03), .3, .16, .2, y=-.4))


@light('sign-norefunds', 'NO REFUNDS on weather')
def _(b):
    b.add('brown', T([(0, -2.1), (.05, .4)], .16, .13))
    with b.at(0, .75, -.1, 5 + b.wob(1.5)):
        b.add('yellow', PL([(-1.9, .8), (1.1, .8), (1.1, 1.2), (2.1, 0), (1.1, -1.2), (1.1, -.8), (-1.9, -.8)], .4), smooth=3)
        b.word('NO', -.3, .36, .5, 'red', .075, -.26); b.word('REFUNDS', -.3, -.4, .38, 'red', .05, -.26, 1.0, 3)
    b.add('snow', E(0, -2.1, .8, .24, .5), E(-.6, 1.6, .7, .16, .3, y=-.1), lump=.07)


@light('lantern', 'Lantern full of bug')
def _(b):
    b.add('red', B(0, -1.3, 1.9, .35, 1.3), PL([(-1.1, .95), (1.1, .95), (.35, 1.6), (-.35, 1.6)], 1.2), T(ring(12, .35, .35, 0, 1.85, -30, 210), .07), *[T([(s * .8, -1.2, -.4), (s * .8, 1.0, -.4)], .09) for s in (-1, 1)])
    b.add('#ffe9a0', B(0, -.1, 1.5, 2.1, .8), v=.05); b.add('yellow', E(0, -.2, .42, .6, .2, y=-.42), k='glow')
    w = b.wob(.1)
    b.add('black', E(.05 + w, -.1, .26, .2, .2, y=-.75), v=.03); b.add('white', E(-.15 + w, .22, .24, .12, .06, y=-.72, r=40), E(.28 + w, .22, .24, .12, .06, y=-.72, r=-40), v=.02); b.googly(.05 + w, -.08, .13, -.92)
    b.add('snow', E(0, 1.35, .8, .2, .55), lump=.07)


@light('tinsel-boa', 'Tinsel, shedding')
def _(b):
    line = curve_([(-1.8, 1.0), (-1.0, -.6), (0, .6), (1.0, -.6), (1.8, 1.0)], 90)
    for i, (x, z) in enumerate(line):
        c = ('gold', 'red', 'lime', 'sky')[i // 9 % 4]
        b.add(c, *[T([(x, z), (x + .45 * math.cos(a), z + .45 * math.sin(a), b.rnd.uniform(-.35, .2))], .06, .04) for a in [b.rnd.uniform(0, 6.3) + b.wob(.1, k) for k in range(5)]], v=.03, lump=.01, smooth=1)
    b.add('gold', *[T([(x, -1.3 - .1 * i), (x + .3, -1.25 - .1 * i + b.wob(.04))], .045) for i, x in enumerate((-.9, -.1, .7))], v=.03)


def curve_(pts, n):
    from clay import curve
    c = curve(pts, .05)
    return [(c[int(i * (len(c) - 1) / (n - 1))][0], c[int(i * (len(c) - 1) / (n - 1))][2]) for i in range(n)]


@light('siren', 'Regift siren')
def _(b):
    b.add('red', PL([(-1.05, -.7), (-1.0, .3), (-.6, .95), (0, 1.15), (.6, .95), (1.0, .3), (1.05, -.7)], 1.5), smooth=8)
    b.add('grey', B(0, -.95, 2.7, .5, 1.7)); b.googly(0, .15, .36, -.8); b.add('plum', E(0, -.42, .3, .2 + b.wob(.03), .2, y=-.8))
    b.add('yellow', *[T([(1.35 * math.cos(a), .2 + 1.35 * math.sin(a)), ((1.75 + b.wob(.12, i)) * math.cos(a), .2 + (1.75 + b.wob(.12, i)) * math.sin(a))], .09) for i, a in enumerate([math.radians(q) for q in (15, 45, 72, 108, 135, 165)])], v=.035)


@light('neon-flamingo', 'Neon, mostly working')
def _(b):
    b.add('black', B(0, 0, 3.0, 3.6, .3), smooth=4)
    b.add('hot', T([(-1.0, -.2, -.3), (-.3, .25, -.3), (.35, 0, -.3), (.75, .5, -.3), (.3, .9, -.3), (.5, 1.3, -.3), (.9, 1.2, -.3), (1.05, .85, -.3)], .085), T([(-1.0, -.2, -.3), (-.3, -.45, -.3), (.35, 0, -.3)], .085), k='glow')
    b.add('orange', T([(-.1, -.35, -.3), (-.1, -1.0, -.3)], .07), k='glow'); b.add('lime' if b.p != 1 else 'dark', T([(-.8, -1.3, -.3), (.8, -1.3, -.3)], .075), k='glow')
    b.add('grey', T([(-.8, 1.8), (-.9, 2.3)], .04), T([(.8, 1.8), (.9, 2.3)], .04)); b.eye(.52, 1.12, .12, -.4)


@light('shell-ornament', 'Seashell ornament, still occupied')
def _(b):
    b.add('blush', *[T([(0, -1.0, -.1), (1.25 * math.sin(a), -1.0 + 2.1 * math.cos(a), 0)], .16, .27) for a in [math.radians(q) for q in range(-60, 61, 20)]], v=.045)
    b.add('hot', E(0, -1.05, .5, .28, .35)); b.add('gold', T(ring(12, .2, .25, 0, 1.55, 0, 400), .05), k='metal')
    b.add('orange', T([(-.3, -1.2, -.4), (-.7, -1.7 + b.wob(.05), -.4)], .1, .06), T([(.3, -1.2, -.4), (.7, -1.7 - b.wob(.05), -.4)], .1, .06), T([(0, -1.2, -.4), (0, -1.75, -.4)], .1, .06), v=.035)
    b.add('orange', T([(-.2, -.9, -.45), (-.3, -.45, -.6)], .06), T([(.2, -.9, -.45), (.3, -.5, -.6)], .06), v=.03); b.eye(-.3, -.38, .19, -.65); b.eye(.32, -.44, .14, -.62, (-.3, .2))


@light('icicles', 'Icicles, Florida edition')
def _(b):
    b.add('snow', T([(-1.9, 1.0), (0, 1.12), (1.9, 1.0)], .35), lump=.09)
    b.add('#a9dcf5', *[T([(-1.7 + i * .48, .8), (-1.7 + i * .48 + b.wob(.02, i), .8 - l)], .19, .03) for i, l in enumerate((1.4, .8, 1.9, 1.1, 1.5, .7, 1.7, 1.0))], k='gloss')
    b.add('sky', *[E(x, z + b.wob(.12, i), .08, .13) for i, (x, z) in enumerate([(-.75, -1.45), (.7, -1.25), (-1.7, -1.1)])], E(-.7, -1.95, .7, .1, .3), k='gloss')
    b.googly(.25, 1.1, .22, -.3)


@light('holly', 'Holly, but it is gators')
def _(b):
    for s in (-1, 1):
        with b.at(s * .2, .15, 0, s * -62 + b.wob(2, s)):
            b.add('green', T([(0, 0), (0, .9), (0, 1.8)], .42, .22), T([(-.12, 1.0, -.2), (-.1, 1.95, -.25)], .16, .1), v=.045)
            b.add('white', *[T([(x, .9 + i * .24, -.3), (x * 1.6, .95 + i * .24, -.42)], .06, .02) for x in (-.2, .2) for i in range(4)], v=.02); b.eye(.12, .75, .17, -.42)
    b.add('red', E(-.28, -.15, .4, y=-.3), E(.32, -.18, .37, y=-.3), E(.02, -.68, .42, y=-.3), k='gloss')


@light('sign-hono', 'HO HO NO')
def _(b):
    b.add('green', B(0, 0, 2.9, 3.5, .4, r=3), smooth=4); b.add('snow', T([(-1.3, 1.65), (0, 1.85), (1.35, 1.72)], .26), lump=.08)
    b.word('HO', 0, .95, .82, 'white', .13, -.3); b.word('HO', 0, -.05, .82, 'white', .13, -.3); b.word('NO', .05, -1.08, .9, 'red', .16, -.32)


@light('traffic-light', 'Stop, go, ho')
def _(b):
    b.add('gold', B(0, .3, 1.5, 3.5, .9), smooth=4); b.add('grey', T([(0, -1.4), (0, -2.3)], .15))
    for i, (z, c) in enumerate(((1.35, 'red'), (.3, 'yellow'), (-.75, 'lime'))):
        b.add(c if b.p == i else {'red': '#5e0d12', 'yellow': '#6b5205', 'lime': '#24500e'}[c], E(0, z, .45, .45, .2, y=-.42), k='glow' if b.p == i else 'gloss'); b.add('black', T([(-.5, z + .1, -.5), (0, z + .52, -.75), (.5, z + .1, -.5)], .09), v=.035)
    b.santahat(-.05, 2.02, .8, 0, -5); b.add('snow', E(0, -2.35, .8, .2, .5), lump=.06)
