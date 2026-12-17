// Reads and updates my-data/applications.md, the log of every posting seen.
// Status words come from its "Statuses:"/"Estados:" line, so the file keeps its language.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { paths } from './paths.mjs';
import { parseUrl } from './ats.mjs';

const STATUS_COL = 5; // Date | Company | Role | Link | Affinity | Status | Notes

export function readLog() {
  if (!existsSync(paths.log)) return null;
  const text = readFileSync(paths.log, 'utf8');
  const statuses = (text.match(/^(?:Estados|Statuses):\s*(.+)$/m)?.[1] ?? '').split('·').map(s => s.replace(/`/g, '').trim());
  const rows = text.split(/\r?\n/).filter(l => l.startsWith('|') && !/^\|\s*-/.test(l)).slice(1)
    .map(raw => {
      const cells = raw.split('|').slice(1, -1).map(c => c.trim());
      return { raw, date: cells[0], company: cells[1], role: cells[2], link: cells[3], status: cells[STATUS_COL] };
    });
  // The log's own word for a status role, whichever language it is written in.
  const word = (re, fallback) => statuses.find(s => re.test(s)) ?? fallback;
  return { text, rows, word };
}

// Ids of every logged posting (ATS ids, numeric ids, Recruitee slugs), for deduplication.
// Ids are read only from URLs (link column or notes), so a phone number or salary in a note never hides a posting.
export function knownIds() {
  const log = readLog();
  if (!log) return new Set();
  const urls = (log.text.match(/https?:\/\/[^\s|)]+/g) ?? []).join(' ');
  const ids = urls.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\b\d{7,}\b|\b[0-9A-F]{10}\b|\b[0-9a-f]{12}\b/gi) ?? [];
  const slugs = [...urls.matchAll(/\/o\/([\w-]+)/g)].map(m => m[1]);
  // Links themselves (feeds such as Himalayas) and ids the URL patterns know (Workday requisitions, Gem ids).
  const links = log.rows.map(r => (r.link ?? '').toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '')).filter(Boolean);
  const refIds = log.rows.map(r => parseUrl(r.link ?? '')?.id).filter(Boolean);
  // "company|role", so a feed lead for a posting already logged from its employer's board is recognized.
  const names = log.rows.map(r => `${r.company}|${r.role}`.toLowerCase().replace(/[^a-z0-9|]+/g, ''));
  // Rows with no posting link (found in application emails) can only be matched by company and role,
  // for board postings too. Rows with a link don't take part: one company often posts several jobs
  // under the same title.
  const unlinked = log.rows.filter(r => !/^https?:\/\//.test(r.link ?? ''))
    .map(r => `name:${r.company.replace(/\(.*?\)/g, '')}|${r.role}`.toLowerCase().replace(/[^a-z0-9|:]+/g, ''));
  return new Set([...ids, ...ids.map(s => s.toLowerCase()), ...slugs, ...links, ...refIds, ...refIds.map(s => s.toLowerCase()), ...names, ...unlinked]);
}

// changes: Map of row.raw -> { status?, link? }. Rewrites only those cells of each row.
export function updateRows(log, changes) {
  let out = log.text;
  for (const [raw, { status, link }] of changes) {
    const cells = raw.split('|');
    if (status) cells[STATUS_COL + 1] = ` ${status} `;
    if (link) cells[4] = ` ${link} `;
    out = out.replace(raw, cells.join('|'));
  }
  writeFileSync(paths.log, out);
}
