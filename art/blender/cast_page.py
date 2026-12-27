"""Scenery for the page itself. Not counted in the 150."""
import math

from clay import B, E, PL, T
from parts import *

RAINBOW = ('red', 'orange', 'yellow', 'lime', 'sky', 'purple', 'hot', 'teal')


@model('logo', 'page', 'Merry Returnmas', px=800)
def _(b):
    b.word('MERRY', 0, 1.2, 1.62, ('red', 'yellow', 'lime', 'orange', 'sky'), .275, 0, .98, 5, .1)
    b.word('RETURNMAS', 0, -.98, 1.42, ('lime', 'sky', 'yellow', 'red', 'white', 'purple', 'orange', 'teal', 'yellow'), .235, -.2, .9, 5, .055)
    # frosting that has slid a bit
    for i in range(5):
        u = i - 2
        b.add('snow', E(u * 1.59 - .1, 2.28 - .1 * u * u, .3, .12, .22, y=-.12), E(u * 1.59 + .22, 2.24 - .1 * u * u, .17, .15, .18, y=-.14), lump=.05)


@model('desk', 'page', 'Leopard print returns desk', px=860)
def _(b):
    b.add('tan', B(0, -.5, 10, 3.2, 1.6), smooth=5, v=.07)
    for i in range(15):
        for j in range(4):
            x, z = -4.6 + i * .66 + (.33 if j % 2 else 0) + b.rnd.uniform(-.1, .1), .35 - j * .62 + b.rnd.uniform(-.08, .08)
            if abs(x) < 4.75:
                r = b.rnd.uniform(.15, .23)
                a0 = b.rnd.uniform(0, 360)
                b.add('#3a1a08', T(ring(6, r, r * .8, x, z, a0, a0 + 250), .065, .05), v=.035, lump=.02, smooth=1)
                for o in (-.85,):
                    b.objs[-1].location.y = o
                b.add('#8a4a14', E(x, z, r * .5, r * .42, .06, y=-.84), v=0)
    b.add('hot', B(0, 1.2, 10.5, .55, 2.1), smooth=5, v=.07)
    for i in range(62):
        x = -5.05 + i * .165
        l = b.rnd.uniform(.45, .8)
        b.add(('red', 'lime', 'yellow', 'white', 'green', 'gold')[b.rnd.randrange(6)], T([(x, .95, -1.08), (x + b.rnd.uniform(-.12, .12) + b.wob(.03, i), .95 - l * .6, -1.14), (x + b.rnd.uniform(-.2, .2) + b.wob(.05, i), .95 - l, -1.05)], .07, .05), v=.035, lump=.01, smooth=1)


@model('snow', 'page', 'Snow, 84 degrees', px=860)
def _(b):
    for i in range(16):
        x = -7 + i * .93
        b.add('snow', E(x, -.1 + .22 * math.sin(i * 1.7), .95, .62 + .2 * math.sin(i * 2.3), .8, y=-.1 * (i % 3)), lump=.12, v=.08)
    b.add('snow', B(0, -.6, 14.6, 1.1, 1.2), v=.09)
    b.dots('white', [(b.rnd.uniform(-7, 7), b.rnd.uniform(-.7, .35), -1.0) for i in range(40)], .07)


@model('shoebox', 'page', 'The shoebox under the counter', px=420)
def _(b):
    b.add('hot', B(0, -.75, 3.9, 1.75, 1.9), smooth=4, v=.06)
    b.add('#2a0a18', B(0, .2, 3.5, .22, 1.5), v=.05)
    for x, z, h, r, c in ((-1.25, .75, 1.5, -13, 'white'), (-.55, .95, 1.9, 5, 'cream'), (.2, .7, 1.45, -4, 'white'), (.85, .9, 1.8, 11, 'mint'), (1.4, .6, 1.2, 21, 'cream')):
        with b.at(x, z, .1, r + b.wob(2, int(x * 10))):
            b.add(c, B(0, 0, .72, h, .14), v=.035, smooth=2)
            b.add('grey', *[T([(-.2, h * .32 - i * .19, -.1), (.2 - .1 * (i % 2), h * .32 - i * .19, -.1)], .028) for i in range(4)], v=0)
    with b.at(2.05, .1, .1, 62):
        b.add('lime', B(0, 0, 3.0, .5, 1.7), smooth=4, v=.06)
    for x, z in ((-1.6, -.3), (-1.45, -1.25), (1.6, -.35), (1.5, -1.2), (-.1, -1.45)):
        b.add('#3a1a08', T(ring(6, .17, .14, x, z, 40, 290), .055), v=.035, lump=.02)
        b.objs[-1].location.y = -.98
    b.googly(0, -.35, .3, -1.0)
    b.word('LEGAL', 0, -1.05, .5, ('yellow', 'white', 'lime', 'yellow', 'sky'), .09, -1.08, .95, 6)
    b.add('gold', T([(-1.95, .12, -.95), (-.9, -.02 + b.wob(.04), -1.05), (.3, .1, -1.05), (1.9, .06, -.95)], .1), k='metal')


@model('sock', 'page', 'The sock Flo is wearing in her mouth', px=300)
def _(b):
    b.add('white', T([(-.2, .1), (.55, .35 + b.wob(.04)), (1.2, .1), (1.5, -.7), (1.35, -1.5)], .62, .5), E(-.45, .05, .8, .72, .7), k='knit')
    for x, z, r in ((.35, .32, 72), (.95, .28, 40), (1.42, -.35, 8)):
        with b.at(x, z, 0, r):
            b.add('red', T([(-.02, -.66, -.02), (0, -.35, -.56), (0, 0, -.68), (0, .35, -.56), (.02, .66, -.02)], .13), k='knit')
    b.add('green', E(1.3, -1.6, .6, .5, .56), k='knit')
    b.add('skin', E(1.45, -1.85, .24, .22, .2, y=-.42)); b.add('white', E(1.47, -1.88, .1, .11, .06, y=-.62), v=0)
    b.add('green', T([(-.9, .75, -.2), (-1.15, .1, -.45), (-.85, -.6, -.25)], .24), k='knit')


@model('print', 'page', 'Where somebody pressed', px=200)
def _(b):
    b.add('yellow', E(0, 0, 1.25, 1.6, .42), smooth=5)
    for i in range(4):
        q = 1 - i * .235
        b.add('#d98300', T(ring(22, 1.0 * q, 1.3 * q, .04 * i, -.1 * i, -65 + i * 25, 245 + i * 25), .075), v=.03, lump=.02)
        b.objs[-1].location.y = -.44 + .02 * i


@model('pencil', 'page', "Flo's wing, with the pencil", px=300)
def _(b):
    b.add('hot', T([(2.3, -1.5), (1.3, -1.1), (.5, -.35 + b.wob(.04))], .72, .42))
    b.add('pink', *[T([(1.9 - i * .25, -1.0 + i * .12, -.5), (.5 - i * .05, -.75 + i * .33, -.6), (-.25 + i * .06, -.62 + i * .36 + b.wob(.04, i), -.5)], .25, .15) for i in range(4)])
    with b.at(-.15, .1, -.75, -44 + b.wob(4)):
        b.add('yellow', T([(0, -1.2), (0, 1.25)], .21), v=.035)
        b.add('cream', T([(0, -1.25), (0, -1.6)], .2, .08), v=.03)
        b.add('black', E(0, -1.7, .09, .14), v=0)
        b.add('grey', B(0, 1.36, .46, .24, .46), k='metal')
        b.add('hot', E(0, 1.62, .24, .26), v=.035)
        b.add('#a86d00', T([(-.12, .5, -.18), (.06, .62, -.21)], .05), T([(-.1, .1, -.18), (.08, .2, -.21)], .05), v=0)
