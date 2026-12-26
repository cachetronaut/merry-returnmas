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
