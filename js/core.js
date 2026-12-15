// Pure game simulation. No DOM here, so it can be tested and bot-played in Node.
import { getRest, levelConfig, stationStats, itemKey, itemValue, SEATS, HOLD_SLOTS, LEVELS_PER } from './data.js';

export const COMBO_WINDOW = 6;
export const PILE_AUTO = 6; // uncollected coins are picked up automatically after this many seconds
export const RUSH_LIVES = 3;

function rushConfig(rid) {
  // Endless: customers from ever-harder levels, each with that level's patience.
  const customers = [];
  for (let n = 4; n <= LEVELS_PER && customers.length < 400; n++) {
    const c = levelConfig(rid, n);
    for (const x of c.customers) customers.push({ ...x, patience: c.patience, gap: x.gap * 0.9 });
  }
  const last = levelConfig(rid, LEVELS_PER);
  return { rid, n: 'rush', customers, tops: last.tops, side: true, drink: true, patience: last.patience, challenge: null, target: 0, star2: 0, star3: 0, rush: true };
}

export function createRun(rid, n, upg = {}, opts = {}) {
  const r = getRest(rid);
  const cfg = n === 'rush' ? rushConfig(rid) : levelConfig(rid, n);
  const boosters = opts.boosters || [];
  const st = stationStats(r, upg, boosters);
  const slots = (k) => Array.from({ length: k }, () => ({ s: 'empty', t: 0 }));
  return {
    r, cfg, st, rid, n, boosters, rush: !!cfg.rush,
    t: 0, coins: 0, served: 0, lost: 0, vipServed: 0, critics: 0, burnt: 0,
    combo: 0, bestCombo: 0, lastDone: -99,
    seats: Array(SEATS).fill(null),
    piles: Array(SEATS).fill(null), // { coins, t } waiting on the counter
    next: 0, nextAt: 1, uid: 0,
    main: slots(st.main.slots),
    side: cfg.side ? slots(st.side.slots) : [],
    drink: cfg.drink ? slots(st.drink.slots) : [],
    plates: Array(st.plates).fill(null), // null | { tops: [] }
    hold: Array(cfg.side ? HOLD_SLOTS : 0).fill(null), // null | 's'
    sel: -1, trash: false,
    events: [], over: false, result: null,
  };
}

const ev = (run, type, data = {}) => run.events.push({ type, ...data });
const waiting = (run) => run.seats.filter((c) => c && c.state === 'wait');

// Unserved items of waiting customers.
export function demand(run) {
  const out = [];
  for (const c of waiting(run)) c.order.forEach((it, i) => { if (!c.done[i]) out.push({ c, i, it, key: itemKey(it) }); });
  return out;
}

function needs(run, key, to) {
  if (to != null) return demand(run).find((d) => d.key === key && d.c === run.seats[to]) || null;
  return demand(run).filter((d) => d.key === key).sort((a, b) => a.c.p / a.c.maxP - b.c.p / b.c.maxP)[0] || null;
}

function serve(run, key, to) {
  const d = needs(run, key, to);
  if (!d) return false;
  const c = d.c;
  c.done[d.i] = true;
  c.p = Math.min(c.maxP, c.p + c.maxP * 0.18);
  ev(run, 'serve', { seat: run.seats.indexOf(c) });
  if (c.done.every(Boolean)) finish(run, c);
  return true;
}

function finish(run, c) {
  const seat = run.seats.indexOf(c);
  const base = c.order.reduce((s, it) => s + itemValue(run.r, it), 0) * (c.vip ? 2 : 1);
  const ratio = Math.max(0, c.p / c.maxP);
  const tip = base * 0.6 * ratio * run.st.tips;
  run.combo = run.t - run.lastDone <= COMBO_WINDOW ? run.combo + 1 : 1;
  run.lastDone = run.t;
  run.bestCombo = Math.max(run.bestCombo, run.combo);
  const comboBonus = run.combo > 1 ? Math.round(2 * (run.combo - 1) * run.r.price) : 0;
  const total = Math.round(base + tip + comboBonus);
  run.served++;
  if (c.vip) run.vipServed++;
  const gem = c.type === 'critic' && ratio > 0.4;
  if (gem) run.critics++;
  c.state = 'leave'; c.leaveT = 0; c.happy = true; c.paid = total;
  run.piles[seat] = { coins: total, t: 0 };
  ev(run, 'paid', { seat, coins: total, tip: Math.round(tip), combo: run.combo, vip: c.vip, gem, mood: ratio });
}

function collect(run, i) {
  const p = run.piles[i];
  if (!p) return false;
  run.coins += p.coins;
  run.piles[i] = null;
  ev(run, 'collect', { seat: i, coins: p.coins });
  return true;
}

export function step(run, dt) {
  if (run.over) return;
  run.t += dt;
  const tick = (slots, cook, burn, kind) => {
    slots.forEach((s, i) => {
      if (s.s === 'cook') {
        s.t += dt;
        if (s.t >= cook) { s.s = 'ready'; s.t = 0; ev(run, 'ready', { kind, i }); }
      } else if (s.s === 'ready' && burn) {
        s.t += dt;
        if (s.t >= burn) { s.s = 'burnt'; s.t = 0; run.burnt++; ev(run, 'burnt', { kind, i }); }
      }
    });
  };
  tick(run.main, run.st.main.cook, run.st.main.burn, 'main');
  tick(run.side, run.st.side.cook, run.st.side.burn, 'side');
  if (!run.r.drink.manual) for (const s of run.drink) if (s.s === 'empty') { s.s = 'cook'; s.t = 0; }
  tick(run.drink, run.st.drink.fill, 0, 'drink');

  run.seats.forEach((c, i) => {
    if (!c) return;
    if (c.state === 'wait') {
      c.p -= dt;
      if (c.p <= 0) {
        c.state = 'leave'; c.leaveT = 0; c.happy = false;
        run.lost++; run.combo = 0;
        ev(run, 'angry', { seat: i });
      }
    } else if (c.state === 'leave') {
      c.leaveT += dt;
      if (c.leaveT > 0.9) run.seats[i] = null;
    }
  });
  run.piles.forEach((p, i) => { if (p) { p.t += dt; if (p.t > PILE_AUTO) collect(run, i); } });
  if (run.t - run.lastDone > COMBO_WINDOW && run.combo) run.combo = 0;

  if (run.rush && run.lost >= RUSH_LIVES) { end(run); return; }

  const list = run.cfg.customers;
  if (run.next < list.length && run.t >= run.nextAt) {
    const free = run.seats.map((c, i) => (c || run.piles[i] ? -1 : i)).filter((i) => i >= 0);
    if (free.length) {
      const spec = list[run.next++];
      const seat = free[(run.next * 7) % free.length];
      const typeMul = spec.type === 'kid' ? 0.75 : spec.type === 'critic' ? 0.85 : spec.type === 'group' ? 1.25 : 1;
      const maxP = ((spec.patience || run.cfg.patience) + 4.5 * spec.order.length) * run.st.patience * (spec.vip ? 0.8 : 1) * typeMul;
      run.seats[seat] = { id: ++run.uid, seed: spec.seed, type: spec.type, vip: spec.vip, order: spec.order, done: spec.order.map(() => false), p: maxP, maxP, state: 'wait' };
      ev(run, 'arrive', { seat, vip: spec.vip, type: spec.type });
      run.nextAt = run.t + spec.gap;
    }
  }
  if (run.next >= list.length && run.seats.every((c) => !c)) end(run);
}

export function challengeOk(run) {
  const ch = run.cfg.challenge;
  if (!ch) return true;
  if (ch.type === 'noburn') return run.burnt <= (ch.k || 0);
  if (ch.type === 'nolose') return run.lost <= ch.k;
  if (ch.type === 'combo') return run.bestCombo >= ch.k;
  return true;
}

function end(run) {
  run.piles.forEach((p, i) => p && collect(run, i));
  run.over = true;
  const c = run.cfg;
  const chOk = challengeOk(run);
  let stars = run.coins >= c.star3 ? 3 : run.coins >= c.star2 ? 2 : run.coins >= c.target ? 1 : 0;
  if (!chOk || run.rush) stars = 0;
  run.result = {
    coins: run.coins, stars, win: run.rush ? true : stars > 0, served: run.served, lost: run.lost, bestCombo: run.bestCombo,
    vip: run.vipServed, critics: run.critics, burnt: run.burnt, total: run.rush ? run.served + run.lost : c.customers.length,
    challenge: c.challenge, challengeOk: chOk, rush: run.rush,
  };
  ev(run, 'end', run.result);
}

// ---- player actions ---------------------------------------------------------
const plateOk = (p, top) => p && !p.tops.includes(top);

function topTarget(run, top, at) {
  if (at != null) return plateOk(run.plates[at], top) ? at : -1;
  if (run.sel >= 0 && plateOk(run.plates[run.sel], top)) return run.sel;
  return run.plates.findIndex((p) => plateOk(p, top));
}

function addTop(run, top, at) {
  const i = topTarget(run, top, at);
  if (i < 0) { ev(run, 'nope'); return false; }
  const ids = run.r.board.toppings.map((t) => t.id);
  const p = run.plates[i];
  p.tops = [...p.tops, top].sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
  ev(run, 'top', { plate: i });
  return true;
}

function addBase(run, at) {
  const i = at != null ? (run.plates[at] ? -1 : at) : run.plates.findIndex((p) => !p);
  if (i < 0) { ev(run, 'nope'); return false; }
  run.plates[i] = { tops: [] };
  ev(run, 'base', { plate: i });
  return true;
}

export function plateKey(run, p) {
  if (!p) return null;
  if (!run.r.board.required.every((t) => p.tops.includes(t))) return null;
  return 'b:' + p.tops.join(',');
}

const bakes = (run) => run.r.main.feeds === 'bake';

export function act(run, a) {
  if (run.over) return false;
  switch (a.type) {
    case 'trash': run.trash = !run.trash; return true;
    case 'collect': return collect(run, a.i);
    case 'main': {
      const s = run.main[a.i];
      if (!s) return false;
      if (s.s === 'burnt' || ((run.trash || a.bin) && s.s !== 'empty')) { s.s = 'empty'; s.tops = null; run.trash = false; ev(run, 'bin'); return true; }
      if (bakes(run)) {
        if (s.s === 'ready') {
          if (serve(run, 'b:' + s.tops.join(','), a.to)) { s.s = 'empty'; s.tops = null; return true; }
          ev(run, 'nope'); return false;
        }
        return false; // the oven is filled from the plates
      }
      if (s.s === 'empty') { s.s = 'cook'; s.t = 0; ev(run, 'start', { st: 'main' }); return true; }
      if (s.s === 'ready') {
        const ok = run.r.main.feeds === 'base' ? addBase(run, a.plate) : addTop(run, run.r.main.topping, a.plate);
        if (ok) s.s = 'empty';
        return ok;
      }
      return false;
    }
    case 'base': return run.r.board.base ? addBase(run, a.plate) : false;
    case 'top': return run.cfg.tops.includes(a.id) ? addTop(run, a.id, a.plate) : false;
    case 'plate': {
      const p = run.plates[a.i];
      if (!p) { if (run.trash) run.trash = false; return false; }
      if (run.trash || a.bin) {
        run.plates[a.i] = null; run.trash = false;
        if (run.sel === a.i) run.sel = -1;
        ev(run, 'bin'); return true;
      }
      const key = plateKey(run, p);
      if (bakes(run) && key && a.to == null && (demand(run).some((d) => d.key === key) || a.oven != null)) {
        const o = a.oven != null && run.main[a.oven]?.s === 'empty' ? a.oven : run.main.findIndex((s) => s.s === 'empty');
        if (o < 0) { ev(run, 'nope'); return false; }
        run.main[o] = { s: 'cook', t: 0, tops: p.tops };
        run.plates[a.i] = null;
        if (run.sel === a.i) run.sel = -1;
        ev(run, 'bake', { plate: a.i, slot: o });
        return true;
      }
      if (!bakes(run) && key && serve(run, key, a.to)) {
        run.plates[a.i] = null;
        if (run.sel === a.i) run.sel = -1;
        return true;
      }
      run.sel = run.sel === a.i ? -1 : a.i;
      ev(run, 'select');
      return true;
    }
    case 'side': {
      const s = run.side[a.i];
      if (!s) return false;
      if (s.s === 'burnt' || ((run.trash || a.bin) && s.s !== 'empty')) { s.s = 'empty'; run.trash = false; ev(run, 'bin'); return true; }
      if (s.s === 'empty') { s.s = 'cook'; s.t = 0; ev(run, 'start', { st: 'side' }); return true; }
      if (s.s === 'ready') {
        if (serve(run, 's', a.to)) { s.s = 'empty'; return true; }
        if (a.to != null) { ev(run, 'nope'); return false; }
        const h = a.hold != null && !run.hold[a.hold] ? a.hold : run.hold.indexOf(null);
        if (h >= 0) { run.hold[h] = 's'; s.s = 'empty'; ev(run, 'hold'); return true; }
        ev(run, 'nope'); return false;
      }
      return false;
    }
    case 'hold': {
      if (!run.hold[a.i]) return false;
      if (run.trash || a.bin) { run.hold[a.i] = null; run.trash = false; ev(run, 'bin'); return true; }
      if (serve(run, 's', a.to)) { run.hold[a.i] = null; return true; }
      ev(run, 'nope'); return false;
    }
    case 'drink': {
      const s = run.drink[a.i];
      if (!s) return false;
      if (s.s === 'empty' && run.r.drink.manual) { s.s = 'cook'; s.t = 0; ev(run, 'start', { st: 'drink' }); return true; }
      if (s.s !== 'ready') return false;
      if (serve(run, 'd', a.to)) { s.s = 'empty'; return true; }
      ev(run, 'nope'); return false;
    }
  }
  return false;
}

// ---- helper "brain": used by the tutorial pointer and the test bot ------------
export function suggest(run) {
  const { r } = run;
  const D = demand(run);
  const want = (k) => D.filter((d) => d.key === k).length;
  const bake = bakes(run);
  // 0. coins waiting on the counter
  let i = run.piles.findIndex(Boolean); if (i >= 0) return { type: 'collect', i };
  // 1. clear burnt food
  i = run.main.findIndex((s) => s.s === 'burnt'); if (i >= 0) return { type: 'main', i };
  i = run.side.findIndex((s) => s.s === 'burnt'); if (i >= 0) return { type: 'side', i };
  // 1b. rescue food that is about to burn (use it, or bin it before it burns)
  if (run.st.main.burn) {
    i = run.main.findIndex((s) => s.s === 'ready' && s.t > run.st.main.burn * 0.6);
    if (i >= 0) {
      const usable = bake ? want('b:' + run.main[i].tops.join(','))
        : r.main.feeds === 'base' ? run.plates.includes(null) : run.plates.some((p) => p && !p.tops.includes(r.main.topping));
      if (usable && !run.trash) return { type: 'main', i };
      if (!usable && run.main[i].t > run.st.main.burn * 0.8) return run.trash ? { type: 'main', i } : { type: 'trash' };
    }
  }
  if (run.st.side.burn) {
    i = run.side.findIndex((s) => s.s === 'ready' && s.t > run.st.side.burn * 0.6);
    if (i >= 0 && !run.trash && (want('s') || run.hold.includes(null))) return { type: 'side', i };
    if (i >= 0 && run.side[i].t > run.st.side.burn * 0.8) return run.trash ? { type: 'side', i } : { type: 'trash' };
  }
  // 2. serve ready simple items
  if (want('d')) { i = run.drink.findIndex((s) => s.s === 'ready'); if (i >= 0) return { type: 'drink', i }; }
  if (want('s')) {
    i = run.hold.findIndex((h) => h); if (i >= 0) return { type: 'hold', i };
    i = run.side.findIndex((s) => s.s === 'ready'); if (i >= 0) return { type: 'side', i };
  }
  if (bake) {
    i = run.main.findIndex((s) => s.s === 'ready' && want('b:' + s.tops.join(',')));
    if (i >= 0) return { type: 'main', i };
  }
  // 3. finished plates: serve them (or bake them)
  for (let p = 0; p < run.plates.length; p++) {
    const k = plateKey(run, run.plates[p]);
    if (k && want(k) && (!bake || run.main.some((s) => s.s === 'empty'))) return { type: 'plate', i: p };
  }
  // 4. assign plates to board orders
  const boardNeeds = D.filter((d) => d.it.k === 'b').sort((a, b) => a.c.p - b.c.p);
  const free = [...boardNeeds];
  if (bake) for (const s of run.main) if (s.tops && (s.s === 'cook' || s.s === 'ready')) {
    const j = free.findIndex((d) => d.key === 'b:' + s.tops.join(',')); if (j >= 0) free.splice(j, 1);
  }
  const plan = [];
  run.plates.forEach((p, pi) => {
    if (!p) return;
    const j = free.findIndex((d) => p.tops.every((t) => d.it.tops.includes(t)));
    if (j < 0) { if (p.tops.length) plan.push({ pi, bad: true }); return; }
    plan.push({ pi, need: free[j].it.tops.filter((t) => !p.tops.includes(t)) });
    free.splice(j, 1);
  });
  const bad = plan.find((x) => x.bad);
  if (bad) return run.trash ? { type: 'plate', i: bad.pi } : { type: 'trash' };
  if (run.trash) return { type: 'trash' };
  const mainTop = r.main.feeds === 'topping' ? r.main.topping : null;
  // 4b. start cookers early
  const cooking = (sl) => sl.filter((s) => s.s === 'cook' || s.s === 'ready').length;
  if (!bake) {
    const emptyPlates = run.plates.filter((p) => !p).length;
    const mainNeed = mainTop ? plan.filter((x) => x.need.includes(mainTop)).length + Math.min(free.length, emptyPlates) : Math.min(free.length, emptyPlates + 1);
    if (mainNeed > cooking(run.main)) { i = run.main.findIndex((s) => s.s === 'empty'); if (i >= 0) return { type: 'main', i }; }
  }
  if (want('s') > cooking(run.side) + run.hold.filter(Boolean).length) {
    i = run.side.findIndex((s) => s.s === 'empty'); if (i >= 0) return { type: 'side', i };
  }
  if (r.drink.manual && want('d') > cooking(run.drink)) {
    i = run.drink.findIndex((s) => s.s === 'empty'); if (i >= 0) return { type: 'drink', i };
  }
  // 5. new bases for unassigned board orders
  if (free.length && run.plates.includes(null)) {
    if (r.main.feeds === 'base') {
      const ready = run.main.findIndex((s) => s.s === 'ready');
      if (ready >= 0) return { type: 'main', i: ready };
    } else return { type: 'base' };
  }
  // 4c. patties go onto waiting buns right away
  if (mainTop) {
    const ready = run.main.findIndex((s) => s.s === 'ready');
    const pi = plan.find((x) => x.need.includes(mainTop));
    if (ready >= 0 && pi) return topTarget(run, mainTop) === pi.pi ? { type: 'main', i: ready } : { type: 'plate', i: pi.pi };
  }
  for (const x of plan) {
    for (const t of x.need) {
      const target = topTarget(run, t);
      if (t === mainTop) {
        const ready = run.main.findIndex((s) => s.s === 'ready');
        if (ready < 0) continue;
        if (target !== x.pi) return { type: 'plate', i: x.pi };
        return { type: 'main', i: ready };
      }
      if (target !== x.pi) return { type: 'plate', i: x.pi };
      return { type: 'top', id: t };
    }
  }
  if (run.sel >= 0 && !plan.length) return { type: 'plate', i: run.sel };
  return null;
}
