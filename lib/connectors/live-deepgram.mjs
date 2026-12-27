// Deepgram, for real. Helena is listed as raspy, which is the closest thing they sell to a flamingo.
import { reserve } from '../meter.mjs';
import { call } from './gateway.mjs';

const VOICE = process.env.FLO_VOICE || 'aura-2-helena-en';
const PER_CHARACTER = 0.03 / 1000; // Aura-2, pay as you go, read Dec 26, 2026. Comes off Deepgram's free credit first.

export async function speak(conn, text) {
  const line = text.slice(0, 600);
  await reserve('voice', line.length * PER_CHARACTER);
  const r = await call(conn, `/v1/speak?model=${VOICE}&encoding=mp3`, { json: { text: line } });
  const bytes = Buffer.from(await r.arrayBuffer());
  if (!/^audio\//.test(r.headers.get('content-type') || '') || bytes.length < 200) throw new Error('that was not audio');
  return { bytes, mime: 'audio/mpeg' };
}
