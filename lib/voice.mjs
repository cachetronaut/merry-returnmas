// Only lines Flo actually said can be spoken, so nobody can run up the bill reading her a novel.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { use, where } from './connectors/index.mjs';
import { DATA } from './paths.mjs';

const DIR = path.join(DATA, 'voice');
export async function say(text) {
  const id = createHash('sha256').update(text).digest('hex').slice(0, 24);
  await mkdir(DIR, { recursive: true });
  await writeFile(path.join(DIR, `${id}.txt`), text);
  return `/voice/${id}`;
}
export async function hear(id) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const here = await where('deepgram'); // each voice keeps its own tapes, so an old squawk never plays as the real thing
  const audio = path.join(DIR, `${id}.${here.replace(/\W/g, '')}.audio`);
  const kept = await readFile(audio).catch(() => null);
  if (kept) return { bytes: kept, by: here === 'standin' ? 'standin' : 'live', mime: kept.toString('latin1', 0, 4) === 'RIFF' ? 'audio/wav' : 'audio/mpeg' };
  const text = await readFile(path.join(DIR, `${id}.txt`), 'utf8').catch(() => null);
  if (!text) return null;
  const { out: spoken, by } = await use('deepgram', 'speak', text);
  if (by !== 'fallback') await writeFile(audio, spoken.bytes);
  return { ...spoken, by };
}
