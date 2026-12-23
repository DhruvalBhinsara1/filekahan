import { SCHEMES, STAGES } from './data.js';

// Picture and plain-words hint for each portal status tile.
const TILE = {
  not_submitted: ['you', 'You have not sent the form yet'],
  at_institute: ['institute', 'Your college is checking it'],
  defective: ['defective', 'Sent back to you to fix'],
  at_district_state_ministry: ['district', 'College passed it to government officers'],
  payment: ['payment', 'Approved, money not in bank'],
  rejected: ['rejected', 'Will not be processed'],
};

const radio = (name, key, i, inner) => `<label class="${name === 'stage' ? 'tile' : 'chip'}"><input type="radio" name="${name}" value="${key}"${i === 0 ? ' checked' : ''}>${inner}</label>`;
const schemeChips = Object.entries(SCHEMES).map(([k, v], i) => radio('scheme', k, i, `<span>${v.label}</span>`)).join('');
const stageTiles = Object.entries(STAGES).map(([k, v], i) =>
  radio('stage', k, i, `<img src="/${TILE[k][0]}.png" width="640" height="640" loading="lazy" alt=""><b>${v.label}</b><small>${TILE[k][1]}</small>`)).join('');

export default `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ScholarStuck: NSP application stuck?</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500&display=swap">
<style>
  :root { --ink: #111; --white: #fff; --cloud: #f5f5f5; --mute: #707072; --line: #cacacb; --sale: #d30005; color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--white); color: var(--ink); font: 16px/1.5 Inter, system-ui, sans-serif; }
  a { color: inherit; }
  .wrap { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
  .utility { background: var(--cloud); font-size: 12px; font-weight: 500; line-height: 36px; text-align: right; }
  .utility .wrap { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-height: 40px; line-height: 1.4; }
  #google_translate_element select { width: auto; margin: 0; padding: 4px 10px; font-size: 12px; background: var(--white); border-radius: 30px; }
  .goog-te-banner-frame, iframe.skiptranslate, .VIpgJd-ZVi9od-ORHb-OEVmcd { display: none !important; }
  body { top: 0 !important; }
  .goog-te-gadget { font-size: 0 !important; } .goog-te-gadget span { display: none !important; }
  nav { display: flex; justify-content: space-between; align-items: center; height: 60px; font-weight: 500; }
  nav b { font: 24px Anton, Impact, sans-serif; text-transform: uppercase; }
  nav a { margin-left: 24px; text-decoration: none; white-space: nowrap; }
  h1, h2 { font-family: Anton, Impact, sans-serif; font-weight: 400; text-transform: uppercase; margin: 0; }
  h1 { font-size: clamp(48px, 9vw, 96px); line-height: 1; }
  h2 { font-size: 32px; line-height: 1.2; margin-bottom: 12px; }
  .hero { background: var(--ink); color: var(--white); padding: 48px 0; }
  .hero p { max-width: 32rem; }
  .hero .wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: center; }
  img { display: block; width: 100%; height: auto; }
  .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  figure { margin: 0; }
  figcaption { padding-top: 8px; }
  figcaption span { display: block; color: var(--mute); font-size: 14px; }
  fieldset { border: 0; margin: 0 0 24px; padding: 0; min-width: 0; }
  legend { font-weight: 500; margin-bottom: 12px; padding: 0; }
  legend i { display: inline-block; width: 24px; height: 24px; margin-right: 8px; border-radius: 50%; background: var(--ink); color: var(--white); font: 12px/24px Inter, sans-serif; text-align: center; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip, .tile { position: relative; margin: 0; cursor: pointer; }
  .chip input, .tile input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .chip span { display: block; padding: 8px 16px; border: 1px solid var(--line); border-radius: 30px; }
  .chip input:checked + span { background: var(--ink); border-color: var(--ink); color: var(--white); }
  .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }
  .tile { display: flex; flex-direction: column; background: var(--cloud); padding-bottom: 12px; border: 2px solid var(--cloud); }
  .tile b, .tile small { padding: 0 12px; line-height: 1.35; }
  .tile small { color: var(--mute); font-size: 13px; margin-top: 4px; }
  .tile:has(input:checked) { border-color: var(--ink); }
  .tile:has(input:checked)::after { content: "\\2713"; position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; background: var(--ink); color: var(--white); text-align: center; line-height: 28px; }
  .chip:has(:focus-visible), .tile:has(:focus-visible) { outline: 2px solid var(--ink); outline-offset: 2px; }
  .hero .legend { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 13px; margin-top: 12px; margin-bottom: 0; }
  .legend li { border: 0; padding: 0; display: flex; align-items: center; gap: 8px; }
  u { width: 12px; height: 12px; border-radius: 50%; background: var(--white); }
  u.red { background: var(--sale); }
  u.gate { background: repeating-linear-gradient(45deg, var(--sale) 0 3px, var(--white) 3px 6px); }
  #track { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 0; margin: 0; list-style: none; }
  #track li { border: 0; border-top: 6px solid var(--line); padding: 8px 0 0; text-align: center; font-size: 13px; line-height: 1.3; }
  #track img { opacity: .35; }
  #track li.done { border-color: var(--ink); } #track li.done img { opacity: 1; }
  #track li.here { border-color: var(--sale); } #track li.here img { opacity: 1; }
  #track li.here b::after { content: "Your file is here"; display: block; color: var(--sale); }
  section { padding-top: 48px; scroll-margin-top: 8px; }
  label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 12px; }
  input, select, textarea { display: block; width: 100%; margin-top: 4px; padding: 12px 18px; font: inherit; color: inherit; background: var(--cloud); border: 2px solid transparent; border-radius: 24px; }
  textarea { border-radius: 18px; }
  :focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  button, .pill { display: inline-block; min-height: 48px; padding: 12px 32px; font: 500 16px/1.5 Inter, system-ui, sans-serif; border: 0; border-radius: 30px; cursor: pointer; text-decoration: none; background: var(--ink); color: var(--white); }
  button:active, .pill:active { opacity: .5; }
  button.soft { background: var(--cloud); color: var(--ink); }
  .pill.on-dark { background: var(--white); color: var(--ink); }
  .row { display: grid; gap: 8px; grid-template-columns: 1fr 1fr auto; align-items: end; }
  .row label { margin: 0; }
  .two { display: grid; gap: 48px 24px; grid-template-columns: 1fr 1fr; }
  #result { display: grid; gap: 24px; grid-template-columns: 1fr 1fr; }
  #result[hidden] { display: none; }
  #days { font: 40px/1.1 Anton, Impact, sans-serif; text-transform: uppercase; margin: 0 0 12px; }
  #days.late { color: var(--sale); }
  ul { padding: 0; list-style: none; }
  li { padding: 12px 0; border-bottom: 1px solid var(--line); }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
  footer { margin-top: 48px; padding: 24px 0 48px; border-top: 1px solid var(--line); color: var(--mute); font-size: 14px; }
  @media (max-width: 700px) { .tiles { grid-template-columns: 1fr 1fr; } .steps figure { max-width: 320px; } .row, .two, #result, .steps, .hero .wrap { grid-template-columns: 1fr; } nav a { margin-left: 10px; font-size: 13px; } nav b { font-size: 18px; } }
</style>
<div class="utility"><div class="wrap"><div id="google_translate_element"></div><a href="https://scholarships.gov.in">Official portal</a></div></div>
<nav class="wrap"><b>ScholarStuck</b><span><a href="#checker">Check</a><a href="#follow">Follow-up</a><a href="#remarks">Remarks</a></span></nav>
<header class="hero"><div class="wrap">
  <div>
  <h1>Stuck?<br>Get it moving.</h1>
  <p>Your scholarship is waiting on someone. Find out who, how many days are left, and what to send them.</p>
  <a class="pill on-dark" href="#checker">Check my status</a>
  </div>
  <img src="/hero.png" width="1100" height="800" alt="A stack of application files waiting at a closed barrier gate">
</div>
  <ul class="legend wrap"><li><u class="red"></u>Red folder: your application</li><li><u></u>Paper stack: files waiting with it</li><li><u class="gate"></u>Gate: the officer who has to check</li></ul>
</header>
<main class="wrap">
<section id="checker">
<h2>Where is it stuck?</h2>
<form id="check">
  <fieldset><legend><i>1</i> Which scholarship?</legend><div class="chips">${schemeChips}</div></fieldset>
  <fieldset><legend><i>2</i> What does your portal say?</legend><div class="tiles">${stageTiles}</div></fieldset>
  <button>Show what to do</button>
</form>
</section>

<section id="result" hidden aria-live="polite">
  <ol id="track" aria-label="Where your file is">
    <li><img src="/you.png" alt=""><b>You</b></li>
    <li><img src="/institute.png" alt=""><b>Institute</b></li>
    <li><img src="/district.png" alt=""><b>District / State / Ministry</b></li>
    <li><img src="/payment.png" alt=""><b>Money</b></li>
  </ol>
  <div>
    <p id="days"></p>
    <p id="asof"></p>
    <p><b>Who has it:</b> <span id="holder"></span></p>
    <p id="meaning"></p>
    <p><b>Do this:</b> <span id="next"></span></p>
    <ul id="help"></ul>
    <p>Sources: <span id="sources"></span></p>
  </div>
  <div>
    <label>Your letter (fill the [brackets]) <textarea id="letter" rows="16"></textarea></label>
    <button type="button" id="copy" class="soft">Copy letter</button>
  </div>
</section>

<section>
<h2>Where your file travels</h2>
<div class="steps">
  <figure><img src="/institute.png" width="640" height="640" loading="lazy" alt=""><figcaption><b>1. Institute</b><span>Your Nodal Officer verifies it first.</span></figcaption></figure>
  <figure><img src="/district.png" width="640" height="640" loading="lazy" alt=""><figcaption><b>2. District / State / Ministry</b><span>The next level checks it again.</span></figcaption></figure>
  <figure><img src="/payment.png" width="640" height="640" loading="lazy" alt=""><figcaption><b>3. Payment</b><span>PFMS validates your account, then pays.</span></figcaption></figure>
</div>
</section>

<div class="two">
<section id="follow">
  <h2>Follow-up log</h2>
  <p>Note who you met and when. Notes are saved in this browser only.</p>
  <form id="logForm">
    <label>What happened <input id="note" required maxlength="300"></label>
    <button class="soft">Add with today's date</button>
  </form>
  <ul id="log" class="notranslate" translate="no"></ul>
</section>

<section id="remarks">
  <h2>Decode a remark</h2>
  <p>AI explains it. Text goes to Google Gemini, so remove your name, Aadhaar, bank and application numbers. Needs the project access token.</p>
  <form id="ai">
    <label>Access token <input id="token" type="password" required autocomplete="off"></label>
    <label>Officer remark <textarea id="remark" rows="3" maxlength="2000" required></textarea></label>
    <button class="soft">Explain</button>
  </form>
  <pre id="answer" aria-live="polite"></pre>
</section>
</div>
</main>
<footer class="wrap">Unofficial student project, not a government website. Deadlines are re-read from scholarships.gov.in every 6 hours. State scholarship portals are not covered.</footer>

<script>
const el = (id) => document.getElementById(id);
const item = (text) => Object.assign(document.createElement('li'), { textContent: text });

// Which tracker step holds the file at each status. Rejected files are not moving, so none.
const STEP = { not_submitted: 0, defective: 0, at_institute: 1, at_district_state_ministry: 2, payment: 3 };
el('check').onsubmit = async (e) => {
  e.preventDefault();
  const picked = new FormData(e.target);
  const res = await fetch('/api?' + new URLSearchParams(picked));
  if (!res.ok) return alert('Could not load. Try again.');
  const s = await res.json();
  const at = STEP[picked.get('stage')];
  el('track').hidden = at === undefined;
  [...el('track').children].forEach((li, i) => { li.className = i < at ? 'done' : i === at ? 'here' : ''; });
  const d = s.deadline;
  el('days').classList.toggle('late', !!d?.passed);
  el('days').textContent = !d ? 'No portal deadline for this stage' : d.passed ? 'Deadline passed on ' + d.date + '. Check the portal for an extension.' : d.daysLeft + ' days left (last date ' + d.date + ')';
  el('asof').textContent = d ? 'Date taken from scholarships.gov.in on ' + d.checked : '';
  for (const k of ['holder', 'meaning', 'next']) el(k).textContent = s[k];
  el('letter').value = s.letter;
  el('help').replaceChildren(...s.help.map(item));
  el('sources').replaceChildren(...Object.entries(s.sources).flatMap(([name, url]) => [Object.assign(document.createElement('a'), { href: url, textContent: name }), ' ']));
  el('result').hidden = false;
  el('result').scrollIntoView({ behavior: 'smooth' });
};

el('copy').onclick = () => navigator.clipboard.writeText(el('letter').value).then(() => { el('copy').textContent = 'Copied'; });

let log = [];
try { log = JSON.parse(localStorage.getItem('log')) || []; } catch {}
const showLog = () => el('log').replaceChildren(...log.map(item));
showLog();
el('logForm').onsubmit = (e) => {
  e.preventDefault();
  log.push(new Date().toLocaleDateString('en-IN') + ': ' + el('note').value);
  try { localStorage.setItem('log', JSON.stringify(log)); } catch {}
  el('note').value = '';
  showLog();
};

el('ai').onsubmit = async (e) => {
  e.preventDefault();
  el('answer').textContent = 'Thinking...';
  try {
    const res = await fetch('/mcp', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + el('token').value.trim(), 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'explain_remark', arguments: { remark: el('remark').value } } }),
    });
    if (res.status === 401) throw new Error('Wrong token.');
    const body = await res.text();
    const data = body.split('\\n').find((line) => line.startsWith('data:'));
    const msg = JSON.parse(data ? data.slice(5) : body);
    el('answer').textContent = msg.error ? msg.error.message : msg.result.content[0].text;
  } catch (err) {
    el('answer').textContent = 'Error: ' + err.message;
  }
};
</script>
<script>
function googleTranslateElementInit() {
  new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'en,hi,gu,mr,bn,ta,te,kn,ml,pa,or,as,ur' }, 'google_translate_element');
}
</script>
<script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" async></script>
</html>`;
