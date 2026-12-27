// Just enough of the DevTools protocol to open a page in the Chrome that's already here and take pictures.
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export const BIN = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// `args` replaces the headless set-up, for filming on a screen that's really there.
export async function chrome(args = ['--headless=new', '--hide-scrollbars', '--mute-audio']) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'flo-'));
  const proc = spawn(BIN, [...args, '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--disable-extensions', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => {
    let err = '';
    proc.stderr.on('data', (d) => { err += d; const m = /ws:\/\/\S+/.exec(err); if (m) ok(m[0]); });
    proc.on('exit', () => no(new Error(err)));
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  let n = 0; const waiting = new Map(); const listeners = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
    else listeners.forEach((l) => l(d));
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });

  async function page({ width = 390, height = 844, scale = 2, mobile = false, reduced = false } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    const log = []; const requests = [];
    listeners.push((d) => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.exceptionThrown') log.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') log.push(d.params.args.map((a) => a.value || a.description).join(' '));
      if (d.method === 'Network.requestWillBeSent') requests.push(d.params.request.url);
      if (d.method === 'Network.loadingFinished') bytes.total += d.params.encodedDataLength;
    });
    const bytes = { total: 0 };
    await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Network.enable')]);
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
    if (mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (reduced) await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const evaluate = async (expression) => {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    return {
      s, log, requests, bytes, evaluate,
      async go(url) {
        const loaded = new Promise((r) => listeners.push((d) => { if (d.sessionId === sessionId && d.method === 'Page.loadEventFired') r(); }));
        await s('Page.navigate', { url }); await loaded;
      },
      clear: () => s('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }),
      async shot({ clip, format = 'webp', quality = 82, full = false } = {}) {
        const r = await s('Page.captureScreenshot', { format, ...(format === 'png' ? {} : { quality }), ...(clip ? { clip: { scale: 1, ...clip } } : {}), captureBeyondViewport: full || !!clip });
        return Buffer.from(r.data, 'base64');
      },
      async tap(selector) {
        const at = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}); if(!e) return null; e.scrollIntoView({block:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()`);
        if (!at) throw new Error(`nothing to tap at ${selector}`);
        const [x, y] = at;
        for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      },
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      async until(expression, ms = 15000) {
        const end = Date.now() + ms;
        while (Date.now() < end) { if (await evaluate(expression)) return true; await new Promise((r) => setTimeout(r, 100)); }
        throw new Error(`gave up waiting for ${expression}`);
      },
    };
  }
  const gone = new Promise((r) => { proc.on('exit', r); });
  ws.onclose = () => { waiting.forEach((w) => w.no(new Error('Chrome went away'))); waiting.clear(); };
  return { page, async close() {
    ws.close(); proc.kill(); // on a tired Mac it sometimes leaves without saying so
    const left = await Promise.race([gone.then(() => true), new Promise((r) => { setTimeout(r, 4000); })]); if (!left) proc.kill('SIGKILL');
    proc.stderr.destroy(); proc.unref(); // a helper that outlives Chrome can hold this open and keep the script waiting
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
  } };
}
