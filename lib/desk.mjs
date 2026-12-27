// One visitor, one desk: a JSON file holding their people, gifts and returns. A desk starts with an invented
// family, and wipes itself (Box folder and gift memory included) a day after it was opened.
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from './paths.mjs';
import { forget, use, where } from './connectors/index.mjs';
import { addDays, findDeadline, today } from './deadline.mjs';

const DIR = path.join(DATA, 'desks');
const LIFE = 24 * 3600e3;
const file = (id) => path.join(DIR, `${id}.json`);
export const isDeskId = (id) => /^[a-f0-9]{32}$/.test(id || '');
const token = () => randomBytes(16).toString('hex');

// The Puddles of North Pole, Florida. All invented.
export const FAMILY = [
  ['Aunt Linda', 'Linda and Gary'], ['Uncle Gary', 'Linda and Gary'],
  ['Grandma Dot', 'Dot and Merle'], ['Grandpa Merle', 'Dot and Merle'],
  ['Cousin Tiffani', 'Tiffani and Chad'], ['Chad', 'Tiffani and Chad'],
  ['Brenda from Accounting', 'Brenda and Joyce'], ['Joyce', 'Brenda and Joyce'],
  ['Neighbor Carl', 'Carl'], ['Marcus', 'Marcus'], ['Sister Noelle', 'Noelle'],
];
const GIFTS = [
  { item: 'wax melter', giver: 'Brenda from Accounting' },
  { item: 'novelty toaster', giver: 'Cousin Tiffani' },
  { item: 'pickleball paddle', giver: 'Neighbor Carl' },
];

// The desk's own list is the truth, and each gift notes which memory has it. Anything missing from the memory in use
// (it was down, or Pinecone has just been connected) goes in before the next check, so no check runs on half a list.
export async function syncGifts(desk) {
  const here = await where('pinecone');
  const missing = desk.gifts.filter((g) => g.in !== here);
  if (!missing.length) return;
  const { at } = await use('pinecone', 'upsert', desk.id, missing.map((g) => ({ id: g.id, text: g.item, meta: { item: g.item, giver: g.giver || '', household: g.household || '', direction: g.direction || 'received' } })));
  for (const g of missing) g.in = at; // where they really went, in case the switch flipped just now
}
export async function rememberGift(desk, gift) {
  const household = desk.people.find((p) => p.name === gift.giver)?.household || gift.giver || null;
  const record = { ...gift, household, in: null };
  desk.gifts = [...desk.gifts.filter((g) => g.id !== record.id), record];
  await syncGifts(desk);
  return record;
}

export async function openDesk(tz) {
  const now = today(tz);
  const desk = { id: token(), calendar: token(), tz, opened: Date.now(), people: FAMILY.map(([name, household]) => ({ name, household })), gifts: [], returns: [], jokes: [], groans: {}, count: 0 };
  desk.gifts = GIFTS.map((g) => ({ id: `seed-${g.item.replace(/\W+/g, '-')}`, ...g, household: desk.people.find((p) => p.name === g.giver).household, in: null })); // remembered with the first real one
  // One return already on the books, so Flo has something to nag about from the first minute.
  const policyQuote = 'Returns within 14 days with receipt.';
  const purchaseDate = addDays(now, -8);
  desk.returns.push({
    id: 'seed-toaster', seeded: true, item: 'novelty toaster', giver: 'Cousin Tiffani', reason: 'it only toasts a picture of Chad',
    store: "Gator Bait & Appliance", price: 31, purchaseDate, category: 'other', policyQuote, at: Date.now(), done: false,
    deadline: findDeadline({ store: 'Gator Bait & Appliance', policyQuote, purchaseDate, category: 'other' }, now),
  });
  await save(desk);
  return desk;
}

export async function save(desk) {
  await mkdir(DIR, { recursive: true });
  const tmp = `${file(desk.id)}.${token().slice(0, 6)}`;
  await writeFile(tmp, JSON.stringify(desk));
  await rename(tmp, file(desk.id));
}

export async function load(id) {
  if (!isDeskId(id)) return null;
  try {
    const desk = JSON.parse(await readFile(file(id), 'utf8'));
    if (Date.now() - desk.opened < LIFE) return desk;
    await wipe(id);
  } catch { /* no such desk */ }
  return null;
}

// If the gift memory can't be reached the desk is only marked closed, and the hourly sweep tries again.
export async function wipe(id) {
  const desk = await readFile(file(id), 'utf8').then(JSON.parse).catch(() => null);
  if (!desk) return;
  try { await forget(desk); await rm(file(id), { force: true }); } catch { await save({ ...desk, opened: 0 }); }
}

export async function sweep() {
  for (const name of await readdir(DIR).catch(() => [])) if (name.endsWith('.json')) await load(name.slice(0, -5));
}

export async function byCalendar(tok) {
  if (!isDeskId(tok)) return null;
  for (const name of await readdir(DIR).catch(() => [])) {
    if (!name.endsWith('.json')) continue;
    const desk = await load(name.slice(0, -5));
    if (desk?.calendar === tok) return desk;
  }
  return null;
}

// One change at a time per desk, so two quick taps can't overwrite each other.
const lines = new Map();
export function inLine(id, job) {
  const next = (lines.get(id) || Promise.resolve()).then(job, job);
  const tail = next.catch(() => {}).finally(() => { if (lines.get(id) === tail) lines.delete(id); });
  lines.set(id, tail);
  return next;
}
