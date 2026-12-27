// Box, for real. This file can do exactly two things: make one folder called "Merry Returnmas", and add new files to it.
// It has no way to list, open, change or delete anything, in that folder or anywhere else in the account.
// scripts/connect.mjs tells Fly's gateway to refuse everything else too.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATA } from '../paths.mjs';
import { call, callAt } from './gateway.mjs';

export const FOLDER = 'Merry Returnmas';
export const UPLOAD_PATHS = ['/upload/api/2.0/files/content', '/upload/2.0/files/content', '/upload/files/content'];
const NOTE = path.join(DATA, 'box-folder.json');

// She only ever uses a folder she made herself. If the name is taken, that folder is somebody else's: leave it alone and make one with the next number.
async function makeFolder(conn) {
  for (let n = 1; n <= 9; n++) {
    const name = n === 1 ? FOLDER : `${FOLDER} ${n}`;
    try {
      const made = await (await call(conn, '/2.0/folders', { json: { name, parent: { id: '0' } } })).json();
      if (!/^\d+$/.test(made.id || '')) throw new Error('Box made a folder without an id');
      const mine = { key: conn.key, id: made.id, name };
      await mkdir(DATA, { recursive: true });
      await writeFile(NOTE, JSON.stringify(mine));
      return mine;
    } catch (e) { if (e.status !== 409 || !e.body.includes('item_name_in_use')) throw e; }
  }
  throw new Error('every folder name is taken');
}
let making = null;
async function myFolder(conn) {
  const mine = await readFile(NOTE, 'utf8').then(JSON.parse).catch(() => null);
  return mine?.key === conn.key ? mine : (making ??= makeFolder(conn).finally(() => { making = null; }));
}

export async function upload(conn, { name, bytes }) {
  const folder = await myFolder(conn);
  const form = () => {
    const f = new FormData(); // Box wants the details before the file
    f.append('attributes', JSON.stringify({ name, parent: { id: folder.id } }));
    f.append('file', new Blob([bytes]), name);
    return { body: f, ms: 30e3 };
  };
  const got = (await (await callAt(conn, /^\/upload\/[\w./-]*files\/content/, UPLOAD_PATHS, form)).json()).entries?.[0];
  if (!got?.id || got.parent?.id !== folder.id) throw new Error('Box did not say where it put the file');
  return { id: got.id, sha1: got.sha1, path: `${folder.name}/${name}` };
}
