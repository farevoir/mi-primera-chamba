// Run with: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUrl } from '../scripts/lib/ats.mjs';

test('parseUrl reads board and id from each supported ATS', () => {
  const cases = [
    ['https://job-boards.greenhouse.io/samsara/jobs/8112694', 'greenhouse', 'samsara', '8112694'],
    ['https://boards.greenhouse.io/embed/job_app?for=acme&token=1', null],
    ['https://jobs.lever.co/kinsta/4ccea588-b12d-4fa5-9b14-9f72f4d48691/apply', 'lever', 'kinsta', '4ccea588-b12d-4fa5-9b14-9f72f4d48691'],
    ['https://jobs.ashbyhq.com/onhires/eae52ca2-5d9c-4acc-9cb5-467ec96c51eb', 'ashby', 'onhires', 'eae52ca2-5d9c-4acc-9cb5-467ec96c51eb'],
    ['https://apply.workable.com/pavago/j/E291253126/', 'workable', 'pavago', 'E291253126'],
    ['https://alea.teamtailor.com/jobs/8589958-technical-support-agent-latam', 'teamtailor', 'alea', '8589958'],
    ['https://acme.recruitee.com/o/support-engineer', 'recruitee', 'acme', 'support-engineer'],
    ['https://acme.wd5.myworkdayjobs.com/en-US/External/job/Mexico-City/Support_R-12345', 'workday', 'acme/wd5/External', 'R-12345'],
  ];
  for (const [url, ats, board, id] of cases) {
    const ref = parseUrl(url);
    if (!ats) { assert.equal(ref, null, url); continue; }
    assert.deepEqual(ref, { ats, board, id }, url);
  }
});

test('Workable short links name no account, so they are not parsed (tidy resolves them first)', () => {
  assert.equal(parseUrl('https://apply.workable.com/j/2AB17F8EE5'), null);
});

test('feed and unsupported links are not mistaken for an ATS', () => {
  assert.equal(parseUrl('https://himalayas.app/companies/abbott/jobs/remote-support-specialist'), null);
  assert.equal(parseUrl('https://www.getonbrd.com/jobs/customer-support/x-y-remote'), null);
});
