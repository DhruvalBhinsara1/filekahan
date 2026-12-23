import { SCHEMES, STAGES, CHECKED } from './data.js';

const options = (table) => Object.entries(table).map(([key, v]) => `<option value="${key}">${v.label}</option>`).join('');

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
  @media (max-width: 700px) { .row, .two, #result, .steps, .hero .wrap { grid-template-columns: 1fr; } nav a { margin-left: 10px; font-size: 13px; } nav b { font-size: 18px; } }
</style>
<div class="utility"><div class="wrap">Unofficial student project · <a href="https://scholarships.gov.in">Official portal</a></div></div>
<nav class="wrap"><b>ScholarStuck</b><span><a href="#checker">Check</a><a href="#follow">Follow-up</a><a href="#remarks">Remarks</a></span></nav>
<header class="hero"><div class="wrap">
  <div>
  <h1>Stuck?<br>Get it moving.</h1>
  <p>Your scholarship is waiting on someone. Find out who, how many days are left, and what to send them.</p>
  <a class="pill on-dark" href="#checker">Check my status</a>
  </div>
  <img src="/hero.png" width="820" height="520" alt="A stack of application files waiting at a closed barrier gate">
</div></header>
<main class="wrap">
<section id="checker">
<h2>Where is it stuck?</h2>
<form id="check" class="row">
  <label>Scheme <select id="scheme">${options(SCHEMES)}</select></label>
  <label>Status on your portal <select id="stage">${options(STAGES)}</select></label>
  <button>What now?</button>
</form>
</section>

<section id="result" hidden aria-live="polite">
  <div>
    <p id="days"></p>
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
  <figure><img src="/institute.png" width="600" height="600" loading="lazy" alt=""><figcaption><b>1. Institute</b><span>Your Nodal Officer verifies it first.</span></figcaption></figure>
  <figure><img src="/district.png" width="600" height="600" loading="lazy" alt=""><figcaption><b>2. District / State / Ministry</b><span>The next level checks it again.</span></figcaption></figure>
  <figure><img src="/payment.png" width="600" height="600" loading="lazy" alt=""><figcaption><b>3. Payment</b><span>PFMS validates your account, then pays.</span></figcaption></figure>
</div>
</section>

<div class="two">
<section id="follow">
  <h2>Follow-up log</h2>
  <p>Note who you met and when. Stays in this browser only.</p>
  <form id="logForm">
    <label>What happened <input id="note" required maxlength="300"></label>
    <button class="soft">Add with today's date</button>
  </form>
  <ul id="log"></ul>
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
<footer class="wrap">Dates checked ${CHECKED} on scholarships.gov.in. State scholarship portals are not covered.</footer>

<script>
const el = (id) => document.getElementById(id);
const item = (text) => Object.assign(document.createElement('li'), { textContent: text });

el('check').onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch('/api?' + new URLSearchParams({ scheme: el('scheme').value, stage: el('stage').value }));
  if (!res.ok) return alert('Could not load. Try again.');
  const s = await res.json();
  const d = s.deadline;
  el('days').classList.toggle('late', !!d?.passed);
  el('days').textContent = !d ? 'No portal deadline for this stage' : d.passed ? 'Deadline passed on ' + d.date + '. Check the portal for an extension.' : d.daysLeft + ' days left (last date ' + d.date + ')';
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
</html>`;
