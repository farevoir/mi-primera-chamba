// Public job-board APIs of applicant tracking systems (ATS), normalized to one posting shape:
// { ats, board, id, company, title, locations[], remote, published (ms|null), url, salary, text }
// ATS APIs list only open postings, so a posting missing from its board is closed.
import { decode, htmlToText } from './text.mjs';

const HEADERS = { 'User-Agent': 'job-search-script', Accept: 'application/json' };

async function get(url, as = 'json') {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return as === 'json' ? r.json() : r.text();
}

const COUNTRY = { mx: 'Mexico', us: 'United States', co: 'Colombia', br: 'Brazil', ar: 'Argentina', cl: 'Chile', ca: 'Canada' };

// One adapter per ATS: board name -> raw postings.
const adapters = {
  async greenhouse(name) {
    const d = await get(`https://boards-api.greenhouse.io/v1/boards/${name}/jobs?content=true`);
    return d.jobs.map(j => ({
      id: String(j.id), company: j.company_name, title: j.title,
      locations: [j.location?.name, ...(j.offices ?? []).map(o => o.name)],
      published: Date.parse(j.first_published ?? j.updated_at), url: j.absolute_url, text: htmlToText(decode(j.content ?? '')),
    }));
  },
  async lever(name) {
    const d = await get(`https://api.lever.co/v0/postings/${name}?mode=json`);
    return d.map(j => ({
      id: j.id, title: j.text,
      locations: [j.categories?.location, ...(j.categories?.allLocations ?? []), j.country],
      remote: j.workplaceType === 'remote', published: j.createdAt, url: j.hostedUrl,
      salary: j.salaryRange ? `${j.salaryRange.min}–${j.salaryRange.max} ${j.salaryRange.currency}/${j.salaryRange.interval}` : '',
      text: [j.descriptionPlain, ...(j.lists ?? []).map(l => `${l.text}\n${htmlToText(l.content)}`), j.additionalPlain].join('\n'),
    }));
  },
  async ashby(name) {
    const d = await get(`https://api.ashbyhq.com/posting-api/job-board/${name}?includeCompensation=true`);
    return d.jobs.map(j => ({
      id: j.id, title: j.title,
      locations: [j.location, ...(j.secondaryLocations ?? []).map(s => s.location), j.address?.postalAddress?.addressCountry],
      remote: j.isRemote, published: Date.parse(j.publishedAt), url: j.jobUrl,
      salary: j.compensation?.compensationTierSummary, text: j.descriptionPlain,
    }));
  },
  async workable(name) {
    const d = await get(`https://apply.workable.com/api/v1/widget/accounts/${name}?details=true`);
    return d.jobs.map(j => ({
      id: j.shortcode, company: d.name, title: j.title,
      locations: [...(j.locations ?? []).map(l => [l.city, l.region, l.country].filter(Boolean).join(', ')), j.country],
      // The API gives the short link (apply.workable.com/j/ID), which names no account: build the full one.
      remote: j.telecommuting, published: Date.parse(j.published_on ?? j.created_at), url: `https://apply.workable.com/${name}/j/${j.shortcode}/`,
      text: htmlToText(j.description ?? ''),
    }));
  },
  async smartrecruiters(name) {
    const all = [];
    for (let offset = 0; offset < 1000; offset += 100) {
      const d = await get(`https://api.smartrecruiters.com/v1/companies/${name}/postings?limit=100&offset=${offset}`);
      all.push(...d.content);
      if (all.length >= d.totalFound || !d.content.length) break;
    }
    return all.map(j => ({
      id: String(j.id), company: j.company?.name, title: j.name,
      locations: [j.location?.fullLocation, j.location?.remote && 'Remote', COUNTRY[j.location?.country] ?? j.location?.country],
      remote: j.location?.remote, published: Date.parse(j.releasedDate),
      url: `https://jobs.smartrecruiters.com/${j.company?.identifier ?? name}/${j.id}`,
    }));
  },
  async breezy(name) {
    const d = await get(`https://${name}.breezy.hr/json`);
    return d.map(j => ({
      id: j.id, company: j.company?.name, title: j.name,
      locations: (j.locations ?? [j.location]).flatMap(l => [l?.name, l?.country?.name, l?.is_remote && 'Remote']),
      remote: j.location?.is_remote, published: Date.parse(j.published_date), url: j.url, salary: j.salary,
    }));
  },
  async recruitee(name) {
    const d = await get(`https://${name}.recruitee.com/api/offers/`);
    return d.offers.map(j => ({
      id: j.slug, company: j.company_name, title: j.title,
      locations: [j.location, j.country, ...(j.locations ?? []).map(l => l.name ?? l.city), j.remote && 'Remote'],
      remote: j.remote, published: Date.parse(j.published_at), url: j.careers_url,
      text: htmlToText([j.description, j.requirements].filter(Boolean).join('\n')),
    }));
  },
  async teamtailor(name) {
    const xml = await get(`https://${name}.teamtailor.com/jobs.rss`, 'text');
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
      const tag = t => it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]?.replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() ?? '';
      const link = tag('link');
      return {
        id: link.match(/\/jobs\/(\d+)/)?.[1] ?? link, title: decode(tag('title')),
        locations: [...it.matchAll(/<tt:(?:city|country|name)>([^<]*)</g)].map(m => m[1]),
        published: Date.parse(tag('pubDate')), url: link, text: htmlToText(decode(tag('description'))),
      };
    });
  },
  async rippling(name) {
    const d = await get(`https://api.rippling.com/platform/api/ats/v1/board/${name}/jobs`);
    return d.map(j => ({ id: j.uuid, title: j.name, locations: [j.workLocation?.label], url: j.url }));
  },
  async pinpoint(name) {
    const d = await get(`https://${name}.pinpointhq.com/postings.json`);
    return d.data.map(j => ({
      id: j.url?.match(/postings\/([0-9a-f-]{36})/i)?.[1] ?? String(j.id), title: j.title,
      locations: [j.location?.name, j.location?.city, j.location?.province, j.workplace_type === 'remote' && 'Remote'],
      remote: j.workplace_type === 'remote', published: null, url: j.url,
      salary: j.compensation_visible ? `${j.compensation_minimum ?? ''}–${j.compensation_maximum ?? ''} ${j.compensation_currency ?? ''}/${j.compensation_frequency ?? ''}` : '',
      text: htmlToText([j.description, j.key_responsibilities, j.skills_knowledge_expertise, j.benefits].filter(Boolean).join('\n')),
    }));
  },
  async polymer(name) {
    const base = `https://api.polymer.co/v1/hire/organizations/${name}/jobs`;
    const all = [];
    let url = base;
    for (let page = 1; url && page <= 20; page++) {
      const d = await get(url);
      all.push(...(d.items ?? []));
      const next = d.meta?.next_page;
      url = d.meta?.is_last || !d.items?.length || !next ? null : String(next).startsWith('http') ? next : `${base}?page=${next}`;
    }
    return all.map(j => ({
      id: String(j.id), company: j.organization_name, title: j.title,
      locations: [j.display_location, ...(j.remote_restriction_country_list ?? []).map(c => c?.name ?? c), j.country,
        j.remoteness_pretty === 'Remote' && 'Remote'],
      remote: j.remoteness_pretty === 'Remote', published: Date.parse(j.published_at), url: j.job_post_url, salary: j.salary_pretty,
    }));
  },
  async gem(name) {
    const d = await get(`https://api.gem.com/job_board/v0/${name}/job_posts/`);
    return d.map(j => ({
      id: String(j.id), title: j.title,
      locations: [j.location?.name, ...(j.offices ?? []).map(o => o.location?.name ?? o.name), j.location_type === 'remote' && 'Remote'],
      remote: j.location_type === 'remote', published: Date.parse(j.first_published_at ?? j.created_at), url: j.absolute_url,
      text: j.content_plain || htmlToText(decode(j.content ?? '')),
    }));
  },
  // Workday has no documented API: this is the list its own careers site calls. Board: "tenant/wdN/site".
  // Its bot protection answers 429 to fast or unusual clients, so requests are plain and sequential, and the
  // list is narrowed with the board's `search` text. The list has no description or full location: the
  // location comes from the posting path ("/job/Mexico-City/...").
  async workday(name, { search = '' } = {}) {
    const [tenant, wd, site] = name.split('/');
    const host = `https://${tenant}.${wd}.myworkdayjobs.com`;
    const all = [];
    let total = Infinity;
    for (let offset = 0; offset < Math.min(total, 400); offset += 20) {
      const r = await fetch(`${host}/wday/cxs/${tenant}/${site}/jobs`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appliedFacets: {}, limit: 20, offset, searchText: search }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      if (offset === 0) total = d.total ?? 0; // Workday sends the total only with the first page.
      if (!d.jobPostings?.length) break;
      all.push(...d.jobPostings);
    }
    return all.map(j => ({
      id: j.externalPath.match(/_([\w-]+)$/)?.[1] ?? j.externalPath, title: j.title,
      locations: [j.externalPath.split('/')[2]?.replace(/-/g, ' '), /^\d+ Locations$/.test(j.locationsText) ? '' : j.locationsText],
      remote: /remote/i.test(`${j.externalPath} ${j.locationsText}`) || undefined,
      published: workdayDate(j.postedOn), url: `${host}/${site}${j.externalPath}`,
    }));
  },
};

// Workday's "Posted 3 Days Ago" -> ms; "Posted 30+ Days Ago" has no usable date.
function workdayDate(s = '') {
  if (/30\+/.test(s)) return null;
  const n = /today/i.test(s) ? 0 : /yesterday/i.test(s) ? 1 : Number(s.match(/(\d+) Days? Ago/i)?.[1]);
  return Number.isFinite(n) ? Date.now() - n * 864e5 : null;
}

export const SUPPORTED = Object.keys(adapters);

// opts.search narrows boards that support it (Workday); other adapters list every open posting.
export async function board(ats, name, opts = {}) {
  if (!adapters[ats]) throw new Error(`unknown ATS "${ats}"`);
  return (await adapters[ats](name, opts)).map(j => ({
    ...j, ats, board: name, company: j.company || name, salary: j.salary || '', text: j.text || '',
    locations: [...new Set(j.locations.filter(Boolean))],
    published: Number.isFinite(j.published) ? j.published : null,
  }));
}

// Some list endpoints have no description: fetch one posting's text on demand.
export async function details(j) {
  if (j.text) return j;
  try {
    if (j.ats === 'smartrecruiters') {
      const d = await get(`https://api.smartrecruiters.com/v1/companies/${j.board}/postings/${j.id}`);
      j.text = Object.values(d.jobAd?.sections ?? {}).map(s => `${s.title ?? ''}\n${htmlToText(s.text ?? '')}`).join('\n\n');
      j.url = d.postingUrl ?? j.url;
    } else if (j.ats === 'rippling') {
      const d = await get(`https://api.rippling.com/platform/api/ats/v1/board/${j.board}/jobs/${j.id}`);
      j.text = htmlToText(Object.values(d.description ?? {}).join('\n'));
    } else if (j.ats === 'polymer') {
      const d = await get(`https://api.polymer.co/v1/hire/organizations/${j.board}/jobs/${j.id}`);
      j.text = htmlToText(decode(d.description ?? d.description_html ?? ''));
    } else if (j.ats === 'breezy') {
      const page = await get(j.url, 'text');
      j.text = htmlToText(page.match(/<div class="description"[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ''));
    }
  } catch { /* leave text empty */ }
  return j;
}

const URL_PATTERNS = [
  ['greenhouse', /greenhouse\.io\/(?:embed\/job_app\?for=)?([\w-]+)\/jobs\/(\d+)/],
  ['lever', /jobs\.lever\.co\/([\w-]+)\/([0-9a-f-]{36})/i],
  ['ashby', /jobs\.ashbyhq\.com\/([\w.-]+)\/([0-9a-f-]{36})/i],
  ['workable', /apply\.workable\.com\/([\w-]+)\/j\/([0-9A-F]{10})/i],
  ['smartrecruiters', /jobs\.smartrecruiters\.com\/([\w-]+)\/(\d+)/i],
  ['breezy', /([\w-]+)\.breezy\.hr\/p\/([0-9a-f]{12})/i],
  ['recruitee', /([\w-]+)\.recruitee\.com\/o\/([\w-]+)/i],
  ['teamtailor', /([\w-]+)\.teamtailor\.com\/jobs\/(\d+)/i],
  ['rippling', /ats\.rippling\.com\/([\w-]+)\/jobs\/([0-9a-f-]{36})/i],
  ['pinpoint', /([\w-]+)\.pinpointhq\.com\/(?:\w{2}\/)?postings\/([0-9a-f-]{36})/i],
  ['polymer', /jobs\.polymer\.co\/([\w-]+)\/(\d+)/i],
  ['gem', /jobs\.gem\.com\/([\w-]+)\/([\w=-]+)/i],
  // Board "tenant/wdN/site"; the id is the requisition suffix of the posting path.
  ['workday', /([\w-]+)\.(wd\d+)\.myworkdayjobs\.com\/(?:[a-z]{2}-[A-Z]{2}\/)?([\w-]+)\/job\/[^?#]*_([\w-]+)/i, m => [`${m[1]}/${m[2]}/${m[3]}`, m[4]]],
];

// A posting URL -> { ats, board, id }, or null when its ATS has no supported API.
export function parseUrl(url) {
  for (const [ats, re, pick = m => [m[1], m[2]]] of URL_PATTERNS) {
    const m = url.match(re);
    if (m) { const [board, id] = pick(m); return { ats, board, id }; }
  }
  return null;
}

// Workable short links (apply.workable.com/j/ID) redirect to the account's posting while it is open and to
// /oops once it closes. Returns the full URL, 'closed', or null when the link is not a short link or can't be read.
export async function resolveShortLink(url) {
  const m = url.match(/apply\.workable\.com\/j\/([0-9A-F]{10})/i);
  if (!m) return null;
  try {
    const r = await fetch(`https://apply.workable.com/j/${m[1]}`, { redirect: 'manual', headers: HEADERS });
    const loc = (r.headers.get('location') ?? '').replace(/^https?:\/\/[^/]+/, '');
    if (/\/oops/.test(loc)) return 'closed';
    const full = loc.match(/^\/?([\w-]+)\/j\/([0-9A-F]{10})/i);
    return full ? `https://apply.workable.com/${full[1]}/j/${full[2]}/` : null;
  } catch { return null; }
}

// Runs fn over items with at most `size` requests in flight.
export async function pool(items, size, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}
