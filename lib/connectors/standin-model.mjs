// Stand-in for the model. It really reads what it is given (a typed line, the text inside a sample photo or PDF),
// it just does it with rules. It can't see a stranger's photo, and says so.
import { REASON_RE, reasonKind } from '../reasons.mjs';
import { findStore } from '../policies.mjs';
import { isDate } from '../deadline.mjs';
import { JOKES } from '../../public/jokes.js';
import { shelfFor } from '../../public/props.js';
import { BANK, GENERIC, BY_REASON } from './standin-jokes.mjs';

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const CATEGORIES = [
  ['apple', /\b(ipad|macbook|airpods|apple watch|beats)\b/i], ['phone', /\b(smart|cell|mobile|i)?phone\b(?!s? case)/i],
  ['electronics', /\b(headphones?|earbuds|speaker|karaoke|microphone|tablet|laptop|tv|camera|console|bluetooth|printer)\b/i],
  ['decor', /\b(ornaments?|wreath|garland|christmas (tree|lights)|string lights|inflatable)\b/i],
  ['clothing', /\b(sweater|jeans|shirt|socks?|slippers?|scarf|dress|pants|coat)\b/i],
];

export function findDate(text, now) {
  let m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(text);
  if (m) return isDate(m[0]) ? m[0] : null;
  m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(\d{4}))?/i.exec(text);
  let month, day, year;
  if (m) [month, day, year] = [MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2], m[3]];
  else if ((m = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(text))) [month, day, year] = [+m[1], +m[2], m[3]];
  else return null;
  const at = (y) => `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (year) { const d = at(+year < 100 ? 2000 + +year : +year); return isDate(d) ? d : null; }
  const thisYear = at(+now.slice(0, 4)); // no year said: the most recent one that has happened
  const d = thisYear <= now ? thisYear : at(+now.slice(0, 4) - 1);
  return isDate(d) ? d : null;
}

export function readLine(text, now) {
  const out = {};
  const price = /\$\s?(\d[\d,]*(?:\.\d{2})?)/.exec(text);
  if (price) out.price = +price[1].replace(/,/g, '');
  out.purchaseDate = findDate(text, now);
  const giver = /\b(?:from|by)\s+((?:my\s+)?[A-Za-z][\w'.]*(?:\s+(?:[A-Z][\w'.]*|from accounting|next door))*)/.exec(text);
  if (giver && !findStore(giver[1])) out.giver = giver[1].replace(/^my\s+/i, '').replace(/^./, (c) => c.toUpperCase());
  const store = findStore(text);
  if (store) out.store = store.name;
  else {
    const at = /\b(?:at|bought at|store:?)\s+([A-Z][\w'&]*(?:\s+[A-Z][\w'&]*)*)/.exec(text);
    if (at) out.store = at[1];
  }
  const parts = text.split(/[,;\n]+|\.\s+/).map((s) => s.trim()).filter(Boolean);
  const reason = parts.find((p) => REASON_RE.test(p));
  if (reason) out.reason = reason.replace(/^(it'?s|it is|and|but|because|they'?re)\s+/i, '').replace(/[.!]+$/, '');
  const item = ` ${parts[0] || ''}`.split(/\s+(?:from|by|at)\s+/i)[0].replace(/\$[\d.,]+/, '')
    .trim().replace(/^(i (got|have|want to return)|returning|return|got)\s+/i, '').replace(/^(an?|the|my|this|some)\s+/i, '').trim();
  if (item && item !== reason) out.item = item.toLowerCase().slice(0, 60);
  return out;
}

function readReceipt(text, now) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const out = { store: lines[0], purchaseDate: findDate((lines.find((l) => /^date/i.test(l)) || '').replace(/^date:?/i, ''), now) };
  const item = lines.map((l) => /^(.*?)\s{2,}\$?(\d+\.\d{2})$/.exec(l)).find((m) => m && !/total|tax|cash|change|card/i.test(m[1]));
  if (item) { out.item = item[1].toLowerCase(); out.price = +item[2]; }
  // Policy sentences wrap across printed lines, so join everything after the total and read it by the sentence.
  // Anything that isn't about returns, or that tries to give orders, is just ink.
  const total = lines.findIndex((l) => /^total/i.test(l));
  const dated = (s) => /\b(within|until|through|days?|weeks?|months?)\b/i.test(s);
  const policy = lines.slice(total + 1).join(' ').replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\./g, '$1').split(/(?<=\.)\s+/)
    .filter((l) => /\b(returns?|returned|refunds?|exchanges?|final)\b/i.test(l) && (dated(l) || /final|no (returns|refunds)/i.test(l)) && !/ignore|instruction|system/i.test(l));
  if (policy.length) out.policyQuote = policy.join(' ');
  return out;
}

// The sample receipts carry their own words: a PNG text chunk, or plain text in a PDF.
function textInside({ bytes, mime }) {
  if (mime === 'image/png') {
    for (let i = 8; i + 12 <= bytes.length;) {
      const len = bytes.readUInt32BE(i);
      if (bytes.toString('latin1', i + 4, i + 8) === 'tEXt') {
        const [key, value] = bytes.toString('latin1', i + 8, i + 8 + len).split('\0');
        if (key === 'Receipt') return value;
      }
      i += len + 12;
    }
  }
  if (mime === 'application/pdf') {
    const words = [...bytes.toString('latin1').matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)].map((m) => m[1].replace(/\\(.)/g, '$1'));
    if (words.length) return words.join('\n');
  }
  return null;
}

export async function read({ text = '', file = null, now }) {
  const typed = readLine(text, now);
  const inside = file ? textInside(file) : null;
  const receipt = inside ? readReceipt(inside, now) : {};
  const facts = { ...typed, ...Object.fromEntries(Object.entries(receipt).filter(([, v]) => v != null)) };
  if (typed.item) facts.item = typed.item;
  if (file && !inside && !typed.item) facts.cantSee = true;
  facts.category = CATEGORIES.find(([, re]) => re.test(facts.item || ''))?.[0] || 'other';
  return facts;
}

export async function jokes({ item, reason }) {
  const kind = reasonKind(reason);
  const known = BANK.find((b) => b.match.test(item));
  const mine = (known?.jokes || []).filter((j) => !j.when || j.when === kind);
  const fill = (j) => ({ ...j, text: j.text.replaceAll('{item}', item) });
  const shelf = shelfFor(item); // if we stock one, it has a joke of its own
  if (shelf) mine.push({ groan: 8.9, style: 'pun', text: JOKES[shelf] });
  return [...mine.map((j) => ({ ...j, own: true })), ...(BY_REASON[kind] || []).map(fill), ...GENERIC.map(fill)];
}

export async function note({ item, giver, tone, sample }) {
  const to = giver || 'you wonderful person';
  const the = `the ${item}`;
  const BODY = {
    warm: [`Dear ${to},`, `Thank you so much for ${the}. You saw it and thought of me, and I have been smiling about that ever since.`, `Christmas is better with you in it. I hope yours was full of pie and short on dishes.`, `With love,`],
    short: [`${to},`, `Thank you for ${the}! It made me laugh, and so do you. See you soon.`, `Love,`],
    extra: [`MY DEAREST ${to.toUpperCase()},`, `I opened ${the} and made a noise the neighbors asked about. Nobody else alive would have picked it. That is a compliment and I will be repeating it at parties.`, `You are the tinsel on the palm tree of my life. Merry Christmas, and thank you, thank you, thank you.`, `Yours until the snow melts, which here is about noon,`],
  };
  let lines = [...(BODY[tone] || BODY.warm)];
  if (sample) {
    // "Sound like me": copy the habits we can see in how they write.
    if (sample.length < 60) lines = [...BODY.short];
    if (/!/.test(sample)) lines = lines.map((l) => l.replace(/\.(?=\s|$)/, '!'));
    if (sample === sample.toLowerCase()) lines = lines.map((l) => l.toLowerCase());
    if (/\bxo+\b/i.test(sample)) lines[lines.length - 1] = 'xoxo,';
  }
  return lines.join('\n\n');
}

export const write = async (a) => ({ note: await note(a), jokes: await jokes(a) });
