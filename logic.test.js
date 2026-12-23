import { test } from 'node:test';
import assert from 'node:assert';
import { nextDeadline, draftLetter, explainStatus, redact } from './src/logic.js';
import { SCHEMES, STAGES } from './src/data.js';
import { parseDates } from './src/refresh.js';

test('counts days, including the last day and a passed date', () => {
  assert.equal(nextDeadline('general', 'at_institute', '2027-01-15').daysLeft, 0);
  assert.equal(nextDeadline('general', 'at_institute', '2027-01-15').passed, false);
  assert.equal(nextDeadline('general', 'at_institute', '2027-01-16').passed, true);
  assert.equal(nextDeadline('general', 'not_submitted', '2026-12-23').daysLeft, 8);
});

test('stages without a deadline return null', () => {
  assert.equal(nextDeadline('general', 'payment'), null);
  assert.equal(nextDeadline('general', 'rejected'), null);
});

test('every scheme and stage works; unknown input is refused', () => {
  for (const scheme of Object.keys(SCHEMES))
    for (const stage of Object.keys(STAGES)) assert.ok(explainStatus(scheme, stage) && draftLetter(scheme, stage).includes('[APPLICATION ID]'));
  assert.equal(explainStatus('general', 'nope'), null);
  assert.equal(draftLetter('nope', 'payment'), null);
});

const span = (label, date) => `<span>${label}  Open till : ${date} </span>`;
const scheme = (name, student) => `<h6> ${name}</h6><!-- <h6>old</h6> -->${span('Student Application', student)}${span('Defective Application Verification', '15-01-2027')}${span('Institute Verification', '15-01-2027')}${span('DNO/SNO/MNO Verification', '31-01-2027')}`;

test('reads dates from the official page layout and refuses a broken page', () => {
  const html = Array.from({ length: 10 }, (_, i) => scheme(`Scheme ${i}`, '31-12-2026')).join('') + scheme('National Means Cum Merit Scholarship', '30-11-2026');
  const dates = parseDates(html);
  assert.equal(dates.general.student, '2026-12-31');
  assert.equal(dates.nmms.student, '2026-11-30');
  assert.throws(() => parseDates('<html>maintenance</html>'));
});

test('fetched dates win over the built-in ones', () => {
  const live = { updated: '2027-01-02', dates: { general: { institute: '2027-02-01' } } };
  assert.equal(nextDeadline('general', 'at_institute', '2027-01-31', live).date, '2027-02-01');
  assert.equal(nextDeadline('nmms', 'at_institute', '2027-01-31', live).date, '2026-11-30');
});

test('long ID numbers are removed, dates and short numbers stay', () => {
  assert.equal(redact('Aadhaar 1234 5678 9012 mismatch'), 'Aadhaar [number removed] mismatch');
  assert.equal(redact('account 00112233445 closed'), 'account [number removed] closed');
  assert.equal(redact('income above 250000 in 2026'), 'income above 250000 in 2026');
});
