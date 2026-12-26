// The 24 fake buttons. Not one of them pays, sends, saves or signs you in to anything. They can't: nothing in this
// file talks to the desk or the internet. They draw on #stage, which you can click straight through.
import { fx, pileOn, wake } from './sound.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const bit = (cls, text = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = text; return d; };
let calm; let sizes; let stage; let number = 8417203;

function put(node, css = {}) { while (stage.children.length > 36) stage.firstChild.remove(); Object.assign(node.style, css); stage.append(node); return node; }
async function clay(art, css) {
  const { w, h } = (await sizes)[art]; const i = document.createElement('i'); i.className = 'clay';
  return put(i, { aspectRatio: `${w}/${h}`, backgroundImage: `url(/art/${art}.webp)`, ...css });
}
// Move it, then sweep it up. With reduced motion it sits still for a moment in frame `hold` instead.
async function move(node, frames, ms, { hold = 1, easing = 'ease-in-out', delay = 0 } = {}) {
  if (calm) { const { offset, easing: _, ...pose } = frames[hold]; Object.assign(node.style, pose); await wait(1600); }
  else await node.animate(frames, { duration: ms, easing, delay, fill: 'both' }).finished.catch(() => {});
  node.remove();
}
const act = (b, frames, ms = 900, easing = 'ease-in-out') => { if (!calm) b.animate(frames, { duration: ms, easing }); };
const inView = (sel) => [...document.querySelectorAll(sel)].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < innerHeight);
const shake = (px = 7) => inView('.shop, .fakes').forEach(([e]) => act(e, [0, -px, px, -px * 0.6, px * 0.4, 0].map((x) => ({ transform: `translate(${x}px, ${Math.abs(x) / 2}px)` })), 480));
const at = (b) => { const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; };

// Each one: what it says, colour, picture, what Flo says, and what it does. `told` changes the button's own words, one after another.
export const FAKES = [
  // under the desk
  ['Honk', 'yellow', 'horn', "Yes. That's the horn. You found it.", (b, told) => { fx('bighonk'); told(['HOOOOONK']); shake(9); act(b, [{ transform: 'none' }, { transform: 'scale(1.35, .8)' }, { transform: 'scale(.85, 1.3)' }, { transform: 'scale(1.2, .9)' }, { transform: 'none' }], 700); }],
  ['Skip ad (there is no ad)', 'white', 'skip-ad', "You skipped nothing. Fastest one all day.", (b, told) => { fx('buzz', 1950); fx('coinspin'); told(['Skip nothing in 3', 'Skip nothing in 2', 'Skip nothing in 1', 'Skipped. It was nothing.'], 650); }],
  ['Speak to manager (he is a snowman)', 'teal', 'manager-bell', "He'll be right with you. He'll be right under you.", async (b, told) => {
    fx('hold'); told(['Please hold him. Quickly.', "He's in a puddle now"], 1700);
    await move(await clay('snowman', { width: 'min(56vw, 280px)', left: 'calc(50% - min(28vw, 140px))', bottom: '86px', transformOrigin: '50% 100%' }), [{ transform: 'translateY(110%)' }, { transform: 'none', offset: 0.18 }, { transform: 'none', offset: 0.45 }, { transform: 'scale(1.35, .4)', offset: 0.75 }, { transform: 'scale(1.8, .04)', opacity: 1, offset: 0.95 }, { transform: 'scale(1.9, 0)', opacity: 0 }], 3600);
  }],
  // under the sweaters
  ['Undo Christmas', 'red', 'undo', "Don't. My sister did that once and we got two Easters.", (b, told) => {
    fx('rewind'); told(['Christmas undone', 'It grew back'], 1500);
    inView('.mall > h2, .mall > .pitch, .shop, .fakes').forEach(([e, r]) => { // turns what's in view, never the desk
      e.style.transformOrigin = `50% ${innerHeight / 2 - r.top}px`;
      act(e, [{ transform: 'none' }, { transform: 'rotate(-180deg)', offset: 0.35 }, { transform: 'rotate(-180deg)', offset: 0.6 }, { transform: 'rotate(-360deg)' }], 2300);
    });
  }],
  ['Free snow', 'teal', 'cloud', "That's our whole winter. Hope you enjoyed it.", (b, told) => {
    fx('sleighbells'); told(['That was all of it']);
    for (let i = 0; i < 18; i++) { const s = rnd(20, 62); move(put(bit('ball'), { width: `${s}px`, height: `${s}px`, left: `${rnd(0, 94)}%`, top: '-70px' }), [{ transform: 'none' }, { transform: `translate(${rnd(-50, 50)}px, ${calm ? rnd(80, innerHeight) : innerHeight + 90}px)` }], rnd(1300, 2700), { easing: 'cubic-bezier(.5, 0, 1, .8)', delay: rnd(0, 900) }); }
  }],
  ['Refund my childhood', 'yellow', 'thumbs-down', "It's been over ninety days, hon.", async (b, told) => {
    fx('nope'); told(['Denied. No receipt.']);
    await move(await clay('sticker-nope', { width: 'min(82vw, 400px)', left: 'calc(50% - min(41vw, 200px))', top: '24%' }), [{ transform: 'scale(3) rotate(20deg)', opacity: 0 }, { transform: 'rotate(-12deg)', opacity: 1, offset: 0.12 }, { transform: 'rotate(-12deg)', opacity: 1, offset: 0.8 }, { transform: 'translateY(120vh) rotate(30deg)', opacity: 1 }], 2000);
  }],
  // under the flamingos
  ['Release the flamingos', 'red', 'flamingo-jogger', 'Forty years I kept that gate shut.', async (b, told) => {
    fx('stampede'); fx('squawk', 900); told(['Oh no', "They're the sheriff's problem now"], 1500);
    const cast = ['flamingo-jogger', 'flamingo-lawn', 'flamingo-elf', 'flamingo-tutu', 'flamingo-buff'];
    for (let i = 0; i < 11; i++) { const w = rnd(80, 170); clay(cast[i % 5], { width: `${w}px`, left: `-${w + 10}px`, bottom: `${rnd(70, innerHeight * 0.55)}px` }).then((n) => {
      const hop = Array.from({ length: 13 }, (_, k) => ({ transform: `translate(${(k / 12) * (innerWidth + w + 30)}px, ${k % 2 ? -34 : 0}px) rotate(${k % 2 ? 9 : -7}deg)` })); move(n, hop, rnd(1500, 2400), { easing: 'linear', delay: i * 110, hold: 2 + (i % 9) }); }); }
  }],
  ['Take a number', 'white', 'ticket-machine', "Now serving nobody. You're next after them.", (b, told) => {
    fx('ticket'); number += 1; const n = number.toLocaleString('en-US'); told([`You're ${n}th`]); const { x, y } = at(b);
    const t = put(bit('slipout', 'NOW SERVING: NOBODY'), { left: `${Math.min(innerWidth - 196, Math.max(6, x - 95))}px`, top: `${Math.max(12, y - 170)}px` }); const big = document.createElement('b'); big.textContent = n; t.append(big, 'Est. wait: Easter');
    move(t, [{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(110px)' }, { clipPath: 'inset(0)', transform: 'none', offset: 0.22, easing: 'linear' }, { clipPath: 'inset(0)', transform: 'none', offset: 0.75 }, { clipPath: 'inset(0)', transform: 'translate(60px, 110vh) rotate(70deg)' }], 3000, { easing: 'steps(9)' });
  }],
  ['Make it 110% bigger', 'green', 'percent', 'It was the right size before. Nobody listens.', (b, told) => {
    fx('inflate'); told(['BIGGER', 'BIGGER', 'pop'], 600);
    act(b, [{ transform: 'none' }, { transform: 'scale(1.35)', offset: 0.17 }, { transform: 'scale(1.28)', offset: 0.22 }, { transform: 'scale(1.8)', offset: 0.36 }, { transform: 'scale(1.7)', offset: 0.42 }, { transform: 'scale(2.3)', offset: 0.55 }, { transform: 'scale(.1)', offset: 0.58 }, { transform: 'scale(.1)', offset: 0.8 }, { transform: 'scale(1.12)', offset: 0.94 }, { transform: 'none' }], 2200);
  }],
  // under the palms
  ['Turn off Florida', 'yellow', 'sun', 'Finally. Some peace.', async (b, told) => {
    fx('powerdown'); told(['Florida is off', 'It came back on. It always does.'], 2100);
    move(put(bit('dark')), [{ opacity: 0 }, { opacity: 0.88, offset: 0.3 }, { opacity: 0.88, offset: 0.7 }, { opacity: 0 }], 3200);
    const eyes = put(bit('eyes'), { left: 'calc(50% - 70px)', top: '38%' }); move(eyes, [{ opacity: 0 }, { opacity: 1, offset: 0.36 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }], 3200); // somebody's still in there
  }],
  ['Close door', 'teal', 'traffic-light', 'That button has never closed anything.', async (b, told) => {
    fx('elevator'); told(['Closing', 'Closing', 'Second floor. Also returns.'], 900);
    ['left', 'right'].forEach((side) => move(put(bit('door'), { [side]: '0' }), [{ transform: `translateX(${side === 'left' ? -101 : 101}%)` }, { transform: 'none', offset: 0.36 }, { transform: 'none', offset: 0.62 }, { transform: `translateX(${side === 'left' ? -101 : 101}%)` }], 2800));
  }],
  ['Catch me', 'red', '', 'Let it go, hon. It has a family.', (b, told) => {
    fx('boing'); const n = (b.runs = ((b.runs || 0) % 5) + 1);
    if (n === 5) { b.style.translate = ''; told(['Fine. You win. This is all I do.']); return; }
    told([['Too slow'], ['Nope'], ['Over here'], ['Getting tired']][n - 1]);
    const row = b.parentElement; const home = b.offsetLeft - row.offsetLeft; // it never leaves the row, it just isn't where you left it
    const x = n % 2 === (home < row.offsetWidth / 3 ? 1 : 0) ? row.offsetWidth - b.offsetWidth : 0; b.style.translate = `${x - home}px ${[62, 70, 60, 68][n - 1]}px`; // below its row, so it's never on top of another button
    clearTimeout(b.nap); b.nap = setTimeout(() => { b.runs = 0; b.style.translate = ''; }, 9000);
  }],
  // under the gifts
  ['Drop the fruitcake', 'green', 'gift-fruitcake', "It's fine. The floor isn't.", async (b, told) => {
    told(['Heads up', 'The floor lost']); fx('thud'); setTimeout(() => shake(12), calm ? 0 : 500);
    await move(await clay('gift-fruitcake', { width: 'min(60vw, 300px)', left: 'calc(50% - min(30vw, 150px))', bottom: '92px' }), [{ transform: 'translateY(-110vh) rotate(-25deg)', easing: 'cubic-bezier(.6, 0, 1, .7)' }, { transform: 'scale(1.12, .84)', offset: 0.22 }, { transform: 'translateY(-12px)', offset: 0.29 }, { transform: 'none', offset: 0.35 }, { transform: 'none', opacity: 1, offset: 0.85 }, { transform: 'none', opacity: 0 }], 2300, { hold: 3 });
  }],
  ['Insert apology', 'white', 'coin-slot', "I've had better apologies from the lobster.", (b, told) => {
    fx('coins'); told(['Apology too small', 'Try crying'], 1300); const { x, y } = at(b);
    ['SORRY', 'SRY', 'MY BAD'].forEach((w, i) => move(put(bit('coin', w), { left: `${x - 34 + (i - 1) * 30}px`, top: `${y - 40}px` }), [{ transform: 'translateY(-150px)' }, { transform: 'none', offset: 0.4 }, { transform: `translate(${(i - 1) * 60}px, -90px) rotate(200deg)`, offset: 0.65 }, { transform: `translate(${(i - 1) * 120}px, 110vh) rotate(640deg)` }], 1500, { delay: i * 160 }));
  }],
  ['Load more loading', 'yellow', '', "We're fresh out of loading. It's on a truck.", (b, told) => { fx('modem'); told(['Loading 12%', 'Loading 54%', 'Loading 98%', 'Loading 99%', 'Loading 99%', 'Loading 0%'], 420); }],
  // under the staff
  ['Summon Aunt Linda', 'red', '', "What did you do. What did you DO.", async (b, told) => {
    fx('gasp'); told(["She's here", 'She says you look thin'], 1700); const life = [{ transform: 'translateY(130%)' }, { transform: 'none', offset: 0.14 }, { transform: 'none', offset: 0.82 }, { transform: 'translateY(130%)' }];
    move(await clay('aunt-linda', { width: 'min(50vw, 240px)', left: '6px', bottom: '80px' }), life, 3300);
    move(put(bit('bubble', 'I can hear you.'), { left: 'min(44vw, 230px)', bottom: 'min(56vw, 290px)' }), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none', offset: 0.28 }, { opacity: 1, transform: 'none', offset: 0.78 }, { opacity: 0, transform: 'scale(.4)' }], 3300);
  }],
  ['Applause', 'teal', '', "That's more than I got.", (b, told) => {
    fx('oneclap'); told(['clap', 'clap.', '...clap.', 'He had to go'], 750); const { x, y } = at(b);
    [0, 750, 1500].forEach((d, i) => move(put(bit('clap', 'clap'), { left: `${Math.min(innerWidth - 90, Math.max(4, x - 40 + (i - 1) * 74))}px`, top: `${y - 60}px` }), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'rotate(-8deg)', offset: 0.2 }, { opacity: 1, transform: 'translateY(-34px)', offset: 0.7 }, { opacity: 0, transform: 'translateY(-52px)' }], 1000, { delay: d }));
  }],
  ['Wake the gator', 'green', 'gator', 'Count your fingers. Out loud. I need it for the form.', async (b, told) => {
    fx('chomp', calm ? 0 : 520); fx('squawk'); told(["He's up", 'He was hungry'], 1100); const { x, y, w } = at(b);
    if (!calm) setTimeout(() => { b.classList.add('bitten'); setTimeout(() => b.classList.remove('bitten'), 1900); }, 620);
    move(await clay('gator', { width: '150px', left: `${Math.min(innerWidth - 140, x + w / 2 - 60)}px`, top: `${y - 104}px` }), [{ transform: 'translateX(260px)' }, { transform: 'translateX(-14px) rotate(-14deg)', offset: 0.24 }, { transform: 'none', offset: 0.32 }, { transform: 'none', offset: 0.6 }, { transform: 'translateX(300px)' }], 2400);
  }],
  // under the lights
  ['Plug it in', 'yellow', 'unplugged', "You've got to aim it, hon.", async (b, told) => {
    fx('zap', calm ? 0 : 500); told(['Missed', 'Missed again', "That's my nostril"], 800); const { x, y } = at(b);
    move(await clay('unplugged', { width: '150px', left: `${Math.min(innerWidth - 156, Math.max(4, x - 75))}px`, top: `${y - 120}px` }), [{ transform: 'translate(-60px, -120px)' }, { transform: 'translate(40px, 0)', offset: 0.25 }, { transform: 'translate(20px, -60px)', offset: 0.45 }, { transform: 'translate(-50px, 6px)', offset: 0.65 }, { transform: 'translate(-20px, 110vh) rotate(90deg)' }], 2300);
  }],
  ['Pull lever', 'red', 'lever', "That's for the men's room.", (b, told) => { fx('flush'); told(['Something flushed', 'It was this button'], 900); act(b, [{ transform: 'none' }, { transform: 'none', offset: 0.18 }, { transform: 'rotate(720deg) scale(0)', offset: 0.7 }, { transform: 'scale(0)', offset: 0.86 }, { transform: 'none' }], 2600); }],
  ['Flip a coin', 'white', '', "Edge. That means we're both wrong.", (b, told) => {
    fx('coinspin'); fx('ding', 1550); told(['Heads', 'Tails', 'Heads', 'It landed on its edge'], 420); const { x, y } = at(b);
    move(put(bit('coin', 'HEADS'), { left: `${x - 34}px`, top: `${y - 100}px` }), [{ transform: 'none' }, { transform: 'translateY(-150px) rotateX(1080deg)', offset: 0.28 }, { transform: 'rotateX(2160deg)', offset: 0.5 }, { transform: 'rotateX(2160deg) scaleX(.13)', offset: 0.6 }, { transform: 'rotateX(2160deg) scaleX(.13)', offset: 0.88 }, { transform: 'rotateX(2160deg) translateX(110vw)' }], 2800, { hold: 3 });
  }],
  // under the stamps
  ['DO NOT PRESS', 'red', 'big-red-button', "Everybody presses it. That's how we got the snow.", async (b, told) => {
    fx('siren'); fx('raspberry', 2000); told(['3', '2', '1', 'pfft'], 650); await wait(calm ? 0 : 1950); const { x, y } = at(b);
    move(await clay('cloud', { width: '120px', left: `${Math.min(innerWidth - 124, Math.max(4, x - 60))}px`, top: `${y - 90}px` }), [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'translateY(-20px)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-90px) scale(1.3)', opacity: 0 }], 1500);
  }],
  ['Melt this button', 'green', 'melted-button', "Do you have any idea what I paid for that? Me neither.", (b, told) => {
    fx('drip'); told(['Oh', 'Ohhh', 'Good as new'], 850); const { x, y, w } = at(b); b.style.transformOrigin = '50% 100%';
    act(b, [{ transform: 'none' }, { transform: 'skewX(5deg) scale(1.03, .9)', offset: 0.2 }, { transform: 'skewX(-8deg) scale(1.12, .5)', offset: 0.45 }, { transform: 'scale(1.25, .16)', offset: 0.65 }, { transform: 'scale(1.25, .16)', offset: 0.78 }, { transform: 'scale(.94, 1.12)', offset: 0.92 }, { transform: 'none' }], 2600); setTimeout(() => { b.style.transformOrigin = ''; }, 2600);
    for (let i = 0; i < 6; i++) move(put(bit('drop'), { left: `${x - w / 2 + 14 + i * (w - 40) / 5}px`, top: `${y + 8}px` }), [{ transform: 'scale(.3)' }, { transform: 'translateY(26px) scale(1, 1.7)', offset: 0.45 }, { transform: 'translateY(300px) scale(1, 1.2)', opacity: 0 }], 1300, { delay: i * 170, easing: 'ease-in' });
  }],
  ['This button is fake', 'white', '', "At least one of you is honest.", async (b, told) => {
    fx('plop'); told(['My tag! Wait', 'Still fake'], 1300); if (calm) return; b.classList.add('bare'); setTimeout(() => b.classList.remove('bare'), 1300); const { x, y, w, h } = at(b);
    move(await clay('tag-fake', { width: '70px', left: `${x + w / 2 - 50}px`, top: `${y - h / 2 - 26}px` }), [{ transform: 'none' }, { transform: 'translate(16px, -26px) rotate(40deg)', offset: 0.2 }, { transform: 'translate(40px, 100vh) rotate(420deg)' }], 1200, { easing: 'ease-in' });
  }],
];

export function openFakes({ manifest, still, say }) {
  calm = still; sizes = manifest; stage = document.querySelector('#stage');
  return FAKES.map(([label, colour, art, flo, go]) => {
    // Not in the tab order and hidden from screen readers, because there is honestly nothing here for anyone.
    const b = Object.assign(document.createElement('button'), { type: 'button', className: `fake ${colour}`, tabIndex: -1 }); b.setAttribute('aria-hidden', 'true');
    const words = document.createElement('span'); words.textContent = label; b.append(words); if (art) { const i = document.createElement('i'); i.className = 'clay'; i.dataset.art = art; b.prepend(i); }
    let turn = 0;
    const told = async (lines, each = 1500) => { const mine = ++turn; if (!b.style.width) { b.style.width = `${b.offsetWidth}px`; b.style.height = `${b.offsetHeight}px`; } b.classList.add('on'); for (const l of lines) { if (mine !== turn) return; words.textContent = l; const spill = b.scrollWidth - b.clientWidth; if (spill > 0) { b.style.width = `${b.offsetWidth + spill + 8}px`; b.style.marginInline = `${-(spill + 8) / 2}px`; } await wait(each); } await wait(900); if (mine === turn) { words.textContent = label; b.style.width = b.style.height = b.style.marginInline = ''; b.classList.remove('on'); } }; // same size while it talks, so the page doesn't jump
    b.onclick = () => { wake(); pileOn(); say(flo); go(b, told); };
    return b;
  });
}
