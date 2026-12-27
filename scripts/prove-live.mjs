// The third part of the proof: the four switches and the live code, against a pretend gateway (see pretend-gateway.mjs).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pretendGateway } from './pretend-gateway.mjs';

export async function proveLive(open, visitor, show, head) {
  const g = await pretendGateway();
  try {
    const env = { CONNECTORS: 'auto', GATEWAY: g.url, GATEWAY_FRESH_MS: '-1' };
    const base = await open(8193, env); const v = visitor(base);
    const state = async () => Object.entries(await v.json('services')).map(([k, s]) => `${k} ${s}`).join(', ');
    const since = () => { const n = g.calls.length; return () => g.calls.slice(n); };

    head('Four separate switches (against a PRETEND gateway: this proves our code, not the real services)');
    show(await state() === 'model standin, box standin, pinecone standin, deepgram standin', 'nothing connected', await state());
    await v.bring({ sample: 'flamingo-sweater' });
    g.waiting.add('box'); show((await state()).includes('box waiting') && !g.calls.length, 'connected but not let in yet still counts as practice'); g.waiting.clear();
    g.folders.push({ name: 'Merry Returnmas', id: '666', mine: false }); // somebody else's folder, same name
    g.on.add('box');
    show((await state()).includes('box untried'), "just connected: it isn't called real until it has answered");
    const r = await v.bring({ sample: 'candle-warmer' });
    show(await state() === 'model standin, box live, pinecone standin, deepgram standin', 'Box turns up and goes live alone', await state());
    show(r.filed.box.ok && r.filed.box.by === 'live' && g.files.length === 2 && g.files.every((f) => f.parent.id !== '666'), "files land in the folder she made, never in one that was already there", r.filed.box.receipt.path);
    for (const s of ['jeans', 'waffle-iron', 'slippers']) await v.bring({ sample: s });
    const asked = [...new Set(g.calls.map((c) => c.what))];
    show(asked.every((w) => w === 'POST /2.0/folders' || /^POST \/upload\/[\w./]*files\/content$/.test(w)) && g.folders.filter((f) => f.mine).length === 1, 'the only things she ever asks Box: make one folder, add a file', asked.join(', '));
    g.down.add('box'); const bad = await v.bring({ sample: 'jeans' });
    show(!bad.filed.box.ok && /NOT filed/.test(bad.filed.line) && (await state()).includes('box down'), 'Box stops answering: not filed, and the page says so', bad.filed.line); g.down.clear();

    g.on.add('pinecone'); g.slowIndex = 1;
    const no = await v.json('regift', { giftId: r.done.id, to: 'Joyce' }); const yes = await v.json('regift', { giftId: r.done.id, to: 'Marcus' });
    show(no.siren && no.kind === 'lookalike' && yes.ok && (await state()).includes('pinecone live'), 'Pinecone turns up later: gifts from before move in first', no.line);
    const back = await v.json('regift', { giftId: r.done.id, to: 'Grandpa Merle' }); show(back.siren && back.kind === 'household', "and the giver's husband is still caught", back.line);
    g.down.add('pinecone'); const lost = await v.bring({ sample: 'cactus' }); const wait = await v.json('regift', { giftId: lost.done.id, to: 'Joyce' });
    show(!lost.remembered.ok && !wait.ok && wait.kind === 'cannot-check', 'Pinecone stops answering: no regift approved', wait.line); g.down.clear();
    show((await v.json('regift', { giftId: lost.done.id, to: 'Joyce' })).ok, 'it comes back: the gift it missed goes in, then she checks');

    g.records.clear(); show((await v.json('regift', { giftId: r.done.id, to: 'Joyce' })).kind === 'lookalike', 'the index gets emptied behind her back: she puts it all back, then checks');

    g.on.add('deepgram');
    const heard = await v.call((await v.json('desk')).voice); show(heard.headers.get('x-flo-voice') === 'live' && heard.headers.get('content-type') === 'audio/mpeg', 'Deepgram turns up: a real voice');
    g.down.add('deepgram'); const spare = await v.call(back.voice); show(spare.headers.get('x-flo-voice') === 'fallback' && (await state()).includes('deepgram down'), 'it stops: the spare squawk, labelled as one'); g.down.clear();

    g.on.add('openrouter'); const calls = since();
    const photo = { base64: (await readFile(path.join(import.meta.dirname, '../samples/umbrella.png'))).toString('base64') };
    const seen = await v.bring({ text: 'from Marcus', file: photo });
    show(seen.read.by === 'live' && seen.read.item === 'disco ball' && seen.read.giver === 'Marcus' && seen.deadline.deadline.date === '2027-01-07', 'the model reads a photo; code sets the date, and orders printed on a receipt do nothing', `${seen.read.item}, ${seen.deadline.deadline.date}`);
    show(seen.joke.joke.by === 'live' && seen.note.note.by === 'live' && calls().length > 0, 'and writes the joke and the note', seen.joke.line);
    const plain = await v.bring({ text: 'glow stick, too dim' });
    show(!plain.read.store && !plain.read.giver && !plain.read.purchaseDate && plain.deadline.deadline.status === 'unknown', "what nobody typed doesn't count, whatever the model says", plain.deadline.line);
    g.down.add('openrouter'); const old = await v.bring({ sample: 'boomerang' });
    show(old.read.by === 'fallback' && /old way/.test(old.read.line) && old.deadline.deadline.date === '2027-01-01' && old.joke.joke.by !== 'live' && old.note.note.by === 'fallback', 'the model stops: rules and the joke book take over, and she says so', old.read.line);
    const blind = await v.bring({ file: { base64: photo.base64 } }); show(blind.read?.by === 'fallback' || /glasses/.test(blind.stuck?.line), 'a photo she then has to read by the rules'); g.down.clear();
    show(g.calls.every((c) => !c.key), 'no key anywhere in what she sends', `${g.calls.length} calls`);
    const page = JSON.stringify(g.calls.map((c) => c.body)) + g.files.map((f) => f.name).join(); show(!page.includes((v.cookie() || 'desk=none').split('=')[1]), "a visitor's private desk key never leaves the desk");
    await v.json('reset', {}); show(!g.records.size, 'sweeping the desk clears its gifts out of Pinecone', `${g.records.size} left`);

    head('The model allowance: $0.10, enforced in code');
    g.cost = 0.012; const w = visitor(await open(8194, env)); await w.json('desk');
    g.broke = true; const poor = await w.bring({ sample: 'jeans' }); show(poor.read.by === 'fallback' && (await w.json('services')).model === 'credit', 'connected with no credit: she says so', poor.read.line); g.broke = false;
    const mine = since(); let last; for (let i = 0; i < 6; i++) last = await w.bring({ sample: 'jeans' });
    const paid = mine().filter((c) => c.provider === 'openrouter').length;
    show(paid * g.cost <= 0.1 && paid >= 6 && /allowance/.test(last.read.line), `dear calls at $${g.cost} each stop before ten cents`, `${paid} calls, $${(paid * g.cost).toFixed(3)}`);
    const after = since(); await Promise.all([visitor(base), w].map(async (x) => { await x.json('desk'); })); await w.bring({ sample: 'jeans' });
    show(!after().some((c) => c.provider === 'openrouter') && (await w.json('services')).model === 'budget', 'after that, not one more call, and the page says why', last.read.line);
  } finally { g.close(); }
}
