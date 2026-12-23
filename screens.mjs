// Every page, every width, with results filled in: nothing may spill sideways and no button label may break.
// Run: npm run test:screens   (SITE=http://localhost:8787/ for a local server, SHOTS=dir to keep pictures)
import { openChrome, sleep } from './chrome.mjs';

const SITE = process.env.SITE ?? 'https://ai-mcp-server.ai-mcp-server.workers.dev/';
const WIDTHS = [320, 375, 414, 768, 861, 1024, 1280, 1920];
const fill = {
  '': `note.value = 'Met the nodal officer and they said the bonafide certificate needs a seal and signature'; logForm.requestSubmit();
       document.querySelector('input[value=at_institute]').click();
       window.fetch = ((real) => (u, o) => String(u).includes('remark') ? Promise.resolve(Response.json({ meaning: 'The certificate is missing the institute seal and signature.', checks: ['Seal on the certificate', 'Signature of the principal'], steps: ['Get it stamped', 'Upload again'] })) : real(u, o))(window.fetch);
       remark.value = 'Bonafide certificate missing seal'; ai.requestSubmit()`,
  documents: `for (const [name, value] of [['aadhaar', 'Asha Kiran Patel'], ['bank', 'A. K. Patel'], ['marksheet', 'Patel Asha Kiran'], ['portal', 'Asha Kiran Patel']]) nameForm.elements[name].value = value;
              nameForm.dispatchEvent(new Event('input'))`,
  help: `document.querySelectorAll('details').forEach((d) => d.open = true)`,
  privacy: '', terms: '',
};

const chrome = await openChrome();
let failures = 0;
try {
  await chrome.send('Page.enable');
  for (const [path, script] of Object.entries(fill)) {
    for (const width of WIDTHS) {
      await chrome.size(width, 850, 1, width < 800);
      await chrome.send('Page.navigate', { url: SITE + path });
      await sleep(1500);
      await chrome.run(`localStorage.clear(); document.documentElement.style.scrollBehavior = 'auto'; 1`);
      if (script) await chrome.run(`(async () => { ${script}; await new Promise((r) => setTimeout(r, 1200)); })()`);
      const problems = await chrome.run(`(() => {
        const out = [];
        const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : '');
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push('page scrolls sideways');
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
      if (problems.length) { failures++; console.log(`/${path} @${width}:`, problems.join(' | ')); }
      if (process.env.SHOTS && [375, 1280].includes(width)) await chrome.snap(`${process.env.SHOTS}/${path || 'home'}-${width}.png`, true);
    }
  }
} finally {
  await chrome.close();
}
console.log(failures ? `${failures} screen(s) with problems` : `OK: ${Object.keys(fill).length} pages x ${WIDTHS.length} widths`);
process.exitCode = failures ? 1 : 0;
