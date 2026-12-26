"""Twenty stamps, stickers and pieces of fake button."""
import math

from clay import B, E, PL, T
from parts import *


def bit(name, label, **kw):
    kw.setdefault('px', 280)
    return model(name, 'stamp', label, **kw)


def burst(b, c, r, n=14, inner=.76, d=.35, y=0, x=0, z=0):
    b.add(c, PL(star(x, z, r, n, inner), d, y), smooth=2)


@bit('stamp-filed', 'FILED, apparently')
def _(b):
    with b.at(0, 0, 0, 9):
        b.add('green', *[T(p, .13, raw=True) for p in ([(-1.9, .85), (1.9, .85), (1.9, -.85), (-1.9, -.85), (-1.9, .85)],)], v=.04); b.word('FILED', 0, 0, .86, 'green', .14, -.05, .82)


@bit('stamper', 'Rubber stamp, heavy sigh')
def _(b):
    b.add('red', E(0, 1.45, .55, .5, .5), T([(0, 1.3), (0, .2)], .26, .34)); b.add('brown', B(0, -.35, 2.3, .75, 1.3), smooth=4); b.add('black', B(0, -.85, 2.2, .25, 1.2)); b.googly(0, -.25, .24, -.7); b.add('purple', E(0, -1.25 + b.wob(.02), 1.45, .1, .8), E(1.4, -1.35, .2, .07, .15)); b.brows(0, .1, .42, -.8, 'black', .055, -1)


@bit('sticker-nope', 'NOPE')
def _(b):
    b.add('red', E(0, 0, 1.6, 1.45, .25)); b.add('white', T(ring(24, 1.4, 1.25, 0, 0, 0, 375), .06), v=.035); b.objs[-1].location.y = -.2; b.word('NOPE', 0, .05, .78, 'white', .13, -.3, .84); b.add('snow', E(.9, 1.15, .55, .2, .2, y=-.15, r=-30), lump=.06)


@bit('burst-wow', 'WOW, a value')
def _(b):
    burst(b, 'orange', 1.95, 14, .72); burst(b, 'yellow', 1.55, 14, .78, .4, -.12); b.word('WOW', 0, .05, .84, 'red', .115, -.42, 1.12)


@bit('ticket-machine', 'Now serving nobody')
def _(b):
    b.add('red', E(0, .75, 1.2, 1.0, .75), B(0, -.35, 2.0, 1.9, 1.3), smooth=5); b.add('black', B(0, -.55, 1.2, .22, .3, y=-.68)); b.add('white', B(0, -1.2, .85, 1.2, .1, y=-.9, r=b.wob(3))); b.word('97', 0, -1.2, .5, 'black', .07, -1.0); b.googly(0, .75, .32, -.75)


@bit('big-red-button', 'Big red button, no wires')
def _(b):
    b.add('yellow', B(0, -.75, 3.2, 1.0, 2.0), smooth=5); b.add('black', *[T([(-1.4 + i * .6, -1.1, -1.02), (-1.1 + i * .6, -.45, -1.04)], .1) for i in range(5)], v=.04); b.add('grey', E(0, -.15, 1.25, .28, .85), k='metal'); b.add('red', E(0, .3 - b.p * .05, 1.05, .72, .75), v=.05); b.googly(0, .45 - b.p * .05, .22, -.68)


@bit('horn', 'Honk')
def _(b):
    b.add('gold', T([(-.6, 0), (.4, .05), (1.0, .1), (1.45, .15)], .22, .5), E(1.65, .16, .25, .85, .8), T([(-.6, 0), (-.9, .5), (-.4, .75), (-.1, .35), (-.4, .0)], .12), k='metal'); b.add('plum', E(1.8, .16, .12, .62, .58, y=-.1)); b.add('black', E(-1.4 + b.wob(.06), -.05, .62 + b.wob(.06), .52, .5), T([(-1.0, 0), (-.6, 0)], .2)); b.eye(.35, .5, .22, -.35); b.eye(.8, .6, .15, -.42, (-.3, .2)); b.add('red', *[T([(2.15, .16 + d), (2.5 + b.wob(.1), .16 + d * 1.5)], .06) for d in (-.6, 0, .6)], v=.035)


@bit('melted-button', 'Button, melted')
def _(b):
    b.add('hot', B(0, .5, 3.2, 1.0, .8), T([(-1.2, .3, -.2), (-1.25, -.9 + b.wob(.06), -.25)], .28, .18), T([(-.35, .2, -.2), (-.35, -.4 - b.wob(.05), -.25)], .25, .2), T([(.5, .2, -.2), (.55, -1.2 + b.wob(.05), -.25)], .3, .17), T([(1.25, .3, -.2), (1.25, -.6, -.25)], .24, .16), E(.2, -1.55, 1.5, .18, .6), E(-1.25, -1.45, .5, .14, .4), smooth=5); b.word('CLICK', 0, .52, .52, 'white', .085, -.45, .92)


@bit('lever', 'Lever, attached to nothing')
def _(b):
    b.add('teal', B(0, -1.0, 2.2, 1.3, 1.3), smooth=5); b.add('black', B(0, -.38, 1.4, .1, .4))
    with b.at(0, -.6, -.1, (-26, 0, 26)[b.p] * .5 + 12):
        b.add('grey', T([(0, 0), (0, 1.9)], .11), k='metal'); b.add('red', E(0, 2.1, .42))
    b.googly(0, -1.0, .27, -.66); b.add('yellow', *[E(x, -1.45, .09, y=-.65) for x in (-.8, .8)], v=0)


@bit('skip-ad', 'Skip ad (there is no ad)')
def _(b):
    b.add('black', B(0, 0, 3.4, 1.5, .4), smooth=4); b.word('SKIP', -.5, .02, .6, 'white', .09, -.26, .9); b.add('yellow', PL([(.85, .42), (1.35, 0), (.85, -.42)], .2, -.28 + b.wob(.05)), T([(1.45, .42, -.28), (1.45, -.42, -.28)], .08), v=.035); b.eye(-1.55, .75, .18, -.2); b.eye(-1.2, .8, .13, -.2, (-.3, .2))


@bit('undo', 'Undo Christmas')
def _(b):
    b.add('sky', T([(-1.0, .45), (-.4, 1.2), (.7, 1.15), (1.3, .2), (.95, -.8), (.0, -1.2), (-.8, -.95)], .32, .26)); b.add('sky', PL([(-1.75, .55), (-.45, .9), (-.9, -.5)], .5)); b.add('red', E(.1, .0, .55, y=-.05)); b.add('gold', B(.1, .6, .24, .16, .2), k='metal'); b.add('black', T([(-.35, -.42, -.55), (.55, .42 + b.wob(.03), -.55)], .07), T([(.55, -.42, -.55), (-.35, .42, -.55)], .07), v=.035)


@bit('manager-bell', 'Speak to manager (he is a snowman)')
def _(b):
    b.add('snow', E(0, -.9, 1.15, .55, .8), E(0, .1, .72, .66, .6), lump=.08); b.add('orange', T([(.05, .1, -.5), (.15, .0 + b.wob(.03), -1.0)], .11, .03)); b.googly(0, .3, .19, -.52); b.add('red', PL([(-.13, -.45), (.13, -.45), (.2, -1.1), (0, -1.3), (-.2, -1.1)], .15, -.8)); b.add('black', T([(-.65, .75), (.65, .75)], .1), B(0, 1.1, .8, .65, .6)); b.add('white', B(0, -1.55, 2.9, .6, .3, y=-.6)); b.word('MANAGER', 0, -1.55, .36, 'black', .042, -.8, 1.04, 3)


@bit('tag-sale', 'SALE (was free)')
def _(b):
    with b.at(0, 0, 0, -12 + b.wob(3)):
        b.add('red', PL([(-1.9, 0), (-1.2, .9), (1.8, .9), (1.8, -.9), (-1.2, -.9)], .4), smooth=3); b.add('plum', E(-1.35, 0, .17, y=-.2)); b.word('SALE', .35, 0, .8, 'yellow', .13, -.28, .86); b.add('white', T([(-1.35, 0, -.2), (-1.9, .6), (-2.1, 1.3)], .04), v=.025)


@bit('percent', '110% off')
def _(b):
    burst(b, 'lime', 1.8, 18, .86); b.word('110%', 0, .28, .74, 'red', .12, -.3, .86); b.word('OFF', 0, -.72, .5, 'purple', .085, -.3)


@bit('thumbs-down', 'Customer feedback')
def _(b):
    with b.at(0, 0, 0, b.wob(3)):
        b.add('skin', B(0, .35, 1.5, 1.5, 1.0), T([(-.35, -.1), (-.45, -.9), (-.3, -1.6)], .33, .27), smooth=4); b.add('#e08a5c', *[T([(.1, .85 - i * .36, -.5), (.8, .85 - i * .36, -.5)], .2) for i in range(4)], v=.04); b.add('red', B(-.05, 1.45, 1.6, .6, 1.15)); b.add('snow', T([(-.8, 1.1, -.2), (.75, 1.1, -.2)], .23), lump=.08); b.googly(-.45, .55, .2, -.5)


@bit('broken-heart', 'It is not you, it is the sweater')
def _(b):
    for s in (-1, 1):
        with b.at(s * (.16 + b.wob(.03)), 0, 0, s * -7):
            b.add('hot', PL([(0, .7), (s * .5, 1.25), (s * 1.2, 1.1), (s * 1.5, .4), (s * 1.0, -.5), (0, -1.5), (s * .25, -.8), (-s * .1, -.2), (s * .28, .25)], .75), smooth=4)
    b.eye(-.75, .4, .24, -.4); b.eye(.75, .45, .18, -.4, (-.3, .1)); b.add('white', B(0, -.35, .85, .24, .1, y=-.45, r=20), v=.03); b.add('sky', T([(-.8, .05, -.42), (-.85, -.4 + b.wob(.05), -.42)], .05, .1), k='gloss')


@bit('tag-fake', 'fake!')
def _(b):
    b.add('white', B(0, 0, 3.0, 1.4, .35, r=4), smooth=4); b.word('FAKE!', 0, 0, .7, 'red', .11, -.24, .82); b.add('grey', T([(-1.3, .6), (-1.6, 1.2), (-1.0, 1.5 + b.wob(.04))], .04), v=.025)


@bit('tag-works', 'This one works!')
def _(b):
    b.add('yellow', B(0, 0, 3.8, 2.0, .35, r=-4), smooth=4); b.word('THIS ONE', 0, .45, .42, 'dark', .055, -.22, .92, 3); b.word('WORKS!', .05, -.36, .6, 'red', .08, -.22, .92, 3); b.dots('red', [(-1.72, .88 + b.wob(.03)), (1.72, .72), (-1.7, -.72), (1.72, -.86)], .12, -.18)


@bit('coin-slot', 'Insert apology')
def _(b):
    b.add('purple', B(0, -.1, 2.3, 3.0, .9), smooth=5); b.add('gold', B(0, .55, 1.1, 1.0, .25, y=-.45), k='metal'); b.add('black', B(0, .55, .16, .7, .3, y=-.52), v=.03); b.add('yellow', E(.05, .75 + b.wob(.1), .1, .5, .5, y=-.95), k='metal'); b.googly(0, -.5, .24, -.48); b.add('plum', E(0, -1.1, .5, .22, .2, y=-.42)); b.teeth(0, -.95, .7, -.6, 4, .1)


@bit('unplugged', 'The problem')
def _(b):
    b.add('white', B(.9, .6, 1.5, 2.0, .35), smooth=4); b.eye(.65, .95, .2, -.2); b.eye(1.2, .98, .15, -.2, (-.3, .1)); b.add('black', E(.92, .35, .2, .22 + b.wob(.04), .1, y=-.18))
    b.add('lime', B(-.7, -.6 + b.wob(.05), .85, .7, .6, r=-25), T([(-1.0, -.75), (-1.7, -1.2), (-.8, -1.75), (.6, -1.4), (1.5, -1.85)], .11)); b.add('gold', T([(-.38, -.35 + b.wob(.05), -.1), (.0, -.15 + b.wob(.05), -.1)], .06), T([(-.25, -.62 + b.wob(.05), -.1), (.12, -.42 + b.wob(.05), -.1)], .06), k='metal', v=.03)
