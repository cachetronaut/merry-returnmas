// The half of the proof that needs a real page: presses every fake button and every shelf with real clicks, and listens.
import { existsSync } from 'node:fs';
import { chrome, BIN } from '../art/chrome.mjs';

export async function provePage(base, show, head) {
  if (!existsSync(BIN)) { head('SKIPPED: fake buttons, sound and shelves need Chrome, and there is none here'); return; }
  const c = await chrome();
  try {
    const p = await c.page({ width: 390, height: 780, scale: 1, mobile: true });
    await p.go(base); await p.until(`document.querySelectorAll('.fake').length === 24 && document.querySelectorAll('.tile').length === 150`);
    const js = (x) => p.evaluate(x); const sound = () => js('returnmas.nowPlaying()');
    await js(`document.querySelectorAll('.fake').forEach((b, i) => { b.id = 'fake' + i; })`);
    const press = async (i) => {
      const before = await js(`({ words: fake${i}.innerText, heard: returnmas.nowPlaying().heard.length, look: getComputedStyle(fake${i}, '::after').content + fake${i}.getAttribute('aria-hidden') + fake${i}.tabIndex })`);
      p.requests.length = 0; await p.tap(`#fake${i}`);
      const said = await p.until(`fake${i}.innerText !== ${JSON.stringify(before.words)}`, 2500).then(() => js(`fake${i}.innerText`), () => null);
      await p.until(`returnmas.nowPlaying().heard.length > ${before.heard}`, 1500).catch(() => {});
      return { ...before, said, noise: (await js('returnmas.nowPlaying().heard')).slice(before.heard), called: p.requests.filter((u) => !u.includes('/art/')) };
    };

    head('24 fake buttons, pressed for real');
    const flat = (s) => s.replace(/\s+/g, ' ').trim();
    let plain = 0; let quiet = 0;
    for (let i = 0; i < 24; i++) {
      const r = await press(i); plain += r.look.startsWith('"fake!"') && r.look.endsWith('true-1'); quiet += !r.called.length;
      show(r.said && r.noise.length, flat(r.words).padEnd(36), `"${flat(r.said || 'nothing')}", ${r.noise[0] || 'silence'}`);
    }
    show(plain === 24 && quiet === 24, 'white "fake!" tag on, and no request but their own pictures', `${plain} and ${quiet} of 24`);

    head('A real return while somebody mashes fake buttons');
    await p.tap('#sample');
    for (const i of [2, 7, 12, 23]) { await press(i); await p.wait(250); }
    await p.until(`!document.querySelector('#regift').hidden && document.querySelector('.stamp')`, 40000);
    show(await js(`document.querySelector('.stamp').innerText.includes('Filed in Box') && !!document.querySelector('.joke blockquote').innerText && !!letter.innerText`), 'deadline, filing, joke and note all still arrive', flat(await js(`document.querySelector('.due').innerText`)).slice(0, 45));
    await p.until(`!document.querySelector('#sample').disabled`);
    for (const [to, want] of [['Uncle Gary', 'stop'], ['Marcus', 'yellow']]) {
      await js(`document.querySelector('#to').value = '${to}'`); await p.tap('#regift-form button');
      await p.until(`document.querySelector('.verdict.${want} .clay')?.style.backgroundImage`);
      show(true, `regift to ${to}`.padEnd(36), await js(`document.querySelector('.verdict span').innerText`));
    }

    head('150 shelves, 150 jokes');
    const { JOKES } = await import('../public/jokes.js'); const told = new Set();
    for (const name of Object.keys(JOKES)) { await p.tap(`[data-tile="${name}"]`); if (await js(`document.querySelector('.slip p')?.innerText`) === JOKES[name]) told.add(JOKES[name]); }
    show(told.size === 150, 'every one tapped, every one answers with its own', `${told.size} of 150`);

    head('The noise');
    await p.tap('#mute'); await p.tap('#mute'); // a clean start
    const { names, silent } = await js(`(async () => { const silent = []; for (const n of returnmas.EFFECTS) { const was = returnmas.nowPlaying().sources; returnmas.fx(n); if (returnmas.nowPlaying().sources <= was) silent.push(n); await new Promise((r) => setTimeout(r, 90)); } return { names: returnmas.EFFECTS, silent }; })()`);
    show(names.length >= 30 && !silent.length, `${names.length} effects, all make a sound`, silent.join() || names.join(' '));
    for (let i = 0; i < 8; i++) { await p.tap(`#fake${i}`); await p.wait(60); }
    await p.until('returnmas.nowPlaying().tunes === 8', 6000).catch(() => {});
    await js(`returnmas.fx('groan'); returnmas.fx('siren'); returnmas.fx('bighonk', 900)`);
    const loud = await sound(); show(loud.tunes === 8 && loud.sources > 40, 'eight tunes at once, with effects on top', `${loud.sources} sounds going, ${loud.queued} waiting`);
    await p.tap('#mute'); const now = await sound(); await p.wait(1600); const still = await sound();
    show([now, still].every((s) => s.muted && !s.sources && !s.queued && !s.tunes && s.gate === 0) && still.state === 'suspended', 'Mute: everything stops at once and stays stopped', `${now.sources} sounds, ${now.queued} waiting`);
    await p.tap('#fake0'); await p.wait(300); show(!(await sound()).sources, 'a fake button pressed while muted stays quiet');
    show(!p.log.length, 'no errors on the page', p.log.join(' | ').slice(0, 300));
    await js(`fetch('/api/reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(() => 0)`);
  } finally { await c.close(); }
}
