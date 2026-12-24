// Rebuild public/tutorial.mp4 (phone) and tutorial-wide.mp4 (desktop): real screens from the live site, then one frame at a time.
// Needs Google Chrome and ffmpeg. Run: node video/make.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChrome, sleep } from '../chrome.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const SITE = process.env.SITE ?? 'https://filekahan.ai-mcp-server.workers.dev/';
const FPS = 30;
const tmp = mkdtempSync(join(tmpdir(), 'tutorial-'));
const frames = join(tmp, 'frames');
mkdirSync(frames);
mkdirSync(join(here, 'screens'), { recursive: true });

const chrome = await openChrome();
const { send, run, size, snap } = chrome;

try {
  // A desktop cut and a phone cut, each with real screens taken at that size.
  const CUTS = [
    { name: 'tutorial', prefix: '', query: '', view: [390, 780, 2, true], canvas: [720, 1350] },
    { name: 'tutorial-wide', prefix: 'wide-', query: '?wide', view: [900, 645, 2, false], canvas: [1920, 1080] },
    // The post for X: 4:5, its own film, kept out of public/ so the site does not serve it.
    { name: 'filekahan-x', prefix: 'x-', query: '', view: [390, 780, 2, true], canvas: [1080, 1350], page: 'x.html', folder: ['..', 'docs'] },
  ].filter((cut) => !process.argv[2] || cut.name === process.argv[2]); // node video/make.mjs filekahan-x

  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.protocol === 'file:') window.EXPORT = true" });
  const show = (js) => run(`(async () => { ${js}; await new Promise(r => setTimeout(r, 900)); })()`);
  const centre = (selector) => run(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return [(r.x + r.width / 2) / innerWidth, (r.y + r.height / 2) / innerHeight, r.width / innerWidth, r.height / innerHeight]; })()`);

  for (const { name, prefix, query, view, canvas, page = 'tutorial.html', folder = ['..', 'public'] } of CUTS) {
    // 1. Real screens of the site.
    await size(...view);
    await send('Page.navigate', { url: SITE });
    await sleep(4000);
    await run(`document.documentElement.style.scrollBehavior='auto'; navigator.clipboard.writeText = async () => {}; document.getElementById('demo').remove(); 1`);
    // The tiles are large pictures: a screen shot taken mid-download shows them half drawn.
    await run(`Promise.all([...document.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))).then(() => 1)`);
    await sleep(1000);
    const shot = (n) => snap(join(here, 'screens', `${prefix}${n}.png`));
    const taps = {};
    const narrow = view[3];

    await show(`document.querySelector('.tiles').scrollIntoView(); scrollBy(0, ${narrow ? -90 : -150})`);
    taps.pick = await centre('.tile:has(input[value=at_institute])');
    await shot('pick');
    // Selected look without moving the page: setting .checked fires no events.
    await show(`document.querySelector('input[value=at_institute]').checked = true`);
    await shot('picked');
    await show(`document.querySelector('input[value=at_institute]').checked = false`);
    await show(`document.querySelector('input[value=at_institute]').click(); for (let i = 0; i < 100 && !document.querySelector('#days span'); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 1500)); ${narrow ? 'answerBox.scrollIntoView()' : 'checker.scrollIntoView()'}`);
    taps.answer = await centre('#days span');
    await shot('answer');
    await show(`document.getElementById('copy').scrollIntoView({ block: 'center' })`);
    taps.copy = await centre('#copy');
    await shot('copy');
    await show(`document.getElementById('copy').click()`);
    taps.copied = await centre('#copy');
    await shot('copied');
    // The AI can be busy; try a few times and never film an error message.
    for (let tries = 1; ; tries++) {
      await show(`remark.value = 'Income certificate not clear'; ai.requestSubmit(); await new Promise(r => setTimeout(r, 9000))`);
      if (await run(`!!answer.querySelector('.card:not(.loading):not(.error)')`)) break;
      if (tries === 4) throw new Error(`AI unavailable: ${await run('answer.textContent')}`);
      await sleep(10000);
    }
    await show(narrow ? `answer.scrollIntoView(); scrollBy(0, -70)` : `remarks.scrollIntoView()`);
    taps.remark = await centre('#answer');
    await shot('remark');

    // The documents page, with made-up sample names.
    await send('Page.navigate', { url: new URL('documents', SITE).href });
    await sleep(3000);
    await show(`document.documentElement.style.scrollBehavior = 'auto';
      for (const [k, v] of [['aadhaar', 'Asha Kiran Patel'], ['bank', 'A. K. Patel'], ['marksheet', 'Patel Asha Kiran'], ['portal', 'Asha Kiran Patel']]) nameForm.elements[k].value = v;
      nameForm.dispatchEvent(new Event('input'));
      await new Promise(r => setTimeout(r, 500));
      ${narrow ? 'nameResult.scrollIntoView(); scrollBy(0, -250)' : 'names.scrollIntoView()'}`);
    taps.names = await centre('#nameResult');
    await shot('names');

    // 2. The animation, frame by frame.
    await size(...canvas, 1, false);
    await send('Page.navigate', { url: `file://${join(here, page)}${query}` });

    await sleep(3000);
    await run(`window.TAPS = ${JSON.stringify(taps)}; Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => 1)`);
    const total = Math.round((await run('DURATION')) * FPS);
    for (let f = 0; f < total; f++) {
      await run(`render(${f / FPS}); new Promise(r => requestAnimationFrame(() => r(1)))`);
      await snap(join(frames, `${String(f).padStart(4, '0')}.png`));
    }
    const video = join(here, ...folder, `${name}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, '%04d.png'), '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video]);
    if (folder.at(-1) === 'public') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '7.5', '-i', video, '-frames:v', '1', '-q:v', '4', join(here, ...folder, `${name}.jpg`)]);
    console.log(`wrote ${folder.at(-1)}/${name}.mp4`);
  }
} finally {
  await chrome.close();
  rmSync(tmp, { recursive: true, force: true });
}
