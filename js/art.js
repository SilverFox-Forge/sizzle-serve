// Hand-drawn cartoon art as SVG. Every food, appliance item and customer is generated here.
const O = '#4a2c1a';
const SO = 'rgba(80,40,15,.45)';
const S = `stroke="${SO}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${SO}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`;
const NS = 'xmlns="http://www.w3.org/2000/svg"';

export const svg = (inner, vb = '0 0 100 100', cls = '') => `<svg ${NS} viewBox="${vb}" class="${cls}">${inner}</svg>`;

const clamp = (t) => Math.max(0, Math.min(1, t));
export function mix(a, b, t) {
  t = clamp(t);
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const shadow = (cx = 50, cy = 90, rx = 34, ry = 5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,.16)"/>`;
const shine = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff" opacity=".45"/>`;
const smoke = () => `<g class="smk" fill="#777" opacity=".7"><circle cx="40" cy="20" r="7"/><circle cx="52" cy="12" r="9"/><circle cx="62" cy="22" r="6"/></g>`;
const BURNT = '#2c211c';

// Global gradients, injected once into the page.
export const DEFS = `<svg ${NS} width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gBun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7bf5e"/><stop offset="1" stop-color="#d9822c"/></linearGradient>
  <linearGradient id="gCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8413a"/><stop offset=".5" stop-color="#ff6a5c"/><stop offset="1" stop-color="#c92f2a"/></linearGradient>
  <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".15"/><stop offset="1" stop-color="#ffffff" stop-opacity=".45"/></linearGradient>
  <linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eef2"/><stop offset="1" stop-color="#9aa6b1"/></linearGradient>
  <radialGradient id="gPlate" cx=".5" cy=".45" r=".6"><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ec"/></radialGradient>
  <radialGradient id="gFire" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".4" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
  <linearGradient id="gCoin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f0a818"/></linearGradient>
</defs></svg>`;

export const coin = (sz = 100) => svg(`<circle cx="50" cy="50" r="40" fill="url(#gCoin)" ${S}/><circle cx="50" cy="50" r="29" fill="none" stroke="#c98612" stroke-width="4"/><path d="M44 36 h12 v28 h-12" fill="none" stroke="#c98612" stroke-width="6" stroke-linecap="round"/>${shine(38, 34, 9, 5)}`);
export const star = (on = true) => svg(`<path d="M50 8 L62 36 L92 38 L69 58 L76 88 L50 72 L24 88 L31 58 L8 38 L38 36 Z" fill="${on ? '#ffcf2e' : '#d8cfc4'}" ${S}/>${on ? shine(42, 34, 8, 5) : ''}`);

// ====================================================================== BURGER
const BLAYER = { patty: 11, cheese: 4, lettuce: 6, tomato: 6, onion: 5 };
function burgerLayer(t, y) {
  switch (t) {
    case 'patty': return `<rect x="13" y="${y - 11}" width="74" height="12" rx="6" fill="#7b3f1d" ${S}/><path d="M24 ${y - 7} l8 3 M40 ${y - 7} l8 3 M56 ${y - 7} l8 3" stroke="#4e2610" stroke-width="2"/>`;
    case 'cheese': return `<path d="M11 ${y - 4} L89 ${y - 4} L87 ${y + 1} L72 ${y + 1} L67 ${y + 7} L61 ${y + 1} L36 ${y + 1} L31 ${y + 6} L26 ${y + 1} L13 ${y + 1} Z" fill="#ffd23c" ${S2}/>`;
    case 'lettuce': return `<path d="M9 ${y + 1} Q12 ${y - 7} 19 ${y - 4} Q24 ${y - 9} 30 ${y - 4} Q36 ${y - 9} 42 ${y - 4} Q48 ${y - 9} 54 ${y - 4} Q60 ${y - 9} 66 ${y - 4} Q72 ${y - 9} 78 ${y - 4} Q86 ${y - 8} 91 ${y + 1} Z" fill="#76c84d" ${S2}/>`;
    case 'tomato': return `<rect x="15" y="${y - 6}" width="33" height="7" rx="3.5" fill="#e8402f" ${S2}/><rect x="52" y="${y - 6}" width="33" height="7" rx="3.5" fill="#e8402f" ${S2}/>`;
    case 'onion': return `<rect x="15" y="${y - 5}" width="70" height="5.5" rx="2.7" fill="#f6eafa" stroke="#9b5cc0" stroke-width="2.2"/>`;
  }
  return '';
}
function burger(tops) {
  let y = 86;
  let s = shadow(50, 89, 38);
  s += `<path d="M15 ${y - 12} L85 ${y - 12} Q87 ${y} 74 ${y} L26 ${y} Q13 ${y} 15 ${y - 12} Z" fill="#e59b45" ${S}/>`;
  y -= 12;
  for (const t of ['patty', 'cheese', 'lettuce', 'tomato', 'onion']) if (tops.includes(t)) { s += burgerLayer(t, y); y -= BLAYER[t]; }
  if (tops.includes('patty')) {
    s += `<path d="M13 ${y} Q13 ${y - 30} 50 ${y - 31} Q87 ${y - 30} 87 ${y} Z" fill="url(#gBun)" ${S}/>`;
    s += [[34, 10], [46, 16], [58, 9], [66, 18], [28, 19], [52, 24]].map(([x, d]) => `<ellipse cx="${x}" cy="${y - 31 + d + 4}" rx="2.6" ry="1.5" fill="#fff6d8"/>`).join('');
    s += shine(36, y - 22, 9, 4);
  } else {
    s += `<path d="M18 ${y} Q20 ${y - 6} 50 ${y - 6} Q80 ${y - 6} 82 ${y} Z" fill="#f3d39a" ${S2}/>`;
  }
  return s;
}
function pattyTop(state, t) {
  const c = state === 'burnt' ? BURNT : mix('#e9787e', '#7b3f1d', state === 'ready' ? 1 : t);
  let s = shadow(50, 80, 34) + `<ellipse cx="50" cy="56" rx="35" ry="24" fill="${c}" ${S}/>`;
  if (state !== 'burnt' && (state === 'ready' || t > 0.55)) s += `<path d="M28 46 l18 22 M44 40 l20 26 M60 40 l12 16" stroke="#4e2610" stroke-width="4" opacity=".7"/>`;
  s += [[36, 52], [58, 60], [48, 68], [64, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#000" opacity=".15"/>`).join('');
  return s + (state === 'burnt' ? smoke() : '');
}
function friesBox() {
  return shadow(50, 92, 26) +
    [[30, 18, -10], [38, 12, -4], [46, 8, 0], [54, 10, 4], [62, 14, 8], [70, 20, 12], [42, 16, -6], [58, 16, 6]]
      .map(([x, y, r]) => `<rect x="${x - 4}" y="${y}" width="8" height="46" rx="3" fill="#ffcf3a" stroke="#c98a12" stroke-width="2" transform="rotate(${r} ${x} 60)"/>`).join('') +
    `<path d="M22 44 L78 44 L70 92 L30 92 Z" fill="url(#gCup)" ${S}/><path d="M22 44 Q50 56 78 44" fill="none" ${S}/><path d="M50 62 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#ffe17a"/>`;
}
function fryBasket(state, t) {
  const c = state === 'burnt' ? '#3a2b22' : mix('#f6e7b0', '#f2b632', t);
  let s = `<rect x="14" y="40" width="72" height="44" rx="8" fill="#c7d0d8" ${S}/>`;
  s += [[24, -6], [34, -2], [44, 3], [54, -4], [64, 4], [74, 2], [30, 6], [60, -8]].map(([x, r]) => `<rect x="${x - 4}" y="22" width="8" height="38" rx="3" fill="${c}" stroke="#a07a20" stroke-width="1.6" transform="rotate(${r} ${x} 50)"/>`).join('');
  s += `<rect x="14" y="48" width="72" height="36" rx="6" fill="url(#gSteel)" ${S}/><path d="M24 48 v36 M36 48 v36 M48 48 v36 M60 48 v36 M72 48 v36 M14 60 h72 M14 72 h72" stroke="#7c8792" stroke-width="1.6"/>`;
  s += `<path d="M86 60 h10" ${S} stroke-width="5"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function soda(p, ready) {
  const lvl = 92 - 54 * clamp(p);
  let s = shadow(50, 93, 22);
  s += `<clipPath id="cc"><path d="M28 34 L72 34 L66 92 L34 92 Z"/></clipPath>`;
  if (ready) {
    s += `<path d="M28 34 L72 34 L66 92 L34 92 Z" fill="url(#gCup)" ${S}/><path d="M37 50 h26 M38 62 h24" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    s += `<rect x="24" y="26" width="52" height="10" rx="4" fill="#f4f4f4" ${S2}/><path d="M56 28 L66 4" stroke="#36a3e0" stroke-width="6" stroke-linecap="round"/><path d="M56 28 L66 4" stroke="${O}" stroke-width="1.5" fill="none" opacity=".4"/>`;
  } else {
    s += `<path d="M28 34 L72 34 L66 92 L34 92 Z" fill="#fff" fill-opacity=".55" ${S2}/><rect x="20" y="${lvl}" width="60" height="${92 - lvl}" fill="#6b2f1d" clip-path="url(#cc)"/><path d="M28 34 L72 34 L66 92 L34 92 Z" fill="url(#gGlass)"/>`;
  }
  return s;
}
const ingBurger = {
  bun: () => `${shadow(50, 84, 34)}<path d="M14 74 Q14 34 50 32 Q86 34 86 74 Z" fill="url(#gBun)" ${S}/><path d="M14 74 L86 74 Q86 84 74 84 L26 84 Q14 84 14 74 Z" fill="#e59b45" ${S}/>${[[34, 48], [50, 42], [64, 50], [44, 58], [58, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.8" fill="#fff6d8"/>`).join('')}${shine(34, 44, 9, 5)}`,
  patty: () => pattyTop('ready', 1),
  cheese: () => `${shadow(50, 84, 32)}<path d="M18 26 L82 26 L82 72 L68 72 L64 82 L58 72 L18 72 Z" fill="#ffd23c" ${S}/><circle cx="36" cy="42" r="6" fill="#f0b81c"/><circle cx="62" cy="54" r="5" fill="#f0b81c"/><circle cx="40" cy="62" r="3.5" fill="#f0b81c"/>`,
  lettuce: () => `${shadow(50, 86, 34)}<path d="M50 84 Q14 80 14 52 Q12 30 32 26 Q40 12 54 20 Q72 14 80 32 Q94 46 84 64 Q76 84 50 84 Z" fill="#76c84d" ${S}/><path d="M50 82 Q48 56 52 30 M50 64 L34 48 M50 54 L68 40 M50 70 L68 62" stroke="#4f9a2e" stroke-width="2.4" fill="none"/>`,
  tomato: () => `${shadow(50, 86, 32)}<circle cx="50" cy="52" r="32" fill="#e8402f" ${S}/><circle cx="50" cy="52" r="22" fill="#ff7a5c"/><path d="M50 30 v44 M28 52 h44" stroke="#e8402f" stroke-width="4"/>${[[40, 42], [60, 42], [40, 62], [60, 62]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="4" fill="#ffe7a6"/>`).join('')}`,
  onion: () => `${shadow(50, 86, 32)}<circle cx="50" cy="52" r="32" fill="#f6eafa" stroke="#9b5cc0" stroke-width="4"/><circle cx="50" cy="52" r="23" fill="none" stroke="#c48fe0" stroke-width="3"/><circle cx="50" cy="52" r="14" fill="none" stroke="#c48fe0" stroke-width="3"/>`,
};

// ====================================================================== BAKERY
function cupcake(tops, bake = 1, burnt = false) {
  let s = shadow(50, 92, 28);
  const cake = burnt ? BURNT : mix('#f6ead0', '#e3a04a', bake);
  s += `<path d="M18 58 Q18 30 50 30 Q82 30 82 58 Z" fill="${cake}" ${S}/>`;
  const straw = tops.includes('straw'), choco = tops.includes('choco');
  let topY = 32;
  if (straw || choco) {
    const c1 = straw ? '#f7a3c6' : '#7b4a2e', c2 = choco ? '#7b4a2e' : '#f7a3c6';
    s += `<path d="M14 58 Q10 42 26 40 Q28 26 50 26 Q72 26 74 40 Q90 42 86 58 Z" fill="${c1}" ${S}/>`;
    s += `<path d="M28 34 Q28 16 50 14 Q72 16 72 34 Q50 40 28 34 Z" fill="${c2}" ${S}/>`;
    s += shine(40, 22, 6, 3) + shine(30, 46, 6, 3);
    topY = 14;
  }
  if (tops.includes('candy')) {
    const cols = ['#4fc3f7', '#ffd23c', '#ff6fa8', '#7ed957', '#b388ff'];
    s += [[30, 48, 20], [42, 40, -30], [58, 46, 40], [70, 50, -10], [50, 30, 60], [38, 54, 80], [62, 34, -50]]
      .map(([x, y, r], i) => `<rect x="${x - 4}" y="${y - 1.5}" width="8" height="3" rx="1.5" fill="${cols[i % 5]}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  }
  if (tops.includes('cherry')) {
    s += `<path d="M52 ${topY - 2} Q56 ${topY - 16} 66 ${topY - 18}" fill="none" stroke="#5b8a2a" stroke-width="3"/><circle cx="50" cy="${topY - 2}" r="9" fill="#d8202f" ${S2}/>${shine(47, topY - 5, 3, 2)}`;
  }
  s += `<path d="M20 58 L80 58 L72 92 L28 92 Z" fill="#5ec2c9" ${S}/><path d="M32 58 L36 92 M44 58 L46 92 M56 58 L54 92 M68 58 L64 92" stroke="#3e9aa1" stroke-width="2.5"/>`;
  return s + (burnt ? smoke() : '');
}
function donut(state, t) {
  const c = state === 'burnt' ? BURNT : mix('#f6e5bf', '#d99448', state === 'ready' ? 1 : t);
  let s = shadow(50, 84, 36) + `<ellipse cx="50" cy="56" rx="38" ry="28" fill="${c}" ${S}/>`;
  if (state === 'ready') {
    s += `<path d="M16 54 Q16 30 50 28 Q84 30 84 54 Q86 66 74 64 Q70 74 60 68 Q50 78 40 68 Q30 74 26 64 Q14 66 16 54 Z" fill="#ff8cc0" ${S2}/>`;
    const cols = ['#4fc3f7', '#ffd23c', '#fff', '#7ed957'];
    s += [[30, 44, 30], [40, 36, -20], [60, 36, 50], [70, 46, -40], [64, 58, 10], [36, 58, 70]].map(([x, y, r], i) => `<rect x="${x - 3.5}" y="${y - 1.3}" width="7" height="2.6" rx="1.3" fill="${cols[i % 4]}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  }
  s += `<ellipse cx="50" cy="52" rx="11" ry="8" fill="#5a4d48" ${S2}/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function coffee(p, ready) {
  let s = shadow(50, 92, 30);
  s += `<path d="M72 50 Q90 50 88 64 Q86 76 70 74" fill="none" ${S} stroke-width="6"/><path d="M72 50 Q90 50 88 64 Q86 76 70 74" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  s += `<path d="M20 38 L76 38 L70 86 Q50 94 30 86 Z" fill="#fff" ${S}/>`;
  const lvl = 84 - 44 * clamp(ready ? 1 : p);
  s += `<clipPath id="cf"><path d="M20 38 L76 38 L70 86 Q50 94 30 86 Z"/></clipPath><rect x="18" y="${lvl}" width="60" height="60" fill="#6b3a1e" clip-path="url(#cf)"/>`;
  if (ready) s += `<ellipse cx="48" cy="40" rx="27" ry="4" fill="#c88a52"/><path d="M40 28 q-6 -8 0 -16 M54 28 q-6 -8 0 -16" fill="none" stroke="#c9c2bb" stroke-width="3.5" stroke-linecap="round" class="steam"/>`;
  s += `<path d="M24 52 h48" stroke="#ff8cc0" stroke-width="5"/>`;
  return s;
}
const ingBakery = {
  straw: () => `${shadow(50, 88, 26)}<path d="M50 88 Q20 70 22 42 Q24 26 50 28 Q76 26 78 42 Q80 70 50 88 Z" fill="#e8343f" ${S}/><path d="M34 26 L50 34 L66 26 L58 18 L50 24 L42 18 Z" fill="#5fb93a" ${S2}/>${[[38, 46], [52, 44], [62, 54], [44, 60], [56, 68], [36, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.6" fill="#ffe17a"/>`).join('')}${shine(36, 40, 5, 3)}`,
  choco: () => `${shadow(50, 86, 34)}<path d="M14 54 Q14 84 50 84 Q86 84 86 54 Z" fill="#d7dde3" ${S}/><ellipse cx="50" cy="54" rx="36" ry="14" fill="#7b4a2e" ${S}/><path d="M36 52 q14 -8 28 0" stroke="#a8704a" stroke-width="4" fill="none"/>`,
  cherry: () => `${shadow(50, 88, 28)}<path d="M40 62 Q44 30 60 16 M64 62 Q62 34 60 16" fill="none" stroke="#5b8a2a" stroke-width="3.5"/><circle cx="38" cy="66" r="15" fill="#d8202f" ${S}/><circle cx="66" cy="66" r="15" fill="#d8202f" ${S}/>${shine(33, 60, 4, 3)}${shine(61, 60, 4, 3)}`,
  candy: () => `${shadow(50, 88, 26)}<path d="M28 30 L72 30 L70 86 L30 86 Z" fill="#fff" fill-opacity=".7" ${S}/><rect x="24" y="20" width="52" height="12" rx="4" fill="#ff6fa8" ${S2}/>${[[38, 50, 20, '#4fc3f7'], [52, 46, -30, '#ffd23c'], [62, 58, 40, '#7ed957'], [42, 68, -10, '#b388ff'], [56, 74, 60, '#ff6fa8'], [46, 58, 80, '#ffd23c'], [60, 66, -50, '#4fc3f7'], [36, 78, 10, '#7ed957']].map(([x, y, r, c]) => `<rect x="${x - 5}" y="${y - 2}" width="10" height="4" rx="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
};

// ====================================================================== PIZZA
const PZ = {
  mush: [[36, 36], [64, 64], [30, 62]],
  olive: [[60, 32], [44, 52], [72, 48]],
  pepper: [[50, 70], [26, 46]],
  bacon: [[48, 32], [64, 52], [38, 70]],
};
function pizza(tops, bake = 1, burnt = false) {
  const crust = burnt ? BURNT : mix('#f4e3c0', '#e3a452', bake);
  let s = shadow(50, 92, 42, 5) + `<circle cx="50" cy="50" r="42" fill="${crust}" ${S}/>`;
  if (!burnt) {
    s += `<circle cx="50" cy="50" r="34" fill="#d8432b"/>`;
    const ch = mix('#fff4cf', '#ffcf55', bake);
    s += [[40, 40, 12], [60, 42, 11], [48, 60, 13], [66, 60, 9], [34, 58, 9], [52, 30, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ch}"/>`).join('');
    if (bake > 0.8) s += [[44, 46], [58, 56], [38, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#e9922e" opacity=".6"/>`).join('');
  } else s += smoke();
  for (const t of tops) for (const [x, y] of PZ[t] || []) s += pizzaTop(t, x, y);
  return s;
}
function pizzaTop(t, x, y) {
  switch (t) {
    case 'mush': return `<path d="M${x - 7} ${y} Q${x - 7} ${y - 8} ${x} ${y - 8} Q${x + 7} ${y - 8} ${x + 7} ${y} Z" fill="#c9a27a" ${S2}/><rect x="${x - 2.5}" y="${y}" width="5" height="5" rx="1.5" fill="#efe0c8" ${S2}/>`;
    case 'olive': return `<circle cx="${x}" cy="${y}" r="5.5" fill="#2f2f2f" stroke="#111" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2" fill="#d8432b"/>`;
    case 'pepper': return `<path d="M${x - 8} ${y - 3} Q${x} ${y + 8} ${x + 9} ${y - 1}" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M${x - 8} ${y - 3} Q${x} ${y + 8} ${x + 9} ${y - 1}" fill="none" stroke="#e62a1e" stroke-width="5" stroke-linecap="round"/><path d="M${x + 9} ${y - 1} l4 -4" stroke="#4f9a2e" stroke-width="3" stroke-linecap="round"/>`;
    case 'bacon': return `<path d="M${x - 9} ${y} q3 -5 6 0 q3 5 6 0 q3 -5 6 0" fill="none" stroke="#b9473f" stroke-width="6.5" stroke-linecap="round"/><path d="M${x - 9} ${y} q3 -5 6 0 q3 5 6 0 q3 -5 6 0" fill="none" stroke="#f3b2a6" stroke-width="2" stroke-linecap="round"/>`;
  }
  return '';
}
function pastaPot(state, t) {
  let s = shadow(50, 92, 36);
  if (state === 'ready') {
    s += `<ellipse cx="50" cy="66" rx="42" ry="20" fill="url(#gPlate)" ${S}/>`;
    s += `<path d="M22 62 Q30 40 50 42 Q72 40 78 62 Q60 74 50 72 Q34 74 22 62 Z" fill="#f6d36b" ${S2}/>`;
    s += `<path d="M28 58 q10 -10 20 0 q10 10 20 0 M32 52 q8 -8 18 0 q8 8 16 -2" fill="none" stroke="#e0b440" stroke-width="2.5"/>`;
    s += `<path d="M34 50 Q50 36 66 50 Q58 58 50 56 Q40 58 34 50 Z" fill="#d8432b" ${S2}/><circle cx="50" cy="46" r="7" fill="#8a4426" ${S2}/><path d="M58 42 q6 -6 10 -2 q-4 6 -10 2" fill="#4f9a2e"/>`;
    return s;
  }
  const water = state === 'burnt' ? '#6f6a5e' : mix('#bfe6f7', '#f3e7b8', t);
  s += `<path d="M12 40 L88 40 L82 88 Q50 96 18 88 Z" fill="url(#gSteel)" ${S}/><ellipse cx="50" cy="40" rx="38" ry="10" fill="${water}" ${S}/>`;
  s += `<path d="M6 44 h8 M86 44 h8" ${S} stroke-width="5"/>`;
  if (state === 'cook') s += `<g class="bub"><circle cx="38" cy="38" r="3" fill="#fff" opacity=".8"/><circle cx="58" cy="40" r="2.5" fill="#fff" opacity=".8"/><circle cx="48" cy="36" r="2" fill="#fff" opacity=".8"/></g>`;
  s += `<path d="M30 40 L40 12 M42 40 L48 10 M56 40 L58 12 M66 40 L64 14" stroke="${state === 'burnt' ? '#5a5245' : mix('#f2d27a', '#f6e2a0', t)}" stroke-width="3" stroke-linecap="round"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function lemonade(p, ready) {
  const lvl = 90 - 56 * clamp(ready ? 1 : p);
  let s = shadow(50, 93, 24) + `<clipPath id="lm"><path d="M26 30 L74 30 L68 90 L32 90 Z"/></clipPath>`;
  s += `<path d="M26 30 L74 30 L68 90 L32 90 Z" fill="#fff" fill-opacity=".5" ${S2}/><rect x="20" y="${lvl}" width="60" height="70" fill="#ffe25a" clip-path="url(#lm)"/>`;
  if (ready) s += `<rect x="38" y="44" width="10" height="10" rx="2" fill="#fff" opacity=".7" transform="rotate(15 43 49)"/><rect x="52" y="58" width="9" height="9" rx="2" fill="#fff" opacity=".7"/><circle cx="72" cy="30" r="12" fill="#ffe25a" ${S2}/><circle cx="72" cy="30" r="8" fill="#fff6b0"/><path d="M72 22 v16 M64 30 h16" stroke="#ffe25a" stroke-width="2"/><path d="M42 32 L34 2" stroke="#ff6fa8" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M26 30 L74 30 L68 90 L32 90 Z" fill="url(#gGlass)" ${S2}/>`;
  return s;
}
const ingPizza = {
  bun: () => `${shadow(50, 86, 34)}<ellipse cx="50" cy="58" rx="36" ry="24" fill="#f4e3c0" ${S}/><ellipse cx="44" cy="50" rx="14" ry="7" fill="#fff" opacity=".5"/><circle cx="60" cy="62" r="2" fill="#d9c49a"/><circle cx="38" cy="64" r="1.6" fill="#d9c49a"/>`,
  mush: () => `${shadow(50, 86, 28)}<path d="M16 54 Q16 20 50 20 Q84 20 84 54 Z" fill="#c9a27a" ${S}/><path d="M38 54 L36 82 Q50 88 64 82 L62 54 Z" fill="#efe0c8" ${S}/><circle cx="36" cy="38" r="5" fill="#e3c6a2"/><circle cx="60" cy="32" r="4" fill="#e3c6a2"/>`,
  olive: () => `${shadow(50, 86, 30)}<ellipse cx="36" cy="58" rx="16" ry="20" fill="#2f2f2f" ${S}/><ellipse cx="36" cy="58" rx="5" ry="6" fill="#d8432b"/><ellipse cx="64" cy="50" rx="16" ry="20" fill="#3a5a2a" ${S}/><ellipse cx="64" cy="50" rx="5" ry="6" fill="#d8432b"/>${shine(30, 48, 4, 3)}`,
  pepper: () => `${shadow(50, 86, 30)}<path d="M22 34 Q30 86 80 76 Q46 66 36 30 Z" fill="#e62a1e" ${S}/><path d="M22 34 Q26 22 36 30 Q30 18 40 14" fill="none" stroke="#4f9a2e" stroke-width="5" stroke-linecap="round"/>${shine(36, 50, 4, 8)}`,
  bacon: () => `${shadow(50, 86, 30)}<path d="M14 40 q12 -12 24 0 q12 12 24 0 q12 -12 24 0 L86 60 q-12 -12 -24 0 q-12 12 -24 0 q-12 -12 -24 0 Z" fill="#c64a40" ${S}/><path d="M16 48 q12 -12 22 0 q12 12 24 0 q12 -12 22 0" fill="none" stroke="#f6c7bc" stroke-width="4"/>`,
};

// ====================================================================== SUSHI
function maki(x, y, r, fill, nori = '#24302a') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${nori}" ${S2}/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#fbfaf4"/><circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="${fill}"/>`;
}
function nigiri(x, y, top, stripes) {
  return `<ellipse cx="${x}" cy="${y + 4}" rx="13" ry="7" fill="#fbfaf4" ${S2}/><path d="M${x - 15} ${y + 1} Q${x - 14} ${y - 9} ${x} ${y - 9} Q${x + 15} ${y - 9} ${x + 15} ${y + 1} Q${x} ${y + 5} ${x - 15} ${y + 1} Z" fill="${top}" ${S2}/>` +
    (stripes ? `<path d="M${x - 8} ${y - 6} l4 8 M${x} ${y - 8} l4 9 M${x + 8} ${y - 6} l3 7" stroke="${stripes}" stroke-width="2"/>` : '');
}
function sushiPlate(tops, cook = 1, burnt = false) {
  let s = shadow(50, 90, 44) + `<rect x="6" y="40" width="88" height="44" rx="10" fill="#c98a55" ${S}/><path d="M12 76 h76" stroke="#a96d3d" stroke-width="3"/>`;
  if (burnt) return s + `<ellipse cx="50" cy="56" rx="26" ry="12" fill="${BURNT}" ${S}/>` + smoke();
  s += maki(26, 52, 12, '#f27f4a') + maki(48, 52, 12, '#f27f4a');
  if (cook < 1) s = s.replace(/#fbfaf4/g, mix('#e8e2cf', '#fbfaf4', cook));
  if (tops.includes('salmon')) s += nigiri(72, 50, '#ff8a52', '#ffd2b5');
  if (tops.includes('avo')) s += `<path d="M14 72 Q22 58 36 64 Q26 70 14 72 Z M22 76 Q32 62 44 68 Q34 74 22 76 Z" fill="#8cc84b" ${S2}/>`;
  if (tops.includes('cuke')) s += maki(58, 72, 9, '#6fc04a', '#24302a');
  if (tops.includes('shrimp')) s += nigiri(80, 70, '#ffb3a0', '#ff6b4a') + `<path d="M93 66 l5 -4 l-1 7 z" fill="#ff6b4a" ${S2}/>`;
  return s;
}
function riceCooker(state, t) {
  let s = shadow(50, 92, 36);
  if (state === 'ready') return sushiPlate([]);
  const rice = state === 'burnt' ? BURNT : mix('#e9e3cf', '#ffffff', t);
  s += `<path d="M14 46 Q14 90 50 90 Q86 90 86 46 Z" fill="#fff" ${S}/><path d="M14 46 Q14 90 50 90 Q86 90 86 46" fill="none" stroke="#e05f6a" stroke-width="5" transform="translate(0 -6)" opacity=".7"/>`;
  s += `<ellipse cx="50" cy="46" rx="36" ry="12" fill="${rice}" ${S}/>`;
  if (state === 'cook') s += `<path d="M36 34 q-6 -8 0 -16 M52 32 q-6 -8 0 -16 M66 34 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" class="steam" opacity=".9"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function dumplings(state, t) {
  let s = shadow(50, 90, 40) + `<ellipse cx="50" cy="66" rx="42" ry="20" fill="#d9b26b" ${S}/><ellipse cx="50" cy="60" rx="38" ry="14" fill="#f3dba3" ${S2}/>`;
  const c = state === 'burnt' ? BURNT : mix('#ffffff', '#f6e2b8', state === 'ready' ? 1 : t);
  for (const [x, y] of [[32, 56], [52, 52], [68, 60], [46, 66]]) {
    s += `<path d="M${x - 12} ${y + 4} Q${x - 12} ${y - 12} ${x} ${y - 12} Q${x + 12} ${y - 12} ${x + 12} ${y + 4} Z" fill="${c}" ${S2}/><path d="M${x - 5} ${y - 8} q5 4 10 0" stroke="#d8c08f" stroke-width="2" fill="none"/>`;
  }
  if (state === 'cook') s += `<path d="M36 34 q-6 -8 0 -16 M58 30 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" class="steam"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function tea(p, ready) {
  let s = shadow(50, 90, 30) + `<clipPath id="te"><path d="M20 44 Q20 88 50 88 Q80 88 80 44 Z"/></clipPath>`;
  s += `<path d="M20 44 Q20 88 50 88 Q80 88 80 44 Z" fill="#f0efe6" ${S}/>`;
  const lvl = 86 - 40 * clamp(ready ? 1 : p);
  s += `<rect x="18" y="${lvl}" width="64" height="50" fill="#9bc45a" clip-path="url(#te)"/>`;
  s += `<path d="M24 60 Q50 66 76 60" stroke="#4a8a5a" stroke-width="3" fill="none"/>`;
  if (ready) s += `<path d="M40 34 q-6 -8 0 -16 M56 34 q-6 -8 0 -16" fill="none" stroke="#c9c2bb" stroke-width="3.5" stroke-linecap="round" class="steam"/>`;
  return s;
}
const ingSushi = {
  salmon: () => `${shadow(50, 86, 34)}<path d="M12 60 Q20 30 60 32 Q90 36 88 56 Q60 76 12 60 Z" fill="#ff8a52" ${S}/><path d="M30 40 l8 22 M46 36 l8 26 M62 36 l8 24 M76 40 l6 16" stroke="#ffd2b5" stroke-width="3.5"/>`,
  avo: () => `${shadow(50, 88, 30)}<path d="M50 88 Q16 86 20 54 Q24 22 50 16 Q76 22 80 54 Q84 86 50 88 Z" fill="#3f7a2a" ${S}/><path d="M50 82 Q24 80 27 55 Q30 30 50 24 Q70 30 73 55 Q76 80 50 82 Z" fill="#c9e47a"/><circle cx="50" cy="58" r="13" fill="#8a5a2e" ${S2}/>${shine(46, 54, 4, 3)}`,
  cuke: () => `${shadow(50, 88, 30)}<circle cx="50" cy="54" r="32" fill="#3f8a2e" ${S}/><circle cx="50" cy="54" r="26" fill="#cdeca0"/>${[[40, 46], [60, 46], [50, 62], [40, 62], [60, 62], [50, 46]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#9ccf6a"/>`).join('')}`,
  shrimp: () => `${shadow(50, 88, 30)}<path d="M28 78 Q12 50 34 28 Q56 12 74 30 Q86 44 76 58 Q66 50 56 52 Q44 56 48 74 Z" fill="#ff9e80" ${S}/><path d="M40 30 q6 8 0 16 M54 24 q8 8 2 18 M66 32 q4 6 0 12" stroke="#ff6b4a" stroke-width="3" fill="none"/><path d="M28 78 l-10 6 l4 -12 z" fill="#ff6b4a" ${S2}/>`,
};

// ====================================================================== per restaurant
export const ART = {
  burger: {
    main: (st, t) => pattyTop(st, t),
    product: (tops) => burger(tops),
    side: (st, t) => (st === 'ready' ? friesBox() : fryBasket(st, t)),
    sideItem: () => friesBox(),
    drink: (p, ready) => soda(p, ready),
    ing: ingBurger,
  },
  bakery: {
    main: (st, t) => cupcake([], st === 'ready' ? 1 : t * 0.9, st === 'burnt'),
    product: (tops) => cupcake(tops),
    side: (st, t) => donut(st, t),
    sideItem: () => donut('ready', 1),
    drink: (p, ready) => coffee(p, ready),
    ing: ingBakery,
  },
  pizza: {
    main: (st, t, tops = []) => pizza(tops || [], st === 'ready' ? 1 : t * 0.9, st === 'burnt'),
    product: (tops) => pizza(tops),
    side: (st, t) => pastaPot(st, t),
    sideItem: () => pastaPot('ready', 1),
    drink: (p, ready) => lemonade(p, ready),
    ing: ingPizza,
  },
  sushi: {
    main: (st, t) => riceCooker(st, t),
    product: (tops) => sushiPlate(tops),
    side: (st, t) => dumplings(st, t),
    sideItem: () => dumplings('ready', 1),
    drink: (p, ready) => tea(p, ready),
    ing: ingSushi,
  },
};

// ====================================================================== CUSTOMERS
const SKIN = ['#ffdbb5', '#f3c08f', '#e0a072', '#c68456', '#9a5e38', '#6e4024'];
const HAIR = ['#2b1a12', '#5a3218', '#8a4b22', '#d9a441', '#f2d27a', '#b23a26', '#e7e2da', '#3a3a4a', '#7b3fa0', '#ff7fb0'];
const SHIRT = ['#e8483a', '#3d8fe0', '#43b05c', '#f3a51e', '#9b59b6', '#1fb5a8', '#ec5fa6', '#5a6b7c', '#ff7a3d', '#2c3e8f'];

export function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function customerLook(seed) {
  let h = seed >>> 0;
  const pick = (n) => { h = Math.imul(h ^ (h >>> 13), 1103515245) + 12345 >>> 0; return (h >>> 8) % n; };
  return {
    skin: SKIN[pick(SKIN.length)], hair: HAIR[pick(HAIR.length)], shirt: SHIRT[pick(SHIRT.length)],
    style: pick(7), glasses: pick(5) === 0, beard: pick(6) === 0, earrings: pick(4) === 0,
  };
}

// mood: 'happy' | 'ok' | 'mad' | 'love'
export function customer(look, mood = 'happy', vip = false) {
  const { skin, hair, shirt, style } = look;
  const sh = vip ? '#2a2a3a' : shirt;
  let s = '';
  // hair behind head (long styles)
  if (style === 1) s += `<path d="M28 60 Q24 120 40 132 L80 132 Q96 120 92 60 Z" fill="${hair}" ${S}/>`;
  if (style === 4) s += `<circle cx="60" cy="30" r="14" fill="${hair}" ${S}/>`;
  // body
  s += `<path d="M22 200 Q20 140 40 128 Q60 120 80 128 Q100 140 98 200 Z" fill="${sh}" ${S}/><path d="M22 200 Q20 140 40 128 Q60 120 80 128 Q100 140 98 200 Z" fill="url(#gShirt)"/><path d="M32 150 Q30 176 32 200 M88 150 Q90 176 88 200" stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none"/>`;
  s += vip ? `<path d="M52 126 L60 160 L68 126 Z" fill="#fff" ${S2}/><path d="M56 132 L60 152 L64 132 Z" fill="#d8202f"/>` : `<path d="M48 127 Q60 140 72 127" fill="none" ${S2}/>`;
  // neck + head
  s += `<rect x="51" y="108" width="18" height="20" fill="${skin}" ${S2}/>`;
  s += `<ellipse cx="60" cy="76" rx="34" ry="36" fill="${skin}" ${S}/><ellipse cx="60" cy="76" rx="34" ry="36" fill="url(#gFace)"/>`;
  s += `<ellipse cx="26" cy="80" rx="6" ry="9" fill="${skin}" ${S2}/><ellipse cx="94" cy="80" rx="6" ry="9" fill="${skin}" ${S2}/>`;
  if (look.earrings) s += `<circle cx="26" cy="92" r="3" fill="#ffcf2e" ${S2}/><circle cx="94" cy="92" r="3" fill="#ffcf2e" ${S2}/>`;
  // hair on top
  const H = {
    0: `<path d="M26 72 Q24 36 60 36 Q96 36 94 72 Q86 50 60 52 Q34 50 26 72 Z" fill="${hair}" ${S}/>`,
    1: `<path d="M26 80 Q22 34 60 34 Q98 34 94 80 Q90 52 72 50 Q60 58 40 52 Q30 58 26 80 Z" fill="${hair}" ${S}/>`,
    2: `<path d="M26 70 Q22 30 46 36 Q52 24 66 32 Q80 26 86 40 Q100 46 94 70 Q84 50 60 52 Q36 50 26 70 Z" fill="${hair}" ${S}/>${[[38, 40], [52, 34], [68, 36], [82, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${hair}"/>`).join('')}`,
    3: `<path d="M24 66 Q30 38 60 40 Q90 38 96 66 L104 68 Q100 58 94 56 Q88 30 60 30 Q32 30 26 56 Z" fill="${look.shirt}" ${S}/><rect x="26" y="56" width="68" height="10" rx="4" fill="${look.shirt}" ${S2}/>`,
    4: `<path d="M26 70 Q24 40 60 40 Q96 40 94 70 Q80 52 60 54 Q40 52 26 70 Z" fill="${hair}" ${S}/>`,
    5: `<path d="M28 60 Q40 40 60 42 Q80 40 92 60 Q76 50 60 50 Q44 50 28 60 Z" fill="${hair}" opacity=".9"/>`,
    6: `<path d="M26 74 Q20 32 60 32 Q100 32 94 74 Q92 48 76 46 L78 58 Q66 46 52 50 Q38 46 30 58 Z" fill="${hair}" ${S}/>`,
  };
  s += H[style];
  // face
  const eyeY = 78;
  if (mood === 'love') s += `<path d="M40 ${eyeY - 4} l5 5 5 -5 q2 -5 -5 -3 q-7 -2 -5 3 z" fill="#e8343f"/><path d="M70 ${eyeY - 4} l5 5 5 -5 q2 -5 -5 -3 q-7 -2 -5 3 z" fill="#e8343f"/>`;
  else if (mood === 'happy') s += `<path d="M38 ${eyeY} q7 -8 14 0 M68 ${eyeY} q7 -8 14 0" fill="none" ${S}/>`;
  else s += `<ellipse cx="45" cy="${eyeY}" rx="4.5" ry="6" fill="${O}"/><ellipse cx="75" cy="${eyeY}" rx="4.5" ry="6" fill="${O}"/><circle cx="46.5" cy="${eyeY - 2}" r="1.6" fill="#fff"/><circle cx="76.5" cy="${eyeY - 2}" r="1.6" fill="#fff"/>`;
  if (mood === 'mad') s += `<path d="M36 ${eyeY - 14} l16 6 M84 ${eyeY - 14} l-16 6" ${S} stroke-width="3.5"/>`;
  else s += `<path d="M37 ${eyeY - 13} q8 -5 15 -1 M68 ${eyeY - 14} q8 -4 15 1" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  if (look.glasses) s += `<circle cx="45" cy="${eyeY}" r="11" fill="#fff" fill-opacity=".15" ${S2}/><circle cx="75" cy="${eyeY}" r="11" fill="#fff" fill-opacity=".15" ${S2}/><path d="M56 ${eyeY} h8" ${S2}/>`;
  s += `<ellipse cx="34" cy="92" rx="7" ry="4" fill="#ff8a8a" opacity="${mood === 'mad' ? 0 : 0.45}"/><ellipse cx="86" cy="92" rx="7" ry="4" fill="#ff8a8a" opacity="${mood === 'mad' ? 0 : 0.45}"/>`;
  s += `<path d="M58 84 q2 6 -2 8" fill="none" stroke="${O}" stroke-width="2" opacity=".5"/>`;
  if (look.beard) s += `<path d="M30 88 Q34 116 60 116 Q86 116 90 88 Q80 104 60 104 Q40 104 30 88 Z" fill="${look.hair}" ${S2}/>`;
  const my = 100;
  s += {
    love: `<path d="M46 ${my - 4} Q60 ${my + 12} 74 ${my - 4} Z" fill="#8a2a1e" ${S2}/>`,
    happy: `<path d="M46 ${my - 3} Q60 ${my + 9} 74 ${my - 3}" fill="none" ${S}/>`,
    ok: `<path d="M50 ${my} h20" ${S}/>`,
    mad: `<path d="M46 ${my + 4} Q60 ${my - 8} 74 ${my + 4}" fill="none" ${S}/>`,
  }[mood];
  if (mood === 'mad') s = s.replace(`fill="${skin}" ${S}/>`, `fill="${mix(skin, '#ff4a3a', 0.35)}" ${S}/>`);
  if (vip) s += `<path d="M38 40 L42 18 L52 32 L60 12 L68 32 L78 18 L82 40 Z" fill="#ffcf2e" ${S}/><circle cx="60" cy="24" r="3" fill="#e8343f"/>`;
  return svg(s, '0 0 120 200', 'cust-svg');
}

// ====================================================================== scene bits
export function plate() {
  return svg(`<ellipse cx="50" cy="56" rx="46" ry="30" fill="rgba(0,0,0,.12)"/><ellipse cx="50" cy="52" rx="46" ry="30" fill="url(#gPlate)" ${S2}/><ellipse cx="50" cy="52" rx="32" ry="19" fill="none" stroke="#dfe6ec" stroke-width="3"/>`, '0 0 100 100');
}
export function flames() {
  return svg(`<path class="fl" d="M20 100 Q14 70 30 50 Q30 70 40 72 Q38 40 56 22 Q56 56 66 60 Q70 46 76 44 Q90 70 80 100 Z" fill="url(#gFire)"/>`, '0 0 100 100', 'flames');
}
export function bin(open) {
  return svg(`${shadow(50, 94, 30)}<path d="M24 34 L76 34 L70 92 L30 92 Z" fill="#7d8b96" ${S}/><path d="M38 42 L40 84 M50 42 V84 M62 42 L60 84" stroke="#5c6870" stroke-width="3"/>
    <g ${open ? 'transform="rotate(-25 24 30)"' : ''}><rect x="18" y="24" width="64" height="10" rx="4" fill="#98a6b0" ${S}/><rect x="42" y="16" width="16" height="8" rx="3" fill="#98a6b0" ${S2}/></g>`);
}

export const plant = () => svg(`${shadow(50, 92, 26)}<path d="M50 60 Q30 40 22 18 Q44 26 50 50 Q52 20 70 8 Q74 36 54 56 Q70 40 86 40 Q78 58 54 64 Z" fill="#5fb93a" ${S}/><path d="M28 58 L72 58 L66 92 L34 92 Z" fill="#e0703a" ${S}/><rect x="24" y="54" width="52" height="10" rx="3" fill="#f08a4e" ${S2}/>`);
export const tipjar = () => svg(`${shadow(50, 93, 28)}<path d="M28 24 L72 24 L74 34 Q84 40 84 56 L82 84 Q80 92 70 92 L30 92 Q20 92 18 84 L16 56 Q16 40 26 34 Z" fill="#dff3ff" fill-opacity=".7" ${S}/>${[[38, 80], [56, 82], [46, 72], [64, 70], [34, 66], [52, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="url(#gCoin)" ${S2}/>`).join('')}<rect x="26" y="18" width="48" height="10" rx="3" fill="#a8703f" ${S2}/><path d="M44 46 h12" stroke="${O}" stroke-width="2"/>`);

// ====================================================================== APPLIANCES (drawn to their station's pixel size)
const sv = (w, h, inner) => `<svg ${NS} viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`;
const knob = (x, y, c = '#e8483a') => `<circle cx="${x}" cy="${y}" r="9" fill="#3a3431"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><rect x="${x - 1.5}" y="${y - 7}" width="3" height="7" fill="#fff" opacity=".8"/>`;
const steelBody = (w, h, r = 14) => `<rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="url(#gSteel)"/><rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#6c7782" stroke-width="2"/>`;

export function applianceMain(rid, w = 226, h = 180) {
  if (rid === 'burger') {
    let g = '';
    for (let y = 22; y < 136; y += 11) g += `<path d="M14 ${y} H${w - 14}" stroke="#57504c" stroke-width="5" stroke-linecap="round"/>`;
    return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#2b2725"/>
      <rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="#151211"/>
      <rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="url(#gHeat)" opacity=".55"/>${g}
      <rect x="0" y="146" width="${w}" height="${h - 146}" rx="0" fill="url(#gSteelDark)"/>
      ${knob(40, 163)}${knob(w / 2, 163)}${knob(w - 40, 163)}`);
  }
  if (rid === 'bakery') {
    return sv(w, h, `${steelBody(w, h)}
      <rect x="10" y="10" width="${w - 20}" height="122" rx="10" fill="#4a3f3a"/><rect x="14" y="14" width="${w - 28}" height="114" rx="8" fill="#6b5d55"/>
      <rect x="10" y="138" width="${w - 70}" height="34" rx="8" fill="#2c2320"/><rect x="14" y="142" width="${w - 78}" height="26" rx="6" fill="url(#gHeat)"/>
      ${knob(w - 42, 155, '#ec5fa6')}${knob(w - 20, 155, '#ec5fa6')}`);
  }
  if (rid === 'pizza') {
    let bricks = '';
    for (let y = 8; y < h; y += 16) for (let x = (y / 16) % 2 ? -14 : 0; x < w; x += 28) bricks += `<rect x="${x + 1}" y="${y + 1}" width="26" height="14" rx="2" fill="${(x + y) % 3 ? '#b9553a' : '#a84a31'}"/>`;
    return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="18" fill="#7a3522"/>${bricks}
      <path d="M14 162 L14 70 Q14 14 ${w / 2} 14 Q${w - 14} 14 ${w - 14} 70 L${w - 14} 162 Z" fill="#1e120c"/>
      <path d="M14 162 L14 70 Q14 14 ${w / 2} 14 Q${w - 14} 14 ${w - 14} 70 L${w - 14} 162 Z" fill="url(#gHeat)" opacity=".85"/>
      <path d="M14 162 L14 70 Q14 14 ${w / 2} 14 Q${w - 14} 14 ${w - 14} 70 L${w - 14} 162" fill="none" stroke="#e9c9a0" stroke-width="7"/>
      <rect x="0" y="160" width="${w}" height="${h - 160}" fill="#cfc4b6"/><rect x="0" y="160" width="${w}" height="4" fill="#efe6da"/>`);
  }
  // sushi: wooden prep counter with a bamboo mat
  let mat = '';
  for (let x = 16; x < w - 12; x += 8) mat += `<rect x="${x}" y="14" width="6" height="${h - 40}" rx="2" fill="${x % 16 ? '#d7d89a' : '#c9cb86'}"/>`;
  return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#b67a45"/><rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="url(#gWood)" opacity=".5"/>
    <rect x="12" y="12" width="${w - 24}" height="${h - 36}" rx="6" fill="#a9ab6a"/>${mat}`);
}

export function applianceSide(rid, w = 158, h = 110) {
  if (rid === 'burger' || rid === 'bakery') {
    const trim = rid === 'bakery' ? '#ec5fa6' : '#e8483a';
    return sv(w, h, `${steelBody(w, h)}<rect x="8" y="8" width="${w - 16}" height="68" rx="8" fill="#4a3a22"/>
      <rect x="12" y="12" width="${w - 24}" height="60" rx="6" fill="url(#gOil)"/>
      <path d="M22 30 q10 -6 20 0 M70 50 q10 -6 20 0 M110 28 q8 -5 16 0" stroke="#ffe9a8" stroke-width="2" fill="none" opacity=".6"/>
      <rect x="8" y="82" width="${w - 16}" height="20" rx="6" fill="${trim}"/><circle cx="24" cy="92" r="5" fill="#7dff8a"/>${knob(w - 24, 92, '#fff')}`);
  }
  // stove with burners (pasta pot / steamer)
  return sv(w, h, `${steelBody(w, h)}<rect x="8" y="8" width="${w - 16}" height="70" rx="8" fill="#26211f"/>
    <rect x="8" y="84" width="${w - 16}" height="18" rx="6" fill="${rid === 'sushi' ? '#c7a76a' : '#3f9b4e'}"/>${knob(28, 93, '#fff')}${knob(w - 28, 93, '#fff')}`);
}

export function applianceDrink(rid, w = 166, h = 180, colors) {
  const col = colors || { burger: ['#ff5a4a', '#c92f2a'], bakery: ['#9c6b4a', '#6b4329'], pizza: ['#ffd84a', '#e0a800'], sushi: ['#7ccf8a', '#3f9b4e'] }[rid] || ['#7fb6ff', '#3d6fd0'];
  return sv(w, h, `<defs><linearGradient id="gDisp${rid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${col[1]}"/><stop offset=".45" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[1]}"/></linearGradient></defs>
    <rect x="0" y="0" width="${w}" height="${h}" rx="14" fill="url(#gSteel)"/>
    <rect x="6" y="6" width="${w - 12}" height="58" rx="10" fill="url(#gDisp${rid})"/>
    <rect x="16" y="14" width="${w - 32}" height="14" rx="7" fill="#fff" opacity=".25"/>
    <rect x="6" y="66" width="${w - 12}" height="14" rx="4" fill="#8e98a2"/>
    <rect x="8" y="80" width="${w - 16}" height="78" rx="6" fill="#3a4148"/><rect x="8" y="80" width="${w - 16}" height="78" rx="6" fill="url(#gGlass)" opacity=".2"/>
    <rect x="4" y="158" width="${w - 8}" height="16" rx="5" fill="#9aa6b1"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${12 + i * ((w - 24) / 10)}" y="162" width="${(w - 24) / 10 - 4}" height="8" rx="2" fill="#6c7782"/>`).join('')}`);
}

export const nozzle = () => `<svg ${NS} viewBox="0 0 30 24"><rect x="4" y="0" width="22" height="10" rx="3" fill="#cfd6dc" stroke="#6c7782" stroke-width="1.5"/><rect x="11" y="10" width="8" height="10" rx="2" fill="#9aa6b1"/></svg>`;

export function servingBoard(w = 400, h = 98) {
  let grain = '';
  for (let i = 0; i < 7; i++) grain += `<path d="M14 ${16 + i * 11} Q${w * 0.3} ${12 + i * 11 + (i % 2 ? 5 : -4)} ${w * 0.6} ${16 + i * 11} T${w - 14} ${16 + i * 11}" stroke="#b07a43" stroke-width="1.6" fill="none" opacity=".5"/>`;
  return sv(w, h, `<rect x="0" y="6" width="${w}" height="${h - 6}" rx="16" fill="#8a5328"/><rect x="0" y="0" width="${w}" height="${h - 8}" rx="16" fill="#d9a066"/>${grain}<rect x="6" y="4" width="${w - 12}" height="6" rx="3" fill="#fff" opacity=".2"/>`);
}

export function warmer(w = 112, h = 62) {
  return sv(w, h, `${steelBody(w, h, 10)}<rect x="6" y="18" width="${w - 12}" height="38" rx="6" fill="#4a3a30"/><rect x="6" y="18" width="${w - 12}" height="38" rx="6" fill="url(#gHeat)" opacity=".5"/><rect x="4" y="2" width="${w - 8}" height="10" rx="5" fill="#ffb02e"/><rect x="8" y="4" width="${w - 16}" height="4" rx="2" fill="#fff3a0"/>`);
}

// steel pan sunk into the counter, filled with a pile of the ingredient
export function binPan(inner) {
  return `<svg ${NS} viewBox="0 0 80 74" class="pan"><rect x="1" y="1" width="78" height="72" rx="12" fill="#c8d0d7" stroke="#6c7782" stroke-width="2"/><rect x="7" y="7" width="66" height="58" rx="8" fill="#7d8992"/><rect x="9" y="9" width="62" height="10" rx="5" fill="#5f6a72" opacity=".6"/></svg>
    <div class="pile"><div style="left:2%;top:22%;transform:rotate(-12deg)">${inner}</div><div style="left:34%;top:26%;transform:rotate(10deg)">${inner}</div><div style="left:16%;top:2%">${inner}</div></div>`;
}

export const EXTRA_DEFS = `<svg ${NS} width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gSteelDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b737b"/><stop offset="1" stop-color="#3c434a"/></linearGradient>
  <radialGradient id="gHeat" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#ff9a2e"/><stop offset=".6" stop-color="#c2400f" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="gOil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b84a"/><stop offset="1" stop-color="#b07a1a"/></linearGradient>
  <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
  <linearGradient id="gShirt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  <radialGradient id="gFace" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient>
</defs></svg>`;

// ====================================================================== WORLD + UI ART
export const gem = () => svg(`<path d="M50 90 L12 40 L28 16 L72 16 L88 40 Z" fill="#3fd0ff" ${S}/><path d="M12 40 L88 40 M28 16 L40 40 L50 90 L60 40 L72 16 M40 40 L50 16 L60 40" fill="none" stroke="#1d8fd0" stroke-width="2"/><path d="M28 16 L40 40 L12 40 Z" fill="#9cecff"/><path d="M50 16 L60 40 L40 40 Z" fill="#c9f6ff"/>`);
export function coinPile(n = 3) {
  let s = '';
  const k = Math.min(6, Math.max(2, n));
  for (let i = 0; i < k; i++) s += `<ellipse cx="${30 + (i % 3) * 20}" cy="${78 - Math.floor(i / 3) * 14 - (i % 2) * 4}" rx="16" ry="7" fill="url(#gCoin)" ${S}/><ellipse cx="${30 + (i % 3) * 20}" cy="${76 - Math.floor(i / 3) * 14 - (i % 2) * 4}" rx="9" ry="3" fill="none" stroke="#c98612" stroke-width="1.5"/>`;
  return svg(shadow(50, 86, 38) + s);
}
export const tree = (c = '#4fae4a') => svg(`<ellipse cx="50" cy="94" rx="24" ry="5" fill="rgba(0,0,0,.18)"/><rect x="45" y="58" width="10" height="36" rx="3" fill="#8a5a32"/><circle cx="50" cy="42" r="28" fill="${c}"/><circle cx="34" cy="52" r="18" fill="${c}"/><circle cx="66" cy="52" r="18" fill="${c}"/><circle cx="42" cy="32" r="10" fill="#fff" opacity=".18"/>`);
export const pine = (snow) => svg(`<ellipse cx="50" cy="94" rx="22" ry="5" fill="rgba(0,0,0,.18)"/><rect x="45" y="76" width="10" height="18" fill="#7a4a2a"/><path d="M50 8 L80 50 L66 50 L86 78 L14 78 L34 50 L20 50 Z" fill="#2f8a4a"/>${snow ? '<path d="M50 8 L62 25 Q50 30 38 25 Z M34 50 L66 50 Q50 58 34 50 Z" fill="#fff"/>' : ''}`);
export function house(c1, c2, snow) {
  return svg(`<ellipse cx="50" cy="95" rx="42" ry="5" fill="rgba(0,0,0,.18)"/><rect x="14" y="44" width="72" height="50" fill="${c1}"/><path d="M6 48 L50 12 L94 48 Z" fill="${c2}"/>${snow ? '<path d="M6 48 L50 12 L94 48 L84 48 L50 22 L16 48 Z" fill="#fff"/>' : ''}<rect x="42" y="66" width="16" height="28" rx="2" fill="#7a4a2a"/><rect x="22" y="56" width="14" height="14" rx="2" fill="#bfe6ff" stroke="#fff" stroke-width="2"/><rect x="64" y="56" width="14" height="14" rx="2" fill="#bfe6ff" stroke="#fff" stroke-width="2"/>`);
}
// A restaurant building for the world map. food = inner svg markup of its signature dish.
export function building(r, food, locked, snow) {
  const w = r.theme.wall, a = r.theme.b, acc = r.theme.accent;
  let stripes = '';
  for (let x = 20; x < 220; x += 28) stripes += `<path d="M${x} 118 h14 v20 q-7 8 -14 0 Z" fill="#fff"/>`;
  return `<svg ${NS} viewBox="0 0 240 260">
    <ellipse cx="120" cy="252" rx="116" ry="9" fill="rgba(0,0,0,.22)"/>
    <rect x="14" y="110" width="212" height="142" rx="6" fill="${w}"/>
    <rect x="14" y="110" width="212" height="142" rx="6" fill="url(#gWood)" opacity=".35"/>
    <rect x="8" y="96" width="224" height="24" rx="6" fill="${a}"/>
    <path d="M14 118 H226 V138 H14 Z" fill="${a}"/>${stripes}
    <rect x="30" y="150" width="70" height="60" rx="6" fill="#9fd5f5" stroke="#fff" stroke-width="5"/>
    <rect x="30" y="150" width="70" height="60" rx="6" fill="url(#gGlass)"/>
    <rect x="140" y="150" width="56" height="102" rx="6" fill="#7a4a2a" stroke="#fff" stroke-width="4"/>
    <circle cx="186" cy="204" r="4" fill="#ffcf2e"/>
    <rect x="0" y="244" width="240" height="10" rx="3" fill="#cfc4b6"/>
    ${snow ? '<path d="M8 96 Q60 86 120 92 Q180 86 232 96 L232 102 L8 102 Z" fill="#fff"/>' : ''}
    <rect x="70" y="40" width="100" height="60" rx="14" fill="${acc}" stroke="#fff" stroke-width="5"/>
    <g transform="translate(74 10) scale(.92)">${food}</g>
    ${locked ? '<rect x="0" y="0" width="240" height="260" fill="rgba(40,40,50,.45)"/>' : ''}
  </svg>`;
}
export function wheel(segs) {
  const cols = ['#ff6b5a', '#ffd23c', '#5ec2ff', '#7be08f', '#ff8cc0', '#b388ff', '#ffb02e', '#3fd0ff'];
  const n = segs.length; let s = '';
  segs.forEach((g, i) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const p = (a) => `${100 + 92 * Math.cos(a)} ${100 + 92 * Math.sin(a)}`;
    s += `<path d="M100 100 L${p(a0)} A92 92 0 0 1 ${p(a1)} Z" fill="${cols[i % cols.length]}" stroke="#fff" stroke-width="3"/>`;
    const am = (a0 + a1) / 2;
    s += `<g transform="translate(${100 + 62 * Math.cos(am)} ${100 + 62 * Math.sin(am)}) rotate(${(am * 180) / Math.PI + 90})"><text text-anchor="middle" y="6" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" fill="#3b2416">${g[0]}</text><text text-anchor="middle" y="24" font-size="14">${g[1] === 'gems' ? '💎' : '🪙'}</text></g>`;
  });
  return svg(`<circle cx="100" cy="100" r="98" fill="#4a2c1a"/>${s}<circle cx="100" cy="100" r="16" fill="#ffd23c" stroke="#fff" stroke-width="4"/>`, '0 0 200 200');
}
// Interior decor pieces
export const lamp = () => svg(`<path d="M50 0 V30" stroke="#333" stroke-width="2"/><path d="M28 52 Q28 30 50 30 Q72 30 72 52 Z" fill="#2c3e50"/><ellipse cx="50" cy="54" rx="10" ry="5" fill="#fff3a0"/><path d="M30 56 L10 100 L90 100 L70 56 Z" fill="#fff3a0" opacity=".18"/>`);
export const frame = (inner) => svg(`<rect x="8" y="8" width="84" height="84" rx="4" fill="#a8703f"/><rect x="16" y="16" width="68" height="68" fill="#fffbe8"/><g transform="translate(22 22) scale(.56)">${inner}</g>`);
export const lights = (w = 1000) => `<svg ${NS} viewBox="0 0 ${w} 40" preserveAspectRatio="none"><path d="M0 6 Q${w / 8} 30 ${w / 4} 6 T${w / 2} 6 T${(w * 3) / 4} 6 T${w} 6" fill="none" stroke="#2f5a2f" stroke-width="2.5"/>${Array.from({ length: 24 }, (_, i) => { const x = (i + 0.5) * (w / 24); const y = 6 + 18 * Math.abs(Math.sin(((i + 0.5) / 24) * Math.PI * 4)); return `<circle class="bulb" style="animation-delay:${(i % 4) * 0.25}s" cx="${x}" cy="${y + 6}" r="5" fill="${['#ff4a4a', '#ffd23c', '#4fc3f7', '#7be08f'][i % 4]}"/>`; }).join('')}</svg>`;
