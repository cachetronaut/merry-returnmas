// Everything you hear is made here, in the browser, on purpose. One gate for all of it: Mute shuts the gate,
// stops what's playing and forgets what was queued.
let ctx = null; let out = null; let band = null; let muted = false; let bandSize = 0;
const playing = new Set(); const timers = new Set();
try { muted = localStorage.getItem('muted') === '1'; } catch { /* private window */ }

const track = (n) => { playing.add(n); n.onended = () => playing.delete(n); return n; };
const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
function hush() {
  timers.forEach(clearTimeout); timers.clear();
  playing.forEach((n) => { try { n.stop(); } catch { /* already done */ } }); playing.clear();
}
export const isMuted = () => muted;
export const nowPlaying = () => ({ muted, sources: playing.size, queued: timers.size, state: ctx?.state || 'none', gate: out?.gain.value ?? 0, tunes: bandSize });

// Browsers only allow sound after a tap, so the first tap opens the gate.
export function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = muted ? 0 : 0.8;
    const squash = ctx.createDynamicsCompressor(); out.connect(squash); squash.connect(ctx.destination);
    band = ctx.createGain(); band.gain.value = 0.22; band.connect(out);
  }
  if (!muted && ctx.state === 'suspended') ctx.resume();
}
export function setMuted(on) {
  muted = on;
  try { localStorage.setItem('muted', on ? '1' : '0'); } catch { /* fine */ }
  if (!ctx) return;
  if (on) { hush(); out.gain.cancelScheduledValues(0); out.gain.value = 0; ctx.suspend(); } else { ctx.resume(); out.gain.value = 0.8; startBand(); }
}

const ready = () => ctx && !muted;
function tone(type, f, t, len, vol, to = out, { slide = 0, curve = 0.01, filter } = {}) {
  const o = track(ctx.createOscillator()); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + curve); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  let from = o;
  if (filter) { const b = ctx.createBiquadFilter(); [b.type, b.frequency.value, b.Q.value] = filter; o.connect(b); from = b; }
  from.connect(g); g.connect(to); o.start(t); o.stop(t + len + 0.03);
  return o;
}
let hissTape;
function hiss(t, len, vol, type, f, q = 1, to = out) {
  if (!hissTape) { hissTape = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hissTape.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = track(ctx.createBufferSource()); s.buffer = hissTape; s.loop = true;
  const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random()); s.stop(t + len);
}

const FX = {
  ding: (t) => [2093, 4190, 5580].forEach((f, i) => tone('sine', f, t, 1.1 - i * 0.3, 0.22 / (i + 1), out, { curve: 0.002 })),
  thump: (t) => { tone('sine', 150, t, 0.2, 0.9, out, { slide: 45, curve: 0.002 }); hiss(t, 0.07, 0.4, 'lowpass', 900); },
  printer: (t) => { for (let i = 0; i < 9; i++) { hiss(t + i * 0.055, 0.04, 0.22, 'bandpass', 2400 + (i % 3) * 500, 4); tone('square', 420 + (i % 2) * 90, t + i * 0.055, 0.03, 0.035); } },
  honk: (t) => [311, 392].forEach((f) => tone('sawtooth', f, t, 0.35, 0.18, out, { filter: ['lowpass', 1500, 2] })),
  rimshot: (t) => { // ba dum, tss
    [0, 0.17].forEach((d, i) => { tone('triangle', 210 - i * 60, t + d, 0.15, 0.8, out, { slide: 90, curve: 0.002 }); hiss(t + d, 0.09, 0.35, 'highpass', 1800); });
    hiss(t + 0.42, 0.95, 0.5, 'highpass', 6200); hiss(t + 0.42, 0.06, 0.5, 'bandpass', 3000, 2);
  },
  groan: (t) => { // sixteen people who regret coming
    for (let i = 0; i < 16; i++) {
      const f = 95 + Math.random() * 150; const d = Math.random() * 0.22; const len = 1.3 + Math.random() * 0.7;
      const o = track(ctx.createOscillator()); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.12, t + d); o.frequency.linearRampToValueAtTime(f * 1.2, t + d + 0.25); o.frequency.exponentialRampToValueAtTime(f * 0.66, t + d + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.13, t + d + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      [[560, 6], [900, 8]].forEach(([c, q]) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(c, t + d); b.frequency.linearRampToValueAtTime(c * 0.66, t + d + len); b.Q.value = q; o.connect(b); b.connect(g); });
      g.connect(out); o.start(t + d); o.stop(t + d + len);
    }
  },
  siren: (t) => { for (let i = 0; i < 3; i++) ['sawtooth', 'square'].forEach((k, n) => { const o = tone(k, 430 + n * 5, t + i * 0.95, 0.94, 0.15, out, { filter: ['lowpass', 1900, 3] }); o.frequency.cancelScheduledValues(0); o.frequency.setValueAtTime(430, t + i * 0.95); o.frequency.linearRampToValueAtTime(960, t + i * 0.95 + 0.5); o.frequency.linearRampToValueAtTime(430, t + i * 0.95 + 0.93); }); },
  tada: (t) => [523, 659, 784, 1046].forEach((f, i) => tone('square', f * (1 + (i % 2) * 0.012), t + i * 0.09, 0.5, 0.09, out, { filter: ['lowpass', 2200, 1] })),
  trombone: (t) => [233, 220, 208, 185].forEach((f, i) => tone('sawtooth', f, t + i * 0.32, i === 3 ? 1 : 0.3, 0.2, out, { slide: i === 3 ? 160 : 0, filter: ['lowpass', 900, 3] })),
};
// The band gets out of the way of a punchline.
const LOUD = { rimshot: 1.6, groan: 1.8, siren: 3 };
function duck(len) { const t = ctx.currentTime; band.gain.cancelScheduledValues(t); band.gain.setTargetAtTime(0.03, t, 0.04); band.gain.setTargetAtTime(0.22, t + len, 0.3); }
export function fx(name, delay = 0) { if (!ready()) return; if (delay) later(() => fx(name), delay); else { if (LOUD[name]) duck(LOUD[name]); FX[name](ctx.currentTime + 0.01); } }

// The band. Notes are [semitones from C5, beats]. All three tunes are older than the parking lot.
const JINGLE = [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4], [5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5], [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2]];
const DECK = [[7, 1.5], [5, .5], [4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [0, 1], [2, .5], [4, .5], [5, .5], [2, .5], [4, 1.5], [2, .5], [0, 1], [-1, 1], [0, 2]];
const WISH = [[-5, 1], [0, 1], [0, .5], [2, .5], [0, .5], [-1, .5], [-3, 1], [-3, 1], [-3, 1], [2, 1], [2, .5], [4, .5], [2, .5], [0, .5], [-1, 1], [-5, 1], [-5, 1], [4, 1], [4, .5], [5, .5], [4, .5], [2, .5], [0, 1], [-3, 1], [-5, .5], [-5, .5], [-3, 1], [2, 1], [-1, 1], [0, 2]];
const PLAYERS = [
  { tune: JINGLE, beat: 0.3, base: 523, play: (f, t, l) => { // kazoo
    tone('sawtooth', f * 0.985, t, l, 0.4, band, { curve: 0.03, filter: ['bandpass', 1300, 1.4] }); tone('square', f * 1.012, t, l, 0.14, band, { curve: 0.03, filter: ['bandpass', 2300, 3] }); } },
  { tune: DECK, beat: 0.33, base: 262, play: (f, t, l) => [1, 1.26].forEach((k) => tone('sawtooth', f * k, t, l * 0.8, 0.26, band, { filter: ['lowpass', 1300, 4] })) }, // car horn
  { tune: WISH, beat: 0.37, base: 1046, play: (f, t) => { tone('sine', f, t, 0.8, 0.5, band, { curve: 0.003 }); tone('sine', f * 2.76, t, 0.35, 0.18, band, { curve: 0.003 }); } }, // doorbell
];
const song = new Map();
function perform(i) {
  if (!ready() || i >= bandSize || song.get(i)) return;
  song.set(i, true);
  const p = PLAYERS[i]; let at = ctx.currentTime + 0.05; let n = 0;
  const step = () => {
    if (!ready() || i >= bandSize) { song.delete(i); return; }
    while (at < ctx.currentTime + 0.35) {
      if (n >= p.tune.length) { n = 0; at += 1.2; continue; }
      const [s, b] = p.tune[n++]; p.play(p.base * 2 ** (s / 12), at, b * p.beat * 0.95); at += b * p.beat;
    }
    later(step, 120);
  };
  step();
}
function startBand() { song.clear(); for (let i = 0; i < bandSize; i++) later(() => perform(i), i * 700); }
// The nearer the nearest deadline, the more of them play at once.
export function setUrgency(days) {
  const size = days == null ? 1 : days <= 2 ? 3 : days <= 7 ? 2 : 1;
  if (size === bandSize && song.size) return;
  bandSize = Math.min(size, PLAYERS.length);
  if (ready()) for (let i = 0; i < bandSize; i++) perform(i);
}

let voiceJob = 0;
export async function speak(url) {
  if (!ready() || !url) return;
  const job = ++voiceJob;
  try {
    const sound = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
    if (!ready() || job !== voiceJob) return;
    const s = track(ctx.createBufferSource()); s.buffer = sound; const g = ctx.createGain(); g.gain.value = 0.75; s.connect(g); g.connect(out); s.start();
    duck(sound.duration);
  } catch { /* the words are on screen anyway */ }
}
