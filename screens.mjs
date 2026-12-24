// Every page, every width, with results filled in: nothing may spill sideways and no button label may break.
// Run: npm run test:screens   (SITE=http://localhost:8787/ for a local server, SHOTS=dir to keep pictures)
import { openChrome, sleep } from './chrome.mjs';

const SITE = process.env.SITE ?? 'https://filekahan.ai-mcp-server.workers.dev/';
const WIDTHS = [320, 375, 414, 768, 861, 1024, 1280, 1920];
const fill = {
  '': `note.value = 'Met the nodal officer and they said the bonafide certificate needs a seal and signature'; logForm.requestSubmit();
       document.querySelector('input[value=at_institute]').click();
       chat.showPopover(); window.fetch = ((real) => (u, o) => String(u).includes('remark') ? Promise.resolve(Response.json({ meaning: 'The certificate is missing the institute seal and signature.', checks: ['Seal on the certificate', 'Signature of the principal'], steps: ['Get it stamped', 'Upload again'] })) : real(u, o))(window.fetch);
       remark.value = 'Bonafide certificate missing seal'; ai.requestSubmit()`,
  documents: `for (const [name, value] of [['aadhaar', 'Asha Kiran Patel'], ['bank', 'A. K. Patel'], ['marksheet', 'Patel Asha Kiran'], ['portal', 'Asha Kiran Patel']]) nameForm.elements[name].value = value;
              nameForm.dispatchEvent(new Event('input'))`,
  payment: `document.querySelectorAll('details').forEach((d) => d.open = true)`,
  help: `document.querySelectorAll('details').forEach((d) => d.open = true)`,
  privacy: '', terms: '',
};

// After many automated loads Google answers its translate script with a CAPTCHA page, which the
// security policy rightly refuses. Spot that redirect so it is not mistaken for our bug.
let throttled = false;
const watch = async (browser) => {
  browser.on((m) => { if (m.method === 'Network.responseReceivedExtraInfo' && /google\.com\/sorry/.test(m.params.headers.location ?? m.params.headers.Location ?? '')) throttled = true; });
  await browser.send('Network.enable');
};
const blockedByUs = (list) => list.filter((b) => !(throttled && b.includes('translate_a/element.js')));

const chrome = await openChrome();
let failures = 0;
try {
  await chrome.send('Page.enable');
  await watch(chrome);
  await chrome.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.blocked = []; addEventListener('securitypolicyviolation', (e) => window.blocked.push(e.effectiveDirective + ' ' + e.blockedURI));" });
  for (const [path, script] of Object.entries(fill)) {
    for (const width of WIDTHS) {
      await chrome.size(width, 850, 1, width < 800);
      await chrome.send('Page.navigate', { url: SITE + path });
      await sleep(1500);
      // Scripts must be attached first, or submitting a form reloads the page under the test.
      for (let i = 0; i < 100 && await chrome.run('document.readyState') !== 'complete'; i++) await sleep(200);
      await chrome.run(`localStorage.clear(); document.documentElement.style.scrollBehavior = 'auto'; 1`);
      if (script) await chrome.run(`(async () => { ${script}; await new Promise((r) => setTimeout(r, 1200)); })()`);
      const problems = await chrome.run(`(() => {
        const out = [];
        const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : '');
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push('page scrolls sideways');
        const brand = document.querySelector('.brand');
        if (brand.scrollWidth > brand.clientWidth + 1) out.push('header crowded: name overlaps the links');
        for (const e of document.querySelectorAll('body *')) {
          const r = e.getBoundingClientRect();
          if (!r.width || e.closest('.bone, [class*=goog], [class*=VIpgJd], #google_translate_element') /* Google's own hidden widgets */) continue;
          if (r.right > document.documentElement.clientWidth + 1 || r.left < -1) out.push('spills: ' + name(e));
          if (e.matches('button, .pill, .top a') && e.offsetParent) {
            const range = document.createRange(); range.selectNodeContents(e);
            if (range.getClientRects().length > 1 && r.height > 64) out.push('label breaks: ' + name(e) + ' "' + e.textContent + '"');
          }
        }
        return [...new Set(out)].slice(0, 6);
      })()`);
      problems.push(...blockedByUs(await chrome.run(`[...new Set(window.blocked)]`)).map((b) => 'blocked by security policy: ' + b));
      if (problems.length) { failures++; console.log(`/${path} @${width}:`, problems.join(' | ')); }
      if (process.env.SHOTS && [375, 1280].includes(width)) await chrome.snap(`${process.env.SHOTS}/${path || 'home'}-${width}.png`, true);
    }
  }
} finally {
  await chrome.close();
}
// Translation is the one feature that pulls in outside code: prove the policy lets it work.
const hindi = await openChrome();
try {
  await hindi.send('Page.enable');
  await watch(hindi);
  await hindi.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.blocked = []; addEventListener('securitypolicyviolation', (e) => window.blocked.push(e.effectiveDirective + ' ' + e.blockedURI));" });
  await hindi.size(1280, 850);
  await hindi.send('Page.navigate', { url: SITE });
  await sleep(2000);
  await hindi.run(`document.cookie = 'googtrans=/en/hi; path=/'; 1`);
  await hindi.send('Page.reload');
  await sleep(8000);
  const result = await hindi.run(`({ translated: /[\\u0900-\\u097F]/.test(document.querySelector('h1').textContent), blocked: [...new Set(window.blocked)] })`);
  result.blocked = blockedByUs(result.blocked);
  if (throttled && !result.translated) console.log('translation not checked: Google is rate-limiting this machine');
  else if (!result.translated || result.blocked.length) { failures++; console.log('translation:', JSON.stringify(result)); }
} finally {
  await hindi.close();
}
console.log(failures ? `${failures} screen(s) with problems` : `OK: ${Object.keys(fill).length} pages x ${WIDTHS.length} widths`);
process.exitCode = failures ? 1 : 0;
