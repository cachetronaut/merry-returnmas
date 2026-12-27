// The thank-you note. The model drafts it; this refuses any draft that lets the return slip.
import { use } from './connectors/index.mjs';

export const TONES = ['warm', 'short', 'extra'];
const SLIP = /\b(return(s|ed|ing)?|refund(s|ed)?|exchang\w*|receipts?|store credit|regift\w*|deadline|too (small|big|tight|large|loud|heavy)|duplicate|already (have|own)|broken|doesn'?t (fit|work))\b/i;
export const slips = (text) => SLIP.exec(text)?.[0] || null;

export async function writeNote({ item, giver, tone = 'warm', sample = '' }) {
  for (let i = 0; i < 3; i++) {
    const { out: text, by } = await use('model', 'note', { item, giver, tone: TONES.includes(tone) ? tone : 'warm', sample: String(sample).slice(0, 600) });
    if (text && !slips(text)) return { text, tone, by };
  }
  return { text: `Dear ${giver || 'friend'},\n\nThank you for thinking of me this Christmas. It meant a lot.\n\nWith love,`, tone, by: 'card' };
}
