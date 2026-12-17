// Run with: node --test test/
// Uses a throwaway DATA_DIR, so the real my-data/ is never read or written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'jobs-test-'));
process.env.DATA_DIR = dir;
const { knownIds, readLog, updateRows } = await import('../scripts/lib/log.mjs');

const LOG = `# Applications

Statuses: \`new\` · \`to verify\` · \`closed\`

| Date | Company | Role | Link | Affinity | Status | Notes |
|---|---|---|---|---|---|---|
| 2026-12-01 | Acme | Support Engineer | https://apply.workable.com/acme/j/ABCDEF1234/ | 4 | new | Call 5512345678 about it; pays 1500000 a year |
| 2026-12-02 | Beta | Support Agent | https://apply.workable.com/j/0123456789 | 3 | to verify | Also at https://job-boards.greenhouse.io/beta/jobs/7654321 |
| 2026-12-03 | Gamma (via Jobgether) | Customer Experience Specialist | (found by email) | – | new | |
`;

test('knownIds reads ids from URLs only, never from numbers in notes', () => {
  writeFileSync(join(dir, 'applications.md'), LOG);
  const ids = knownIds();
  assert.ok(ids.has('ABCDEF1234'));
  assert.ok(ids.has('0123456789'));
  assert.ok(ids.has('7654321'), 'id in a URL inside the notes');
  assert.ok(!ids.has('5512345678'), 'phone number in a note');
  assert.ok(!ids.has('1500000'), 'salary in a note');
  assert.ok(ids.has('name:gamma|customerexperiencespecialist'), 'row without a link matches by company and role');
});

test('updateRows changes only the status and link cells', () => {
  writeFileSync(join(dir, 'applications.md'), LOG);
  const log = readLog();
  const beta = log.rows.find(r => r.company === 'Beta');
  updateRows(log, new Map([[beta.raw, { status: 'closed', link: 'https://apply.workable.com/beta/j/0123456789/' }]]));
  const after = readFileSync(join(dir, 'applications.md'), 'utf8');
  assert.match(after, /\| Beta \| Support Agent \| https:\/\/apply\.workable\.com\/beta\/j\/0123456789\/ \| 3 \| closed \| Also at/);
  assert.match(after, /\| Acme \| Support Engineer \| https:\/\/apply\.workable\.com\/acme\/j\/ABCDEF1234\/ \| 4 \| new \|/);
});
