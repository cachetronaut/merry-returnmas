// One return, start to finish. Each step reports as it really happens, and a step that fails says so.
import { createHash, randomBytes } from 'node:crypto';
import { use } from './connectors/index.mjs';
import { daysBetween, findDeadline, isDate, today, WHY } from './deadline.mjs';
import { FAMILY, rememberGift, save } from './desk.mjs';
import { pickJoke } from './jokes.mjs';
import { checkNote, toneOf } from './notes.mjs';
import { findPerson } from './regift.mjs';

const str = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '') || null;

// Whatever the model read, only these fields come through, in these shapes.
function checkRead(r) {
  const price = Number(r.price);
  return {
    item: str(r.item, 60), reason: str(r.reason, 100), giver: str(r.giver, 40), store: str(r.store, 60),
    price: Number.isFinite(price) && price > 0 && price < 1e5 ? price : null,
    purchaseDate: isDate(r.purchaseDate) ? r.purchaseDate : null,
    category: ['electronics', 'apple', 'phone', 'decor', 'clothing'].includes(r.category) ? r.category : 'other',
    policyQuote: str(r.policyQuote, 500), cantSee: !!r.cantSee,
  };
}

export function deadlineLine(d, item) {
  if (d.status === 'final') return `It says all sales are final. The ${item} is yours, hon. For life.`;
  if (d.status === 'unknown') return WHY[d.why];
  if (d.status === 'passed') return `That window shut on ${d.pretty}. I'm sorry. I'd cry, but it freezes to the beak.`;
  if (d.daysLeft === 0) return `TODAY. It's due back TODAY. Put your shoes on.`;
  if (d.daysLeft === 1) return `Tomorrow! ${d.pretty}. Set an alarm, unless that's what you're returning.`;
  return `You've got till ${d.pretty}. That's ${d.daysLeft} days. I'll be counting.`;
}

async function fileInBox(desk, ret, file, text) {
  const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'application/pdf': 'pdf' };
  const base = `${ret.id}-${(ret.item || 'gift').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
  const receipt = file ? { name: `${base}.${ext[file.mime]}`, bytes: file.bytes } : { name: `${base}.txt`, bytes: Buffer.from(`Typed at the desk:\n${text}\n`) };
  const { item, reason, giver, store, price, purchaseDate, policyQuote, deadline } = ret;
  const record = { name: `${base}.json`, bytes: Buffer.from(JSON.stringify({ item, reason, giver, store, price, purchaseDate, policyQuote, deadline }, null, 2)) };
  const filed = []; let from;
  for (const f of [receipt, record]) {
    const { out: got, by } = await use('box', 'upload', { folder: desk.id, ...f });
    from ??= by; if (by !== from) throw new Error('half in the real Box and half in the practice one');
    // "Filed in Box" needs an id back, and the same bytes we sent.
    if (!got?.id || got.sha1 !== createHash('sha1').update(f.bytes).digest('hex')) throw new Error('Box did not confirm the upload');
    filed.push({ id: got.id, path: got.path });
  }
  return { ok: true, by: from, receipt: filed[0], record: filed[1] };
}

export async function runReturn(desk, { text, file, tone, sample = '', invented = false }, emit) {
  const now = today(desk.tz);
  const { out, by, why } = await use('model', 'read', { text, file, now, invented });
  const facts = checkRead(out);
  const excuse = by === 'rules' ? "This one's yours, so no AI model sees it. Just me. " : by !== 'fallback' ? '' : why === 'budget' ? "I've spent today's brain allowance, so I did this the old way. " : why === 'credit' ? "Nobody's paid for my brain yet, so I did this the old way. " : "My good glasses aren't answering, so I did this the old way. ";
  if (facts.cantSee || !facts.item) {
    emit('stuck', { line: file
      ? by === 'live' ? "I looked and I looked, and I can't make that out. Type what it is and I'll file the picture with it."
        : "I can't read photos myself, and I don't show yours to an AI model. Type what it is and I'll file the picture with it."
      : "I can't tell what the gift is, hon. Try it like this: candle warmer from Aunt Linda, Target, $24, bought Dec 5." });
    return null;
  }
  const person = findPerson(desk, facts.giver);
  if (person) facts.giver = person.name;
  else if (facts.giver) desk.people.push({ name: facts.giver, household: facts.giver, added: true });

  desk.count += 1;
  // A sample only counts as invented if every word of it is ours, giver included.
  const ours = invented && (!facts.giver || FAMILY.some(([name]) => name === facts.giver));
  const ret = { id: `r${desk.count}-${randomBytes(3).toString('hex')}`, ...facts, invented: ours, at: Date.now(), done: false };
  emit('read', { item: ret.item, reason: ret.reason, giver: ret.giver, store: ret.store, price: ret.price, purchaseDate: ret.purchaseDate,
    by,
    line: `${excuse}Let's see. One ${ret.item}${ret.giver ? ` from ${ret.giver}` : ''}. ${ret.reason ? `"${ret.reason[0].toUpperCase()}${ret.reason.slice(1)}."` : 'No reason given. I respect that.'}` });

  // The note and the jokes are written while she does the rest.
  const job = { item: ret.item, reason: ret.reason, giver: ret.giver, tone: toneOf(tone), sample: String(sample || '').slice(0, 600), invented: ours };
  const writing = use('model', 'write', job).catch(() => null);

  ret.deadline = findDeadline(ret, now);
  emit('deadline', { deadline: ret.deadline, line: deadlineLine(ret.deadline, ret.item) });

  try {
    ret.box = await fileInBox(desk, ret, file, text);
    emit('filed', { box: ret.box, line: ret.box.by === 'standin' ? "It's in the shoebox under the counter. Box isn't plugged in, but the shoebox never crashes." : 'Filed in Box. In a box. In a folder. I contain multitudes.' });
  } catch {
    ret.box = { ok: false };
    emit('filed', { box: ret.box, line: "Box didn't confirm, so this is NOT filed. Hang on to that receipt." });
  }

  try {
    const g = await rememberGift(desk, { id: ret.id, item: ret.item, giver: ret.giver });
    ret.remembered = true;
    emit('remembered', { ok: true, giver: g.giver, household: g.household, askHousehold: !!g.giver && g.household === g.giver && !person,
      line: g.giver ? `${g.giver} gave you this. I never forget a gift, or who to keep it away from.` : "You didn't say who gave it to you. I'll keep an eye on you." });
  } catch {
    ret.remembered = false;
    emit('remembered', { ok: false, line: "My gift memory isn't answering. Don't regift this till I've looked." });
  }

  const wrote = await writing;
  if (wrote) {
    ret.note = await checkNote(job, { text: wrote.out.note, by: wrote.by });
    emit('note', { note: ret.note, line: ret.note.by === 'live' ? 'The AI model wrote your thank-you note and I checked it. It does not mention me, or this.' : 'I wrote your thank-you note. It does not mention me, or this.' });
    ret.joke = pickJoke(desk, ret.item, wrote.out.jokes, wrote.by);
  } else { ret.joke = null; emit('note', { note: null, line: 'My pen froze. Try the note again in a minute.' }); }
  desk.returns.push(ret);
  await save(desk);
  emit('joke', { joke: ret.joke, line: ret.joke?.text || "I had a joke, but it's on back order." });
  emit('done', { id: ret.id });
  return ret;
}

// The user fixes what Flo misread, or fills in what she didn't know. Same code sets the date.
export async function fixReturn(desk, id, fix) {
  const ret = desk.returns.find((r) => r.id === id);
  if (!ret) return null;
  if ('purchaseDate' in fix) ret.purchaseDate = isDate(fix.purchaseDate) ? fix.purchaseDate : null;
  if ('store' in fix) ret.store = str(fix.store, 60);
  if ('done' in fix) ret.done = fix.done === true;
  ret.deadline = findDeadline(ret, today(desk.tz));
  await save(desk);
  return ret;
}

// Every deadline, nearest first. This is the nagging.
export function nag(desk) {
  const now = today(desk.tz);
  const board = desk.returns.filter((r) => !r.done).map((r) => {
    const d = { ...r.deadline };
    if (d.date) { d.daysLeft = daysBetween(now, d.date); d.status = d.daysLeft < 0 ? 'passed' : 'known'; }
    return { id: r.id, item: r.item, store: r.store, giver: r.giver, deadline: d };
  });
  const rank = (r) => r.deadline.status === 'known' ? r.deadline.daysLeft : r.deadline.status === 'unknown' ? 1e4 : 1e5;
  board.sort((a, b) => rank(a) - rank(b));
  const next = board.find((r) => r.deadline.status === 'known');
  const days = next?.deadline.daysLeft;
  const line = !next ? 'No deadlines on my board. Enjoy it. It never lasts.'
    : days === 0 ? `The ${next.item} goes back TODAY. Not later today. Now today.`
      : days === 1 ? `The ${next.item} goes back TOMORROW. I am already disappointed in you.`
        : days <= 7 ? `${days} days left on the ${next.item}. I'm not nagging. This is my regular voice.`
          : `Nothing's urgent. The ${next.item} has ${days} days. I'll bring it up again. And again.`;
  return { board, line, nearest: days ?? null };
}
