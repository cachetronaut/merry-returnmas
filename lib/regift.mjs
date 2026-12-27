// Can this go to them? The gift memory finds what looks alike; this code decides, and when it can't check it says no.
import { use } from './connectors/index.mjs';
import { save, syncGifts } from './desk.mjs';

const clean = (s) => String(s || '').toLowerCase().replace(/\b(my|the|and|family|household)\b/g, '').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
const TITLES = /^(aunt|auntie|uncle|cousin|grandma|grandpa|sister|brother|neighbor|mr|mrs|ms|dr)\s+/;

export function findPerson(desk, name) {
  const want = clean(name);
  if (!want) return null;
  const bare = want.replace(TITLES, '');
  return desk.people.find((p) => clean(p.name) === want)
    || desk.people.find((p) => clean(p.name).replace(TITLES, '') === bare)
    || desk.people.find((p) => clean(p.name).replace(TITLES, '').split(' ')[0] === bare.split(' ')[0]) || null;
}

export async function checkRegift(desk, { item, giftId, to }) {
  const person = findPerson(desk, to);
  const name = person?.name || String(to).trim();
  const household = person?.household || name;
  const gift = desk.gifts.find((g) => g.id === giftId);
  const what = gift?.item || String(item || '').trim().toLowerCase();

  if (!what) return { ok: false, siren: false, kind: 'cannot-check', to: name, item: '', line: "I've lost track of which gift that is. Show it to me again before you wrap it." };

  // Twice, in case the switch flipped between putting the gifts in and looking, or the index lost some.
  let alike = null;
  for (let i = 0; i < 2 && !alike; i++) {
    try {
      await syncGifts(desk);
      const { out, at } = await use('pinecone', 'query', desk.id, what, desk.gifts.map((g) => g.id));
      if (desk.gifts.every((g) => g.in === at)) alike = out.filter((m) => m.alike);
    } catch (e) { for (const g of desk.gifts) if (e.lost?.includes(g.id)) g.in = null; }
  }
  await save(desk);
  if (!alike) {
    return { ok: false, siren: false, kind: 'cannot-check', to: name, item: what, line: "My gift memory isn't answering, so I can't check who gave you this. Don't wrap it yet." };
  }

  const same = alike.find((m) => m.id === giftId)?.meta || (gift && { ...gift, direction: 'received' }) || null;
  const verdict = (kind, line, match) => ({ ok: false, siren: true, kind, to: name, item: what, line, match: match && { item: match.item, giver: match.giver, household: match.household } });

  if (same && same.direction !== 'given' && same.giver) {
    if (clean(same.giver) === clean(name)) return verdict('giver', `STOP. ${name} GAVE you the ${what}. You'd be handing it back with a bow on.`, same);
    if (clean(same.household) === clean(household)) return verdict('household', `STOP. ${name} lives with ${same.giver}, and ${same.giver} gave you the ${what}. That's one front door, hon.`, same);
  }
  const near = alike.map((m) => m.meta).filter((m) => clean(m.household) === clean(household));
  const theirs = near.find((m) => m.direction !== 'given');
  if (theirs) {
    const who = clean(theirs.giver) === clean(name) ? name : `${theirs.giver}, same house as ${name},`;
    return verdict('lookalike', `STOP. ${who} gave you a ${theirs.item}. A ${what} looks an awful lot like the same present coming home.`, theirs);
  }
  const twice = near.find((m) => m.direction === 'given');
  if (twice) return verdict('lookalike', `STOP. You already gave that house a ${twice.item}. They'll think you own a warehouse.`, twice);

  return { ok: true, siren: false, kind: person ? 'safe' : 'new-person', to: name, item: what, line: person
    ? `Go on, wrap it. ${name} didn't give you this, doesn't live with whoever did, and never gave you anything like it.`
    : `I've got nothing on ${name}, so nothing against it. If ${name} lives with somebody on my list, tell me first.` };
}
