// Stand-in for Deepgram: Flo squawks through a blown strip-mall loudspeaker, one syllable at a time.
// No words, just the tune of the sentence. The words are always on screen.
const RATE = 16000;
const VOWELS = { a: [800, 1250], e: [520, 1900], i: [340, 2300], o: [500, 900], u: [360, 800], y: [380, 2100] };

export async function speak(text) {
  const syllables = [];
  for (const word of text.toLowerCase().match(/[a-z']+|[.,!?]/g) || []) {
    if (/[.,!?]/.test(word)) { syllables.push({ rest: word === ',' ? 0.12 : 0.24, lift: word === '?' }); continue; }
    const vowels = word.match(/[aeiouy]+/g) || ['u'];
    vowels.forEach((v, i) => syllables.push({ v: v[0], last: i === vowels.length - 1 }));
  }
  const line = syllables.slice(0, 60);
  const out = [];
  let phase = 0; let a1 = 0, a2 = 0, b1 = 0, b2 = 0, hp = 0, prev = 0;
  line.forEach((s, n) => {
    if (s.rest) { for (let i = 0; i < s.rest * RATE; i++) out.push(0); return; }
    const [f1, f2] = VOWELS[s.v];
    const asking = line.slice(n, n + 3).some((x) => x.lift);
    const base = 290 + 70 * Math.sin(n * 1.9) + 40 * Math.sin(n * 0.7) + (asking ? 120 : 0);
    const len = Math.round((s.last ? 0.135 : 0.1) * RATE);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const pitch = base * (1 + 0.12 * Math.sin(t * Math.PI)) + 9 * Math.sin(i / 380);
      phase = (phase + pitch / RATE) % 1;
      const buzz = (phase * 2 - 1) * 0.7 + (phase < 0.3 ? 0.5 : -0.2);
      const env = Math.min(1, t * 9) * Math.min(1, (1 - t) * 5);
      const wah = 0.55 + 0.45 * Math.sin(t * Math.PI); // the mouth opens and closes, which makes the "wah"
      const r = 0.965;
      const y1 = buzz + 2 * r * Math.cos((2 * Math.PI * f1 * wah) / RATE) * a1 - r * r * a2; a2 = a1; a1 = y1;
      const y2 = buzz + 2 * r * Math.cos((2 * Math.PI * f2) / RATE) * b1 - r * r * b2; b2 = b1; b1 = y2;
      const x = (y1 * 0.09 + y2 * 0.05) * env;
      hp = 0.9 * (hp + x - prev); prev = x;             // thin little speaker
      out.push(Math.tanh(hp * 3.2) * 0.55);             // that has been dropped
    }
  });
  const pcm = Buffer.alloc(44 + out.length * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + out.length * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36);
  pcm.writeUInt32LE(out.length * 2, 40);
  out.forEach((x, i) => pcm.writeInt16LE(Math.max(-1, Math.min(1, x)) * 32767, 44 + i * 2));
  return { bytes: pcm, mime: 'audio/wav' };
}
