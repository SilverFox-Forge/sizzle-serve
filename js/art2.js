// Art for the 4 extra restaurants: hotdog, taco, breakfast, icecream. Same style/interface as ART in art.js.
import { mix } from './art.js';

const O = '#4a2c1a';
const SO = 'rgba(80,40,15,.45)';
const S = `stroke="${SO}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${SO}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`;
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const BURNT = '#2c211c';
const clamp = (t) => Math.max(0, Math.min(1, t));
const shadow = (cx = 50, cy = 90, rx = 34, ry = 5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,.16)"/>`;
const shine = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff" opacity=".45"/>`;
const smoke = () => `<g class="smk" fill="#777" opacity=".7"><circle cx="40" cy="20" r="7"/><circle cx="52" cy="12" r="9"/><circle cx="62" cy="22" r="6"/></g>`;
const steam = (c = '#c9c2bb') => `<path d="M40 24 q-6 -8 0 -16 M56 24 q-6 -8 0 -16" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" class="steam"/>`;

// ====================================================================== shared bits
function bottle(body, cap, label, mark = '#fff') {
  return `${shadow(50, 91, 22)}<g transform="rotate(-8 50 60)"><path d="M38 36 Q38 30 42 28 L42 20 L58 20 L58 28 Q62 30 62 36 L66 46 L66 84 Q66 91 59 91 L41 91 Q34 91 34 84 L34 46 Z" fill="${body}" ${S}/>` +
    `<rect x="41" y="8" width="18" height="14" rx="4" fill="${cap}" ${S2}/><rect x="36" y="54" width="28" height="24" rx="5" fill="${label}" ${S2}/><circle cx="50" cy="66" r="6" fill="${mark}" opacity=".85"/>${shine(40, 44, 2.5, 7)}</g>`;
}
function fillGlass(id, d, level, color, ready, extra = '', before = '') {
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${before}<path d="${d}" fill="#fff" fill-opacity="${ready ? 0.55 : 0.5}" ${S2}/>` +
    `<rect x="10" y="${level}" width="80" height="90" fill="${color}" clip-path="url(#${id})"/><path d="${d}" fill="url(#gGlass)" ${S2}/>${extra}`;
}
function basket(items, state, t) {
  // items: svg drawn in the upper part, grid front covers lower half
  return `<rect x="14" y="40" width="72" height="44" rx="8" fill="#c7d0d8" ${S}/>${items}` +
    `<rect x="14" y="52" width="72" height="32" rx="6" fill="url(#gSteel)" ${S}/><path d="M24 52 v32 M36 52 v32 M48 52 v32 M60 52 v32 M72 52 v32 M14 62 h72 M14 72 h72" stroke="#7c8792" stroke-width="1.6"/><path d="M86 62 h10" ${S} stroke-width="5"/>` +
    (state === 'burnt' ? smoke() : '');
}
function wafflePattern(id, x, y, w, h, col = '#a8662c', step = 9, op = 0.8) {
  let g = '';
  for (let i = -h; i < w + h; i += step) g += `<path d="M${x + i} ${y} l${h} ${h} M${x + i + h} ${y} l${-h} ${h}" stroke="${col}" stroke-width="1.8" opacity="${op}"/>`;
  return g;
}

// ====================================================================== HOT DOG
function sausage(state, t) {
  const done = state === 'ready' ? 1 : t;
  const c = state === 'burnt' ? BURNT : mix('#f2929c', '#a24c2a', done);
  let s = shadow(50, 84, 40);
  // roller
  s += `<rect x="6" y="56" width="88" height="22" rx="11" fill="url(#gSteel)" ${S}/><path d="M16 62 h68" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><path d="M22 56 v22 M50 56 v22 M78 56 v22" stroke="#7c8792" stroke-width="1.4"/>`;
  s += `<rect x="8" y="30" width="84" height="32" rx="16" fill="${c}" ${S}/>`;
  if (state === 'burnt') s += `<path d="M24 36 l8 22 M44 34 l8 26 M64 34 l8 26" stroke="#000" stroke-width="3.5" opacity=".35"/>`;
  else if (state === 'ready' || t > 0.45) s += `<path d="M24 34 l8 24 M42 33 l8 26 M60 33 l8 26 M76 36 l6 20" stroke="#4e2610" stroke-width="3.4" opacity="${state === 'ready' ? 0.6 : 0.6 * clamp((t - 0.45) / 0.3)}" stroke-linecap="round"/>`;
  if (state !== 'burnt') s += shine(30, 38, 12, 3.2);
  if (state === 'cook' && t < 0.4) s += `<path d="M24 52 q4 -3 8 0" stroke="#fff" opacity=".35" stroke-width="2" fill="none"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
const bunBack = (inside) => `<path d="M6 50 Q4 40 16 40 L84 40 Q96 40 94 50 L92 70 Q90 82 78 82 L22 82 Q10 82 8 70 Z" fill="#cf8333" ${S}/>` +
  (inside ? `<path d="M12 50 Q50 42 88 50 L88 64 Q50 72 12 64 Z" fill="#f8e0ae"/>` : '');
const bunFront = () => `<path d="M8 60 Q50 66 92 60 L92 70 Q90 84 78 85 L22 85 Q10 84 8 70 Z" fill="url(#gBun)" ${S}/>${shine(26, 72, 10, 2.5)}`;
function hotdog(tops) {
  const has = tops.includes('sausage');
  let s = shadow(50, 89, 42);
  s += `<g transform="rotate(-7 50 64)">`;
  s += bunBack(!has);
  if (has) s += `<rect x="3" y="38" width="94" height="22" rx="11" fill="#b55a35" ${S}/><path d="M18 44 l5 14 M36 43 l5 15 M54 43 l5 15 M72 43 l5 15" stroke="#4e2610" stroke-width="2.4" opacity=".5"/>${shine(26, 43, 10, 2.4)}`;
  s += bunFront();
  for (const t of tops) {
    if (t === 'ketchup') s += `<path d="M10 46 l7 -9 7 11 7 -11 7 11 7 -11 7 11 7 -11 7 11 7 -11 7 11 7 -9" fill="none" stroke="#e02a22" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 45 l5 -7" stroke="#ff8a7a" stroke-width="1.4"/>`;
    if (t === 'mustard') s += `<path d="M14 40 l7 11 7 -11 7 11 7 -11 7 11 7 -11 7 11 7 -11 7 11 7 -11" fill="none" stroke="#f7c81c" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (t === 'onions') s += [[16, 48], [24, 40], [32, 50], [40, 42], [48, 50], [56, 40], [64, 49], [72, 41], [80, 49], [86, 42]].map(([x, y], i) => `<rect x="${x - 3}" y="${y - 3}" width="${5 + (i % 2)}" height="${5 + ((i + 1) % 2)}" rx="1.2" fill="${i % 2 ? '#fffaf0' : '#f1e4bf'}" stroke="#c4ab6c" stroke-width="1"/>`).join('');
    if (t === 'relish') s += [[20, 44], [28, 51], [36, 40], [44, 47], [52, 52], [60, 41], [68, 47], [76, 52], [82, 41], [14, 52]].map(([x, y], i) => `<rect x="${x - 2.5}" y="${y - 2}" width="5" height="3.6" rx="1.4" fill="${i % 3 ? '#5fb93a' : '#8acb4a'}" stroke="#3d7a22" stroke-width=".9" transform="rotate(${i * 37} ${x} ${y})"/>`).join('');
  }
  return s + `</g>`;
}
function onionRing(x, y, r, c, o = '#a07a20') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${o}" stroke-width="9"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="6.4"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.5}" r="1.6" fill="#fff" opacity=".5"/>`;
}
const RINGS = [[30, 40, 10], [50, 34, 11], [70, 40, 10], [40, 46, 8], [62, 47, 8]];
function onionRingsCook(state, t) {
  const c = state === 'burnt' ? '#3a2b22' : mix('#f6ebd0', '#f2b632', t);
  return basket(RINGS.map(([x, y, r]) => onionRing(x, y - 2, r, c, state === 'burnt' ? '#1a110d' : '#a07a20')).join(''), state, t);
}
function onionRingsReady() {
  let s = shadow(50, 92, 36);
  s += RINGS.map(([x, y, r]) => onionRing(x, y + 4, r, '#f0ac28')).join('');
  s += `<path d="M10 52 L90 52 L80 90 L20 90 Z" fill="#f6efe0" ${S}/><path d="M16 66 h68 M18 76 h64" stroke="#e8483a" stroke-width="5"/><path d="M10 52 L90 52" stroke="#d9cdb5" stroke-width="3"/>`;
  return s;
}
function milkshake(p, ready) {
  const d = 'M26 36 L74 36 L68 92 L32 92 Z';
  const lvl = 90 - 52 * clamp(ready ? 1 : p);
  let s = shadow(50, 94, 24);
  const straw = ready ? `<path d="M56 30 L68 4" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M56 30 L68 4" stroke="#ff5a7a" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 4"/>` : '';
  s += fillGlass('msk', d, lvl, '#fbb7d1', ready, `<path d="M30 52 q6 3 12 0" stroke="#fff" opacity=".7" stroke-width="2.4" fill="none"/>`, straw);
  if (ready) s += `<ellipse cx="50" cy="32" rx="27" ry="8" fill="#fff" ${S2}/><ellipse cx="50" cy="24" rx="19" ry="7.5" fill="#fff" ${S2}/><ellipse cx="50" cy="17" rx="11" ry="6" fill="#fff" ${S2}/><circle cx="50" cy="9" r="5.6" fill="#d8202f" ${S2}/>${shine(48, 7, 1.8, 1.4)}`;
  return s;
}
const ingHotdog = {
  bun: () => `${shadow(50, 84, 38)}<path d="M6 48 Q4 36 18 36 L82 36 Q96 36 94 48 L92 70 Q90 82 78 82 L22 82 Q10 82 8 70 Z" fill="#cf8333" ${S}/><path d="M14 48 Q50 38 86 48 L86 64 Q50 72 14 64 Z" fill="#f8e0ae"/><path d="M8 60 Q50 68 92 60 L92 70 Q90 84 78 85 L22 85 Q10 84 8 70 Z" fill="url(#gBun)" ${S}/>${shine(28, 74, 9, 2.4)}`,
  ketchup: () => bottle('#e02a22', '#fff', '#fff3d6', '#e02a22'),
  mustard: () => bottle('#f7c81c', '#d99a10', '#fff3d6', '#f7c81c'),
  onions: () => shadow(50, 84, 34) + [[30, 66, 0], [44, 72, 8], [58, 68, -6], [70, 74, 12], [38, 56, 14], [52, 58, -10], [64, 56, 6], [46, 46, 0], [58, 44, 20], [34, 74, -4], [26, 54, 10]].map(([x, y, r], i) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${i % 2 ? '#fffaf0' : '#f1e4bf'}" stroke="#c4ab6c" stroke-width="1.6" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  relish: () => `${shadow(50, 86, 38)}<path d="M12 50 Q50 66 88 50 Q86 84 50 86 Q14 84 12 50 Z" fill="#fff" ${S}/><ellipse cx="50" cy="50" rx="38" ry="11" fill="#cfe8bd" ${S2}/>` +
    [[30, 46, 0], [42, 42, 30], [54, 47, 60], [66, 43, 100], [74, 50, 20], [36, 52, 70], [58, 53, 130], [48, 36, 10], [60, 38, 50], [24, 52, 90]].map(([x, y, r], i) => `<rect x="${x - 4.5}" y="${y - 3}" width="9" height="6" rx="2.4" fill="${i % 3 ? '#5fb93a' : '#8acb4a'}" stroke="#3d7a22" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`).join(''),
};

// ====================================================================== TACO
function tortilla(state, t) {
  const done = state === 'ready' ? 1 : t;
  const c = state === 'burnt' ? BURNT : mix('#f5e6bd', '#e2b365', done);
  let s = shadow(50, 82, 40) + `<ellipse cx="50" cy="60" rx="40" ry="26" fill="${state === 'burnt' ? '#1a110d' : mix('#d9c18e', '#b98a45', done)}" ${S}/><ellipse cx="50" cy="55" rx="40" ry="26" fill="${c}" ${S}/>`;
  if (state !== 'burnt') {
    const a = state === 'ready' ? 1 : clamp((t - 0.15) / 0.5);
    s += [[30, 48, 5], [50, 42, 4], [66, 54, 6], [42, 62, 5], [58, 66, 3.5], [26, 60, 3.5], [74, 44, 3.5], [48, 54, 3]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.65}" fill="#a8662c" opacity="${0.6 * a}"/>`).join('');
    s += `<path d="M18 50 q12 -14 30 -14" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>`;
  } else s += `<circle cx="38" cy="50" r="6" fill="#000" opacity=".3"/><circle cx="62" cy="58" r="7" fill="#000" opacity=".3"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function taco(tops) {
  let s = shadow(50, 90, 40);
  s += `<path d="M10 84 Q8 38 50 36 Q92 38 90 84 Z" fill="#c88a30" ${S}/><ellipse cx="50" cy="44" rx="39" ry="7" fill="#9c6320"/>`;
  s += `<path d="M10 84 Q8 38 50 36 Q92 38 90 84 Z" fill="#c88a30" opacity="0"/>`;
  // fillings (poking out of the opening)
  for (const t of tops) {
    if (t === 'beef') s += [[20, 40, 5], [30, 33, 5.5], [42, 36, 5], [54, 31, 5.5], [66, 36, 5], [76, 40, 5], [24, 46, 4.5], [38, 44, 5], [58, 44, 5], [72, 46, 4.5], [48, 27, 4.5]]
      .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#8a4a26' : '#6b3719'}" stroke="#3d1f0e" stroke-width="1.1"/>`).join('') + `<circle cx="32" cy="31" r="1.4" fill="#c9824f"/><circle cx="62" cy="34" r="1.4" fill="#c9824f"/>`;
    if (t === 'cheese') s += [[22, 36, -20], [34, 28, 30], [46, 24, -10], [58, 27, 40], [70, 32, -30], [80, 40, 15], [28, 42, 60], [64, 40, -60], [48, 36, 80]]
      .map(([x, y, r]) => `<rect x="${x - 6.5}" y="${y - 1.9}" width="13" height="3.8" rx="1.9" fill="#ffd23c" stroke="#d9a413" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`).join('');
    if (t === 'salsa') s += [[26, 38, '#e0412f'], [38, 30, '#5fb93a'], [50, 26, '#e0412f'], [62, 30, '#fff4dc'], [72, 36, '#e0412f'], [32, 44, '#fff4dc'], [56, 38, '#5fb93a'], [44, 40, '#e0412f'], [78, 44, '#5fb93a']]
      .map(([x, y, c], i) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="2" fill="${c}" stroke="rgba(80,40,15,.4)" stroke-width="1" transform="rotate(${i * 25} ${x} ${y})"/>`).join('');
    if (t === 'guac') s += `<path d="M34 34 Q30 20 46 16 Q54 8 64 16 Q78 18 72 34 Q66 40 52 38 Q40 40 34 34 Z" fill="#8cc84b" ${S}/><circle cx="46" cy="26" r="2" fill="#5a9a2a"/><circle cx="60" cy="24" r="2.4" fill="#5a9a2a"/><circle cx="54" cy="31" r="1.8" fill="#5a9a2a"/>${shine(46, 20, 5, 2.2)}`;
  }
  // front shell
  s += `<path d="M6 86 Q6 52 50 49 Q94 52 94 86 Q50 92 6 86 Z" fill="#f0b94d" ${S}/><path d="M12 80 Q14 58 50 55 Q86 58 88 80" fill="none" stroke="#d99a2b" stroke-width="2.4"/>`;
  s += `<path d="M18 74 Q22 62 38 59" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
  return s;
}
function nachoChip(x, y, r, c) {
  return `<path d="M${x - 8} ${y + 6} L${x} ${y - 9} L${x + 8} ${y + 6} Z" fill="${c}" stroke="#a07a20" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/>`;
}
const CHIPS = [[26, 42, -12], [38, 36, 10], [50, 32, -4], [62, 36, 14], [74, 42, 8], [32, 46, 20], [56, 44, -16], [68, 46, 4]];
function nachosCook(state, t) {
  const c = state === 'burnt' ? '#3a2b22' : mix('#f6e7b0', '#f2b632', t);
  return basket(CHIPS.map(([x, y, r]) => nachoChip(x, y - 4, r, c).replace(/stroke="#a07a20"/, state === 'burnt' ? 'stroke="#1a110d"' : 'stroke="#a07a20"')).join(''), state, t);
}
function nachosReady() {
  let s = shadow(50, 92, 36);
  s += [[24, 50, -12], [36, 42, 10], [48, 36, -4], [60, 40, 14], [72, 48, 8], [30, 54, 20], [58, 50, -16], [66, 56, 4], [44, 56, 0]].map(([x, y, r]) => nachoChip(x, y, r, '#f2b632')).join('');
  s += `<path d="M26 46 Q40 36 52 44 Q62 34 72 48 Q74 58 66 58 Q64 66 58 60 Q52 68 46 60 Q36 66 34 56 Q24 58 26 46 Z" fill="#ffc82e" ${S2}/><path d="M44 50 q8 -6 14 0" stroke="#fff" opacity=".5" stroke-width="2" fill="none"/>`;
  s += `<path d="M10 56 L90 56 L80 92 L20 92 Z" fill="#e8483a" ${S}/><path d="M16 68 h68 M18 78 h64" stroke="#fff" stroke-width="3.5" opacity=".7"/><path d="M10 56 L90 56" stroke="#b03228" stroke-width="3"/>`;
  return s;
}
function agua(p, ready) {
  const d = 'M26 30 L74 30 L68 92 L32 92 Z';
  const lvl = 90 - 58 * clamp(ready ? 1 : p);
  let s = shadow(50, 94, 24);
  s += fillGlass('agu', d, lvl, '#ff6f86', ready, ready ? `<ellipse cx="42" cy="50" rx="3.5" ry="2" fill="#2f2f2f" opacity=".75"/><ellipse cx="56" cy="64" rx="3.5" ry="2" fill="#2f2f2f" opacity=".75"/><ellipse cx="44" cy="76" rx="3.5" ry="2" fill="#2f2f2f" opacity=".75"/>` : '');
  if (ready) s += `<circle cx="74" cy="30" r="13" fill="#6fbf3a" ${S2}/><circle cx="74" cy="30" r="10" fill="#d9f08a"/><path d="M74 21 v18 M65 30 h18 M67.5 23.5 l13 13 M80.5 23.5 l-13 13" stroke="#6fbf3a" stroke-width="1.6"/><path d="M42 32 L34 2" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}
const bowl = (rimC, fill, contents) => `${shadow(50, 87, 38)}<path d="M10 50 Q50 66 90 50 Q88 86 50 88 Q12 86 10 50 Z" fill="${rimC}" ${S}/><ellipse cx="50" cy="50" rx="40" ry="12" fill="${fill}" ${S2}/>${contents}`;
const ingTaco = {
  beef: () => shadow(50, 86, 36) + [[28, 64, 9], [44, 72, 10], [60, 66, 10], [74, 72, 8], [36, 52, 9], [52, 50, 10], [66, 52, 9], [46, 36, 9], [58, 34, 8], [30, 74, 7], [22, 56, 7]]
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#8a4a26' : '#6b3719'}" stroke="#3d1f0e" stroke-width="1.6"/>`).join('') + `<circle cx="42" cy="48" r="2.4" fill="#c9824f"/><circle cx="68" cy="62" r="2.4" fill="#c9824f"/>`,
  cheese: () => shadow(50, 86, 36) + [[30, 70, -20], [50, 74, 12], [68, 68, -40], [40, 58, 40], [60, 54, -10], [28, 52, 20], [74, 52, 60], [48, 42, -30], [62, 38, 25], [36, 40, 70], [52, 62, 80]]
    .map(([x, y, r]) => `<rect x="${x - 13}" y="${y - 3.5}" width="26" height="7" rx="3.5" fill="#ffd23c" stroke="#d9a413" stroke-width="1.6" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  salsa: () => bowl('#fff', '#e0412f', [[30, 48, '#e0412f'], [42, 44, '#5fb93a'], [54, 50, '#fff4dc'], [66, 45, '#e0412f'], [48, 56, '#e0412f'], [36, 56, '#5fb93a'], [74, 52, '#5fb93a'], [60, 38, '#e0412f']]
    .map(([x, y, c], i) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="${c}" stroke="rgba(80,40,15,.4)" stroke-width="1.2" transform="rotate(${i * 25} ${x} ${y})"/>`).join('')),
  guac: () => bowl('#fff', '#8cc84b', `<path d="M22 50 Q20 34 40 32 Q50 20 62 30 Q82 32 78 50 Q50 60 22 50 Z" fill="#8cc84b" ${S2}/><circle cx="38" cy="42" r="2.6" fill="#5a9a2a"/><circle cx="58" cy="38" r="3" fill="#5a9a2a"/><circle cx="66" cy="46" r="2.2" fill="#5a9a2a"/><circle cx="48" cy="48" r="2" fill="#5a9a2a"/>${shine(38, 36, 6, 2.4)}`),
};

// ====================================================================== BREAKFAST
function pancake(state, t) {
  const done = state === 'ready' ? 1 : t;
  const c = state === 'burnt' ? BURNT : mix('#f8edc9', '#d68f36', done);
  const edge = state === 'burnt' ? '#1a110d' : mix('#efe0b4', '#b86f22', done);
  let s = shadow(50, 84, 40) + `<ellipse cx="50" cy="60" rx="40" ry="26" fill="${edge}" ${S}/><ellipse cx="50" cy="54" rx="40" ry="26" fill="${c}" ${S}/>`;
  if (state === 'burnt') return s + `<circle cx="38" cy="50" r="7" fill="#000" opacity=".3"/><circle cx="62" cy="58" r="8" fill="#000" opacity=".3"/>` + smoke();
  if (state !== 'ready') s += [[34, 46, 4], [56, 40, 3.2], [62, 58, 4.4], [40, 62, 3], [48, 52, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.55 * (1 - done)}" stroke="#e0c98a" stroke-width="1"/>`).join('');
  const a = state === 'ready' ? 1 : clamp((t - 0.25) / 0.5);
  s += `<ellipse cx="50" cy="54" rx="31" ry="19" fill="none" stroke="#a8662c" stroke-width="3" opacity="${0.35 * a}"/>`;
  s += [[36, 46, 4], [58, 42, 3.2], [64, 58, 4.4], [42, 62, 3], [50, 52, 2.6], [28, 56, 2.6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="#a8662c" opacity="${0.45 * a}"/>`).join('');
  s += `<path d="M18 48 q12 -14 30 -14" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>`;
  return s;
}
function pcStack(cy) {
  return `<path d="M12 ${cy} v8 Q12 ${cy + 22} 50 ${cy + 22} Q88 ${cy + 22} 88 ${cy + 8} v-8 Z" fill="#c07a2a" ${S}/><ellipse cx="50" cy="${cy}" rx="38" ry="14" fill="#e3a145" ${S}/><path d="M16 ${cy + 11} Q50 ${cy + 25} 84 ${cy + 11}" fill="none" stroke="#e8b45e" stroke-width="2.2" opacity=".7"/>`;
}
function pancakes(tops) {
  let s = shadow(50, 91, 46) + `<ellipse cx="50" cy="78" rx="47" ry="16" fill="url(#gPlate)" ${S2}/><ellipse cx="50" cy="78" rx="34" ry="10" fill="none" stroke="#dfe6ec" stroke-width="2"/>`;
  s += pcStack(60) + pcStack(48) + pcStack(36);
  s += `<ellipse cx="36" cy="32" rx="12" ry="3" fill="#fff" opacity=".35"/>`;
  for (const t of tops) {
    if (t === 'butter') s += `<path d="M42 30 L58 28 L62 34 L46 37 Z" fill="#fff2a8" ${S2}/><path d="M42 30 L46 37 L46 41 L42 34 Z" fill="#f0d66a" ${S2}/><path d="M46 37 L62 34 L62 38 L46 41 Z" fill="#f7e485" ${S2}/>`;
    if (t === 'syrup') s += `<path d="M22 38 Q22 26 50 26 Q78 26 78 38 Q78 44 72 44 L71 56 Q71 61 66 56 L65 46 Q58 48 52 45 L50 70 Q50 76 45 70 L44 47 Q32 48 27 44 L25 52 Q25 57 21 52 Z" fill="#c9751c" ${S2}/><path d="M32 33 q10 -5 22 -2" stroke="#ffd48a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`;
    if (t === 'blueberry') s += [[30, 36], [44, 42], [58, 33], [70, 40], [52, 46], [16, 82], [86, 78], [74, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#4a5fc1" ${S2}/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.3" fill="#fff" opacity=".6"/><circle cx="${x + 1}" cy="${y + 1}" r="1" fill="#2a3a8a"/>`).join('');
    if (t === 'banana') s += [[28, 38], [40, 33], [52, 38], [64, 33], [74, 39]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="4.8" fill="#ffe38a" stroke="#c9a53a" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" fill="#fff3bb"/>`).join('');
  }
  return s;
}
const bacon = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 22} ${y} q5 -7 11 0 q5 7 11 0 q5 -7 11 0 q5 7 11 0" fill="none" stroke="#a63a30" stroke-width="8" stroke-linecap="round"/><path d="M${x - 22} ${y} q5 -7 11 0 q5 7 11 0 q5 -7 11 0 q5 7 11 0" fill="none" stroke="#e8837a" stroke-width="3.4" stroke-linecap="round"/><path d="M${x - 20} ${y - 1} q4 -5 8 0 q4 5 8 0" fill="none" stroke="#f7c9c0" stroke-width="1.4" stroke-linecap="round"/></g>`;
const eggWhite = (c, op = 1) => `<path d="M24 52 Q20 32 40 30 Q54 20 68 32 Q86 36 80 54 Q82 72 62 72 Q48 82 36 70 Q18 72 24 52 Z" fill="${c}" opacity="${op}" ${S2}/>`;
function eggPan(state, t) {
  let s = shadow(50, 90, 42);
  s += `<path d="M84 60 L98 56" ${S} stroke-width="7"/><path d="M84 60 L98 56" stroke="#4a4a52" stroke-width="5" stroke-linecap="round"/>`;
  s += `<ellipse cx="46" cy="60" rx="42" ry="28" fill="#2f2f35" ${S}/><ellipse cx="46" cy="58" rx="36" ry="23" fill="#55555d"/><path d="M20 50 q8 -10 20 -12" stroke="#fff" opacity=".2" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="translate(-4 6)">`;
  if (state === 'burnt') s += eggWhite('#1f1713') + `<circle cx="52" cy="50" r="10" fill="#0f0a08"/>` + `</g>` + smoke();
  else if (state === 'cook') s += eggWhite(mix('#dfeaf0', '#ffffff', t), 0.55 + 0.45 * t) + `<circle cx="52" cy="50" r="10" fill="${mix('#ffcf5a', '#ffb62e', t)}" ${S2}/>${shine(48, 46, 3, 2)}</g>`;
  else s += eggWhite('#fff') + `<circle cx="52" cy="50" r="10" fill="#ffb62e" ${S2}/>${shine(48, 46, 3, 2)}</g>`;
  return s;
}
function eggsPlate() {
  return shadow(50, 91, 44) + `<ellipse cx="50" cy="62" rx="46" ry="28" fill="url(#gPlate)" ${S2}/><ellipse cx="50" cy="62" rx="33" ry="18" fill="none" stroke="#dfe6ec" stroke-width="2.5"/>` +
    `<g transform="translate(-6 -2) scale(.9)">${eggWhite('#fff')}<circle cx="52" cy="50" r="10" fill="#ffb62e" ${S2}/>${shine(48, 46, 3, 2)}</g>` + bacon(66, 70, -14) + bacon(60, 80, -6);
}
function oj(p, ready) {
  const d = 'M26 32 L74 32 L68 92 L32 92 Z';
  const lvl = 90 - 56 * clamp(ready ? 1 : p);
  let s = shadow(50, 94, 24);
  s += fillGlass('ojg', d, lvl, '#ffa51f', ready, ready ? `<ellipse cx="50" cy="${lvl}" rx="24" ry="2.4" fill="#ffc45a" opacity=".8"/><path d="M38 52 q4 2 8 0" stroke="#fff" opacity=".6" stroke-width="2.2" fill="none"/>` : '');
  if (ready) s += `<circle cx="73" cy="32" r="14" fill="#ff9a1a" ${S2}/><circle cx="73" cy="32" r="10.5" fill="#ffd36b"/><path d="M73 22 v20 M63 32 h20 M66 25 l14 14 M80 25 l-14 14" stroke="#ff9a1a" stroke-width="1.4"/><path d="M42 34 L34 4" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M42 34 L34 4" stroke="#36a3e0" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 4"/>`;
  return s;
}
const ingBreakfast = {
  butter: () => `${shadow(50, 86, 34)}<path d="M8 60 L92 60 L88 82 L12 82 Z" fill="#e8f0f4" ${S}/><path d="M18 40 L74 34 L86 46 L30 54 Z" fill="#fff2a8" ${S}/><path d="M18 40 L30 54 L30 68 L18 54 Z" fill="#f0d66a" ${S}/><path d="M30 54 L86 46 L86 60 L30 68 Z" fill="#f7e485" ${S}/><path d="M56 38 L66 48 L66 62" stroke="#d9bd55" stroke-width="1.6" fill="none"/>${shine(44, 44, 8, 2)}`,
  syrup: () => bottle('#c9751c', '#8a4a1a', '#fff3d6', '#c9751c'),
  blueberry: () => shadow(50, 86, 34) + [[30, 66], [52, 70], [72, 64], [40, 46], [62, 46], [50, 28], [26, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#4a5fc1" ${S}/><circle cx="${x - 4}" cy="${y - 4.4}" r="3.2" fill="#fff" opacity=".55"/><path d="M${x - 3} ${y + 1} l3 -3 3 3 -3 3 z" fill="#2a3a8a"/>`).join(''),
  banana: () => `${shadow(50, 86, 36)}<path d="M16 26 Q14 72 62 82 Q84 84 90 68 Q62 68 42 44 Q38 28 28 20 Z" fill="#ffdd55" ${S}/><path d="M16 26 Q22 20 28 20 L30 30 Q22 30 16 26 Z" fill="#8a6a2a" ${S2}/><path d="M86 70 Q92 70 92 66 Q90 62 86 64 Z" fill="#6b4a1e"/><path d="M26 36 Q30 66 66 76" stroke="#fff3a0" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M40 52 Q58 70 86 70" stroke="#d9b53a" stroke-width="1.6" fill="none"/>`,
};

// ====================================================================== ICE CREAM
function coneShape(y0, y1, hw, col, grid, burnt) {
  const id = `wc${y0}_${y1}`;
  const d = `M${50 - hw} ${y0} L${50 + hw} ${y0} L50 ${y1} Z`;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${col}" ${S}/>`;
  const L = y1 - y0;
  let g = '';
  for (let i = -3; i <= 6; i++) { const x = 50 - hw + i * (hw / 2.2); g += `<path d="M${x} ${y0} L${x + L * 0.6} ${y1} M${x + hw * 1.5} ${y0} L${x + hw * 1.5 - L * 0.6} ${y1}" stroke="${burnt ? '#000' : '#9c5f22'}" stroke-width="1.7" opacity="${burnt ? 0.4 : grid}"/>`; }
  s += `<g clip-path="url(#${id})">${g}</g><ellipse cx="50" cy="${y0}" rx="${hw}" ry="${hw * 0.26}" fill="${burnt ? '#1a110d' : '#8a5a22'}" ${S2}/><ellipse cx="50" cy="${y0 + 0.5}" rx="${hw * 0.82}" ry="${hw * 0.18}" fill="${burnt ? '#0f0a08' : '#5e3a14'}"/>`;
  return s;
}
function waffleCone(state, t) {
  const done = state === 'ready' ? 1 : t;
  const col = state === 'burnt' ? BURNT : mix('#f6e7c1', '#d9953e', done);
  let s = shadow(50, 86, 38);
  s += `<g transform="rotate(50 50 60)">${coneShape(30, 90, 24, col, 0.25 + 0.6 * done, state === 'burnt')}</g>`;
  if (state !== 'burnt') s += `<path d="M62 34 q10 6 18 18" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
const SCOOP = { vanilla: ['#fff1c9', '#e8d79a'], choco: ['#7b4a2e', '#4e2c18'], straw: ['#ffa6c6', '#e87aa4'] };
function scoop(x, y, r, id) {
  const [c, d] = SCOOP[id];
  let s = `<ellipse cx="${x}" cy="${y + r * 0.6}" rx="${r * 1.1}" ry="${r * 0.38}" fill="${d}" ${S2}/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S}/>`;
  s += `<path d="M${x - r * 0.9} ${y + r * 0.35} Q${x - r * 0.6} ${y + r * 0.95} ${x - r * 0.25} ${y + r * 0.6} Q${x} ${y + r * 1.05} ${x + r * 0.3} ${y + r * 0.62} Q${x + r * 0.62} ${y + r * 0.95} ${x + r * 0.9} ${y + r * 0.35}" fill="${c}" stroke="none"/>`;
  s += shine(x - r * 0.4, y - r * 0.45, r * 0.3, r * 0.17);
  if (id === 'choco') s += `<circle cx="${x + 5}" cy="${y - 2}" r="1.3" fill="#2e1709" opacity=".5"/><circle cx="${x - 2}" cy="${y + 5}" r="1.3" fill="#2e1709" opacity=".5"/>`;
  if (id === 'straw') s += `<circle cx="${x + 5}" cy="${y - 4}" r="1.5" fill="#d8466e" opacity=".55"/><circle cx="${x - 3}" cy="${y + 4}" r="1.5" fill="#d8466e" opacity=".55"/>`;
  return s;
}
function iceCone(tops) {
  const sc = tops.filter((t) => SCOOP[t]);
  let s = '';
  s += coneShape(64, 97, 19, '#e0a34f', 0.85, false);
  const r = sc.length > 2 ? 13 : 14.5, step = sc.length > 2 ? 14 : 17;
  let y = 58, lastY = 64;
  sc.forEach((id) => { s += scoop(50, y, r, id); lastY = y; y -= step; });
  if (tops.includes('sauce')) {
    if (sc.length) {
      const x = 50, yy = lastY, rr = r - 1;
      s += `<path d="M${x - rr} ${yy} A${rr} ${rr} 0 0 1 ${x + rr} ${yy} q-3 6 -6 2 q-3 9 -7 0 q-3 5 -6 0 q-4 7 -7 -2 Z" fill="#c9751c" ${S2}/><path d="M${x - 8} ${yy - rr + 3} q6 -3 12 0" stroke="#ffd48a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else s += `<ellipse cx="50" cy="64" rx="15" ry="4.4" fill="#c9751c"/><path d="M40 66 q-1 8 3 8 q3 0 2 -8 M56 66 q-1 5 2 5 q3 0 2 -5" fill="#c9751c" stroke="#c9751c" stroke-width="2" stroke-linecap="round"/>`;
  }
  const top = Math.min(sc.length ? lastY - r - 2 : 50, 56);
  const k = Math.min(1.6, 86 / (97 - top));
  return shadow(50, 92, 14 + 14 * k) + `<g transform="translate(50 93) scale(${k.toFixed(3)}) translate(-50 -97)">${s}</g>`;
}
function belgian(state, t) {
  const done = state === 'ready' ? 1 : t;
  const col = state === 'burnt' ? BURNT : mix('#f7ecc8', '#dba047', done);
  const wf = (x, y, w, h) => `<clipPath id="bwf"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col}" ${S}/><g clip-path="url(#bwf)">${wafflePattern('', x, y, w, h, state === 'burnt' ? '#000' : '#9c5f22', 11, state === 'burnt' ? 0.4 : 0.15 + 0.7 * done)}</g>`;
  if (state === 'ready') return shadow(50, 90, 44) + `<ellipse cx="50" cy="66" rx="46" ry="26" fill="url(#gPlate)" ${S2}/><g transform="translate(0 -6)">${wf(18, 38, 64, 48)}</g><path d="M42 44 L58 42 L62 48 L46 51 Z" fill="#fff2a8" ${S2}/><path d="M24 50 q10 -4 18 0" stroke="#fff" stroke-width="2.4" opacity=".45" fill="none"/>`.replace('translate(0 -6)', 'translate(0 -2)');
  let s = shadow(50, 90, 44) + `<rect x="8" y="26" width="84" height="62" rx="14" fill="#3a3a42" ${S}/><rect x="14" y="32" width="72" height="50" rx="9" fill="#2a2a30"/>`;
  if (state === 'cook' && t < 0.25) s += `<clipPath id="bwr"><rect x="18" y="36" width="64" height="42" rx="8"/></clipPath><rect x="18" y="36" width="64" height="42" rx="8" fill="#f7efd2" ${S2}/><circle cx="36" cy="52" r="3" fill="#fff" opacity=".7"/><circle cx="60" cy="62" r="2.4" fill="#fff" opacity=".7"/><circle cx="50" cy="46" r="2" fill="#fff" opacity=".7"/>` + `<g clip-path="url(#bwr)">${wafflePattern('', 18, 36, 64, 42, '#9c5f22', 11, 0.12 + t * 2)}</g>`;
  else s += wf(18, 36, 64, 42);
  s += `<circle cx="90" cy="30" r="4" fill="#e8483a"/>`;
  return s + (state === 'burnt' ? smoke() : '');
}
function cocoa(p, ready) {
  const d = 'M24 36 L70 36 L66 90 Q47 96 28 90 Z';
  const lvl = 88 - 50 * clamp(ready ? 1 : p);
  let s = shadow(50, 94, 28);
  s += `<path d="M69 46 Q92 46 90 64 Q88 80 66 78" fill="none" ${S} stroke-width="8"/><path d="M69 46 Q92 46 90 64 Q88 80 66 78" fill="none" stroke="#f08a96" stroke-width="5"/>`;
  s += fillGlass('cck', d, lvl, '#6b3a1e', ready, `<path d="M26 56 h40" stroke="#e8483a" stroke-width="4" opacity=".85"/>`);
  if (ready) s += `<ellipse cx="47" cy="36" rx="25" ry="7" fill="#fff" ${S2}/><ellipse cx="47" cy="27" rx="19" ry="8" fill="#fff" ${S2}/><ellipse cx="47" cy="19" rx="12" ry="6" fill="#fff" ${S2}/>` +
    `<rect x="26" y="26" width="11" height="9" rx="3" fill="#ffe3ec" ${S2} transform="rotate(-12 31 30)"/><rect x="52" y="22" width="11" height="9" rx="3" fill="#fff" ${S2} transform="rotate(14 57 26)"/><rect x="40" y="10" width="10" height="8" rx="3" fill="#ffe3ec" ${S2} transform="rotate(6 45 14)"/>`;
  return s;
}
function tub(c, d, swirl) {
  return `${shadow(50, 90, 34)}<path d="M14 40 L86 40 L80 88 Q50 94 20 88 Z" fill="#fff" ${S}/><path d="M16 56 L84 56 L82 70 L18 70 Z" fill="${d}" opacity=".85"/><path d="M14 40 L86 40" stroke="#c9d0d6" stroke-width="4"/>` +
    `<ellipse cx="50" cy="38" rx="36" ry="13" fill="${c}" ${S}/><path d="M24 38 Q36 28 50 36 Q64 42 76 34" fill="none" stroke="${swirl}" stroke-width="4" stroke-linecap="round" opacity=".7"/>${shine(36, 33, 8, 2.4)}`;
}
const ingIce = {
  vanilla: () => tub('#fff1c9', '#e8c86a', '#fff'),
  choco: () => tub('#7b4a2e', '#7b4a2e', '#b87e55'),
  straw: () => tub('#ffa6c6', '#ff7fa8', '#fff0f5'),
  sauce: () => bottle('#c9751c', '#6b4329', '#fff3d6', '#c9751c'),
};

// ====================================================================== per restaurant
export const ART2 = {
  hotdog: {
    main: (st, t) => sausage(st, t),
    product: (tops) => hotdog(tops),
    side: (st, t) => (st === 'ready' ? onionRingsReady() : onionRingsCook(st, t)),
    sideItem: () => onionRingsReady(),
    drink: (p, ready) => milkshake(p, ready),
    ing: ingHotdog,
  },
  taco: {
    main: (st, t) => tortilla(st, t),
    product: (tops) => taco(tops),
    side: (st, t) => (st === 'ready' ? nachosReady() : nachosCook(st, t)),
    sideItem: () => nachosReady(),
    drink: (p, ready) => agua(p, ready),
    ing: ingTaco,
  },
  breakfast: {
    main: (st, t) => pancake(st, t),
    product: (tops) => pancakes(tops),
    side: (st, t) => eggPan(st, t),
    sideItem: () => eggsPlate(),
    drink: (p, ready) => oj(p, ready),
    ing: ingBreakfast,
  },
  icecream: {
    main: (st, t) => waffleCone(st, t),
    product: (tops) => iceCone(tops),
    side: (st, t) => belgian(st, t),
    sideItem: () => belgian('ready', 1),
    drink: (p, ready) => cocoa(p, ready),
    ing: ingIce,
  },
};
// the bun is the base source for hotdog; sausage icon is the cooked item itself
ART2.hotdog.ing.sausage = () => sausage('ready', 1);

export const DRINK_COLORS2 = {
  hotdog: ['#ff9ec0', '#d9588a'],
  taco: ['#ff7f8f', '#d94a5e'],
  breakfast: ['#ffb03a', '#e07d0a'],
  icecream: ['#a8714a', '#6b4329'],
};

// ====================================================================== APPLIANCES
const sv = (w, h, inner) => `<svg ${NS} viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`;
const knob = (x, y, c = '#e8483a') => `<circle cx="${x}" cy="${y}" r="9" fill="#3a3431"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><rect x="${x - 1.5}" y="${y - 7}" width="3" height="7" fill="#fff" opacity=".8"/>`;
const steelBody = (w, h, r = 14) => `<rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="url(#gSteel)"/><rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#6c7782" stroke-width="2"/>`;

function main2(rid, w, h) {
  if (rid === 'hotdog') {
    let r = '';
    for (let y = 16, i = 0; y < 126; y += 23, i++) r += `<rect x="12" y="${y}" width="${w - 24}" height="17" rx="8.5" fill="url(#gSteel)" stroke="#6c7782" stroke-width="1.6"/><rect x="20" y="${y + 3}" width="${w - 40}" height="3" rx="1.5" fill="#fff" opacity=".55"/><path d="M${w * 0.25} ${y} v17 M${w * 0.5} ${y} v17 M${w * 0.75} ${y} v17" stroke="#8b96a1" stroke-width="1.2"/>`;
    return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#2b2725"/><rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="#151211"/><rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="url(#gHeat)" opacity=".6"/>${r}` +
      `<rect x="0" y="146" width="${w}" height="${h - 146}" fill="url(#gSteelDark)"/>${knob(40, 163, '#ffb02e')}${knob(w / 2, 163, '#ffb02e')}${knob(w - 40, 163, '#ffb02e')}`);
  }
  if (rid === 'taco') {
    const cx = w / 2;
    return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#3a3330"/><rect x="0" y="146" width="${w}" height="${h - 146}" fill="url(#gSteelDark)"/>` +
      `<rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="#1f1a18"/><ellipse cx="${cx}" cy="76" rx="${cx - 12}" ry="66" fill="#15110f"/><ellipse cx="${cx}" cy="74" rx="${cx - 14}" ry="63" fill="#4a423e" stroke="#2a2422" stroke-width="3"/>` +
      `<ellipse cx="${cx}" cy="74" rx="${cx - 14}" ry="63" fill="url(#gHeat)" opacity=".5"/><ellipse cx="${cx}" cy="74" rx="${cx - 24}" ry="53" fill="none" stroke="#6a615c" stroke-width="2" opacity=".6"/>` +
      `<path d="M30 40 q30 -22 80 -24" stroke="#fff" stroke-width="3" opacity=".15" fill="none" stroke-linecap="round"/>` +
      `<rect x="${cx + cx * 0.55}" y="64" width="22" height="14" rx="4" fill="#2a2422"/>` +
      `${knob(40, 163, '#e8483a')}${knob(w / 2, 163, '#e8483a')}${knob(w - 40, 163, '#e8483a')}`);
  }
  if (rid === 'breakfast') {
    return sv(w, h, `${steelBody(w, h)}<rect x="8" y="8" width="${w - 16}" height="130" rx="8" fill="#5d666e"/><rect x="12" y="22" width="${w - 24}" height="112" rx="6" fill="#aab3bb"/><rect x="12" y="22" width="${w - 24}" height="112" rx="6" fill="url(#gHeat)" opacity=".35"/>` +
      `<rect x="12" y="12" width="${w - 24}" height="10" rx="4" fill="#3c434a"/><rect x="16" y="14" width="${w - 32}" height="3" rx="1.5" fill="#6c7782"/>` +
      `<path d="M26 40 q40 -14 90 -10 M30 118 q60 8 130 -6" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>` +
      `<rect x="10" y="142" width="${w - 20}" height="28" rx="8" fill="#ffd23c"/>${knob(40, 156, '#fff')}${knob(w / 2, 156, '#fff')}${knob(w - 40, 156, '#fff')}`);
  }
  // icecream: waffle irons
  const plate = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="30" fill="#2a2a30" stroke="#16161a" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="25" fill="#55555d"/><g clip-path="url(#wic${cx}_${cy})">${wafflePattern('', cx - 26, cy - 26, 52, 52, '#2c2c32', 8, 0.9)}</g><clipPath id="wic${cx}_${cy}"><circle cx="${cx}" cy="${cy}" r="25"/></clipPath><circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke="#7a7a84" stroke-width="1.6"/>`;
  return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#d94a3a"/><rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="none" stroke="#8c2a20" stroke-width="2"/>` +
    `<rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="#f7efe0"/><rect x="6" y="6" width="${w - 12}" height="136" rx="10" fill="url(#gHeat)" opacity=".18"/>` +
    plate(w * 0.27 | 0, 40) + plate(w * 0.73 | 0, 40) + plate(w * 0.27 | 0, 104) + plate(w * 0.73 | 0, 104) +
    `<rect x="${w / 2 - 3}" y="12" width="6" height="124" rx="3" fill="#cfc4b6"/><rect x="12" y="70" width="${w - 24}" height="4" rx="2" fill="#cfc4b6"/>` +
    `<rect x="0" y="146" width="${w}" height="${h - 146}" fill="#b83a2c"/>${knob(40, 163, '#fff')}${knob(w - 40, 163, '#fff')}<circle cx="${w / 2}" cy="163" r="5" fill="#7dff8a"/>`);
}
function side2(rid, w, h) {
  if (rid === 'hotdog' || rid === 'taco') {
    const trim = rid === 'taco' ? '#3f9b4e' : '#e8483a';
    return sv(w, h, `${steelBody(w, h)}<rect x="8" y="8" width="${w - 16}" height="68" rx="8" fill="#4a3a22"/><rect x="12" y="12" width="${w - 24}" height="60" rx="6" fill="url(#gOil)"/>` +
      `<path d="M22 30 q10 -6 20 0 M70 50 q10 -6 20 0 M110 28 q8 -5 16 0" stroke="#ffe9a8" stroke-width="2" fill="none" opacity=".6"/>` +
      `<rect x="8" y="82" width="${w - 16}" height="20" rx="6" fill="${trim}"/><circle cx="24" cy="92" r="5" fill="#7dff8a"/>${knob(w - 24, 92, '#fff')}`);
  }
  if (rid === 'breakfast') {
    const b = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="20" fill="#15110f"/><circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#e0501c" stroke-width="3" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="#ff9a2e" stroke-width="2" opacity=".7"/>`;
    return sv(w, h, `${steelBody(w, h)}<rect x="8" y="8" width="${w - 16}" height="70" rx="8" fill="#26211f"/>${b(w * 0.28 | 0, 42)}${b(w * 0.72 | 0, 42)}<path d="M${w / 2 - 14} 8 L${w / 2 + 14} 8" stroke="#6c7782" stroke-width="2"/>` +
      `<rect x="8" y="84" width="${w - 16}" height="18" rx="6" fill="#ffd23c"/>${knob(28, 93, '#fff')}${knob(w - 28, 93, '#fff')}`);
  }
  // icecream: single waffle iron
  return sv(w, h, `<rect x="0" y="0" width="${w}" height="${h}" rx="14" fill="#d94a3a"/><rect x="0" y="0" width="${w}" height="${h}" rx="14" fill="none" stroke="#8c2a20" stroke-width="2"/>` +
    `<rect x="10" y="10" width="${w - 20}" height="64" rx="10" fill="#2a2a30"/><clipPath id="wis"><rect x="16" y="16" width="${w - 32}" height="52" rx="7"/></clipPath><rect x="16" y="16" width="${w - 32}" height="52" rx="7" fill="#55555d"/><g clip-path="url(#wis)">${wafflePattern('', 16, 16, w - 32, 52, '#2c2c32', 9, 0.9)}</g>` +
    `<rect x="8" y="82" width="${w - 16}" height="20" rx="6" fill="#b83a2c"/><circle cx="24" cy="92" r="5" fill="#7dff8a"/>${knob(w - 24, 92, '#fff')}`);
}
export const APPLIANCE2 = {};
for (const rid of ['hotdog', 'taco', 'breakfast', 'icecream']) {
  APPLIANCE2[rid] = { main: (w = 226, h = 180) => main2(rid, w, h), side: (w = 158, h = 110) => side2(rid, w, h) };
}
