"""A contact sheet: python sheet.py out.jpg [--kind k | names...]"""
import json
import os
import pathlib
import sys

from PIL import Image, ImageDraw

out = pathlib.Path(os.path.expanduser('~/clay/out'))
args = sys.argv[2:]
kind = args[1] if args[:1] == ['--kind'] else None
live = (out / 'names.txt').read_text().split()
notes = [json.loads(p.read_text()) for p in sorted(out.glob('*.json')) if p.stem in live]
notes = [n for n in notes if (n['kind'] in kind.split(',') if kind else (not args or n['name'] in args))]
cell, cols = (250, 6) if len(notes) > 6 else (400, 3)
rows = -(-len(notes) // cols)
sheet = Image.new('RGB', (cols * cell, rows * (cell + 16)), '#ff3a9c')
d = ImageDraw.Draw(sheet)
for i, n in enumerate(notes):
    im = Image.open(out / f"{n['name']}.webp").convert('RGBA').crop((0, 0, n['w'], n['h']))
    im.thumbnail((cell - 6, cell - 6))
    x, y = (i % cols) * cell, (i // cols) * (cell + 16)
    sheet.paste(im, (x + (cell - im.width) // 2, y + cell - im.height), im)
    d.text((x + 5, y + cell + 2), n['name'], fill='white')
sheet.save(sys.argv[1], quality=88)
