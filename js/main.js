import { RESTAURANTS, LEVELS_PER, UPGRADES, ACHIEVEMENTS, DAILY, getRest, levelConfig, upgradeCost } from './data.js';
import { createRun, step, act, suggest, demand, plateKey } from './core.js';
import { S, load, save, reset, totalStars, restStars, levelsWon, exportCode, importCode, checkAchievements, dailyAvailable, today } from './save.js';
import { sfx, unlock, setSound, setMusic, startMusic, stopMusic } from './audio.js';
import { ART, DEFS, EXTRA_DEFS, svg, coin, star, customer, customerLook, hashStr, plate as plateArt, bin, plant, tipjar, applianceMain, applianceSide, applianceDrink, nozzle, servingBoard, warmer, binPan } from './art.js';

const $ = (sel, el = document) => el.querySelector(sel);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const params = new URLSearchParams(location.search);
const W = 1000, H = 480;
const SEAT_X = [268, 450, 632, 814];

const COIN = `<span class="ic">${coin()}</span>`;
const STAR = (on = true) => star(on);

load();
setSound(S.settings.sound);
setMusic(S.settings.music);
document.body.insertAdjacentHTML('afterbegin', DEFS + EXTRA_DEFS);

let current = 'title';
let curRest = 'burger';

// ---------- stage scaling: landscape always; rotated 90° when the phone is held upright ----------
const app = $('#app'), stage = $('#stage');
function fit() {
  const cs = getComputedStyle(app);
  const aw = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const portrait = ah > aw * 1.05;
  const s = portrait ? Math.min(ah / W, aw / H) : Math.min(aw / W, ah / H);
  const ox = (parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / 2;
  const oy = (parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / 2;
  stage.style.transform = `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px)) ${portrait ? 'rotate(90deg) ' : ''}scale(${s})`;
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 200));
fit();

// Audio needs a gesture on iOS.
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
function bind(root, map) {
  root.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); map[el.dataset.go]?.(el, e); });
  });
}
function announceAchievements() {
  for (const a of checkAchievements()) {
    sfx.bell();
    toast(`${a.icon} Achievement: <b>${a.name}</b> +${fmt(a.reward)} coins`);
  }
}
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const coinChip = () => `<span class="chip">${COIN} ${fmt(S.coins)}</span>`;

// Art helpers
const productArt = (r, tops) => svg(ART[r.id].product(tops));
const itemArt = (r, it) => (it.k === 's' ? svg(ART[r.id].sideItem()) : it.k === 'd' ? svg(ART[r.id].drink(1, true)) : productArt(r, it.tops));
const ingArt = (r, id) => svg((ART[r.id].ing[id] || (() => ''))());
function showcase(r) { // a nice fully-topped product for menus
  const opt = r.board.toppings.map((t) => t.id);
  const pick = { burger: ['patty', 'cheese', 'lettuce', 'tomato'], bakery: ['straw', 'choco', 'cherry', 'candy'], pizza: ['mush', 'olive', 'pepper', 'bacon'], sushi: ['salmon', 'avo', 'cuke', 'shrimp'] }[r.id] || opt;
  return productArt(r, pick);
}

// ============================ TITLE ============================
function renderTitle() {
  const el = $('#scr-title');
  const foods = [
    [RESTAURANTS[0], 150, 150, 0], [RESTAURANTS[1], 10, 120, .4], [RESTAURANTS[2], 280, 110, .8], [RESTAURANTS[3], 140, 20, 1.2],
  ];
  el.innerHTML = `
    <div class="sunburst"></div>
    <div class="t-top"><span class="chip">${COIN} ${fmt(S.coins)}</span><span class="chip"><span class="ic">${STAR()}</span> ${totalStars()}/${RESTAURANTS.length * LEVELS_PER * 3}</span></div>
    <div class="t-logo"><h1>Sizzle <span>&</span><br>Serve</h1><p>Cook fast. Serve faster. Build a food empire!</p></div>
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

// ============================ MAP ============================
function canUnlock(r) {
  if (!r.unlock) return true;
  return levelsWon(r.unlock.prev) >= r.unlock.level && S.coins >= r.unlock.cost;
}
function openMap() {
  const el = $('#scr-map');
  el.innerHTML = `
    <div class="cloud" style="top:40px;animation-delay:-8s"></div><div class="cloud" style="top:90px;animation-delay:-26s;transform:scale(.7)"></div>
    <div class="street"></div>
    <div class="title-bar"><button class="iconbtn" data-go="back">◀</button><h2>Choose a restaurant</h2>${coinChip()}</div>
    <div class="shops">${RESTAURANTS.map((r) => {
      const open = S.rest[r.id].open;
      let info = '';
      if (!open) {
        const prev = getRest(r.unlock.prev);
        const need = Math.max(0, r.unlock.level - levelsWon(prev.id));
        info = need
          ? `<div class="lockinfo">🔒 Win ${need} more level${need > 1 ? 's' : ''} at ${prev.name}</div>`
          : `<button class="btn green small unlockbtn" data-go="unlock" data-id="${r.id}" ${S.coins < r.unlock.cost ? 'disabled' : ''}>Open · ${fmt(r.unlock.cost)}</button>`;
        if (need) info += `<div class="lockinfo" style="margin-top:4px">Then ${fmt(r.unlock.cost)} coins</div>`;
      }
      return `<button class="shopfront ${open ? '' : 'locked'}" data-go="${open ? 'rest' : 'lockedrest'}" data-id="${r.id}" style="--ra:${r.theme.b};--rw:${r.theme.wall}">
        <div class="awning"></div>
        <div class="sign">${r.name}<small>${r.tag}</small></div>
        <div class="window"><div class="food">${showcase(r)}</div></div>
        ${open ? `<div class="meta"><span><span class="ic">${STAR()}</span>${restStars(r.id)}/${LEVELS_PER * 3}</span><span>🏁 ${levelsWon(r.id)}/${LEVELS_PER}</span></div>` : info}
      </button>`;
    }).join('')}</div>`;
  bind(el, {
    back: () => { renderTitle(); show('title'); },
    rest: (b) => openLevels(b.dataset.id),
    lockedrest: () => sfx.nope(),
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
function openLevels(rid) {
  curRest = rid;
  const r = getRest(rid);
  const el = $('#scr-levels');
  theme(el, r);
  const st = S.rest[rid].stars;
  const firstOpen = st.findIndex((s) => s === 0);
  el.innerHTML = `
    <div class="sunburst" style="opacity:.6"></div>
    <div class="title-bar"><button class="iconbtn" data-go="back">◀</button><h2>${r.name}</h2>${coinChip()}</div>
    <div class="lv-grid">${st.map((s, i) => {
      const locked = i > 0 && st[i - 1] === 0;
      return `<button class="lv ${locked ? 'locked' : ''} ${i === firstOpen ? 'current' : ''}" data-go="${locked ? 'locked' : 'lv'}" data-n="${i + 1}">
        ${locked ? '🔒' : i + 1}${locked ? '' : `<span class="st">${[1, 2, 3].map((k) => STAR(s >= k)).join('')}</span>`}</button>`;
    }).join('')}</div>
    <div class="lv-foot">
      <span class="chip"><span class="ic">${STAR()}</span> ${restStars(rid)}/${LEVELS_PER * 3}</span>
      <button class="btn" data-go="shop">🛠️ Kitchen upgrades</button>
      ${firstOpen >= 0 ? `<button class="btn green" data-go="play">▶ Play level ${firstOpen + 1}</button>` : ''}
    </div>`;
  bind(el, {
    back: openMap,
    shop: () => openShop(rid),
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
    <div class="title-bar"><button class="iconbtn" data-go="back">◀</button><h2>Kitchen upgrades</h2>${coinChip()}</div>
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
    if (u.key === 'decor') return `Patience ${pct(cur.patience)}`;
    if (u.key === 'tips') return `Tips ${pct(cur.tips)}`;
    return `${cur.slots} slots, top speed`;
  }
  const bits = [];
  if ('slots' in nxt && nxt.slots > cur.slots) bits.push(`${cur.slots} → ${nxt.slots} slots`);
  if ('speed' in nxt && nxt.speed < cur.speed) bits.push(`${Math.round((1 - nxt.speed / cur.speed) * 100)}% faster`);
  if ('burn' in nxt && nxt.burn > cur.burn) bits.push('burns later');
  if ('plates' in nxt) bits.push(`${cur.plates} → ${nxt.plates} plates`);
  if ('patience' in nxt) bits.push(`Customers wait longer (${pct(nxt.patience)})`);
  if ('tips' in nxt) bits.push(`Bigger tips (${pct(nxt.tips)})`);
  return bits.join(' · ') || u.desc;
}

// ============================ LEVEL INTRO ============================
function newThings(rid, n) {
  const r = getRest(rid);
  const c = levelConfig(rid, n);
  const p = n > 1 ? levelConfig(rid, n - 1) : { tops: [], side: false, drink: false, customers: [] };
  const out = [];
  if (n === 1) out.push([productArt(r, r.board.required), r.board.name]);
  for (const t of c.tops) if (!p.tops.includes(t)) out.push([ingArt(r, t), r.board.toppings.find((x) => x.id === t).name]);
  if (c.drink && !p.drink) out.push([svg(ART[rid].drink(1, true)), r.drink.itemName]);
  if (c.side && !p.side) out.push([svg(ART[rid].sideItem()), r.side.itemName]);
  if (c.customers.some((x) => x.vip) && !p.customers.some((x) => x.vip)) out.push(['<span style="font-size:28px">👑</span>', 'VIPs pay double!']);
  return out;
}
function preLevel(rid, n) {
  const c = levelConfig(rid, n);
  const news = newThings(rid, n);
  const best = S.rest[rid].stars[n - 1];
  const card = modal(`
    <h2>Level ${n}</h2>
    <div class="res-stars" style="height:50px">${[1, 2, 3].map((k) => `<span class="${best >= k ? 'on' : ''}" style="width:50px;height:50px">${STAR(best >= k)}</span>`).join('')}</div>
    <div class="goal-box">Goal: ${COIN} ${fmt(c.target)}
      <div class="goal-lines"><span>${STAR()} ${fmt(c.target)}</span><span>${STAR()}${STAR()} ${fmt(c.star2)}</span><span>${STAR()}${STAR()}${STAR()} ${fmt(c.star3)}</span></div>
    </div>
    <p>👥 ${c.customers.length} hungry customers are on their way.</p>
    ${news.length ? `<div class="newstuff">New: ${news.map(([a, t]) => `<span>${a}${t}</span>`).join('')}</div>` : ''}
    <div class="btns"><button class="btn green" data-go="go" style="font-size:26px">Let's cook! 🔥</button></div>`);
  bind(card, { go: () => { closeModal(); startLevel(rid, n); } });
}

// ============================ GAME ============================
let G = null;

function pos(el) { // position inside the (untransformed) stage
  let x = 0, y = 0, e = el;
  while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function wallHTML(r, run) {
  const rows = [[productArt(r, r.board.required.length ? r.board.required : []), r.board.name.replace(' Board', '').replace('Decorating', 'Cupcakes').replace('Toppings', 'Pizza').replace('Sushi Bar', 'Sushi')]];
  if (run.side.length) rows.push([svg(ART[r.id].sideItem()), r.side.itemName]);
  if (run.drink.length) rows.push([svg(ART[r.id].drink(1, true)), r.drink.itemName]);
  return `<div class="wall"><div class="pattern"></div><div class="wainscot"></div>
    <div class="menuboard"><h5>MENU</h5>${rows.map(([a, t]) => `<div class="mi">${a}${t}</div>`).join('')}</div>
    <div class="win" style="left:862px"><div class="cloud" style="animation-duration:30s"></div></div></div>`;
}

function slotHTML(kind, i) {
  return `<button class="slot empty" data-a="${kind}" data-i="${i}"><div class="pad"></div><div class="item"></div><div class="ring"><i></i></div></button>`;
}

function startLevel(rid, n) {
  const r = getRest(rid);
  curRest = rid;
  const run = createRun(rid, n, S.rest[rid].upg);
  const el = $('#scr-game');
  theme(el, r);
  el.classList.remove('trashing');
  const topSrc = r.board.toppings.filter((t) => !t.fromMain && run.cfg.tops.includes(t.id));
  el.innerHTML = `
    ${wallHTML(r, run)}
    <div class="hud">
      <button class="iconbtn" data-a="pause">❚❚</button>
      <div class="goal"><div class="bar"><div class="fill"></div></div>
        <span class="mk" data-m="1">${STAR()}</span><span class="mk" data-m="2">${STAR()}</span><span class="mk" data-m="3">${STAR()}</span></div>
      <div class="coins">${COIN}<span class="g-coins">0</span></div>
      <div class="left">👥 <span class="g-cnt"></span></div>
    </div>
    ${run.seats.map((_, i) => `<div class="seat" data-seat="${i}" style="left:${SEAT_X[i]}px"></div>`).join('')}
    <div class="counter"></div>
    <div class="kitchen"></div>
    <div class="station st-main n${run.main.length}"><div class="app">${applianceMain(r.id)}</div>${run.main.map((_, i) => slotHTML('main', i)).join('')}</div>
    <div class="station board"><div class="app">${servingBoard()}</div>${run.plates.map((_, i) => `<button class="plate empty" data-a="plate" data-i="${i}"><div class="pl">${plateArt()}</div><div class="item"></div></button>`).join('')}</div>
    <div class="bins">
      ${r.board.base ? `<button class="binb base" data-a="base"><div class="item hide">${ingArt(r, 'bun')}</div>${binPan(ingArt(r, 'bun'))}</button>` : ''}
      ${topSrc.map((t) => `<button class="binb" data-a="top" data-id="${t.id}"><div class="item hide">${ingArt(r, t.id)}</div>${binPan(ingArt(r, t.id))}</button>`).join('')}
    </div>
    ${run.side.length ? `<div class="station st-side n${run.side.length}"><div class="app">${applianceSide(r.id)}</div>${run.side.map((_, i) => slotHTML('side', i)).join('')}</div>
      <div class="station st-hold"><div class="app">${warmer()}</div>${run.hold.map((_, i) => `<button class="hslot" data-a="hold" data-i="${i}"><div class="item"></div></button>`).join('')}</div>` : ''}
    ${run.drink.length ? `<div class="station st-drink n${run.drink.length}"><div class="app">${applianceDrink(r.id)}</div><div class="nozzles">${run.drink.map(() => `<span>${nozzle()}</span>`).join('')}</div>${run.drink.map((_, i) => slotHTML('drink', i)).join('')}</div>` : ''}
    <button class="trash" data-a="trash">${bin(false)}</button>`;
  const refs = {
    coins: $('.g-coins', el), fill: $('.goal .fill', el), marks: [...el.querySelectorAll('.mk')], cnt: $('.g-cnt', el), coinIcon: $('.hud .coins', el),
    seats: [...el.querySelectorAll('.seat')], plates: [...el.querySelectorAll('.plate')], holds: [...el.querySelectorAll('.hslot')],
    trash: $('.trash', el),
    slots: { main: [...el.querySelectorAll('[data-a="main"]')], side: [...el.querySelectorAll('[data-a="side"]')], drink: [...el.querySelectorAll('[data-a="drink"]')] },
  };
  const max = run.cfg.star3 * 1.06;
  [run.cfg.target, run.cfg.star2, run.cfg.star3].forEach((v, i) => { refs.marks[i].style.left = (v / max) * 100 + '%'; });
  refs.max = max;

  const tutor = S.settings.tips && (n <= 2 || params.has('tutor'));
  if (G) cancelAnimationFrame(G.raf);
  G = { run, el, refs, r, raf: 0, last: 0, paused: true, tutor, cache: new Map(), hintT: 0, bot: params.has('bot') ? 0 : -1, moods: [] };
  if (tutor) {
    G.pointer = h('<div class="pointer hidden">👆</div>'); G.hint = h('<div class="hint hidden"></div>');
    el.append(G.pointer, G.hint);
  }
  el.onpointerdown = onGameTap;
  show('game');
  if (params.has('sim')) { // testing: fast-forward N seconds with the helper playing, then freeze
    let t = +params.get('sim') || 20, cd = 0;
    while (t > 0 && !run.over) {
      step(run, 0.05); t -= 0.05; cd -= 0.05; run.events.length = 0;
      if (cd <= 0) { const a = suggest(run); if (a) { act(run, a); cd = 0.6; } }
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

function fly(html, from, to, { size = 64, dur = 360, arc = 50 } = {}) {
  if (!html || !from || !to) return;
  const d = h(`<div class="fly" style="left:0;top:0;width:${size}px;height:${size}px">${html}</div>`);
  G.el.append(d);
  const a = pos(from), b = pos(to);
  const x0 = a.x + a.w / 2 - size / 2, y0 = a.y + a.h / 2 - size / 2;
  const x1 = b.x + b.w / 2 - size / 2, y1 = b.y + b.h / 2 - size / 2;
  const anim = d.animate([
    { transform: `translate(${x0}px,${y0}px) scale(1)` },
    { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - arc}px) scale(1.15)`, offset: 0.5 },
    { transform: `translate(${x1}px,${y1}px) scale(.7)` },
  ], { duration: dur, easing: 'ease-in-out' });
  anim.onfinish = () => d.remove();
}

function onGameTap(e) {
  if (!G || G.run.over) return;
  const b = e.target.closest('[data-a]');
  if (!b) return;
  e.preventDefault();
  const a = b.dataset.a;
  if (a === 'pause') { pauseGame(); return; }
  if (G.paused) return;
  doAction({ type: a, i: b.dataset.i != null ? +b.dataset.i : undefined, id: b.dataset.id }, b);
}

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
  if (G.bot >= 0) { // autoplay for testing (?bot)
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
      case 'burnt': sfx.burnt(); break;
      case 'base': case 'top': {
        sfx.place();
        const p = G.refs.plates[e.plate];
        if (src && art) fly(art, src, p, { size: 60, dur: 280, arc: 30 });
        if (p) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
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
      case 'arrive': if (e.vip) sfx.bell(); break;
      case 'angry': {
        sfx.angry();
        floatText(SEAT_X[e.seat], 150, 'Too slow!', true);
        break;
      }
      case 'paid': {
        setTimeout(() => sfx.coins(), 150);
        floatText(SEAT_X[e.seat], 140, `+${e.coins}`);
        const seat = G.refs.seats[e.seat];
        const n = Math.min(6, 2 + Math.floor(e.coins / 15));
        for (let k = 0; k < n; k++) setTimeout(() => { if (G) fly(coin(), seat, G.refs.coinIcon, { size: 34, dur: 600, arc: 60 }); }, k * 70);
        if (e.combo > 1) {
          sfx.combo(e.combo);
          const c = h(`<div class="combo">COMBO x${e.combo}!</div>`);
          G.el.append(c); setTimeout(() => c.remove(), 1100);
        }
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
  // HUD
  put(refs.coins, run.coins, () => { refs.coins.textContent = fmt(run.coins); });
  const pct = Math.min(100, (run.coins / refs.max) * 100);
  put(refs.fill, Math.round(pct), () => { refs.fill.style.width = pct + '%'; });
  const marks = [run.cfg.target, run.cfg.star2, run.cfg.star3];
  refs.marks.forEach((m, i) => put(m, run.coins >= marks[i], () => { m.classList.toggle('on', run.coins >= marks[i]); if (run.coins >= marks[i] && !G.paused) sfx.ready(); }));
  const left = run.cfg.customers.length - run.next + run.seats.filter((c) => c && c.state === 'wait').length;
  put(refs.cnt, left, () => { refs.cnt.textContent = left; });

  // customers
  const D = demand(run);
  run.seats.forEach((c, i) => {
    const seat = refs.seats[i];
    const fromR = i >= 2;
    put(seat, c ? `${c.id}` : 'x', () => {
      if (!c) { seat.innerHTML = ''; return; }
      c.look = c.look || customerLook(hashStr(c.face + c.id + run.rid + run.n));
      seat.innerHTML = `<div class="bubble"></div><div class="cust in ${fromR ? 'fromR' : ''} ${c.vip ? 'vip' : ''}"><div class="body"></div></div>`;
    });
    if (!c) return;
    const bub = $('.bubble', seat), cust = $('.cust', seat), body = $('.body', seat);
    const ratio = Math.max(0, c.p / c.maxP);
    let mood = c.state === 'leave' ? (c.happy ? 'love' : 'mad') : ratio > 0.5 ? 'happy' : ratio > 0.25 ? 'ok' : 'mad';
    put(body, mood, () => { body.innerHTML = customer(c.look, mood, c.vip); cust.classList.toggle('mad', mood === 'mad' && c.state === 'wait'); });
    put(bub, c.state === 'leave' ? 'gone' : c.done.join(), () => {
      bub.classList.toggle("n3", c.order.length > 2);
      if (c.state === 'leave') { bub.style.display = 'none'; cust.classList.add('out'); if (fromR) cust.classList.add('toR'); cust.classList.remove('mad'); return; }
      bub.innerHTML = c.order.map((it, k) => `<span class="oi ${c.done[k] ? 'done' : ''}">${itemArt(r, it)}</span>`).join('') + '<div class="pat"><i></i></div>';
      cust.parentElement.classList.toggle('vip', c.vip);
    });
    if (c.state === 'wait') {
      const bar = $('.pat i', bub);
      const q = Math.round(ratio * 100);
      put(bar, q, () => { bar.style.width = q + '%'; bar.style.background = ratio > 0.5 ? 'var(--good)' : ratio > 0.25 ? '#ffb020' : 'var(--bad)'; });
    }
  });

  // cooking stations
  const A = ART[r.id];
  const slotRender = (kind, slots, cook, burn) => {
    slots.forEach((s, i) => {
      const b = refs.slots[kind][i];
      const warn = s.s === 'ready' && burn && s.t > burn * 0.55;
      const p = s.s === 'cook' ? s.t / cook : 0;
      const stage = s.s === 'cook' ? Math.min(9, Math.floor(p * 10)) : 0;
      put(b, s.s + warn, () => { b.className = `slot ${s.s}${warn ? ' warn' : ''}`; });
      put($('.item', b), s.s + stage, () => {
        const it = $('.item', b);
        if (kind === 'drink') it.innerHTML = svg(A.drink(s.s === 'cook' ? p : 0, s.s === 'ready'));
        else if (kind === 'main') it.innerHTML = svg(A.main(s.s === 'empty' ? 'cook' : s.s, s.s === 'empty' ? 0 : p));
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

  // plates
  const wanted = new Set(D.map((d) => d.key));
  run.plates.forEach((p, i) => {
    const el = refs.plates[i];
    const k = plateKey(run, p);
    const match = !!(k && wanted.has(k));
    put(el, p ? `${p.tops.join()}|${run.sel === i}|${match}` : 'x', () => {
      el.className = `plate${p ? '' : ' empty'}${run.sel === i && p ? ' sel' : ''}${match ? ' match' : ''}`;
      $('.item', el).innerHTML = p ? productArt(r, p.tops) : '';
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
    case 'base': return `Tap the ${r.board.base.name.toLowerCase()}s to put one on a plate`;
    case 'main': {
      const s = run.main[a.i];
      if (s.s === 'empty') return `Tap the ${r.main.name.toLowerCase()} to start cooking`;
      if (s.s === 'burnt') return 'Burnt! Tap it to throw it away';
      return r.main.feeds === 'base' ? `Ready! Tap it to put it on a plate` : `Cooked! Tap it to add it to the burger`;
    }
    case 'top': return `Add ${r.board.toppings.find((t) => t.id === a.id).name.toLowerCase()}: look at the order bubble`;
    case 'plate': {
      const k = plateKey(run, run.plates[a.i]);
      return k && demand(run).some((d) => d.key === k) ? 'Order ready! Tap the plate to serve it' : 'Tap a plate to choose where toppings go';
    }
    case 'side': return run.side[a.i].s === 'empty' ? `Start the ${r.side.name.toLowerCase()}` : run.side[a.i].s === 'burnt' ? 'Burnt! Tap to throw it away' : `Tap to serve the ${r.side.itemName.toLowerCase()}`;
    case 'hold': return 'Serve it from the warmer';
    case 'drink': return `Tap the ${r.drink.itemName.toLowerCase()} to serve it`;
    case 'trash': return run.trash ? 'Tap the bin again to cancel' : 'Wrong order! Tap the bin, then the plate';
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
      <button class="btn small" data-go="restart">↻ Restart level</button>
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
  const prevStars = rs.stars[run.n - 1];
  if (res.stars > prevStars) rs.stars[run.n - 1] = res.stars;
  S.coins += res.coins;
  const s = S.stats;
  s.served += res.served; s.lost += res.lost; s.vip += res.vip; s.earned += res.coins; s.played++;
  s.bestCombo = Math.max(s.bestCombo, res.bestCombo);
  if (res.win) { s.won++; if (res.lost === 0 && res.total >= 10) s.flawless++; }
  save();
  const hasNext = run.n < LEVELS_PER;
  res.win ? sfx.win() : sfx.lose();
  const card = modal(`
    <h2>${res.win ? ['', 'Level complete!', 'Great job!', 'Perfect service!'][res.stars] : 'So close!'}</h2>
    <div class="res-stars">${[1, 2, 3].map(() => `<span>${STAR()}</span>`).join('')}</div>
    <div class="res-coins">+${fmt(res.coins)} ${COIN}</div>
    ${res.win ? '' : `<p>The goal was ${fmt(run.cfg.target)}. You keep the coins you earned: upgrade the kitchen and try again!</p>`}
    <div class="res-grid">
      <div>Served<b>${res.served}/${res.total}</b></div>
      <div>Best combo<b>x${res.bestCombo}</b></div>
      <div>VIPs<b>${res.vip}</b></div>
    </div>
    <div class="btns">
      <button class="btn ghost small" data-go="menu">☰ Menu</button>
      <button class="btn small" data-go="retry">↻ Retry</button>
      ${!res.win ? `<button class="btn blue small" data-go="shop">🛠️ Upgrades</button>` : ''}
      ${res.win && hasNext ? `<button class="btn green small" data-go="next">Next ▶</button>` : ''}
    </div>`, { dismiss: false });
  card.querySelectorAll('.res-stars span').forEach((sp, i) => setTimeout(() => { if (i < res.stars) { sp.classList.add('on'); sfx.ready(); } }, 350 + i * 380));
  bind(card, {
    menu: () => { closeModal(); G = null; openLevels(curRest); },
    retry: () => { closeModal(); preLevel(run.rid, run.n); },
    next: () => { closeModal(); preLevel(run.rid, run.n + 1); },
    shop: () => { closeModal(); G = null; openShop(run.rid); },
  });
  setTimeout(announceAchievements, 1500);
  if (res.win && run.n === LEVELS_PER && prevStars === 0) setTimeout(() => toast(`🏆 You finished every level at ${run.r.name}!`), 2100);
  const nxt = RESTAURANTS.find((x) => x.unlock?.prev === run.rid);
  if (nxt && !S.rest[nxt.id].open && levelsWon(run.rid) === nxt.unlock.level && prevStars === 0 && res.win) {
    setTimeout(() => toast(`🔓 ${nxt.name} can now be opened from the map!`), 2500);
  }
}

// ============================ ACHIEVEMENTS / SETTINGS / DAILY ============================
function openAchievements() {
  const got = ACHIEVEMENTS.filter((a) => S.ach[a.id]).length;
  const s = S.stats;
  const card = modal(`
    <h2>🏆 Awards</h2>
    <p>${got} of ${ACHIEVEMENTS.length} unlocked</p>
    <div class="res-grid" style="grid-template-columns:repeat(4,1fr)">
      <div>Served<b>${fmt(s.served)}</b></div><div>Coins earned<b>${fmt(s.earned)}</b></div>
      <div>Best combo<b>x${s.bestCombo}</b></div><div>VIPs<b>${fmt(s.vip)}</b></div>
    </div>
    <div class="achlist">${ACHIEVEMENTS.map((a) => `<div class="ach ${S.ach[a.id] ? '' : 'off'}"><div class="ai">${a.icon}</div>
      <div style="flex:1"><h4>${a.name}</h4><small>${a.desc} · ${S.ach[a.id] ? '✔ done' : '+' + fmt(a.reward)}</small></div></div>`).join('')}</div>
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
      const c = modal(`<h2>Start over?</h2><p>This deletes all coins, stars and upgrades on this device. Make a backup first if you might want them back.</p>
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
      <li>Tap a cooker to start cooking. When it's ready, tap it to move it to a plate. <b>Don't let it burn!</b></li>
      <li>Tap ingredients to add them to a plate. Tap a plate first to choose which one gets them.</li>
      <li>A plate with a green ✔ matches an order. Tap it to serve.</li>
      <li>Sides and drinks: tap them when ready. Extra sides can wait in the warmer.</li>
      <li>Made a mistake? Tap the bin, then the plate.</li>
      <li>Serve customers quickly one after another for <b>combos</b>. 👑 VIPs pay double.</li>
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
  const card = modal(`
    <h2>Daily reward!</h2>
    <div class="big">${coin()}</div>
    <div class="daily-row">${DAILY.map((v, i) => `<div class="${i < d.day ? 'done' : i === d.day ? 'today' : ''}">Day ${i + 1}<br>${v}</div>`).join('')}</div>
    <p>Come back every day for bigger rewards.</p>
    <div class="btns"><button class="btn green" data-go="claim">Claim ${amount} ${COIN}</button></div>`, { dismiss: false, wide: true });
  bind(card, {
    claim: () => {
      S.coins += amount; S.daily = { last: today(), streak: d.streak + 1 }; save();
      sfx.coins(); closeModal(); renderTitle();
    },
  });
}

// ============================ BOOT ============================
renderTitle();
show('title');
const dev = params.get('level'); // testing: ?level=burger-3
const scr = params.get('screen'); // testing: ?screen=map|levels|shop
if (scr === 'map') openMap(); else if (scr === 'shop') openShop(params.get('r') || 'burger'); else if (scr === 'levels') openLevels(params.get('r') || 'burger');
if (params.has('unlockall')) { for (const r of RESTAURANTS) S.rest[r.id].open = true; }
if (dev) {
  const [rid, n] = dev.split('-');
  if (getRest(rid)) startLevel(rid, +n || 1);
} else if (!S.seenIntro && !scr) {
  S.seenIntro = true; save();
  const card = modal(`<h2>Welcome, chef! 👩‍🍳</h2>
    <div style="display:flex;justify-content:center;gap:6px;height:90px">${RESTAURANTS.map((r) => `<div style="width:90px">${showcase(r)}</div>`).join('')}</div>
    <p>Run four restaurants, keep the customers happy, and build a food empire.</p>
    <div class="btns"><button class="btn green" data-go="go">Let's go!</button></div>`, { onClose: checkDaily });
  bind(card, { go: closeModal });
} else if (!scr) checkDaily();

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !params.has('nosw')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
