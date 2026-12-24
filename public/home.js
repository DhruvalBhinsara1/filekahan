import { makeIcs } from './checks.js';

const el = (id) => document.getElementById(id);
const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
const nice = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const narrow = matchMedia('(max-width: 860px)');
const save = (name, blob) => { const a = make('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

/* ----- status checker ----- */
// Which tracker step holds the file. Rejected files are not moving, so none.
const STEP = { not_submitted: 0, defective: 0, at_institute: 1, at_district_state_ministry: 2, payment: 3 };
let latest = 0, current;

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
  current = s;
  const d = s.deadline;
  el('days').className = !d ? 'text' : d.passed ? 'late text' : '';
  if (d && !d.passed && window.countUp) window.countUp(el('days'), d.daysLeft);
  else el('days').textContent = !d ? 'No last date' : d.passed ? 'Date passed' : d.daysLeft;
  el('daysText').textContent = !d ? 'The portal gives no deadline for this stage.'
    : d.passed ? 'Last date was ' + nice(d.date) + '. Check the portal for an extension.'
    : (d.daysLeft === 1 ? 'day' : 'days') + ' left, until ' + nice(d.date);
  el('asof').textContent = d ? 'From scholarships.gov.in, read ' + nice(d.checked) : '';
  el('remind').hidden = !d || d.passed;
  for (const k of ['holder', 'meaning', 'next']) el(k).textContent = s[k];
  const at = STEP[picked.get('stage')];
  el('track').hidden = at === undefined;
  [...el('track').children].forEach((li, i) => { li.className = i < at ? 'done' : i === at ? 'here' : ''; });
  el('paylink').hidden = picked.get('stage') !== 'payment';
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

el('remind').onclick = () => save('scholarship-last-date.ics',
  new Blob([makeIcs(current.deadline.date, 'Scholarship last date: ' + current.label)], { type: 'text/calendar' }));

/* ----- tutorial video ----- */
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

/* ----- visit diary ----- */
let log = [];
try { const kept = JSON.parse(localStorage.getItem('log')); if (Array.isArray(kept)) log = kept; } catch {}
function saveLog() {
  try { localStorage.setItem('log', JSON.stringify(log)); } catch {}
  el('log').replaceChildren(...log.map((text, i) => make('li', {},
    make('span', { textContent: text }),
    make('button', { type: 'button', className: 'soft', textContent: 'Delete', onclick: () => { log.splice(i, 1); saveLog(); } }))));
}
const addEntry = (text) => { log.unshift(new Date().toLocaleDateString('en-GB') + ': ' + text); saveLog(); };
saveLog();
el('logForm').onsubmit = (e) => { e.preventDefault(); addEntry(el('note').value); el('note').value = ''; };

/* ----- AI explainer ----- */
const card = (kind, badge, aside, ...body) => make('article', { className: 'card ' + kind },
  make('header', {}, make('span', { className: 'badge', textContent: badge }), aside),
  make('div', { className: 'body' }, ...body));

function thinking() {
  const dots = make('span', { className: 'dots' }, make('i'), make('i'), make('i'));
  dots.setAttribute('aria-hidden', 'true');
  return card('loading', 'AI is thinking', dots,
    make('h3', { textContent: 'Reading your remark' }),
    ...[92, 74, 40, 85, 60].map((w) => { const bone = make('div', { className: 'bone' }); bone.style.width = w + '%'; return bone; }));
}

function explanation({ meaning, checks, steps }, remark) {
  const parts = [make('h3', { textContent: 'What it means' }), make('p', { className: 'lead', textContent: meaning })];
  if (checks.length) parts.push(make('h3', { textContent: 'Check these' }), make('ul', { className: 'ticks' },
    ...checks.map((text) => make('li', {}, make('label', {}, make('input', { type: 'checkbox' }), make('span', { textContent: text }))))));
  if (steps.length) parts.push(make('h3', { textContent: 'Do this next' }), make('ol', { className: 'steps' }, ...steps.map((text) => make('li', { textContent: text }))));
  const text = [meaning, checks.length ? 'Check: ' + checks.join('; ') : '', steps.length ? 'Next: ' + steps.join('; ') : ''].filter(Boolean).join('\n');
  const copy = make('button', { type: 'button', textContent: 'Copy', onclick: async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch { copy.textContent = 'Could not copy'; }
  } });
  const keep = make('button', { type: 'button', className: 'soft', textContent: 'Save to diary', onclick: () => { addEntry(`Remark "${remark}": ${meaning}`); keep.textContent = 'Saved'; keep.disabled = true; } });
  parts.push(make('div', { className: 'actions' }, copy, keep));
  return card('', 'AI explanation', make('span', { textContent: 'Can be wrong. Confirm with your nodal officer.' }), ...parts);
}

const failure = (message) => card('error', 'Could not explain', '', make('p', { className: 'lead', textContent: message }));

el('ai').onsubmit = async (e) => {
  e.preventDefault();
  const remark = el('remark').value.trim();
  const put = (node) => { el('answer').replaceChildren(node); node.scrollIntoView({ block: 'nearest' }); };
  el('explain').disabled = true;
  put(thinking());
  try {
    const res = await fetch('/api/remark', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ remark }) });
    const out = await res.json();
    put(out.error ? failure(out.error) : explanation(out, remark));
  } catch {
    put(failure('Could not reach the server. Try again.'));
  }
  el('explain').disabled = false;
};
