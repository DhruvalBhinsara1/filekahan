// Rebuild public/tutorial.mp4 (phone) and tutorial-wide.mp4 (desktop): real screens from the live site, then one frame at a time.
// Needs Google Chrome and ffmpeg. Run: node video/make.mjs
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SITE = process.env.SITE ?? 'https://ai-mcp-server.ai-mcp-server.workers.dev/';
const FPS = 30;
const tmp = mkdtempSync(join(tmpdir(), 'tutorial-'));
const frames = join(tmp, 'frames');
mkdirSync(frames);
mkdirSync(join(here, 'screens'), { recursive: true });

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(tmp, 'profile')}`, '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank']);
const port = await new Promise((resolve, reject) => {
  chrome.stderr.on('data', (d) => { const m = String(d).match(/127\.0\.0\.1:(\d+)/); if (m) resolve(m[1]); });
  setTimeout(() => reject(new Error('Chrome did not start')), 20000);
});
const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((p) => p.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const waiting = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
const send = (method, params = {}) => new Promise((resolve, reject) => {
  waiting.set(++id, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
const run = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const size = (width, height, deviceScaleFactor, mobile) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile });
const snap = async (file) => writeFileSync(file, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

try {
  // A desktop cut and a phone cut, each with real screens taken at that size.
  const CUTS = [
    { name: 'tutorial', prefix: '', query: '', view: [390, 780, 2, true], canvas: [720, 1350] },
    { name: 'tutorial-wide', prefix: 'wide-', query: '?wide', view: [900, 645, 2, false], canvas: [1920, 1080] },
  ];
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.protocol === 'file:') window.EXPORT = true" });
  const show = (js) => run(`(async () => { ${js}; await new Promise(r => setTimeout(r, 900)); })()`);
  const centre = (selector) => run(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return [(r.x + r.width / 2) / innerWidth, (r.y + r.height / 2) / innerHeight, r.width / innerWidth, r.height / innerHeight]; })()`);

  for (const { name, prefix, query, view, canvas } of CUTS) {
    // 1. Real screens of the site.
    await size(...view);
    await send('Page.navigate', { url: SITE });
    await sleep(4000);
    await run(`document.documentElement.style.scrollBehavior='auto'; navigator.clipboard.writeText = async () => {}; document.getElementById('demo').remove(); 1`);
    const shot = (n) => snap(join(here, 'screens', `${prefix}${n}.png`));
    const taps = {};
    const narrow = view[3];

    await show(narrow ? `document.querySelector('.tiles').closest('fieldset').scrollIntoView(); scrollBy(0, -90)` : `checker.scrollIntoView()`);
    taps.pick = await centre('.tile:has(input[value=at_institute])');
    await shot('pick');
    // Selected look without moving the page: setting .checked fires no events.
    await show(`document.querySelector('input[value=at_institute]').checked = true`);
    await shot('picked');
    await show(`document.querySelector('input[value=at_institute]').checked = false`);
    await show(`document.querySelector('input[value=at_institute]').click(); await new Promise(r => setTimeout(r, 1500)); ${narrow ? 'answerBox.scrollIntoView()' : 'checker.scrollIntoView()'}`);
    taps.answer = await centre('#days');
    await shot('answer');
    await show(`document.getElementById('copy').scrollIntoView({ block: 'center' })`);
    taps.copy = await centre('#copy');
    await shot('copy');
    await show(`document.getElementById('copy').click()`);
    taps.copied = await centre('#copy');
    await shot('copied');
    // The AI can be busy; try a few times and never film an error message.
    for (let tries = 1; ; tries++) {
      await show(`remark.value = 'Income certificate not clear'; answer.textContent = ''; ai.requestSubmit(); await new Promise(r => setTimeout(r, 9000))`);
      const text = await run('answer.textContent');
      if (text.length > 80 && !/busy|Too many|limit|reach/.test(text.slice(0, 60))) break;
      if (tries === 4) throw new Error(`AI unavailable: ${text}`);
      await sleep(10000);
    }
    await show(`remarks.scrollIntoView(); ${narrow ? 'scrollBy(0, -70)' : ''}`);
    taps.remark = await centre('#answer');
    await shot('remark');

    // 2. The animation, frame by frame.
    await size(...canvas, 1, false);
    await send('Page.navigate', { url: `file://${join(here, 'tutorial.html')}${query}` });
    await sleep(3000);
    await run(`window.TAPS = ${JSON.stringify(taps)}; Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => 1)`);
    const total = Math.round((await run('DURATION')) * FPS);
    for (let f = 0; f < total; f++) {
      await run(`render(${f / FPS}); new Promise(r => requestAnimationFrame(() => r(1)))`);
      await snap(join(frames, `${String(f).padStart(4, '0')}.png`));
    }
    const video = join(here, '..', 'public', `${name}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, '%04d.png'), '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '7.5', '-i', video, '-frames:v', '1', '-q:v', '4', join(here, '..', 'public', `${name}.jpg`)]);
    console.log(`wrote public/${name}.mp4`);
  }
} finally {
  chrome.kill();
  await sleep(500);
  rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}
