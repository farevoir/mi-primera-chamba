# Writing and tailoring a CV

Researched notes on how ATS software and recruiters actually read a CV, and what that means for tailoring one per posting (IT, technical and SaaS support roles, junior to mid level, applying from Mexico to local or remote roles in English or Spanish). Generic: nothing here is about a specific user. Sources at the end. Each point is tagged where it matters: **[evidence]** = vendor documentation or a published study; **[guidance]** = career-center or recruiter advice (expert opinion, consistent across sources); **[vendor survey]** = a survey by a company that sells resume or hiring products, so read it with that in mind.

## How a CV is actually screened

- **Auto-rejection comes from application questions, not from the CV text.** [evidence] Greenhouse's Auto-Reject "uses custom application questions to screen and reject candidates based on their responses" (e.g. work eligibility, licenses, location), and only on its Plus/Pro tiers. Greenhouse says recruiters set these rules, not a bot. Workday uses questionnaires the same way, e.g. to "collect work eligibility data to filter out ineligible candidates".
- **Keyword search ranks and filters; it doesn't reject.** [evidence] Greenhouse, Lever and iCIMS all give recruiters keyword or Boolean search over parsed resume text. A CV that doesn't match a search is *not shown*, not rejected. Greenhouse's search can mark terms "Required" (AND) or "Preferred" (OR) and suggests keywords from the job post; its candidate blog says AI also suggests synonyms ("JavaScript" may surface "React"). Third-party guides say Lever's search uses word stemming (unverified against Lever's docs).
- **AI review checks evidence, not repetition.** [evidence] Ashby's AI-assisted review assesses the resume "against each specific criterion" and returns met / not met / undecided with its reasoning; Ashby recommends criteria that are "objectively verifiable … by looking at a resume". A person takes the action. Greenhouse says its Talent Matching doesn't auto-reject or auto-advance either.
- **What recruiters filter on first.** [vendor survey] Jobscan's 2025 survey of 384 recruiters: skills keywords 76%, education 60%, job titles 55%, certifications 51%. The same report claims matching the posting's job title raises interview rate 10.6×; treat that as a vendor correlation, not a controlled result.
- **The "75% of resumes are rejected by ATS" figure is a myth.** It traces to Preptel, a resume-optimization company that pitched it around 2012 and closed in 2013; no study or methodology was ever published. It spread by citation chain (Forbes → CIO → CNBC). Don't use it to justify keyword padding.
- **The human skim is short and lands on facts.** [evidence, with caveats] TheLadders' 2012 eye-tracking study (30 recruiters) found ~6 seconds per first pass, with ~80% of that time on name, current and previous title/company, start/end dates and education; beyond those, recruiters "did little more than scan for keywords", and explanatory copy "became filler". The 2018 update reported 7.4 seconds and favored simple one-column layouts, clear headings, bold titles and bulleted accomplishments. ERE notes the 2018 report doesn't state sample size or roles, so treat the exact seconds as indicative.

## 1. The professional summary

- **Worth having, but short and specific.** [guidance] Duke: 2–3 sentences stating who you are professionally, why your experience is relevant (with industry keywords) and what distinguishes you, with evidence; it "should not be the same as someone else's". Arizona: 2–3 lines max, "call out a few top skills and accomplishments", tailor to the role, and don't repeat what's in the sections below. Tec de Monterrey: a 50–75-word "perfil o resumen ejecutivo".
- **When it matters most.** [guidance] Duke recommends one for a career shift or for connecting varied experience, and says it's optional for very technical positions or someone long in the same field. For a junior support candidate it helps when the job history isn't titled "support" (career change, mixed roles).
- **It gets little attention in the skim.** [evidence] The Ladders data says the eye goes to titles, employers, dates and education. A summary can't carry the match on its own; at best it frames the facts the recruiter is about to read.
- **Strong vs. filler.** [guidance] Strong: actual title or role family, years, environment (users supported, ticket channels, tools), one concrete result. Filler: traits anyone could claim, with no evidence. Duke and Arizona also advise against first-person and "what I hope to gain" statements (an old-style "objective").
- **Clichés recruiters discount.** [evidence for frequency, guidance for effect] LinkedIn published yearly lists of the most overused profile words, drawn from summaries: "motivated", "passionate", "creative", "driven", "strategic", "responsible", "expert", "results-oriented". Career sites add "team player", "detail-oriented", "go-getter", "hard worker". Utah Valley University: avoid generic soft skills ("organized, time management, teamwork, hard worker") and show them in experience bullets instead; Duke: employers "want to see evidence" of soft skills, not a list.
- Phrases like "problem solving under pressure", "sense of urgency" or "excellent communication skills" belong to the same class: posting language that describes the *ideal* candidate, unprovable when self-asserted. Show them with a bullet (an outage handled, an SLA met, a KB article written).

## 2. Keywords vs. stuffing

- **Exact terms still matter for search.** [evidence] Search is mostly literal, with some vendors adding synonyms or stemming. Use the posting's term for the same thing ("Microsoft 365" vs "Office 365"); write an acronym and long form once so either search hits.
- **Recruiters notice a mirrored posting.** [guidance, recruiter quotes] A senior recruiter told SHRM that when "every single keyword shows up in this person's resume" it's "pretty apparent", and that it reads like "you're reading the job description"; without metrics a resume looks "a little too generic, and that can be off-putting". A freelance recruiter (ex-Microsoft/Twitter consultant) called pasting the posting "pointless" and "a desperate move" (Entrepreneur). Greenhouse tells candidates directly they don't need to pad applications with keywords.
- **No study measures a penalty for mirroring.** The recruiter quotes are opinion, but consistent; there's no evidence that repetition helps ranking in the systems documented above, and AI review (Ashby) looks for evidence per criterion, which a repeated term doesn't supply. [inference]
- **The balance.** Each backed requirement appears where the evidence is: once in Skills (the searchable noun) and once in a bullet that shows it in use. Unbacked requirements stay out. Mirror *nouns* (tools, certifications, titles, channels); write the *sentences* in your own words. The Ladders 2018 findings also favor keywords in context rather than as a list.

## 3. Bullets

- **Result-oriented shape.** [guidance] Laszlo Bock (then Google's SVP of People Operations): "Accomplished [X] as measured by [Y] by doing [Z]". Yale: action + project + result, quantified with a baseline. MIT: PAR (project, action, result); start with an action verb, quantify size, scale or volume, and "be careful not to oversell". Harvard: action verbs, "fact-based (quantify and qualify)", and "not demonstrating results" is a top mistake. The formula is a checklist, not a sentence template; repeating "by doing" on every line reads mechanical.
- **Verbs.** [guidance] Harvard's Chan School: drop "responsible for" and "duties include". CUNY flags "assisted", "utilized" as overused; BU suggests minimizing "worked", "participated".
- **Length and count.** No primary source gives a number per role. Ladders 2018 favored short declarative statements over paragraphs; Tec de Monterrey: achievements in two lines max. The common 3–6 bullets for recent roles is convention, not evidence.
- **Repetition across sections.** [guidance] Arizona: the summary previews strengths "that recur later" but shouldn't repeat basic information below. Practical reading: a skill can appear in Skills and be demonstrated in a bullet; the same phrase in the summary, Skills and two bullets is what reads as stuffing.
- **Numbers when you don't have exact ones.** Tec de Monterrey suggests "un número conservador" when the exact figure isn't remembered. That's acceptable only if the candidate supplies and stands behind the estimate (an interviewer may ask how it was measured); write it as approximate ("~40 tickets/day").

## 4. Tailoring without exaggerating

- **Discrepancies get found.** [vendor survey] HireRight's 2025 global benchmark (1,000+ HR professionals): over three-quarters of employers found candidate discrepancies in the past year; employment history (64%) and education (47%) were the most common. The SHRM recruiter above advises probing claimed duties with behavioral questions and checking that progression "adds up".
- **Partial experience with a tool.** [guidance] Be precise about scope instead of claiming the tool wholesale. The University of Idaho's skills worksheet groups skills as Proficient / Knowledgeable / Familiar "to list more skills while being honest". Resume sites note "familiar with" alone says little, so pair it with what was done: "Jira (ticket triage and SLA tracking)" or a bullet that names the feature used. Never raise a title or level (L1 → L2, Specialist → Engineer) the candidate didn't hold.
- **Gaps.** [vendor survey] LinkedIn (2022, ~4,000 hiring managers): 20% said they would reject a candidate with a career break, and 51% were more likely to call back if they knew why. LinkedIn added a "career break" entry for this. A one-line honest entry (study, freelance, caregiving, relocation) beats an unexplained hole; years of experience are never stretched to cover it.
- **Self-taught or informal experience** goes under projects or a short line, labeled as such, never merged into paid experience (see `interview-prep.md`).

## 5. Spanish-language CVs for Mexico

- **Name and heading.** "Currículum vitae" (not "hoja de vida", which is Colombian/Ecuadorian usage). The summary is usually "Perfil profesional" or "Resumen profesional"; Tec de Monterrey calls it "perfil o resumen ejecutivo".
- **Length.** One to two pages (jobseeker.com Mexico guide); UNAM's Psychology job board suggests only the last ~3 years of jobs for long histories.
- **Photo.** [guidance, mixed] The trend in Mexico is toward no photo, to reduce discrimination; for public-sector posts a photo may not be requested (jobseeker.com). UNAM's tips still treat it as optional ("si vas a utilizar fotografía…"); OCC's older infographic advises a professional studio photo if used. Default: no photo unless the posting asks.
- **Personal data.** [guidance, mixed] Private sector: name, email, phone, city; no street address, age, marital status or CURP. Public sector often still asks for date of birth, nationality and marital status. Age limits in job ads have been ruled discriminatory by Mexico's Supreme Court (SCJN), and the Federal Penal Code (art. 149 Ter) penalizes discrimination by age or marital status, so leaving these out is safe.
- **Status line.** UNAM: always state professional status (estudiante, pasante, egresado/a, titulado/a). Use Mexican degree names (Licenciatura, Ingeniería, TSU).
- **Salary and references.** "Ya no se acostumbra" to include desired salary or references unless the posting asks (jobseeker.com).
- **Dates.** Spanish month abbreviations are lowercase with a period ("ene. 2023 – mar. 2025"); RAE's DPD says conventional abbreviations carry a period. Months/years in numbers ("01/2023") are also accepted. Pick one form and keep it.
- **Verbs.** Tec de Monterrey shows past-tense first-person verbs without a pronoun ("implementé, capacité, logré"); impersonal third-person ("Implementó") is also common. Keep one form throughout.
- **Remote roles for foreign companies.** Write the CV in the posting's language and follow that market's conventions: for US/Canada-based employers, Harvard says don't include a picture, age or gender; dates as "Jan 2023". State location as "City, Mexico (remote)" and the English level (CEFR or plain "Professional working proficiency") when the posting is in English.

## 6. What belongs outside the CV

- **Availability, shifts, on-call, start date, work authorization, location, relocation**: these are exactly what knockout and questionnaire fields collect (Greenhouse, Workday), and what the recruiter screen confirms (see `interview-prep.md`). A CV line claiming availability adds nothing searchable and can read as filler; answer them in the form, the screen, or one sentence of a cover letter if the posting stresses them.
- **Salary**: leave off unless the posting asks (Robert Half: it can seem presumptuous and screen you out early); if asked, the form or the cover letter's last paragraph.
- **Motivation, "why this company"**: cover letter, form questions, outreach message (jobseeker.com Mexico guide: the cover letter is where motivations go, not the perfil).
- **References**: on request. **Photo, age, marital status**: see section 5.
- **Soft skills**: shown in bullets; argued in the interview with STAR stories.

## Sources

- Greenhouse Support, [Application rules overview](https://support.greenhouse.io/hc/en-us/articles/203105595-Application-Rules-Overview)
- Greenhouse, [Talent Filtering keyword search](https://www.greenhouse.com/uk/product-features/greenhouse-talent-filtering-keyword-search)
- Greenhouse, [What really happens after you apply for a job?](https://my.greenhouse.com/blogs/what-really-happens-after-you-apply-for-a-job)
- Greenhouse, [How does Greenhouse use AI?](https://my.greenhouse.com/blogs/how-does-greenhouse-use-ai-heres-everything-candidates-need-to-know)
- Ashby Docs, [AI-assisted application review](https://docs.ashbyhq.com/ai-assisted-application-review)
- Workday, [Questionnaires (admin guide)](https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/questionnaires/wjl1557399495805.html) and [Resume parsing setup](https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/candidates/set-up-prospects-and-candidates/hdc1552497830785.html)
- iCIMS Community, [Candidate keyword search](https://community.icims.com/articles/Knowledge/Person-Searches-Candidate-Keyword-Search) and [Introduction to Boolean search](https://community.icims.com/articles/Knowledge/Introduction-to-Boolean-Search)
- Lever Help, [Searching the database for candidates](https://help.lever.co/hc/en-us/articles/20087317030685); Jobscan, [Lever ATS](https://www.jobscan.co/blog/lever-ats/) (stemming claim)
- Jobscan, [State of the Job Search 2025](https://www.jobscan.co/state-of-the-job-search)
- Fortune, [How to keep your resume from getting lost in cyberspace](https://fortune.com/2014/08/22/how-to-keep-your-resume-from-getting-lost-in-cyberspace/) (Preptel origin); HiringThing, [ATS aren't excluding applicants—people are](https://blog.hiringthing.com/applicant-tracking-system-myths)
- TheLadders, [Eye-tracking study (2012)](https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf); HR Dive, [Recruiters spend 7.4 seconds on a resume (2018)](https://www.hrdive.com/news/recruiters-spend-74-seconds-looking-at-your-resume/541582/); ERE, [Is the 6-second resume scan a myth?](https://www.ere.net/articles/is-the-6-second-resume-scan-a-myth)
- Duke Career Hub, [Summary statements](https://careerhub.students.duke.edu/summary-statements/)
- University of Arizona, [Writing a resume summary statement](https://career.arizona.edu/resources/writing-a-resume-summary-statement/)
- Harvard OCS, [Create a strong resume](https://careerservices.fas.harvard.edu/resources/create-a-strong-resume); Harvard Chan, [Resume guide](https://content.sph.harvard.edu/wwwhsph/sites/36/2016/06/Resume-Guide-June-2016.pdf)
- MIT CAPD, [Resumes](https://capd.mit.edu/resources/resumes/) and [Resume checklist](https://capd.mit.edu/resources/resume-checklist/)
- Yale OCS, [Writing impactful resume bullets](https://ocs.yale.edu/resources/writing-impactful-resume-bullets/)
- Inc., [Google's X-Y-Z resume formula (Laszlo Bock)](https://www.inc.com/bill-murphy-jr/google-recruiters-say-these-5-resume-tips-including-x-y-z-formula-will-improve-your-odds-of-getting-hired-at-google.html)
- CUNY, [Resume action verbs](https://careerplan.commons.gc.cuny.edu/blog/resume-action-verbs); BU, [Better bullet points](https://www.bu.edu/eng/files/2022/07/Better-Bullet-Points-for-Resumes.pdf)
- Utah Valley University, [Resume preparation](https://www.uvu.edu/career-internship/students/resume-preparation.html)
- NBC News, [The 10 most overused buzzwords on LinkedIn](https://www.nbcnews.com/id/wbna53801603); CBS News, [Kill these 10 overused buzzwords](https://www.cbsnews.com/amp/news/linked-in-resume-tips-buzzwords)
- SHRM, [AI-written resumes: use a discerning eye](https://www.shrm.org/topics-tools/news/talent-acquisition/ai-written-resumes--use-a-discerning-eye--hiring-managers-advise)
- Entrepreneur, [The viral TikTok resume hack you should ignore](https://www.entrepreneur.com/business-news/this-is-the-one-viral-tiktok-resume-hack-you-should-ignore/436682)
- HireRight, [2025 Global Benchmark Report](https://hireright.com/company/newsroom/hireright-releases-2025-global-benchmark-report)
- LinkedIn, [A new way to represent career breaks](https://news.linkedin.com/2022/march/new-way-to-represent-career-breaks-on-linkedin)
- University of Idaho, [Skills inventory worksheet](https://issuu.com/uidaho/docs/skills_inventory_worksheet)
- Robert Half, [Keep salary requirements out of your resume](https://www.roberthalf.com/blog/resumaniar/resumaniar-keep-salary-requirements-out-of-your-resume)
- Tec de Monterrey Centro de Escritura, [Guía: Curriculum vitae](https://centroescritura.tec.mx/sites/g/files/vgjovo1196/files/guias-curriculumvitae_1.pdf)
- UNAM Facultad de Psicología, [Tips para CV](https://www.psicologia.unam.mx/documentos/pdf/bolsa/Tips-para-CV.pdf)
- OCC Mundial, [Actualiza tu CV en 5 pasos (infografía)](https://www.occ.com.mx/blog/wp-content/uploads/2015/09/infografia-actualiza-tu-cv-5-pasos-occmundial.pdf)
- jobseeker.com, [Guía para hacer un currículum vitae para México](https://www.jobseeker.com/es/curriculum-vitae/articulos/curriculum-mexicano)
- SCJN, [ADR 1958/2020 (age limits in job offers)](https://www.scjn.gob.mx/sites/default/files/primera-sala/sentencias/2021-11/ENGROSE%20-%20JLGAC%20-%20ADR%201958-2020%20%20%28discriminaci%C3%B3n%20por%20oferta%20laboral%20y%20edad%29.docx)
- RAE, [Diccionario panhispánico de dudas: abreviatura](https://www.rae.es/dpd/abreviatura)

## Implications for tailor-cv

Recommended changes to "Writing rules" in `.claude/skills/tailor-cv/SKILL.md`:

1. **Replace the Summary rule.** "Summary: 2–3 lines, at most ~50 words. First sentence: the title or role family the user actually held, years, and the environment (who they supported, channels, tools). Then one backed specific: a result or the strongest match to the posting. Use at most two posting terms in it, and only backed ones. Never list the posting's requirements." (Drop "the 2–3 requirements the posting stresses most, using its exact terms".)
2. **Add a filler ban.** "No self-assessed traits or posting boilerplate in any section: motivated, passionate, results-oriented, detail-oriented, team player, hard-working, fast learner, excellent communication, problem solving under pressure, sense of urgency, and similar. Show the trait in a bullet with what happened, or leave it out."
3. **Cap keyword repetition.** "A posting term appears at most twice in the whole CV: once in Skills and once in the bullet that proves it. The Summary counts toward that cap." Optionally make `html-to-pdf.mjs` warn when a `--keywords` term occurs more than twice.
4. **Mirror nouns, not sentences.** "Copy the posting's exact term for tools, certifications, titles and channels; never copy a phrase of four or more words from the posting into the CV."
5. **Logistics stay out of the CV.** "Availability, shifts, on-call, weekends, start date, salary, work authorization and relocation never go in the CV; note them in `job.md` under 'For the application form'."
6. **Scope partial experience.** "When the user used part of a tool, name the part: 'Jira (ticket triage)', not 'Jira'. No proficiency words stronger than the confirmed context supports."
7. **Estimates are labeled.** "An approximate number is allowed only when the user gave it as an estimate; write it with '~' and record it under Confirmed as an estimate."
8. **Spanish CVs.** "In Spanish: heading 'Perfil profesional'; dates as 'ene. 2023 – mar. 2025'; no photo, age, marital status, CURP or street address unless the posting asks (public-sector roles may); include degree status (titulado/a, pasante). For a foreign employer, use that market's conventions in the posting's language."
9. **Keep the 'Top third' framing honest.** Reword the opener of Writing rules: the skim lands on titles, employers, dates and education, so the match is carried by an accurate title line, ordering and bullets; the Summary only frames it.
