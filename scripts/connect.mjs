// Connecting the four services through the fly tool's own sign-in, so nobody has to sign in to Fly's website.
//   node scripts/connect.mjs list              what's connected, and what each one may do
//   node scripts/connect.mjs box-link          a fresh Box approval link. Private: whoever approves it connects THEIR Box here
//   node scripts/connect.mjs key deepgram      asks for a key without showing it, and hands it straight to Fly
//   node scripts/connect.mjs key deepgram < f  the same, with the key read from a file
//   node scripts/connect.mjs limit             after a Box approval: lets in "hackmas" only, and only the calls Flo makes
// A key is never printed, saved, or put on a command line (where other programs could see it).
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { UPLOAD_PATHS } from '../lib/connectors/live-box.mjs';
import { CHAT } from '../lib/connectors/live-model.mjs';

const FLY = process.env.FLY || path.join(os.homedir(), '.fly/bin/fly');
const ONLY = 'hackmas';
// Everything Flo calls. Fly refuses the rest. Box: make a folder and add a file. No listing, reading, changing or deleting.
const MAY = {
  box: ['/2.0/folders', ...UPLOAD_PATHS],
  pinecone: ['/embed', '/indexes', '/indexes/returnmas-gifts', '/indexes/returnmas-gifts/*'],
  deepgram: ['/v1/speak*'],
  openrouter: [CHAT],
};
const policy = (provider) => ({ name_prefix: ONLY, allowed_endpoints: MAY[provider] });

// Anything sent goes in through a pipe, never on the command line.
function fly(where, { method = 'GET', send } = {}) {
  return new Promise((ok, no) => {
    const p = spawn(FLY, ['sprites', 'api', '-o', 'personal', where, ...(method !== 'GET' ? ['-X', method] : []), ...(send ? ['-H', 'content-type: application/json', '-d', '@-'] : [])], { stdio: ['pipe', 'pipe', 'ignore'] });
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('error', no); p.stdin.on('error', () => {});
    p.on('close', (code) => { let d = null; try { d = JSON.parse(out.slice(out.indexOf('{'))); } catch { /* not an answer */ } if (code || (!d && method !== 'DELETE')) no(new Error(`Fly said no: ${d?.error || d?.message || `code ${code}`}`)); else ok(d); });
    p.stdin.end(send ? JSON.stringify(send) : '');
  });
}
const connections = async () => (await fly('/v1/oauth/connections')).connections;
const show = (c) => { const p = c.access_policy || {}; console.log(`${c.provider}: ${p.allow_all ? 'EVERY Sprite' : p.name_prefix ? `Sprites named ${p.name_prefix}*` : 'no Sprite'}, ${p.allowed_endpoints?.length ? `may call ${p.allowed_endpoints.join(' ')}` : 'any call'}`); };

async function secret(what) {
  if (!process.stdin.isTTY) { let s = ''; for await (const d of process.stdin) s += d; return s.trim(); }
  process.stdout.write(`Paste the ${what} key and press Return. Nothing will show. `);
  process.stdin.setRawMode(true); process.stdin.setEncoding('utf8');
  let s = '';
  try {
    for await (const d of process.stdin) for (const ch of d) {
      if (ch === '\u0003') { console.log('\nStopped. Nothing was sent.'); process.exit(1); }
      if (ch === '\r' || ch === '\n') return s.trim();
      s = ch === '\u007f' ? s.slice(0, -1) : s + ch;
    }
  } finally { process.stdin.setRawMode(false); process.stdin.pause(); console.log(); }
  return s.trim();
}

const [job, provider] = process.argv.slice(2);
try {
  if (job === 'list') { const all = await connections(); all.forEach(show); if (!all.length) console.log('Nothing is connected yet.'); } else if (job === 'box-link') {
    console.log((await fly('/v1/oauth/box/authorize')).authorize_url);
  } else if (job === 'limit') {
    const mine = (await connections()).filter((c) => MAY[c.provider]);
    for (const c of mine) show((await fly(`/v1/oauth/connections/${c.id}`, { method: 'PUT', send: { access_policy: policy(c.provider) } })).connection);
    if (!mine.length) console.log('Nothing to limit yet.');
  } else if (job === 'key' && ['pinecone', 'deepgram', 'openrouter'].includes(provider)) {
    const had = (await connections()).filter((c) => c.provider === provider);
    if (had.some((c) => c.connection_type !== 'provisioned')) throw new Error(`${provider} is already connected. I left it alone.`);
    const api_key = await secret(provider);
    if (!/^[\x21-\x7e]{20,300}$/.test(api_key) || (provider === 'openrouter') !== api_key.startsWith('sk-or-')) throw new Error(`that doesn't look like a ${provider} key. Nothing was sent.`);
    show((await fly('/v1/oauth/connections/api_key', { method: 'POST', send: { provider, api_key, access_policy: policy(provider) } })).connection);
    // Your own key takes over from the Fly-managed one. Fly refuses to remove that one if it still holds credit.
    for (const c of had) await fly(`/v1/oauth/connections/${c.id}`, { method: 'DELETE' }).catch((e) => console.log(`The Fly-managed one is still there: ${e.message}`));
    console.log('Connected. Flo picks it up by herself within a minute.');
  } else console.log('list, box-link, limit, or key pinecone|deepgram|openrouter');
} catch (e) { console.error(e.message); process.exitCode = 1; }
