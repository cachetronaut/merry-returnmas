// Stand-in for Pinecone: a tiny vector index on disk. The "embedding" is a bag of ideas plus letter groups,
// so "wax melter" lands near "candle warmer" without a model.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from '../paths.mjs';

const ROOT = path.join(DATA, 'standin-pinecone');
const file = (space) => path.join(ROOT, `${path.basename(space)}.json`);

const IDEAS = {
  candle: 'candle wax scented fragrance melter melt wick diffuser', warm: 'warmer warm heated heating',
  sweater: 'sweater jumper cardigan pullover knit sweatshirt', bird: 'flamingo flamingos bird pelican parrot',
  drink: 'mug mugs cup tumbler glass glasses flask', cook: 'fryer waffle toaster griddle blender iron maker cooker',
  footwear: 'slippers slipper socks sock shoes boots', bed: 'blanket throw quilt duvet comforter',
  music: 'karaoke microphone mic speaker headphones earbuds singing', bath: 'soap bath bombs lotion towel',
  cake: 'fruitcake cake cookies fudge panettone', plant: 'cactus succulent plant palm tree', game: 'puzzle jigsaw game cards',
  time: 'clock alarm watch', yoga: 'yoga mat pilates', rain: 'umbrella raincoat poncho', fish: 'lobster fish bass trout',
  read: 'book novel cookbook bookshelf shelf', neck: 'scarf tie necktie shawl', smell: 'perfume cologne aftershave',
};
const WORDS = new Map(Object.entries(IDEAS).flatMap(([idea, words]) => words.split(' ').map((w) => [w, idea])));
const FILLER = new Set('the a an of from with and for my her his its it that this ugly christmas holiday gift new old big small set pair one'.split(' '));

export function embed(text) {
  const v = new Map();
  const add = (k, n) => v.set(k, (v.get(k) || 0) + n);
  for (const w of text.toLowerCase().match(/[a-z]+/g) || []) {
    if (FILLER.has(w)) continue;
    if (WORDS.has(w)) add(`idea:${WORDS.get(w)}`, 2);
    add(`word:${w.replace(/s$/, '')}`, 1.2);
    for (let i = 0; i + 3 <= w.length; i++) add(`tri:${w.slice(i, i + 3)}`, 0.25);
  }
  const len = Math.hypot(...v.values()) || 1;
  return new Map([...v].map(([k, n]) => [k, n / len]));
}
const dot = (a, b) => { let s = 0; for (const [k, n] of a) s += n * (b.get(k) || 0); return s; };

const load = async (space) => { try { return JSON.parse(await readFile(file(space), 'utf8')); } catch { return {}; } };

// Two gifts scoring above this count as lookalikes. The live index has another scale and measures its own.
const LOOKALIKE = 0.42;

export async function upsert(space, records) {
  const all = await load(space);
  for (const r of records) all[r.id] = { text: r.text, meta: r.meta };
  await mkdir(ROOT, { recursive: true });
  await writeFile(file(space), JSON.stringify(all));
  return { upserted: records.length };
}

export async function query(space, text) {
  const q = embed(text);
  return Object.entries(await load(space))
    .map(([id, r]) => { const score = dot(q, embed(r.text)); return { id, score, alike: score >= LOOKALIKE, meta: r.meta }; })
    .sort((a, b) => b.score - a.score);
}

export const forget = (space) => rm(file(space), { force: true });
