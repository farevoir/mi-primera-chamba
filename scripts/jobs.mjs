#!/usr/bin/env node
// Job postings straight from public ATS APIs, no AI and no npm dependencies:
// the mechanical part of the job search, done by code. Adapters live in lib/ats.mjs; aggregator feeds
// (targets.json "feeds", e.g. Himalayas by country) live in lib/feeds.mjs and yield leads to verify.
//
//   node scripts/jobs.mjs scan [--days N] [--all]
//       Checks every board in my-data/profile/targets.json and prints open postings whose title and
//       location match its filters, published in the last N days (default 90). Postings already in
//       my-data/applications.md are hidden unless --all. 🆕 marks postings under 48 hours old.
//   node scripts/jobs.mjs daily
//       For the scheduled run: tidy, then scan, write to my-data/new-postings.md the postings no earlier
//       daily run has seen, plus earlier ones still open and not yet in applications.md. Run it on a
//       schedule (GitHub Actions template in templates/github-actions/).
//   node scripts/jobs.mjs tidy
//       Updates the log without asking the user: postings gone from their ATS become "closed",
//       "to verify" rows older than 30 days become "expired".
//   node scripts/jobs.mjs posting <url>
//       Prints one posting in full from its ATS API, or says it is closed.

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { paths } from './lib/paths.mjs';
import { board, details, parseUrl, pool, resolveShortLink, SUPPORTED } from './lib/ats.mjs';
import { feed, probeBoards } from './lib/feeds.mjs';
import { readLog, knownIds, updateRows } from './lib/log.mjs';
import { day } from './lib/text.mjs';

const [cmd, ...args] = process.argv.slice(2);
const DAY = 864e5;
const commands = { scan, daily, tidy, posting };

if (!commands[cmd] || (cmd === 'posting' && !args[0])) {
  console.error('Usage: node scripts/jobs.mjs scan [--days N] [--all] | daily | tidy | posting <url>');
  process.exit(2);
}
await commands[cmd]();

// ---------- commands ----------

async function scan() {
  const days = Number(args[args.indexOf('--days') + 1]) || 90;
  const showAll = args.includes('--all');
  const { rows, errors, total, logged, boards, filtered, feedUrls } = await collect(days, showAll);
  rememberFeedUrls(feedUrls);
  console.log(`Scanned ${boards - errors.length}/${boards} boards, ${total} postings. ` +
    `Matches in last ${days} days: ${rows.length + (showAll ? 0 : logged)} (${logged} already in applications.md${showAll ? '' : ', hidden'}).` +
    (filtered.length ? ` ${filtered.length} feed lead(s) left out by companyExclude or salaryFloorUSDMonthly.` : ''));
  rows.forEach(j => console.log(line(j)));
  if (errors.length) console.log(`\nBoards that failed (fix or remove in targets.json):\n${errors.map(e => `- ${e}`).join('\n')}`);
  const add = await suggestBoards(rows);
  if (add.length) console.log(`\nBoards found for feed companies (add to targets.json):\n${add.map(b => `- ${b}`).join('\n')}`);
}

async function daily() {
  if (!existsSync(paths.data)) { console.error('my-data/ not found: run the setup-profile skill first.'); process.exit(1); }
  await tidy();
  const state = existsSync(paths.state) ? JSON.parse(readFileSync(paths.state, 'utf8')) : { seen: [] };
  const seenBefore = new Set(state.seen);
  const { rows, errors, feedUrls } = await collect(90, false);
  const key = j => `${j.ats}:${j.id}`;
  const fresh = rows.filter(j => !seenBefore.has(key(j)));
  // Pending: surfaced by an earlier daily run, still open, and not yet reviewed into applications.md
  // (collect() already leaves logged postings out). Kept so a posting nobody reviewed that day isn't lost.
  const pendingBefore = new Set(state.pending ?? []);
  const pending = rows.filter(j => pendingBefore.has(key(j)) && seenBefore.has(key(j)));
  const now = new Date();

  mkdirSync(dirname(paths.state), { recursive: true });
  writeFileSync(paths.state, JSON.stringify({
    ...state, lastRun: now.toISOString(),
    pending: [...pending, ...fresh].map(key),
    seen: [...new Set([...state.seen, ...rows.map(key)])],
    feedSeen: [...new Set([...(state.feedSeen ?? []), ...feedUrls])],
  }, null, 2));

  const add = await suggestBoards(fresh);
  const failed = (errors.length ? `\n\nBoards that failed:\n${errors.map(e => `- ${e}`).join('\n')}` : '') +
    (add.length ? `\n\nBoards found for feed companies (add to targets.json):\n${add.map(b => `- ${b}`).join('\n')}` : '');
  writeFileSync(paths.newPostings, `# New postings\n\nLast daily scan: ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC. ` +
    `Ask Claude to review them (find-jobs); a posting stays here until it is in applications.md or closes.\n\n` +
    `## New today\n\n${fresh.length ? fresh.map(line).join('\n') : '_Nothing new since the last scan._'}\n` +
    (pending.length ? `\n## Still to review (from earlier scans)\n\n${pending.map(line).join('\n')}\n` : '') + failed + '\n');

  console.log(`${fresh.length} new posting(s). Written to ${paths.newPostings}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `new=${fresh.length}\n`);
  fresh.forEach(j => console.log(line(j)));
}

async function tidy() {
  const log = readLog();
  if (!log) return;
  const closed = log.word(/^(closed|cerrada)$/i, 'closed');
  const expired = log.word(/^(expired|vencida)$/i, 'expired');
  const toVerify = log.word(/^(to verify|por verificar)$/i, 'to verify');
  const active = new Set([log.word(/^(new|nueva)$/i, 'new'), toVerify, log.word(/^(cv ready|cv listo)$/i, 'cv ready')]);
  const changes = new Map(); // row.raw -> { status?, link? }
  const close = r => changes.set(r.raw, { ...changes.get(r.raw), status: closed });

  // Workable short links (apply.workable.com/j/ID) name no account: follow the redirect, which gives
  // the full link while the posting is open and an error page once it closes.
  await pool(log.rows.filter(r => active.has(r.status) && /apply\.workable\.com\/j\//i.test(r.link ?? '')), 4, async r => {
    const full = await resolveShortLink(r.link);
    if (full === 'closed') close(r);
    else if (full) { changes.set(r.raw, { link: full }); r.link = full; }
  });

  // Closed: an active row whose ATS board no longer lists its posting.
  // Workday boards are only searched, never listed in full: each row is looked up by its own id.
  const byBoard = new Map();
  for (const r of log.rows) {
    const ref = active.has(r.status) && changes.get(r.raw)?.status !== closed && parseUrl(r.link ?? '');
    if (!ref) continue;
    const k = ref.ats === 'workday' ? `${ref.ats}/${ref.board}/${ref.id}` : `${ref.ats}/${ref.board}`;
    if (!byBoard.has(k)) byBoard.set(k, { ref, rows: [] });
    byBoard.get(k).rows.push({ r, id: ref.id.toLowerCase() });
  }
  await pool([...byBoard.values()], 6, async ({ ref, rows }) => {
    let open;
    try { open = new Set((await board(ref.ats, ref.board, { search: ref.id })).map(j => j.id.toLowerCase())); } catch { return; }
    for (const { r, id } of rows) if (!open.has(id)) close(r);
  });

  // Feed leads (Himalayas, Get on Board) have no ATS to ask: a row is closed when the feed no longer lists
  // it, provided the feed was read in full and either listed it before (feedSeen) or it is over 30 days old,
  // so a link found some other way is not closed just because this feed's query never covered it.
  const cfg = JSON.parse(readFileSync(paths.targets, 'utf8'));
  const feedHosts = { himalayas: 'himalayas.app', getonbrd: 'getonbrd.com' };
  const hosts = (cfg.feeds ?? []).map(f => feedHosts[f.feed]).filter(Boolean);
  const feedRows = log.rows.filter(r => active.has(r.status) && !changes.get(r.raw)?.status &&
    hosts.some(h => (r.link ?? '').includes(h)));
  if (feedRows.length) {
    const lists = await Promise.all(cfg.feeds.map(f => feed(f).catch(() => null)));
    if (lists.every(l => l?.length)) {
      const listed = new Set(lists.flat().map(j => normUrl(j.url)));
      const seenBefore = new Set(readState().feedSeen ?? []);
      for (const r of feedRows) {
        const u = normUrl(r.link);
        if (!listed.has(u) && (seenBefore.has(u) || Date.now() - Date.parse(r.date) > 30 * DAY)) close(r);
      }
    }
  }

  // Expired: "to verify" rows nobody resolved within 30 days.
  for (const r of log.rows) {
    if (r.status === toVerify && Date.now() - Date.parse(r.date) > 30 * DAY && !changes.get(r.raw)?.status) {
      changes.set(r.raw, { ...changes.get(r.raw), status: expired });
    }
  }

  if (!changes.size) return console.log('Tidy: applications.md is current.');
  updateRows(log, changes);
  const statusChanges = [...changes.values()].filter(c => c.status).length;
  console.log(`Tidy: ${statusChanges} status change(s), ${changes.size - statusChanges} link(s) completed in applications.md`);
  for (const r of log.rows) {
    const c = changes.get(r.raw);
    if (c?.status) console.log(`- ${r.company} | ${r.role} → ${c.status}`);
  }
}

async function posting() {
  const full = await resolveShortLink(args[0]);
  if (full === 'closed') return console.log('CLOSED: this Workable link now leads to its "job not found" page.');
  const ref = parseUrl(full ?? args[0]);
  if (!ref) {
    console.error(`Not a posting URL from a supported ATS (${SUPPORTED.join(', ')}). Read this page another way.`);
    process.exit(1);
  }
  const jobs = await board(ref.ats, ref.board, { search: ref.id });
  const found = jobs.find(x => x.id.toLowerCase() === ref.id.toLowerCase());
  if (!found) return console.log(`NOT FOUND on the ${ref.ats} board "${ref.board}" (${jobs.length} open postings): the posting is most likely closed.`);
  const j = await details(found);
  console.log([
    `Company: ${j.company}`, `Title: ${j.title}`, `Locations: ${j.locations.join(' / ') || 'not shown'}`,
    `Remote: ${j.remote ?? 'not shown'}`, `Published: ${day(j.published)}`, `Salary: ${j.salary || 'not shown'}`,
    `URL: ${j.url}`, '', j.text.slice(0, 12000),
  ].join('\n'));
}

// ---------- helpers ----------

// Open postings on every target board that match its title, location and date filters.
async function collect(days, showAll) {
  const cfg = JSON.parse(readFileSync(paths.targets, 'utf8'));
  const titleRe = new RegExp(cfg.titleInclude, 'i');
  const excludeRe = cfg.titleExclude ? new RegExp(cfg.titleExclude, 'i') : null;
  const locRe = new RegExp(cfg.locationInclude, 'i');
  // Descriptions mention "global" or "Americas" loosely, so they get a stricter pattern.
  const descRe = new RegExp(cfg.descriptionInclude ?? cfg.locationInclude, 'i');
  // Feed noise: companies the user never wants (agencies, gig platforms) and published pay below the floor.
  const companyRe = cfg.companyExclude ? new RegExp(cfg.companyExclude, 'i') : null;
  const floor = Number(cfg.salaryFloorUSDMonthly) || 0;
  const since = Date.now() - days * DAY;
  const known = knownIds();

  const results = await pool(cfg.boards, 6, async b => {
    try { return { b, jobs: await board(b.ats, b.board, { search: b.search }) }; } catch (e) { return { b, error: e.message }; }
  });
  // Aggregator feeds (targets.json "feeds") go last, so a posting also found on its employer's board keeps that row.
  for (const f of cfg.feeds ?? []) {
    try { results.push({ b: { ats: f.feed, board: f.q }, jobs: await feed(f) }); }
    catch (e) { results.push({ b: { ats: f.feed, board: f.q }, error: e.message }); }
  }
  const sameJob = j => `${j.company}|${j.title}`.toLowerCase().replace(/[^a-z0-9|]+/g, '');
  const onBoards = new Set();

  const rows = [], errors = [], filtered = [], feedUrls = [];
  let total = 0, logged = 0;
  for (const r of results) {
    if (r.error) { errors.push(`${r.b.ats}/${r.b.board}: ${r.error}`); continue; }
    for (const j of r.jobs) if (j.lead) feedUrls.push(normUrl(j.url));
    // Some ATSs (Workable) list one posting once per location: merge them by id.
    const byId = new Map();
    for (const j of r.jobs) {
      const prev = byId.get(j.id);
      if (prev) prev.locations = [...new Set([...prev.locations, ...j.locations])];
      else byId.set(j.id, { ...j });
    }
    total += byId.size;
    for (const j of byId.values()) {
      if (!titleRe.test(j.title) || excludeRe?.test(j.title)) continue;
      if (!j.lead) onBoards.add(sameJob(j));
      if (j.published && j.published < since) continue;
      const where = j.locations.join(' / ');
      const textMatch = !locRe.test(where) && descRe.test(j.text.slice(0, 4000));
      if (!locRe.test(where) && !textMatch) continue;
      if (j.lead && onBoards.has(sameJob(j))) continue;
      if (j.lead && (companyRe?.test(j.company) || (floor && monthlyUSD(j.pay) < floor))) { filtered.push(j); continue; }
      const isKnown = known.has(j.id) || known.has(j.id.toLowerCase()) || known.has(normUrl(j.url)) ||
        (j.lead && known.has(sameJob(j))) || known.has(`name:${sameJob(j)}`);
      if (isKnown) { logged++; if (!showAll) continue; }
      const flag = [textMatch && 'location only in description', j.lead && `lead via ${j.ats}: confirm on the employer's site`]
        .filter(Boolean).join('; ');
      rows.push({ ...j, where, flag, known: isKnown });
    }
  }
  rows.sort((a, b) => (b.published ?? 0) - (a.published ?? 0));
  return { rows, errors, total, logged, filtered, feedUrls, boards: cfg.boards.length + (cfg.feeds?.length ?? 0) };
}

// Highest published pay per month in USD; Infinity when unknown or not in USD (never filtered on a guess).
// Hourly pay counts 173 hours a month.
function monthlyUSD(pay) {
  if (!pay?.max || !/^usd$/i.test(pay.currency ?? '')) return Infinity;
  const per = { hour: 173, hourly: 173, day: 21.7, daily: 21.7, week: 4.33, weekly: 4.33, month: 1, monthly: 1, year: 1 / 12, yearly: 1 / 12, annual: 1 / 12, annually: 1 / 12 };
  const k = per[String(pay.period ?? '').toLowerCase()];
  return k ? Number(pay.max) * k : Infinity;
}

function readState() {
  return existsSync(paths.state) ? JSON.parse(readFileSync(paths.state, 'utf8')) : {};
}

// Feed links seen by a scan, so tidy can later tell a closed feed posting from one the query never covered.
function rememberFeedUrls(urls) {
  if (!urls.length || !existsSync(paths.data)) return;
  const state = readState();
  const before = new Set(state.feedSeen ?? []);
  if (urls.every(u => before.has(u))) return;
  mkdirSync(dirname(paths.state), { recursive: true });
  writeFileSync(paths.state, JSON.stringify({ ...state, seen: state.seen ?? [], feedSeen: [...new Set([...before, ...urls])] }, null, 2));
}

// Supported ATS boards of the companies that feed leads came from, when targets.json doesn't watch them yet.
async function suggestBoards(rows) {
  const cfg = JSON.parse(readFileSync(paths.targets, 'utf8'));
  const watched = new Set(cfg.boards.map(b => String(b.board).toLowerCase()));
  const slugs = [...new Set(rows.filter(j => j.lead && j.companySlug).map(j => j.companySlug.toLowerCase()))]
    .filter(s => !watched.has(s)).slice(0, 30);
  return (await pool(slugs, 4, probeBoards)).flat();
}

function normUrl(u = '') {
  return u.toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '');
}

function line(j) {
  const fresh = j.published && Date.now() - j.published < 2 * DAY;
  // Feeds list every accepted country: keep the line readable.
  const where = j.locations.length > 4
    ? `${j.locations.filter(l => /mexico|méxico|latam|latin america/i.test(l)).join(' / ') || j.locations[0]} (+${j.locations.length - 1} more)`
    : j.where;
  return `- ${fresh ? '🆕 ' : ''}${j.company} | ${j.title} | ${where || 'location not shown'} | ${day(j.published)} | ${j.url}` +
    `${j.flag ? ` | ${j.flag}` : ''}${j.known ? ' | ALREADY LOGGED' : ''}`;
}

