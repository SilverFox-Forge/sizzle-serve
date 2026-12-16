// Clicks through the menus like a player (touch taps in phone emulation) and checks each step.
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const portrait = process.argv.includes('--portrait');
const out = process.argv[2] || '.';
const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9336', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'sns-flow-')), 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => proc.kill());
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let id = 0; const P = new Map(); const errors = [];
let u; for (let i = 0; i < 50 && !u; i++) { try { u = (await (await fetch('http://127.0.0.1:9336/json')).json()).find((x) => x.type === 'page')?.webSocketDebuggerUrl; } catch {} await wait(200); }
const ws = new WebSocket(u); await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && P.has(d.id)) { P.get(d.id)(d.result); P.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; P.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }))?.result?.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: portrait ? 390 : 844, height: portrait ? 844 : 390, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url: 'http://localhost:8765/?nosw' }); await wait(2500);
const screen = () => ev(`document.querySelector('.screen.on')?.id + (document.querySelector('#modal').classList.contains('hidden') ? '' : ' +modal:' + document.querySelector('#modal h2')?.textContent)`);
let fails = 0;
async function tap(sel, expect, label) {
  const p = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.offsetParent || x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!p) { console.log('✗', label, '- element not found:', sel); fails++; return; }
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(700);
  const s = await screen();
  const ok = !expect || s.includes(expect);
  if (!ok) fails++;
  console.log(ok ? '✓' : '✗', label, '→', s);
}
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, n + (portrait ? '-p' : '') + '.png'), Buffer.from(r.data, 'base64')); };
console.log('start →', await screen());
if (process.argv.includes('--quitdebug')) { await send('Page.navigate', { url: 'http://localhost:8765/?nosw&level=burger-1' }); await wait(4000); await tap('#scr-game [data-a=pause]', 'Paused', 'Pause'); console.log(await ev(`(() => { const b = document.querySelector('#modal [data-go=quit]'); const r = b.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height], top: document.elementFromPoint(r.left + r.width/2, r.top + r.height/2)?.outerHTML.slice(0, 120) }; })()`)); await tap('#modal [data-go=quit]', 'scr-levels', 'Quit'); process.exit(0); }
await tap('#modal .btn', 'scr-title', 'close welcome');
if ((await screen()).includes('modal')) await tap('#modal .btn', 'scr-title', 'claim daily');
await tap('#scr-title [data-go=play]', 'scr-map', 'Play');
await tap('#scr-map [data-go=wheel]', 'Lucky', 'Wheel');
await tap('#modal .xclose', 'scr-map', 'Close wheel');
await tap('#scr-map [data-go=wheel]', 'Lucky', 'Wheel again'); await tap('#modal [data-go=spin]', 'Lucky', 'Spin'); await wait(5000); await shot('flow-wheel');
await tap('#scr-map .bld[data-id=burger]', 'scr-levels', 'Open Sizzle Stack');
await tap('#scr-levels [data-go=p1]', 'scr-levels', 'Page 21-40');
await tap('#scr-levels [data-go=p0]', 'scr-levels', 'Page 1-20');
await tap('#scr-levels .lv[data-n="1"]', 'Level 1', 'Level 1');
await tap('#modal [data-go=boost][data-id=fast]', 'Level 1', 'Pick booster');
await ev(`document.querySelector('#modal .boost.on') ? 'on' : 'off'`).then((x) => console.log(x === 'on' ? '✓' : '✗', 'booster selected:', x));
await tap('#modal [data-go=go]', 'scr-game', "Let's cook"); await wait(3000);
await tap('#scr-game [data-a=pause]', 'Paused', 'Pause');
await tap('#modal [data-go=resume]', 'scr-game', 'Resume'); await wait(500);
await tap('#scr-game [data-a=pause]', 'Paused', 'Pause again');
await tap('#modal [data-go=quit]', 'scr-levels', 'Quit');
await tap('#scr-levels [data-go=shop]', 'scr-shop', 'Upgrades');
await tap('#scr-shop [data-go=back]', 'scr-levels', 'Back');
await tap('#scr-levels [data-go=back]', 'scr-map', 'Back to map');
await tap('#scr-map [data-go=ach]', 'Awards', 'Awards');
await ev(`(() => { const c = document.querySelector('#modal .card'); return c.scrollHeight > c.clientHeight; })()`).then((x) => console.log('awards scrollable:', x));
{ const c = await ev(`(() => { const r = document.querySelector('#modal .card').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); const pts = portrait ? [[c.x - 80, c.y], [c.x + 80, c.y]] : [[c.x, c.y + 80], [c.x, c.y - 80]]; await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] }); for (let k = 1; k <= 8; k++) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pts[0][0] + (pts[1][0] - pts[0][0]) * k / 8, y: pts[0][1] + (pts[1][1] - pts[0][1]) * k / 8 }] }); await wait(16); } await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); const st = await ev("document.querySelector('#modal .card').scrollTop"); console.log(st > 50 ? '✓' : '✗', 'awards drag-scroll, scrollTop =', st); }
await shot('flow-awards');
await tap('#modal [data-go=close]', 'scr-map', 'Close awards');
await tap('#scr-map [data-go=settings]', 'Settings', 'Settings');
await tap('#modal [data-go=how]', 'How to play', 'How to play');
await tap('#modal [data-go=ok]', 'scr-map', 'Got it');
await tap('#scr-map [data-go=back]', 'scr-title', 'Back to title');
console.log(fails ? `FAILED steps: ${fails}` : 'ALL STEPS OK', '| errors:', errors.length ? errors : 'none');
process.exit(0);
