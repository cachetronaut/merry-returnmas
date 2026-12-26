"""Render models to strips of three poses. Restartable: a finished strip is skipped unless --again.
   python render.py --kind sweater --share 0/4        python render.py flo palm-snowy --again
"""
import argparse
import importlib
import json
import os
import pathlib
import sys
import time
import zlib

here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here))
a = argparse.ArgumentParser()
a.add_argument('names', nargs='*')
a.add_argument('--kind')
a.add_argument('--share', default='0/1')
a.add_argument('--again', action='store_true')
a.add_argument('--samples', type=int, default=20)
a.add_argument('--poses', type=int, default=3)
a.add_argument('--threads', type=int, default=0)
a.add_argument('--out', default=os.path.expanduser('~/clay/out'))
a = a.parse_args()

import clay  # noqa: E402
from parts import MODELS  # noqa: E402
for f in sorted(here.glob('cast_*.py')):
    importlib.import_module(f.stem)

out = pathlib.Path(a.out)
out.mkdir(parents=True, exist_ok=True)
todo = [m for m in MODELS.values() if (not a.names or m['name'] in a.names) and (not a.kind or m['kind'] in a.kind.split(','))]
(out / 'names.txt').write_text('\n'.join(MODELS))  # so a retired model stays retired
i, n = map(int, a.share.split('/'))
bad = 0
for m in todo[i::n]:
    strip, note = out / f"{m['name']}.webp", out / f"{m['name']}.json"
    if note.exists() and strip.exists() and not a.again and json.loads(note.read_text())['poses'] >= a.poses:
        continue
    t0, c0 = time.time(), time.process_time()
    try:
        w, h = clay.shoot(m['name'], m['build'], str(strip), m['px'], a.poses, zlib.crc32(m['name'].encode()) % 997, a.samples)
    except Exception as e:  # one broken model shouldn't stop the batch
        bad += 1
        print('BROKEN', m['name'], repr(e), flush=True)
        continue
    note.write_text(json.dumps(dict(name=m['name'], kind=m['kind'], label=m['label'], w=w, h=h, poses=a.poses)))
    print(f"{m['name']:22} {w}x{h} {strip.stat().st_size // 1024:3} KB  {time.time() - t0:5.1f}s  cpu {time.process_time() - c0:5.1f}s", flush=True)
sys.stdout.flush()
os._exit(1 if bad else 0)
