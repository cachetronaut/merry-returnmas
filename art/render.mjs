// Draws the stand-in cast in headless Chrome and saves each as a strip of three poses. Run: node art/render.mjs [names]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chrome } from './chrome.mjs';

const here = import.meta.dirname;
const out = path.join(here, '../public/art');
const only = process.argv.slice(2);
// How wide one pose is saved, in real pixels. Big enough for a phone, small enough for its data plan.
const SAVE = { flo: 440, santa: 300, snowman: 270, palm: 260, flamingo: 160, sun: 220, desk: 860, sign: 380, bell: 130, gifts: 360, sweater: 300, siren: 200, bulbs: 860, snow: 860, logo: 800, wall: 480, tinsel: 480 };

const QUALITY = { 'slab-green': 55, 'slab-pink': 55, 'slab-paper': 60, 'slab-white': 60, 'slab-teal': 55, wall: 60, desk: 68, bulbs: 62, logo: 70 };

await mkdir(out, { recursive: true });
const c = await chrome();
try {
const source = `document.body.style.margin=0; void 0;${await readFile(path.join(here, 'clay.js'), 'utf8')}\n${await readFile(path.join(here, 'draw.js'), 'utf8')}\nwindow.SPRITES=SPRITES; void 0`;
  const open = async () => { const p = await c.page({ width: 1300, height: 1000, scale: 1 }); await p.go('about:blank'); await p.clear(); await p.evaluate(source); return p; };
  const first = await open();
  const sizes = await first.evaluate('Object.fromEntries(Object.entries(SPRITES).map(([k,s])=>[k,{w:s.w,h:s.h,n:s.still?1:3}]))');
  const sheet = {}; const queue = [];
  for (const [name, { w, h, n }] of Object.entries(sizes)) {
    const save = SAVE[name] || (name.startsWith('slab') ? 440 : name.startsWith('bar') ? 420 : 200);
    sheet[name] = { w: save, h: Math.round((h * save) / w), poses: n };
    if (!only.length || only.includes(name)) queue.push(name);
  }
  // Three tabs share the queue: faster than one, still light on an 8 GB machine.
  const work = async (page) => {
    for (let name; (name = queue.shift());) {
      const { w: save, h: hpx, poses: n } = sheet[name];
      await page.s('Emulation.setDeviceMetricsOverride', { width: Math.max(300, save), height: hpx * n, deviceScaleFactor: 1, mobile: false });
      // Poses stack downwards, so a strip is one column.
      await page.evaluate(`(()=>{const s=SPRITES['${name}'];let html='';for(let p=0;p<${n};p++){defs=new Map();SEED=1+p*2;const g=s.draw(p);const pre='p'+p+'-';
        const d=[...defs.values()].join('').replaceAll('id="c','id="'+pre+'c');html+='<svg style="display:block;overflow:hidden" width="${save}" height="${hpx}" viewBox="0 0 '+s.w+' '+s.h+'"><defs>'+d+'</defs>'+g.replaceAll('url(#','url(#'+pre)+'</svg>'}
        document.body.innerHTML=html})()`);
      await page.wait(120);
      const bytes = await page.shot({ clip: { x: 0, y: 0, width: save, height: hpx * n }, quality: QUALITY[name] || 78 });
      await writeFile(path.join(out, `${name}.webp`), bytes);
      console.log(name.padEnd(12), `${save}x${hpx}x${n}`, `${Math.round(bytes.length / 1024)} KB`);
    }
    if (page.log.length) console.log(page.log);
  };
  await Promise.all([first, ...(queue.length > 1 ? [await open()] : []), ...(queue.length > 2 ? [await open()] : [])].map(work));
  await writeFile(path.join(out, 'standins.json'), JSON.stringify(sheet, null, 1));
} finally { await c.close(); }
