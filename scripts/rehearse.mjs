// Runs the demo in DEMO.md on a phone-sized page and keeps one picture per shot in .tmp/demo, with the clock on each.
// DESK=http://127.0.0.1:8300 node scripts/rehearse.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chrome } from '../art/chrome.mjs';

const out = path.join(import.meta.dirname, '../.tmp/demo'); await mkdir(out, { recursive: true });
const c = await chrome();
try {
  const p = await c.page({ width: 390, height: 780, scale: 1, mobile: true });
  const js = (x) => p.evaluate(x);
  await p.go(process.env.DESK || 'http://127.0.0.1:8080'); await p.until(`document.querySelectorAll('.tile').length === 150 && document.querySelectorAll('#mode-note li').length === 4`); await p.wait(1500);
  const start = Date.now(); let n = 0;
  const shot = async (name) => {
    const s = await js(`(() => { const q = returnmas.nowPlaying(); return { says: says.innerText, tunes: q.tunes, sources: q.sources }; })()`);
    const at = ((Date.now() - start) / 1000).toFixed(1); await writeFile(path.join(out, `${String(++n).padStart(2, '0')}-${name}.png`), await p.shot());
    console.log(`${at.padStart(5)}s  ${name.padEnd(12)} ${s.tunes} tunes, ${s.sources} sounds  "${s.says}"`);
  };
  const see = (sel, block = 'center') => js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: '${block}', behavior: 'smooth' })`);
  await shot('open'); await p.wait(3000);
  await p.tap('#sample'); await p.wait(1200); await shot('gift');
  await p.until(`document.querySelector('.due')`, 9000); await p.wait(1200); await shot('deadline');
  await p.until(`document.querySelector('.stamp')`, 9000); await p.wait(700); await shot('filed');
  await p.until(`document.querySelector('.joke')`, 20000); await p.wait(2500); await shot('joke');
  await p.until(`!regift.hidden && !document.querySelector('#sample').disabled`, 15000);
  await see('#note', 'start'); await p.wait(3000); await shot('note');
  await js(`[...document.querySelectorAll('#people button')].find((b) => b.innerText === 'Uncle Gary').id = 'gary'`);
  await see('#regift', 'start'); await p.wait(1500); await p.tap('#gary'); await p.wait(1300); await shot('siren'); await p.wait(3000);
  await js(`document.querySelectorAll('.fake').forEach((b, i) => { b.id = 'fake' + i; })`);
  const fakes = await js(`[...document.querySelectorAll('.fake')].map((b) => b.innerText.replace(/\\s+/g, ' '))`);
  for (const want of [/speak to manager/i, /honk/i, /undo christmas/i, /aunt linda/i]) {
    const i = fakes.findIndex((f) => want.test(f)); if (i < 0) { console.log('no fake button like', want); continue; }
    await see(`#fake${i}`); await p.wait(900); await p.tap(`#fake${i}`); await p.wait(1300); await shot(`fake-${i}`); await p.wait(1200);
  }
  await see('[data-tile="gift-cactus"], [data-tile="alarm-clock"], .tile'); await p.wait(900); await js(`document.querySelector('[data-tile="gift-cactus"], [data-tile="alarm-clock"], .tile').id = 'pick'`); await p.tap('#pick'); await p.wait(1500); await shot('shelf'); await p.wait(3000);
  await shot('loudest'); await p.tap('#mute'); await p.wait(500); await shot('mute'); await p.wait(1200);
  await see('footer', 'end'); await p.wait(2500); await shot('whats-real');
  console.log('page errors:', p.log.length ? p.log.join(' | ').slice(0, 300) : 'none');
  await js(`fetch('/api/reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(() => 0)`);
} finally { await c.close(); }
