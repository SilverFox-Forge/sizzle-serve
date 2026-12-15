// Plays every level with the helper brain at a human-ish speed and reports stars.
import { RESTAURANTS, LEVELS_PER, UPGRADES } from '../js/data.js';
import { createRun, step, act, suggest } from '../js/core.js';

const args = process.argv.slice(2);
const react = Number(args.find((a) => a.startsWith('--react='))?.split('=')[1] || 0.45);
const only = args.find((a) => a.startsWith('--only='))?.split('=')[1];
export function play(rid, n, upg, boosters = []) {
  const run = createRun(rid, n, upg, { boosters });
  let cd = 0, guard = 0;
  while (!run.over && guard++ < 60 * 60 * 40) {
    step(run, 1 / 20);
    run.events.length = 0;
    cd -= 1 / 20;
    if (cd <= 0) { const a = suggest(run); if (a) { act(run, a); cd = react; } }
  }
  return run.result;
}
const maxU = Object.fromEntries(UPGRADES.map((u) => [u.key, u.levels.length - 1]));
const midU = Object.fromEntries(UPGRADES.map((u) => [u.key, 1]));
let fails = 0;
for (const r of RESTAURANTS) {
  if (only && r.id !== only) continue;
  const rows = [];
  for (let n = 1; n <= LEVELS_PER; n++) {
    const a = play(r.id, n, {}), b = play(r.id, n, midU), c = play(r.id, n, maxU);
    rows.push(`${n}:${a.stars}${b.stars}${c.stars}${c.challengeOk ? '' : '!'}`);
    if (!c.win && !play(r.id, n, maxU, ['patience']).win) { fails++; rows[rows.length - 1] += 'X'; }
  }
  const rush = play(r.id, 'rush', maxU);
  console.log(r.id.padEnd(9), rows.join(' '), `| rush served ${rush.served}`);
}
console.log(fails ? `FAIL: ${fails} levels not won even fully upgraded` : 'OK: every level beatable when upgraded');
process.exit(fails ? 1 : 0);
