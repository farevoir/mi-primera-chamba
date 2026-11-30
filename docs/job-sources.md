# Job sources beyond the supported ATSs

Researched notes on free, no-login, machine-readable job sources that `scripts/jobs.mjs` could read, with an eye to remote technical, IT and customer support roles open to Mexico and LATAM. Generic: nothing here is about a specific user. Every endpoint below was called on 2026-11-30 without credentials unless marked otherwise; "confirmed" means the call returned the shape described. Sources at the end.

Two kinds of source matter here, and they behave differently:

- **Company boards** (an ATS endpoint for one employer). They list only open postings, so they're good for the daily scan and for closing log rows. They need a board id per company in `targets.json`.
- **Aggregator feeds** (one endpoint, many employers). They're good for discovery and can filter by country or region, but their links point to the aggregator, their terms restrict reuse, and their listings can be stale or mis-tagged.

## 1. ATSs not yet supported

### Public, no auth, confirmed

**Workday** (undocumented; it's the API the careers site itself calls)
- List: `POST https://{tenant}.wd{N}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` with JSON body `{"appliedFacets":{},"limit":20,"offset":0,"searchText":"support"}`. `limit` is at most 20; page with `offset` until `total` is reached.
- List fields: `title`, `externalPath`, `locationsText` (often just "2 Locations"), `postedOn` (relative text: "Posted Today", "Posted 3 Days Ago", "Posted 30+ Days Ago"), `bulletFields` (req id). Response also has `facets` (e.g. `timeType`, `jobFamilyGroup`, location groups) usable as `appliedFacets`.
- Detail: `GET .../wday/cxs/{tenant}/{site}{externalPath}` returns `jobPostingInfo` with `jobDescription` (HTML), `location`, `additionalLocations`, `country.descriptor`, `jobRequisitionLocation.country.alpha2Code`, `timeType`, `startDate`, `externalUrl`, `canApply`.
- Open only: yes (the public site's own feed). No remote flag; remote shows up in location text ("India, Remote").
- Limits: one detail request with a custom User-Agent got HTTP 429 with a captcha page; the same request with a plain client succeeded. Expect bot protection; keep requests few and slow. `robots.txt` on the tested tenant disallows only some site paths, not `/wday/cxs/`.
- Board id: from any posting URL `https://{tenant}.wd{N}.myworkdayjobs.com/{locale?}/{site}/job/...`, keep `tenant`, `wd{N}` and `site`.
- Fit: big employers (banks, telecom, BPO, hardware, enterprise SaaS) that hire support in Mexico and LATAM, often hybrid or on-site. High yield per board, a lot of noise per board.

**Pinpoint**
- `GET https://{company}.pinpointhq.com/postings.json` → `{ data: [...] }`.
- Fields: `id`, `title`, `url`, `description` + `key_responsibilities` + `skills_knowledge_expertise` + `benefits` (HTML), `workplace_type` (`remote`, `hybrid`, `onsite`) and `workplace_type_text`, `location.{name,city,province}`, `employment_type`, `compensation_minimum/maximum/currency/frequency` (shown only when `compensation_visible` is true), `deadline_at`, `job.department.name`.
- No posted date. Open only: yes (it's the public careers page data).
- Board id: subdomain of `{company}.pinpointhq.com`. Third-party guides describe it the same way; Pinpoint doesn't document it.

**Personio** (documented)
- `GET https://{company}.jobs.personio.de/xml?language=en` (some accounts use `.jobs.personio.com`). XML `<workzag-jobs><position>...`.
- Fields: `id`, `name` (title), `office` + `additionalOffices/office`, `department`, `subcompany`, `jobDescriptions/jobDescription/{name,value}` (HTML in CDATA), `employmentType`, `seniority`, `schedule`, `yearsOfExperience`, `occupation`, `createdAt`. Posting URL: `https://{company}.jobs.personio.de/job/{id}`.
- No remote flag (look in `office` and description). No salary. Personio says no credentials are needed; the employer must have the feed enabled. Needs TLS 1.2+.
- Fit: mostly European SMBs; few LATAM-eligible support roles.

**Polymer** (documented "Public API" for job boards)
- `GET https://api.polymer.co/v1/hire/organizations/{slug}/jobs` → `{ items, meta: { next_page, is_last } }`; detail `.../jobs/{id}`.
- Fields: `id`, `title`, `organization_name`, `city`, `state_region`, `country`, `display_location`, `remoteness_pretty` ("Remote"), `remote_restriction_country_list`, `remote_restriction_country_residency_is_required`, `remote_restriction_overlap_hours`, `remote_restriction_timezone_utc_offset_seconds`, `published_at`, `salary_pretty`, `job_category_name`, `kind_pretty`, `job_post_url`.
- Best eligibility data of any ATS here: explicit country list and overlap hours. Back off on 429.
- Board id: path segment of `jobs.polymer.co/{slug}`.

**Gem**
- `GET https://api.gem.com/job_board/v0/{board}/job_posts/` → array.
- Fields (Greenhouse-like): `id`, `title`, `absolute_url`, `content` / `content_plain`, `location.name`, `location_type` (`remote`, `hybrid`, `onsite`), `offices[]`, `departments[]`, `employment_type`, `first_published_at`, `updated_at`. No salary. Unknown board → 404.
- Board id: path segment of `jobs.gem.com/{board}`.

**Manatal** (careers-page.com)
- `GET https://www.careers-page.com/api/v1.0/c/{slug}/jobs/` → `{ count, next, results }`, 10 per page.
- Fields: `id`, `hash` (posting URL `careers-page.com/{slug}/job/{hash}`), `position_name`, `description` (HTML), `country`, `state`, `city`, `location_display`. No date, no remote flag. 429 when called fast.
- Caution: search results on this domain include many staffing and low-quality or suspicious "remote support" listings. Low priority.

### Could not confirm, or gated

- **BambooHR**: third-party scrapers describe `GET https://{company}.bamboohr.com/careers/list` (JSON `meta` + `result`, detail at `/careers/{id}/detail`, with a remote flag). On 2026-11-30 every tenant tried redirected to `www.bamboohr.com` (302) from this client. No official docs. Leave it to the web-fetch agent.
- **Jobvite**: no universal public API; the per-company XML job feed is an optional employer setting, off by default. Board pages `jobs.jobvite.com/{company}` are HTML.
- **JazzHR** (`{company}.applytojob.com`): XML feed URL and API key live in the employer's settings. No public endpoint.
- **Comeet**: Careers API `comeet.co/careers-api/2.0/company/{uid}/positions?token=...` needs the company's UID and token (some careers pages embed them, but they're issued to the employer). IP throttling.
- **JOIN, Homerun, Jobylon, Dover, Zoho Recruit, iCIMS**: employer-issued token, generated feed link or partner approval. Not usable for watching arbitrary companies.
- **Freshteam**: Freshworks is sunsetting it (no renewals from 2026); don't build for it.
- **Recruiterbox / Trakstar Hire**: no current public board endpoint found.

## 2. Remote-job aggregator feeds

| Feed | Endpoint | LATAM filter | Terms that matter | LATAM value |
|---|---|---|---|---|
| **Himalayas** | `GET https://himalayas.app/jobs/api/search?q={q}&country=MX&exclude_worldwide=true&page=N` (20/page); full feed `GET /jobs/api?limit=&cursor=`; still-open check `GET /jobs/api/companies/{company}/jobs/{slug}` | `country` (ISO-2 or name), `worldwide`, `exclude_worldwide`, `timezone`, `seniority`, `employment_type`, `company` | No key needed; free key gives 60/min, 10,000/day. Cached ~1 h, so poll daily. Show a visible link to Himalayas; don't pass jobs to other boards or Google Jobs; remove expired jobs | **High.** `q=support&country=MX&exclude_worldwide=true` ≈ 700 results; `locationRestrictions` lists countries explicitly |
| **Jobicy** | `GET https://jobicy.com/api/jobs?count=100&geo=latam&industry=supporting` (the old `/api/v2/remote-jobs` is legacy) | `geo` (`latam`, `mexico`, …), `industry`, `tag`, level, type; cursor via `nextCursor` | No token; credit Jobicy with a link; `url` is the Jobicy listing (the original ATS link costs $0.01/job with a paid key). 30 req/s per IP | **Medium.** Explicit `jobGeo` ("LATAM"); small volume (10 LATAM support jobs at test time) |
| **Remotive** | `GET https://remotive.com/api/remote-jobs?category=customer-support` (`search=`, `limit=`) | none; `candidate_required_location` is free text | Max ~4 calls/day; jobs delayed 24 h; link back and name Remotive; no redistribution | **Low–medium.** 15 support jobs, about half naming LATAM/Americas/Worldwide |
| **We Work Remotely** | `GET https://weworkremotely.com/categories/remote-customer-support-jobs.rss` (also programming, devops-sysadmin) | `<region>` per item ("Anywhere in the World", "USA Only", …) | Public RSS; no stated API terms on the page | **Medium** for "Anywhere" roles (99 of ~135 support items); no LATAM-specific tag |
| **Remote OK** | `GET https://remoteok.com/api` (first element is a legal notice) | `location` text | Link back (followed) and name Remote OK. `robots.txt`: `ai-train=no`, and blocks ClaudeBot and other AI crawlers | **Low.** 68 of 100 "US Only"; all apply URLs point to remoteok.com |
| **Working Nomads** | `GET https://www.workingnomads.com/api/exposed_jobs/` | `location` text | No published terms found | **Low.** 36 jobs; `url` redirects to the employer (useful for naming the ATS) |
| **Arbeitnow** | `GET https://www.arbeitnow.com/api/job-board-api?page=N` | `remote` boolean | Free, "please don't abuse", link back; commercial use needs a fee | **Very low.** Germany/EU-focused |

Data-quality notes:
- Himalayas and Jobicy model eligibility as data (country list, region); the others are free text and need regex.
- Aggregator links lead to the aggregator page, not the ATS. Treat a hit as a lead: open it, find the employer's ATS board and add that to `targets.json`. The employer's API remains the authority on "open".
- Himalayas `companySlug` is often the same slug the company uses on Greenhouse, Lever or Ashby, so it can be probed against the supported APIs directly.

## 3. Other discovery methods

- **Probe slugs against supported ATSs.** Given a company name or aggregator `companySlug`, try `boards-api.greenhouse.io/v1/boards/{slug}`, `api.lever.co/v0/postings/{slug}`, `api.ashbyhq.com/posting-api/job-board/{slug}` and the others; a 200 confirms a board. Uses only the public APIs the script already calls, a handful of requests per company.
- **Hacker News "Who is hiring"** via the official Algolia API: `GET https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring` gives the monthly threads; `search?tags=comment,story_{id}&query=support remote` searches inside one. Posters must state REMOTE and country limits. Mostly engineering roles; occasional support engineering.
- **Common Crawl URL index** (`index.commoncrawl.org/{crawl}-index?url=jobs.ashbyhq.com/*&output=json`) can enumerate board slugs for an ATS domain. Allowed by its terms but timed out (504) at test time; use rarely, as a one-off seed list, not in the daily scan.
- **No official board directories or sitemaps.** `sitemap.xml` returns 404 on Greenhouse, Lever and Ashby board hosts; Ashby's `robots.txt` disallows `/api/` on `jobs.ashbyhq.com` (the posting API lives on `api.ashbyhq.com`).
- **Workday tenants** come from WebSearch with `allowed_domains: ["myworkdayjobs.com"]` and `{role} Mexico`; one tenant covers a whole multinational.

## Sources

- Workday tenant tested: `nvidia.wd5.myworkdayjobs.com/wday/cxs/...` (list and detail), 2026-11-30
- Personio, [Retrieve open positions (XML)](https://developer.personio.de/v1.0/reference/get_xml) and [Integration via code](https://developer.personio.de/docs/integration-of-open-positions); [XML job integration FAQ](https://support.personio.de/hc/en-us/articles/29375445597725-Frequently-asked-questions-on-XML-job-integration)
- Polymer, [Developer docs](https://developer.polymer.co)
- Comeet, [Careers API overview](https://developers.comeet.com/reference)
- Homerun, [Developer API](https://developers.homerun.co/); Jobylon, [Feed API](https://developer.jobylon.com/feed-api)
- Dover, [Dover API](https://help.dover.com/en/articles/10089177-dover-api)
- Freshworks, [Freshteam sunset FAQ](https://freshteambeta.freshdesk.com/support/solutions/articles/19000162935-freshteam-sunset-support-faqs); People Matters, [Freshworks to end Freshteam](https://www.peoplematters.in/amp/news/business/freshworks-to-end-freshteam-hr-product-stop-renewals-from-march-2026-47939)
- Cavuno, [ATS platforms with public job posting APIs](https://cavuno.com/blog/ats-platforms-public-job-posting-apis.md) (secondary; used for Pinpoint, Gem, Manatal, BambooHR leads, each re-tested)
- JobsPipe, [Jobvite](https://jobspipe.dev/sources/jobvite.md) and [Dover](https://jobspipe.dev/sources/dover) source notes (secondary)
- Himalayas, [Remote Jobs API](https://himalayas.app/api)
- Jobicy, [Jobs API / RSS](https://jobicy.com/jobs-rss-feed)
- Remotive, [API documentation and terms](https://remotive.com/api-documentation)
- Remote OK, [API](https://remoteok.com/api) (legal notice in the first array element) and `robots.txt`
- We Work Remotely, [customer support RSS](https://weworkremotely.com/categories/remote-customer-support-jobs.rss)
- Working Nomads, [exposed jobs API](https://www.workingnomads.com/api/exposed_jobs/)
- Arbeitnow, [Job board API](https://www.arbeitnow.com/api/job-board-api) (terms in `meta.terms`)
- Hacker News, [Algolia search API](https://hn.algolia.com/api)
- Common Crawl, [CDX index server](https://index.commoncrawl.org/)

## Implications for jobs.mjs and find-jobs

Normalized shape in `scripts/lib/ats.mjs`: `{ id, company, title, locations[], remote, published, url, salary, text }`. Postings with `published: null` already pass the date filter in `collect()`.

1. **Himalayas as a discovery feed (first).** Highest LATAM yield, explicit country eligibility, no key. Add a `feeds` list to `targets.json` (e.g. `{ "feed": "himalayas", "q": "support", "country": "MX" }`), read by `scan`/`daily` once a day, paging `search` until a page is empty. Mapping: `id ← guid`, `company ← companyName`, `title`, `locations ← locationRestrictions` (empty → `"Worldwide"`), `remote ← true`, `published ← pubDate * 1000`, `url ← applicationLink`, `salary ← minSalary–maxSalary currency/salaryPeriod`, `text ← htmlToText(description)`. Mark rows as aggregator leads, not verified-open, and keep the Himalayas link (their terms). Bonus: for each new `companySlug`, probe the supported ATS APIs and print "add to targets.json: greenhouse/{slug}" when one answers.
2. **Workday adapter.** Biggest pool of LATAM support roles at large employers, and it lets `posting` and `tidy` handle the most common unsupported link. Board id `"{tenant}/wd{N}/{site}"`. Mapping: `id ← jobReqId` (from `bulletFields[0]` or the `_R...` suffix of `externalPath`), `title`, `locations ← [locationsText]` (detail adds `location`, `additionalLocations`, `country.descriptor`), `remote ← /remote/i on location`, `published ← parse postedOn` ("Today" = 0, "Yesterday" = 1, "N Days Ago", "30+" → null), `url ← https://{host}/{site}{externalPath}`, `text` from the detail call in `details()`. Send `searchText` from the title filter to keep it to a few pages; limit 20 per request, sequential, with backoff on 429. URL pattern: `/([\w-]+)\.(wd\d+)\.myworkdayjobs\.com\/(?:[a-z]{2}-[A-Z]{2}\/)?([\w-]+)\/job\/.+_([\w-]+)$/`.
3. **Pinpoint adapter.** Trivial and stable. `GET https://{b}.pinpointhq.com/postings.json`; `id`, `title`, `locations ← [location.name, location.city, location.province]`, `remote ← workplace_type === 'remote'`, `published ← null`, `url`, `salary` when `compensation_visible`, `text ← htmlToText` of the four HTML sections. URL pattern `([\w-]+)\.pinpointhq\.com\/(?:\w{2}\/)?postings\/([0-9a-f-]{36})`.
4. **Polymer and Gem adapters.** Small startup pools, but clean JSON. Polymer: `id`, `title`, `locations ← [display_location, ...remote_restriction_country_list, country]`, `remote ← remoteness_pretty === 'Remote'`, `published ← Date.parse(published_at)`, `url ← job_post_url`, `salary ← salary_pretty`; text via detail. Gem: `id`, `title`, `locations ← [location.name, ...offices.map(o => o.location?.name)]`, `remote ← location_type === 'remote'`, `published ← Date.parse(first_published_at)`, `url ← absolute_url`, `text ← content_plain`.
5. **Personio adapter.** XML parsed like the Teamtailor one. `id`, `title ← name`, `locations ← office + additionalOffices`, `published ← Date.parse(createdAt)`, `url ← https://{b}.jobs.personio.de/job/{id}`, `text` from `jobDescriptions`. Low LATAM yield; worth it mainly so `posting` can read Personio links.
6. **Jobicy, then We Work Remotely, as secondary feeds.** Jobicy `geo=latam` and `geo=mexico` with `industry=supporting`: `id`, `title ← jobTitle`, `company ← companyName`, `locations ← [jobGeo]`, `published ← Date.parse(pubDate)`, `url` (Jobicy link, credited), `text ← jobDescription`. WWR RSS per category: keep items whose `<region>` is "Anywhere in the World" or names Latin America/Mexico.
7. **Skip for the scanner:** Remotive (4 calls/day, 24 h delay, low volume; fine to read occasionally by hand), Remote OK (US-heavy, blocks AI crawlers in `robots.txt`), Working Nomads, Arbeitnow, Manatal (no dates, spam risk), BambooHR (unconfirmed), and every token-gated ATS.

For `find-jobs` and `dorks.md`: once adapters land, move Workday, Pinpoint and Personio from "Not covered by the script yet" into the ATS table and add `jobs.polymer.co` and `jobs.gem.com` rows; in "Sources", name Himalayas' search API (`country=MX&exclude_worldwide=true`) and Jobicy's `geo=latam` as the preferred discovery feeds, ahead of general web search.
