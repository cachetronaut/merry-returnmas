import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { keepsPrivate, services } from './lib/connectors/index.mjs';
import { feed } from './lib/calendar.mjs';
import { byCalendar, inLine, load, openDesk, rememberGift, save, sweep, wipe } from './lib/desk.mjs';
import { isDate } from './lib/deadline.mjs';
import { groan } from './lib/jokes.mjs';
import { LIMITS, tooMany } from './lib/meter.mjs';
import { writeNote } from './lib/notes.mjs';
import { DATA, ROOT } from './lib/paths.mjs';
import { checkRegift, findPerson } from './lib/regift.mjs';
import { deadlineLine, fixReturn, nag, runReturn } from './lib/returns.mjs';
import { hear, say } from './lib/voice.mjs';
import { SAMPLES } from './samples/samples.mjs';

const PORT = +(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC = path.join(ROOT, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.pdf': 'application/pdf', '.ico': 'image/x-icon' };
const MAX_BODY = 12e6;

class Refuse extends Error { constructor(code, line) { super(line); this.code = code; } }

const json = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };

async function body(req) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX_BODY) throw new Refuse(413, 'That file is bigger than my desk. Under 8 MB, please.'); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { throw new Refuse(400, "I couldn't read that."); }
}

// Go by what the file is, not what it says it is.
function openFile(f) {
  if (!f?.base64) return null;
  const bytes = Buffer.from(String(f.base64), 'base64');
  const head = bytes.toString('latin1', 0, 12);
  const mime = head.startsWith('\x89PNG') ? 'image/png' : head.startsWith('\xff\xd8\xff') ? 'image/jpeg'
    : head.startsWith('RIFF') && head.endsWith('WEBP') ? 'image/webp' : head.startsWith('%PDF') ? 'application/pdf' : null;
  if (!mime) throw new Refuse(415, "That's not a photo or a PDF. I'm a flamingo, not a file cabinet.");
  if (bytes.length > 8e6) throw new Refuse(413, 'That file is bigger than my desk. Under 8 MB, please.');
  return { bytes, mime };
}

// The 1998 visitor counter. It really counts.
const COUNTER = path.join(DATA, 'visits');
let visitors = null;
async function visits(add = 0) {
  visitors ??= +(await readFile(COUNTER, 'utf8').catch(() => 0)) || 0;
  if (add) { visitors += add; await mkdir(DATA, { recursive: true }); await writeFile(COUNTER, String(visitors)); }
  return visitors;
}

const cookieDesk = (req) => /(?:^|;\s*)desk=([a-f0-9]{32})/.exec(req.headers.cookie || '')?.[1];
async function myDesk(req, res, tz) {
  let desk = await load(cookieDesk(req));
  if (!desk) {
    if (tooMany(`open:${req.socket.remoteAddress}`, 300, 3600e3)) throw new Refuse(429, 'The line is out the door. Try again in a bit.');
    desk = await openDesk(tz);
    await visits(1);
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('set-cookie', `desk=${desk.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secure}`);
  }
  return desk;
}

async function deskView(desk) {
  const n = nag(desk);
  return { services: await services(), keepsPrivate, visits: await visits(), count: desk.count, people: desk.people, gifts: desk.gifts.map(({ id, item, giver }) => ({ id, item, giver })), board: n.board, nearest: n.nearest,
    line: n.line, voice: await say(n.line), calendar: `/calendar/${desk.calendar}.ics`, samples: SAMPLES.map(({ id, text }) => ({ id, text })) };
}

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  if (req.method !== 'GET' && !/^application\/json/.test(req.headers['content-type'] || '')) throw new Refuse(415, 'JSON only.');
  const input = req.method === 'GET' ? {} : await body(req);
  let desk = await myDesk(req, res, url.searchParams.get('tz') || undefined);

  if (route === 'GET /api/services') return json(res, 200, await services());
  if (route === 'GET /api/desk') return json(res, 200, await deskView(desk));

  if (route === 'POST /api/reset') { await inLine(desk.id, () => wipe(desk.id)); res.setHeader('set-cookie', 'desk=; Path=/; Max-Age=0'); return json(res, 200, { ok: true }); }

  return inLine(desk.id, async () => {
    desk = (await load(desk.id)) || desk;

    if (route === 'POST /api/returns') {
      if (tooMany(`ret:${desk.id}`, 60, 3600e3)) throw new Refuse(429, "That's sixty returns this hour. Did you like anything?");
      let job;
      if (input.sample) {
        const s = SAMPLES.find((x) => x.id === input.sample);
        if (!s) throw new Refuse(404, "I don't have that sample.");
        const bytes = s.file ? await readFile(path.join(ROOT, 'samples', `${s.id}.${s.file}`)) : null;
        job = { invented: !input.voiceSample, text: s.text, file: bytes && openFile({ base64: bytes.toString('base64') }) };
      } else job = { text: String(input.text || '').slice(0, 500).trim(), file: openFile(input.file) };
      if (!job.text && !job.file) throw new Refuse(400, 'Show me something, hon. A photo, a PDF, or just type it.');
      res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
      let queue = Promise.resolve();
      const emit = (step, data) => { queue = queue.then(async () => res.write(`${JSON.stringify({ step, ...data, voice: data.line ? await say(data.line) : undefined })}\n`)); };
      try {
        const ret = await runReturn(desk, { ...job, tone: input.tone, sample: input.voiceSample }, emit);
        if (ret) emit('desk', { desk: await deskView(desk) });
      } catch (e) { console.error('return failed:', e.message); emit('stuck', { line: 'The register jammed. Nothing was filed. Give it another go.' }); }
      await queue;
      return res.end();
    }

    if (route === 'POST /api/regift') {
      if (!String(input.to || '').trim()) throw new Refuse(400, 'Regift it to who?');
      const out = await checkRegift(desk, { item: input.item, giftId: input.giftId, to: String(input.to).slice(0, 40) });
      return json(res, 200, { ...out, voice: await say(out.line) });
    }

    if (route === 'POST /api/note') {
      const ret = desk.returns.find((r) => r.id === input.id);
      if (!ret) throw new Refuse(404, 'I lost that one.');
      ret.note = await writeNote({ ...ret, tone: input.tone, sample: input.sample, invented: ret.invented && !input.sample }); // how you write is yours, so that stays here too
      await save(desk);
      return json(res, 200, { note: ret.note });
    }

    if (route === 'POST /api/groan') {
      const joke = groan(desk, input.joke);
      if (!joke) throw new Refuse(404, 'No such joke. Lucky you.');
      await save(desk);
      const line = joke.groans === 1 ? `Noted. More ${joke.style === 'pun' ? 'puns' : joke.style === 'roast' ? 'insults' : 'of that nonsense'}.` : joke.groans < 5 ? "That's the sound I live for." : "Hon, you'll hurt yourself.";
      return json(res, 200, { groans: joke.groans, line });
    }

    if (route === 'POST /api/fix') {
      if (input.purchaseDate && !isDate(input.purchaseDate)) throw new Refuse(400, "That's not a date I know.");
      const ret = await fixReturn(desk, input.id, input);
      if (!ret) throw new Refuse(404, 'I lost that one.');
      const line = input.done ? `The ${ret.item} is off my board. I'll miss nagging you about it.` : deadlineLine(ret.deadline, ret.item);
      return json(res, 200, { deadline: ret.deadline, line, voice: await say(line), desk: await deskView(desk) });
    }

    if (route === 'POST /api/household') {
      const who = findPerson(desk, input.name); const withWho = String(input.with || '').trim().slice(0, 40);
      if (!who || !withWho) throw new Refuse(400, 'Who lives with who?');
      const other = findPerson(desk, withWho);
      const household = other?.household || `${who.name} and ${withWho}`;
      who.household = household;
      if (!other) desk.people.push({ name: withWho, household, added: true });
      for (const g of desk.gifts.filter((x) => x.giver === who.name)) await rememberGift(desk, g);
      await save(desk);
      const line = `Got it. ${who.name} and ${other?.name || withWho}, one front door.`;
      return json(res, 200, { line, voice: await say(line), desk: await deskView(desk) });
    }
    throw new Refuse(404, 'No such window.');
  });
}

async function file(req, res, root, name, cache) {
  const full = path.join(root, path.normalize(name));
  if (!full.startsWith(root + path.sep)) throw new Refuse(404, 'Nope.');
  const info = await stat(full).catch(() => null);
  if (!info?.isFile()) throw new Refuse(404, 'Nothing here but snow.');
  const etag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`;
  const head = { 'content-type': TYPES[path.extname(full)] || 'application/octet-stream', etag, 'cache-control': cache };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); return res.end(); }
  res.writeHead(200, { ...head, 'content-length': info.size });
  if (req.method === 'HEAD') return res.end();
  createReadStream(full).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://desk');
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('content-security-policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (!['GET', 'HEAD'].includes(req.method)) throw new Refuse(405, 'No.');
    const voice = /^\/voice\/([a-f0-9]{24})$/.exec(url.pathname);
    if (voice) {
      const v = await hear(voice[1]).catch(() => null);
      if (!v) throw new Refuse(404, 'Flo has laryngitis.');
      res.writeHead(200, { 'content-type': v.mime, 'content-length': v.bytes.length, 'x-flo-voice': v.by, 'cache-control': v.by === 'live' ? 'private, max-age=86400' : 'no-store' });
      return res.end(v.bytes);
    }
    const cal = /^\/calendar\/([a-f0-9]{32})\.ics$/.exec(url.pathname);
    if (cal) {
      const desk = await byCalendar(cal[1]);
      if (!desk) throw new Refuse(404, 'That calendar melted.');
      res.writeHead(200, { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'no-cache' });
      return res.end(feed(desk));
    }
    const sample = /^\/samples\/([a-z-]+\.(?:png|pdf))$/.exec(url.pathname);
    if (sample) return await file(req, res, path.join(ROOT, 'samples'), sample[1], 'public, max-age=3600');
    return await file(req, res, PUBLIC, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname), url.pathname.startsWith('/art/') ? 'public, max-age=3600' : 'no-cache');
  } catch (e) {
    if (!(e instanceof Refuse)) console.error(e);
    if (res.headersSent) return res.end();
    json(res, e.code >= 400 ? e.code : 500, { error: e instanceof Refuse ? e.message : 'The register jammed. Give it another go.' });
  }
});

server.listen(PORT, HOST, () => console.log(`Merry Returnmas is open at http://${HOST}:${PORT} (model may spend $${LIMITS.model.total} in all, $${LIMITS.model.day} a day)`));
setInterval(sweep, 3600e3).unref();
