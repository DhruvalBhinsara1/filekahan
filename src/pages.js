import layout from './layout.js';
import { SCHEMES, STAGES, SOURCES, HELP, PAYMENT, PAY_SOURCES } from './data.js';
import { paymentLetter } from './logic.js';

// Picture and plain-words hint for each portal status.
const TILE = {
  not_submitted: ['you', 'Form not sent'],
  at_institute: ['institute', 'College is checking'],
  defective: ['defective', 'Sent back to fix'],
  at_district_state_ministry: ['district', 'With government officers'],
  payment: ['payment', 'Approved, no money yet'],
  rejected: ['rejected', 'Will not be processed'],
};

const chips = Object.entries(SCHEMES).map(([key, v], i) =>
  `<label class="chip"><input type="radio" name="scheme" value="${key}"${i === 0 ? ' checked' : ''}><span>${v.label}</span></label>`).join('');
const tiles = Object.entries(STAGES).map(([key, v]) =>
  `<label class="tile"><input type="radio" name="stage" value="${key}"><img src="/${TILE[key][0]}.png" width="640" height="640" alt=""><span><b>${v.label.replaceAll('/', '/<wbr>')}</b><small>${TILE[key][1]}</small></span></label>`).join('');

const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const head = (title, text) => `<header class="page-head"><div class="wrap"><h1>${title}</h1><p>${text}</p></div></header>`;

export const home = layout({
  title: 'NSP Scholarship Stuck? See Who Has Your File | FileKahan',
  description: 'National Scholarship Portal (NSP) application pending at institute, defective or not paid? See who has your file, the days left and get a follow-up letter. Free.',
  path: '/',
  data: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'FileKahan', url: 'https://filekahan.ai-mcp-server.workers.dev/',
    description: 'Helps students with a stuck National Scholarship Portal (NSP) application: who has it, days left, follow-up letter and document checks.',
    applicationCategory: 'EducationalApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    author: { '@type': 'Person', name: 'Dhruval Bhinsara' },
  },
  script: 'home.js',
  body: `
<header class="hero"><div class="wrap">
  <div class="intro">
    <h1>Where is your scholarship stuck?</h1>
    <p>See who has your National Scholarship Portal (NSP) application, how many days are left, and get the letter to send.</p>
    <a class="pill on-dark" href="#checker">Pick my portal status</a>
    <p class="free">Free. No login.</p>
  </div>
  <img src="/hero.png" width="1100" height="800" fetchpriority="high" alt="Application files stacked at a closed barrier">
</div></header>

<main>
<div class="wrap layout" id="checker">
  <form id="check">
    <h2>What does your portal say?</h2>
    <fieldset><legend>Your scholarship</legend><div class="chips">${chips}</div></fieldset>
    <fieldset><legend class="sr">Your portal status</legend><div class="tiles">${tiles}</div></fieldset>
  </form>

  <section class="answer" id="answerBox" aria-live="polite">
    <div id="empty"><p class="dash" aria-hidden="true">––</p><p>Tap your status to see the days left, who has your file and what to do.</p></div>
    <p id="error" role="alert" hidden></p>
    <div id="result" hidden>
      <p id="days"></p>
      <p id="daysText"></p>
      <p id="asof"></p>
      <ol id="track" aria-label="Where your file is"><li>You</li><li>Institute</li><li>District / State</li><li>Money</li></ol>
      <div class="do"><b>Do this now</b><p id="next"></p></div>
      <p id="paylink" hidden><a class="pill" href="/payment">Find why the money is stuck</a></p>
      <h3>Who has your file</h3>
      <p><b id="holder"></b><br><span id="meaning"></span></p>
      <div class="actions">
        <button type="button" id="copy">Copy follow-up letter</button>
        <button type="button" class="soft" id="remind">Add last date to calendar</button>
        <a class="pill soft" href="#follow">Note a visit</a>
      </div>
      <details><summary>Read or edit the letter</summary>
        <p class="small">Replace the words in [brackets] before sending.</p>
        <textarea id="letter" aria-label="Follow-up letter"></textarea>
      </details>
      <details><summary>Helplines and official sources</summary>
        <ul id="help"></ul>
        <p class="small" id="sources"></p>
      </details>
    </div>
  </section>
</div>

<div class="wrap features">
  <a class="feature" href="/payment"><img src="/payment.png" width="640" height="640" alt="" loading="lazy"><span class="words"><b>Approved, but no money?</b><span class="pill">Find the reason</span></span></a>
  <a class="feature" href="/documents"><img src="/defective.png" width="640" height="640" alt="" loading="lazy"><span class="words"><b>Fix files before they reject you</b><span class="pill">Check documents</span></span></a>
</div>

<section class="grey" id="guide"><div class="wrap how">
  <div>
    <h2>How it works</h2>
    <ol class="rows">
      <li><b>Pick your status</b><span>As your portal shows it.</span></li>
      <li><b>See days left</b><span>And who has your file.</span></li>
      <li><b>Send the letter</b><span>Fill the [brackets] and hand it in.</span></li>
      <li><b>Stuck on a remark?</b><span>Paste the officer's words below.</span></li>
    </ol>
  </div>
  <video id="demo" disablepictureinpicture autoplay muted loop playsinline preload="metadata" aria-label="21 second silent tutorial. The same steps are written beside it."></video>
</div></section>

<section class="band" id="remarks"><div class="wrap ai-grid">
  <div>
    <h2>Confusing remark?</h2>
    <form id="ai">
      <label>Officer remark <textarea id="remark" rows="4" maxlength="500" required placeholder="Example: Income certificate not clear"></textarea></label>
      <p class="small">Read by an AI on Cloudflare. No names or ID numbers. AI can be wrong. <a href="/privacy">Privacy</a></p>
      <button id="explain">Explain this remark</button>
    </form>
  </div>
  <div id="answer" aria-live="polite">
    <div class="ai-empty"><b>Your AI explanation appears here</b><p>What it means, what to check, what to do next.</p></div>
  </div>
</div></section>

<section class="band wrap" id="follow">
  <h2>Visit diary</h2>
  <form id="logForm">
    <label>Who did you meet? What did they say? <input type="text" id="note" required maxlength="300"></label>
    <button class="soft">Save with today's date</button>
  </form>
  <ul id="log" class="notranslate" translate="no"></ul>
  <p class="small">Stays in this browser.</p>
</section>
</main>`,
});

export const documents = layout({
  title: 'Compress Scholarship Documents to 200 KB, Check Name Mismatch | FileKahan',
  description: 'Make a certificate or passbook scan fit the NSP upload limit as PDF or JPG, and check your name matches on Aadhaar, bank and marksheet. Nothing is uploaded.',
  path: '/documents',
  script: 'docs.js',
  body: `${head('Fix it before they reject it', 'Check your files and names before you upload. Everything stays on your device.')}
<main class="wrap">
<section class="band tool" id="fit">
  <div>
    <h2>Make a scan fit</h2>
    <form id="fitForm">
      <label>Photo or scan (JPG or PNG) <input type="file" id="file" accept="image/jpeg,image/png,image/webp" required></label>
      <label>Size limit <select id="limit"><option value="100">100 KB</option><option value="200" selected>200 KB</option><option value="500">500 KB</option></select></label>
      <label>Save as <select id="format"><option value="pdf">PDF</option><option value="jpg">JPG</option></select></label>
      <button id="fitButton">Make it fit</button>
    </form>
    <p class="small">The ${link(SOURCES.sop, 'NSP procedure document (2019)')} asks for PDF or JPEG up to 200 KB. Check the limit shown next to your upload box.</p>
  </div>
  <div id="fitResult" aria-live="polite"><div class="ai-empty"><b>Your smaller file appears here</b><p>Zoom in and check that every word and the seal can be read.</p></div></div>
</section>

<section class="band tool" id="names">
  <div>
    <h2>Do your names match?</h2>
    <form id="nameForm" class="notranslate" translate="no">
      <label>Name on Aadhaar <input type="text" name="aadhaar" autocomplete="off"></label>
      <label>Name on bank passbook <input type="text" name="bank" autocomplete="off"></label>
      <label>Name on marksheet <input type="text" name="marksheet" autocomplete="off"></label>
      <label>Name on portal application <input type="text" name="portal" autocomplete="off"></label>
    </form>
  </div>
  <div id="nameResult" aria-live="polite"><div class="ai-empty"><b>Differences appear as you type</b><p>Start with the Aadhaar name, then any other.</p></div></div>
</section>
</main>`,
});

const problems = Object.entries(PAYMENT).map(([key, p]) => `<details id="${key}">
    <summary>${p.label}</summary>
    <p class="small">What you may see: ${p.messages.map((m) => `<q translate="no">${m.replace('&', '&amp;')}</q>`).join(' ')}</p>
    <p>${p.why}</p>
    <ol class="steps">${p.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
    <textarea class="letter" aria-label="Letter for: ${p.label}">${paymentLetter(key)}</textarea>
    <button type="button" data-copy>Copy letter</button>
  </details>`).join('');

export const payment = layout({
  title: 'NSP Scholarship Approved but Money Not Received? Fix It | FileKahan',
  description: 'PFMS shows a rejected payment, Aadhaar not seeded or invalid account? See what it means, where to go and copy the letter. Free.',
  path: '/payment',
  script: 'payment.js',
  body: `${head('Approved, but no money?', 'Find what PFMS shows. Open it to see why, what to do and the letter to hand in.')}
<main class="wrap prose">
  <p>First ${link(PAY_SOURCES.trackPayment, 'check your payment on PFMS')}, then ${link(PAY_SOURCES.seedingStatus, 'your bank seeding status on myAadhaar')}.</p>
  ${problems}
  <h2>Something else?</h2>
  <p>${HELP[1]}. ${HELP[0]}. Or ${link(PAY_SOURCES.grievance, 'register a grievance')}.</p>
  <p class="small">Messages and fixes come from the ${link(PAY_SOURCES.pfmsRemedies, 'PFMS remedies table')}, the ${link(PAY_SOURCES.seedingForm, 'Aadhaar seeding process')}, a ${link(PAY_SOURCES.successFaq, 'scholarship scheme FAQ')} and the ${link(PAY_SOURCES.sop, 'NSP procedure document')}.</p>
</main>`,
});

export const help = layout({
  title: 'NSP Helpline, Nodal Officer and Grievance: Who to Contact | FileKahan',
  description: 'Scholarship stuck? Who to contact, in order: institute nodal officer, district officer, NSP helpline, PFMS and grievance. What each NSP status means.',
  path: '/help',
  body: `${head('Who to go to', 'Start at the top. Move down only if nothing happens.')}
<main class="wrap prose">
  <ol class="steps">
    <li><b>Your Institute Nodal Officer</b><span>First stop for pending or defective applications. Take your application ID and documents.</span></li>
    <li><b>District, State or Ministry Nodal Officer</b><span>After your institute has verified it. ${link(SOURCES.officers, 'Official officer list')}.</span></li>
    <li><b>NSP helpdesk</b><span>${HELP[0]}</span></li>
    <li><b>PFMS, for money not received</b><span><a href="/payment">Find your problem first</a>. ${HELP[1]}</span></li>
    <li><b>Grievance</b><span>${link(SOURCES.grievance, 'Register a grievance')} and keep the reference number.</span></li>
  </ol>

  <h2>What each status means</h2>
  <dl>${Object.values(STAGES).map((s) => `<dt>${s.label}</dt><dd><b>With: ${s.holder}.</b> ${s.meaning} ${s.next}</dd>`).join('')}</dl>

  <h2>Questions</h2>
  <details><summary>Does this check my application?</summary><p>No. It cannot see your account. You pick the status your portal shows.</p></details>
  <details><summary>Is this a government website?</summary><p>No. FileKahan is a free, independent helper for students, built by a student. The ${link('https://scholarships.gov.in', 'official portal')} always wins.</p></details>
  <details><summary>Where do the dates come from?</summary><p>From ${link(SOURCES.dates, 'the official scholarship list')}, read every 6 hours.</p></details>
  <details><summary>My state scholarship is not here.</summary><p>State portals are not covered.</p></details>
</main>`,
});

export const privacy = layout({
  title: 'Privacy | FileKahan',
  path: '/privacy',
  description: 'What FileKahan sends, where it goes and what stays on your device.',
  body: `${head('Privacy', 'No account. No ads. No analytics added by us. Last updated 23 December 2026.')}
<main class="wrap prose">
  <h2>What goes where</h2>
  <dl>
    <dt>Status check</dt><dd>The scheme and status you tap are sent to our server on Cloudflare to build the answer. We do not save them.</dd>
    <dt>AI remark explainer</dt><dd>The text you type goes to our server. Long numbers (8 digits or more) are removed, then an AI model on Cloudflare Workers AI reads it. We do not save the text. Cloudflare ${link('https://developers.cloudflare.com/workers-ai/platform/data-usage/', 'states')} it does not train on this text or keep it longer than needed to answer, with limited exceptions. Names are not removed, so do not type them.</dd>
    <dt>Limit on AI use</dt><dd>Your network address is used to allow 5 tries a minute and 20 a day. We keep only a scrambled (hashed) form of it, with a count, for up to 2 days. We also count the day's total as a plain number.</dd>
    <dt>Visit diary</dt><dd>Saved only in this browser. Delete an entry with its button, or clear your browser data.</dd>
    <dt>Documents page</dt><dd>Your files and names are processed in your browser and are not uploaded.</dd>
    <dt>Translate</dt><dd>Google Translate loads on every page, so Google receives your IP address. If you pick a language, page text is sent to Google and a cookie named googtrans remembers the choice. Diary entries and document names are marked so it skips them.</dd>
    <dt>Fonts and hosting</dt><dd>Fonts come from Google Fonts. Cloudflare hosts the site and handles your request details under ${link('https://www.cloudflare.com/privacypolicy/', 'its privacy policy')}.</dd>
  </dl>
  <h2>If you are under 18</h2>
  <p>Use this with a parent or teacher. Never type Aadhaar, bank or phone numbers into the remark box.</p>
  <h2>Contact</h2>
  <p>Questions or a mistake to report: ${link('https://dhruvalbhinsara.vercel.app/', 'reach the builder')}.</p>
</main>`,
});

export const terms = layout({
  title: 'Terms | FileKahan',
  description: 'FileKahan is a free, independent scholarship helper. Read what it does not promise.',
  path: '/terms',
  body: `${head('Terms', 'Short and plain.')}
<main class="wrap prose">
  <h2>Independent</h2><p>FileKahan is not connected to the National Scholarship Portal or any government body.</p>
  <h2>Check before you act</h2><p>Dates and steps can be old or wrong. The ${link('https://scholarships.gov.in', 'official portal')} and your nodal officer decide.</p>
  <h2>AI answers</h2><p>AI can be wrong or incomplete. Treat it as a hint, not advice.</p>
  <h2>Your files</h2><p>Open every file the Documents page makes and check it is readable before you upload it.</p>
  <h2>No guarantee</h2><p>This free service is offered as it is. It cannot get your application approved or money released, and it may change or stop.</p>
</main>`,
});

export const notFound = layout({
  title: 'Page not found | FileKahan',
  description: 'This page does not exist.',
  body: `${head('Page not found', 'That link goes nowhere.')}<main class="wrap prose"><p><a class="pill" href="/">Go to the start</a></p></main>`,
});
