// The "Ask AI" window. Opening and closing is the browser's own popover; this only sends and shows messages.
const el = (id) => document.getElementById(id);
const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };

const card = (kind, badge, aside, ...body) => make('article', { className: 'card ' + kind },
  make('header', {}, make('span', { className: 'badge', textContent: badge }), aside),
  make('div', { className: 'body' }, ...body));

function thinking() {
  const dots = make('span', { className: 'dots' }, make('i'), make('i'), make('i'));
  dots.setAttribute('aria-hidden', 'true');
  return card('loading', 'AI is thinking', dots,
    ...[92, 74, 40].map((w) => { const bone = make('div', { className: 'bone' }); bone.style.width = w + '%'; return bone; }));
}

function saveToDiary(text) {
  let log = [];
  try { const kept = JSON.parse(localStorage.getItem('log')); if (Array.isArray(kept)) log = kept; } catch {}
  log.unshift(new Date().toLocaleDateString('en-GB') + ': ' + text);
  try { localStorage.setItem('log', JSON.stringify(log)); } catch {}
  dispatchEvent(new Event('diary')); // the home page redraws its list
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
  const keep = make('button', { type: 'button', className: 'soft', textContent: 'Save to diary', onclick: () => { saveToDiary(`Remark "${remark}": ${meaning}`); keep.textContent = 'Saved'; keep.disabled = true; } });
  parts.push(make('div', { className: 'actions' }, copy, keep));
  return card('', 'AI explanation', make('span', { textContent: 'Can be wrong' }), ...parts);
}

const failure = (message) => card('error', 'Could not explain', '', make('p', { className: 'lead', textContent: message }));

el('ai').onsubmit = async (e) => {
  e.preventDefault();
  const remark = el('remark').value.trim();
  if (!remark || el('explain').disabled) return;
  el('explain').disabled = true;
  el('remark').value = '';
  const asked = make('p', { className: 'me', textContent: remark });
  const wait = thinking();
  el('answer').append(asked, wait);
  wait.scrollIntoView({ block: 'nearest' });
  let reply;
  try {
    const res = await fetch('/api/remark', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ remark }) });
    const out = await res.json();
    reply = out.error ? failure(out.error) : explanation(out, remark);
  } catch {
    reply = failure('Could not reach the server. Try again.');
  }
  wait.replaceWith(reply);
  // Show the question with the start of its answer, not the end of a long one.
  asked.scrollIntoView({ block: 'start' });
  el('explain').disabled = false;
};

// Enter sends, Shift+Enter makes a new line.
el('remark').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); el('ai').requestSubmit(); }
};

for (const sample of document.querySelectorAll('#chat .samples button')) {
  sample.onclick = () => { el('remark').value = sample.textContent; el('ai').requestSubmit(); };
}
