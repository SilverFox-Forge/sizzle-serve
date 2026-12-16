import { RESTAURANTS, LEVELS_PER, UPGRADES, ACHIEVEMENTS, DAILY, BOOSTERS, WHEEL, CHALLENGES, MAX_STARS, getRest, levelConfig, upgradeCost, xpForLevel } from './data.js';
import { createRun, step, act, suggest, demand, plateKey, challengeOk, RUSH_LIVES } from './core.js';
import { S, load, save, reset, totalStars, restStars, levelsWon, exportCode, importCode, checkAchievements, dailyAvailable, today, addXP, wheelAvailable } from './save.js';
import { sfx, unlock, setSound, setMusic, startMusic, stopMusic } from './audio.js';
import { ART, DEFS, EXTRA_DEFS, svg, coin, star, plate as plateArt, bin, plant, tipjar, applianceMain, applianceSide, applianceDrink, nozzle, servingBoard, warmer, binPan, gem, coinPile, tree, pine, house, building, wheel as wheelArt, lamp, frame, lights } from './art.js';
import { ART2, APPLIANCE2, DRINK_COLORS2 } from './art2.js';
import { PEOPLE_DEFS, customer, customerLook } from './people.js';

Object.assign(ART, ART2);

const $ = (sel, el = document) => el.querySelector(sel);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const params = new URLSearchParams(location.search);
const W = 1000, H = 480;
const SEAT_X = [268, 450, 632, 814];
const FESTIVE = new Date().getMonth() === 11 || params.has('festive');

const COIN = `<span class="ic">${coin()}</span>`;
const GEM = `<span class="ic">${gem()}</span>`;
const STAR = (on = true) => star(on);

load();
setSound(S.settings.sound);
setMusic(S.settings.music);
document.body.insertAdjacentHTML('afterbegin', DEFS + EXTRA_DEFS + PEOPLE_DEFS);

let current = 'title';
let curRest = 'burger';

// ---------- stage scaling: landscape always; rotated 90° when the phone is held upright ----------
const app = $('#app'), stage = $('#stage');
const FIT = { s: 1, portrait: false };
function fit() {
  const cs = getComputedStyle(app);
  const aw = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const portrait = ah > aw * 1.05;
  const s = portrait ? Math.min(ah / W, aw / H) : Math.min(aw / W, ah / H);
  const ox = (parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / 2;
  const oy = (parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / 2;
  stage.style.transform = `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px)) ${portrait ? 'rotate(90deg) ' : ''}scale(${s})`;
  FIT.s = s; FIT.portrait = portrait;
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();
// Screen point -> stage coordinates (handles the rotated portrait mode).
function toStage(cx, cy) {
  const r = stage.getBoundingClientRect();
  const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  return FIT.portrait ? { x: dy / FIT.s + W / 2, y: -dx / FIT.s + H / 2 } : { x: dx / FIT.s + W / 2, y: dy / FIT.s + H / 2 };
}

document.addEventListener('pointerdown', () => unlock(), { capture: true });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('.card')) e.preventDefault(); }, { passive: false });

function show(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === 'scr-' + name));
  current = name;
}
function theme(el, r) {
  el.style.setProperty('--ta', r.theme.a);
  el.style.setProperty('--tb', r.theme.b);
  el.style.setProperty('--wall', r.theme.wall);
  el.style.setProperty('--accent', r.theme.accent);
  el.dataset.r = r.id;
}
function toast(msg) {
  const t = h(`<div class="toast">${msg}</div>`);
  $('#toasts').append(t);
  setTimeout(() => t.remove(), 3300);
}
function modal(html, { onClose, dismiss = true, wide = false } = {}) {
  const m = $('#modal'), card = $('.card', m);
  card.className = 'card' + (wide ? ' wide' : '');
  card.innerHTML = html;
  m.classList.remove('hidden');
  m.onpointerdown = (e) => { if (dismiss && e.target === m) closeModal(); };
  m._onClose = onClose;
  return card;
}
function closeModal() {
  const m = $('#modal');
  if (m.classList.contains('hidden')) return;
  m.classList.add('hidden');
  const cb = m._onClose; m._onClose = null;
  cb && cb();
}
// Popups scroll by dragging (native touch scrolling is blocked so the game never rubber-bands, and
// native scrolling would go the wrong way when the stage is rotated).
let CS = null;
document.addEventListener('pointerdown', (e) => {
  const card = e.target.closest?.('.modal .card');
  if (!card || card.scrollHeight <= card.clientHeight + 2 || e.target.closest('textarea')) return;
  CS = { card, y: toStage(e.clientX, e.clientY).y, top: card.scrollTop, moved: false };
}, true);
addEventListener('pointermove', (e) => {
  if (!CS) return;
  const dy = toStage(e.clientX, e.clientY).y - CS.y;
  if (Math.abs(dy) > 6) CS.moved = true;
  if (CS.moved) CS.card.scrollTop = CS.top - dy;
});
addEventListener('pointerup', () => {
  if (CS?.moved) { const c = CS.card; c._dragged = true; setTimeout(() => { c._dragged = false; }, 40); }
  CS = null;
});

function bind(root, map) {
  root.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', (e) => { e.stopPropagation(); if (root._dragged) return; sfx.tap(); map[el.dataset.go]?.(el, e); });
  });
}
function announceAchievements() {
  for (const a of checkAchievements()) {
    sfx.bell();
    toast(`${a.icon} Achievement: <b>${a.name}</b> +${fmt(a.reward)} coins${a.gems ? ` +${a.gems} gems` : ''}`);
  }
}
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const resChips = () => `<span class="chip">${COIN} ${fmt(S.coins)}</span><span class="chip gems">${GEM} ${fmt(S.gems)}</span>`;
const levelChip = () => `<span class="chip lvlchip"><b>${S.player.level}</b><span class="xpbar"><i style="width:${Math.min(100, (S.player.xp / xpForLevel(S.player.level)) * 100)}%"></i></span></span>`;

// Art helpers
const productArt = (r, tops) => svg(ART[r.id].product(tops));
const itemArt = (r, it) => (it.k === 's' ? svg(ART[r.id].sideItem()) : it.k === 'd' ? svg(ART[r.id].drink(1, true)) : productArt(r, it.tops));
const ingArt = (r, id) => svg((ART[r.id].ing[id] || (() => ''))());
function showcase(r) {
  const pick = r.board.toppings.map((t) => t.id).slice(0, 4);
  if (r.id === 'burger') return productArt(r, ['patty', 'cheese', 'lettuce', 'tomato']);
  if (r.id === 'hotdog') return productArt(r, ['sausage', 'ketchup', 'mustard', 'relish']);
  return productArt(r, pick);
}
const showcaseInner = (r) => showcase(r).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const mainArt = (rid) => APPLIANCE2[rid]?.main() || applianceMain(rid);
const sideArt = (rid) => APPLIANCE2[rid]?.side() || applianceSide(rid);
const drinkArt = (rid) => applianceDrink(rid, 166, 180, DRINK_COLORS2[rid]);
const drawCustomer = (c, mood) => customer(c.look, mood, { vip: c.vip, type: c.type, hat: FESTIVE ? 'santa' : null });

// ============================ TITLE ============================
function renderTitle() {
  const el = $('#scr-title');
  const foods = [[RESTAURANTS[0], 150, 150, 0], [RESTAURANTS[1], 10, 120, .4], [RESTAURANTS[2], 280, 110, .8], [RESTAURANTS[3], 140, 20, 1.2]];
  el.innerHTML = `
    <div class="sunburst"></div>
    ${FESTIVE ? '<div class="snow"></div>' : ''}
    <div class="t-top">${levelChip()}${resChips()}</div>
    <div class="t-logo"><h1>Sizzle <span>&</span><br>Serve</h1><p>${FESTIVE ? '❄️ Winter Festival is on! ❄️' : 'Cook fast. Serve faster. Build a food empire!'}</p></div>
    <div class="t-menu">
      <button class="btn green" data-go="play" style="font-size:32px;min-height:72px">▶ PLAY</button>
      <div class="row">
        <button class="btn blue small" data-go="ach">🏆 Awards</button>
        <button class="btn pink small" data-go="settings">⚙️ Settings</button>
      </div>
    </div>
    <div class="t-hero">
      <div class="plat"></div>
      ${foods.map(([r, x, y, d]) => `<div class="food" style="left:${x}px;top:${y + 40}px;animation-delay:${d}s">${showcase(r)}</div>`).join('')}
    </div>
    ${isIOS && !standalone ? `<div class="install-tip">📲 <b>Keep it on your iPhone:</b> tap <b>Share</b> then <b>Add to Home Screen</b>. It works offline after that.</div>` : ''}`;
  bind(el, { play: openMap, ach: openAchievements, settings: openSettings });
}

// ============================ WORLD MAP ============================
const WORLD_W = 2700;
const SPOTS = RESTAURANTS.map((_, i) => ({ x: 170 + i * 320, y: i % 2 ? 128 : 96 }));
let worldX = null;

function canUnlock(r) {
  if (!r.unlock) return true;
  return levelsWon(r.unlock.prev) >= r.unlock.level && S.coins >= r.unlock.cost;
}

function openMap() {
  const el = $('#scr-map');
  const deco = [];
  const rnd = (i) => ((Math.sin(i * 91.7) + 1) / 2);
  for (let i = 0; i < 40; i++) {
    const x = (i * 71) % WORLD_W, y = 300 + rnd(i) * 140;
    if (y < 330 || y > 380) deco.push(`<div class="wd" style="left:${x}px;top:${y - 60}px;width:${50 + rnd(i + 3) * 30}px;height:${50 + rnd(i + 3) * 30}px">${FESTIVE || rnd(i + 7) > 0.6 ? pine(FESTIVE) : tree(['#4fae4a', '#63c25a', '#3d9a46'][i % 3])}</div>`);
  }
  for (let i = 0; i < 9; i++) deco.push(`<div class="wd" style="left:${60 + i * 310}px;top:${i % 2 ? 150 : 168}px;width:64px;height:64px">${house(['#ffd9a8', '#c9e8ff', '#ffd0e4', '#e0f3c9'][i % 4], ['#d9482c', '#3d7bd9', '#c84a8a', '#3f9b4e'][i % 4], FESTIVE)}</div>`);
  const firstLocked = RESTAURANTS.findIndex((r) => !S.rest[r.id].open);
  el.innerHTML = `
    <div class="world" style="width:${WORLD_W}px">
      <div class="sky"></div><div class="hills"></div><div class="ground ${FESTIVE ? 'snowy' : ''}"></div>
      <svg class="road" viewBox="0 0 ${WORLD_W} 480" preserveAspectRatio="none"><path d="M-20 372 ${SPOTS.map((p, i) => `Q${p.x + 40} ${i % 2 ? 340 : 400} ${p.x + 160} 372`).join(' ')} L${WORLD_W + 20} 372" fill="none" stroke="#c9b79c" stroke-width="54" stroke-linecap="round"/><path d="M-20 372 ${SPOTS.map((p, i) => `Q${p.x + 40} ${i % 2 ? 340 : 400} ${p.x + 160} 372`).join(' ')} L${WORLD_W + 20} 372" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="20 22"/></svg>
      ${deco.join('')}
      <div class="cloud" style="top:20px;animation-duration:70s"></div><div class="cloud" style="top:60px;animation-delay:-30s;animation-duration:90s"></div>
      ${RESTAURANTS.map((r, i) => {
        const st = S.rest[r.id], p = SPOTS[i];
        const open = st.open;
        let tag;
        if (open) tag = `<div class="bname">${r.name}</div><div class="bmeta"><span>${STAR()}${restStars(r.id)}/${LEVELS_PER * 3}</span></div>`;
        else {
          const prev = getRest(r.unlock.prev);
          const need = Math.max(0, r.unlock.level - levelsWon(prev.id));
          tag = `<div class="bname">${r.name}</div>` + (need
            ? `<div class="block">🔒 Win ${need} more at ${prev.name}</div>`
            : `<button class="btn green small" data-go="unlock" data-id="${r.id}" ${S.coins < r.unlock.cost ? 'disabled' : ''}>Open ${COIN}${fmt(r.unlock.cost)}</button>`);
        }
        return `<div class="bld ${open ? '' : 'locked'} ${i === firstLocked ? 'next' : ''}" style="left:${p.x}px;top:${p.y}px" data-go="${open ? 'rest' : 'lockedrest'}" data-id="${r.id}">
          <div class="bart">${building(r, showcaseInner(r), !open, FESTIVE)}</div><div class="btag">${tag}</div></div>`;
      }).join('')}
      ${FESTIVE ? '<div class="snow"></div>' : ''}
    </div>
    <div class="map-hud">
      <button class="iconbtn" data-go="back">◀</button>${levelChip()}
      <div style="flex:1"></div>${resChips()}
    </div>
    <div class="map-side">
      <button class="sidebtn ${wheelAvailable() ? 'glow' : ''}" data-go="wheel"><span>🎡</span>Spin</button>
      <button class="sidebtn" data-go="ach"><span>🏆</span>Awards</button>
      <button class="sidebtn" data-go="settings"><span>⚙️</span>Settings</button>
    </div>
    ${FESTIVE ? '<div class="event-banner">❄️ Winter Festival: Santa hats and snowy streets!</div>' : ''}`;
  const world = $('.world', el);
  const maxX = WORLD_W - W;
  if (worldX == null) {
    const lastOpen = RESTAURANTS.reduce((a, r, i) => (S.rest[r.id].open ? i : a), 0);
    worldX = Math.max(0, Math.min(maxX, SPOTS[Math.min(lastOpen + 1, SPOTS.length - 1)].x - 600));
  }
  const setX = (x) => { worldX = Math.max(0, Math.min(maxX, x)); world.style.transform = `translateX(${-worldX}px)`; };
  setX(worldX);
  // drag to scroll
  let drag = null;
  el.onpointerdown = (e) => {
    if (e.target.closest('.map-hud,.map-side')) return;
    drag = { x: toStage(e.clientX, e.clientY).x, start: worldX, moved: false };
    el._dragged = false;
  };
  el.onpointermove = (e) => {
    if (!drag) return;
    const dx = toStage(e.clientX, e.clientY).x - drag.x;
    if (Math.abs(dx) > 8) { drag.moved = true; el._dragged = true; }
    if (drag.moved) setX(drag.start - dx);
  };
  el.onpointerup = el.onpointercancel = () => { drag = null; setTimeout(() => { el._dragged = false; }, 30); };
  bind(el, {
    back: () => { renderTitle(); show('title'); },
    rest: (b) => openLevels(b.dataset.id),
    lockedrest: () => sfx.nope(),
    wheel: openWheel,
    ach: openAchievements,
    settings: openSettings,
    unlock: (b) => {
      const r = getRest(b.dataset.id);
      if (!canUnlock(r)) return;
      S.coins -= r.unlock.cost; S.rest[r.id].open = true; save(); sfx.win();
      toast(`🎉 ${r.name} is open!`);
      announceAchievements();
      openLevels(r.id);
    },
  });
  show('map');
}

// ============================ LEVELS ============================
let levelPage = {};
function openLevels(rid, page) {
  curRest = rid;
  const r = getRest(rid);
  const el = $('#scr-levels');
  theme(el, r);
  const st = S.rest[rid].stars;
  const firstOpen = st.findIndex((s) => s === 0);
  if (page != null) levelPage[rid] = page;
  const pg = levelPage[rid] ?? (firstOpen >= 20 ? 1 : 0);
  const rushOpen = levelsWon(rid) >= 10;
  el.innerHTML = `
    <div class="sunburst" style="opacity:.6"></div>
    <div class="title-bar"><button class="iconbtn" data-go="back">◀</button><h2>${r.name}</h2>${resChips()}</div>
    <div class="pages"><button class="pg ${pg === 0 ? 'on' : ''}" data-go="p0">Levels 1–20</button><button class="pg ${pg === 1 ? 'on' : ''}" data-go="p1">Levels 21–40</button></div>
    <div class="lv-grid">${st.slice(pg * 20, pg * 20 + 20).map((s, j) => {
      const i = pg * 20 + j;
      const locked = i > 0 && st[i - 1] === 0;
      const ch = levelConfig(rid, i + 1).challenge;
      return `<button class="lv ${locked ? 'locked' : ''} ${i === firstOpen ? 'current' : ''}" data-go="${locked ? 'locked' : 'lv'}" data-n="${i + 1}">
        ${locked ? '🔒' : i + 1}${ch && !locked ? `<span class="chdot">${CHALLENGES[ch.type].icon}</span>` : ''}${locked ? '' : `<span class="st">${[1, 2, 3].map((k) => STAR(s >= k)).join('')}</span>`}</button>`;
    }).join('')}</div>
    <div class="lv-foot">
      <span class="chip"><span class="ic">${STAR()}</span> ${restStars(rid)}/${LEVELS_PER * 3}</span>
      <button class="btn" data-go="shop">🛠️ Upgrades</button>
      <button class="btn pink" data-go="rush" ${rushOpen ? '' : 'disabled'}>🔥 Rush${rushOpen ? ` · best ${S.rest[rid].rushBest || 0}` : ' (win 10)'}</button>
      ${firstOpen >= 0 ? `<button class="btn green" data-go="play">▶ Level ${firstOpen + 1}</button>` : ''}
    </div>`;
  bind(el, {
    back: openMap,
    p0: () => openLevels(rid, 0), p1: () => openLevels(rid, 1),
    shop: () => openShop(rid),
    rush: () => preLevel(rid, 'rush'),
    play: () => preLevel(rid, firstOpen + 1),
    locked: () => { sfx.nope(); toast('Win the level before to unlock this one'); },
    lv: (b) => preLevel(rid, +b.dataset.n),
  });
  show('levels');
}

// ============================ SHOP ============================
function openShop(rid) {
  const r = getRest(rid);
  const el = $('#scr-shop');
  theme(el, r);
  const upg = S.rest[rid].upg;
  const icon = (u) => u.key === 'main' ? svg(ART[rid].main('ready', 1)) : u.key === 'side' ? svg(ART[rid].sideItem()) : u.key === 'drink' ? svg(ART[rid].drink(1, true)) : u.key === 'board' ? plateArt() : u.key === 'decor' ? plant() : u.key === 'tips' ? tipjar() : u.icon;
  el.innerHTML = `
    <div class="sunburst" style="opacity:.6"></div>
    <div class="title-bar"><button class="iconbtn" data-go="back">◀</button><h2>Upgrades</h2>${resChips()}</div>
    <div class="upgrid">${UPGRADES.map((u) => {
      const lvl = upg[u.key] || 0;
      const max = u.levels.length - 1;
      const cost = lvl < max ? upgradeCost(r, u, lvl) : 0;
      return `<div class="up">
        <div class="uicon">${icon(u)}</div>
        <div class="uinfo"><h4>${u.name(r)}</h4><div class="udesc">${upgradeText(u, lvl)}</div>
          <div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div>
          ${lvl < max ? `<button class="btn small green" data-go="buy" data-k="${u.key}" ${S.coins < cost ? 'disabled' : ''}>${COIN} ${fmt(cost)}</button>` : `<div class="maxed">✔ Fully upgraded</div>`}
        </div></div>`;
    }).join('')}</div>`;
  bind(el, {
    back: () => openLevels(rid),
    buy: (b) => {
      const u = UPGRADES.find((x) => x.key === b.dataset.k);
      const lvl = upg[u.key] || 0;
      const cost = upgradeCost(r, u, lvl);
      if (S.coins < cost || lvl >= u.levels.length - 1) return;
      S.coins -= cost; upg[u.key] = lvl + 1; save(); sfx.buy();
      announceAchievements();
      openShop(rid);
    },
  });
  show('shop');
}
function upgradeText(u, lvl) {
  const cur = u.levels[lvl], nxt = u.levels[lvl + 1];
  const pct = (x) => Math.round(x * 100) + '%';
  if (!nxt) {
    if (u.key === 'board') return `${cur.plates} plates`;
    if (u.key === 'decor') return `Fully decorated · patience ${pct(cur.patience)}`;
    if (u.key === 'tips') return `Tips ${pct(cur.tips)}`;
    return `${cur.slots} slots, top speed`;
  }
  const bits = [];
  if ('slots' in nxt && nxt.slots > cur.slots) bits.push(`${cur.slots} → ${nxt.slots} slots`);
  if ('speed' in nxt && nxt.speed < cur.speed) bits.push(`${Math.round((1 - nxt.speed / cur.speed) * 100)}% faster`);
  if ('burn' in nxt && nxt.burn > cur.burn) bits.push('burns later');
  if ('plates' in nxt) bits.push(`${cur.plates} → ${nxt.plates} plates`);
  if ('patience' in nxt) bits.push(['Add plants', 'Add hanging lamps', 'Add art & gold trim'][lvl] + ` · patience ${pct(nxt.patience)}`);
  if ('tips' in nxt) bits.push(`Bigger tips (${pct(nxt.tips)})`);
  return bits.join(' · ') || u.desc;
}

// ============================ LEVEL INTRO ============================
const chText = (ch) => { const c = CHALLENGES[ch.type]; return typeof c.text === 'function' ? c.text(ch.k) : c.text; };
function newThings(rid, n) {
  const r = getRest(rid);
  const c = levelConfig(rid, n);
  const p = n > 1 ? levelConfig(rid, n - 1) : { tops: [], side: false, drink: false, customers: [] };
  const out = [];
  if (n === 1) out.push([productArt(r, r.board.required), r.board.name]);
  for (const t of c.tops) if (!p.tops.includes(t)) out.push([ingArt(r, t), r.board.toppings.find((x) => x.id === t).name]);
  if (c.drink && !p.drink) out.push([svg(ART[rid].drink(1, true)), r.drink.itemName]);
  if (c.side && !p.side) out.push([svg(ART[rid].sideItem()), r.side.itemName]);
  const has = (cfg, f) => cfg.customers.some(f);
  if (has(c, (x) => x.vip) && !has(p, (x) => x.vip)) out.push(['<span style="font-size:28px">👑</span>', 'VIPs pay double']);
  if (has(c, (x) => x.type === 'kid') && !has(p, (x) => x.type === 'kid')) out.push(['<span style="font-size:28px">🧒</span>', 'Kids: small orders, short patience']);
  if (has(c, (x) => x.type === 'critic') && !has(p, (x) => x.type === 'critic')) out.push(['<span style="font-size:28px">📝</span>', 'Food critics give gems']);
  if (has(c, (x) => x.type === 'group') && !has(p, (x) => x.type === 'group')) out.push(['<span style="font-size:28px">👥</span>', 'Big group orders']);
  return out;
}
let chosenBoosters = [];
function preLevel(rid, n) {
  const rush = n === 'rush';
  const c = rush ? null : levelConfig(rid, n);
  const news = rush ? [] : newThings(rid, n);
  const best = rush ? 0 : S.rest[rid].stars[n - 1];
  chosenBoosters = [];
  const card = modal(`
    <h2>${rush ? '🔥 Rush Mode' : `Level ${n}`}</h2>
    ${rush ? `<p>Endless customers that keep getting faster. You have ${RUSH_LIVES} lives: each customer who walks out costs one. Best so far: <b>${S.rest[rid].rushBest || 0}</b> served.</p>`
      : `
    <div class="goal-box">Goal: ${COIN} ${fmt(c.target)}
      <div class="goal-lines"><span>${STAR()} ${fmt(c.target)}</span><span>${STAR()}${STAR()} ${fmt(c.star2)}</span><span>${STAR()}${STAR()}${STAR()} ${fmt(c.star3)}</span></div>
      ${c.challenge ? `<div class="chline">${CHALLENGES[c.challenge.type].icon} Challenge: ${chText(c.challenge)}</div>` : ''}
    </div>
    ${news.length ? `<div class="newstuff">New: ${news.map(([a, t]) => `<span>${a}${t}</span>`).join('')}</div>` : ''}`}
    <div class="boosters"><div class="btitle">Boosters for this ${rush ? 'run' : 'level'} · you have ${GEM}<b class="gcount">${S.gems}</b></div>
      ${BOOSTERS.map((b) => `<button class="boost" data-go="boost" data-id="${b.id}"><span class="bi">${b.icon}</span><b>${b.name}</b><small>${b.desc}</small><span class="bc">${GEM}${b.cost}</span></button>`).join('')}
    </div>
    <div class="btns"><button class="btn green" data-go="go" style="font-size:26px">Let's cook! 🔥</button></div>`, { wide: true });
  bind(card, {
    boost: (b) => {
      const bo = BOOSTERS.find((x) => x.id === b.dataset.id);
      const on = chosenBoosters.includes(bo.id);
      const spent = chosenBoosters.reduce((s, id) => s + BOOSTERS.find((x) => x.id === id).cost, 0);
      if (!on && spent + bo.cost > S.gems) { sfx.nope(); toast('Not enough gems: win 3 stars, impress critics or spin the wheel'); return; }
      chosenBoosters = on ? chosenBoosters.filter((x) => x !== bo.id) : [...chosenBoosters, bo.id];
      b.classList.toggle('on', !on);
      $('.gcount', card).textContent = S.gems - chosenBoosters.reduce((s, id) => s + BOOSTERS.find((x) => x.id === id).cost, 0);
    },
    go: () => {
      const cost = chosenBoosters.reduce((s, id) => s + BOOSTERS.find((x) => x.id === id).cost, 0);
      S.gems -= cost; save();
      closeModal(); startLevel(rid, n, chosenBoosters);
    },
  });
}

// ============================ GAME ============================
let G = null;

function pos(el) {
  let x = 0, y = 0, e = el;
  while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function wallHTML(r, run, upg) {
  const rows = [[productArt(r, r.board.required), r.board.name.replace(/ (Board|Bar)$/, '').replace('Decorating', 'Cupcakes').replace('Toppings', 'Pizza')]];
  if (run.side.length) rows.push([svg(ART[r.id].sideItem()), r.side.itemName]);
  if (run.drink.length) rows.push([svg(ART[r.id].drink(1, true)), r.drink.itemName]);
  const d = upg.decor || 0;
  let deco = '';
  if (d >= 1) deco += `<div class="deco" style="left:176px;top:168px;width:62px;height:80px">${plant()}</div><div class="deco" style="left:880px;top:176px;width:56px;height:72px">${plant()}</div>`;
  if (d >= 2) deco += [359, 541, 723].map((x) => `<div class="deco lampd" style="left:${x - 22}px;top:0;width:44px;height:70px">${lamp()}</div>`).join('');
  if (d >= 3) deco += `<div class="deco" style="left:12px;top:236px;width:0;height:0"></div><div class="wall-trim"></div>`;
  return `<div class="wall"><div class="pattern"></div><div class="wainscot"></div>
    <div class="menuboard ${d >= 3 ? 'gold' : ''}"><h5>MENU</h5>${rows.map(([a, t]) => `<div class="mi">${a}${t}</div>`).join('')}</div>
    <div class="win" style="left:862px">${FESTIVE ? '<div class="wreath"></div>' : ''}<div class="cloud" style="animation-duration:30s"></div>${FESTIVE ? '<div class="snow small"></div>' : ''}</div>
    ${deco}${FESTIVE ? `<div class="garland">${lights(1000)}</div>` : ''}</div>`;
}

function slotHTML(kind, i) {
  return `<button class="slot empty" data-a="${kind}" data-i="${i}"><div class="item"></div><div class="ring"><i></i></div></button>`;
}

function startLevel(rid, n, boosters = []) {
  const r = getRest(rid);
  curRest = rid;
  const upg = S.rest[rid].upg;
  const run = createRun(rid, n, upg, { boosters });
  const el = $('#scr-game');
  theme(el, r);
  el.classList.remove('trashing', 'dragging');
  const topSrc = r.board.toppings.filter((t) => !t.fromMain && run.cfg.tops.includes(t.id));
  const tier = (k) => ` tier${upg[k] || 0}`;
  const ch = run.cfg.challenge;
  el.innerHTML = `
    ${wallHTML(r, run, upg)}
    <div class="hud">
      <button class="iconbtn" data-a="pause">❚❚</button>
      ${run.rush ? `<div class="goal rushgoal"><span class="lives"></span><span class="rlabel">🔥 RUSH</span></div>`
        : `<div class="goal"><div class="bar"><div class="fill"></div></div>
        <span class="mk" data-m="1">${STAR()}</span><span class="mk" data-m="2">${STAR()}</span><span class="mk" data-m="3">${STAR()}</span>
        ${ch ? `<div class="chbadge">${CHALLENGES[ch.type].icon} <span>${chText(ch)}</span></div>` : ''}</div>`}
      <div class="coins">${COIN}<span class="g-coins">0</span></div>
      <div class="left">${run.rush ? '😋' : '👥'} <span class="g-cnt"></span></div>
    </div>
    ${run.boosters.length ? `<div class="activeboost">${run.boosters.map((b) => BOOSTERS.find((x) => x.id === b).icon).join(' ')}</div>` : ''}
    ${run.seats.map((_, i) => `<div class="seat" data-seat="${i}" style="left:${SEAT_X[i]}px"></div>`).join('')}
    <div class="counter"></div>
    ${(upg.tips || 0) >= 1 ? `<div class="jar">${tipjar()}</div>` : ''}
    ${run.seats.map((_, i) => `<button class="pile hidden" data-a="collect" data-i="${i}" style="left:${SEAT_X[i] - 38}px"></button>`).join('')}
    <div class="kitchen"></div>
    <div class="station st-main n${run.main.length}${tier('main')}"><div class="app">${mainArt(r.id)}</div>${run.main.map((_, i) => slotHTML('main', i)).join('')}<span class="tierb"></span></div>
    <div class="station board${tier('board')}"><div class="app">${servingBoard()}</div>${run.plates.map((_, i) => `<button class="plate empty" data-a="plate" data-i="${i}"><div class="pl">${plateArt()}</div><div class="item"></div></button>`).join('')}</div>
    <div class="bins">
      ${r.board.base ? `<button class="binb base" data-a="base"><div class="item hide">${ingArt(r, 'bun')}</div>${binPan(ingArt(r, 'bun'))}</button>` : ''}
      ${topSrc.map((t) => `<button class="binb" data-a="top" data-id="${t.id}"><div class="item hide">${ingArt(r, t.id)}</div>${binPan(ingArt(r, t.id))}</button>`).join('')}
    </div>
    ${run.side.length ? `<div class="station st-side n${run.side.length}${tier('side')}"><div class="app">${sideArt(r.id)}</div>${run.side.map((_, i) => slotHTML('side', i)).join('')}<span class="tierb"></span></div>
      <div class="station st-hold"><div class="app">${warmer()}</div>${run.hold.map((_, i) => `<button class="hslot" data-a="hold" data-i="${i}"><div class="item"></div></button>`).join('')}</div>` : ''}
    ${run.drink.length ? `<div class="station st-drink n${run.drink.length}${tier('drink')}${r.drink.manual ? ' manual' : ''}"><div class="app">${drinkArt(r.id)}</div><div class="nozzles">${run.drink.map(() => `<span>${nozzle()}</span>`).join('')}</div>${run.drink.map((_, i) => slotHTML('drink', i)).join('')}<span class="tierb"></span></div>` : ''}
    <button class="trash" data-a="trash">${bin(false)}</button>`;
  const refs = {
    coins: $('.g-coins', el), fill: $('.goal .fill', el), marks: [...el.querySelectorAll('.mk')], cnt: $('.g-cnt', el), coinIcon: $('.hud .coins', el),
    lives: $('.lives', el), chbadge: $('.chbadge', el),
    seats: [...el.querySelectorAll('.seat')], piles: [...el.querySelectorAll('.pile')], plates: [...el.querySelectorAll('.plate')], holds: [...el.querySelectorAll('.hslot')],
    trash: $('.trash', el),
    slots: { main: [...el.querySelectorAll('[data-a="main"]')], side: [...el.querySelectorAll('[data-a="side"]')], drink: [...el.querySelectorAll('[data-a="drink"]')] },
  };
  if (!run.rush) {
    const max = run.cfg.star3 * 1.06;
    [run.cfg.target, run.cfg.star2, run.cfg.star3].forEach((v, i) => { refs.marks[i].style.left = (v / max) * 100 + '%'; });
    refs.max = max;
  }

  const tutor = S.settings.tips && n !== 'rush' && (n <= 2 || params.has('tutor'));
  if (G) cancelAnimationFrame(G.raf);
  G = { run, el, refs, r, raf: 0, last: 0, paused: true, tutor, cache: new Map(), hintT: 0, bot: params.has('bot') ? 0 : -1 };
  if (tutor) {
    G.pointer = h('<div class="pointer hidden">👆</div>'); G.hint = h('<div class="hint hidden"></div>');
    el.append(G.pointer, G.hint);
  }
  el.onpointerdown = onDown;
  show('game');
  if (params.has('sim')) {
    let t = +params.get('sim') || 20, cd = 0;
    while (t > 0 && !run.over) {
      step(run, 0.05); t -= 0.05; cd -= 0.05; run.events.length = 0;
      if (cd <= 0) { const a = suggest(run); if (a && a.type !== 'collect') { act(run, a); cd = 0.6; } }
    }
    render(); el.querySelectorAll('.cust').forEach((c) => c.classList.remove('in'));
    return;
  }
  render();
  countdown(() => {
    G.paused = false; G.last = performance.now(); startMusic();
    G.raf = requestAnimationFrame(loop);
  });
}

function countdown(done) {
  const el = h('<div class="countdown"></div>');
  G.el.append(el);
  const seq = ['3', '2', '1', 'GO!'];
  let i = 0;
  const next = () => {
    if (i >= seq.length) { el.remove(); done(); return; }
    el.innerHTML = `<span>${seq[i]}</span>`;
    i === seq.length - 1 ? sfx.bell() : sfx.tap();
    i++;
    setTimeout(next, i === seq.length ? 450 : 600);
  };
  next();
}

function fly(html, from, to, { size = 64, dur = 360, arc = 50, fromPt } = {}) {
  if (!html || (!from && !fromPt) || !to) return;
  const d = h(`<div class="fly" style="left:0;top:0;width:${size}px;height:${size}px">${html}</div>`);
  G.el.append(d);
  const a = fromPt ? { x: fromPt.x - 1, y: fromPt.y - 1, w: 2, h: 2 } : pos(from), b = pos(to);
  const x0 = a.x + a.w / 2 - size / 2, y0 = a.y + a.h / 2 - size / 2;
  const x1 = b.x + b.w / 2 - size / 2, y1 = b.y + b.h / 2 - size / 2;
  d.animate([
    { transform: `translate(${x0}px,${y0}px) scale(1)` },
    { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - arc}px) scale(1.15)`, offset: 0.5 },
    { transform: `translate(${x1}px,${y1}px) scale(.7)` },
  ], { duration: dur, easing: 'ease-in-out' }).onfinish = () => d.remove();
}

// ---------- input: tap, or drag & drop ----------
const DRAGGABLE = (b, run) => {
  const a = b.dataset.a, i = +b.dataset.i;
  if (a === 'plate') return !!run.plates[i];
  if (a === 'top' || a === 'base') return true;
  if (a === 'hold') return !!run.hold[i];
  if (a === 'main') return run.main[i]?.s === 'ready';
  if (a === 'side') return run.side[i]?.s === 'ready';
  if (a === 'drink') return run.drink[i]?.s === 'ready';
  return false;
};
let D = null;
function onDown(e) {
  if (!G || G.run.over) return;
  const b = e.target.closest('[data-a]');
  if (!b) return;
  e.preventDefault();
  const a = b.dataset.a;
  if (a === 'pause') { pauseGame(); return; }
  if (G.paused) return;
  if (!DRAGGABLE(b, G.run)) { tapAction(b); return; }
  const p = toStage(e.clientX, e.clientY);
  D = { b, x: p.x, y: p.y, dragging: false, ghost: null };
  b.setPointerCapture?.(e.pointerId);
}
function tapAction(b) {
  doAction({ type: b.dataset.a, i: b.dataset.i != null ? +b.dataset.i : undefined, id: b.dataset.id }, b);
}
addEventListener('pointermove', (e) => {
  if (!D || !G) return;
  const p = toStage(e.clientX, e.clientY);
  if (!D.dragging && Math.hypot(p.x - D.x, p.y - D.y) > 12) {
    D.dragging = true;
    const art = $('.item', D.b)?.innerHTML || '';
    D.ghost = h(`<div class="dragghost">${art}</div>`);
    G.el.append(D.ghost);
    G.el.classList.add('dragging');
    D.b.classList.add('lifted');
  }
  D.cx = e.clientX; D.cy = e.clientY;
  if (D.dragging) {
    D.ghost.style.transform = `translate(${p.x - 40}px, ${p.y - 46}px)`;
    const tgt = dropTarget(e);
    G.el.querySelectorAll('.droptarget').forEach((x) => x !== tgt && x.classList.remove('droptarget'));
    tgt?.classList.add('droptarget');
  }
});
function dropTarget(e) {
  const els = document.elementsFromPoint(D?.cx ?? e.clientX, D?.cy ?? e.clientY);
  for (const x of els) {
    const t = x.closest?.('.seat, .plate, .hslot, .trash, .st-main .slot');
    if (t && t !== D.b) return t;
  }
  return null;
}
function endDrag(e) {
  if (!D || !G) { D = null; return; }
  const d = D;
  const tgt = d.dragging && e.type !== 'pointercancel' ? dropTarget(e) : null;
  D = null;
  G.el.classList.remove('dragging');
  d.b.classList.remove('lifted');
  G.el.querySelectorAll('.droptarget').forEach((x) => x.classList.remove('droptarget'));
  if (!d.dragging) { tapAction(d.b); return; }
  const ghost = d.ghost;
  const a = d.b.dataset.a, i = d.b.dataset.i != null ? +d.b.dataset.i : undefined, id = d.b.dataset.id;
  let action = null;
  if (tgt) {
    const seat = tgt.classList.contains('seat') ? +tgt.dataset.seat : null;
    const plate = tgt.classList.contains('plate') ? +tgt.dataset.i : null;
    const hold = tgt.classList.contains('hslot') ? +tgt.dataset.i : null;
    const oven = tgt.matches('.st-main .slot') ? +tgt.dataset.i : null;
    const toBin = tgt.classList.contains('trash');
    if (toBin && ['plate', 'hold', 'main', 'side'].includes(a)) action = { type: a, i, bin: true };
    else if (seat != null && ['plate', 'hold', 'side', 'drink', 'main'].includes(a)) action = { type: a, i, to: seat };
    else if (plate != null && (a === 'top' || a === 'base' || a === 'main')) action = { type: a, i, id, plate };
    else if (hold != null && a === 'side') action = { type: 'side', i, hold };
    else if (oven != null && a === 'plate') action = { type: 'plate', i, oven };
  }
  if (params.has('debug')) window.__drops = [...(window.__drops || []), { tgt: tgt && tgt.className, action: JSON.stringify(action) }].slice(-6);
  if (action) {
    const art = ghost.innerHTML;
    const ok = act(G.run, action);
    if (params.has('debug')) window.__drops[window.__drops.length - 1].ok = ok;
    handleEvents(null, null);
    if (!ok) { sfx.nope(); returnGhost(ghost, d.b); }
    else ghost.remove();
    void art;
    render();
  } else returnGhost(ghost, d.b);
}
function returnGhost(ghost, home) {
  const p = pos(home);
  ghost.animate([{ transform: ghost.style.transform }, { transform: `translate(${p.x + p.w / 2 - 40}px, ${p.y + p.h / 2 - 46}px) scale(.8)` }], { duration: 200, easing: 'ease-in' }).onfinish = () => ghost.remove();
}
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);

function doAction(action, b) {
  const art = $('.item', b)?.innerHTML;
  const ok = act(G.run, action);
  if (!ok) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
  handleEvents(b, art);
  render();
}

function loop(now) {
  if (!G || G.paused) return;
  const dt = Math.min(0.1, (now - G.last) / 1000);
  G.last = now;
  step(G.run, dt);
  if (G.bot >= 0) {
    G.bot -= dt;
    if (G.bot <= 0) {
      const a = suggest(G.run);
      if (a) {
        let sel = `[data-a="${a.type}"]`; if (a.i != null) sel += `[data-i="${a.i}"]`; if (a.id) sel += `[data-id="${a.id}"]`;
        doAction(a, $(sel, G.el) || G.el); G.bot = 0.45;
      }
    }
  }
  handleEvents();
  render();
  if (G.run.over) { setTimeout(finishLevel, 700); return; }
  G.raf = requestAnimationFrame(loop);
}

function floatText(x, y, text, bad = false) {
  const f = h(`<div class="float ${bad ? 'bad' : ''}" style="left:${x}px;top:${y}px">${text}</div>`);
  G.el.append(f);
  setTimeout(() => f.remove(), 1350);
}

function handleEvents(src, art) {
  const run = G.run;
  for (const e of run.events) {
    switch (e.type) {
      case 'start': sfx.start(); break;
      case 'ready': sfx.ready(); break;
      case 'burnt': sfx.burnt(); if (run.cfg.challenge?.type === 'noburn') floatText(130, 300, 'Burnt!', true); break;
      case 'base': case 'top': {
        sfx.place();
        const p = G.refs.plates[e.plate];
        if (src && art) fly(art, src, p, { size: 60, dur: 280, arc: 30 });
        if (p) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
        break;
      }
      case 'bake': {
        sfx.place();
        if (src && art) fly(art, src, G.refs.slots.main[e.slot], { size: 70, dur: 320, arc: 30 });
        break;
      }
      case 'hold': sfx.place(); break;
      case 'serve': {
        sfx.serve();
        const seat = G.refs.seats[e.seat];
        if (src && art && seat) fly(art, src, $('.bubble', seat) || seat, { size: 70, dur: 420, arc: 80 });
        break;
      }
      case 'bin': sfx.bin(); break;
      case 'nope': sfx.nope(); break;
      case 'select': sfx.tap(); break;
      case 'arrive': if (e.vip || e.type === 'critic') sfx.bell(); break;
      case 'angry': sfx.angry(); floatText(SEAT_X[e.seat], 150, run.rush ? '💔' : 'Too slow!', true); break;
      case 'paid': {
        sfx.place();
        floatText(SEAT_X[e.seat], 140, e.gem ? '💎 +1 gem!' : e.coins >= 40 ? 'Amazing!' : 'Thanks!');
        if (e.combo > 1) {
          sfx.combo(e.combo);
          const c = h(`<div class="combo">COMBO x${e.combo}!</div>`);
          G.el.append(c); setTimeout(() => c.remove(), 1100);
        }
        break;
      }
      case 'collect': {
        sfx.coins();
        const pile = G.refs.piles[e.seat];
        floatText(SEAT_X[e.seat], 200, `+${e.coins}`);
        const n = Math.min(6, 2 + Math.floor(e.coins / 15));
        for (let k = 0; k < n; k++) setTimeout(() => { if (G) fly(coin(), pile, G.refs.coinIcon, { size: 34, dur: 550, arc: 60 }); }, k * 60);
        break;
      }
    }
  }
  run.events.length = 0;
}

function put(el, key, fn) {
  if (!el || G.cache.get(el) === key) return;
  G.cache.set(el, key);
  fn();
}

function render() {
  const { run, refs, r } = G;
  put(refs.coins, run.coins, () => { refs.coins.textContent = fmt(run.coins); });
  if (run.rush) {
    const l = RUSH_LIVES - run.lost;
    put(refs.lives, l, () => { refs.lives.innerHTML = Array.from({ length: RUSH_LIVES }, (_, i) => `<span class="${i < l ? '' : 'gone'}">❤️</span>`).join(''); });
    put(refs.cnt, run.served, () => { refs.cnt.textContent = run.served; });
  } else {
    const pct = Math.min(100, (run.coins / refs.max) * 100);
    put(refs.fill, Math.round(pct), () => { refs.fill.style.width = pct + '%'; });
    const marks = [run.cfg.target, run.cfg.star2, run.cfg.star3];
    refs.marks.forEach((m, i) => put(m, run.coins >= marks[i], () => { m.classList.toggle('on', run.coins >= marks[i]); if (run.coins >= marks[i] && !G.paused) sfx.ready(); }));
    const left = run.cfg.customers.length - run.next + run.seats.filter((c) => c && c.state === 'wait').length;
    put(refs.cnt, left, () => { refs.cnt.textContent = left; });
    if (refs.chbadge) { const ok = challengeOk(run); put(refs.chbadge, ok, () => refs.chbadge.classList.toggle('failed', !ok)); }
  }

  // customers
  const Dm = demand(run);
  run.seats.forEach((c, i) => {
    const seat = refs.seats[i];
    const fromR = i >= 2;
    put(seat, c ? `${c.id}` : 'x', () => {
      if (!c) { seat.innerHTML = ''; return; }
      c.look = c.look || customerLook(c.seed >>> 0);
      seat.innerHTML = `<div class="bubble"></div><div class="cust in ${fromR ? 'fromR' : ''} ${c.vip ? 'vip' : ''} t-${c.type}"><div class="body"></div></div>`;
    });
    if (!c) return;
    const bub = $('.bubble', seat), cust = $('.cust', seat), body = $('.body', seat);
    const ratio = Math.max(0, c.p / c.maxP);
    const mood = c.state === 'leave' ? (c.happy ? 'love' : 'mad') : ratio > 0.5 ? 'happy' : ratio > 0.25 ? 'ok' : 'mad';
    put(body, mood, () => { body.innerHTML = drawCustomer(c, mood); cust.classList.toggle('mad', mood === 'mad' && c.state === 'wait'); });
    put(bub, c.state === 'leave' ? 'gone' : c.done.join(), () => {
      if (c.state === 'leave') { bub.style.display = 'none'; cust.classList.add('out'); if (fromR) cust.classList.add('toR'); cust.classList.remove('mad'); return; }
      bub.className = `bubble n${Math.min(4, c.order.length)}`;
      const tag = c.type === 'critic' ? '<span class="ctag">📝 Critic</span>' : c.type === 'group' ? '<span class="ctag">👥 Group</span>' : c.vip ? '<span class="ctag vipt">👑 VIP</span>' : '';
      bub.innerHTML = tag + c.order.map((it, k) => `<span class="oi ${c.done[k] ? 'done' : ''}">${itemArt(r, it)}</span>`).join('') + '<div class="pat"><i></i></div>';
      seat.classList.toggle('vip', c.vip);
    });
    if (c.state === 'wait') {
      const bar = $('.pat i', bub);
      const q = Math.round(ratio * 100);
      put(bar, q, () => { bar.style.width = q + '%'; bar.style.background = ratio > 0.5 ? 'var(--good)' : ratio > 0.25 ? '#ffb020' : 'var(--bad)'; });
    }
  });
  run.piles.forEach((p, i) => {
    const el = refs.piles[i];
    put(el, p ? p.coins : 'x', () => { el.classList.toggle('hidden', !p); if (p) el.innerHTML = coinPile(Math.ceil(p.coins / 12)); });
  });

  // cooking stations
  const A = ART[r.id];
  const bake = r.main.feeds === 'bake';
  const slotRender = (kind, slots, cook, burn) => {
    slots.forEach((s, i) => {
      const b = refs.slots[kind][i];
      const warn = s.s === 'ready' && burn && s.t > burn * 0.55;
      const p = s.s === 'cook' ? s.t / cook : 0;
      const stg = s.s === 'cook' ? Math.min(9, Math.floor(p * 10)) : 0;
      put(b, s.s + warn, () => { b.className = `slot ${s.s}${warn ? ' warn' : ''}${kind === 'main' && bake ? ' oven' : ''}`; });
      put($('.item', b), s.s + stg + (s.tops ? s.tops.join() : ''), () => {
        const it = $('.item', b);
        if (kind === 'drink') it.innerHTML = svg(A.drink(s.s === 'cook' ? p : 0, s.s === 'ready'));
        else if (kind === 'main') it.innerHTML = bake && s.s === 'empty' ? '' : svg(A.main(s.s === 'empty' ? 'cook' : s.s, s.s === 'empty' ? 0 : p, s.tops));
        else it.innerHTML = svg(A.side(s.s === 'empty' ? 'cook' : s.s, s.s === 'empty' ? 0 : p));
      });
      let bar = 0, rc = '#ffb020';
      if (s.s === 'cook') bar = p;
      else if (s.s === 'ready' && burn) { bar = 1 - s.t / burn; rc = bar > 0.45 ? '#3cbf6a' : '#e9473f'; }
      put($('.ring', b), Math.round(bar * 50) + rc, () => { b.style.setProperty('--p', bar.toFixed(3)); b.style.setProperty('--rc', rc); });
    });
  };
  slotRender('main', run.main, run.st.main.cook, run.st.main.burn);
  slotRender('side', run.side, run.st.side.cook, run.st.side.burn);
  slotRender('drink', run.drink, run.st.drink.fill, 0);

  const wanted = new Set(Dm.map((d) => d.key));
  run.plates.forEach((p, i) => {
    const el = refs.plates[i];
    const k = plateKey(run, p);
    const match = !!(k && wanted.has(k));
    put(el, p ? `${p.tops.join()}|${run.sel === i}|${match}` : 'x', () => {
      el.className = `plate${p ? '' : ' empty'}${run.sel === i && p ? ' sel' : ''}${match ? (bake ? ' match bakeme' : ' match') : ''}`;
      $('.item', el).innerHTML = p ? (bake ? svg(A.main('cook', 0, p.tops)) : productArt(r, p.tops)) : '';
    });
  });
  run.hold.forEach((hld, i) => {
    const el = refs.holds[i];
    put(el, hld || 'x', () => { el.className = 'hslot' + (hld ? ' full' : ''); $('.item', el).innerHTML = hld ? svg(A.sideItem()) : ''; });
  });
  put(refs.trash, run.trash, () => { refs.trash.classList.toggle('on', run.trash); refs.trash.innerHTML = bin(run.trash); G.el.classList.toggle('trashing', run.trash); });

  if (G.tutor) tutorTick();
}

function hintText(a) {
  const r = G.r, run = G.run;
  switch (a.type) {
    case 'collect': return 'Tap the coins to collect them';
    case 'base': return r.main.feeds === 'bake' ? 'Tap the dough to put it on a plate' : `Tap the ${r.board.base.name.toLowerCase()}s to put one on a plate`;
    case 'main': {
      const s = run.main[a.i];
      if (s.s === 'empty') return `Tap the ${r.main.name.toLowerCase()} to start cooking`;
      if (s.s === 'burnt') return 'Burnt! Tap it to throw it away';
      if (run.trash) return 'Tap it to throw it away before it burns';
      if (r.main.feeds === 'bake') return 'Baked! Tap it (or drag it) to serve';
      return r.main.feeds === 'base' ? `Ready! Tap it to put it on a plate` : `Cooked! Tap it, or drag it onto a bun`;
    }
    case 'top': return `Add ${r.board.toppings.find((t) => t.id === a.id).name.toLowerCase()}: look at the order bubble`;
    case 'plate': {
      const k = plateKey(run, run.plates[a.i]);
      if (k && demand(run).some((d) => d.key === k)) return r.main.feeds === 'bake' ? 'Ready to bake! Tap the plate to slide it into the oven' : 'Order ready! Tap it, or drag it to the customer';
      return 'Tap a plate to choose where toppings go';
    }
    case 'side': return run.side[a.i].s === 'empty' ? `Start the ${r.side.name.toLowerCase()}` : run.side[a.i].s === 'burnt' || run.trash ? 'Tap to throw it away' : `Tap to serve the ${r.side.itemName.toLowerCase()}`;
    case 'hold': return 'Serve it from the warmer';
    case 'drink': return run.drink[a.i].s === 'empty' ? `Tap the ${r.drink.name.toLowerCase()} machine to make one` : `Tap the ${r.drink.itemName.toLowerCase()} to serve it`;
    case 'trash': return run.trash ? 'Tap the bin again to cancel' : 'Tap the bin, then the food to throw away';
  }
  return '';
}
function tutorTick() {
  const now = performance.now();
  if (now - G.hintT < 250) return;
  G.hintT = now;
  const a = G.paused ? null : suggest(G.run);
  if (!a) { G.pointer.classList.add('hidden'); G.hint.classList.add('hidden'); return; }
  let sel = `[data-a="${a.type}"]`;
  if (a.i != null) sel += `[data-i="${a.i}"]`;
  if (a.id) sel += `[data-id="${a.id}"]`;
  const t = $(sel, G.el);
  if (!t) return;
  const p = pos(t);
  G.pointer.classList.remove('hidden'); G.pointer.dataset.target = sel;
  G.pointer.style.left = p.x + p.w / 2 - 14 + 'px';
  G.pointer.style.top = p.y + p.h / 2 - 12 + 'px';
  G.hint.classList.remove('hidden');
  G.hint.textContent = hintText(a);
}

function pauseGame() {
  if (!G || G.paused || G.run.over) return;
  G.paused = true;
  cancelAnimationFrame(G.raf);
  stopMusic();
  const card = modal(`<h2>Paused</h2>
    <div class="btns" style="flex-direction:column;align-items:stretch">
      <button class="btn green" data-go="resume">▶ Resume</button>
      <button class="btn small" data-go="restart">↻ Restart</button>
      <button class="btn ghost small" data-go="quit">Quit to menu</button>
    </div>`, { onClose: resume });
  bind(card, {
    resume: () => closeModal(),
    restart: () => { $('#modal')._onClose = null; closeModal(); startLevel(G.run.rid, G.run.n); },
    quit: () => { $('#modal')._onClose = null; closeModal(); G = null; openLevels(curRest); },
  });
}
function resume() {
  if (!G || !G.paused || G.run.over) return;
  G.paused = false; G.last = performance.now(); startMusic();
  G.raf = requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && current === 'game') pauseGame(); });

function finishLevel() {
  if (!G) return;
  stopMusic();
  const { run } = G;
  const res = run.result;
  const rs = S.rest[run.rid];
  let gems = res.critics;
  let newBest = false;
  if (res.rush) {
    if (res.served > (rs.rushBest || 0)) { rs.rushBest = res.served; newBest = true; gems += 1; }
  } else {
    const prevStars = rs.stars[run.n - 1];
    if (res.stars === 3 && prevStars < 3) gems += 1;
    if (res.stars > prevStars) rs.stars[run.n - 1] = res.stars;
    res.firstWin = res.win && prevStars === 0;
  }
  S.coins += res.coins; S.gems += gems;
  const s = S.stats;
  s.served += res.served; s.lost += res.lost; s.vip += res.vip; s.earned += res.coins; s.played++; s.critics = (s.critics || 0) + res.critics;
  s.bestCombo = Math.max(s.bestCombo, res.bestCombo);
  if (res.win && !res.rush) { s.won++; if (res.lost === 0 && res.total >= 10) s.flawless++; }
  const xp = res.served * 3 + (res.rush ? 10 : res.win ? 20 + res.stars * 10 : 5);
  const ups = addXP(xp);
  save();
  const hasNext = !res.rush && run.n < LEVELS_PER;
  res.win ? sfx.win() : sfx.lose();
  const ch = res.challenge;
  const card = modal(`
    <h2>${res.rush ? (newBest ? '🏆 New record!' : 'Rush over!') : res.win ? ['', 'Level complete!', 'Great job!', 'Perfect service!'][res.stars] : 'So close!'}</h2>
    ${res.rush ? `<div class="res-coins">😋 ${res.served} served</div>` : `<div class="res-stars">${[1, 2, 3].map(() => `<span>${STAR()}</span>`).join('')}</div>`}
    <div class="res-coins">+${fmt(res.coins)} ${COIN}${gems ? `<span class="resgem">+${gems} ${GEM}</span>` : ''}</div>
    ${ch ? `<div class="chline ${res.challengeOk ? 'ok' : 'bad'}">${res.challengeOk ? '✅' : '❌'} ${chText(ch)}</div>` : ''}
    ${!res.win && !res.rush ? `<p>${!res.challengeOk ? 'The challenge was missed.' : `The goal was ${fmt(run.cfg.target)}.`} You keep the coins: upgrade, grab a booster and try again!</p>` : ''}
    <div class="res-grid">
      <div>Served<b>${res.served}${res.rush ? '' : '/' + res.total}</b></div>
      <div>Best combo<b>x${res.bestCombo}</b></div>
      <div>Chef XP<b>+${xp}</b></div>
    </div>
    ${ups.length ? `<div class="levelup">🎉 Chef level ${ups[ups.length - 1].level}! +${fmt(ups.reduce((a, u) => a + u.coins, 0))} ${COIN} +${ups.reduce((a, u) => a + u.gems, 0)} ${GEM}</div>` : ''}
    <div class="btns">
      <button class="btn ghost small" data-go="menu">☰ Menu</button>
      <button class="btn small" data-go="retry">↻ ${res.rush ? 'Again' : 'Retry'}</button>
      ${!res.win ? `<button class="btn blue small" data-go="shop">🛠️ Upgrades</button>` : ''}
      ${res.win && hasNext ? `<button class="btn green small" data-go="next">Next ▶</button>` : ''}
    </div>`, { dismiss: false });
  card.querySelectorAll('.res-stars span').forEach((sp, i) => setTimeout(() => { if (i < res.stars) { sp.classList.add('on'); sfx.ready(); } }, 350 + i * 380));
  if (ups.length) setTimeout(() => sfx.win(), 1500);
  bind(card, {
    menu: () => { closeModal(); G = null; openLevels(curRest); },
    retry: () => { closeModal(); preLevel(run.rid, run.n); },
    next: () => { closeModal(); preLevel(run.rid, run.n + 1); },
    shop: () => { closeModal(); G = null; openShop(run.rid); },
  });
  setTimeout(announceAchievements, 1600);
  if (res.firstWin && run.n === LEVELS_PER) setTimeout(() => toast(`🏆 You finished every level at ${run.r.name}!`), 2100);
  const nxt = RESTAURANTS.find((x) => x.unlock?.prev === run.rid);
  if (nxt && !S.rest[nxt.id].open && res.firstWin && levelsWon(run.rid) === nxt.unlock.level) {
    setTimeout(() => toast(`🔓 ${nxt.name} can now be opened on the map!`), 2500);
  }
}

// ============================ WHEEL / ACHIEVEMENTS / SETTINGS / DAILY ============================
function openWheel() {
  const avail = wheelAvailable();
  const card = modal(`
    <h2>🎡 Lucky Wheel</h2>
    <p>${avail ? 'One free spin every day!' : 'Come back tomorrow for another free spin.'}</p>
    <div class="wheelbox"><div class="wptr">▼</div><div class="wheel">${wheelArt(WHEEL)}</div></div>
    <div class="btns"><button class="btn green" data-go="spin" ${avail ? '' : 'disabled'}>Spin!</button></div><button class="xclose" data-go="close">✕</button>`);
  bind(card, {
    close: closeModal,
    spin: (b) => {
      if (!wheelAvailable()) return;
      b.disabled = true;
      S.wheel.last = today(); save();
      const total = WHEEL.reduce((a, w) => a + w[3], 0);
      let roll = Math.random() * total, idx = 0;
      for (; idx < WHEEL.length; idx++) { roll -= WHEEL[idx][3]; if (roll <= 0) break; }
      idx = Math.min(idx, WHEEL.length - 1);
      const seg = 360 / WHEEL.length;
      const deg = 360 * 6 - (idx + 0.5) * seg;
      const wl = $('.wheel', card);
      wl.style.transition = 'transform 4s cubic-bezier(.15,.9,.2,1)';
      wl.style.transform = `rotate(${deg}deg)`;
      let ticks = 0; const tk = setInterval(() => { sfx.tap(); if (++ticks > 20) clearInterval(tk); }, 160);
      setTimeout(() => {
        const [label, kind, amount] = WHEEL[idx];
        if (kind === 'gems') S.gems += amount; else S.coins += amount;
        save(); sfx.win();
        toast(`🎉 You won ${label} ${kind}!`);
        if (current === 'map') setTimeout(() => { closeModal(); openMap(); }, 900);
      }, 4200);
    },
  });
}
function openAchievements() {
  const got = ACHIEVEMENTS.filter((a) => S.ach[a.id]).length;
  const s = S.stats;
  const card = modal(`
    <h2>🏆 Awards</h2>
    <p>${got} of ${ACHIEVEMENTS.length} unlocked · Chef level ${S.player.level}</p>
    <div class="res-grid" style="grid-template-columns:repeat(4,1fr)">
      <div>Served<b>${fmt(s.served)}</b></div><div>Coins earned<b>${fmt(s.earned)}</b></div>
      <div>Best combo<b>x${s.bestCombo}</b></div><div>Stars<b>${totalStars()}/${MAX_STARS}</b></div>
    </div>
    <div class="achlist">${ACHIEVEMENTS.map((a) => `<div class="ach ${S.ach[a.id] ? '' : 'off'}"><div class="ai">${a.icon}</div>
      <div style="flex:1"><h4>${a.name}</h4><small>${a.desc} · ${S.ach[a.id] ? '✔ done' : `+${fmt(a.reward)} coins${a.gems ? `, +${a.gems} gems` : ''}`}</small></div></div>`).join('')}</div>
    <div class="btns"><button class="btn small" data-go="close">Close</button></div>`, { wide: true });
  bind(card, { close: closeModal });
}
function openSettings() {
  const card = modal(`
    <h2>⚙️ Settings</h2>
    <div class="setrow">🔊 Sound effects <button class="toggle ${S.settings.sound ? 'on' : ''}" data-go="sound"></button></div>
    <div class="setrow">🎵 Music <button class="toggle ${S.settings.music ? 'on' : ''}" data-go="music"></button></div>
    <div class="setrow">👆 Helper hints (first levels) <button class="toggle ${S.settings.tips ? 'on' : ''}" data-go="tips"></button></div>
    <div class="btns">
      <button class="btn blue small" data-go="how">❓ How to play</button>
      <button class="btn blue small" data-go="install">📲 Install on iPhone</button>
      <button class="btn small" data-go="backup">💾 Back up</button>
      <button class="btn small" data-go="restore">📥 Restore</button>
      <button class="btn ghost small" data-go="reset" style="color:var(--bad)">Start over</button>
      <button class="btn green small" data-go="close">Done</button>
    </div>`, { onClose: () => current === 'title' && renderTitle(), wide: true });
  bind(card, {
    sound: (b) => { S.settings.sound = !S.settings.sound; setSound(S.settings.sound); b.classList.toggle('on'); save(); },
    music: (b) => { S.settings.music = !S.settings.music; setMusic(S.settings.music); b.classList.toggle('on'); save(); },
    tips: (b) => { S.settings.tips = !S.settings.tips; b.classList.toggle('on'); save(); },
    how: openHowTo, install: openInstall, backup: openBackup, restore: openRestore,
    reset: () => {
      const c = modal(`<h2>Start over?</h2><p>This deletes all coins, gems, stars and upgrades on this device. Make a backup first if you might want them back.</p>
        <div class="btns"><button class="btn ghost small" data-go="no">Keep my progress</button><button class="btn small" data-go="yes" style="background:var(--bad);color:#fff">Delete everything</button></div>`);
      bind(c, { no: openSettings, yes: () => { reset(); closeModal(); renderTitle(); show('title'); toast('Fresh start! 🍳'); } });
    },
    close: closeModal,
  });
}
function openHowTo() {
  const card = modal(`
    <h2>How to play</h2>
    <ol class="steps">
      <li>Customers show their order in a bubble. Serve everything before their patience bar runs out.</li>
      <li>Tap a cooker to start cooking. When it's ready, tap it, or <b>drag it</b> onto a plate. Don't let it burn!</li>
      <li>Tap ingredients to add them, or drag them onto the exact plate you want.</li>
      <li>A plate with a green ✔ matches an order: tap it, or drag it to a customer. At the pizza place, finished pizzas go into the oven first.</li>
      <li>Happy customers leave coins on the counter: tap them to collect.</li>
      <li>Wrong food or about to burn? Drag it to the bin, or tap the bin and then the food.</li>
      <li>Fast serving builds <b>combos</b>. 👑 VIPs pay double, 📝 critics give gems.</li>
      <li>Spend gems on boosters, spin the wheel daily, and try 🔥 Rush mode after level 10.</li>
    </ol>
    <div class="btns"><button class="btn green small" data-go="ok">Got it!</button></div>`, { wide: true });
  bind(card, { ok: closeModal });
}
function openInstall() {
  const card = modal(`
    <h2>📲 Install on iPhone</h2>
    <ol class="steps">
      <li>Open this game in <b>Safari</b>.</li>
      <li>Tap <b>Share</b> (the square with an arrow), then <b>Add to Home Screen</b> → <b>Add</b>.</li>
      <li>Open it from the new icon. It runs full-screen and works <b>offline</b>.</li>
      <li>Hold the phone sideways. With rotation lock on, it still plays sideways.</li>
    </ol>
    <p>Progress is stored in the app. If you delete the icon, it goes too, so back up now and then.</p>
    <p style="font-size:14px">${standalone ? '✅ You are playing the installed app.' : 'ℹ️ You are playing in the browser right now.'}</p>
    <div class="btns"><button class="btn green small" data-go="ok">OK</button></div>`, { wide: true });
  bind(card, { ok: closeModal });
}
function openBackup() {
  const code = exportCode();
  const card = modal(`
    <h2>💾 Backup code</h2>
    <p>Copy this code and keep it safe, for example in Notes. Paste it back in with “Restore”.</p>
    <textarea readonly>${code}</textarea>
    <div class="btns"><button class="btn green small" data-go="copy">📋 Copy code</button><button class="btn ghost small" data-go="ok">Close</button></div>`, { wide: true });
  bind(card, {
    copy: async () => {
      try { await navigator.clipboard.writeText(code); toast('Copied! Paste it into Notes ✅'); }
      catch { const t = $('textarea', card); t.focus(); t.select(); toast('Select the code and tap Copy'); }
    },
    ok: closeModal,
  });
}
function openRestore() {
  const card = modal(`
    <h2>📥 Restore</h2>
    <p>Paste a backup code. It replaces the progress on this device.</p>
    <textarea placeholder="SNS1-..."></textarea>
    <div class="btns"><button class="btn green small" data-go="go">Restore</button><button class="btn ghost small" data-go="ok">Cancel</button></div>`, { wide: true });
  bind(card, {
    go: () => {
      try {
        importCode($('textarea', card).value);
        setSound(S.settings.sound); setMusic(S.settings.music);
        closeModal(); renderTitle(); show('title'); toast('Progress restored ✅');
      } catch (err) { toast('❌ ' + err.message); }
    },
    ok: closeModal,
  });
}
function checkDaily() {
  const d = dailyAvailable();
  if (!d) return;
  const amount = DAILY[d.day];
  const gemsToday = d.day === 6 ? 3 : 0;
  const card = modal(`
    <h2>Daily reward!</h2>
    <div class="big">${coin()}</div>
    <div class="daily-row">${DAILY.map((v, i) => `<div class="${i < d.day ? 'done' : i === d.day ? 'today' : ''}">Day ${i + 1}<br>${v}${i === 6 ? '<br>+3 💎' : ''}</div>`).join('')}</div>
    <p>Come back every day for bigger rewards.</p>
    <div class="btns"><button class="btn green" data-go="claim">Claim ${amount} ${COIN}${gemsToday ? ` +${gemsToday} ${GEM}` : ''}</button></div>`, { dismiss: false, wide: true });
  bind(card, {
    claim: () => {
      S.coins += amount; S.gems += gemsToday; S.daily = { last: today(), streak: d.streak + 1 }; save();
      sfx.coins(); closeModal(); renderTitle();
    },
  });
}

// ============================ BOOT ============================
renderTitle();
show('title');
const dev = params.get('level');
const scr = params.get('screen');
if (params.has('unlockall')) { for (const r of RESTAURANTS) S.rest[r.id].open = true; }
if (params.has('rich')) { S.coins = 99999; S.gems = 99; }
if (scr === 'map') openMap(); else if (scr === 'shop') openShop(params.get('r') || 'burger'); else if (scr === 'levels') openLevels(params.get('r') || 'burger');
else if (scr === 'wheel') { openMap(); openWheel(); }
if (dev) {
  const [rid, n] = dev.split('-');
  if (getRest(rid)) startLevel(rid, n === 'rush' ? 'rush' : +n || 1, (params.get('boost') || '').split(',').filter(Boolean));
  if (params.has('pre')) preLevel(rid, n === 'rush' ? 'rush' : +n || 1);
} else if (!S.seenIntro && !scr) {
  S.seenIntro = true; save();
  const card = modal(`<h2>Welcome, chef! 👩‍🍳</h2>
    <div style="display:flex;justify-content:center;gap:6px;height:80px">${RESTAURANTS.slice(0, 8).map((r) => `<div style="width:56px">${showcase(r)}</div>`).join('')}</div>
    <p>Run eight restaurants, keep the customers happy, and build a food empire. Here are 5 gems to start! 💎</p>
    <div class="btns"><button class="btn green" data-go="go">Let's go!</button></div>`, { onClose: checkDaily });
  bind(card, { go: closeModal });
} else if (!scr) checkDaily();

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !params.has('nosw')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // A new version took over: reload once so every file comes from the same version (never mid-level).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || window.__reloaded) return;
    const go = () => { window.__reloaded = true; location.reload(); };
    if (current !== 'game') go(); else document.addEventListener('visibilitychange', () => document.hidden && go(), { once: true });
  });
}
