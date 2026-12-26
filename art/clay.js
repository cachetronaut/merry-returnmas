// Runs inside a page. Makes flat shapes look like somebody's thumb was in them.
// Every part gets its own dome of light, a lumpy edge, smudges and patches of fingerprint.
const PRINT = (() => {
  // One fingerprint: warped rings, used as a height map.
  let rings = '';
  for (let i = 1; i < 16; i++) rings += `<ellipse cx="60" cy="${64 + i * 0.7}" rx="${i * 3.7}" ry="${i * 5}" fill="none" stroke="#000" stroke-width="1.7" transform="rotate(${i * 1.7} 60 60)"/>`;
  const one = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity=".9">${rings}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">${[[90, 60, 20, 1], [420, 210, -35, 1.1], [760, 90, 60, .9], [180, 420, 75, 1.05], [560, 560, 10, 1.2], [930, 400, -20, 1], [330, 830, -60, 1], [760, 860, 35, 1.1], [1050, 780, 80, .95], [60, 900, 5, 1]].map((a) => one(...a)).join('')}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
})();

let defs = new Map();
function clay(size, seed, gloss) {
  const id = `c${size}-${seed}-${gloss ? 1 : 0}`;
  if (!defs.has(id)) {
    const lump = Math.min(9, 2 + size * 0.42);
    const edge = 0.06 / Math.sqrt(size);
    defs.set(id, `<filter id="${id}" x="-320" y="-320" width="1640" height="1640" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${edge.toFixed(4)}" numOctaves="2" seed="${seed}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="${gloss ? 2 : lump}" xChannelSelector="R" yChannelSelector="G" result="g"/>
      <feGaussianBlur in="g" stdDeviation="${size * 0.45}" result="b1"/><feGaussianBlur in="g" stdDeviation="${size * 1.5}" result="b2"/>
      <feComposite in="b1" in2="b2" operator="arithmetic" k2=".45" k3=".6" result="dome"/>
      <feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="${seed + 7}" result="m"/>
      <feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 .5 0 0 -.25" result="ma"/>
      <feImage href="${PRINT}" x="${(seed * 37) % 90 - 320}" y="${(seed * 53) % 90 - 320}" width="1600" height="1600" result="p0"/>
      <feDisplacementMap in="p0" in2="n" scale="26" result="p"/>
      <feComposite in="dome" in2="ma" operator="arithmetic" k2=".9" k3="${gloss ? 0 : 0.16 * Math.min(1, 9 / size) + 0.05}" result="h1"/>
      <feComposite in="h1" in2="p" operator="arithmetic" k2="1" k3="${gloss ? 0 : -0.42 / size}" result="h"/>
      <feDiffuseLighting in="h" surfaceScale="${size * 1.5}" diffuseConstant="1.18" lighting-color="#fff4e2" result="lit"><feDistantLight azimuth="238" elevation="52"/></feDiffuseLighting>
      <feComposite in="lit" in2="g" operator="arithmetic" k1="1.02" k3=".12" result="col"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .35  0 0 0 0 .05  0 0 0 0 .3  .8 0 0 0 -.34" result="smudge"/>
      <feBlend in="smudge" in2="col" mode="soft-light" result="col2"/>
      <feSpecularLighting in="h" surfaceScale="${size * 1.2}" specularConstant="${gloss ? 1.1 : 0.34}" specularExponent="${gloss ? 38 : 11}" lighting-color="#fff" result="sp"><feDistantLight azimuth="232" elevation="58"/></feSpecularLighting>
      <feComposite in="sp" in2="col2" operator="arithmetic" k2="1" k3="1" result="wet"/>
      <feSpecularLighting in="dome" surfaceScale="${size}" specularConstant=".3" specularExponent="7" lighting-color="#ff5fb8" result="rim"><feDistantLight azimuth="28" elevation="22"/></feSpecularLighting>
      <feComposite in="rim" in2="wet" operator="arithmetic" k2=".55" k3="1" result="all"/>
      <feComposite in="all" in2="g" operator="in" result="cut"/>
      <feDropShadow in="cut" dx="${size * 0.22}" dy="${size * 0.4}" stdDeviation="${size * 0.32}" flood-color="#3a0530" flood-opacity=".42"/>
    </filter>`);
  }
  return `filter="url(#${id})"`;
}

// Parts. s is how fat the clay is.
let SEED = 1;
const next = () => (SEED += 1);
const P = (d, c, s = 8, more = '') => `<g ${clay(s, next())}><path d="${d}" fill="${c}" ${more}/></g>`;
const O = (x, y, rx, ry, c, s, r = 0) => `<g ${clay(s || Math.max(2, Math.min(18, Math.min(rx, ry) * 0.34)), next())}><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${r} ${x} ${y})"/></g>`;
const T = (d, w, c, s) => `<g ${clay(s || Math.max(2, w * 0.3), next())}><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const G = (x, y, rx, ry, c, s) => `<g ${clay(s || Math.max(2, rx * 0.3), next(), true)}><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/></g>`;
// Lots of little balls in one lump of light, cheap to draw.
const balls = (pts, r, c, s) => `<g ${clay(s || Math.max(2, r * 0.36), next())} fill="${c}">${pts.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${r * k}"/>`).join('')}</g>`;
const at = (x, y, inner, { r = 0, s = 1, flip = false } = {}) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})">${inner}</g>`;
const eye = (x, y, r, px, py, pr = 0.42) => G(x, y, r, r * 1.04, '#fffdf4') + G(x + px * r, y + py * r, r * pr, r * pr, '#17101c', 2) + `<circle cx="${x + px * r - r * 0.13}" cy="${y + py * r - r * 0.16}" r="${r * 0.1}" fill="#fff"/>`;
const glow = (x, y, r, c, o = 0.55) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" style="filter:blur(${r * 0.4}px)"/>`;
const bulb = (x, y, r, c) => glow(x, y, r * 2, c) + G(x, y, r, r * 1.2, c, r * 0.35);
const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / n)).flat();
const wob = (p, a) => [0, a, -a][p]; // the three poses

// Wallpaper: long thumb smears that tile. The noise repeats at 600, feTile lays it past the edges, then it gets lit.
const smears = (c) => { defs.set('wall', `<filter id="cwall" x="-100" y="-100" width="800" height="800" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".005 .015" numOctaves="3" seed="8" stitchTiles="stitch" x="0" y="0" width="600" height="600" result="t"/><feTile in="t" result="t2"/>
  <feColorMatrix in="t2" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 .6 0 0 -.55" result="h"/><feGaussianBlur in="h" stdDeviation="1.1" result="h2"/>
  <feDiffuseLighting in="h2" surfaceScale="9" diffuseConstant="1.24" lighting-color="${c}"><feDistantLight azimuth="240" elevation="56"/></feDiffuseLighting></filter>`); return '<rect width="600" height="600" filter="url(#cwall)"/>'; };
