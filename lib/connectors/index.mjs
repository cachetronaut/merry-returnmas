// The one switch. CONNECTORS=standin (default) or CONNECTORS=live.
// Both sides answer in the same shape, so nothing else in the app knows which one it got.
//
//   model.read({ text, file })            -> { item, reason, giver, store, price, purchaseDate, category, policyQuote }
//   model.jokes({ item, reason, liked })  -> [{ text, style, groan }]
//   model.note({ item, giver, tone, sample }) -> string
//   box.upload({ folder, name, bytes })   -> { id, sha1, path }
//   box.forget(folder)
//   pinecone.upsert(space, [{ id, text, meta }]), pinecone.query(space, text, topK) -> [{ id, score, meta }]
//   pinecone.forget(space)
//   deepgram.speak(text)                  -> { bytes, mime }
import * as model from './standin-model.mjs';
import * as box from './standin-box.mjs';
import * as pinecone from './standin-pinecone.mjs';
import * as deepgram from './standin-deepgram.mjs';

export const mode = process.env.CONNECTORS || 'standin';
if (mode !== 'standin') {
  throw new Error(`CONNECTORS=${mode} isn't built yet. The live connectors arrive in stage 2; run with CONNECTORS=standin.`);
}

// STANDIN_BREAK=box,pinecone makes a stand-in fail on purpose, to prove Flo never claims success without a yes.
const broken = new Set((process.env.STANDIN_BREAK || '').split(',').filter(Boolean));
const breakable = (name, service) => !broken.has(name) ? service
  : Object.fromEntries(Object.keys(service).map((k) => [k, k === 'forget' ? async () => {} : async () => { throw new Error(`${name} is unplugged`); }]));

export const connectors = {
  model: breakable('model', model),
  box: breakable('box', box),
  pinecone: breakable('pinecone', pinecone),
  deepgram: breakable('deepgram', deepgram),
};
