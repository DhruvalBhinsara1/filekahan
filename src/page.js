import { SCHEMES, STAGES, CHECKED } from './data.js';

const options = (table) => Object.entries(table).map(([key, v]) => `<option value="${key}">${v.label}</option>`).join('');

export default `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ScholarStuck: NSP application stuck?</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 16px/1.6 system-ui, sans-serif; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; }
  input, select, textarea, button { font: inherit; box-sizing: border-box; padding: .5rem; margin-top: .25rem; width: 100%; }
  label { display: block; margin-bottom: .75rem; }
  .box { border: 1px solid #8886; border-radius: 8px; padding: 0 1rem 1rem; margin: 1rem 0; }
  #days { font-size: 1.4rem; font-weight: 700; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
</style>
<h1>ScholarStuck</h1>
<p>Scholarship application stuck on the National Scholarship Portal? Pick what your portal shows.
Unofficial student project. Always confirm on <a href="https://scholarships.gov.in">scholarships.gov.in</a>.</p>

<form id="check">
  <label>Scheme <select id="scheme">${options(SCHEMES)}</select></label>
  <label>Status <select id="stage">${options(STAGES)}</select></label>
  <button>What now?</button>
</form>

<section id="result" class="box" hidden aria-live="polite">
  <p id="days"></p>
  <p><b>Who has it:</b> <span id="holder"></span></p>
  <p id="meaning"></p>
  <p><b>Do this:</b> <span id="next"></span></p>
  <label>Letter (fill the [brackets]) <textarea id="letter" rows="14"></textarea></label>
  <button type="button" id="copy">Copy letter</button>
  <h3>Help</h3>
  <ul id="help"></ul>
  <p>Sources: <span id="sources"></span>. Dates checked ${CHECKED}. State scholarship portals are not covered.</p>
</section>

<section class="box">
  <h2>My follow-up log</h2>
  <p>Note who you met and when. Stays in this browser only.</p>
  <form id="logForm">
    <label>What happened <input id="note" required maxlength="300"></label>
    <button>Add with today's date</button>
  </form>
  <ul id="log"></ul>
</section>

<section class="box">
  <h2>Explain an officer remark (AI)</h2>
  <p>Sent to Google Gemini. Remove your name, Aadhaar, bank and application numbers first. Needs the project access token.</p>
  <form id="ai">
    <label>Access token <input id="token" type="password" required autocomplete="off"></label>
    <label>Remark <textarea id="remark" rows="3" maxlength="2000" required></textarea></label>
    <button>Explain</button>
  </form>
  <pre id="answer" aria-live="polite"></pre>
</section>

<script>
const el = (id) => document.getElementById(id);
const item = (text) => Object.assign(document.createElement('li'), { textContent: text });

el('check').onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch('/api?' + new URLSearchParams({ scheme: el('scheme').value, stage: el('stage').value }));
  if (!res.ok) return alert('Could not load. Try again.');
  const s = await res.json();
  const d = s.deadline;
  el('days').textContent = !d ? 'No portal deadline for this stage' : d.passed ? 'Deadline passed on ' + d.date + '. Check the portal for an extension.' : d.daysLeft + ' days left (last date ' + d.date + ')';
  for (const k of ['holder', 'meaning', 'next']) el(k).textContent = s[k];
  el('letter').value = s.letter;
  el('help').replaceChildren(...s.help.map(item));
  el('sources').replaceChildren(...Object.entries(s.sources).flatMap(([name, url]) => [Object.assign(document.createElement('a'), { href: url, textContent: name }), ' ']));
  el('result').hidden = false;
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
