// Fly's connector gateway, as seen from inside the Sprite. No keys here or anywhere else in this app:
// the gateway knows which Sprite is calling and adds the key on its side.
// On a laptop there is no gateway, so every service stays on its stand-in.
const GATEWAY = process.env.GATEWAY || 'http://sprite.internal/v1/gateway';
const FRESH = +(process.env.GATEWAY_FRESH_MS || 30e3);

let known = { at: 0, connections: [], restricted: [] };
let asking = null;
async function look() {
  try {
    const r = await fetch(`${GATEWAY}/list`, { signal: AbortSignal.timeout(2500) });
    if (!r.ok) throw new Error(`gateway list ${r.status}`);
    const { connections = [], restricted = [] } = await r.json();
    known = { at: Date.now(), connections, restricted };
  } catch { known = { ...known, at: Date.now() }; } // can't ask: keep what we knew, and let the call itself fail out loud
}

// The connector for one provider, if this Sprite may use it right now.
export async function connection(provider) {
  if (Date.now() - known.at > FRESH) await (asking ??= look().finally(() => { asking = null; }));
  const c = known.connections.find((x) => x.provider === provider);
  if (!c?.gateway_base_url?.startsWith(`${GATEWAY}/`)) return { waiting: known.restricted.some((x) => x.provider === provider) };
  const base = c.gateway_base_url.replace(/\/+$/, '');
  return { live: true, base, key: base.split('/').pop() };
}

export class Refused extends Error { constructor(status, body) { super(`answered ${status}: ${body.slice(0, 160)}`); this.status = status; this.body = body; } }

export async function call(conn, path, { json, headers = {}, body, method = 'POST', ms = 15e3 } = {}) {
  const r = await fetch(conn.base + path, {
    method, redirect: 'error', signal: AbortSignal.timeout(ms),
    headers: { ...(json ? { 'content-type': 'application/json' } : {}), ...headers }, body: json ? JSON.stringify(json) : body,
  });
  if (!r.ok) throw new Refused(r.status, await r.text().catch(() => ''));
  return r;
}
