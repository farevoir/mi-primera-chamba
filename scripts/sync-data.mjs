#!/usr/bin/env node
// Keeps my-data/ in sync with its private GitHub repo, when it is one (see README, "Run the alert in the cloud").
// Does nothing when my-data/ is not a git repository. It runs from Claude Code hooks, so it never blocks a
// session; instead, any failure is remembered and printed at the next session start, where Claude sees it.
//
//   node scripts/sync-data.mjs pull   Commit local changes, then bring in what the cloud scan committed.
//   node scripts/sync-data.mjs push   Commit local changes, rebase on the cloud's commits, upload.
//
// Local changes are committed before every pull (no stash), so a conflict never leaves markers in the
// working files. Files the scan regenerates (.state/scan-state.json, new-postings.md) are merged by code;
// any other conflict stops the rebase cleanly and is reported.

import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { hostname } from 'node:os';
import { paths } from './lib/paths.mjs';

const cmd = process.argv[2];
if (!['pull', 'push'].includes(cmd)) { console.error('Usage: node scripts/sync-data.mjs pull | push'); process.exit(2); }
if (!existsSync(join(paths.data, '.git'))) process.exit(0);

const gitDir = join(paths.data, '.git');
const errFile = join(gitDir, 'sync-error.txt'); // inside .git: never committed
const git = (...a) => spawnSync('git', ['-C', paths.data, ...a], { encoding: 'utf8' });
const out = r => (r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' ');
const inRebase = () => existsSync(join(gitDir, 'rebase-merge')) || existsSync(join(gitDir, 'rebase-apply'));
const problems = [];

// During a rebase, stage 2 ("ours") is the cloud's commit and stage 3 ("theirs") is the local one being replayed.
const GENERATED = {
  // The scan regenerates this list every day: the cloud's copy is the newest.
  'new-postings.md': f => { git('checkout', '--ours', '--', f); git('add', f); },
  // Union of both sides; the latest timestamps win.
  '.state/scan-state.json': f => {
    const side = n => { try { return JSON.parse(git('show', `:${n}:${f}`).stdout); } catch { return {}; } };
    const cloud = side(2), local = side(3);
    const latest = k => [cloud[k], local[k]].filter(Boolean).sort().pop();
    const union = k => [...new Set([...(cloud[k] ?? []), ...(local[k] ?? [])])];
    const merged = { ...cloud, ...local, seen: union('seen'), feedSeen: union('feedSeen'),
      pending: cloud.pending ?? local.pending ?? [], lastRun: latest('lastRun'), mailCheckedAt: latest('mailCheckedAt') };
    for (const k of Object.keys(merged)) if (merged[k] === undefined) delete merged[k];
    writeFileSync(join(paths.data, f), JSON.stringify(merged, null, 2));
    git('add', f);
  },
};

function commitLocal() {
  if (!git('status', '--porcelain').stdout.trim()) return;
  git('add', '-A');
  const r = git('commit', '--quiet', '-m', `Update from ${hostname()} ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
  if (r.status !== 0) problems.push(`commit failed: ${out(r)}`);
}

// Pull with rebase; merge conflicts in generated files, abort on any other. Returns true when up to date.
function pullRebase() {
  let r = git('pull', '--rebase', '--quiet');
  for (let guard = 0; inRebase() && guard < 20; guard++) {
    const conflicted = git('diff', '--name-only', '--diff-filter=U').stdout.split('\n').filter(Boolean);
    const other = conflicted.filter(f => !GENERATED[f]);
    if (other.length || !conflicted.length) {
      git('rebase', '--abort');
      problems.push(`pull stopped: conflicting edits in ${other.join(', ') || 'unknown files'} (local and cloud both ` +
        'changed them). Local work is committed and safe; run `git -C my-data pull --rebase` and resolve by hand.');
      return false;
    }
    for (const f of conflicted) GENERATED[f](f);
    r = git('-c', 'core.editor=true', 'rebase', '--continue');
  }
  if (r.status !== 0 && !inRebase()) { problems.push(`pull failed: ${out(r)}`); return false; }
  return !inRebase();
}

function main() {
  // A failure from the last push (Stop hook output is shown to no one): surface it now.
  if (cmd === 'pull' && existsSync(errFile)) {
    problems.push(`previous push: ${readFileSync(errFile, 'utf8').trim()}`);
    rmSync(errFile);
  }
  if (!git('config', 'user.email').stdout.trim() || !git('config', 'user.name').stdout.trim()) {
    problems.push('git has no user.name/user.email for my-data/, so nothing can be committed. Set them with ' +
      '`git -C my-data config user.name "..."` and `git -C my-data config user.email "..."`.');
    return;
  }
  if (inRebase()) {
    problems.push('a rebase is still in progress in my-data/; resolve it (git -C my-data status) before editing.');
    return;
  }
  commitLocal();
  if (pullRebase() && cmd === 'push') {
    const r = git('push', '--quiet');
    if (r.status !== 0) problems.push(`push failed: ${out(r)}`);
  }
}

try { main(); } catch (e) { problems.push(`unexpected error: ${e.message}`); }

if (problems.length) {
  const msg = `sync-data (${cmd}): ${problems.join(' | ')}`;
  if (cmd === 'push') writeFileSync(errFile, msg + '\n');
  // SessionStart hook stdout reaches Claude's context; stderr also shows in the terminal.
  console.log(`⚠️ my-data sync problem: ${msg}`);
  console.error(msg);
}
