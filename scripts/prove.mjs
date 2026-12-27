// Drives the real server through the "Done means" list and prints what happened. Not a unit test in sight.
// Run: npm run prove      (starts its own servers on spare ports with throwaway data, then cleans up)
//      DESK=http://127.0.0.1:8080 npm run prove      (against a desk that is already running; it sweeps up after itself)
//      PART=desk, PART=live or PART=page runs one part, so they can go side by side
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { BANK, BY_REASON, GENERIC } from '../lib/connectors/standin-jokes.mjs';
import { JOKES } from '../public/jokes.js';
import { SAMPLES } from '../samples/samples.mjs';
import { proveLive } from './prove-live.mjs';
import { provePage } from './prove-page.mjs';

const root = path.join(import.meta.dirname, '..');
const dir = await mkdtemp(path.join(os.tmpdir(), 'returnmas-'));
const running = [];
let bad = 0;
const show = (ok, what, detail = '') => { if (!ok) bad++; console.log(`${ok ? ' ok ' : 'FAIL'}  ${what}${detail ? `  ${detail}` : ''}`); };
const head = (t) => console.log(`\n${t}`);

async function open(port, env = {}) {
  const p = spawn(process.execPath, ['server.mjs'], { cwd: root, env: { ...process.env, CONNECTORS: 'standin', PORT: port, DATA_DIR: path.join(dir, String(port)), ...env }, stdio: ['ignore', 'pipe', process.env.LOUD ? 'inherit' : 'ignore'] });
  running.push(p);
  await new Promise((ok, no) => { p.stdout.once('data', ok); p.once('exit', () => no(new Error('server did not start'))); });
  return `http://127.0.0.1:${port}`;
}
function visitor(base) {
  let cookie = '';
  const call = async (where, body) => {
    const r = await fetch(base + where, { method: body ? 'POST' : 'GET', headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
    return r;
  };
  return {
    call, cookie: () => cookie,
    json: async (w, b) => (await call(`/api/${w}`, b)).json(),
    async bring(job) { const out = {}; for (const l of (await (await call('/api/returns', job)).text()).trim().split('\n')) { const e = JSON.parse(l); out[e.step] = e; } return out; },
  };
}

const part = (p) => !process.env.PART || process.env.PART === p;
try {
  if (part('desk')) await proveDesk();
  if (part('live')) await proveLive(open, visitor, show, head);
  if (part('page')) await provePage(process.env.DESK || await open(8191), show, head);
} catch (e) { bad++; console.error(e); } finally {
  running.forEach((p) => p.kill());
  await rm(dir, { recursive: true, force: true });
}
console.log(bad ? `\n${bad} went wrong.` : '\nAll good.');
process.exitCode = bad ? 1 : 0;

async function proveDesk() {
  // DESK=http://127.0.0.1:8080 drives a desk that's already open, such as the one on the Sprite.
  const base = process.env.DESK || await open(8190);
  console.log(`Driving ${process.env.DESK ? `the desk already open at ${base}` : 'a fresh copy of the server'}`);
  const v = visitor(base);
  await v.json('desk');

  head('20 sample returns: the right deadline, or an honest "I don\'t know"');
  const done = [];
  for (const s of SAMPLES) {
    const r = await v.bring({ sample: s.id }); done.push({ s, r });
    const d = r.deadline.deadline; const got = d.status === 'final' ? 'final' : d.date;
    const where = d.source?.kind === 'receipt' ? 'receipt' : d.source ? `${d.source.store} page` : 'nothing to go on';
    show(got === s.expect && r.filed.box.ok, s.id.padEnd(17), `${String(got || "don't know").padEnd(11)} ${where}${d.why ? `, ${d.why}` : ''}${d.status === 'passed' ? ', already passed' : ''}`);
  }
  const official = done.filter(({ r }) => r.deadline.deadline.source?.kind === 'store-page');
  show(official.every(({ r }) => r.deadline.deadline.source.url.startsWith('https://')), `every store-page deadline carries its link`, `${official.length} of ${official.length}`);

  head('20 jokes: no repeats, each about its item');
  const jokes = done.map(({ r }) => r.joke.line);
  done.forEach(({ s, r }) => {
    const about = s.text.split(' from ')[0].split(' ').filter((w) => w.length > 3);
    // Two jokes name the item by its parts: a flamingo has a bill, a scale weighs options.
    const near = { 'flamingo-sweater': /bill/, 'karaoke': /karaoke|music/i, 'palm-tree': /inflat/i };
    const t = r.joke.line; show(about.some((w) => t.toLowerCase().includes(w.replace(/s$/, ''))) || near[s.id]?.test(t), s.id.padEnd(17), t);
  });
  show(new Set(jokes).size === 20, 'all different', `${new Set(jokes).size} of 20`);
  const again = []; for (let i = 0; i < 14; i++) again.push((await v.bring({ sample: 'boomerang' })).joke.line);
  show(new Set([...jokes, ...again]).size === 34, 'the same boomerang 14 more times, still no repeats');

  head('Thank-you notes');
  const slip = /\b(return|refund|exchange|receipt|regift|too small|too big|broken|duplicate)/i;
  show(done.every(({ r }) => r.note.note && !slip.test(r.note.note.text)), 'none of 20 mentions the return');
  const id = done[0].r.done.id;
  const mine = (await v.json('note', { id, tone: 'warm', sample: 'omg thank you!! see you sunday xo' })).note.text;
  show(mine === mine.toLowerCase() && mine.includes('!'), 'follows how you write', JSON.stringify(mine));

  head('5 regift traps');
  const giftId = (sid) => done.find(({ s }) => s.id === sid).r.done.id;
  const traps = [['the giver', 'flamingo-sweater', 'Aunt Linda', 'giver'], ["the giver's husband", 'flamingo-sweater', 'Uncle Gary', 'household'], ["the giver's wife", 'fruitcake', 'joyce', 'household'],
    ['candle warmer to someone who gave a wax melter', 'candle-warmer', 'Brenda from Accounting', 'lookalike'], ['same, but to her wife', 'candle-warmer', 'Joyce', 'lookalike']];
  for (const [what, sid, to, kind] of traps) { const r = await v.json('regift', { giftId: giftId(sid), to }); show(!r.ok && r.siren && r.kind === kind, what.padEnd(46), r.line); }
  head('5 safe regifts');
  for (const [sid, to] of [['flamingo-sweater', 'Marcus'], ['cactus', 'Joyce'], ['jeans', 'Neighbor Carl'], ['puzzle', 'Grandma Dot'], ['umbrella', 'Aunt Linda']]) { const r = await v.json('regift', { giftId: giftId(sid), to }); show(r.ok && !r.siren, `${sid} to ${to}`.padEnd(46), r.line || r.error); }

  head('Nagging, and the calendar feed');
  const desk = await v.json('desk');
  const days = desk.board.filter((b) => b.deadline.status === 'known').map((b) => b.deadline.daysLeft);
  show(days.every((d, i) => !i || d >= days[i - 1]) && desk.nearest === days[0], 'nearest deadline first', desk.line);
  const ics = await (await fetch(base + desk.calendar)).text();
  const dated = desk.board.filter((b) => b.deadline.date).length;
  show((ics.match(/BEGIN:VEVENT/g) || []).length === dated && ics.includes('DTSTART;VALUE=DATE:20270111'), 'the feed has every dated return', `${dated} events`);
  show((await fetch(`${base}/calendar/${'0'.repeat(32)}.ics`)).status === 404, 'a made-up calendar link gets nothing');

  head('Your own receipt');
  const typed = await v.bring({ text: 'candle warmer from Aunt Linda, Target, $24' });
  show(typed.deadline.deadline.why === 'no-date', "the design's typed line, which has no date", typed.deadline.line);
  const fixed = await v.json('fix', { id: typed.done.id, purchaseDate: '2026-12-05' });
  show(fixed.deadline.date === '2027-03-05', 'tell her the date and she counts it', fixed.line);
  const photo = await v.bring({ text: 'fancy socks from Grandma Dot, too small', file: { base64: (await readFile(path.join(root, 'samples/waffle-iron.png'))).toString('base64') } });
  show(photo.deadline.deadline.date === '2027-01-31' && photo.filed.box.receipt.path.endsWith('.png'), 'an uploaded photo is read and filed', photo.filed.box.receipt.path);
  const pdf = await v.bring({ text: 'slippers from Marcus', file: { base64: (await readFile(path.join(root, 'samples/slippers.pdf'))).toString('base64') } });
  show(pdf.deadline.deadline.date === '2027-01-10' && pdf.filed.box.receipt.path.endsWith('.pdf'), 'an uploaded PDF is read and filed');
  const fake = await v.call('/api/returns', { file: { base64: Buffer.from('<script>').toString('base64') } });
  show(fake.status === 415, 'something that is neither is turned away', (await fake.json()).error);
  const hers = await visitor(base).json('desk');
  show(hers.board.length === 1, "another visitor can't see any of it");

  head('Groaning teaches her');
  const w = visitor(base); await w.json('desk');
  const first = await w.bring({ sample: 'candle-warmer' });
  const roast = visitor(base); await roast.json('desk');
  const j1 = await roast.bring({ sample: 'alarm-clock' }); const j2 = await roast.bring({ sample: 'alarm-clock' }); // the second one is a roast
  for (let i = 0; i < 6; i++) await roast.json('groan', { joke: j2.joke.joke.id });
  const after = await roast.bring({ sample: 'candle-warmer' });
  await roast.bring({ sample: 'fruitcake' }); void j1;
  const a = await roast.bring({ sample: 'candle-warmer' }); const b = await w.bring({ sample: 'candle-warmer' });
  show([after, a].some((x) => x.joke.joke.style === 'roast') && b.joke.joke.style === 'pun' && first.joke.joke.style === 'pun', 'six groans at an insult get you an insult next', a.joke.line);

  head('The clay');
  const cast = Object.entries(await (await fetch(`${base}/art/manifest.json`)).json()).filter(([, m]) => m.kind !== 'page');
  const strips = []; // ten at a time, like a browser with manners
  const lines = Array.from({ length: 10 }, async (_, k) => { for (let i = k; i < cast.length; i += 10) {
    const [name, m] = cast[i];
    const f = Buffer.from(await (await fetch(`${base}/art/${name}.webp`)).arrayBuffer()); // a strip is three poses tall
    strips.push(f.toString('latin1', 8, 12) === 'WEBP' && f.readUIntLE(24, 3) + 1 === m.w && f.readUIntLE(27, 3) + 1 === m.h * 3 ? f.toString('base64') : name);
  } });
  await Promise.all(lines);
  const whole = strips.filter((s) => s.length > 999);
  show(new Set(whole).size === 150 && cast.length === 150, 'clay models served, all different, three poses each', `${new Set(whole).size} of 150`);
  const shelf = {}; cast.forEach(([, m]) => { shelf[m.kind] = (shelf[m.kind] || 0) + 1; });
  show(Object.values(shelf).join() === '30,20,15,25,20,20,20', 'every shelf is full', Object.entries(shelf).map(([k, n]) => `${k} ${n}`).join(', '));

  head('A joke for everything on the shelves');
  const others = [...BANK.flatMap((b) => b.jokes), ...Object.values(BY_REASON).flat(), ...GENERIC].map((j) => j.text);
  const all = [...Object.values(JOKES), ...others].map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' '));
  show(cast.every(([n]) => JOKES[n]) && Object.keys(JOKES).length === 150, 'all 150 have one');
  show(new Set(all).size === all.length, 'no repeats, counting the ones she tells at the desk', `${all.length} jokes, ${new Set(all).size} different`);
  // About its own thing: names it, or (for the few listed) names what it's known for.
  const known = { sign: /RETURNS sign/, 'sweater-candy-canes': /cane/, 'sweater-hoodie': /hoodie/, 'sweater-ohno': /OH NO/, 'sweater-stretched': /sleeves/, 'sweater-tank': /sleeve/, 'sweater-tiny': /XL/, 'sweater-two-neck': /neck and neck/, 'sweater-gift-wrap': /wrap/, 'flamingo-jogger': /jogger/, 'flamingo-shades': /Sunglasses/, 'flamingo-ring': /ring/, 'flamingo-skis': /skier/, 'flamingo-tangled': /lights/, 'flamingo-tutu': /tutu/, 'flamingo-two-heads': /Two heads/, 'flamingo-upside-down': /head first/, 'flamingo-buff': /arm day/, 'flamingo-asleep': /asleep/, 'coconuts-caroling': /coconuts/, 'palm-stump': /stumped/, 'gift-leaky-palm': /palm/, 'gift-puzzle': /three to five years/, 'gift-slippers': /loafers/, 'gift-watching': /gift/, 'mrs-claus': /Mrs. Claus/, 'penguin-tourist': /penguin/, raccoon: /garbage/, flo: /Flo/, snowman: /meltdown/, 'bulb-face': /light bulb/, bulbs: /lights/, 'candy-pole': /North Pole/, 'sign-hono': /HO HO NO/, 'sign-norefunds': /refund the weather/, 'sign-open': /open/, siren: /Wee-oo/, 'burst-wow': /WOW/, 'coin-slot': /apologies/, percent: /percent off/, stamper: /stamp/, 'thumbs-down': /thumbs down/, unplugged: /plugged in/, umbrella: /umbrella/ };
  const astray = Object.entries(JOKES).filter(([n, t]) => !(known[n]?.test(t) || n.split('-').some((x) => x.length > 2 && !['gift', 'sweater', 'sign', 'tag'].includes(x) && t.toLowerCase().includes(x.replace(/s$/, ''))))).map(([n]) => n);
  show(!astray.length, 'each one is about its own item', astray.join() || '150 of 150');

  if (process.env.DESK) for (const x of [v, w, roast]) await x.json('reset', {});

  head('When a connector is down, Flo says so');
  const c = visitor(await open(8192, { STANDIN_BREAK: 'box,pinecone' })); await c.json('desk');
  const r = await c.bring({ sample: 'flamingo-sweater' });
  show(!r.filed.box.ok && /NOT filed/.test(r.filed.line), 'no "Filed in Box" without a yes from Box', r.filed.line);
  const no = await c.json('regift', { giftId: r.done.id, to: 'Marcus' });
  show(!no.ok && no.kind === 'cannot-check', "no regift she can't check", no.line);
}
