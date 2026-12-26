// Stand-in for Box: a folder on disk. It writes, reads back, and only then confirms.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from '../paths.mjs';

const ROOT = path.join(DATA, 'standin-box');

export async function upload({ folder, name, bytes }) {
  const dir = path.join(ROOT, path.basename(folder));
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, path.basename(name));
  await writeFile(file, bytes);
  const sha1 = createHash('sha1').update(await readFile(file)).digest('hex');
  return { id: String(parseInt(sha1.slice(0, 12), 16)), sha1, path: `Merry Returnmas/${path.basename(folder)}/${path.basename(name)}` };
}

export const forget = (folder) => rm(path.join(ROOT, path.basename(folder)), { recursive: true, force: true });
