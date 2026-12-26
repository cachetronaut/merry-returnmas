"""The five that set the look."""
import math

from clay import B, E, PL, T
from parts import *


@model('flo', 'staff', 'Flo Mingo, returns desk', px=440)
def flo(b):
    w = b.wob(.03)
    # bulky sweater
    for s in (-1, 1):
        b.add('green', T([(s * .72, -.25), (s * 1.36, -.85), (s * 1.34, -1.72), (s * 1.12, -1.95, -.3)], .4, .3), k='knit')
        b.add('snow', *[E(s * 1.14 + .2 * math.cos(a), -1.98 + .05 * math.sin(a), .13, y=-.32 + .26 * math.sin(a), n=2) for a in [i * .7 for i in range(9)]], lump=.05)
        b.add('pink', *[T([(s * 1.12 + (i - 1) * .12, -2.05, -.34), (s * 1.12 + (i - 1) * .2, -2.42 + b.wob(.03, i), -.5)], .13, .06) for i in range(3)], v=.035)
    b.add('green', PL([(-.8, -.06), (0, .06), (.8, -.06), (1.12, -.9), (1.16, -2.5), (-1.16, -2.5), (-1.12, -.9)], 1.35), k='knit', lump=.06, smooth=8)
    b.dots('red', [(-1.0 + i * .2, -2.32, -.66 + .22 * abs(i - 5) / 5, 1) for i in range(11)], .105)
    zigzag(b, 'white', -2.08, .98, 13, .07, .05, -.68)
    zigzag(b, 'white', -.32, .72, 11, .06, .045, -.62)
    # the reindeer
    with b.at(0, -1.2, -.72, 0, .92):
        b.add('tan', T([(-.22, .42), (-.5, .72), (-.56, 1.02 + w)], .07, .045), T([(-.46, .7), (-.76, .82 + w)], .055, .04), T([(.22, .42), (.52, .74), (.6, 1.0 - w)], .07, .045), T([(.48, .72), (.8, .8 - w)], .055, .04), v=.03, lump=.02)
        b.add('brown', T([(-.38, .22), (-.74, .34)], .13, .07), T([(.38, .22), (.74, .32)], .13, .07), v=.035)
        b.add('brown', E(0, .1, .46, .48, .24), E(0, -.3, .33, .3, .27))
        b.add('tan', E(0, -.4, .34, .22, .26, y=-.1))
        b.eye(-.19, .16, .19, -.2, (.5, -.05), .36)
        b.eye(.2, .2, .24, -.2, (-.52, .05), .32)
        b.add('blue', E(.02, -.26, .2, .18, .18, y=-.32), k='gloss')
        b.add('maroon', T([(-.16, -.5, -.36), (.04, -.56, -.38), (.22, -.46, -.36)], .03), v=.02, lump=0)
        for i, (x, z, c) in enumerate([(-.57, 1.14, 'red'), (-.88, .86, 'yellow'), (.62, 1.14, 'sky'), (.92, .84, 'hot')]):
            b.bulb(x, z + b.wob(.02, i), .085, -.05, c)
    for i, (x, z, c) in enumerate([(-.86, -.86, 'yellow'), (.88, -.9, 'hot'), (-.92, -1.62, 'sky'), (.93, -1.66, 'orange')]):
        b.add(c, E(x, z, .12, y=-.62), k='glow')
        b.add('gold', E(x, z + .13, .05, y=-.62, n=2), v=0)
    # neck like an S, on purpose
    b.add('pink', T([(.15, -.1), (-.45, .16), (-.66, .56), (-.12, .84), (.36, 1.1), (.1, 1.4)], .35, .32))
    b.add('red', *[E(.02 + .5 * math.cos(a), .0 + .05 * math.sin(a), .16, y=.42 * math.sin(a) - .04, n=2) for a in [i * .55 for i in range(12)]], k='knit')
    with b.at(-.02, 1.68, 0, b.wob(1.6), 1.24):
        b.add('pink', E(0, 0, .72, .58, .55, r=6), E(-.42, -.24, .22, .18, .3))
        beak(b, .52, -.02, 1.42, -.05)
        b.eye(-.22, .2, .38, -.36, (.22 + b.wob(.05), -.18), .38)
        b.eye(.44, .3, .25, -.32, (-.3, -.2 + b.wob(.05)), .46)
        b.add('maroon', T([(-.68, .66, -.52), (-.3, .6, -.72), (.08, .36, -.72)], .1, .085), T([(.86, .74, -.44), (.56, .62, -.62), (.3, .42, -.68)], .09, .08), v=.032, lump=.03)
        b.santahat(.0, .56, 1.02, .02, -7)


@model('sweater-flamingo', 'sweater', "Aunt Linda's flamingo sweater")
def sweater_flamingo(b):
    pullover(b, 'hot', 'yellow')
    zigzag(b, 'white', -1.08)
    with b.at(-.06, -.22, -.62, 0, .74):
        b.add('orange', T([(-.1, -.2), (-.08, -1.1)], .06), T([(.12, -.2), (.3, -.62), (.0, -.72)], .055), v=.025, lump=.01)
        flamingo_body(b, 0, 0, .62)
        b.add('pink', T([(.4, .1), (.78, .32), (.44, .72), (.62, 1.12)], .15, .13))
        flamingo_head(b, .66, 1.18, .62)
    for i, (x, z, c) in enumerate([(-.72, .8, 'lime'), (.74, .62, 'sky'), (-.78, -.55, 'yellow'), (.78, -.62, 'orange')]):
        b.bulb(x, z + b.wob(.02, i), .1, -.56, c)


@model('flamingo-lawn', 'flamingo', 'Lawn flamingo, tiny hat', px=260)
def flamingo_lawn(b):
    legs(b, .0, .0, -1.65)
    flamingo_body(b, 0, .2)
    b.add('pink', T([(.62, .35), (1.12, .7), (.72, 1.2), (.5, 1.62), (.78, 2.0)], .24, .2))
    flamingo_head(b, .82, 2.05, .95)
    drift(b, .05, -1.75, .75, .2, .5)


@model('palm-snowy', 'tropical', 'Snowy palm in lights', px=340)
def palm_snowy(b):
    pts = trunk(b, .28, -2.4, -.16, 1.15, -.3, 13)
    wrap(b, pts)
    fronds(b, -.16, 1.35, 9, 1.55)
    coconuts(b, -.16, 1.25)
    drift(b, .25, -2.45, .85, .26)


@model('gift-watching', 'gift', 'A gift that watches you')
def gift_watching(b):
    b.add('teal', B(0, 0, 2.3, 1.9, 1.7, r=-3), smooth=5)
    b.add('green', B(0, 1.02, 2.55, .42, 1.85, r=-2), smooth=4)
    b.add('red', T([(.82, -.95, -.88), (.78, 1.2, -.98), (.78, 1.27, .5)], .16), v=.04)
    b.bow(.7, 1.34, 1.15, -.25, 'red')
    face(b, -.3, -.02, 1.15, -.95)
