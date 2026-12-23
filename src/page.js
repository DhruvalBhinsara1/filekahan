import { SCHEMES, STAGES } from './data.js';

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
  `<label class="tile"><input type="radio" name="stage" value="${key}"><img src="/${TILE[key][0]}.png" width="640" height="640" alt=""><span><b>${v.label}</b><small>${TILE[key][1]}</small></span></label>`).join('');

export default `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scholarship stuck? | ScholarStuck</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600&display=swap">
<style>
  :root { --ink: #111; --white: #fff; --cloud: #f5f5f5; --mute: #707072; --line: #e5e5e5; --sale: #d30005; color-scheme: light; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { margin: 0; background: var(--white); color: var(--ink); font: 16px/1.5 Inter, system-ui, sans-serif; }
  [hidden] { display: none !important; }
  a { color: inherit; }
  img { display: block; max-width: 100%; height: auto; }
  .wrap { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
  h1, h2 { font-family: Anton, Impact, sans-serif; font-weight: 400; text-transform: uppercase; margin: 0; line-height: 1.1; }
  h1 { font-size: clamp(56px, 7.2vw, 96px); line-height: 1.05; }
  h2 { font-size: 28px; margin-bottom: 16px; }
  h3 { font-size: 14px; font-weight: 600; margin: 24px 0 8px; }
  input, select, textarea { font: inherit; color: inherit; background: var(--cloud); border: 2px solid transparent; }
  input[type=text], input[type=password], textarea { display: block; width: 100%; margin-top: 4px; padding: 12px 16px; border-radius: 16px; }
  :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  button, .pill { display: inline-block; min-height: 48px; padding: 12px 28px; font: 600 16px/1.5 Inter, system-ui, sans-serif; border: 0; border-radius: 30px; cursor: pointer; text-decoration: none; background: var(--ink); color: var(--white); }
  button, .pill { transition: transform 160ms cubic-bezier(.23, 1, .32, 1); }
  button:active, .pill:active { transform: scale(.97); }
  button.soft, .pill.soft { background: var(--cloud); color: var(--ink); }

  .top { position: sticky; top: 0; z-index: 5; background: var(--white); border-bottom: 1px solid var(--line); }
  .top .wrap { display: flex; align-items: center; gap: 16px; height: 60px; }
  .top b { font: 22px Anton, Impact, sans-serif; text-transform: uppercase; margin-right: auto; }
  #google_translate_element select { padding: 6px 10px; font-size: 13px; border-radius: 30px; max-width: 150px; margin: 0; }
  .goog-te-gadget { font-size: 0 !important; } .goog-te-gadget span { display: none !important; }
  .goog-te-banner-frame, iframe.skiptranslate, .VIpgJd-ZVi9od-ORHb-OEVmcd { display: none !important; }
  body { top: 0 !important; }

  .hero { background: var(--ink); color: var(--white); }
  .hero .wrap { padding-top: 24px; padding-bottom: 24px; }
  .intro { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; align-items: end; }
  .hero .free { font-size: 14px; color: #9e9ea0; }
  /* Desktop: landscape video, as large as fits on one screen with the headline. */
  #demo { aspect-ratio: 16 / 9; margin: 24px auto 0; width: min(100%, max(640px, calc((100vh - 316px) * 16 / 9))); }
  .pill.on-dark { background: var(--white); color: var(--ink); margin-top: 16px; }
  .hero p { margin: 8px 0 0; }

  #checker { padding-top: 32px; scroll-margin-top: 60px; }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; }
  fieldset { border: 0; margin: 0 0 24px; padding: 0; min-width: 0; }
  legend { font-weight: 600; margin-bottom: 12px; padding: 0; }
  legend i { display: inline-block; width: 24px; height: 24px; margin-right: 8px; border-radius: 50%; background: var(--ink); color: var(--white); font: 12px/24px Inter, sans-serif; text-align: center; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip, .tile { position: relative; cursor: pointer; }
  .chip input, .tile input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .chip span { display: block; padding: 6px 14px; font-size: 14px; border: 1px solid #cacacb; border-radius: 30px; }
  .chip input:checked + span { background: var(--ink); border-color: var(--ink); color: var(--white); }
  .tiles { display: grid; }
  .tile { display: flex; align-items: center; gap: 12px; padding: 8px; border: 2px solid transparent; border-bottom: 1px solid var(--line); }
  .tile img { width: 64px; height: 64px; border-radius: 8px; }
  .tile b { display: block; font-weight: 600; font-size: 15px; line-height: 1.35; }
  .tile small { display: block; color: var(--mute); font-size: 13px; }
  @media (hover: hover) and (pointer: fine) { .tile:hover { background: var(--cloud); } }
  .tile:has(input:checked) { border: 2px solid var(--ink); border-radius: 12px; box-shadow: inset 6px 0 0 var(--sale); }
  .chip:has(:focus-visible), .tile:has(:focus-visible) { outline: 2px solid var(--ink); outline-offset: 2px; }

  .answer { position: sticky; top: 76px; max-height: calc(100vh - 92px); overflow: auto; border: 2px solid var(--ink); border-radius: 16px; padding: 24px; scroll-margin-top: 68px; }
  #empty { text-align: center; color: var(--mute); }
  #empty img { width: 220px; margin: 0 auto; border-radius: 12px; }
  #days { font: 72px/1 Anton, Impact, sans-serif; margin: 0; }
  #days.late { color: var(--sale); }
  #days.text { font-size: 36px; text-transform: uppercase; }
  #daysText { font-weight: 600; margin: 4px 0 0; }
  #asof { color: var(--mute); font-size: 12px; margin: 0; }
  #track { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin: 20px 0; padding: 0; list-style: none; }
  #track li { border-top: 6px solid var(--line); padding-top: 6px; font-size: 12px; line-height: 1.3; color: var(--mute); }
  #track li.done { border-color: var(--ink); color: var(--ink); }
  #track li.here { border-color: var(--sale); color: var(--sale); font-weight: 600; }
  .do { background: var(--cloud); border-radius: 12px; padding: 16px; }
  .do p { margin: 4px 0 0; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  details { margin-top: 16px; border-top: 1px solid var(--line); padding-top: 12px; }
  summary { cursor: pointer; font-weight: 600; }
  #letter { font-size: 14px; resize: vertical; field-sizing: content; min-height: 320px; }
  #help { padding: 0; margin: 0; list-style: none; font-size: 14px; }
  #help li { padding: 6px 0; }
  .small { font-size: 13px; color: var(--mute); }

  #guide { padding-top: 48px; scroll-margin-top: 60px; max-width: 40rem; }
  video { pointer-events: none; display: block; width: 100%; height: auto; background: var(--ink); border-radius: 16px; }
  #guide ol { padding-left: 20px; } #guide li { padding: 6px 0; }
  .more { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; padding-top: 48px; }
  .more section { scroll-margin-top: 76px; }
  .more form { display: grid; gap: 8px; justify-items: start; }
  .more label { width: 100%; font-size: 14px; font-weight: 600; }
  #log { padding: 0; list-style: none; }
  #log li { display: flex; justify-content: space-between; gap: 12px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
  #log button { min-height: 32px; padding: 4px 14px; font-size: 13px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
  footer { margin-top: 64px; padding: 64px 0 40px; background: var(--ink); color: var(--white); }
  .love { margin: 0 0 16px; font: clamp(44px, 7vw, 96px)/1.05 Anton, Impact, sans-serif; text-transform: uppercase; }
  footer nav { display: flex; flex-wrap: wrap; gap: 12px; margin: 32px 0; }
  footer nav a { padding: 12px 28px; border: 1px solid #fff5; border-radius: 30px; font-weight: 600; text-decoration: none; transition: transform 160ms cubic-bezier(.23, 1, .32, 1), background-color 160ms ease, color 160ms ease; }
  footer nav a:active { transform: scale(.97); }
  @media (hover: hover) and (pointer: fine) { footer nav a:hover { background: var(--white); color: var(--ink); } }
  footer .fine { margin: 0; padding-top: 24px; border-top: 1px solid #fff3; color: #9e9ea0; font-size: 13px; }

  @media (max-width: 860px) {
    .layout, .more { grid-template-columns: minmax(0, 1fr); }
    .answer { position: static; max-height: none; padding: 16px; }
    #empty { display: none; }
    .answer:has(> #empty:not([hidden])) { display: none; }
    .intro { grid-template-columns: minmax(0, 1fr); gap: 0; }
    #demo { aspect-ratio: 720 / 1350; width: 100%; max-width: 420px; }
  }
  @media (max-width: 420px) { .wrap { padding: 0 16px; } .top .wrap { gap: 8px; } .top b { font-size: 17px; } .top a { font-size: 14px; } }
  /* No room for "Select Language" on a phone: show a language mark, with the real select invisible on top. */
  @media (max-width: 420px) {
    #google_translate_element { position: relative; width: 48px; height: 36px; overflow: hidden; }
    #google_translate_element::before { content: 'A\\0905'; display: grid; place-items: center; height: 36px; border-radius: 30px; background: var(--cloud); font-weight: 600; font-size: 14px; }
    #google_translate_element select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
  }
</style>

<div class="top"><div class="wrap">
  <b class="notranslate" translate="no">ScholarStuck</b>
  <a href="#checker">Status</a>
  <a href="#guide">Guide</a>
  <a href="https://scholarships.gov.in" target="_blank" rel="noopener">Portal</a>
  <div id="google_translate_element"></div>
</div></div>

<header class="hero"><div class="wrap">
  <div class="intro">
    <h1>Where is your scholarship stuck?</h1>
    <div>
      <p>See who has your file, how many days are left, and get the letter to send.</p>
      <a class="pill on-dark" href="#checker">Pick my portal status</a>
      <p class="free">Free. No login.</p>
    </div>
  </div>
  <video id="demo" disablepictureinpicture autoplay muted loop playsinline preload="auto" aria-label="18 second silent tutorial. The same four steps are written under How it works."></video>
</div></header>

<main class="wrap">
<div class="layout" id="checker">
  <form id="check">
    <fieldset><legend><i>1</i> Which scholarship?</legend><div class="chips">${chips}</div></fieldset>
    <fieldset><legend><i>2</i> What does your portal say?</legend><div class="tiles">${tiles}</div></fieldset>
  </form>

  <section class="answer" id="answerBox" aria-live="polite">
    <div id="empty"><img src="/you.png" alt=""><p>Your answer appears here.</p></div>
    <p id="error" role="alert" hidden></p>
    <div id="result" hidden>
      <p id="days"></p>
      <p id="daysText"></p>
      <p id="asof"></p>
      <ol id="track" aria-label="Where your file is"><li>You</li><li>Institute</li><li>District / State</li><li>Money</li></ol>
      <div class="do"><b>Do this now</b><p id="next"></p></div>
      <h3>Who has your file</h3>
      <p><b id="holder"></b><br><span id="meaning"></span></p>
      <div class="actions"><button type="button" id="copy">Copy follow-up letter</button><a class="pill soft" href="#follow">Note a visit</a></div>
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

<section id="guide">
  <h2>How it works</h2>
  <ol>
    <li>Pick your portal status.</li>
    <li>See days left and who has your file.</li>
    <li>Copy the letter, fill the [brackets], hand it in.</li>
    <li>Paste a confusing remark to decode it.</li>
  </ol>
</section>

<div class="more">
  <section id="follow">
    <h2>Visit diary</h2>
    <form id="logForm">
      <label>Who did you meet? What did they say? <input type="text" id="note" required maxlength="300"></label>
      <button class="soft">Save with today's date</button>
    </form>
    <ul id="log" class="notranslate" translate="no"></ul>
    <p class="small">Stays in this browser.</p>
  </section>

  <section id="remarks">
    <h2>Confusing remark?</h2>
    <form id="ai">
      <label>Officer remark <textarea id="remark" rows="3" maxlength="500" required placeholder="Example: Income certificate not clear"></textarea></label>
      <p class="small">Sent to Google Gemini. No names or ID numbers. AI can be wrong.</p>
      <button class="soft" id="explain">Explain this remark</button>
    </form>
    <pre id="answer" aria-live="polite"></pre>
  </section>
</div>
</main>
<footer>
  <div class="wrap">
    <p class="love">Made with love,<br>for the masses.</p>
    <p>Built by <b class="notranslate" translate="no">Dhruval Bhinsara</b>.</p>
    <nav aria-label="Links">
      <a href="https://dhruvalbhinsara.vercel.app/" target="_blank" rel="noopener">Portfolio</a>
      <a href="https://sariv-web.vercel.app/" target="_blank" rel="noopener">SARIV</a>
      <a href="https://github.com/DhruvalBhinsara1" target="_blank" rel="noopener">GitHub</a>
    </nav>
    <p class="fine">Unofficial, not a government website. Dates read from scholarships.gov.in every 6 hours. State portals not covered.</p>
  </div>
</footer>

<script>
const el = (id) => document.getElementById(id);
const make = (tag, props) => Object.assign(document.createElement(tag), props);
const nice = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const narrow = matchMedia('(max-width: 860px)');

// Which tracker step holds the file. Rejected files are not moving, so none.
const STEP = { not_submitted: 0, defective: 0, at_institute: 1, at_district_state_ministry: 2, payment: 3 };
let latest = 0;

async function show() {
  const picked = new FormData(el('check'));
  if (!picked.get('stage')) return;
  const mine = ++latest;
  let s;
  try {
    const res = await fetch('/api?' + new URLSearchParams(picked));
    if (!res.ok) throw new Error();
    s = await res.json();
  } catch {
    if (mine !== latest) return;
    el('empty').hidden = true; el('result').hidden = true; el('error').hidden = false;
    el('error').textContent = 'Could not load. Check your internet, then pick the status again.';
    return;
  }
  if (mine !== latest) return; // a newer pick is already on the way
  const d = s.deadline;
  el('days').className = !d ? 'text' : d.passed ? 'late text' : '';
  el('days').textContent = !d ? 'No last date' : d.passed ? 'Date passed' : d.daysLeft;
  el('daysText').textContent = !d ? 'The portal gives no deadline for this stage.'
    : d.passed ? 'Last date was ' + nice(d.date) + '. Check the portal for an extension.'
    : (d.daysLeft === 1 ? 'day' : 'days') + ' left, until ' + nice(d.date);
  el('asof').textContent = d ? 'From scholarships.gov.in, read ' + nice(d.checked) : '';
  for (const k of ['holder', 'meaning', 'next']) el(k).textContent = s[k];
  const at = STEP[picked.get('stage')];
  el('track').hidden = at === undefined;
  [...el('track').children].forEach((li, i) => { li.className = i < at ? 'done' : i === at ? 'here' : ''; });
  el('letter').value = s.letter;
  el('copy').textContent = 'Copy follow-up letter';
  el('help').replaceChildren(...s.help.map((text) => {
    const li = make('li', { textContent: text });
    const phone = text.match(/[0-9][0-9 -]{8,}[0-9]/);
    if (phone) li.append(' ', make('a', { href: 'tel:' + phone[0].replace(/[ -]/g, ''), textContent: 'Call' }));
    return li;
  }));
  el('sources').replaceChildren('Official pages: ', ...Object.entries(s.sources).flatMap(([name, url]) => [make('a', { href: url, textContent: name, target: '_blank', rel: 'noopener' }), ' ']));
  el('empty').hidden = true; el('error').hidden = true; el('result').hidden = false;
}

el('check').onsubmit = (e) => e.preventDefault();
el('check').onchange = async (e) => {
  await show();
  // On a phone the answer is below the list, so bring it into view.
  if (narrow.matches && e.target.name === 'stage') el('answerBox').scrollIntoView();
};

el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('letter').value);
    el('copy').textContent = 'Copied. Now fill the [brackets]';
  } catch {
    el('letter').closest('details').open = true;
    el('letter').select();
    el('copy').textContent = 'Press copy on the selected text';
  }
};

// Desktop and phone each get their own cut. Same breakpoint as the layout.
function pickCut() {
  const v = el('demo'), name = narrow.matches ? 'tutorial' : 'tutorial-wide';
  v.poster = '/' + name + '.jpg';
  v.src = '/' + name + '.mp4';
}
pickCut();
narrow.addEventListener('change', () => { pickCut(); if (el('demo').autoplay) el('demo').play().catch(() => {}); });

// Moving pictures stay still for people who ask their device for less motion.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el('demo').autoplay = false; el('demo').pause(); }
let log = [];
try { log = JSON.parse(localStorage.getItem('log')) || []; } catch {}
function saveLog() {
  try { localStorage.setItem('log', JSON.stringify(log)); } catch {}
  el('log').replaceChildren(...log.map((text, i) => {
    const li = make('li');
    li.append(make('span', { textContent: text }), make('button', { type: 'button', className: 'soft', textContent: 'Delete', onclick: () => { log.splice(i, 1); saveLog(); } }));
    return li;
  }));
}
saveLog();
el('logForm').onsubmit = (e) => {
  e.preventDefault();
  log.unshift(new Date().toLocaleDateString('en-GB') + ': ' + el('note').value);
  el('note').value = '';
  saveLog();
};

el('ai').onsubmit = async (e) => {
  e.preventDefault();
  el('explain').disabled = true;
  el('answer').textContent = 'Thinking...';
  try {
    const res = await fetch('/api/remark', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ remark: el('remark').value }) });
    const out = await res.json();
    el('answer').textContent = out.error ?? out.answer.replace(/\\*\\*|^#+ /gm, '');
  } catch {
    el('answer').textContent = 'Could not reach the server. Try again.';
  }
  el('explain').disabled = false;
};

function googleTranslateElementInit() {
  new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'en,hi,gu,mr,bn,ta,te,kn,ml,pa,or,as,ur' }, 'google_translate_element');
}
</script>
<script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" async></script>
</html>`;
