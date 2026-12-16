// End-to-end check in real (headless) Chrome with iPhone-like emulation.
// Plays a level by tapping wherever the tutorial pointer points. Usage: node tools/e2e.mjs [level] [outdir]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const level = process.argv[2] || 'burger-1';
const out = process.argv[3] || '.';
const portrait = process.argv.includes('--portrait');
const dragMode = process.argv.includes('--drag');
let drags = 0;
const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const prof = mkdtempSync(join(tmpdir(), 'sns-e2e-'));
const proc = spawn(CH, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { try { proc.kill(); } catch {} process.exit(1); });
process.on('exit', () => { try { proc.kill(); } catch {} });
const maxIter = Number(process.argv.find((a) => a.startsWith('--max='))?.split('=')[1] || 900);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
async function connect() {
  for (let i = 0; i < 50; i++) {
    try { const l = await (await fetch('http://127.0.0.1:9333/json')).json(); const p = l.find((x) => x.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch {}
    await wait(200);
  }
  throw new Error('chrome did not start');
}
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, name + '.png'), Buffer.from(r.data, 'base64')); };
const tap = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const drag = async (x0, y0, x1, y1) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let k = 1; k <= 8; k++) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * k / 8, y: y0 + (y1 - y0) * k / 8 }] }); await wait(16); }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
try {
  ws = new WebSocket(await connect());
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' '));
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: portrait ? 390 : 844, height: portrait ? 844 : 390, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url: `http://localhost:8765/?nosw&level=${level}&tutor&debug` });
  await wait(3500);
  await shot('e2e-start' + (portrait ? '-p' : ''));
  let taps = 0, shotMid = false;
  for (let i = 0; i < maxIter; i++) {
    const st = await ev(`(() => { const m = document.querySelector('#modal'); if (!m.classList.contains('hidden')) return {done: true, text: m.innerText.slice(0, 200)};
      const p = document.querySelector('.pointer'); if (!p || p.classList.contains('hidden')) return {};
      const t = document.querySelector('#scr-game ' + p.dataset.target); if (!t) return {}; const r = t.getBoundingClientRect(); let to = null; if (t.classList.contains('match') && !t.classList.contains('bakeme')) { const s = [...document.querySelectorAll('#scr-game .seat')].find((s) => s.querySelector('.bubble') && s.querySelector('.bubble').style.display !== 'none'); if (s) { const q = s.querySelector('.bubble').getBoundingClientRect(); to = { x: q.left + q.width / 2, y: q.top + q.height / 2 }; } } return { to, x: r.left + r.width / 2, y: r.top + r.height / 2, hint: document.querySelector('.hint').textContent }; })()`);
    if (!st) continue;
    if (i % 40 === 39) console.log('STALL?', i, JSON.stringify(await ev(`(() => { const p = document.querySelector('.pointer'); return { hidden: p && p.classList.contains('hidden'), target: p && p.dataset.target, hint: document.querySelector('.hint')?.textContent }; })()`)));
    if (st.done) { console.log('RESULT:', st.text.replace(/\s+/g, ' ')); break; }
    if (st.x != null) { if (dragMode && st.to) { await drag(st.x, st.y, st.to.x, st.to.y); drags++; } else await tap(st.x, st.y); taps++; if (taps === 6 && !shotMid) { shotMid = true; await shot('e2e-mid' + (portrait ? '-p' : '')); console.log('hint at tap 6:', st.hint); } }
    await wait(450);
  }
  await wait(2500);
  { const p = await ev("(() => { const b = document.querySelector('#modal [data-go=next]') || document.querySelector('#modal [data-go=menu]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, go: b.dataset.go }; })()"); if (p) { await tap(p.x, p.y); await wait(800); console.log('afterNext', p.go, '→', await ev("document.querySelector('.screen.on').id + ' ' + (document.querySelector('#modal').classList.contains('hidden') ? '' : document.querySelector('#modal h2').textContent)")); } }
  await wait(500);
  await shot('e2e-end' + (portrait ? '-p' : ''));
  console.log('drops:', JSON.stringify(await ev('window.__drops'))); console.log('taps:', taps, 'drags:', drags, 'errors:', errors.length ? errors : 'none');
} finally { proc.kill(); }
