// End-to-end check in real (headless) Chrome with iPhone-like emulation.
// Plays a level by tapping wherever the tutorial pointer points. Usage: node tools/e2e.mjs [level] [outdir]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const level = process.argv[2] || 'burger-1';
const out = process.argv[3] || '.';
const portrait = process.argv.includes('--portrait');
const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const prof = mkdtempSync(join(tmpdir(), 'sns-e2e-'));
const proc = spawn(CH, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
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
  await send('Page.navigate', { url: `http://localhost:8765/?nosw&level=${level}&tutor` });
  await wait(3500);
  await shot('e2e-start' + (portrait ? '-p' : ''));
  let taps = 0, shotMid = false;
  for (let i = 0; i < 900; i++) {
    const st = await ev(`(() => { const m = document.querySelector('#modal'); if (!m.classList.contains('hidden')) return {done: true, text: m.innerText.slice(0, 200)};
      const p = document.querySelector('.pointer'); if (!p || p.classList.contains('hidden')) return {};
      const t = document.querySelector('#scr-game ' + p.dataset.target); if (!t) return {}; const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, hint: document.querySelector('.hint').textContent }; })()`);
    if (st.done) { console.log('RESULT:', st.text.replace(/\s+/g, ' ')); break; }
    if (st.x != null) { await tap(st.x, st.y); taps++; if (taps === 6 && !shotMid) { shotMid = true; await shot('e2e-mid' + (portrait ? '-p' : '')); console.log('hint at tap 6:', st.hint); } }
    await wait(450);
  }
  await wait(1500);
  await shot('e2e-end' + (portrait ? '-p' : ''));
  console.log('taps:', taps, 'errors:', errors.length ? errors : 'none');
} finally { proc.kill(); }
