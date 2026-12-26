// The day's spending. Stand-ins are free; live connectors will charge themselves here.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from './paths.mjs';

const CAP = +(process.env.DAILY_CAP_USD || 1);
const FILE = path.join(DATA, 'meter.json');
let book = null;

const read = async () => {
  book ??= await readFile(FILE, 'utf8').then(JSON.parse).catch(() => ({}));
  const day = new Date().toISOString().slice(0, 10);
  if (book.day !== day) book = { day, usd: 0 };
  return book;
};
export class OverBudget extends Error {}
export async function charge(usd) {
  const b = await read();
  if (b.usd + usd > CAP) throw new OverBudget('The desk has spent its allowance for today.');
  b.usd += usd;
  if (usd) { await mkdir(DATA, { recursive: true }); await writeFile(FILE, JSON.stringify(b)); }
}
export const spent = async () => ({ usd: (await read()).usd, cap: CAP });

// Free or not, one visitor can't hold up the whole line.
const seen = new Map();
export function tooMany(key, most, ms) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const hits = (seen.get(key) || []).filter((t) => now - t < ms);
  hits.push(now);
  seen.set(key, hits);
  return hits.length > most;
}
