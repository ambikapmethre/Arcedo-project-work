// Headless Chrome screenshot + console-error check, no dependencies (Node 22+ WebSocket).
// usage: node tools/shoot.mjs <outDir> <width> <height> [step=0.9] [flags]
//   flags: "rm" = emulate prefers-reduced-motion, "mobile" = mobile emulation
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [outDir, W = '1440', H = '900', stepArg = '0.9', ...flags] = process.argv.slice(2);
const width = +W, height = +H, step = +stepArg;
mkdirSync(outDir, { recursive: true });
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), 'arc-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 50; i++) {
  try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = list.find((t) => t.type === 'page'); if (target) break; } catch {}
  await sleep(200);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  if (m.method === 'Log.entryAdded' && ['error', 'warning'].includes(m.params.entry.level)) errors.push('LOG ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;

await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: flags.includes('mobile') });
if (flags.includes('rm')) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const url = process.env.URL || pathToFileURL(resolve('index.html')).href;
await send('Page.navigate', { url });
await sleep(+(process.env.WAIT || 4200));
if (process.env.PROBE) { // evaluate a JS file against the page, print JSON, optionally screenshot
  const { readFileSync } = await import('node:fs');
  const out = await ev(readFileSync(process.env.PROBE, 'utf8'));
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
  await sleep(1500);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 });
  writeFileSync(join(outDir, 'probe.jpg'), Buffer.from(shot.data, 'base64'));
  ws.close(); proc.kill(); process.exit(0);
}

if (flags.includes('form')) {
  const run = async (label, js) => console.log(label.padEnd(34), JSON.stringify(await ev(js)));
  const state = `({invalid:[...document.querySelectorAll('#form .field.invalid input,#form .field.invalid select')].map(e=>e.name), sent:document.querySelector('#form').classList.contains('is-sent'), focus:document.activeElement.id||document.activeElement.className})`;
  const submit = `document.querySelector('#form').requestSubmit();`;
  await run('empty submit', submit + state);
  await run('bad phone (5 digits)', `(()=>{const f=document.querySelector('#form');f.name.value='Asha';f.company.value='Acme Mills';f.phone.value='12345';f.site.value='Rooftop';f.requestSubmit();return ${state}})()`);
  await run('honeypot filled, valid data', `(()=>{const f=document.querySelector('#form');f.phone.value='+91 98480 22338';f.website.value='spam';f.requestSubmit();return ${state}})()`);
  await run('valid submit', `(()=>{const f=document.querySelector('#form');f.website.value='';f.requestSubmit();return ${state}})()`);
  await run('project filter: Floating', `(()=>{document.querySelector('[data-chip=Floating]').click();return [document.querySelectorAll('.lrow:not([hidden])').length, document.querySelector('#count').textContent]})()`);
  await run('project filter: Carports', `(()=>{document.querySelector('[data-chip=Carports]').click();return [document.querySelectorAll('.lrow:not([hidden])').length, document.querySelector('#count').textContent]})()`);
  await run('market chip: UAE', `(()=>{document.querySelector('[data-focus=ae]').click();return document.querySelector('#map').dataset.focus})()`);
  await run('internal anchors resolve', `[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h))`);
  console.log('console errors/warnings:', errors.length ? errors.join(' | ') : 'none');
  ws.close(); proc.kill(); process.exit(0);
}
const docH = await ev('document.documentElement.scrollHeight');
const overflowX = await ev('document.documentElement.scrollWidth > window.innerWidth ? document.documentElement.scrollWidth : 0');
console.log(`doc height ${docH}, horizontal overflow: ${overflowX || 'none'}`);
let n = 0;
for (let y = 0; y < docH; y += Math.round(height * step)) {
  await ev(`window.scrollTo(0, ${y})`);
  await sleep(1300);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
  writeFileSync(join(outDir, `s${String(n++).padStart(2, '0')}_${y}.jpg`), Buffer.from(shot.data, 'base64'));
}
// widest element check
const wide = await ev(`[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'}).slice(0,8).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right)).join(' | ')`);
console.log('elements past right edge:', wide || 'none');
console.log('console errors/warnings:', errors.length ? '\n  ' + errors.join('\n  ') : 'none');
ws.close(); proc.kill();
