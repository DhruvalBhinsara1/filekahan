import { test } from 'node:test';
import assert from 'node:assert';
import { nextDeadline, draftLetter, explainStatus } from './src/logic.js';
import { SCHEMES, STAGES } from './src/data.js';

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
