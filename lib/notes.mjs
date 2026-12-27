// The thank-you note. The model drafts it; this refuses any draft that lets the return slip, or forgets who it's thanking.
import { use } from './connectors/index.mjs';
import { note as ownNote } from './connectors/standin-model.mjs';

export const TONES = ['warm', 'short', 'extra'];
export const toneOf = (t) => (TONES.includes(t) ? t : 'warm');
const SLIP = /\b(return(s|ed|ing)?|refund(s|ed)?|exchang\w*|receipts?|store credit|regift\w*|deadline|too (small|big|tight|large|loud|heavy)|duplicate|already (have|own)|broken|leak\w*|doesn'?t (fit|work)|Flo|Mingo)\b/i;
export const slips = (text) => SLIP.exec(text)?.[0] || null;

export async function checkNote({ item, giver, tone, sample }, { text, by }) {
  const thanks = !giver || giver.toLowerCase().split(' ').some((w) => w.length > 2 && text?.toLowerCase().includes(w));
  if (text && text.length > 20 && text.length < 1200 && thanks && !slips(text.replace(item, ''))) return { text, tone, by };
  const own = await ownNote({ item, giver, tone, sample: '' });
  if (!slips(own)) return { text: own, tone, by: by === 'live' ? 'fallback' : by };
  return { text: `Dear ${giver || 'friend'},\n\nThank you for thinking of me this Christmas. It meant a lot.\n\nWith love,`, tone, by: 'card' };
}

// The same note again in another tone.
export async function writeNote({ item, giver, tone, sample = '', invented }) {
  const job = { item, giver, tone: toneOf(tone), sample: String(sample).slice(0, 600), invented };
  const { out: text, by } = await use('model', 'note', job);
  return checkNote(job, { text, by });
}
