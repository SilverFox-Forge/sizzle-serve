// Plays every level with the helper brain at a human-ish speed and reports stars.
import { RESTAURANTS, LEVELS_PER, UPGRADES } from '../js/data.js';
import { createRun, step, act, suggest } from '../js/core.js';

const args = process.argv.slice(2);
const react = Number(args.find((a) => a.startsWith('--react='))?.split('=')[1] || 0.45);
function play(rid, n, upg) {
  const run = createRun(rid, n, upg);
  let cd = 0, guard = 0;
  while (!run.over && guard++ < 60 * 60 * 20) {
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
  const rows = [];
  for (let n = 1; n <= LEVELS_PER; n++) {
    const a = play(r.id, n, {}), b = play(r.id, n, midU), c = play(r.id, n, maxU);
    rows.push(`${n}:${a.stars}${b.stars}${c.stars}(${a.lost}/${a.total})`);
    if (!c.win) fails++;
  }
  console.log(r.id.padEnd(7), rows.join(' '));
}
console.log(fails ? `FAIL: ${fails} levels unbeatable even fully upgraded` : 'OK: every level beatable when upgraded');
process.exit(fails ? 1 : 0);
