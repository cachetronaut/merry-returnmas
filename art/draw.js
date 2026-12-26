// The page's own clay: panels, buttons, tinsel and wallpaper. They stretch to fit words, so they stay flat pictures.
// Everything with a face is a Blender model, in art/blender.
const PINK = '#ff83bd', HOT = '#ff2f92', GREEN = '#1fa34a', DARKGREEN = '#0f6b30', RED = '#e0202f', SNOW = '#dbe7f4', YELLOW = '#ffce1f', BROWN = '#8a5a34', TEAL = '#17b5b0', PURPLE = '#8a3ffc', ORANGE = '#ff8a1c';
const RAINBOW = [RED, ORANGE, YELLOW, GREEN, TEAL, '#2f7bff', PURPLE, HOT];

const SPRITES = {};
// Clay for the page itself: slabs that stretch, and wallpaper that tiles.
const slab = (c, s = 14) => ({ w: 700, h: 700, still: true, draw: () => P('M34 32 C190 18 480 38 668 30 C684 200 662 470 670 668 C500 684 210 662 32 672 C16 480 40 220 34 32 Z', c, s) });
const bar = (c, s = 13) => ({ w: 760, h: 200, still: true, draw: () => P('M30 32 C200 18 560 36 730 28 C744 70 738 130 728 172 C540 184 220 166 32 174 C18 130 20 74 30 32 Z', c, s) });
Object.assign(SPRITES, {
  'slab-green': slab(GREEN), 'slab-pink': slab('#ff86c0'), 'slab-paper': slab('#efe9d6', 9), 'slab-white': slab('#e4e6ea', 11), 'slab-teal': slab('#7fe3dc'),
  'bar-red': bar(RED), 'bar-green': bar(GREEN), 'bar-yellow': bar(YELLOW, 10), 'bar-teal': bar('#4fd3ca'), 'bar-white': bar('#e4e6ea', 10),
  tinsel: { w: 600, h: 90, still: true, draw: () => Array.from({ length: 34 }, (_, i) => T(`M${i * 20 - 30} 14 C${i * 20 - 40} 40 ${i * 20 - 14} 48 ${i * 20 - 26 + ((i % 30) % 3) * 4} ${62 + (((i % 30) * 7) % 16)}`, 13, ['#f3f3ff', RED, GREEN, '#ffd21f', HOT][i % 5], 4)).join('') + T('M-20 12 L620 12', 20, RED, 6) },
});
SPRITES.wall = { w: 600, h: 600, still: true, draw: () => smears('#f5228c') };
