// Save data lives in localStorage on the device. Backup codes let it be moved or restored.
import { RESTAURANTS, LEVELS_PER, ACHIEVEMENTS, xpForLevel } from './data.js';

const KEY = 'sizzle-serve-save';

function fresh() {
  const rest = {};
  for (const r of RESTAURANTS) rest[r.id] = { open: !r.unlock, stars: Array(LEVELS_PER).fill(0), upg: {}, rushBest: 0 };
  return {
    v: 1, coins: 0, gems: 5, player: { level: 1, xp: 0 }, rest, ach: {},
    stats: { served: 0, lost: 0, bestCombo: 0, vip: 0, won: 0, flawless: 0, earned: 0, played: 0, critics: 0 },
    wheel: { last: '' },
    daily: { last: '', streak: 0 },
    settings: { sound: true, music: true, tips: true },
    seenIntro: false,
  };
}

function merge(base, data) {
  if (!data || typeof data !== 'object') return base;
  for (const k of Object.keys(base)) {
    if (!(k in data)) continue;
    const b = base[k], d = data[k];
    if (b && typeof b === 'object' && !Array.isArray(b)) base[k] = merge(b, d);
    else if (Array.isArray(b) && Array.isArray(d)) base[k] = b.map((x, i) => (typeof d[i] === typeof x ? d[i] : x));
    else if (typeof b === typeof d) base[k] = d;
  }
  return base;
}

export let S = fresh();

export function load() {
  try { S = merge(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { S = fresh(); }
  return S;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage unavailable */ }
}

export function reset() { S = fresh(); save(); return S; }

export const totalStars = () => Object.values(S.rest).reduce((a, r) => a + r.stars.reduce((x, y) => x + y, 0), 0);
export const restStars = (id) => S.rest[id].stars.reduce((x, y) => x + y, 0);
export const levelsWon = (id) => S.rest[id].stars.filter((s) => s > 0).length;

// Backup code: "SNS1-" + base64 of the JSON.
export function exportCode() {
  const bytes = new TextEncoder().encode(JSON.stringify(S));
  let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return 'SNS1-' + btoa(bin);
}

export function importCode(code) {
  const m = String(code).trim().match(/^SNS1-([A-Za-z0-9+/=\s]+)$/);
  if (!m) throw new Error('That is not a Sizzle & Serve backup code.');
  const bin = atob(m[1].replace(/\s/g, ''));
  const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  if (!data || data.v !== 1) throw new Error('Backup code is damaged.');
  S = merge(fresh(), data); save();
}

// Returns newly earned achievements and pays their rewards.
export function checkAchievements() {
  const got = [];
  const st = totalStars();
  for (const a of ACHIEVEMENTS) {
    if (S.ach[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(S, st); } catch { ok = false; }
    if (ok) { S.ach[a.id] = true; S.coins += a.reward; S.gems += a.gems || 0; got.push(a); }
  }
  if (got.length) save();
  return got;
}

export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

// Daily reward: returns {day, amount} if one is available today.
export function dailyAvailable() {
  if (S.daily.last === today()) return null;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yesterday = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
  const streak = S.daily.last === yesterday ? S.daily.streak : 0;
  return { day: streak % 7, streak };
}

// XP: returns the list of level-ups reached ({ level, coins, gems }), rewards already paid.
export function addXP(amount) {
  const ups = [];
  S.player.xp += Math.round(amount);
  while (S.player.xp >= xpForLevel(S.player.level)) {
    S.player.xp -= xpForLevel(S.player.level);
    S.player.level++;
    const reward = { level: S.player.level, coins: 100 * S.player.level, gems: 2 + Math.floor(S.player.level / 5) };
    S.coins += reward.coins; S.gems += reward.gems;
    ups.push(reward);
  }
  save();
  return ups;
}
export const wheelAvailable = () => S.wheel.last !== today();
