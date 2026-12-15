// Pure game simulation. No DOM here, so it can be tested and bot-played in Node.
import { getRest, levelConfig, stationStats, itemKey, itemValue, SEATS, HOLD_SLOTS } from './data.js';

export const COMBO_WINDOW = 5;

export function createRun(rid, n, upg = {}) {
  const r = getRest(rid);
  const cfg = levelConfig(rid, n);
  const st = stationStats(r, upg);
  const slots = (k) => Array.from({ length: k }, () => ({ s: 'empty', t: 0 }));
  return {
    r, cfg, st, rid, n,
    t: 0, coins: 0, served: 0, lost: 0, vipServed: 0,
    combo: 0, bestCombo: 0, lastDone: -99,
    seats: Array(SEATS).fill(null),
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

function waiting(run) {
  return run.seats.filter((c) => c && c.state === 'wait');
}

// Unserved items of waiting customers.
export function demand(run) {
  const out = [];
  for (const c of waiting(run)) c.order.forEach((it, i) => { if (!c.done[i]) out.push({ c, i, it, key: itemKey(it) }); });
  return out;
}

function needs(run, key) {
  return demand(run).filter((d) => d.key === key).sort((a, b) => a.c.p / a.c.maxP - b.c.p / b.c.maxP)[0] || null;
}

function serve(run, key) {
  const d = needs(run, key);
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
  run.coins += total;
  run.served++;
  if (c.vip) run.vipServed++;
  c.state = 'leave'; c.leaveT = 0; c.happy = true; c.paid = total;
  ev(run, 'paid', { seat, coins: total, tip: Math.round(tip), combo: run.combo, vip: c.vip, mood: ratio });
}

export function step(run, dt) {
  if (run.over) return;
  run.t += dt;
  const tick = (slots, cook, burn) => {
    slots.forEach((s, i) => {
      if (s.s === 'cook') {
        s.t += dt;
        if (s.t >= cook) { s.s = 'ready'; s.t = 0; ev(run, 'ready', { i }); }
      } else if (s.s === 'ready' && burn) {
        s.t += dt;
        if (s.t >= burn) { s.s = 'burnt'; s.t = 0; ev(run, 'burnt', { i }); }
      }
    });
  };
  tick(run.main, run.st.main.cook, run.st.main.burn);
  tick(run.side, run.st.side.cook, run.st.side.burn);
  for (const s of run.drink) if (s.s === 'empty') { s.s = 'cook'; s.t = 0; }
  tick(run.drink, run.st.drink.fill, 0);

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
      if (c.leaveT > 0.8) run.seats[i] = null;
    }
  });
  if (run.t - run.lastDone > COMBO_WINDOW && run.combo) run.combo = 0;

  const list = run.cfg.customers;
  if (run.next < list.length && run.t >= run.nextAt) {
    const free = run.seats.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
    if (free.length) {
      const spec = list[run.next++];
      const seat = free[(run.next * 7) % free.length];
      const maxP = (run.cfg.patience + 4.5 * spec.order.length) * run.st.patience * (spec.vip ? 0.8 : 1);
      run.seats[seat] = { id: ++run.uid, face: spec.face, vip: spec.vip, order: spec.order, done: spec.order.map(() => false), p: maxP, maxP, state: 'wait' };
      ev(run, 'arrive', { seat, vip: spec.vip });
      run.nextAt = run.t + spec.gap;
    }
  }
  if (run.next >= list.length && run.seats.every((c) => !c)) end(run);
}

function end(run) {
  run.over = true;
  const c = run.cfg;
  const stars = run.coins >= c.star3 ? 3 : run.coins >= c.star2 ? 2 : run.coins >= c.target ? 1 : 0;
  run.result = { coins: run.coins, stars, win: stars > 0, served: run.served, lost: run.lost, bestCombo: run.bestCombo, vip: run.vipServed, total: c.customers.length };
  ev(run, 'end', run.result);
}

// ---- player actions ---------------------------------------------------------
const plateOk = (run, p, top) => p && !p.tops.includes(top);

function topTarget(run, top) {
  if (run.sel >= 0 && plateOk(run, run.plates[run.sel], top)) return run.sel;
  return run.plates.findIndex((p) => plateOk(run, p, top));
}

function addTop(run, top) {
  const i = topTarget(run, top);
  if (i < 0) { ev(run, 'nope'); return false; }
  const ids = run.r.board.toppings.map((t) => t.id);
  const p = run.plates[i];
  p.tops = [...p.tops, top].sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
  ev(run, 'top', { plate: i });
  return true;
}

function addBase(run) {
  const i = run.plates.findIndex((p) => !p);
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

export function act(run, a) {
  if (run.over) return false;
  switch (a.type) {
    case 'trash': run.trash = !run.trash; return true;
    case 'main': {
      const s = run.main[a.i];
      if (!s) return false;
      if (s.s === 'empty') { s.s = 'cook'; s.t = 0; ev(run, 'start', { st: 'main' }); return true; }
      if (s.s === 'burnt') { s.s = 'empty'; ev(run, 'bin'); return true; }
      if (s.s === 'ready') {
        const ok = run.r.main.feeds === 'base' ? addBase(run) : addTop(run, run.r.main.topping);
        if (ok) s.s = 'empty';
        return ok;
      }
      return false;
    }
    case 'base': return run.r.board.base ? addBase(run) : false;
    case 'top': return run.cfg.tops.includes(a.id) ? addTop(run, a.id) : false;
    case 'plate': {
      const p = run.plates[a.i];
      if (!p) { if (run.trash) run.trash = false; return false; }
      if (run.trash) {
        run.plates[a.i] = null; run.trash = false;
        if (run.sel === a.i) run.sel = -1;
        ev(run, 'bin'); return true;
      }
      const key = plateKey(run, p);
      if (key && serve(run, key)) {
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
      if (s.s === 'empty') { s.s = 'cook'; s.t = 0; ev(run, 'start', { st: 'side' }); return true; }
      if (s.s === 'burnt') { s.s = 'empty'; ev(run, 'bin'); return true; }
      if (s.s === 'ready') {
        if (serve(run, 's')) { s.s = 'empty'; return true; }
        const h = run.hold.indexOf(null);
        if (h >= 0) { run.hold[h] = 's'; s.s = 'empty'; ev(run, 'hold'); return true; }
        ev(run, 'nope'); return false;
      }
      return false;
    }
    case 'hold': {
      if (!run.hold[a.i]) return false;
      if (run.trash) { run.hold[a.i] = null; run.trash = false; ev(run, 'bin'); return true; }
      if (serve(run, 's')) { run.hold[a.i] = null; return true; }
      ev(run, 'nope'); return false;
    }
    case 'drink': {
      const s = run.drink[a.i];
      if (!s || s.s !== 'ready') return false;
      if (serve(run, 'd')) { s.s = 'empty'; return true; }
      ev(run, 'nope'); return false;
    }
  }
  return false;
}

// ---- helper "brain": used by the tutorial pointer and the test bot ------------
// Returns the next sensible action, or null.
export function suggest(run) {
  const { r } = run;
  const D = demand(run);
  const want = (k) => D.filter((d) => d.key === k).length;
  // 1. clear burnt food
  let i = run.main.findIndex((s) => s.s === 'burnt'); if (i >= 0) return { type: 'main', i };
  i = run.side.findIndex((s) => s.s === 'burnt'); if (i >= 0) return { type: 'side', i };
  // 2. serve ready simple items
  if (want('d')) { i = run.drink.findIndex((s) => s.s === 'ready'); if (i >= 0) return { type: 'drink', i }; }
  if (want('s')) {
    i = run.hold.findIndex((h) => h); if (i >= 0) return { type: 'hold', i };
    i = run.side.findIndex((s) => s.s === 'ready'); if (i >= 0) return { type: 'side', i };
  }
  // 3. serve finished plates
  for (let p = 0; p < run.plates.length; p++) {
    const k = plateKey(run, run.plates[p]);
    if (k && want(k)) return { type: 'plate', i: p };
  }
  // 4. assign plates to board orders and work on them
  const boardNeeds = D.filter((d) => d.it.k === 'b').sort((a, b) => a.c.p - b.c.p);
  const free = [...boardNeeds];
  const plan = [];
  run.plates.forEach((p, pi) => {
    if (!p) return;
    const j = free.findIndex((d) => p.tops.every((t) => d.it.tops.includes(t)));
    if (j < 0) { plan.push({ pi, bad: true }); return; }
    plan.push({ pi, need: free[j].it.tops.filter((t) => !p.tops.includes(t)) });
    free.splice(j, 1);
  });
  const bad = plan.find((x) => x.bad);
  if (bad) return run.trash ? { type: 'plate', i: bad.pi } : { type: 'trash' };
  if (run.trash) return { type: 'trash' };
  const mainTop = r.main.feeds === 'topping' ? r.main.topping : null;
  // 4b. start cookers early: cooking takes time, tapping is quick
  const cooking = (sl) => sl.filter((s) => s.s === 'cook' || s.s === 'ready').length;
  const mainNeed = mainTop
    ? plan.filter((x) => x.need.includes(mainTop)).length + free.length
    : free.length;
  if (mainNeed > cooking(run.main)) { i = run.main.findIndex((s) => s.s === 'empty'); if (i >= 0) return { type: 'main', i }; }
  if (want('s') > cooking(run.side) + run.hold.filter(Boolean).length) {
    i = run.side.findIndex((s) => s.s === 'empty'); if (i >= 0) return { type: 'side', i };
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
  // 5. new bases for unassigned board orders
  if (free.length && run.plates.includes(null)) {
    if (r.main.feeds === 'base') {
      const ready = run.main.findIndex((s) => s.s === 'ready');
      if (ready >= 0) return { type: 'main', i: ready };
    } else return { type: 'base' };
  }
  if (run.sel >= 0 && !plan.length) return { type: 'plate', i: run.sel };
  return null;
}
