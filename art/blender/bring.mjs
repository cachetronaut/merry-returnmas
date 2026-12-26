// Brings every finished strip back from the Sprite and writes the one manifest that lists them all.
//   node art/blender/bring.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, copyFileSync, writeFileSync } from 'node:fs';
const here = new URL('../../', import.meta.url).pathname; const from = `${here}.tmp/clay/`; const to = `${here}public/art/`;
mkdirSync(from, { recursive: true });
const tar = execFileSync(process.env.FLY || `${process.env.HOME}/.fly/bin/fly`, ['sprites', 'exec', '-o', 'personal', '-s', 'hackmas', '--no-port-forward', '--no-stdin', '--', 'tar', 'cf', '-', '-C', '/home/sprite/clay/out', '.'], { maxBuffer: 1e8 });
execFileSync('tar', ['xf', '-', '-C', from], { input: tar });
const shelves = ['sweater', 'flamingo', 'tropical', 'gift', 'staff', 'light', 'stamp', 'page'];
const live = readFileSync(`${from}names.txt`, 'utf8').split('\n');
const all = readdirSync(from).filter((f) => f.endsWith('.json') && live.includes(f.slice(0, -5))).map((f) => JSON.parse(readFileSync(from + f))).sort((a, b) => shelves.indexOf(a.kind) - shelves.indexOf(b.kind));
for (const m of all) copyFileSync(`${from}${m.name}.webp`, `${to}${m.name}.webp`);
writeFileSync(`${to}manifest.json`, `{\n${all.map(({ name, kind, label, w, h }) => ` ${JSON.stringify(name)}: ${JSON.stringify({ kind, label, w, h })}`).join(',\n')}\n}\n`);
const count = (k) => all.filter((m) => m.kind === k).length;
console.log(shelves.map((k) => `${k} ${count(k)}`).join(', '), '| counted:', all.filter((m) => m.kind !== 'page').length, '| KB:', Math.round(all.reduce((n, m) => n + readFileSync(`${to}${m.name}.webp`).length, 0) / 1024));
