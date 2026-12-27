// Four services, four separate switches. Each one goes live by itself when its connector shows up in the Sprite's own
// list, and is a stand-in until then. One missing service never holds back the others.
//
//   use('model', 'read', { text, file, now })              -> { item, reason, giver, store, price, purchaseDate, category, policyQuote }
//   use('model', 'write', { item, reason, giver, tone, sample, invented }) -> { note, jokes: [{ text, style, groan }] }
//   use('model', 'note', { item, giver, tone, sample, invented })          -> string
//   use('box', 'upload', { folder, name, bytes })          -> { id, sha1, path }
//   use('pinecone', 'upsert', space, [{ id, text, meta }]), use('pinecone', 'query', space, text, ids) -> [{ id, score, alike, meta }]
//   use('deepgram', 'speak', text)                         -> { bytes, mime }
//
// Every answer says who gave it: { out, by: 'live' | 'standin' | 'fallback' | 'rules', at: which connector }.
// 'rules' means the model wasn't asked, because this is a visitor's own gift (see live-model.mjs).
// Only CONNECTORS=auto goes live, and only the Sprite's own service sets it. Anything else keeps everything on stand-ins. STANDIN=box,model does it for just those.
import { connection } from './gateway.mjs';
import * as openrouter from './live-model.mjs';
import * as liveBox from './live-box.mjs';
import * as livePinecone from './live-pinecone.mjs';
import * as liveDeepgram from './live-deepgram.mjs';
import * as model from './standin-model.mjs';
import * as box from './standin-box.mjs';
import * as pinecone from './standin-pinecone.mjs';
import * as deepgram from './standin-deepgram.mjs';

export const keepsPrivate = openrouter.keepsPrivate;
const names = (v) => new Set((v || '').split(',').filter(Boolean));
const held = names(process.env.STANDIN);
const broken = names(process.env.STANDIN_BREAK); // makes a stand-in fail on purpose, to prove Flo never claims success without a yes
const allHeld = process.env.CONNECTORS !== 'auto';

// understudy: if the live one fails, the stand-in does the job and Flo says so. Box and Pinecone have none on purpose:
// a file that isn't in Box isn't filed, and a gift nobody could check isn't safe to regift.
const SERVICES = {
  model: { provider: 'openrouter', live: openrouter, standin: model, understudy: true },
  box: { provider: 'box', live: liveBox, standin: box },
  pinecone: { provider: 'pinecone', live: livePinecone, standin: pinecone },
  deepgram: { provider: 'deepgram', live: liveDeepgram, standin: deepgram, understudy: true },
};
const trouble = {};
const answered = {}; // connected isn't the same as working: a service counts as live once it has really answered

const conn = async (name) => (allHeld || held.has(name) ? {} : connection(SERVICES[name].provider));

// Which copy of a service is answering: 'standin', or the live connector's own id.
export const where = async (name) => (await conn(name)).key || 'standin';

export async function use(name, job, ...args) {
  const s = SERVICES[name];
  if (name === 'model' && !args[0].invented && !openrouter.may(job, args[0])) return { out: await s.standin[job](...args), by: 'rules' };
  if (name === 'model' && !openrouter.may(job, args[0])) return { out: await s.standin[job](...args), by: 'standin' };
  const c = await conn(name);
  if (!c.live) {
    if (broken.has(name)) throw new Error(`${name} is unplugged`);
    return { out: await s.standin[job](...args), by: 'standin', at: 'standin' };
  }
  try {
    const out = await s.live[job](c, ...args);
    delete trouble[name]; answered[name] = c.key;
    return { out, by: 'live', at: c.key };
  } catch (e) {
    trouble[name] = e.budget ? 'budget' : e.credit ? 'credit' : name === 'model' && (e.status === 429 || e.status === 503 || e.name === 'TimeoutError') ? 'busy' : 'down';
    console.error(`${name} ${job} failed live:`, e.message);
    if (!s.understudy) throw e;
    return { out: await s.standin[job](...args), by: 'fallback', why: trouble[name] };
  }
}

// Sweeps up after a desk. Practice files go every time. Live gift records go if that connector is still here.
// Box is the exception: Fly's connector doesn't pass on deletions, so files she put in the real Box stay there. The page says so.
export async function forget(desk) {
  await box.forget(desk.id); await pinecone.forget(desk.id);
  const c = await conn('pinecone');
  if (c.live) await livePinecone.forget(c, desk.id, desk.gifts.filter((g) => g.in === c.key).map((g) => g.id));
}

// What the page tells people: live, connected but not tried yet, in trouble, connected but not let in yet, or a stand-in.
export async function services() {
  const out = {};
  for (const name of Object.keys(SERVICES)) {
    const c = await conn(name);
    out[name] = c.live ? trouble[name] || (answered[name] === c.key ? 'live' : 'untried') : c.waiting ? 'waiting' : 'standin';
  }
  return out;
}
