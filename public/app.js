import { openFakes } from './fakes.js';
import { JOKES } from './jokes.js';
import { propFor } from './props.js';
import { EFFECTS, fx, isMuted, nowPlaying, onVoice, setMuted, setUrgency, speak, TUNES, wake } from './sound.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const niceDate = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
window.returnmas = { nowPlaying, fx, EFFECTS, TUNES }; // so anyone can check that Mute means mute

// ---- clay: pictures load as they come near the screen, and hold still when they leave it
const sizes = fetch('/art/manifest.json').then((r) => r.json());
const seen = new IntersectionObserver((all) => all.forEach(async (e) => {
  const a = e.target; a.classList.toggle('asleep', !e.isIntersecting);
  if (e.isIntersecting && !a.style.backgroundImage) a.style.backgroundImage = `url(/art/${a.dataset.art}.webp)`;
}), { rootMargin: '250px' });
async function mould(root = document) {
  const s = await sizes;
  root.querySelectorAll('.clay').forEach((a, i) => {
    const { w, h } = s[a.dataset.art];
    if (!a.classList.contains('face')) a.style.aspectRatio = `${w}/${h}`;
    a.style.animationDelay = `${-(i * 0.137) % 0.375}s`; a.setAttribute('aria-hidden', 'true'); seen.observe(a);
  });
}
const clay = (art) => { const i = el('i', { className: 'clay' }); i.dataset.art = art; return i; };
mould();

// ---- the strip mall: every clay model in the manifest, one shop per kind
const SHOPS = { sweater: 'Ugly Sweater Outlet', flamingo: 'Flamingos, Flamingos, Flamingos', tropical: 'Snowbird Travel', gift: 'Returned to Sender', staff: 'Now Hiring (please)', light: 'Lights, Mostly Working', stamp: 'Buttons & Regrets' };
sizes.then((all) => {
  const fakes = openFakes({ manifest: sizes, still: calm, say: (line) => { if (!busy) say(line); } }); // never talks over a real return
  const three = () => fakes.splice(0, 3);
  $('#fakes').append(...three());
  $('#shelves').replaceChildren(...Object.entries(SHOPS).flatMap(([kind, shop]) => [el('div', { className: 'fakes', ariaHidden: 'true' }, ...three()), el('section', { className: 'shop' }, el('h3', {}, shop), el('ul', {},
    ...Object.entries(all).filter(([, m]) => m.kind === kind).map(([name, { w, h, label }]) => {
      const c = clay(name); c.style.width = `${Math.min(1, w / h) * 100}%`;
      const b = el('button', { type: 'button', className: 'tile' }, el('div', {}, c), label); b.dataset.tile = name; b.onclick = () => takeBack(name, label, b);
      return el('li', { className: w / h > 3 ? 'wide' : '' }, b);
    })))]));
  mould($('#fakes')); mould($('#shelves'));
});

// Tap anything on a shelf and Flo takes it back, with its own joke. It never touches your real returns.
const AFTER = ['Next!', "I'm here all week. It's a lease.", "Don't clap. It only encourages me.", 'That one took me a year.', 'You can groan. Everybody groans.', "I don't write them. I do write them."];
let slipOff; let tapped = 0;
function takeBack(name, label, tile) {
  wake(); const quiet = tapped % 7 === 6; // one in seven gets the silence it deserves
  fx(['kaching', 'squawk', 'boing'][tapped % 3]); fx(quiet ? 'crickets' : 'rimshot', 900); if (!quiet) fx('groan', 1900);
  if (!calm) tile.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.25, .75)' }, { transform: 'translateY(-26px) rotate(14deg)' }, { transform: 'rotate(-9deg)' }, { transform: 'none' }], 620);
  const slip = el('div', { className: 'slab paper slip' }, clay(name), el('div', {}, el('small', {}, `Returned: ${label}`), el('p', {}, JOKES[name])));
  $('#slip').replaceChildren(slip); mould($('#slip')); if (!busy) say(AFTER[tapped % AFTER.length]); tapped += 1;
  clearTimeout(slipOff); slipOff = setTimeout(() => { $('#slip').replaceChildren(); }, 7000);
}

// ---- talking to the desk
const tz = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
async function ask(path, body) {
  const r = await fetch(`/api/${path}?tz=${tz}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const d = await r.json().catch(() => ({ error: 'The line went dead. Try again.' }));
  if (!r.ok) throw new Error(d.error);
  return d;
}
function say(line, voice) { $('#says').textContent = line; if (voice) speak(voice); }
const oops = (e) => { say(e instanceof TypeError ? "I can't reach the desk. Check your connection and try again." : e.message); fx('honk'); };

// Which services are real right now. The server says; this never guesses.
const JOBS = { box: ['Box', 'files the receipts', "Receipts go in Flo's shoebox, which is a folder on this desk's own computer."], model: ['An AI model, through OpenRouter,', 'writes notes and tries out jokes for the sample gifts', 'Flo writes the notes and tells her own jokes.'], pinecone: ['Pinecone', 'remembers who gave what', 'A small practice memory fills in.'], deepgram: ['Deepgram', "is Flo's voice", 'A squawk fills in.'] };
function showServices(now) {
  $('#mode-note').replaceChildren(...Object.entries(JOBS).map(([k, [name, does, instead]]) => {
    const s = now[k]; const real = !['standin', 'waiting'].includes(s);
    const words = s === 'live' ? `${name} ${does}.${k === 'model' && desk?.keepsPrivate ? ' Your own gifts never go to it.' : ''}` : s === 'untried' ? `${name} is connected. Flo hasn't needed it since she woke up.` : s === 'busy' ? `${name} was too busy last time. ${instead}` : s === 'down' ? `${name} ${does}, but didn't answer last time.` : s === 'budget' ? `${name} has spent its allowance. ${instead}` : s === 'credit' ? `${name} is connected but has no credit. ${instead}`
      : `${name} isn't connected${s === 'waiting' ? ' all the way' : ''} yet. ${instead}`;
    const li = el('li', {}, el('b', {}, real ? ({ live: 'Real', untried: 'Untried' }[s] || 'Trouble') : k === 'box' ? 'Shoebox' : 'Practice'), ` ${words}`); li.dataset.service = k; li.dataset.state = s; return li;
  }));
  $('#box-warning').hidden = $('#box-stays').hidden = ['standin', 'waiting'].includes(now.box);
}
onVoice((by) => { if (by === 'fallback') { $('#says').append(el('small', {}, " (That was my spare squawk. My real voice didn't answer.)")); ask('services').then(showServices, () => {}); } });

let desk = null; let current = null; let nextSample = 0; let busy = false; let tone = 'warm';
function showDesk(d) {
  desk = d;
  showServices(d.services); $('#own-private').hidden = !d.keepsPrivate;
  $('#visits').textContent = String(d.visits).padStart(7, '0');
  const webcal = new URL(d.calendar, location.href); $('#cal').href = webcal.href.replace(/^https?/, 'webcal');
  $('#board').replaceChildren(...d.board.map(({ id, item, giver, store, deadline: q }) => {
    const n = q.status === 'known' ? String(q.daysLeft) : q.status === 'unknown' ? '?' : q.status === 'final' ? 'nope' : 'late';
    const number = el('div', { className: 'n' }, n, q.status === 'known' ? el('small', {}, q.daysLeft === 1 ? 'day left' : 'days left') : null);
    if (n.length > 2) number.style.fontSize = '25px';
    const when = q.status === 'known' ? `by ${niceDate(q.date)}` : q.status === 'passed' ? `was due ${niceDate(q.date)}` : q.status === 'final' ? 'all sales final' : "Flo doesn't know the date";
    const done = el('button', { className: 'works red', textContent: "It's gone" }); done.setAttribute('aria-label', `The ${item}${giver ? ` from ${giver}` : ''} is gone, stop nagging`);
    done.onclick = async () => { try { const r = await ask('fix', { id, done: true }); fx('tada'); say(r.line, r.voice); showDesk(r.desk); } catch (e) { oops(e); } };
    return el('li', {}, number, el('div', {}, el('b', {}, cap(item)), giver ? ` from ${giver}` : '', el('br'), [store, when].filter(Boolean).join(', ')), done);
  }));
  if (!d.board.length) $('#board').append(el('li', {}, el('div', { className: 'n' }, '0'), el('div', {}, 'Nothing to nag about. Show Flo a gift.')));
  $('#people').replaceChildren(...d.people.map(({ name }) => { const b = el('button', { className: 'works yellow', type: 'button', textContent: name }); b.onclick = () => regift(name); return b; }));
  setUrgency(d.nearest);
}

// ---- one return
let scrolled = false; ['wheel', 'touchmove', 'keydown'].forEach((t) => addEventListener(t, () => { scrolled = true; }, { passive: true }));
const look = (e, block = 'center') => { if (!scrolled) e.scrollIntoView({ block, behavior: calm ? 'auto' : 'smooth' }); };
const pause = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 350) : ms));
function print(node, block) { node.classList.add('print'); $('#receipt').append(node); fx('printer'); look(node, block); return node; }

function dueBlock(q, id) {
  const box = el('div', { className: `due ${q.status}` });
  const src = q.source;
  if (q.date) {
    box.append(q.status === 'passed' ? 'Too late. It was due back' : 'Take it back by', el('b', {}, `${q.pretty.split(', ')[0]}, `, el('span', {}, q.pretty.split(', ').slice(1).join(', '))),
      q.status === 'passed' ? `That was ${-q.daysLeft} days ago.` : q.daysLeft === 0 ? 'That is TODAY.' : `${q.daysLeft} ${q.daysLeft === 1 ? 'day' : 'days'} left`);
  } else if (q.status === 'final') box.append('Take it back by', el('b', {}, 'Never. All sales final.'));
  else box.append('Take it back by', el('b', {}, "I don't know."), { 'no-date': 'There is no purchase date.', 'no-store': 'There is no store and no policy.', 'no-policy': "No policy on the receipt, and I don't have this store's official page.", 'unreadable-policy': "I can't turn the printed policy into a date.", 'page-silent': "The store's page doesn't cover this." }[q.why]);
  if (src?.kind === 'receipt') box.append(el('small', {}, 'Printed on the receipt:'), el('q', {}, src.quote));
  if (src?.kind === 'store-page') {
    if (src.quote) box.append(el('small', {}, `From ${src.store}'s official page:`), el('q', {}, src.quote));
    const a = el('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer', textContent: `Read ${src.store}'s policy` });
    box.append(el('small', {}, a, `, which I checked ${niceDate(src.checked)}`));
  }
  if (q.note) box.append(el('small', {}, q.note));
  if (q.why === 'no-date' && id) {
    const input = el('input', { type: 'date', max: new Date().toISOString().slice(0, 10), required: true, id: 'bought' });
    const label = el('label', { htmlFor: 'bought', textContent: 'Know when it was bought?' });
    const f = el('form', { className: 'ask' }, label, input, el('button', { className: 'works red', textContent: 'Count it' }));
    f.onsubmit = async (ev) => { ev.preventDefault(); try { const r = await ask('fix', { id, purchaseDate: input.value }); $('#row-bought').textContent = niceDate(input.value); const fresh = dueBlock(r.deadline, id); fresh.classList.add('print'); box.replaceWith(fresh); fx('printer'); say(r.line, r.voice); showDesk(r.desk); } catch (e) { oops(e); } };
    box.append(f);
  }
  return box;
}

const steps = {
  async read(d) {
    current = { ...d }; tone = 'warm'; markTone();
    const prop = $('#on-desk');
    prop.dataset.art = propFor(d.item); prop.style.backgroundImage = ''; prop.hidden = false; prop.classList.remove('drop'); void prop.offsetWidth; prop.classList.add('drop'); await mould($('.scene')); prop.style.backgroundImage = `url(/art/${prop.dataset.art}.webp)`;
    $('#receipt').replaceChildren(); $('#counter').hidden = false; $('#note').hidden = $('#regift').hidden = $('.again').hidden = true; $('#verdict').replaceChildren(); $('#house-form').hidden = true;
    const rows = [['Item', cap(d.item)], ['Problem', d.reason && cap(d.reason)], ['From', d.giver], ['Store', d.store], ['Paid', d.price && `$${d.price.toFixed(2)}`], ['Bought', d.purchaseDate && niceDate(d.purchaseDate)]];
    print(el('div', {}, el('h2', {}, 'Merry Returnmas'), el('p', { className: 'where' }, 'North Pole, Florida'), el('dl', {}, ...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', { id: `row-${k.toLowerCase()}` }, v || "didn't say")]))));
    say(d.line, d.voice); await pause(1900);
  },
  async deadline(d) { current.deadline = d.deadline; print(dueBlock(d.deadline)); say(d.line, d.voice); await pause(3000); },
  async filed(d) {
    const live = d.box.by === 'live';
    const s = d.box.ok ? el('div', { className: 'stamp' }, live ? 'Filed in Box' : 'Filed in the shoebox', el('small', {}, live ? 'confirmed by Box' : 'I looked. It went in.'), el('small', {}, `file ${d.box.receipt.id}`))
      : el('div', { className: 'stamp no' }, 'Not filed', el('small', {}, "Box didn't confirm"));
    if (d.box.ok && !live) { const b = clay('shoebox'); b.classList.add('shoebox'); $('#receipt').append(b); await mould($('#receipt')); b.style.backgroundImage = 'url(/art/shoebox.webp)'; look(b); fx('thump'); await pause(450); }
    s.classList.add('print'); $('#receipt').append(s); fx('thump'); look(s); say(d.line); await pause(1500);
  },
  async remembered(d) {
    print(el('p', { className: 'memory' }, d.ok ? (d.giver ? `Remembered: ${d.giver}${d.household && d.household !== d.giver ? ` (${d.household}'s house)` : ''}` : 'Remembered, but not who from') : 'Not remembered'));
    if (d.askHousehold) { $('#house-form').hidden = false; $('#house-who').textContent = d.giver; }
    say(d.line); await pause(1300);
  },
  async note(d) { if (d.note) { showNote(d.note); current.hasNote = true; } say(d.line); await pause(1200); },
  async joke(d) {
    const j = d.joke;
    const groan = el('button', { className: 'works red', textContent: 'Groan' });
    const score = el('small', {}, j ? `${{ live: 'An AI model wrote this one. ', book: j.tried ? `Runner-up, from an AI model: "${j.tried}" Flo kept hers. ` : 'Her own joke. ', fallback: 'The AI model was busy, so this is her own. ', rules: 'Her own joke. No AI model saw your gift. ' }[j.by] || ''}Flo picked the worst of ${j.considered}. Groan and she'll learn.` : '');
    groan.onclick = async () => { fx('groan'); try { const r = await ask('groan', { joke: j.id }); score.textContent = `${r.groans} ${r.groans === 1 ? 'groan' : 'groans'}. ${r.line}`; } catch (e) { oops(e); } };
    print(el('div', { className: 'joke' }, el('blockquote', {}, d.line), score, j ? groan : null), 'end'); // the punchline at the bottom, so the date and stamp stay in view
    say(d.line, d.voice);
    const wait = Math.min(5200, 700 + d.line.length * 52);
    fx('rimshot', wait); fx('groan', wait + 1150); await pause(isMuted() ? 1200 : wait + 1500);
  },
  async done(d) {
    current.id = d.id;
    if (current.deadline.why === 'no-date') $('.due').replaceWith(dueBlock(current.deadline, d.id));
    $('#regift-item').textContent = current.item; $('#note').hidden = !current.hasNote; $('#regift').hidden = false; $('.again').hidden = false;
  },
  async desk(d) { showDesk(d.desk); },
  async stuck(d) { say(d.line); fx('trombone'); if ($('#own').hidden) openOwn(); $('#own-oops').textContent = d.line; look($('#own')); },
};

async function bringItIn(job) {
  if (busy) return;
  busy = true; scrolled = false; wake(); fx('ding'); $('#own-oops').textContent = '';
  const buttons = ['#sample', '#another', '#own [type=submit]'].map($); buttons.forEach((b) => { b.disabled = true; });
  say('Let me get my glasses.'); const ring = pause(900); // the bell gets its moment
  try {
    const r = await fetch(`/api/returns?tz=${tz}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(job) });
    if (!r.ok) throw new Error((await r.json()).error);
    await ring;
    const reader = r.body.getReader(); const text = new TextDecoder(); let rest = '';
    for (let end = false; !end;) {
      const { value, done } = await reader.read(); end = done;
      rest += text.decode(value || new Uint8Array(), { stream: !done });
      const lines = rest.split('\n'); rest = lines.pop();
      for (const l of lines) { const e = JSON.parse(l); await steps[e.step](e); }
    }
  } catch (e) { oops(e); $('#own-oops').textContent = $('#says').textContent; }
  busy = false; buttons.forEach((b) => { b.disabled = false; });
}

function sample() { if (busy || !desk) return; $('#own').hidden = true; $('#own-open').setAttribute('aria-expanded', 'false'); const s = desk.samples[nextSample++ % desk.samples.length]; bringItIn({ sample: s.id }); }
$('#sample').onclick = sample; $('#another').onclick = sample;

// ---- your own receipt
function openOwn() { const o = $('#own'); o.hidden = false; $('#own-open').setAttribute('aria-expanded', 'true'); scrolled = false; look(o, 'start'); $('#line').focus({ preventScroll: true }); }
$('#own-open').onclick = () => { wake(); fx('honk'); if ($('#own').hidden) openOwn(); else { $('#own').hidden = true; $('#own-open').setAttribute('aria-expanded', 'false'); } };
$('#own-again').onclick = openOwn;
$('#file').onchange = (e) => { $('#file-name').textContent = e.target.files[0]?.name || 'Add a receipt photo or PDF'; };
const base64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
async function packed(f) { // big phone photos get smaller before they travel
  if (!f.type.startsWith('image/') || (f.size < 1.5e6 && /png|jpeg|webp/.test(f.type))) return { base64: await base64(f) };
  const pic = await createImageBitmap(f); const k = Math.min(1, 1800 / Math.max(pic.width, pic.height));
  const c = el('canvas', { width: pic.width * k, height: pic.height * k }); c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
  return { base64: await base64(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85))) };
}
$('#own').onsubmit = async (e) => {
  e.preventDefault(); const text = $('#line').value.trim(); const f = $('#file').files[0];
  if (!text && !f) { $('#own-oops').textContent = 'Type what it is, or add a photo. Flo needs one or the other.'; $('#line').focus(); return; }
  let file; try { file = f && await packed(f); } catch { $('#own-oops').textContent = "Flo can't open that picture. Try a JPEG, a PNG or a PDF."; return; }
  bringItIn({ text, file, voiceSample: $('#voice-sample').value.trim() });
};

// ---- the note
const PENS = { live: 'An AI model wrote this just now, through OpenRouter. Flo checked it.', fallback: 'The AI model was busy, so Flo wrote this one.', rules: 'Flo wrote this. No AI model saw your gift.' };
function showNote(n) { $('#letter').textContent = n.text; $('#pen').textContent = PENS[n.by] || 'Flo wrote this one.'; }
function markTone() { document.querySelectorAll('[data-tone]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone))); }
$('#tones').onclick = async (e) => { const t = e.target.dataset.tone; if (!t || !current?.id) return; try { const r = await ask('note', { id: current.id, tone: t }); tone = t; markTone(); showNote(r.note); fx('printer'); say(t === 'extra' ? 'I got emotional. Read it.' : t === 'short' ? 'Short. Like my legs. My knees, anyway.' : 'Warm it is.'); } catch (err) { oops(err); } };
async function copy(text, yes) { try { await navigator.clipboard.writeText(text); fx('ding'); say(yes); } catch { say("Your browser won't let me copy. Press and hold the text instead."); } }
$('#copy').onclick = () => copy($('#letter').textContent, "Copied. Send it before you forget, which I won't.");
$('#print').onclick = () => { fx('printer'); say('Printing the note. Sign it in pen, like a person.'); setTimeout(() => window.print(), 250); };

// ---- regifting
let sirenOff;
async function regift(to) {
  if (!current?.id) return; wake();
  try {
    const r = await ask('regift', { giftId: current.id, to });
    const box = el('div', { className: `verdict bar ${r.ok ? 'yellow' : 'red stop'}` }, clay(r.ok ? propFor(current.item) : 'siren'), el('span', {}, r.line));
    $('#verdict').replaceChildren(box); await mould($('#verdict')); say(r.siren ? 'Put it down. Slowly. Hands where Linda can see them.' : r.line, r.voice); scrolled = false; look(box, 'end');
    if (r.siren) { fx('siren'); $('#siren').hidden = false; clearTimeout(sirenOff); sirenOff = setTimeout(() => { $('#siren').hidden = true; }, 3200); } else { $('#siren').hidden = true; fx(r.ok ? 'tada' : 'honk'); }
  } catch (e) { oops(e); }
}
$('#regift-form').onsubmit = (e) => { e.preventDefault(); if ($('#to').value.trim()) regift($('#to').value.trim()); else $('#to').focus(); };
$('#house-form').onsubmit = async (e) => { e.preventDefault(); if (!$('#with').value.trim()) return; try { const r = await ask('household', { name: current.giver, with: $('#with').value.trim() }); say(r.line, r.voice); showDesk(r.desk); $('#house-form').hidden = true; $('#with').value = ''; fx('ding'); } catch (err) { oops(err); } };

// ---- the rest
$('#cal-copy').onclick = () => copy(new URL(desk.calendar, location.href).href, 'Copied. Paste it into your calendar app as a subscription.');
$('#reset').onclick = async () => { try { await ask('reset', {}); location.reload(); } catch (e) { oops(e); } };
// Mute puts a sock in it. Hers, for a change: it stays in her beak until you unmute.
let hushOff;
function hush(m) {
  clearTimeout(hushOff); $('#hush').replaceChildren(); document.body.classList.remove('hushed');
  if (!busy) say(m ? 'Mmmf. Mmmf mmf.' : "Don't do that again. That was Santa's sock.");
  if (!m) return;
  const big = el('div', { className: 'gag' }, clay('flo'), clay('sock'), el('p', {}, 'Mmmf.'));
  $('#hush').append(big); mould($('#hush')); document.body.classList.add('hushed');
  hushOff = setTimeout(() => { $('#hush').replaceChildren(); document.body.classList.remove('hushed'); }, 3600);
}
function showMute() { const m = isMuted(); $('#sock').hidden = !m; $('#mute').textContent = m ? 'Unmute' : 'Mute'; $('#mute').setAttribute('aria-pressed', String(m)); }
$('#mute').onclick = () => { const m = !isMuted(); if (!m) wake(); setMuted(m); showMute(); hush(m); };
showMute();
addEventListener('pointerdown', (e) => { if (!isMuted() && !e.target.closest('#mute')) { wake(); if (desk) setUrgency(desk.nearest); } }, { once: true });

ask('desk').then((d) => { showDesk(d);
  let met = null; try { met = localStorage.getItem('met'); localStorage.setItem('met', '1'); } catch { /* private window */ }
  say(met && d.board.length ? d.line : "Show me the receipt. I'll tell you when to take it back."); // the nagging starts on your second visit
}).catch(oops);
