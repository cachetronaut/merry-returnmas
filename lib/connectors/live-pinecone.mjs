// Pinecone, for real: one small index of who gave what. Fly's gateway finds the index by name.
// All visitors share one namespace and each record carries its desk, because the free plan allows 100 namespaces and there could be more visitors than that.
import { createHash } from 'node:crypto';
import { call } from './gateway.mjs';

const INDEX = 'returnmas-gifts';
const MODEL = 'llama-text-embed-v2';
const SPACE = 'gifts';
const headers = { 'x-pinecone-api-version': '2025-10' };
const at = `/indexes/${INDEX}`;
const post = async (conn, path, json) => (await call(conn, path, { json, headers })).json();
const deskOf = (space) => createHash('sha256').update(space).digest('hex').slice(0, 24); // a desk's own id is its key, so it never leaves

const vectors = new Map();
async function embed(conn, texts) {
  const need = [...new Set(texts)].filter((t) => !vectors.has(t));
  if (need.length) {
    if (vectors.size > 2000) vectors.clear();
    const { data } = await post(conn, '/embed', { model: MODEL, inputs: need.map((text) => ({ text })), parameters: { input_type: 'passage', truncate: 'END', dimension: 1024 } });
    if (data?.length !== need.length || data.some((d) => d.values?.length !== 1024)) throw new Error('Pinecone sent back the wrong numbers');
    need.forEach((t, i) => vectors.set(t, data[i].values));
  }
  return texts.map((t) => vectors.get(t));
}
const alikeness = (a, b) => { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; } return s / Math.sqrt(x * y); };

// How close is "practically the same present"? Every index has its own scale, so measure it on pairs we already know the answer to.
const SAME = [['candle warmer', 'wax melter'], ['ugly sweater', 'christmas jumper'], ['coffee mug', 'travel tumbler'], ['fuzzy slippers', 'wool socks'], ['air fryer', 'toaster oven'], ['fleece blanket', 'throw quilt'], ['jigsaw puzzle', 'board game'], ['wireless headphones', 'earbuds']];
const DIFFERENT = [['candle warmer', 'novelty toaster'], ['flamingo sweater', 'pickleball paddle'], ['cactus', 'wax melter'], ['jeans', 'pickleball paddle'], ['jigsaw puzzle', 'novelty toaster'], ['umbrella', 'wax melter'], ['boomerang', 'fruitcake'], ['alarm clock', 'slippers']];
export function drawLine(same, different) {
  const all = [...same, ...different].sort((a, b) => a - b); let best = { wrong: Infinity };
  for (let i = 1; i < all.length; i++) {
    const line = (all[i - 1] + all[i]) / 2;
    // Missing a lookalike hands somebody back their own present, so that counts double.
    const wrong = 2 * same.filter((s) => s < line).length + different.filter((s) => s >= line).length;
    const gap = all[i] - all[i - 1];
    if (wrong < best.wrong || (wrong === best.wrong && gap > best.gap)) best = { wrong, line, gap };
  }
  if (best.wrong > 3) throw new Error("Pinecone can't tell our practice gifts apart");
  return best.line;
}

const ready = new Map();
async function open(conn) {
  const look = async () => (await call(conn, at, { method: 'GET', headers })).json();
  let index = await look().catch((e) => { if (e.status === 404) return null; throw e; });
  if (!index) await post(conn, '/indexes', { name: INDEX, dimension: 1024, metric: 'cosine', spec: { serverless: { cloud: 'aws', region: 'us-east-1' } } }).catch((e) => { if (e.status !== 409) throw e; });
  for (let i = 0; !index?.status?.ready; i++) { if (i > 15) throw new Error('the gift index is still being built'); await new Promise((r) => setTimeout(r, 1000)); index = await look(); }
  if (index.dimension !== 1024) throw new Error(`there is already a different index called ${INDEX}`);
  const pairs = [...SAME, ...DIFFERENT]; const v = await embed(conn, pairs.flat());
  const scores = pairs.map((_, i) => alikeness(v[i * 2], v[i * 2 + 1]));
  return { line: drawLine(scores.slice(0, SAME.length), scores.slice(SAME.length)) };
}
const opened = (conn) => { if (!ready.has(conn.key)) ready.set(conn.key, open(conn).catch((e) => { ready.delete(conn.key); throw e; })); return ready.get(conn.key); };

export async function upsert(conn, space, records) {
  await opened(conn);
  const desk = deskOf(space); const v = await embed(conn, records.map((r) => r.text));
  const got = await post(conn, `${at}/vectors/upsert`, { namespace: SPACE, vectors: records.map((r, i) => ({ id: `${desk}-${r.id}`, values: v[i], metadata: { ...r.meta, desk, gift: r.id } })) });
  if (got.upsertedCount !== records.length) throw new Error('Pinecone did not confirm the gift');
  return { upserted: got.upsertedCount };
}

// ids: every gift that must be in the answer. Pinecone takes a moment to notice new records, and a check that missed one is no check.
export async function query(conn, space, text, ids) {
  const { line } = await opened(conn); const [vector] = await embed(conn, [text]);
  let lost;
  for (let i = 0; i < 6; i++) {
    const { matches = [] } = await post(conn, `${at}/query`, { namespace: SPACE, vector, topK: Math.min(1000, ids.length + 20), includeMetadata: true, filter: { desk: { $eq: deskOf(space) } } });
    const out = matches.map((m) => ({ id: m.metadata.gift, score: m.score, alike: m.score >= line, meta: m.metadata }));
    lost = ids.filter((id) => !out.some((m) => m.id === id));
    if (!lost.length) return out;
    await new Promise((r) => setTimeout(r, 700));
  }
  throw Object.assign(new Error("Pinecone hasn't caught up with the newest gifts"), { lost });
}

export async function forget(conn, space, ids) {
  if (ids.length) await post(conn, `${at}/vectors/delete`, { namespace: SPACE, ids: ids.map((id) => `${deskOf(space)}-${id}`) });
}
