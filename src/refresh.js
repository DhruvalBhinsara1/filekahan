import { SOURCES } from './data.js';

const STAGE = { 'Student Application': 'student', 'Defective Application Verification': 'defective', 'Institute Verification': 'institute', 'DNO/SNO/MNO Verification': 'l2' };
const DATE = /(Student Application|Defective Application Verification|Institute Verification|DNO\/SNO\/MNO Verification)\s*(?:Open till|Closed on)\s*:\s*(\d\d)-(\d\d)-(\d{4})/g;
const NAMED = {
  topclass_yasasvi_college: /top class.*(sc\b|scheduled caste)|yasasvi.*college/i,
  nmms: /means.{0,3}cum.{0,3}merit/i,
  disability_prematric: /pre.?matric.*disabilit/i,
  labour_prematric: /pre.?matric.*beedi|beedi.*pre.?matric/i,
};

/** Official page HTML -> { schemeKey: {student, defective, institute, l2} }. Throws if the page no longer looks right. */
export function parseDates(html) {
  const found = [];
  for (const block of html.replace(/<!--[\s\S]*?-->/g, '').split('<h6>').slice(1)) {
    const name = block.slice(0, block.indexOf('</h6>')).replace(/\s+/g, ' ').trim();
    const dates = {};
    for (const [, stage, d, m, y] of block.matchAll(DATE)) dates[STAGE[stage]] ??= `${y}-${m}-${d}`;
    if (Object.keys(dates).length === 4) found.push({ name, dates });
  }
  if (found.length < 10) throw new Error(`only ${found.length} schemes parsed, page layout may have changed`);
  // "Most central schemes" = the date set that most schemes share.
  const count = new Map();
  for (const { dates } of found) {
    const key = JSON.stringify([dates.student, dates.defective, dates.institute, dates.l2]);
    count.set(key, { n: (count.get(key)?.n ?? 0) + 1, dates });
  }
  const out = { general: [...count.values()].sort((a, b) => b.n - a.n)[0].dates };
  for (const [key, pattern] of Object.entries(NAMED)) {
    const hit = found.find((s) => pattern.test(s.name));
    if (hit) out[key] = hit.dates;
  }
  return out;
}

export const readLive = (env) => env.DATES.get('live', 'json');

/** Fetch the official page. On any failure the last good dates stay. */
export async function refresh(env, previous) {
  const now = new Date().toISOString();
  const next = { ...previous, tried: now };
  try {
    const res = await fetch(SOURCES.dates, { headers: { 'user-agent': 'ScholarStuck-dates/1.0' }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    next.dates = { ...previous?.dates, ...parseDates(await res.text()) };
    next.updated = now.slice(0, 10);
    delete next.error;
  } catch (err) {
    next.error = err.message;
    console.error('date refresh failed:', err.message);
  }
  await env.DATES.put('live', JSON.stringify(next));
}
