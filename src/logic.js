import { CHECKED, SCHEMES, STAGES, SOURCES, HELP, PAYMENT, PAY_SOURCES } from './data.js';

// Deadlines are Indian dates.
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

// `live` is what refresh.js stored; the hand-checked SCHEMES are the fallback.
// Own keys only: "constructor" or "__proto__" from a URL must not count as a scheme.
const known = (scheme, stage) => Object.hasOwn(SCHEMES, scheme) && Object.hasOwn(STAGES, stage);

export function nextDeadline(scheme, stage, today = todayIST(), live) {
  const key = known(scheme, stage) && STAGES[stage].deadline;
  if (!key) return null;
  const fresh = live?.dates?.[scheme];
  const date = (fresh ?? SCHEMES[scheme])[key];
  const daysLeft = Math.round((Date.parse(date) - Date.parse(today)) / 864e5);
  return { date, daysLeft, passed: daysLeft < 0, checked: fresh ? live.updated : CHECKED, source: SOURCES.dates };
}

export function draftLetter(scheme, stage, live) {
  if (!known(scheme, stage)) return null;
  const to = stage === 'at_institute' || stage === 'defective' ? 'The Institute Nodal Officer, [INSTITUTE NAME]'
    : stage === 'at_district_state_ministry' ? 'The District / State / Ministry Nodal Officer'
    : 'The Grievance Redressal Officer';
  const deadline = nextDeadline(scheme, stage, todayIST(), live);
  return `To: ${to}
Subject: NSP application [APPLICATION ID] - ${STAGES[stage].label}

Respected Sir/Madam,

I applied for a scholarship (${SCHEMES[scheme].label}) on the National Scholarship Portal on [DATE].
Its current status is: ${STAGES[stage].label}.
${deadline ? `The last date for this stage is ${deadline.date} as per scholarships.gov.in.\n` : ''}
I request you to check my application and tell me what is pending from my side, if anything.

Thank you,
[YOUR NAME]
[COURSE AND ROLL NUMBER]
[PHONE]`;
}

export function explainStatus(scheme, stage, live) {
  if (!known(scheme, stage)) return null;
  const { deadline: _, ...info } = STAGES[stage];
  return { ...info, deadline: nextDeadline(scheme, stage, todayIST(), live), help: HELP, sources: SOURCES };
}

export function paymentLetter(problem) {
  if (!Object.hasOwn(PAYMENT, problem)) return null;
  const { to, ask, label } = PAYMENT[problem];
  return `To: ${to}
Subject: Scholarship not received - NSP application [APPLICATION ID]

Respected Sir/Madam,

My scholarship has not reached my bank account ending [LAST 4 DIGITS].
The problem shown is: [EXACT MESSAGE FROM PFMS OR PORTAL] (${label}).

${ask}

Thank you,
[YOUR NAME]
[COURSE AND ROLL NUMBER]
[PHONE]`;
}

export function diagnosePayment(problem) {
  if (!Object.hasOwn(PAYMENT, problem)) return null;
  const { to: _, ask: __, ...info } = PAYMENT[problem];
  return { ...info, letter: paymentLetter(problem), help: HELP, sources: PAY_SOURCES };
}

// Aadhaar, bank, phone and application numbers must not reach the AI.
export const redact = (text) => text.replace(/\d(?:[\s-]?\d){7,}/g, '[number removed]');

// The model is asked for JSON; trust nothing about its shape.
export function parseExplanation(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 400) : '');
  const items = (v) => (Array.isArray(v) ? v.map(text).filter(Boolean).slice(0, 4) : []);
  if (!text(data?.meaning)) throw new Error('AI returned no explanation');
  return { meaning: text(data.meaning), checks: items(data.checks), steps: items(data.steps) };
}

export const formatExplanation = ({ meaning, checks, steps }) => [
  `What it means: ${meaning}`,
  checks.length ? `Check:\n${checks.map((c) => `- ${c}`).join('\n')}` : '',
  steps.length ? `Do next:\n${steps.map((c, i) => `${i + 1}. ${c}`).join('\n')}` : '',
].filter(Boolean).join('\n\n');

// Who to count a request against. One home connection owns a whole IPv6 /64, so count the /64.
export function networkKey(ip) {
  if (!ip) return 'local';
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const full = [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
