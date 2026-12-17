// Remote-job aggregator feeds, normalized to the posting shape of ats.mjs. A feed hit is a lead, not a
// verified-open posting: the employer's own ATS stays the authority, so each hit names its company slug
// for probing (probeBoards) and keeps the aggregator's link, which its terms require.
import { htmlToText } from './text.mjs';
import { board } from './ats.mjs';

const feeds = {
  // https://himalayas.app/api — no key; 20 per page; countries the employer accepts come as data.
  // Terms: link back to Himalayas, don't republish the jobs on other boards.
  async himalayas({ q = 'support', country = 'MX', maxPages = 50 }) {
    const all = [];
    for (let page = 1; page <= maxPages; page++) {
      const u = `https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&country=${country}&exclude_worldwide=true&page=${page}`;
      const d = await politeJson(u);
      if (!d.jobs?.length) break;
      all.push(...d.jobs);
      if (all.length >= (d.totalCount ?? Infinity)) break;
    }
    return all.filter(j => !j.expiryDate || j.expiryDate * 1000 > Date.now()).map(j => ({
      id: j.guid, company: j.companyName, companySlug: j.companySlug, title: j.title,
      locations: j.locationRestrictions?.length ? j.locationRestrictions : ['Worldwide'], remote: true,
      published: j.pubDate * 1000, url: j.guid,
      salary: j.minSalary ? `${j.minSalary}–${j.maxSalary ?? ''} ${j.currency ?? ''}/${j.salaryPeriod ?? ''}` : '',
      pay: j.minSalary ? { max: j.maxSalary || j.minSalary, currency: j.currency, period: j.salaryPeriod } : null,
      text: htmlToText(j.description ?? ''), employment: j.employmentType,
    }));
  },
  // https://www.getonbrd.com/api/v0 — public reads, no key; LATAM-focused tech jobs by category slug
  // (e.g. customer-support, technical-support). Smaller than Himalayas, mostly Spanish-language postings.
  async getonbrd({ q = 'technical-support', maxPages = 10 }) {
    const all = [];
    for (let page = 1; page <= maxPages; page++) {
      const d = await politeJson(`https://www.getonbrd.com/api/v0/categories/${q}/jobs?per_page=50&page=${page}&expand=["company"]`);
      all.push(...(d.data ?? []));
      if (page >= (d.meta?.total_pages ?? 0)) break;
    }
    return all.map(({ id, attributes: a }) => {
      const company = a.company?.data;
      return {
        id: `getonbrd:${id}`, company: company?.attributes?.name ?? company?.id, companySlug: company?.id, title: a.title,
        locations: [...(a.countries ?? []), typeof a.remote_zone === 'string' && a.remote_zone, a.remote_modality === 'fully_remote' && 'Remote'],
        remote: a.remote_modality === 'fully_remote' || a.remote_modality === 'remote_local',
        published: a.published_at * 1000, url: a.links?.public_url ?? `https://www.getonbrd.com/jobs/${q}/${id}`,
        salary: a.min_salary ? `${a.min_salary}–${a.max_salary ?? ''} USD/month` : '',
        pay: a.min_salary ? { max: a.max_salary || a.min_salary, currency: 'USD', period: 'month' } : null,
        text: htmlToText([a.description, a.projects, a.functions, a.desirable, a.benefits].filter(Boolean).join('\n')),
        employment: a.remote_modality,
      };
    });
  },
};

// Keyless feeds are rate limited: one request every ~1.5 s, and on 429 wait as long as the server asks.
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function politeJson(url) {
  for (let attempt = 0; ; attempt++) {
    await sleep(1500);
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (r.ok) return r.json();
    if (r.status !== 429 || attempt === 3) throw new Error(`HTTP ${r.status}`);
    await sleep(Math.min(Number(r.headers.get('retry-after')) || 10 * (attempt + 1), 60) * 1000);
  }
}

export const FEEDS = Object.keys(feeds);

// One fetch per feed per run: `daily` tidies (which checks feed rows) and then scans the same feeds.
const memo = new Map();
export function feed(f) {
  const key = JSON.stringify(f);
  if (!memo.has(key)) memo.set(key, fetchFeed(f).catch(e => { memo.delete(key); throw e; }));
  return memo.get(key);
}

async function fetchFeed(f) {
  if (!feeds[f.feed]) throw new Error(`unknown feed "${f.feed}"`);
  return (await feeds[f.feed](f)).map(j => ({
    ...j, ats: f.feed, board: f.q ?? '', lead: true, company: j.company || f.feed, salary: j.salary || '', text: j.text || '',
    locations: [...new Set(j.locations.filter(Boolean))], published: Number.isFinite(j.published) ? j.published : null,
  }));
}

// For a company slug from a feed, the supported ATS boards that answer with postings ("greenhouse/acme").
// Uses only the public board APIs the scanner already reads; a handful of requests per company.
// Workable is left out: it rate limits by IP, and probing it starves the scan of the Workable boards it watches.
const PROBE = ['greenhouse', 'lever', 'ashby'];
export async function probeBoards(slug) {
  const found = [];
  for (const ats of PROBE) {
    try { if ((await board(ats, slug)).length) found.push(`${ats}/${slug}`); } catch { /* not on this ATS */ }
  }
  return found;
}
