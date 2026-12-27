// Films the demo in DEMO.md in one real-time take: the real page, its real sound, the live model. Runs on the Sprite.
//   node scripts/film.mjs [out.mkv]      needs Xvfb, PulseAudio, ffmpeg and Chrome. DESK and SIZE=780x1560 can change.
// The clay fingerprint that marks each tap is added here and nowhere else, so visitors never see it.
import { execFileSync, spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { chrome } from '../art/chrome.mjs';

const out = process.argv[2] || '/tmp/take.mkv'; const desk = process.env.DESK || 'http://127.0.0.1:8080';
const [W, H] = (process.env.SIZE || '780x1560').split('x').map(Number); const screen = `:${90 + (process.pid % 9)}`;
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const env = { ...process.env, DISPLAY: screen, PULSE_SINK: 'film' }; Object.assign(process.env, env);

const xvfb = spawn('Xvfb', [screen, '-screen', '0', `${W}x${H}x24`, '-nocursor'], { stdio: 'ignore' });
execFileSync('pulseaudio', ['--start', '--exit-idle-time=-1']);
const sink = execFileSync('pactl', ['load-module', 'module-null-sink', 'sink_name=film', 'rate=48000']).toString().trim();
// Keeps the sound card awake. A sleeping one wakes up late, and the whole track lands two seconds early.
const awake = spawn('pacat', ['--playback', '--device=film', '--latency-msec=40', '/dev/zero'], { stdio: 'ignore' }); process.env.PULSE_LATENCY_MSEC = '40';
await sleep(800);
const c = await chrome(['--no-sandbox', '--kiosk', '--window-position=0,0', `--window-size=${W / 2},${H / 2}`, '--force-device-scale-factor=2', '--disable-gpu', '--disable-infobars', '--test-type', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--num-raster-threads=2']);
const marks = []; let film; let t0;
try {
  const p = await c.page({ width: W / 2, height: H / 2, scale: 2, mobile: false }); const js = (x) => p.evaluate(x);
  await p.s('Emulation.setScrollbarsHidden', { hidden: true }); await p.s('Page.bringToFront');
  await p.go(desk); await p.until(`document.querySelectorAll('.tile').length === 150 && document.querySelectorAll('#mode-note li').length === 4`);
  await js(`(() => { const css = document.createElement('style'); css.textContent = '.press { position: absolute; z-index: 99; width: 74px; aspect-ratio: 160/200; translate: -50% -50%; pointer-events: none; background: url(/art/print.webp) 0 0/100% 300%; filter: drop-shadow(0 3px 3px #35062a99); animation: press .95s steps(8) both; } @keyframes press { 0% { scale: 1.7; opacity: 0 } 14% { scale: .82; opacity: 1; rotate: -9deg } 26%, 70% { scale: 1; rotate: -9deg; opacity: 1 } 100% { scale: 1; opacity: 0; rotate: -9deg } }'; document.head.append(css);
    addEventListener('pointerdown', (e) => { const d = document.createElement('i'); d.className = 'press'; const held = e.target.closest('.says'); d.style.position = held ? 'fixed' : ''; d.style.left = (held ? e.clientX : e.pageX) + 'px'; d.style.top = (held ? e.clientY : e.pageY) + 'px'; document.body.append(d); setTimeout(() => d.remove(), 1000); }, true);
    new Image().src = '/art/print.webp'; window.frames_ = 0; (function f() { window.frames_++; requestAnimationFrame(f); })(); })()`);
  // Let every picture the film passes load first. A phone would have them by the second visit.
  await js(`Promise.all([...document.querySelectorAll('.clay')].map((a) => a.dataset.art).concat('shoebox', 'sock', 'siren').map((n) => fetch('/art/' + n + '.webp').then((r) => r.blob()))).then(() => 0)`);
  await p.wait(1500);

  film = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-thread_queue_size', '512', '-f', 'x11grab', '-framerate', '30', '-video_size', `${W}x${H}`, '-draw_mouse', '0', '-i', screen, '-thread_queue_size', '512', '-f', 'pulse', '-fragment_size', '3840', '-i', 'film.monitor', '-af', 'aresample=async=1:first_pts=0',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  t0 = Date.now(); let n0 = await js('frames_');
  const mark = async (what) => { const at = (Date.now() - t0) / 1000; const n = await js('frames_'); const last = marks.at(-1); marks.push({ at, what, n }); const q = await js('returnmas.nowPlaying()'); console.log(`${at.toFixed(1).padStart(5)}s ${what.padEnd(16)} ${last ? ((n - last.n) / (at - last.at)).toFixed(0) : '-'} fps, ${q.tunes} tunes`); };
  // A tap where the thing already is. p.tap() would jump the page to it.
  const tap = async (sel, what) => { const [x, y] = await js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (y < 0 || y > H / 2 - 95 && !/mute/.test(sel)) throw new Error(`${sel} is off screen at ${y}`); for (const type of ['mousePressed', 'mouseReleased']) await p.s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await mark(what || sel); };
  const glide = (sel, top, ms = 900) => js(`new Promise((done) => { const y0 = scrollY; const y1 = y0 + document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top - ${top}; const t = performance.now(); (function go(now) { const k = Math.min(1, Math.max(0, (now - t) / ${ms})); scrollTo(0, y0 + (y1 - y0) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2)); k < 1 ? requestAnimationFrame(go) : done(0); })(t); })`);
  await js(`document.querySelectorAll('.fake').forEach((b) => { b.dataset.say = b.innerText.replace(/\\s+/g, ' ').trim(); })`);

  await mark('open'); await p.wait(3800);
  await tap('#sample', 'sample gift');
  await p.until(`document.querySelector('.due')`, 9000); await mark('deadline');
  await p.until(`document.querySelector('.stamp')`, 9000); await mark('filed');
  await p.until(`document.querySelector('.joke')`, 25000); await mark('joke');
  await p.until(`!regift.hidden && !document.querySelector('#sample').disabled`, 15000);
  await tap('.joke .works', 'Groan'); await p.wait(2300);
  await glide('#note', 14); await mark('note'); await p.wait(3700);
  await js(`[...document.querySelectorAll('#people button')].find((b) => b.innerText === 'Uncle Gary').id = 'gary'`);
  await glide('#regift', 60, 700); await p.wait(900); await tap('#gary', 'Uncle Gary'); await p.wait(4000);
  await glide('#fakes', 150, 900); await p.wait(350);
  await tap('#fakes .fake:nth-child(1)', 'Honk'); await p.wait(2100);
  await tap('#fakes .fake:nth-child(2)', 'Skip ad'); await p.wait(2900);
  await tap('#fakes .fake:nth-child(3)', 'Manager'); await p.wait(3700);
  await glide('.mall', 26, 1300); await p.wait(700);
  await tap('[data-say^="Undo"]', 'Undo Christmas'); await p.wait(2900);
  await glide('[data-say^="Undo"]', 60, 500); await p.wait(200);
  await tap('.shop .tile', 'a shelf'); await p.wait(4000);
  await tap('.shop li:nth-child(2) .tile', 'another shelf'); await p.wait(4000);
  await tap('[data-say^="Free snow"]', 'Free snow'); await p.wait(2600);
  await tap('[data-say^="Refund"]', 'Refund'); await p.wait(2500);
  await tap('#mute', 'Mute'); await p.wait(4900); await mark('end');
  film.stdin.write('q'); await new Promise((r) => { film.on('exit', r); });
  const note = await js(`({ stamp: document.querySelector('.stamp').innerText, note: letter.innerText, pen: pen.innerText, joke: document.querySelector('.joke').innerText, errors: ${JSON.stringify(p.log)} })`);
  await writeFile(`${out}.json`, JSON.stringify({ marks, ...note }, null, 1)); console.log(note);
  await js(`fetch('/api/reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(() => 0)`);
} finally { if (film?.exitCode === null) film.kill(); await c.close(); awake.kill(); xvfb.kill(); try { execFileSync('pactl', ['unload-module', sink]); execFileSync('pulseaudio', ['--kill']); } catch { /* already gone */ } }
