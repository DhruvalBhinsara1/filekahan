import { CHECKED, SCHEMES, STAGES, SOURCES, HELP } from './data.js';

// Deadlines are Indian dates.
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

// `live` is what refresh.js stored; the hand-checked SCHEMES are the fallback.
export function nextDeadline(scheme, stage, today = todayIST(), live) {
  const key = STAGES[stage]?.deadline;
  if (!key || !SCHEMES[scheme]) return null;
  const fresh = live?.dates?.[scheme];
  const date = (fresh ?? SCHEMES[scheme])[key];
  const daysLeft = Math.round((Date.parse(date) - Date.parse(today)) / 864e5);
  return { date, daysLeft, passed: daysLeft < 0, checked: fresh ? live.updated : CHECKED, source: SOURCES.dates };
}

export function draftLetter(scheme, stage, live) {
  if (!STAGES[stage] || !SCHEMES[scheme]) return null;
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
  if (!STAGES[stage] || !SCHEMES[scheme]) return null;
  const { deadline: _, ...info } = STAGES[stage];
  return { ...info, deadline: nextDeadline(scheme, stage, todayIST(), live), help: HELP, sources: SOURCES };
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
