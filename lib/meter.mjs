// The spending limits. Money is set aside before a call goes out and corrected after, so a limit can't be passed by calls
// that overlap, time out or never report back. If the book can't be read or written, nothing gets spent.
//   MODEL_TOTAL_USD  most the model may ever spend. $0.10 unless you change it; "off" lifts it.
//   MODEL_DAILY_USD  most it may spend in a day (UTC). $1.
//   VOICE_DAILY_USD  the same for Flo's voice. $1.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from './paths.mjs';

const usd = (name, normal) => { const v = process.env[name]; if (v === 'off') return Infinity; const n = v ? Number(v) : normal; return n >= 0 ? n : 0; };
export const LIMITS = {
  model: { total: usd('MODEL_TOTAL_USD', 0.1), day: usd('MODEL_DAILY_USD', 1) },
  voice: { total: Infinity, day: usd('VOICE_DAILY_USD', 1) },
};
const FILE = path.join(DATA, 'meter.json');

export class OverBudget extends Error { budget = true; }

let line = Promise.resolve();
const inTurn = (job) => { const next = line.then(job); line = next.catch(() => {}); return next; };
async function change(job) {
  const text = await readFile(FILE, 'utf8').catch((e) => { if (e.code === 'ENOENT') return '{}'; throw e; });
  const book = JSON.parse(text);
  const day = new Date().toISOString().slice(0, 10);
  const out = job((kind) => { const b = (book[kind] ??= { total: 0, day, today: 0 }); if (b.day !== day) { b.day = day; b.today = 0; } return b; });
  await mkdir(DATA, { recursive: true });
  await writeFile(`${FILE}.new`, JSON.stringify(book)); await rename(`${FILE}.new`, FILE);
  return out;
}

// Sets the most a call could cost aside, or refuses. Call what it returns with the real cost once it's known.
export async function reserve(kind, most) {
  await inTurn(() => change((of) => {
    const b = of(kind); const cap = LIMITS[kind]; const next = Math.max(most, b.biggest || 0); // if one ever cost more than expected, expect that
    if (b.total + next > cap.total || b.today + next > cap.day) throw new OverBudget(`the ${kind} allowance is spent`);
    b.total += most; b.today += most; b.calls = (b.calls || 0) + 1;
  }));
  return (real) => inTurn(() => change((of) => { const b = of(kind); b.total = Math.max(0, b.total + real - most); b.today = Math.max(0, b.today + real - most); if (real > most) b.biggest = Math.max(real, b.biggest || 0); }));
}
export const spent = () => inTurn(() => change((of) => ({ model: { ...of('model') }, voice: { ...of('voice') } })));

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
