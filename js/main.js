import { RESTAURANTS, LEVELS_PER, UPGRADES, ACHIEVEMENTS, DAILY, getRest, levelConfig, upgradeCost, itemKey } from './data.js';
import { createRun, step, act, suggest, demand, plateKey } from './core.js';
import { S, load, save, reset, totalStars, restStars, levelsWon, exportCode, importCode, checkAchievements, dailyAvailable, today } from './save.js';
import { sfx, unlock, setSound, setMusic, startMusic, stopMusic } from './audio.js';

const $ = (sel, el = document) => el.querySelector(sel);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const COIN = '🪙';
const params = new URLSearchParams(location.search);

load();
setSound(S.settings.sound);
setMusic(S.settings.music);

let current = 'title';
let curRest = 'burger';

// Audio needs a gesture on iOS.
document.addEventListener('pointerdown', () => unlock(), { capture: true });
// Block pinch-zoom and double-tap zoom in iOS Safari.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());

function show(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === 'scr-' + name));
  current = name;
}

function theme(el, r) {
  el.style.setProperty('--ta', r.theme.a);
  el.style.setProperty('--tb', r.theme.b);
  el.style.setProperty('--wall', r.theme.wall);
  el.style.setProperty('--accent', r.theme.accent);
}

function toast(msg) {
  const t = h(`<div class="toast">${msg}</div>`);
  $('#toasts').append(t);
  setTimeout(() => t.remove(), 3300);
}

function modal(html, { onClose, dismiss = true } = {}) {
  const m = $('#modal'), card = $('.card', m);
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
const modalOpen = () => !$('#modal').classList.contains('hidden');

function bind(root, map) {
  root.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); map[el.dataset.go]?.(el, e); });
  });
}

function announceAchievements() {
  for (const a of checkAchievements()) {
    sfx.bell();
    toast(`${a.icon} Achievement: <b>${a.name}</b> +${fmt(a.reward)} ${COIN}`);
  }
}

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// ============================ TITLE ============================
function renderTitle() {
  const el = $('#scr-title');
  el.innerHTML = `
    <div class="t-top">
      <span class="chip">${COIN} ${fmt(S.coins)}</span>
      <span class="chip">⭐ ${totalStars()} / ${RESTAURANTS.length * LEVELS_PER * 3}</span>
    </div>
    <div class="logo">
      <div class="pan">🍳</div>
      <h1>Sizzle <span>&</span><br>Serve</h1>
      <p>Cook fast. Serve faster.</p>
      <div class="t-food">${RESTAURANTS.map((r, i) => `<span style="animation-delay:${i * .25}s">${r.emoji}</span>`).join('')}</div>
    </div>
    ${isIOS && !standalone ? `<div class="install-tip">📲 <b>Keep it on your iPhone:</b> tap <b>Share</b> <span style="font-size:17px">⎋</span> then <b>Add to Home Screen</b>. It works offline after that.</div>` : ''}
    <div class="t-menu">
      <button class="btn green" data-go="play" style="font-size:26px;min-height:64px">▶ Play</button>
      <div class="row">
        <button class="btn blue small" data-go="ach">🏆 Awards</button>
        <button class="btn pink small" data-go="settings">⚙️ Settings</button>
      </div>
    </div>`;
  bind(el, { play: () => openMap(), ach: openAchievements, settings: openSettings });
}

// ============================ MAP ============================
function canUnlock(r) {
  if (!r.unlock) return true;
  return levelsWon(r.unlock.prev) >= r.unlock.level && S.coins >= r.unlock.cost;
}

function openMap() {
  const el = $('#scr-map');
  el.innerHTML = `
    <div class="topbar">
      <button class="iconbtn" data-go="back">⬅</button>
      <h2>Your Restaurants</h2>
      <span class="chip">${COIN} ${fmt(S.coins)}</span>
    </div>
    <div class="scroll">${RESTAURANTS.map((r) => {
      const st = S.rest[r.id];
      const open = st.open;
      let info = '';
      if (!open) {
        const prev = getRest(r.unlock.prev);
        const need = Math.max(0, r.unlock.level - levelsWon(prev.id));
        info = `<div class="lockinfo">🔒 ${need ? `Win ${need} more level${need > 1 ? 's' : ''} at ${prev.name}` : `Ready to open!`} · ${fmt(r.unlock.cost)} ${COIN}</div>
          ${!need ? `<button class="btn green small unlockbtn" data-go="unlock" data-id="${r.id}" ${S.coins < r.unlock.cost ? 'disabled' : ''}>Open for ${fmt(r.unlock.cost)} ${COIN}</button>` : ''}`;
      }
      return `<button class="rcard ${open ? '' : 'locked'}" data-go="${open ? 'rest' : 'lockedrest'}" data-id="${r.id}" style="--ra:${r.theme.a};--rb:${r.theme.b}">
        <div class="ricon">${r.emoji}</div>
        <div><h3>${r.name}</h3><div class="tag">${r.tag}</div>
        ${open ? `<div class="meta"><span>⭐ ${restStars(r.id)}/${LEVELS_PER * 3}</span><span>🏁 ${levelsWon(r.id)}/${LEVELS_PER}</span></div>` : info}</div>
      </button>`;
    }).join('')}
    <p style="text-align:center;color:#fff;font-weight:600;opacity:.9">More restaurants open as you win levels.</p></div>`;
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
    <div class="topbar">
      <button class="iconbtn" data-go="back">⬅</button>
      <h2>${r.emoji} ${r.name}</h2>
      <span class="chip">${COIN} ${fmt(S.coins)}</span>
    </div>
    <div class="lv-head">
      <span class="chip">⭐ ${restStars(rid)}/${LEVELS_PER * 3}</span>
      <button class="btn small" data-go="shop">🛠️ Upgrades</button>
    </div>
    <div class="scroll"><div class="lv-grid">${st.map((s, i) => {
      const locked = i > 0 && st[i - 1] === 0;
      const cur = i === firstOpen;
      return `<button class="lv ${locked ? 'locked' : ''} ${cur ? 'current' : ''}" data-go="${locked ? 'locked' : 'lv'}" data-n="${i + 1}">
        ${locked ? '🔒' : i + 1}<span class="st">${locked ? '' : [1, 2, 3].map((k) => `<span class="${s >= k ? '' : 'off'}">⭐</span>`).join('')}</span></button>`;
    }).join('')}</div></div>`;
  bind(el, {
    back: openMap,
    shop: () => openShop(rid),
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
  el.innerHTML = `
    <div class="topbar">
      <button class="iconbtn" data-go="back">⬅</button>
      <h2>🛠️ Upgrades</h2>
      <span class="chip">${COIN} ${fmt(S.coins)}</span>
    </div>
    <div class="scroll">${UPGRADES.map((u) => {
      const lvl = upg[u.key] || 0;
      const max = u.levels.length - 1;
      const cost = lvl < max ? upgradeCost(r, u, lvl) : 0;
      return `<div class="up">
        <div class="uicon">${u.key === 'drink' ? r.drink.ready : u.key === 'side' ? r.side.ready : u.key === 'main' ? r.main.ready : u.icon}</div>
        <div class="uinfo"><h4>${u.name(r)}</h4><div class="udesc">${upgradeText(r, u, lvl)}</div>
          <div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div></div>
        ${lvl < max
          ? `<button class="btn small green" data-go="buy" data-k="${u.key}" ${S.coins < cost ? 'disabled' : ''}>${fmt(cost)} ${COIN}</button>`
          : `<span class="chip">MAX ✔</span>`}
      </div>`;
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

function upgradeText(r, u, lvl) {
  const cur = u.levels[lvl], nxt = u.levels[lvl + 1];
  const pct = (x) => Math.round(x * 100) + '%';
  if (!nxt) {
    if (u.key === 'board') return `${cur.plates} plates`;
    if (u.key === 'decor') return `Patience ${pct(cur.patience)}`;
    if (u.key === 'tips') return `Tips ${pct(cur.tips)}`;
    return `${cur.slots} slots · fully upgraded`;
  }
  const bits = [];
  if ('slots' in nxt && nxt.slots > cur.slots) bits.push(`${cur.slots} → ${nxt.slots} slots`);
  if ('speed' in nxt && nxt.speed < cur.speed) bits.push(`${Math.round((1 - nxt.speed / cur.speed) * 100)}% faster`);
  if ('burn' in nxt && nxt.burn > cur.burn) bits.push(`burns later`);
  if ('plates' in nxt) bits.push(`${cur.plates} → ${nxt.plates} plates`);
  if ('patience' in nxt) bits.push(`Patience ${pct(cur.patience)} → ${pct(nxt.patience)}`);
  if ('tips' in nxt) bits.push(`Tips ${pct(cur.tips)} → ${pct(nxt.tips)}`);
  return bits.join(' · ') || u.desc;
}

// ============================ LEVEL INTRO ============================
function newThings(rid, n) {
  const r = getRest(rid);
  const c = levelConfig(rid, n);
  const p = n > 1 ? levelConfig(rid, n - 1) : { tops: [], side: false, drink: false };
  const out = [];
  if (n === 1) out.push(`${r.board.product} ${r.board.name}`);
  for (const t of c.tops) if (!p.tops.includes(t)) { const tp = r.board.toppings.find((x) => x.id === t); out.push(`${tp.emoji} ${tp.name}`); }
  if (c.drink && !p.drink) out.push(`${r.drink.ready} ${r.drink.itemName}`);
  if (c.side && !p.side) out.push(`${r.side.ready} ${r.side.itemName}`);
  if (c.customers.some((x) => x.vip) && !(n > 1 && levelConfig(rid, n - 1).customers.some((x) => x.vip))) out.push('👑 VIP customers (pay double, less patient)');
  return out;
}

function preLevel(rid, n) {
  const c = levelConfig(rid, n);
  const news = newThings(rid, n);
  const best = S.rest[rid].stars[n - 1];
  const card = modal(`
    <h2>Level ${n}</h2>
    <div class="st" style="font-size:26px">${[1, 2, 3].map((k) => `<span style="${best >= k ? '' : 'filter:grayscale(1);opacity:.3'}">⭐</span>`).join('')}</div>
    <div class="goal-box">Earn <span style="font-size:22px">${fmt(c.target)} ${COIN}</span>
      <div class="lines"><span>⭐ ${fmt(c.target)}</span><span>⭐⭐ ${fmt(c.star2)}</span><span>⭐⭐⭐ ${fmt(c.star3)}</span></div>
    </div>
    <p>👥 ${c.customers.length} customers are coming.</p>
    ${news.length ? `<div class="newstuff">New: ${news.join(' · ')}</div>` : ''}
    <div class="btns"><button class="btn green" data-go="go" style="font-size:24px">Let's cook! 🔥</button></div>`);
  bind(card, { go: () => { closeModal(); startLevel(rid, n); } });
}

// ============================ GAME ============================
let G = null; // { run, el, refs, raf, last, paused, tutor }

function startLevel(rid, n) {
  const r = getRest(rid);
  curRest = rid;
  const run = createRun(rid, n, S.rest[rid].upg);
  const el = $('#scr-game');
  theme(el, r);
  el.classList.remove('trashing');
  const topSrc = r.board.toppings.filter((t) => !t.fromMain && run.cfg.tops.includes(t.id));
  el.innerHTML = `
    <div class="g-hud">
      <button class="iconbtn" data-a="pause">⏸</button>
      <div class="g-goal">
        <div class="lbl"><span>Lv ${n} · ${r.name}</span><span class="g-coins">0 ${COIN}</span></div>
        <div class="g-bar"><div class="fill"></div>
          <span class="mk" data-m="1">⭐</span><span class="mk" data-m="2">⭐</span><span class="mk" data-m="3">⭐</span></div>
      </div>
      <div class="g-left">👥 <span class="g-cnt"></span></div>
    </div>
    <div class="g-street">${run.seats.map((_, i) => `<div class="seat" data-seat="${i}"></div>`).join('')}</div>
    <div class="g-counter"></div>
    <div class="g-kitchen">
      <div class="k-row">
        <div class="panel p-main"><div class="ptitle">${r.main.name}</div>
          <div class="slots">${run.main.map((_, i) => slotHTML('main', i)).join('')}</div></div>
        ${run.drink.length ? `<div class="panel p-drink"><div class="ptitle">${r.drink.name}</div>
          <div class="slots">${run.drink.map((_, i) => slotHTML('drink', i)).join('')}</div></div>` : ''}
      </div>
      <div class="panel p-board"><div class="ptitle">${r.board.name}</div>
        <div class="plates">${run.plates.map((_, i) => `<button class="plate" data-a="plate" data-i="${i}"></button>`).join('')}</div>
        <div class="sources">
          ${r.board.base ? `<button class="src base" data-a="base">${r.board.base.emoji}<small>${r.board.base.name}</small></button>` : ''}
          ${topSrc.map((t) => `<button class="src" data-a="top" data-id="${t.id}">${t.emoji}<small>${t.name}</small></button>`).join('')}
        </div>
      </div>
      <div class="k-row">
        ${run.side.length ? `<div class="panel p-side"><div class="ptitle">${r.side.name}</div>
          <div class="slots">${run.side.map((_, i) => slotHTML('side', i)).join('')}</div>
          <div class="hold">${run.hold.map((_, i) => `<button class="hslot" data-a="hold" data-i="${i}"></button>`).join('')}</div></div>` : '<div style="flex:1"></div>'}
        <button class="trashbtn" data-a="trash">🗑️<small>Bin</small></button>
      </div>
    </div>`;
  const refs = {
    coins: $('.g-coins', el), fill: $('.g-bar .fill', el), marks: [...el.querySelectorAll('.mk')], cnt: $('.g-cnt', el),
    seats: [...el.querySelectorAll('.seat')], plates: [...el.querySelectorAll('.plate')], holds: [...el.querySelectorAll('.hslot')],
    trash: $('.trashbtn', el),
    slots: { main: [...el.querySelectorAll('[data-a="main"]')], side: [...el.querySelectorAll('[data-a="side"]')], drink: [...el.querySelectorAll('[data-a="drink"]')] },
  };
  // star markers along the goal bar
  const max = run.cfg.star3 * 1.08;
  [run.cfg.target, run.cfg.star2, run.cfg.star3].forEach((v, i) => { refs.marks[i].style.left = (v / max) * 100 + '%'; });
  refs.max = max;

  const tutor = S.settings.tips && (n <= 2 || params.has('tutor'));
  if (G) cancelAnimationFrame(G.raf);
  G = { run, el, refs, r, raf: 0, last: 0, paused: true, tutor, cache: new Map(), hintT: 0, bot: params.has('bot') ? 0 : -1 };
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
    render();
    return;
  }
  render();
  countdown(() => {
    G.paused = false; G.last = performance.now(); startMusic();
    G.raf = requestAnimationFrame(loop);
  });
}

function slotHTML(kind, i) {
  return `<button class="slot empty" data-a="${kind}" data-i="${i}"><span class="ring"></span><span class="em"></span></button>`;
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

function onGameTap(e) {
  if (!G || G.run.over) return;
  const b = e.target.closest('[data-a]');
  if (!b) return;
  e.preventDefault();
  const a = b.dataset.a;
  if (a === 'pause') { pauseGame(); return; }
  if (G.paused) return;
  const action = { type: a, i: b.dataset.i != null ? +b.dataset.i : undefined, id: b.dataset.id };
  const ok = act(G.run, action);
  if (!ok) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
  else if (a === 'plate' || a === 'base' || a === 'top' || a === 'main') { b.classList.remove('pop'); }
  handleEvents();
  render();
}

function loop(now) {
  if (!G || G.paused) return;
  const dt = Math.min(0.1, (now - G.last) / 1000);
  G.last = now;
  step(G.run, dt);
  if (G.bot >= 0) { // autoplay for testing (?bot)
    G.bot -= dt;
    if (G.bot <= 0) { const a = suggest(G.run); if (a) { act(G.run, a); G.bot = 0.45; } }
  }
  handleEvents();
  render();
  if (G.run.over) { finishLevel(); return; }
  G.raf = requestAnimationFrame(loop);
}

function seatPos(i) {
  const s = G.refs.seats[i];
  const gr = G.el.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return { x: sr.left - gr.left + sr.width / 2, y: sr.top - gr.top + sr.height * 0.45 };
}

function floatText(x, y, text, bad = false) {
  const f = h(`<div class="float ${bad ? 'bad' : ''}" style="left:${x}px;top:${y}px">${text}</div>`);
  G.el.append(f);
  setTimeout(() => f.remove(), 1250);
}

function handleEvents() {
  const run = G.run;
  for (const e of run.events) {
    switch (e.type) {
      case 'start': sfx.start(); break;
      case 'ready': sfx.ready(); break;
      case 'burnt': sfx.burnt(); break;
      case 'top': case 'base': case 'hold': sfx.place(); break;
      case 'serve': sfx.serve(); break;
      case 'bin': sfx.bin(); break;
      case 'nope': sfx.nope(); break;
      case 'select': sfx.tap(); break;
      case 'arrive': if (e.vip) sfx.bell(); break;
      case 'angry': {
        sfx.angry();
        const p = seatPos(e.seat); floatText(p.x, p.y, '😡 Left!', true);
        break;
      }
      case 'paid': {
        sfx.coins();
        const p = seatPos(e.seat);
        floatText(p.x, p.y, `+${e.coins} ${COIN}`);
        if (e.combo > 1) {
          sfx.combo(e.combo);
          const c = h(`<div class="combo">Combo x${e.combo}!</div>`);
          G.el.append(c); setTimeout(() => c.remove(), 1000);
        }
        break;
      }
    }
  }
  run.events.length = 0;
}

// Only touch the DOM when something visible changed.
function put(el, key, fn) {
  if (G.cache.get(el) === key) return;
  G.cache.set(el, key);
  fn();
}

function itemHTML(r, it, hideReq = true) {
  if (it.k === 's') return `<span class="em">${r.side.ready}</span><span class="tp"></span>`;
  if (it.k === 'd') return `<span class="em">${r.drink.ready}</span><span class="tp"></span>`;
  const tops = it.tops.filter((t) => !(hideReq && r.board.required.includes(t)))
    .map((t) => r.board.toppings.find((x) => x.id === t).emoji).join('');
  return `<span class="em">${r.board.product}</span><span class="tp">${tops}</span>`;
}

function render() {
  const { run, refs, r } = G;
  // HUD
  put(refs.coins, run.coins, () => { refs.coins.textContent = `${fmt(run.coins)} ${COIN}`; });
  const pct = Math.min(100, (run.coins / refs.max) * 100);
  put(refs.fill, Math.round(pct), () => { refs.fill.style.width = pct + '%'; });
  const marks = [run.cfg.target, run.cfg.star2, run.cfg.star3];
  refs.marks.forEach((m, i) => put(m, run.coins >= marks[i], () => m.classList.toggle('on', run.coins >= marks[i])));
  const left = run.cfg.customers.length - run.next + run.seats.filter((c) => c && c.state === 'wait').length;
  put(refs.cnt, left, () => { refs.cnt.textContent = left; });

  // customers
  const D = demand(run);
  run.seats.forEach((c, i) => {
    const seat = refs.seats[i];
    const key = c ? `${c.id}|${c.state}|${c.done.join()}` : 'x';
    put(seat, key, () => {
      if (!c) { seat.innerHTML = ''; return; }
      const prev = seat.firstElementChild;
      if (c.state === 'leave' && prev) {
        prev.classList.add('out');
        if (!c.happy) prev.classList.add('angry');
        const mood = $('.mood', prev); if (mood) mood.textContent = c.happy ? '😍' : '😡';
        return;
      }
      const sameCust = prev && prev.dataset.id == c.id;
      const bubble = `<div class="bubble${c.order.length > 2 ? ' many' : ''}">${c.order.map((it, k) => `<span class="oi ${c.done[k] ? 'done' : ''}">${itemHTML(r, it)}</span>`).join('')}</div>`;
      if (sameCust) { $('.bubble', prev).outerHTML = bubble; return; }
      seat.innerHTML = `<div class="cust ${c.vip ? 'vip' : ''}" data-id="${c.id}">${bubble}
        <div class="face">${c.face}${c.vip ? '<span class="crown">👑</span>' : ''}<span class="mood">🙂</span></div>
        <div class="pbar"><i></i></div></div>`;
    });
    if (c && c.state === 'wait') {
      const cust = seat.firstElementChild;
      const ratio = Math.max(0, c.p / c.maxP);
      const bar = $('.pbar i', cust);
      const q = Math.round(ratio * 100);
      put(bar, q, () => {
        bar.style.width = q + '%';
        bar.style.background = ratio > 0.55 ? 'var(--good)' : ratio > 0.28 ? '#ffb020' : 'var(--bad)';
      });
      const mood = $('.mood', cust);
      const m = ratio > 0.55 ? '🙂' : ratio > 0.28 ? '😐' : '😠';
      put(mood, m, () => { mood.textContent = m; });
    }
  });

  // stations
  const slotRender = (kind, slots, raw, ready, cook, burn) => {
    slots.forEach((s, i) => {
      const b = refs.slots[kind][i];
      const warn = s.s === 'ready' && burn && s.t > burn * 0.6;
      put(b, s.s + warn, () => {
        b.className = `slot ${s.s}${warn ? ' warn' : ''}`;
        $('.em', b).textContent = s.s === 'empty' ? (kind === 'drink' ? ready : raw) : s.s === 'cook' ? (kind === 'drink' ? ready : raw) : s.s === 'burnt' ? '⚫' : ready;
      });
      let p = 0, rc = '#ffb020';
      if (s.s === 'cook') p = s.t / cook;
      else if (s.s === 'ready' && burn) { p = 1 - s.t / burn; rc = p > 0.4 ? '#3cbf6a' : '#e9473f'; }
      const pk = Math.round(p * 60) + rc;
      put($('.ring', b), pk, () => { b.style.setProperty('--p', p.toFixed(3)); b.style.setProperty('--rc', rc); });
    });
  };
  slotRender('main', run.main, r.main.raw, r.main.ready, run.st.main.cook, run.st.main.burn);
  slotRender('side', run.side, r.side.raw, r.side.ready, run.st.side.cook, run.st.side.burn);
  slotRender('drink', run.drink, '', r.drink.ready, run.st.drink.fill, 0);

  // plates
  const wanted = new Set(D.map((d) => d.key));
  run.plates.forEach((p, i) => {
    const el = refs.plates[i];
    const k = plateKey(run, p);
    const match = !!(k && wanted.has(k));
    const key = p ? `${p.tops.join()}|${run.sel === i}|${match}` : 'x';
    put(el, key, () => {
      el.className = `plate${run.sel === i && p ? ' sel' : ''}${match ? ' match' : ''}`;
      if (!p) { el.innerHTML = ''; return; }
      const reqOk = r.board.required.every((t) => p.tops.includes(t));
      const tops = p.tops.filter((t) => !r.board.required.includes(t)).map((t) => r.board.toppings.find((x) => x.id === t).emoji).join('');
      el.innerHTML = `<span class="em ${reqOk ? '' : 'dim'}">${r.board.product}</span><span class="tp">${tops}</span>`;
    });
  });
  run.hold.forEach((hld, i) => {
    const el = refs.holds[i];
    put(el, hld || 'x', () => { el.className = 'hslot' + (hld ? ' full' : ''); el.textContent = hld ? r.side.ready : ''; });
  });
  put(refs.trash, run.trash, () => { refs.trash.classList.toggle('on', run.trash); G.el.classList.toggle('trashing', run.trash); });

  if (G.tutor) tutorTick();
}

function hintText(a) {
  const r = G.r, run = G.run;
  switch (a.type) {
    case 'base': return `Tap the ${r.board.base.name.toLowerCase()} to put it on a plate`;
    case 'main': {
      const s = run.main[a.i];
      if (s.s === 'empty') return `Tap the ${r.main.name.toLowerCase()} to start cooking`;
      if (s.s === 'burnt') return 'Burnt! Tap it to throw it away';
      return r.main.feeds === 'base' ? `It's ready! Tap it to move it to a plate` : `Cooked! Tap it to add it to the burger`;
    }
    case 'top': return `Add ${r.board.toppings.find((t) => t.id === a.id).name.toLowerCase()} – check the order bubble`;
    case 'plate': {
      const k = plateKey(run, run.plates[a.i]);
      return k && demand(run).some((d) => d.key === k) ? 'Order complete! Tap the plate to serve it' : 'Tap a plate to choose where toppings go';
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
  const gr = G.el.getBoundingClientRect(), tr = t.getBoundingClientRect();
  G.pointer.classList.remove('hidden');
  G.pointer.style.left = tr.left - gr.left + tr.width / 2 - 8 + 'px';
  G.pointer.style.top = tr.top - gr.top + tr.height / 2 + 'px';
  G.hint.classList.remove('hidden');
  G.hint.textContent = hintText(a);
  const kitchen = $('.g-kitchen', G.el).getBoundingClientRect();
  G.hint.style.top = kitchen.top - gr.top - 2 + 'px';
}

function pauseGame() {
  if (!G || G.paused || G.run.over) return;
  G.paused = true;
  cancelAnimationFrame(G.raf);
  stopMusic();
  const card = modal(`<h2>Paused</h2><div class="big">⏸</div>
    <div class="btns">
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
    <h2>${res.win ? ['', 'Level complete!', 'Great job!', 'Perfect service!'][res.stars] : 'Not quite…'}</h2>
    <div class="res-stars">${[1, 2, 3].map(() => '<span>⭐</span>').join('')}</div>
    <div style="font-size:30px;font-weight:700">+${fmt(res.coins)} ${COIN}</div>
    ${res.win ? '' : `<p>You needed ${fmt(run.cfg.target)} ${COIN}. You keep the coins you earned. Try upgrading your kitchen!</p>`}
    <div class="res-grid">
      <div>Served<b>😋 ${res.served}/${res.total}</b></div>
      <div>Best combo<b>⚡ x${res.bestCombo}</b></div>
    </div>
    <div class="btns row">
      <button class="btn ghost small" data-go="menu">☰ Menu</button>
      <button class="btn small" data-go="retry">↻ Retry</button>
      ${res.win && hasNext ? `<button class="btn green small" data-go="next">Next ▶</button>` : ''}
    </div>
    ${!res.win ? `<div class="btns"><button class="btn blue small" data-go="shop">🛠️ Upgrades</button></div>` : ''}`, { dismiss: false });
  card.querySelectorAll('.res-stars span').forEach((sp, i) => setTimeout(() => { if (i < res.stars) { sp.classList.add('on'); sfx.ready(); } }, 300 + i * 350));
  bind(card, {
    menu: () => { closeModal(); G = null; openLevels(curRest); },
    retry: () => { closeModal(); preLevel(run.rid, run.n); },
    next: () => { closeModal(); preLevel(run.rid, run.n + 1); },
    shop: () => { closeModal(); G = null; openShop(run.rid); },
  });
  setTimeout(announceAchievements, 1400);
  if (res.win && run.n === LEVELS_PER && prevStars === 0) setTimeout(() => toast(`🏆 You finished every level at ${run.r.name}!`), 2000);
  // Next restaurant ready to unlock?
  const nxt = RESTAURANTS.find((x) => x.unlock?.prev === run.rid);
  if (nxt && !S.rest[nxt.id].open && levelsWon(run.rid) === nxt.unlock.level && prevStars === 0 && res.win) {
    setTimeout(() => toast(`🔓 ${nxt.name} can now be opened from the map!`), 2400);
  }
}

// ============================ ACHIEVEMENTS / SETTINGS / DAILY ============================
function openAchievements() {
  const got = ACHIEVEMENTS.filter((a) => S.ach[a.id]).length;
  const s = S.stats;
  const card = modal(`
    <h2>🏆 Awards</h2>
    <p>${got} of ${ACHIEVEMENTS.length} unlocked</p>
    <div class="res-grid">
      <div>Customers served<b>${fmt(s.served)}</b></div>
      <div>Coins earned<b>${fmt(s.earned)}</b></div>
      <div>Best combo<b>x${s.bestCombo}</b></div>
      <div>VIPs served<b>${fmt(s.vip)}</b></div>
    </div>
    ${ACHIEVEMENTS.map((a) => `<div class="ach ${S.ach[a.id] ? '' : 'off'}"><div class="ai">${a.icon}</div>
      <div style="flex:1"><h4>${a.name}</h4><small>${a.desc}</small></div><small>${S.ach[a.id] ? '✔' : '+' + fmt(a.reward) + ' ' + COIN}</small></div>`).join('')}
    <div class="btns"><button class="btn small" data-go="close">Close</button></div>`);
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
      <button class="btn small" data-go="backup">💾 Back up my progress</button>
      <button class="btn small" data-go="restore">📥 Restore from backup</button>
      <button class="btn ghost small" data-go="reset" style="color:var(--bad)">Start over</button>
      <button class="btn green small" data-go="close">Done</button>
    </div>`, { onClose: () => current === 'title' && renderTitle() });
  bind(card, {
    sound: (b) => { S.settings.sound = !S.settings.sound; setSound(S.settings.sound); b.classList.toggle('on'); save(); },
    music: (b) => { S.settings.music = !S.settings.music; setMusic(S.settings.music); b.classList.toggle('on'); save(); },
    tips: (b) => { S.settings.tips = !S.settings.tips; b.classList.toggle('on'); save(); },
    how: openHowTo,
    install: openInstall,
    backup: openBackup,
    restore: openRestore,
    reset: () => {
      const c = modal(`<h2>Start over?</h2><p>This deletes all coins, stars and upgrades on this device. Make a backup first if you might want them back.</p>
        <div class="btns"><button class="btn ghost small" data-go="no">Keep my progress</button><button class="btn small" data-go="yes" style="background:var(--bad);color:#fff;box-shadow:0 5px 0 #8a1d17">Delete everything</button></div>`);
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
      <li>Tap toppings to add them to a plate. Tap a plate first to choose which one gets them.</li>
      <li>A plate with a green ✔ matches an order. Tap it to serve.</li>
      <li>Sides and drinks: tap them when ready. Extra sides go to the warmer.</li>
      <li>Made a mistake? Tap 🗑️ then the plate.</li>
      <li>Serve customers quickly one after another for <b>combos</b>. 👑 VIPs pay double.</li>
      <li>Spend coins on upgrades to beat harder levels.</li>
    </ol>
    <div class="btns"><button class="btn green small" data-go="ok">Got it!</button></div>`);
  bind(card, { ok: closeModal });
}

function openInstall() {
  const card = modal(`
    <h2>📲 Install on iPhone</h2>
    <ol class="steps">
      <li>Open this game in <b>Safari</b>.</li>
      <li>Tap the <b>Share</b> button (square with an arrow ⎋).</li>
      <li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
      <li>Open it from the new icon. It runs full-screen and works <b>offline</b>.</li>
    </ol>
    <p>Your progress is stored in the app on this phone. If you delete the icon, the progress goes with it, so make a backup now and then (Settings → Back up).</p>
    <p style="font-size:13px">${standalone ? '✅ You are playing the installed app.' : 'ℹ️ You are playing in the browser right now.'}</p>
    <div class="btns"><button class="btn green small" data-go="ok">OK</button></div>`);
  bind(card, { ok: closeModal });
}

function openBackup() {
  const code = exportCode();
  const card = modal(`
    <h2>💾 Backup code</h2>
    <p>Copy this code and keep it somewhere safe, for example in Notes. You can paste it back in with “Restore from backup”.</p>
    <textarea readonly>${code}</textarea>
    <div class="btns"><button class="btn green small" data-go="copy">📋 Copy code</button><button class="btn ghost small" data-go="ok">Close</button></div>`);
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
    <textarea placeholder="SNS1-..." style="-webkit-user-select:text;user-select:text"></textarea>
    <div class="btns"><button class="btn green small" data-go="go">Restore</button><button class="btn ghost small" data-go="ok">Cancel</button></div>`);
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
    <h2>Daily reward</h2>
    <div class="big">🎁</div>
    <p>Come back every day for bigger rewards!</p>
    <div class="daily-row">${DAILY.map((v, i) => `<div class="${i < d.day ? 'done' : i === d.day ? 'today' : ''}">Day ${i + 1}<br>${v}</div>`).join('')}</div>
    <div class="btns"><button class="btn green" data-go="claim">Claim ${amount} ${COIN}</button></div>`, { dismiss: false });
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
const dev = params.get('level'); // e.g. ?level=burger-3 for testing
const scr = params.get('screen'); // testing shortcuts
if (scr === 'map') openMap(); else if (scr === 'shop') openShop('burger'); else if (scr === 'levels') openLevels(params.get('r') || 'burger');
if (dev) {
  const [rid, n] = dev.split('-');
  if (getRest(rid)) startLevel(rid, +n || 1);
} else if (!S.seenIntro && !scr) {
  S.seenIntro = true; save();
  const card = modal(`<h2>Welcome, chef! 👩‍🍳</h2><div class="big">🍔🧁🍕🍣</div>
    <p>Run four restaurants, keep the customers happy, and build a food empire.</p>
    <div class="btns"><button class="btn green" data-go="go">Let's go!</button></div>`, { onClose: checkDaily });
  bind(card, { go: closeModal });
} else if (!scr) checkDaily();

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !params.has('nosw')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
