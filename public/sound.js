// Everything you hear is made here, in the browser, on purpose. One gate for all of it: Mute shuts the gate,
// stops what's playing and forgets what was queued.
let ctx = null; let out = null; let band = null; let lead = null; let muted = false; let bandSize = 0;
let voiceJob = 0; let encore = 0; let encoreOff; // encore: extra players the fake buttons have let in
const song = new Map();
const playing = new Set(); const timers = new Set();
try { muted = localStorage.getItem('muted') === '1'; } catch { /* private window */ }

const track = (n) => { playing.add(n); n.onended = () => playing.delete(n); return n; };
const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
function hush() {
  voiceJob += 1; // a line still on its way from the server is forgotten too
  timers.forEach(clearTimeout); timers.clear(); encore = 0; song.clear();
  playing.forEach((n) => { try { n.stop(); } catch { /* already done */ } }); playing.clear();
}
export const isMuted = () => muted;
export const nowPlaying = () => ({ muted, sources: playing.size, queued: timers.size, state: ctx?.state || 'none', gate: out?.gain.value ?? 0, tunes: song.size, heard: [...heard] });

// Browsers only allow sound after a tap, so the first tap opens the gate.
export function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = muted ? 0 : 0.8;
    const squash = ctx.createDynamicsCompressor(); out.connect(squash); squash.connect(ctx.destination);
    band = ctx.createGain(); band.gain.value = 0.2; band.connect(out);
    lead = ctx.createGain(); lead.gain.value = 0.2; lead.connect(out);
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
  // one for each fake button
  hold: (t) => [0, 0.5, 2, 2.5].forEach((d) => [440, 480].forEach((f) => tone('sine', f, t + d, 0.4, 0.16))), // your call is important
  rewind: (t) => { for (let i = 0; i < 14; i++) tone('sawtooth', 300 + i * 95, t + i * 0.07, 0.08, 0.1, out, { slide: 900 + i * 160, filter: ['bandpass', 1500, 2] }); hiss(t, 1, 0.15, 'highpass', 3000); },
  buzz: (t) => { tone('sawtooth', 98, t, 0.7, 0.3, out, { filter: ['lowpass', 900, 1] }); tone('square', 104, t, 0.7, 0.16); }, // wrong answer
  raspberry: (t) => { for (let i = 0; i < 26; i++) tone('sawtooth', 120 - i * 2 + Math.random() * 25, t + i * 0.034, 0.028, 0.34, out, { filter: ['lowpass', 700, 4] }); hiss(t, 0.9, 0.12, 'bandpass', 500, 2); },
  sleighbells: (t) => { for (let i = 0; i < 12; i++) [4100, 5300, 6700].forEach((f) => tone('sine', f * (0.98 + Math.random() * 0.05), t + i * 0.13 + (i % 2) * 0.03, 0.1, 0.055, out, { curve: 0.002 })); },
  bighonk: (t) => { [185, 233, 277, 330].forEach((f) => { tone('sawtooth', f, t, 0.22, 0.17, out, { filter: ['lowpass', 1600, 3] }); tone('sawtooth', f * 0.99, t + 0.3, 1.1, 0.17, out, { slide: f * 0.93, filter: ['lowpass', 1600, 3] }); }); },
  ticket: (t) => { for (let i = 0; i < 14; i++) hiss(t + i * 0.04, 0.03, 0.3, 'bandpass', 1500 + i * 60, 5); hiss(t + 0.62, 0.14, 0.7, 'highpass', 2500); tone('sine', 1318, t + 0.8, 0.5, 0.2); },
  boing: (t) => { const o = tone('triangle', 180, t, 0.8, 0.55); const w = track(ctx.createOscillator()); const d = ctx.createGain(); w.frequency.setValueAtTime(24, t); w.frequency.linearRampToValueAtTime(9, t + 0.8); d.gain.setValueAtTime(130, t); d.gain.linearRampToValueAtTime(4, t + 0.8); w.connect(d); d.connect(o.frequency); w.start(t); w.stop(t + 0.85); },
  inflate: (t) => { for (let i = 0; i < 4; i++) hiss(t + i * 0.28, 0.2, 0.35, 'bandpass', 700 + i * 350, 2); tone('sine', 220, t, 1.15, 0.2, out, { slide: 900 }); hiss(t + 1.2, 0.09, 1, 'lowpass', 3500); tone('square', 700, t + 1.25, 1.1, 0.1, out, { slide: 90, filter: ['bandpass', 900, 6] }); },
  drip: (t) => [0, 0.3, 0.52, 0.95, 1.2].forEach((d, i) => tone('sine', 700 + (i % 3) * 180, t + d, 0.09, 0.42, out, { slide: 1500 + i * 120, curve: 0.004 })),
  stampede: (t) => { for (let i = 0; i < 34; i++) { tone('sine', 90 + Math.random() * 60, t + i * 0.055 + Math.random() * 0.03, 0.08, 0.4, out, { slide: 50, curve: 0.002 }); if (i % 6 === 0) [430, 610].forEach((f) => tone('sawtooth', f, t + i * 0.055, 0.16, 0.08, out, { slide: f * 0.7, filter: ['bandpass', 1100, 3] })); } },
  gasp: (t) => { hiss(t, 0.02, 0.01, 'bandpass', 900); for (let i = 0; i < 8; i++) hiss(t + i * 0.05, 0.12, 0.08 + i * 0.05, 'bandpass', 700 + i * 200, 2); [660, 990].forEach((f) => tone('sawtooth', f * 0.8, t + 0.5, 0.55, 0.11, out, { slide: f * 1.35, filter: ['bandpass', 1400, 4] })); },
  powerdown: (t) => { hiss(t, 0.05, 0.8, 'bandpass', 1800); tone('sawtooth', 420, t + 0.06, 1.5, 0.22, out, { slide: 28, filter: ['lowpass', 1200, 2] }); tone('square', 210, t + 0.06, 1.5, 0.1, out, { slide: 20, filter: ['lowpass', 700, 1] }); },
  elevator: (t) => { hiss(t, 0.7, 0.2, 'lowpass', 500); [784, 622].forEach((f, i) => [1, 2.4].forEach((k) => tone('sine', f * k, t + 0.75 + i * 0.4, 0.9, 0.22 / k, out, { curve: 0.003 }))); },
  coins: (t) => { for (let i = 0; i < 9; i++) { const f = 2400 + Math.random() * 1900; const d = 0.03 + i * i * 0.017; tone('triangle', f, t + d, 0.18, 0.17, out, { curve: 0.001 }); tone('sine', f * 1.51, t + d, 0.1, 0.09, out, { curve: 0.001 }); } },
  thud: (t) => { tone('sine', 700, t, 0.5, 0.16, out, { slide: 160 }); tone('sine', 95, t + 0.5, 0.5, 1, out, { slide: 28, curve: 0.002 }); hiss(t + 0.5, 0.25, 0.8, 'lowpass', 400); for (let i = 0; i < 5; i++) hiss(t + 0.75 + i * 0.09, 0.04, 0.2, 'bandpass', 2000 + i * 400, 4); },
  nope: (t) => { tone('sine', 140, t, 0.2, 0.9, out, { slide: 40, curve: 0.002 }); [330, 247].forEach((f, i) => tone('sawtooth', f, t + 0.15 + i * 0.24, 0.22, 0.24, out, { slide: f * 0.88, filter: ['bandpass', 600, 2] })); },
  modem: (t) => { [1200, 2100, 1650, 980, 2400].forEach((f, i) => tone('square', f, t + i * 0.13, 0.13, 0.07)); hiss(t + 0.65, 0.9, 0.22, 'bandpass', 1900, 1.5); tone('sawtooth', 1070, t + 0.7, 0.9, 0.05, out, { slide: 2225 }); },
  coinspin: (t) => { for (let i = 0; i < 26; i++) tone('triangle', 1900 + (i % 2) * 260, t + 1.5 * (1 - (1 - i / 26) ** 2), 0.05, 0.16, out, { curve: 0.001 }); },
  zap: (t) => { for (let i = 0; i < 7; i++) tone('sawtooth', 60 + Math.random() * 1600, t + i * 0.045, 0.05, 0.22, out, { slide: 50 + Math.random() * 900 }); hiss(t, 0.35, 0.5, 'highpass', 4000); },
  oneclap: (t) => [0, 0.75, 1.5].forEach((d) => { hiss(t + d, 0.07, 1, 'bandpass', 1300, 1.2); hiss(t + d + 0.09, 0.18, 0.13, 'bandpass', 900); }), // one person, not convinced
  chomp: (t) => [0, 0.3].forEach((d) => { tone('square', 160, t + d, 0.09, 0.4, out, { slide: 60, filter: ['lowpass', 800, 2] }); for (let i = 0; i < 4; i++) hiss(t + d + i * 0.022, 0.03, 0.55, 'bandpass', 1500 + i * 700, 3); }),
  plop: (t) => { tone('sine', 1200, t, 0.35, 0.2, out, { slide: 250 }); tone('sine', 260, t + 0.36, 0.12, 0.7, out, { slide: 900, curve: 0.003 }); },
  flush: (t) => { hiss(t, 0.05, 0.5, 'bandpass', 2000); for (let i = 0; i < 9; i++) hiss(t + 0.1 + i * 0.17, 0.34, 0.5 - i * 0.045, 'bandpass', 1500 - i * 130, 1.4); for (let i = 0; i < 6; i++) tone('sine', 190 - i * 14, t + 1.35 + i * 0.11, 0.1, 0.32, out, { slide: 330 - i * 20 }); },
  // and three for the shelves
  squawk: (t) => [[620, 0.13], [840, 0.1], [510, 0.3]].reduce((at, [f, l]) => { tone('sawtooth', f, at, l, 0.26, out, { slide: f * 0.72, filter: ['bandpass', 1500, 5] }); return at + l + 0.03; }, t),
  kaching: (t) => { hiss(t, 0.05, 0.7, 'bandpass', 2600, 3); hiss(t + 0.1, 0.07, 0.6, 'lowpass', 900); [2637, 3520, 5274].forEach((f) => tone('sine', f, t + 0.2, 0.9, 0.15, out, { curve: 0.002 })); },
  crickets: (t) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) tone('sine', 4300 + k * 60, t + k * 0.55 + i * 0.045, 0.03, 0.14, out, { curve: 0.004 }); },
};
export const EFFECTS = Object.keys(FX);
// The band gets out of the way of a punchline.
const LOUD = { rimshot: 1.6, groan: 1.8, siren: 3 };
function duck(len) { const t = ctx.currentTime; [[band, 0.03], [lead, 0.1]].forEach(([b, low]) => { b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(low, t, 0.04); b.gain.setTargetAtTime(0.2, t + len, 0.3); }); } // you can still hum the first tune under her
const heard = []; // the last few effects that really played, so the proof can check
export function fx(name, delay = 0) {
  if (!ready() || playing.size > 600) return; // even a cacophony has a fire code
  if (delay) { later(() => fx(name), delay); return; }
  if (LOUD[name]) duck(LOUD[name]);
  FX[name](ctx.currentTime + 0.01); heard.push(name); if (heard.length > 200) heard.shift();
}

// The band. Notes are [semitones from C5, beats]. All eight tunes are older than the parking lot, and nobody owns them.
const JINGLE = [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4], [5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5], [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2]];
const DECK = [[7, 1.5], [5, .5], [4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [0, 1], [2, .5], [4, .5], [5, .5], [2, .5], [4, 1.5], [2, .5], [0, 1], [-1, 1], [0, 2]];
const WISH = [[-5, 1], [0, 1], [0, .5], [2, .5], [0, .5], [-1, .5], [-3, 1], [-3, 1], [-3, 1], [2, 1], [2, .5], [4, .5], [2, .5], [0, .5], [-1, 1], [-5, 1], [-5, 1], [4, 1], [4, .5], [5, .5], [4, .5], [2, .5], [0, 1], [-3, 1], [-5, .5], [-5, .5], [-3, 1], [2, 1], [-1, 1], [0, 2]];
const TREE_A = [[-5, .5], [0, .75], [0, .25], [0, 1], [2, 1], [4, .75], [4, .25], [4, 1.5], [4, .5], [2, .5], [4, .5], [5, 1], [-1, 1], [2, 1], [0, .5]];
const TREE = [...TREE_A, ...TREE_A, [7, .5], [7, .5], [4, .5], [9, 1.5], [7, .5], [7, .5], [5, .5], [5, 1.5], [5, .5], [5, .5], [2, .5], [7, 1.5], [5, .5], [5, .5], [4, .5], [4, 1.5], ...TREE_A];
const ROOF_A = [[7, 1], [7, .5], [9, .5], [7, 1], [4, 1]];
const ROOF = [...ROOF_A, [0, 1], [4, 1], [7, 2], [9, 1], [9, 1], [7, 1], [4, 1], [2, 1], [7, 1], [7, 2], ...ROOF_A, [2, .5], [0, 1], [4, .5], [7, 2], [9, 1], [9, .5], [9, .5], [7, .5], [7, .5], [4, 1], [2, 1], [7, 1], [0, 2],
  [5, 1], [5, 1], [9, 2], [7, 1], [7, .5], [7, .5], [4, 2], [2, 1], [5, 1], [5, 2], [4, 1], [7, .5], [7, .5], [0, 1], [4, 1], ...ROOF_A, [5, 1], [7, 1], [9, 2], ...ROOF_A, [4, 1], [2, 1], [7, 1], [0, 2]];
const JOY_A = [[12, .5], [12, .5], [11, .5], [9, .5], [7, .5], [7, .75], [5, .25], [4, .5]];
const JOY = [[12, 1], [11, .75], [9, .25], [7, 1.5], [5, .5], [4, 1], [2, 1], [0, 1.5], [7, .5], [9, 1.5], [9, .5], [11, 1.5], [11, .5], [12, 2], ...JOY_A, ...JOY_A, [4, .5], [4, .5], [4, .5], [4, .5], [4, .25], [5, .25], [7, 1.5], [5, .25], [4, .25], [2, .5], [2, .5], [2, .5], [2, .25], [4, .25], [5, 1.5], [4, .25], [2, .25], [0, .5], [12, 1], [9, .5], [7, .75], [5, .25], [4, .5], [5, .5], [4, 1], [2, 1], [0, 2]];
const TWELVE = [[-5, .5], [-5, .5], [0, 1], [0, .5], [0, .5], [0, 1], [-1, .5], [0, .5], [2, .5], [4, .5], [5, .5], [2, .5], [4, 1.5], [4, .25], [5, .25], [7, .5], [9, .5], [5, .5], [4, .5], [0, 1], [2, 1], [0, 2]];
const SYNE = [[-5, 1], [0, 1.5], [0, .5], [0, 1], [4, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [0, .5], [4, 1], [7, 1], [9, 3], [9, 1], [7, 1.5], [4, .5], [4, 1], [0, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [-3, .5], [-3, 1], [-5, 1], [0, 3]];
const PLAYERS = [
  { tune: JINGLE, beat: 0.3, base: 523, play: (f, t, l) => { // kazoo
    tone('sawtooth', f * 0.985, t, l, 0.75, lead, { curve: 0.03, filter: ['bandpass', 1300, 1.4] }); tone('square', f * 1.012, t, l, 0.24, lead, { curve: 0.03, filter: ['bandpass', 2300, 3] }); } },
  { tune: DECK, beat: 0.33, base: 262, play: (f, t, l) => [1, 1.26].forEach((k) => tone('sawtooth', f * k, t, l * 0.8, 0.26, band, { filter: ['lowpass', 1300, 4] })) }, // car horn
  { tune: WISH, beat: 0.37, base: 1046, play: (f, t) => { tone('sine', f, t, 0.8, 0.5, band, { curve: 0.003 }); tone('sine', f * 2.76, t, 0.35, 0.18, band, { curve: 0.003 }); } }, // doorbell
  { tune: TREE, beat: 0.52, base: 784, play: (f, t) => [1, 1.04, 2.92].forEach((k, i) => tone('triangle', f * k, t, 1.3 - i * 0.4, 0.42 / (i + 1), band, { curve: 0.002 })) }, // bells, dropped down some stairs
  { tune: ROOF, beat: 0.25, base: 1174, play: (f, t, l) => { tone('sine', f * 0.8, t, Math.min(l, 0.2), 0.5, band, { slide: f * 1.04, curve: 0.01 }); tone('square', f * 1.5, t, 0.05, 0.1, band, { slide: f * 2 }); } }, // rubber duck
  { tune: JOY, beat: 0.46, base: 98, play: (f, t, l) => [1, 1.5, 2.02].forEach((k) => tone('sawtooth', f * k, t, l, 0.34, band, { curve: 0.05, filter: ['lowpass', 620, 5] })) }, // foghorn
  { tune: TWELVE, beat: 0.42, base: 660, play: (f, t, l) => { tone('sine', f * 0.94, t, l * 1.1, 0.42, band, { slide: f * 1.03, curve: 0.08 }); tone('sine', f * 1.005, t, l * 1.1, 0.16, band, { slide: f * 0.97, curve: 0.1 }); } }, // haunted saw
  { tune: SYNE, beat: 0.4, base: 196, play: (f, t, l) => { tone('sawtooth', f * 0.93, t, l, 0.5, band, { slide: f * 1.02, curve: 0.06, filter: ['lowpass', 850, 4] }); tone('sawtooth', f * 1.5 * 0.97, t + 0.07, l * 0.7, 0.18, band, { filter: ['lowpass', 1100, 3] }); } }, // trombone, after the party
];
export const TUNES = PLAYERS.length;
const size = () => Math.min(PLAYERS.length, bandSize + encore);
function perform(i) {
  if (!ready() || i >= size() || song.get(i)) return;
  song.set(i, true);
  const p = PLAYERS[i]; let at = ctx.currentTime + 0.05; let n = 0;
  const step = () => {
    if (!ready() || i >= size()) { song.delete(i); return; }
    while (at < ctx.currentTime + 0.35) {
      if (n >= p.tune.length) { n = 0; at += 1.2; continue; }
      const [s, b] = p.tune[n++]; p.play(p.base * 2 ** (s / 12), at, b * p.beat * 0.95); at += b * p.beat;
    }
    later(step, 120);
  };
  step();
}
// After the bell, one kazoo gets a few seconds alone. Then the others ruin it, one at a time.
function startBand() { for (let i = 0; i < size(); i++) later(() => perform(i), i ? 5000 + i * 1200 : 800); }
// The nearer the nearest deadline, the more of them play at once. On the last day it's all eight.
export function setUrgency(days) {
  const n = days == null ? 1 : days <= 0 ? 8 : days <= 2 ? 6 : days <= 7 ? 4 : days <= 14 ? 3 : 2;
  if (n === bandSize && song.size) return;
  bandSize = n;
  if (ready()) startBand();
}
// Every fake button lets one more player in. They leave when it has been quiet for a while.
export function pileOn() {
  if (!ready()) return;
  encore = Math.min(PLAYERS.length, encore + 1); for (let i = 0; i < size(); i++) perform(i);
  clearTimeout(encoreOff); timers.delete(encoreOff); encoreOff = later(() => { encore = 0; }, 25000);
}

let tellVoice = () => {};
export const onVoice = (f) => { tellVoice = f; }; // told who spoke: the real voice, the practice one, or the spare
export async function speak(url) {
  if (!ready() || !url) return;
  const job = ++voiceJob;
  try {
    const r = await fetch(url);
    const sound = await ctx.decodeAudioData(await r.arrayBuffer());
    if (!ready() || job !== voiceJob) return;
    tellVoice(r.headers.get('x-flo-voice'));
    const s = track(ctx.createBufferSource()); s.buffer = sound; const g = ctx.createGain(); g.gain.value = 0.75; s.connect(g); g.connect(out); s.start();
    duck(sound.duration);
  } catch { /* the words are on screen anyway */ }
}
