import { test } from 'node:test';
import assert from 'node:assert';
import { nextDeadline, draftLetter, explainStatus, redact, parseExplanation, formatExplanation, networkKey, diagnosePayment, paymentLetter } from './src/logic.js';
import { SCHEMES, STAGES, PAYMENT } from './src/data.js';
import { compareNames, jpegToPdf, makeIcs } from './public/checks.js';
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

test('AI output is checked before it reaches the page', () => {
  const ok = parseExplanation('{"meaning":" Photo is blurry ","checks":["a",2,""],"steps":["1","2","3","4","5"]}');
  assert.deepEqual(ok, { meaning: 'Photo is blurry', checks: ['a'], steps: ['1', '2', '3', '4'] });
  assert.match(formatExplanation(ok), /Do next:\n1\. 1/);
  assert.throws(() => parseExplanation('not json'));
  assert.throws(() => parseExplanation({ checks: [] }));
});

test('name differences are told apart', () => {
  const level = (a, b) => compareNames(a, b)?.text;
  assert.equal(level('Asha Kiran Patel', 'Asha Kiran Patel'), 'Exact match');
  assert.equal(level('Asha Kiran Patel', 'ASHA KIRAN  PATEL'), 'Only capitals, dots or spacing differ');
  assert.equal(level('Asha Kiran Patel', 'Patel Asha Kiran'), 'Same words, different order');
  assert.equal(level('Asha Kiran Patel', 'A. K. Patel'), 'Initial used instead of the full name');
  assert.equal(level('Asha Kiran Patel', 'Asha Patel'), 'Part of the name is missing');
  assert.equal(level('Asha Kiran Patel', 'Aasha Kiran Patel'), 'Spelling is different');
  assert.equal(compareNames('Asha', ''), null);
});

test('the PDF wrapper points at its own objects', () => {
  const pdf = Buffer.from(jpegToPdf(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 1200, 1600)).toString('latin1');
  assert.ok(pdf.startsWith('%PDF-1.4') && pdf.trimEnd().endsWith('%%EOF'));
  const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.equal(offsets.length, 5);
  offsets.forEach((o, i) => assert.ok(pdf.startsWith(`${i + 1} 0 obj`, o)));
  assert.ok(pdf.startsWith('xref', Number(pdf.match(/startxref\n(\d+)/)[1])));
});

test('calendar entry has the date and a reminder', () => {
  const ics = makeIcs('2027-01-15', 'Last date, institute', new Date('2026-12-23T00:00:00Z'));
  assert.match(ics, /DTSTART;VALUE=DATE:20270115\r\n/);
  assert.match(ics, /DTSTAMP:20261223T000000Z/);
  assert.match(ics, /SUMMARY:Last date\\, institute/);
  assert.match(ics, /TRIGGER:-P3D/);
});

test('built-in object names are not schemes or stages', () => {
  for (const word of ['constructor', '__proto__', 'toString', null]) {
    assert.equal(explainStatus(word, 'at_institute'), null);
    assert.equal(draftLetter('general', word), null);
    assert.equal(nextDeadline(word, 'at_institute'), null);
  }
});

test('one IPv6 home counts as one visitor', () => {
  assert.equal(networkKey('203.0.113.7'), '203.0.113.7');
  assert.equal(networkKey('2001:db8:1:2:aaaa::1'), networkKey('2001:0db8:0001:0002:ffff:ffff:ffff:ffff'));
  assert.notEqual(networkKey('2001:db8:1:2::1'), networkKey('2001:db8:1:3::1'));
  assert.equal(networkKey('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(networkKey(null), 'local');
});

test('every payment problem gives steps and a letter; unknown input is refused', () => {
  for (const key of Object.keys(PAYMENT)) {
    const found = diagnosePayment(key);
    assert.ok(found.steps.length && found.messages.length && found.letter.includes('[APPLICATION ID]'), key);
  }
  for (const word of ['nope', '__proto__', 'constructor', null]) assert.equal(diagnosePayment(word) ?? paymentLetter(word), null);
});

test('no PFMS message points to two different fixes', () => {
  const all = Object.values(PAYMENT).flatMap((p) => p.messages);
  assert.equal(new Set(all).size, all.length);
});
