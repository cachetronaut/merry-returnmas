"""Thirty ugly sweaters (the first is Aunt Linda's). No two share a cut and a joke."""
import math

from clay import B, E, PL, T, curve
from parts import *

F = -.56  # the front of a sweater


def sweater(name, label, **kw):
    return model('sweater-' + name, 'sweater', label, **kw)


@sweater('gator', 'Gator in antlers')
def _(b):
    pullover(b, 'purple', 'lime', 'turtle')
    b.add('green', T([(-.72, -.75, F), (.1, -.62, F - .05), (.55, -.72, F - .05)], .3, .24), E(-.45, -.35, .34, .3, .3, y=F))
    b.add('white', *[T([(-.3 + i * .2, -.58, F - .28), (-.28 + i * .2, -.74, F - .32)], .06, .015) for i in range(5)], v=.02, lump=0)
    b.eye(-.6, -.02, .2, F - .12, (.4, -.1)); b.eye(-.22, .02, .15, F - .12, (-.4, .2), .5)
    b.antlers(-.4, .1, .62, F)
    zigzag(b, 'hot', -1.08); zigzag(b, 'yellow', .98, .7, 7)


@sweater('snowman', 'Snowman, already melting')
def _(b):
    pullover(b, 'blue', 'white')
    b.add('snow', E(0, -.82, .72, .26, .22, y=F), E(-.02, -.42, .44, .38, .26, y=F), E(.05, .12 + b.wob(.02), .32, .3, .26, y=F))
    b.add('orange', T([(.08, .12, F - .24), (.2, .02, F - .5), (.22, -.24, F - .52)], .09, .035), v=.025)
    b.eye(-.1, .26, .12, F - .2, (.2, .2)); b.eye(.2, .27, .085, F - .2, (-.3, .3), .5)
    b.add('black', B(.06, .46, .8, .09, .5, y=F, r=8), B(.02, .68, .46, .42, .4, y=F, r=8), v=.03)
    b.dots('snow', [(-.8, .8), (.72, .9), (-.85, .1), (.85, .3), (.8, -.35), (-.75, -.35)], .09, F + .04)


@sweater('tree', 'Tree with working lights')
def _(b):
    pullover(b, 'red', 'green', w=1.05)
    b.add('green', PL([(-.72, -1.0), (.74, -1.0), (0, -.1)], .3, F), PL([(-.58, -.5), (.6, -.5), (0, .35)], .34, F), PL([(-.42, 0), (.44, 0), (.02, .8)], .36, F), v=.035)
    b.add('brown', B(0, -1.12, .24, .26, .3, y=F))
    b.add('yellow', PL(star(.02, .92, .24), .22, F - .06, puff=False), v=.022, lump=.01)
    for i, (x, z) in enumerate([(-.42, -.82), (.05, -.76), (.45, -.84), (-.24, -.34), (.24, -.36), (-.06, .06), (.16, .3)]):
        b.bulb(x, z + b.wob(.015, i), .09, F - .26, ('yellow', 'hot', 'sky', 'orange')[i % 4])


@sweater('beard', 'The beard is attached')
def _(b):
    pullover(b, 'red', 'snow', 'vee', w=1.08)
    b.add('skin', E(0, .62, .5, .42, .3, y=F))
    b.googly(0, .76, .17, F - .26)
    b.add('snow', *[E(x, z, .24, y=F - .12) for x, z in [(-.44, .3), (.44, .3), (-.36, -.05), (0, -.1), (.36, -.05), (-.2, -.42), (.2, -.42), (0, -.76)]], lump=.09)
    b.add('snow', T([(-.4, .42, F - .32), (0, .5, F - .38), (.4, .42, F - .32)], .12), v=.03)
    b.add('red', E(0, .6, .13, y=F - .42)); b.add('maroon', E(0, .3, .16, .07, .1, y=F - .36))
    b.add('black', T([(-1, -1.0, F + .06), (1, -1.0, F + .06)], .12)); b.add('gold', B(0, -1.0, .42, .36, .22, y=F), k='metal')


@sweater('gingerbread', 'Gingerbread man, bitten')
def _(b):
    pullover(b, 'mint', 'red', l=.9)
    b.add('#b06a2c', E(0, .5, .42, .4, .2, y=F), T([(-.7, .08, F), (0, .02, F), (.4, .06, F)], .19), T([(0, .1, F), (-.34, -.86, F)], .22), T([(0, .1, F), (.36, -.86, F)], .22))
    b.add('#7a4417', *[E(.52 + .07 * i, .14 - .09 * i, .09, y=F) for i in range(3)])
    b.googly(0, .58, .14, F - .16); b.grin(0, .34, .34, F - .18, open_=.14, n=3)
    b.dots('hot', [(0, .02), (0, -.2), (0, -.42)], .075, F - .2, 'gloss')
    zigzag(b, 'white', -.92, .3, 5, .05, .035, F - .16)


@sweater('candy-canes', 'Crossed candy canes')
def _(b):
    pullover(b, 'dark', 'red', 'vee')
    for s in (-1, 1):
        line = curve([(s * -.6, -1.0), (s * .35, .35), (s * .55, .7), (s * .3, .9), (s * .08, .72)], .1)
        b.add('white', T([(p[0], p[2], F - .06 * (s + 1)) for p in line[::2]], .13))
        b.add('red', *[T([(p[0] - .1, p[2] - .06, F - .09 - .06 * (s + 1)), (p[0] + .1, p[2] + .06, F - .09 - .06 * (s + 1))], .075) for p in line[1::4]], v=.028, lump=.02)
    b.bow(0, -.25, .62, F - .25, 'gold')


@sweater('gift-wrap', 'Sweater, still wrapped')
def _(b):
    pullover(b, 'gold', 'hot', w=1.1)
    b.add('hot', T([(-1.08, -.1, F + .08), (0, -.14, F), (1.08, -.1, F + .08)], .15), T([(0, 1.2, F), (0, -1.3, F)], .15))
    b.bow(0, -.08, 1.35, F - .22, 'hot')
    b.dots('red', [(-.7, .7), (.68, .72), (-.72, -.8), (.7, -.82), (-.85, .28), (.82, .3)], .09, F + .06)
    b.add('white', B(.72, -.62, .5, .34, .1, y=F - .14, r=-14), v=.025)
    b.word('NO', .72, -.62, .22, 'red', .03, F - .22)


@sweater('cat', 'Cat who hates it')
def _(b):
    pullover(b, 'teal', 'orange')
    b.add('orange', E(0, -.1, .66, .54, .3, y=F), PL([(-.62, .1), (-.18, .32), (-.56, .82)], .28, F), PL([(.62, .1), (.18, .32), (.56, .82)], .28, F))
    b.add('#b44c06', *[T([(-.12 + .12 * i, .28, F - .28), (-.1 + .1 * i, .1, F - .32)], .035) for i in range(3)], v=.02)
    b.eye(-.24, .04, .19, F - .24, (.0, -.3), .5); b.eye(.27, .06, .14, F - .24, (.1, -.3), .5)
    b.brows(0, .3, .42, F - .36, 'maroon', .045)
    b.add('hot', E(0, -.16, .08, .06, y=F - .32)); b.add('maroon', T([(-.2, -.42, F - .26), (0, -.3, F - .3), (.2, -.42, F - .26)], .035), v=.02)
    b.add('white', *[T([(s * .3, -.2 - i * .1, F - .24), (s * .92, -.12 - i * .16 + b.wob(.02, i), F - .2)], .025, .012) for s in (-1, 1) for i in range(3)], v=.02, lump=0)
    b.santahat(.05, .36, .4, F - .06, 6)


@sweater('penguin', 'Penguin in goggles')
def _(b):
    pullover(b, 'sky', 'black', 'turtle')
    b.add('black', E(0, -.25, .56, .82, .3, y=F), T([(-.45, .1, F), (-.86, -.4 + b.wob(.05), F)], .15, .08), T([(.45, .1, F), (.88, -.3 + b.wob(.05), F)], .15, .08))
    b.add('white', E(0, -.4, .4, .6, .24, y=F - .16))
    b.add('orange', T([(0, .12, F - .3), (0, .04, F - .56)], .12, .04), E(-.22, -1.06, .2, .09, .2, y=F - .12), E(.22, -1.06, .2, .09, .2, y=F - .12))
    b.googly(0, .3, .2, F - .22)
    b.add('hot', T([(-.56, .3, F - .1), (-.42, .34, F - .3)], .07), T([(.56, .3, F - .1), (.4, .36, F - .28)], .07))


@sweater('lobster', 'Lobster, claws included')
def _(b):
    pullover(b, 'yellow', 'blue', l=.95)
    b.add('red', T([(0, .28, F - .06), (0, -.9, F - .04)], .32, .15), *[T([(-.3 + .03 * i, -.1 - i * .2, F - .1), (.3 - .03 * i, -.1 - i * .2, F - .1)], .11) for i in range(4)], *[E(x, -1.06, .18, .12, .1, y=F - .04) for x in (-.2, 0, .2)])
    for s in (-1, 1):
        w = b.wob(.04, s)
        b.add('red', T([(s * .2, .2, F - .06), (s * .62, .22, F - .12), (s * .62, .55, F - .2)], .09), E(s * .66, .78 + w, .24, .3, .18, y=F - .24), E(s * .42, .92 + w, .11, .22, .13, y=F - .26, r=s * 20))
        b.add('red', *[T([(s * .24, -.15 - i * .18, F), (s * .68, -.32 - i * .2, F - .04)], .045) for i in range(3)], v=.03)
    b.eye(-.13, .52, .13, F - .22); b.eye(.15, .54, .1, F - .22, (-.3, .1), .5)


@sweater('fireplace', 'Fireplace, lit')
def _(b):
    pullover(b, 'maroon', 'gold', w=1.08)
    for r in range(5):
        for i in range(5):
            x = -.72 + i * .36 + (.16 if r % 2 else 0)
            if abs(x) > .36 or r > 2:
                b.add('#b5482b', B(min(x, .74), -1.0 + r * .24, .32, .2, .22, y=F - .04), v=.03)
    b.add('black', B(0, -.75, .7, .62, .12, y=F))
    b.add('orange', T([(-.2, -.98, F - .14), (-.12, -.5 + b.wob(.06), F - .16)], .14, .03), T([(.16, -.98, F - .14), (.12, -.44 + b.wob(.06, 1), F - .16)], .15, .03), k='glow')
    b.add('yellow', T([(0, -.98, F - .2), (.0, -.62 + b.wob(.05, 2), F - .22)], .1, .03), k='glow')
    b.add('brown', B(0, .3, 1.75, .16, .4, y=F - .06))
    for i, c in enumerate(('green', 'hot', 'sky')):
        b.add(c, T([(-.55 + i * .5, .2, F - .28), (-.55 + i * .5, -.14, F - .3), (-.38 + i * .5, -.22, F - .32)], .1)); b.add('snow', E(-.55 + i * .5, .2, .14, .07, .12, y=F - .28))


@sweater('elf', 'Elf from the neck down')
def _(b):
    pullover(b, 'green', 'red', l=.85, down=.8)
    b.add('red', *[PL([(-.75 + i * .5, 1.18), (-.25 + i * .5, 1.18), (-.5 + i * .5, .62 + b.wob(.03, i))], .2, F - .02) for i in range(3)], v=.035)
    b.dots('gold', [(-.75 + i * .5 + .25, .56) for i in range(3)], .1, F - .1, 'metal')
    b.add('black', T([(-1.02, -.35, F + .08), (0, -.4, F), (1.02, -.35, F + .08)], .14))
    b.add('gold', *[T(p, .06, raw=True) for p in [[(-.24, -.16, F - .16), (.24, -.16, F - .16), (.24, -.6, F - .16), (-.24, -.6, F - .16), (-.24, -.16, F - .16)]]], k='metal', v=.03)
    b.add('white', *[T([(-.4 + .8 * (i % 2), -.8 - .0 * i, F), (-.1 + .8 * (i % 2), -.95, F)], .05) for i in range(2)], v=.03)
    b.add('gold', E(0, .12, .1, y=F - .1), E(0, -.04, .08, y=F - .1), k='gloss')


@sweater('star', 'A star with regrets')
def _(b):
    pullover(b, 'blue', 'yellow', 'vee')
    b.add('yellow', PL(star(0, -.2, .98, 5, .56), .4, F, puff=True), smooth=6)
    face(b, 0, -.24, .82, F - .3)
    b.dots('white', [(-.8, .75), (.8, .7), (-.85, -1.05), (.85, -1.0)], .07, F + .05)


@sweater('disco', 'Disco ornament, spins')
def _(b):
    pullover(b, 'black', 'hot', 'turtle')
    b.add('grey', E(0, -.25, .68, .68, .3, y=F))
    for i in range(7):
        for j in range(7):
            x, z = -.54 + j * .18, -.79 + i * .18
            if x * x + (z + .25) ** 2 < .36:
                b.add(('sky', 'hot', 'white', 'yellow', 'purple')[(i * 3 + j * 2 + b.p) % 5], B(x, z, .15, .15, .1, y=F - .3 * math.sqrt(1 - (x * x + (z + .25) ** 2) / .47)), v=0, k='gloss')
    b.add('gold', B(0, .5, .26, .2, .2, y=F), T([(0, .6, F), (0, 1.1, F)], .03), k='metal')
    for i, a in enumerate((30, 80, 150, 200, 330)):
        x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
        b.add('white', T([(x * .84, z * .84 - .25, F), (x * 1.0, z * .98 - .25, F)], .035), v=.02)


@sweater('tinsel', 'Entirely tinsel')
def _(b):
    pullover(b, 'red', 'gold')
    for r in range(6):
        c = ('gold', 'lime', 'hot', 'sky', 'orange', 'white')[r]
        b.add(c, *[T([(-.95 + i * .1, 1.02 - r * .4, F), (-.98 + i * .1 + b.wob(.03, i), .82 - r * .4, F - .16), (-.95 + i * .1 + b.rnd.uniform(-.08, .08) + b.wob(.05, i + r), .5 - r * .4 + b.rnd.random() * .12, F - .12)], .06, .035) for i in range(20)], v=.03, lump=.015, smooth=1)


@sweater('pompoms', 'Too many pompoms')
def _(b):
    pullover(b, 'white', 'hot', w=1.05)
    for i in range(25):
        x, z = -.8 + (i % 5) * .4 + b.rnd.uniform(-.1, .1), .85 - (i // 5) * .4 + b.rnd.uniform(-.1, .1)
        r = b.rnd.uniform(.12, .25)
        b.add(('red', 'green', 'hot', 'yellow', 'sky', 'orange', 'purple')[i % 7], E(x, z + b.wob(.02, i), r, y=F + .02 - r * .4), lump=.13)


@sweater('snowflake', 'Snowflake (one of one)')
def _(b):
    pullover(b, 'sky', 'purple', 'turtle', l=1.05)
    for i in range(6):
        with b.at(0, -.2, 0, i * 60 + b.wob(1.5)):
            b.add('white', T([(0, 0, F), (0, .9, F)], .085), T([(0, .45, F), (.24, .68, F)], .06), T([(0, .45, F), (-.24, .68, F)], .06), T([(0, .68, F), (.15, .84, F)], .05), T([(0, .68, F), (-.15, .84, F)], .05), v=.03)
    b.googly(0, -.18, .17, F - .12)


@sweater('pineapple', 'Festive pineapple')
def _(b):
    pullover(b, 'hot', 'green', 'vee', l=.7, down=.55)
    b.add('yellow', E(0, -.42, .5, .68, .32, y=F))
    b.add('#b8790c', *[T([(-.42 + .84 * k, -1.0 + i * .3, F - .16 - .2 * math.sin(k * 3.1)) for k in (0, .25, .5, .75, 1)], .03) for i in range(4)], *[T([(-.3 + i * .3, -1.0, F - .24), (-.3 + i * .3, .12, F - .24)], .03) for i in range(3)], v=.022, lump=0)
    b.add('green', *[T([(0, .16, F), (x * .4, .5, F - .05), (x * .75, .72 + b.wob(.03), F - .12)], .11, .03) for x in (-1, -.55, 0, .55, 1)], v=.03)
    b.googly(0, -.26, .16, F - .28); b.grin(0, -.66, .34, F - .3, open_=.14, n=3)


@sweater('holly', 'Holly with eyes')
def _(b):
    pullover(b, 'cream', 'dark')
    for s in (-1, 1):
        with b.at(s * .12, -.28, 0, s * -58):
            b.add('green', PL([(0, 0), (.2, .16), (.16, .34), (.34, .5), (.2, .68), (.2, .84), (0, 1.12), (-.2, .84), (-.2, .68), (-.34, .5), (-.16, .34), (-.2, .16)], .2, F), v=.03)
            b.add('dark', T([(0, .1, F - .12), (0, 1.0, F - .12)], .03), v=.02)
    b.add('red', E(-.2, -.36, .22, y=F - .14), E(.2, -.38, .2, y=F - .14), E(.02, -.68, .23, y=F - .14), k='gloss')
    b.eye(-.22, -.32, .12, F - .32); b.eye(.2, -.34, .1, F - .3, (-.3, .3)); b.eye(.02, -.64, .13, F - .34, (.0, .4))


@sweater('shark', 'Snow shark')
def _(b):
    pullover(b, 'teal', 'grey', w=1.08)
    b.add('grey', PL([(-.72, -.55), (-.3, .4), (.1, .82), (.42, .45), (.75, -.55)], .42, F), smooth=5)
    b.add('maroon', E(.02, -.42, .5, .27, .16, y=F - .22))
    b.add('white', *[PL([(-.42 + i * .17, -.18), (-.28 + i * .17, -.18), (-.35 + i * .17, -.4)], .1, F - .36, puff=False) for i in range(5)], *[PL([(-.36 + i * .17, -.66), (-.22 + i * .17, -.66), (-.29 + i * .17, -.46)], .1, F - .36, puff=False) for i in range(4)], v=.018, lump=0, smooth=1)
    b.eye(-.2, .16, .13, F - .24); b.eye(.24, .18, .1, F - .24, (-.3, .2))
    b.add('snow', E(0, -.95, .95, .2, .2, y=F), E(-.6, -.82, .3, .16, .2, y=F - .04), E(.62, -.82, .3, .16, .2, y=F - .04), lump=.07)
    b.santahat(.08, .72, .36, F, -14)


@sweater('mistletoe', 'Kiss the management')
def _(b):
    pullover(b, 'red', 'white', 'vee', l=.92)
    b.add('hot', T([(-.55, -.5, F - .1), (-.24, -.3, F - .16), (0, -.4, F - .16), (.24, -.3, F - .16), (.55, -.5, F - .1)], .16, .14), T([(-.5, -.56, F - .1), (0, -.86, F - .18), (.5, -.56, F - .1)], .18), v=.035)
    b.add('plum', T([(-.45, -.52, F - .26), (0, -.58, F - .34), (.45, -.52, F - .26)], .05), v=.02); b.teeth(0, -.54, .6, F - .36, 4, .07)
    b.add('green', *[E(x, z, .3, .12, .1, y=F, r=r) for x, z, r in [(-.32, .44, 35), (.32, .44, -35), (-.2, .24, 70), (.2, .24, -70)]], v=.03)
    b.add('white', E(-.08, .3, .1, y=F - .1), E(.1, .28, .1, y=F - .1), E(0, .16, .1, y=F - .1), k='gloss')


@sweater('two-neck', 'Sweater for two people who no longer speak')
def _(b):
    sleeves(b, 'orange', 'purple', 1.25)
    b.add('orange', PL([(-1.2, 1.3), (-.62, 1.52), (0, 1.12), (.62, 1.52), (1.2, 1.3), (1.32, -1.3), (-1.32, -1.3)], .95), k='knit', smooth=6)
    for s in (-1, 1):
        with b.at(s * .6, .02):
            neck(b, 'purple', 'turtle', .62)
    hem(b, 'purple', 1.24)
    b.add('white', T([(.04, 1.0, F), (-.1, .5, F), (.1, .1, F), (-.1, -.4, F), (.06, -1.1, F)], .06), v=.03)
    b.add('red', PL([(-.98, .1), (-.7, .3), (-.5, .12), (-.3, .3), (-.14, .06), (-.55, -.5)], .2, F)); b.add('red', PL([(.98, .1), (.7, .3), (.5, .12), (.3, .3), (.14, .06), (.55, -.5)], .2, F))
    b.eye(-.6, .02, .12, F - .16, (-.6, 0)); b.eye(.58, .02, .12, F - .16, (.6, 0))


@sweater('dog', 'Sweater for a dog, or four arms')
def _(b):
    b.add('red', T([(-1.25, 0), (1.15, .06)], .82, .74), k='knit', smooth=5)
    b.add('green', T([(-1.0, -.6, -.4), (-1.05, -1.4, -.45)], .27), T([(.85, -.55, -.4), (.9, -1.4, -.45)], .27), T([(-.6, -.6, .4), (-.62, -1.25, .4)], .27), T([(1.25, -.5, .4), (1.32, -1.22, .4)], .27), k='knit')
    b.add('white', *[T([(x - .26, z, y - .08), (x + .26, z, y - .08)], .13) for x, z, y in [(-1.05, -1.48, -.45), (.9, -1.48, -.45), (-.62, -1.32, .4), (1.32, -1.3, .4)]], k='knit')
    b.add('green', E(-1.6, .34, .5, .52, .6)); b.add('plum', E(-1.92, .44, .28, .36, .4))
    b.add('white', T([(-.62, .2, -.74), (.5, .22, -.72)], .15), E(-.7, .36, .17, y=-.72), E(-.72, .06, .17, y=-.72), E(.56, .38, .17, y=-.7), E(.58, .08, .17, y=-.7))
    zigzag(b, 'yellow', -.32, .7, 9, .07, .045, -.78)


@sweater('ohno', 'It says what you think')
def _(b):
    pullover(b, 'green', 'red', w=1.12, l=1.05)
    b.word('OH', 0, .42, .72, 'white', .1, F - .06); b.word('NO', 0, -.52, .72, 'yellow', .1, F - .06)
    b.dots('red', [(-.85, .8), (.85, .8), (-.88, -.98), (.88, -.98)], .1, F + .02)


@sweater('cardigan', "Grandpa's cardigan, with crumbs")
def _(b):
    sleeves(b, 'brown', 'gold')
    b.add('brown', PL([(-.95, 1.35), (-.5, 1.5), (-.12, .3), (-.1, -1.35), (-1.08, -1.3), (-1.05, .4)], .95), PL([(.95, 1.35), (.5, 1.5), (.12, .3), (.1, -1.35), (1.08, -1.3), (1.05, .4)], .95), k='knit', smooth=5)
    b.add('gold', T([(-.5, 1.5, -.3), (-.12, .35, -.5), (-.12, -1.3, -.5)], .11), T([(.5, 1.5, -.3), (.14, .35, -.5), (.14, -1.3, -.5)], .11), k='knit')
    b.dots('red', [(-.12, z) for z in (.15, -.3, -.75, -1.2)], .1, -.62, 'gloss')
    for s in (-1, 1):
        b.add('#5d3012', B(s * .62, -.72, .66, .56, .2, y=-.5)); b.add('gold', T([(s * .3, -.44, -.62), (s * .94, -.44, -.62)], .055))
    b.add('white', T([(-.72, -.4, -.6), (-.6, .02, -.62)], .05)); b.add('red', T([(-.72, .02, -.62), (-.42, .1, -.62), (-.36, -.08, -.62)], .05))
    b.dots('cream', [(.3, .5), (.62, .2), (.5, -.1), (.78, .62), (.42, -1.05)], .05, -.52)


@sweater('hoodie', 'Hoodie that hides from family')
def _(b):
    b.add('purple', E(0, 1.52, .78, .82, .62), k='knit', smooth=4)
    b.add('black', E(0, 1.42, .5, .56, .3, y=-.42), lump=.01)
    b.googly(0, 1.46, .16, -.66)
    pullover(b, 'purple', 'lime', 'vee')
    b.add('purple', PL([(-.62, -1.05), (.62, -1.05), (.44, -.3), (-.44, -.3)], .3, F)); b.add('lime', T([(-.62, -1.0, F - .12), (-.44, -.32, F - .12)], .05), T([(.62, -1.0, F - .12), (.44, -.32, F - .12)], .05), v=.025)
    b.add('white', T([(-.2, .82, -.6), (-.26, .2 + b.wob(.03), -.66)], .04), T([(.2, .82, -.6), (.3, .05 - b.wob(.03), -.66)], .04), v=.025)
    b.word('NOPE', 0, .02, .34, 'lime', .05, F - .04)


@sweater('tank', 'Sleeveless, for Florida')
def _(b):
    b.add('orange', PL([(-.75, 1.5), (-.42, 1.55), (-.34, .8), (.34, .8), (.42, 1.55), (.75, 1.5), (.78, .7), (1.05, .35), (1.05, -1.25), (-1.05, -1.25), (-1.05, .35), (-.78, .7)], .85), k='knit', smooth=5)
    hem(b, 'teal')
    b.add('teal', T([(-.42, 1.5, -.3), (-.34, .84, -.46), (.34, .84, -.46), (.42, 1.5, -.3)], .09), k='knit')
    b.add('yellow', E(0, -.1, .4, .4, .2, y=-.5)); b.add('yellow', *[T([(.5 * math.cos(a), -.1 + .5 * math.sin(a), -.48), (.74 * math.cos(a), -.1 + .74 * math.sin(a), -.48)], .06, .03) for a in [i * .628 + b.wob(.06) for i in range(10)]], v=.03)
    b.googly(0, -.06, .13, -.68); b.grin(0, -.3, .26, -.7, open_=.12, n=3)
    b.add('snow', *[E(x, -.95, .28, .15, .2, y=-.48) for x in (-.75, -.35, .05, .45, .8)], lump=.06)


@sweater('stretched', 'Washed once')
def _(b):
    pullover(b, 'lime', 'purple', w=.74, h=1.0, l=1.42, down=1.0)
    b.add('white', *[E(x, z, .1, .13, .1, y=F, r=b.rnd.randint(0, 90)) for x, z in [(-.4, .5), (.4, .2), (-.3, -.4), (.35, -.8), (0, .0)]])
    b.googly(0, .5, .17, F - .08); b.add('maroon', T([(-.3, .08, F - .06), (0, .2, F - .1), (.3, .08, F - .06)], .06))
    b.add('sky', T([(.4, .4, F - .1), (.42, .2 + b.wob(.05), F - .1)], .05, .085), k='gloss')


@sweater('tiny', 'Fits a doll, tag says XL', px=230)
def _(b):
    with b.at(s=.82):
        sleeves(b, 'red', 'white', 1.1, .55, .5, r=.42); body(b, 'red', 1.15, .72); neck(b, 'white', 'crew', 1.0, .72); hem(b, 'white', 1.12, .72)
        b.add('green', PL([(-.5, -.6), (.5, -.6), (0, .62)], .3, F)); b.googly(0, -.2, .15, F - .2)
        b.dots('yellow', [(0, .64), (-.3, -.5), (.3, -.5)], .09, F - .1, 'glow')
    b.add('white', T([(1.0, .7, -.3), (1.6, 1.0, -.4)], .025), v=.02); b.add('white', B(1.85, 1.12, .72, .46, .1, y=-.4, r=12 + b.wob(4))); b.word('XL', 1.85, 1.12, .3, 'red', .045, -.48)
