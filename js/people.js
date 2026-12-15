// Volumetric "3D-rendered" customer characters as inline SVG.
// Flat base colours + shared neutral light/shadow overlay gradients (all ids prefixed "pp").
// Layout: viewBox 0 0 120 200, adult head centre ~(60,72), kid head centre ~(60,95);
// anything below y~165 is hidden by the counter, the torso runs to y=200.
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const OL = 'stroke="#3c1e0f4d" stroke-width="1.1"';
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, t) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const dk = (c, t) => mix(c, '#000000', t);
const lt = (c, t) => mix(c, '#ffffff', t);
// path with flat fill + optional overlay gradient on the same geometry
const U = (d, a = '') => SID.has(d) ? `<use href="#${SID.get(d)}" ${a}/>` : `<path d="${d}" ${a}/>`;
const P = (d, fill, ov = 'ppVol', x = '') => U(d, `fill="${fill}" ${x}`) + (ov ? U(d, `fill="url(#${ov})"`) : '');
const MIR = (s) => `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;

// ---------------------------------------------------------------- geometry
const HEAD_A = 'M27 70C27 47 41 35 60 35C79 35 93 47 93 70C93 90 84 104 72 109C68 111 64 112 60 112C56 112 52 111 48 109C36 104 27 90 27 70Z';
const HEAD_K = 'M27 72C27 47 41 36 60 36C79 36 93 47 93 72C93 95 80 110 60 110C40 110 27 95 27 72Z';
const TORSO_A = 'M6 200C6 160 12 141 30 134C39 131 46 128 49 123C52 131 68 131 71 123C74 128 81 131 90 134C108 141 114 160 114 200Z';
const TORSO_K = 'M20 200C20 172 25 155 38 150C45 147 50 145 52 141C54 147 66 147 68 141C70 145 75 147 82 150C95 155 100 172 100 200Z';
const MOUTH_H = 'M50.5 97Q60 100 69.5 97Q68 107 60 107.5Q52 107 50.5 97Z';
const MOUTH_L = 'M47 95.5Q60 99 73 95.5Q72 111 60 111.5Q48 111 47 95.5Z';

const SID = new Map(); // static geometry shared via <use>, filled in below
const st = (c, o) => `<stop offset="${o[0]}" stop-color="${c}" stop-opacity="${o[1]}"/>`;
const stops = (list) => list.map(([o, c, a]) => st(c, [o, a])).join('');

// ---------------------------------------------------------------- palettes
const SKIN = ['#fde3d0', '#f5cfb0', '#eab690', '#d69c6e', '#bb7f51', '#9c623b', '#7a4629', '#57301c'];
const HAIR = ['#1c1410', '#2e1d14', '#4a2f1d', '#6e4427', '#9a6232', '#c99a58', '#e3c787', '#9c3a1c', '#a9a49d', '#e6e2dc'];
const DYED = ['#3d6fd6', '#d24d8c', '#7848b8', '#25a08a'];
const EYES = ['#3d2414', '#5e3a1e', '#7c5a2a', '#4a7a3a', '#3a73b0', '#6a8494', '#9a5e1c'];
const SHIRT = ['#e2483b', '#3b82d6', '#3fa65a', '#f0a321', '#8f56b5', '#1eae9f', '#e35d9b', '#56687a', '#f07a3a', '#2c3d86', '#c9c2b4', '#7a8f3a'];
const CLOTHES = ['tshirt', 'hoodie', 'collared', 'sweater'];
const HAIR_TOP = [31, 27, 29, 16, 17, 31, 35, 29, 18];

export function customerLook(seed) {
  let h = seed >>> 0; // murmur3 finaliser so nearby seeds give unrelated looks
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; h = (h ^ (h >>> 16)) >>> 0 || 1;
  const r = (n) => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h % n; };
  const hairStyle = r(9);
  const dyed = r(8) === 0;
  const beardRoll = r(10);
  return {
    seed: seed >>> 0,
    skin: SKIN[r(SKIN.length)],
    hair: dyed ? DYED[r(DYED.length)] : HAIR[r(HAIR.length)],
    hairStyle,
    bald: hairStyle === 6 && r(2) === 0,
    eye: EYES[r(EYES.length)],
    shirt: SHIRT[r(SHIRT.length)],
    accent: SHIRT[r(SHIRT.length)],
    clothing: CLOTHES[r(4)],
    glasses: r(5) === 0,
    frame: ['#2a1d16', '#7a3e1c', '#1f3f73', '#b0283a'][r(4)],
    beard: beardRoll < 2 ? 'beard' : beardRoll < 4 ? 'stubble' : 'none',
    earrings: r(4) === 0,
    freckles: r(5) === 0,
    kidStyle: r(3),
    vipStyle: r(2) ? 'suit' : 'gown',
  };
}

// ---------------------------------------------------------------- hair
const sheen = (d, w = 4, o = 0.32) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" filter="url(#ppBlur)"/>`;
const strands = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"/>`;

const HF = {
    0: ['M25 72C22 48 36 31 60 31C84 31 98 48 95 72L92 72C90 61 87 55 83 51L77 53L71 49.5L65 52.5L59 49L53 52.5L47 49.5L41 53L37 51C33 55 30 61 28 72Z', 'M38 42Q50 35 64 37M56 33Q72 33 85 45', 'M36 40Q50 32 66 34'],
    1: ['M24 76C20 46 36 27 60 27C86 27 101 44 96 76L93 76C92 64 90 57 86 52C76 58 56 56 44 49C40 55 34 60 31 68L29 76Z', 'M44 30Q42 40 44 49M50 32Q66 36 84 50M48 36Q66 44 80 52', 'M52 31Q68 31 84 42'],
    2: ['M24 76C20 44 38 29 60 29C82 29 100 44 96 76C98 100 100 130 100 150C96 154 90 154 86 150C88 126 88 100 89 80C88 64 80 52 60 47C40 52 32 64 31 80C32 100 32 126 34 150C30 154 24 154 20 150C20 130 22 100 24 76Z', 'M60 30Q60 38 60 47M27 80Q26 112 26 146M93 80Q94 112 94 146M56 34Q42 40 34 60M64 34Q80 40 88 60', 'M40 36Q50 31 58 32M24 84Q23 104 24 122'],
    4: ['M25 74C22 46 38 31 60 31C82 31 98 46 95 74L92 74C91 58 80 47 60 46C40 47 29 58 28 74Z', 'M34 56Q44 40 58 33M86 56Q76 40 62 33M42 48Q50 38 60 34', 'M38 40Q50 32 64 33'],
    6: ['M27 72C26 47 41 35 60 35C79 35 94 47 93 72C91 62 88 55 84 51C74 47 46 47 36 51C32 55 29 62 27 72Z', '', ''],
    7: ['M24 82C18 46 38 29 62 29C86 29 102 46 96 82C99 96 100 108 97 114C93 116 88 114 86 110C88 96 88 80 88 70C80 62 66 58 54 50C46 58 38 62 32 70C32 82 33 96 34 110C32 114 27 116 23 114C20 106 21 96 24 82Z', 'M54 50Q70 40 90 52M60 34Q76 38 88 62M26 84Q26 100 28 112M94 84Q95 100 93 112', 'M42 36Q54 30 68 32'],
    8: ['M25 72C22 52 28 40 34 36L31 25L42 31L45 18L54 29L62 16L68 29L79 20L80 33L91 29L88 42C96 50 97 60 95 72L92 72C90 60 86 54 82 50L75 54L70 47L62 52L56 46L48 52L44 47L36 54C32 58 29 64 28 72Z', 'M45 22L50 36M62 18L62 32M79 22L74 36', 'M40 36Q52 30 66 32'],
};
HF[5] = [HF[4][0] + 'M28 68C30 50 44 44 60 46C50 50 40 56 32 72Z', HF[4][1], HF[4][2]];

function hair(L, hat) {
  const c = L.hair, cd = dk(c, 0.32), cl = lt(c, 0.3), cs = dk(c, 0.25);
  const s = L.hairStyle;
  let back = '', front = '';
  if (s === 2) back = P('M21 72C17 40 36 27 60 27C84 27 103 40 99 72C100 100 104 130 106 150C90 160 30 160 14 150C16 130 20 100 21 72Z', cd);
  if (s === 3) back = ['fill="' + cd + '" stroke="' + cd + '"', 'fill="url(#ppVol)" stroke="url(#ppVol)"'].map((f) => `<ellipse cx="60" cy="60" rx="33" ry="30" ${f} stroke-width="21" stroke-dasharray="0 10.4" stroke-linecap="round"/>`).join('');
  if (s === 4 && !hat) back = P('M47 28a13 12 0 1 0 26 0a13 12 0 1 0 -26 0', c) + sheen('M52 23Q58 18 65 21', 3) + `<path d="M49 36Q60 41 71 36" fill="none" stroke="${cs}" stroke-width="2.5"/>`;
  if (s === 5) back = P('M76 40C98 36 108 62 103 92C100 112 106 126 98 136C94 120 88 104 89 84C90 64 86 52 74 46Z', c) + strands('M84 46C96 56 98 80 95 104M90 44C100 60 102 84 99 110', cs);
  if (s === 7) back = P('M21 70C17 40 36 27 60 27C84 27 103 40 99 70C101 90 104 104 99 114C94 118 88 114 86 110L34 110C32 114 26 118 21 114C16 104 19 90 21 70Z', cd);

  if (s === 3) {
    front = ['fill="none" stroke="' + c + '"', 'fill="none" stroke="url(#ppVol)"'].map((f) => `<path d="M29 72C27 44 42 40 60 40C78 40 93 44 91 72" ${f} stroke-width="13" stroke-dasharray="0 8.2" stroke-linecap="round"/>`).join('') + `<path d="M36 50a3 3 0 0 1 5 -2M50 42a3 3 0 0 1 5 -2M66 42a3 3 0 0 1 5 -1M80 48a3 3 0 0 1 5 0M44 30a3 3 0 0 1 5 -2M70 28a3 3 0 0 1 5 0" fill="none" stroke="${cl}" stroke-opacity=".6" stroke-width="1.1" stroke-linecap="round"/>` + sheen('M40 32Q56 22 74 28', 5, 0.25);
  } else if (s === 6) {
    front = L.bald ? `<ellipse cx="48" cy="45" rx="10" ry="4.5" fill="#fff" opacity=".35" filter="url(#ppBlur)"/>` : U(HF[6][0], `fill="${c}" opacity=".6"`);
  } else {
    const [d, str, sh] = HF[s];
    front = P(d, c, 'ppVol', OL) + strands(str, s === 4 || s === 5 ? cs : cl) + sheen(sh);
  }
  // cast shadow of fringe onto forehead
  const shadow = s === 3 || s === 6 ? '' : U(HF[s][0], 'fill="#3a1204" opacity=".35" transform="translate(1 3)" filter="url(#ppBlur)"');
  return { back, front, shadow };
}

// ---------------------------------------------------------------- face parts
function eye(cx, cy, k, L, mood, side, skin) {
  const ink = '#24120a';
  if (mood === 'love') {
    return `<path d="M${cx - 6 * k} ${cy + 1}Q${cx} ${cy - 6 * k} ${cx + 6 * k} ${cy + 1}" fill="none" stroke="${ink}" stroke-width="${1.9 * k}" stroke-linecap="round"/><path d="M${cx + side * 6 * k} ${cy + 1}l${side * 2.2} -1.6" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  const rx = 6.2 * k, ry = 6.8 * k, ir = 4.3 * k, ix = cx - side * 0.4, iy = cy + 0.6;
  let s = `<ellipse cx="${cx}" cy="${cy + 1}" rx="${rx + 3}" ry="${ry + 2}" fill="url(#ppSoft)" opacity=".5"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#ppScl)"/>`;
  s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="${L.eye}"/><circle cx="${ix}" cy="${iy}" r="${ir}" fill="url(#ppIris)"/><circle cx="${ix}" cy="${iy}" r="${2.1 * k}" fill="#0e0705"/><circle cx="${ix}" cy="${iy}" r="${ir}" fill="url(#ppLid)"/>`;
  s += `<circle cx="${ix - 1.5 * k}" cy="${iy - 1.7 * k}" r="${1.4 * k}" fill="#fff"/><circle cx="${ix + 1.6 * k}" cy="${iy + 1.8 * k}" r="${0.6 * k}" fill="#fff" opacity=".8"/>`;
  if (mood === 'mad') {
    const yo = cy - ry - 2, yi = cy - 1.2, yout = cy - 3.6; // inner corner lower
    const xo = cx + side * (rx + 1.5), xi = cx - side * (rx + 1.5);
    s += `<path d="M${xo} ${yo}L${xi} ${yo}L${xi} ${yi}L${xo} ${yout}Z" fill="${skin}"/><path d="M${xi} ${yi}L${xo} ${yout}" stroke="${ink}" stroke-width="${1.8 * k}" stroke-linecap="round"/>`;
  } else {
    s += `<path d="M${cx - rx - 0.6} ${cy}Q${cx - 1} ${cy - ry - 1.6} ${cx + rx + 0.6} ${cy - 0.5}" fill="none" stroke="${ink}" stroke-width="${1.7 * k}" stroke-linecap="round"/>`;
    s += `<path d="M${cx + side * (rx + 0.4)} ${cy - 0.8 + (side > 0 ? 0.3 : 0)}l${side * 2.2} -1.8" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<path d="M${cx - rx + 1} ${cy - ry - 1.5}Q${cx} ${cy - ry - 4.5} ${cx + rx - 1} ${cy - ry - 1.5}" fill="none" stroke="#5a2008" stroke-opacity=".22" stroke-width="1"/>`;
  }
  if (mood === 'happy') s += `<path d="M${cx - rx - 2} ${cy + ry + 3}L${cx - rx - 1} ${cy + 3.6}Q${cx} ${cy + 1.2} ${cx + rx + 1} ${cy + 3.6}L${cx + rx + 2} ${cy + ry + 3}Z" fill="${skin}"/><path d="M${cx - rx + 0.5} ${cy + 3.3}Q${cx} ${cy + 1.4} ${cx + rx - 0.5} ${cy + 3.3}" fill="none" stroke="#5a2008" stroke-opacity=".35" stroke-width=".9"/>`;
  return s;
}

const BROW = {
  n: 'M54 64.8Q46 59 38 63.8Q46 62.2 54 67.4Z',
  up: 'M54 63Q46 56.5 38 61.5Q46 59.8 54 65.6Z',
  mad: 'M54.5 68.5Q47 61 38 61.2Q47 63.6 54 71Z',
};

function mouth(mood, lip, critic) {
  const ink = '#5e1e14';
  if (mood === 'happy') return U(MOUTH_H, 'fill="#4a1410"') + `<g clip-path="url(#ppMH)"><rect x="48" y="95" width="24" height="4.8" rx="1.5" fill="#fbf6f0"/><ellipse cx="60" cy="107.5" rx="6" ry="3.4" fill="#d85a66"/></g>${U(MOUTH_H, `fill="none" stroke="${ink}" stroke-width="1.1"`)}<path d="M55 109.5Q60 111.2 65 109.5" fill="none" stroke="${lip}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><path d="M49 96.2q-1.4 .2 -2 1.6M71 96.2q1.4 .2 2 1.6" stroke="${ink}" stroke-opacity=".5" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  if (mood === 'love') return U(MOUTH_L, 'fill="#4a1410"') + `<g clip-path="url(#ppML)"><rect x="45" y="93.5" width="30" height="5.4" rx="2" fill="#fbf6f0"/><ellipse cx="60" cy="111" rx="8" ry="4.6" fill="#e0636e"/></g>${U(MOUTH_L, `fill="none" stroke="${ink}" stroke-width="1.1"`)}<path d="M54 113.2Q60 115 66 113.2" fill="none" stroke="${lip}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`;
  if (mood === 'mad') return `<path d="M55 103.4Q60 102.4 65 103.4Q60 106 55 103.4Z" fill="${lip}"/><path d="M52.5 103Q60 98.2 67.5 103" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/><path d="M57 98.6Q60 97.6 63 98.6" stroke="${ink}" stroke-opacity=".3" fill="none"/>`;
  if (critic) return `<path d="M55 102Q60 104.2 65 102Q60 103 55 102Z" fill="${lip}"/><path d="M53 101.2Q60 100.6 67 100.2" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
  return `<path d="M54.5 101.4Q60 105.6 65.5 101.4Q60 102.8 54.5 101.4Z" fill="${lip}"/><ellipse cx="60" cy="103.1" rx="2.2" ry=".6" fill="#fff" opacity=".45"/><path d="M52 99.4Q56 101.3 60 101.2Q64 101.3 68 99.4" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
}

// ---------------------------------------------------------------- head (in adult head coordinates)
function head(L, mood, o, kid) {
  const critic = o.type === 'critic';
  const skin0 = L.skin, skin = mood === 'mad' ? mix(skin0, '#e0503a', 0.12) : skin0;
  const sd = dk(skin0, 0.28), lip = mix(skin0, '#b8323a', 0.45);
  const H = kid ? HEAD_K : HEAD_A;
  const bh = DYED.includes(L.hair) ? '#3a2416' : L.hair;
  const hat = o.hat === 'santa' ? 'santa' : critic ? 'beret' : null;
  const hr = hair(L, hat);
  const ek = kid ? 1.22 : 1, ey = kid ? 78.5 : 77, ex = kid ? 13 : 12.5;
  let s = '';
  // chin shadow on neck + ears
  s += `<ellipse cx="60" cy="111" rx="14" ry="7" fill="url(#ppSoft)"/>`;
  const ear = P('M30 70C21 65 19 77 21.5 83C23 89 27 92 31.5 89Z', skin, 'ppSkinVol', OL) + U('M28.5 74C24 72.5 23.5 80 25.5 84C26.5 86 28.5 86 29.5 84', `fill="${sd}" opacity=".55"`);
  s += ear + MIR(ear);
  if (L.earrings && !kid) s += `<circle cx="25" cy="90.5" r="2.3" fill="url(#ppGold)"/><circle cx="95" cy="90.5" r="2.3" fill="url(#ppGold)"/>`;
  s += U(H, `fill="${skin}" ${OL}`);
  s += eye(60 - ex, ey, ek, L, mood, -1, skin) + eye(60 + ex, ey, ek, L, mood, 1, skin);
  // nose
  const ny = kid ? 1 : 0;
  s += `<ellipse cx="60.5" cy="${91.4 + ny}" rx="${kid ? 3.4 : 4.4}" ry="1.8" fill="url(#ppSoft)"/><path d="M62 ${81 + ny}Q64.6 ${87.5 + ny} 63.6 ${89.6 + ny}Q61.5 ${91.3 + ny} 58.2 ${90.4 + ny}" fill="none" stroke="#6a2a10" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="59" cy="${87.6 + ny}" rx="1.7" ry="1.1" fill="#fff" opacity=".5"/>`;
  // blush, freckles, stubble
  const bo = mood === 'love' ? 1 : mood === 'mad' ? 0.3 : 0.75;
  s += `<ellipse cx="38" cy="90" rx="8" ry="5" fill="url(#ppBlush)" opacity="${bo}"/><ellipse cx="82" cy="90" rx="8" ry="5" fill="url(#ppBlush)" opacity="${bo}"/>`;
  if (L.freckles) s += `<g fill="${dk(skin0, 0.4)}" opacity=".55">${[[39, 86], [42, 89], [36, 89.5], [44, 85], [81, 86], [78, 89], [84, 89.5], [76, 85], [56.5, 84], [63.5, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75"/>`).join('')}</g>`;
  if (!kid && L.beard === 'stubble') s += U('M30 84C32 100 44 111 60 111.5C76 111 88 100 90 84C86 92 78 95 72 96C68 93 52 93 48 96C42 95 34 92 30 84Z', `fill="${dk(bh, 0.3)}" opacity=".3" filter="url(#ppBlur)"`);
  if (mood === 'mad') s += U(H, 'fill="url(#ppMad)"');
  s += U(H, 'fill="url(#ppSkinVol)"') + `<g fill="#fff" filter="url(#ppBlur)"><ellipse cx="50" cy="52" rx="10" ry="4" opacity=".22"/><ellipse cx="40" cy="84" rx="4" ry="2.4" opacity=".2"/><path d="M59.5 74v10" stroke="#fff" stroke-width="1.6" opacity=".3"/></g>`;
  if (!kid && L.beard === 'beard') s += P('M28 78C28 100 40 118 60 119C80 118 92 100 92 78C89 88 84 94 76 96C70 92 50 92 44 96C36 94 31 88 28 78Z', bh) + strands('M36 98Q42 108 52 113M84 98Q78 108 68 113M60 108V117', lt(bh, 0.25)) + `<path d="M48 97C52 92 58 93 60 95C62 93 68 92 72 97C67 96 63 98 60 98C57 98 53 96 48 97Z" fill="${dk(bh, 0.15)}"/>`;
  s += mouth(mood, lip, critic);
  // brows
  const bc = L.hairStyle === 6 || L.hair === '#e6e2dc' ? mix(skin0, '#2a1a12', 0.6) : dk(L.hair, 0.22);
  const bk = mood === 'mad' ? 'mad' : mood === 'ok' ? 'n' : 'up';
  const bt = kid ? ' transform="translate(0 -1.5)"' : '';
  s += `<g fill="${bc}"${bt}><path d="${BROW[bk]}"/>${MIR(`<path d="${critic && mood === 'ok' ? BROW.up : BROW[bk]}"/>`)}</g>`;
  // hair
  s += `<g clip-path="url(#${kid ? 'ppHK' : 'ppHA'})">${hr.shadow}</g>` + hr.front;
  // eyewear
  if (critic) {
    const lens = 'M37 71Q47 68.5 57 71Q57.5 82 48 84Q37.5 83 37 71Z';
    s += `<g ${OL}><path d="${lens}" fill="url(#ppLens)" stroke="#111"/>${MIR(`<path d="${lens}" fill="url(#ppLens)" stroke="#111"/>`)}</g><path d="M57 72.5Q60 70.5 63 72.5M37 72L28 70M83 72L92 70" stroke="#111" stroke-width="1.6" fill="none"/><path d="M41 74L45 71M67 74L71 71" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>`;
  } else if (L.glasses) {
    const gy = ey - 7.5, gw = kid ? 19 : 18, gh = kid ? 16 : 14.5;
    s += `<g fill="#dff2ff" fill-opacity=".14" stroke="${L.frame}" stroke-width="1.8"><rect x="${60 - ex - gw / 2}" y="${gy}" width="${gw}" height="${gh}" rx="5"/><rect x="${60 + ex - gw / 2}" y="${gy}" width="${gw}" height="${gh}" rx="5"/><path d="M${60 - ex + gw / 2} ${ey - 1}Q60 ${ey - 3.5} ${60 + ex - gw / 2} ${ey - 1}M${60 - ex - gw / 2} ${ey - 2}L28 ${ey - 4}M${60 + ex + gw / 2} ${ey - 2}L92 ${ey - 4}" fill="none"/></g><path d="M${60 - ex - 4} ${ey + 3}l6 -7M${60 + ex - 4} ${ey + 3}l6 -7" stroke="#fff" stroke-opacity=".4" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  // headwear
  const top = HAIR_TOP[L.hairStyle];
  const big = L.hairStyle === 3 ? 1.14 : 1;
  const dy = Math.min(top, 31) - 31 + (L.hairStyle === 3 ? 6 : 0);
  const tf = `matrix(${big} 0 0 ${big} ${(60 - 60 * big).toFixed(1)} ${(dy + 48 - 48 * big).toFixed(1)})`;
  if (hat === 'santa') {
    s += `<g transform="${tf}">${P('M27 46C31 22 50 9 70 11C87 13 99 26 105 43L99 47C95 37 88 31 80 31C86 37 90 42 92 46Z', '#d42a2e', 'ppVol', OL)}${P('M20 52C20 44 40 39 60 39C80 39 100 44 100 52C100 59 80 55 60 55C40 55 20 59 20 52Z', '#f7f3ef', 'ppVol', OL)}${P('M96 46a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0', '#f7f3ef')}</g>`;
  } else if (hat === 'beret') {
    s += `<g transform="${tf}"><path d="M58 22v-5" stroke="#1d1b22" stroke-width="2.6" stroke-linecap="round"/>${P('M24 44C22 30 40 20 60 21C82 22 98 31 94 41C90 48 70 46 56 47C42 48 26 51 24 44Z', '#2a2730', 'ppVol', OL)}${sheen('M38 28Q54 22 70 25', 3, 0.22)}</g>`;
  }
  if (o.vip && hat !== 'santa') {
    const B = (hat === 'beret' ? 24 + dy : top + 9);
    s += `<g transform="rotate(-8 60 ${B})"><path d="M48 ${B}L45 ${B - 13}L53 ${B - 6}L60 ${B - 16}L67 ${B - 6}L75 ${B - 13}L72 ${B}Z" fill="url(#ppGold)" stroke="#8a5a08" stroke-width=".9" stroke-linejoin="round"/><circle cx="60" cy="${B - 4}" r="2" fill="#e0283a"/><g fill="#fff3b0"><circle cx="45" cy="${B - 13}" r="1.6"/><circle cx="60" cy="${B - 16}" r="1.8"/><circle cx="75" cy="${B - 13}" r="1.6"/></g></g>`;
  }
  let fx = '';
  if (mood === 'mad') fx += `<g opacity=".92">${P('M92 38a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M98 31a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0M104 40a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', '#f4f4f6')}</g>`;
  if (mood === 'love') fx += `<g transform="rotate(12 102 36)">${P('M102 44C92 37 94 28 99 29.5C101 30.2 102 32.5 102 32.5C102 32.5 103 30.2 105 29.5C110 28 112 37 102 44Z', '#ff3f62')}<ellipse cx="98.5" cy="32.5" rx="1.6" ry="1.1" fill="#fff" opacity=".7"/></g>`;
  s += hat === 'santa' ? MIR(fx) : fx; // keep puffs/hearts clear of the santa pompom
  return { back: hr.back, s };
}

// ---------------------------------------------------------------- body
function body(L, o, kid, skin) {
  const vip = o.vip, critic = o.type === 'critic';
  const T = kid ? TORSO_K : TORSO_A;
  const neck = kid ? 'M50.5 116V143C55 150 65 150 69.5 143V116Z' : 'M46.5 96V126C52 134 68 134 73.5 126V96Z';
  let s = P(neck, skin, 'ppCyl') + U(neck, 'fill="url(#ppNeck)"');
  let c = L.shirt;
  if (vip) c = L.vipStyle === 'suit' ? '#1f2230' : '#2a1a33';
  else if (critic) c = '#2e3038';
  s += P(T, c, 'ppCloth', OL);
  const fold = (d) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="1.4" stroke-linecap="round"/>`;
  const hi = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.4" stroke-linecap="round"/>`;
  if (kid) {
    s += fold('M34 158C31 172 30 186 30 200M86 158C89 172 90 186 90 200');
    if (L.kidStyle === 0) s += `<g clip-path="url(#ppTK)" fill="${L.accent}">${[156, 170, 184].map((y) => `<path d="M10 ${y}Q60 ${y - 5} 110 ${y}v6Q60 ${y + 1} 10 ${y + 6}Z"/>`).join('')}</g>`;
    if (L.kidStyle === 1) s += P('M60 151l3 6.2 6.8.9-5 4.7 1.3 6.7L60 166.3l-6.1 3.2 1.3-6.7-5-4.7 6.8-.9Z', '#ffd23a', 'ppVol');
    if (L.kidStyle === 2) s += `<g ${OL}>${P('M40 149L47 165H52L48 148Z', '#3d6fb0', 'ppCyl')}${P('M80 149L73 165H68L72 148Z', '#3d6fb0', 'ppCyl')}${P('M42 163H78V200H42Z', '#3d6fb0', 'ppCloth')}</g><circle cx="49.5" cy="164" r="1.8" fill="url(#ppGold)"/><circle cx="70.5" cy="164" r="1.8" fill="url(#ppGold)"/>`;
    s += `<path d="M52 141C54 147 66 147 68 141" fill="none" stroke="${dk(c, 0.2)}" stroke-width="3"/>`;
    return s;
  }
  s += fold('M30 140C26 156 24 176 24 200M90 140C94 156 96 176 96 200') + fold('M42 166Q50 160 56 165');
  if (vip && L.vipStyle === 'suit') {
    s += `<path d="M49 123L60 160L71 123C66 129 54 129 49 123Z" fill="#f4f1ec"/>`;
    const lap = P('M48 122L40 133L47 141L43 149L57 178L60 160Z', '#171925', 'ppCloth', OL);
    s += lap + MIR(lap) + `<path d="M54 129L60 133L66 129L66 137L60 133L54 137Z" fill="url(#ppGold)" stroke="#8a5a08" stroke-width=".6"/><path d="M79 146l9-2 1 5-9 2Z" fill="url(#ppGold)"/><circle cx="60" cy="182" r="2" fill="url(#ppGold)"/>`;
  } else if (vip) {
    s += `<path d="M47 123C52 136 68 136 73 123" fill="none" stroke="url(#ppGold)" stroke-width="2"/><path d="M44 128C50 146 70 146 76 128" fill="none" stroke="url(#ppGold)" stroke-width="1.6"/><path d="M60 145l3.5 5-3.5 5-3.5-5Z" fill="#e0283a" stroke="url(#ppGold)" stroke-width="1.4"/>`;
  } else if (critic) {
    s += P('M47 108C52 113 68 113 73 108L74 124C68 132 52 132 46 124Z', '#24262d', 'ppCyl', OL) + fold('M47 114Q60 119 73 114M47 119Q60 125 73 119');
    // notepad + pen held at chest
    s += `<g transform="rotate(-10 84 152) translate(-2 -8)">${P('M70 136H96V168H70Z', '#fbf7ea', 'ppVol', OL)}<path d="M74 145H92M74 150H92M74 155H88" stroke="#8aa0c0" stroke-width="1"/><path d="M71 136H95" stroke="#555" stroke-width="2.4" stroke-dasharray="1.6 1.6"/></g>`;
    s += `<g transform="rotate(30 64 150) translate(-4 -8)">${P('M62 132h4v24l-2 4-2-4Z', '#c0392b', 'ppCyl')}<rect x="62" y="132" width="4" height="3" fill="url(#ppGold)"/></g>`;
    s += `<g transform="translate(2 -6)">` + P('M56 156C56 150 62 147 68 149C72 150 74 154 72 160C70 164 60 165 57 162Z', skin, 'ppSkinVol', OL) + '</g>';
  } else if (L.clothing === 'tshirt') {
    s += `<path d="M49 123C52 131 68 131 71 123" fill="none" stroke="${dk(c, 0.22)}" stroke-width="3.2"/>` + hi('M34 138Q44 134 48 131');
  } else if (L.clothing === 'hoodie') {
    s += P('M34 133C36 122 44 118 49 121C52 131 68 131 71 121C76 118 84 122 86 133C78 142 42 142 34 133Z', lt(c, 0.06), 'ppCloth', OL) + `<path d="M54 137L53 157M66 137L67 157" stroke="${lt(c, 0.65)}" stroke-width="1.6" stroke-linecap="round"/><path d="M53 155v4M67 155v4" stroke="#aaa" stroke-width="2.2"/>`;
  } else if (L.clothing === 'collared') {
    s += P('M49 123L60 146L71 123Z', skin, 'ppCyl');
    const fl = P('M48 119C47 126 44 132 40 137L55 140L60 146L50 123Z', lt(c, 0.12), 'ppCloth', OL);
    s += fl + MIR(fl) + `<path d="M60 146V200" stroke="${dk(c, 0.25)}" stroke-width="1.2"/><circle cx="62" cy="155" r="1.3" fill="${lt(c, 0.5)}"/>`;
  } else {
    s += P('M46 122C50 136 70 136 74 122L71 121C68 131 52 131 49 121Z', dk(c, 0.15), 'ppVol') + `<path d="M51 127.5v3.5M55 129.5v4M60 130v4.4M65 129.5v4M69 127.5v3.5" stroke="#000" stroke-opacity=".18" stroke-width=".8"/><g clip-path="url(#ppTA)"><path d="M0 152Q60 144 120 152v8Q60 152 0 160Z" fill="${L.accent}"/><path d="M0 163Q60 155 120 163v2Q60 157 0 165Z" fill="#fff" opacity=".7"/></g>`;
  }
  return s;
}

// ---------------------------------------------------------------- public
export function customer(look, mood = 'happy', opts = {}) {
  const o = { vip: false, type: 'normal', hat: null, ...(opts || {}) };
  const kid = o.type === 'kid';
  const L = look;
  const h = head(L, mood, o, kid);
  const tf = kid ? ' transform="matrix(.9 0 0 .9 6 30.2)"' : '';
  const skin = mood === 'mad' ? mix(L.skin, '#e0503a', 0.12) : L.skin;
  const s = `<g${tf}>${h.back}</g>${kid ? `<g transform="translate(0 -4)">${body(L, o, kid, skin)}</g>` : body(L, o, kid, skin)}<g${tf}>${h.s}</g>`;
  return `<svg ${NS} viewBox="0 0 120 200" class="cust-svg">${s.replace(/(\d+\.\d)\d+/g, '$1')}</svg>`;
}

// register static shapes
[HEAD_A,
  HEAD_K,
  'M102 44C92 37 94 28 99 29.5C101 30.2 102 32.5 102 32.5C102 32.5 103 30.2 105 29.5C110 28 112 37 102 44Z',
  'M20 200C20 172 25 155 38 150C45 147 50 145 52 141C54 147 66 147 68 141C70 145 75 147 82 150C95 155 100 172 100 200Z',
  'M20 52C20 44 40 39 60 39C80 39 100 44 100 52C100 59 80 55 60 55C40 55 20 59 20 52Z',
  'M21 70C17 40 36 27 60 27C84 27 103 40 99 70C101 90 104 104 99 114C94 118 88 114 86 110L34 110C32 114 26 118 21 114C16 104 19 90 21 70Z',
  'M21 72C17 40 36 27 60 27C84 27 103 40 99 72C100 100 104 130 106 150C90 160 30 160 14 150C16 130 20 100 21 72Z',
  'M24 44C22 30 40 20 60 21C82 22 98 31 94 41C90 48 70 46 56 47C42 48 26 51 24 44Z',
  'M24 76C20 44 38 29 60 29C82 29 100 44 96 76C98 100 100 130 100 150C96 154 90 154 86 150C88 126 88 100 89 80C88 64 80 52 60 47C40 52 32 64 31 80C32 100 32 126 34 150C30 154 24 154 20 150C20 130 22 100 24 76Z',
  'M24 76C20 46 36 27 60 27C86 27 101 44 96 76L93 76C92 64 90 57 86 52C76 58 56 56 44 49C40 55 34 60 31 68L29 76Z',
  'M24 82C18 46 38 29 62 29C86 29 102 46 96 82C99 96 100 108 97 114C93 116 88 114 86 110C88 96 88 80 88 70C80 62 66 58 54 50C46 58 38 62 32 70C32 82 33 96 34 110C32 114 27 116 23 114C20 106 21 96 24 82Z',
  'M25 72C22 48 36 31 60 31C84 31 98 48 95 72L92 72C90 61 87 55 83 51L77 53L71 49.5L65 52.5L59 49L53 52.5L47 49.5L41 53L37 51C33 55 30 61 28 72Z',
  'M25 72C22 52 28 40 34 36L31 25L42 31L45 18L54 29L62 16L68 29L79 20L80 33L91 29L88 42C96 50 97 60 95 72L92 72C90 60 86 54 82 50L75 54L70 47L62 52L56 46L48 52L44 47L36 54C32 58 29 64 28 72Z',
  'M25 74C22 46 38 31 60 31C82 31 98 46 95 74L92 74C91 58 80 47 60 46C40 47 29 58 28 74Z',
  'M27 46C31 22 50 9 70 11C87 13 99 26 105 43L99 47C95 37 88 31 80 31C86 37 90 42 92 46Z',
  'M27 70C27 47 41 35 60 35C79 35 93 47 93 70C93 90 84 104 72 109C68 111 64 112 60 112C56 112 52 111 48 109C36 104 27 90 27 70Z',
  'M27 72C26 47 41 35 60 35C79 35 94 47 93 72C91 62 88 55 84 51C74 47 46 47 36 51C32 55 29 62 27 72Z',
  'M27 72C27 47 41 36 60 36C79 36 93 47 93 72C93 95 80 110 60 110C40 110 27 95 27 72Z',
  'M28 68C30 50 44 44 60 46C50 50 40 56 32 72Z',
  'M28 78C28 100 40 118 60 119C80 118 92 100 92 78C89 88 84 94 76 96C70 92 50 92 44 96C36 94 31 88 28 78Z',
  'M28.5 74C24 72.5 23.5 80 25.5 84C26.5 86 28.5 86 29.5 84',
  'M30 140C26 156 24 176 24 200M90 140C94 156 96 176 96 200',
  'M30 70C21 65 19 77 21.5 83C23 89 27 92 31.5 89Z',
  'M30 84C32 100 44 111 60 111.5C76 111 88 100 90 84C86 92 78 95 72 96C68 93 52 93 48 96C42 95 34 92 30 84Z',
  'M34 133C36 122 44 118 49 121C52 131 68 131 71 121C76 118 84 122 86 133C78 142 42 142 34 133Z',
  'M34 158C31 172 30 186 30 200M86 158C89 172 90 186 90 200',
  'M34 56Q44 40 58 33M86 56Q76 40 62 33M42 48Q50 38 60 34',
  'M36 98Q42 108 52 113M84 98Q78 108 68 113M60 108V117',
  'M37 71Q47 68.5 57 71Q57.5 82 48 84Q37.5 83 37 71Z',
  'M44 30Q42 40 44 49M50 32Q66 36 84 50M48 36Q66 44 80 52',
  'M46 122C50 136 70 136 74 122L71 121C68 131 52 131 49 121Z',
  'M47 108C52 113 68 113 73 108L74 124C68 132 52 132 46 124Z',
  'M47 114Q60 119 73 114M47 119Q60 125 73 119',
  'M47 28a13 12 0 1 0 26 0a13 12 0 1 0 -26 0',
  'M47 95.5Q60 99 73 95.5Q72 111 60 111.5Q48 111 47 95.5Z',
  'M48 119C47 126 44 132 40 137L55 140L60 146L50 123Z',
  'M48 122L40 133L47 141L43 149L57 178L60 160Z',
  'M50.5 97Q60 100 69.5 97Q68 107 60 107.5Q52 107 50.5 97Z',
  'M54 50Q70 40 90 52M60 34Q76 38 88 62M26 84Q26 100 28 112M94 84Q95 100 93 112',
  'M56 156C56 150 62 147 68 149C72 150 74 154 72 160C70 164 60 165 57 162Z',
  'M6 200C6 160 12 141 30 134C39 131 46 128 49 123C52 131 68 131 71 123C74 128 81 131 90 134C108 141 114 160 114 200Z',
  'M60 151l3 6.2 6.8.9-5 4.7 1.3 6.7L60 166.3l-6.1 3.2 1.3-6.7-5-4.7 6.8-.9Z',
  'M60 30Q60 38 60 47M27 80Q26 112 26 146M93 80Q94 112 94 146M56 34Q42 40 34 60M64 34Q80 40 88 60',
  'M76 40C98 36 108 62 103 92C100 112 106 126 98 136C94 120 88 104 89 84C90 64 86 52 74 46Z',
  'M84 46C96 56 98 80 95 104M90 44C100 60 102 84 99 110',
  'M92 38a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M98 31a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0M104 40a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
  'M96 46a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0',
  MOUTH_H,
  MOUTH_L,
  TORSO_A,
  TORSO_K, ...Object.values(HF).flat().filter((d) => d.length > 38)].forEach((d) => { if (!SID.has(d)) SID.set(d, 'pp' + SID.size.toString(36)); });
export const PEOPLE_DEFS = `<svg ${NS} width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="ppSkinVol" cx=".42" cy=".36" r=".72" fx=".34" fy=".26">${stops([[0, '#fff3e6', .45], [.4, '#fff3e6', 0], [.68, '#6a2008', 0], [1, '#5a1a06', .45]])}</radialGradient>
<radialGradient id="ppVol" cx=".42" cy=".36" r=".75" fx=".32" fy=".24">${stops([[0, '#fff', .42], [.38, '#fff', 0], [.66, '#000', 0], [1, '#000', .42]])}</radialGradient>
<radialGradient id="ppCloth" cx=".36" cy=".1" r=".95" fx=".3" fy=".05">${stops([[0, '#fff', .3], [.35, '#fff', 0], [.7, '#000', 0], [1, '#000', .4]])}</radialGradient>
<linearGradient id="ppNeck" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#4a1404', .5], [.45, '#4a1404', .12], [1, '#4a1404', 0]])}</linearGradient>
<linearGradient id="ppCyl" x1="0" y1="0" x2="1" y2="0">${stops([[0, '#fff', .15], [.35, '#fff', 0], [.65, '#000', 0], [1, '#000', .25]])}</linearGradient>
<linearGradient id="ppScl" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#c4ada2', 1], [.45, '#fdfaf8', 1], [1, '#e9e0da', 1]])}</linearGradient>
<radialGradient id="ppIris" cx=".5" cy=".55" r=".5">${stops([[0, '#fff', .25], [.55, '#000', 0], [.85, '#000', .3], [1, '#000', .65]])}</radialGradient>
<linearGradient id="ppLid" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#000', .55], [.5, '#000', 0]])}</linearGradient>
<radialGradient id="ppBlush">${stops([[0, '#ff5a5a', .5], [1, '#ff5a5a', 0]])}</radialGradient>
<radialGradient id="ppSoft">${stops([[0, '#3a1204', .45], [1, '#3a1204', 0]])}</radialGradient>
<radialGradient id="ppMad" cx=".5" cy=".62" r=".6">${stops([[0, '#ff2414', .24], [1, '#ff2414', .04]])}</radialGradient>
<linearGradient id="ppGold" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fff3b0', 1], [.45, '#f5c63c', 1], [1, '#a46c0a', 1]])}</linearGradient>
<linearGradient id="ppLens" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#5f6b78', 1], [.45, '#14171c', 1], [1, '#2e3540', 1]])}</linearGradient>
<filter id="ppBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>
${[...SID].map(([d, id]) => `<path id="${id}" d="${d}"/>`).join('')}
<clipPath id="ppMH"><path d="${MOUTH_H}"/></clipPath><clipPath id="ppML"><path d="${MOUTH_L}"/></clipPath>
<clipPath id="ppHA"><path d="${HEAD_A}"/></clipPath><clipPath id="ppHK"><path d="${HEAD_K}"/></clipPath>
<clipPath id="ppTA"><path d="${TORSO_A}"/></clipPath><clipPath id="ppTK"><path d="${TORSO_K}"/></clipPath>
</defs></svg>`;
