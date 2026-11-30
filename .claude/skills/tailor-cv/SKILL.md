---
name: tailor-cv
description: Tailors the user's CV to one job posting and renders an ATS-friendly PDF, without inventing experience. Use when the user pastes a posting (link or text) and wants a CV for it, or when find-jobs surfaces a posting at or above the tailored-CV threshold.
---

# Tailor CV

Produces a **tailored CV** for one **job posting**: the base CV reordered and reworded for that posting, as a one-column PDF with real text. Vocabulary in `GLOSSARY.md`. If `my-data/` is missing, run `setup-profile` first.

The rule that governs everything: **every claim in the tailored CV has backing** in `my-data/profile/cv-base.md` or in the "Confirmed" section of `my-data/profile/confirmed-skills.md`. Tailoring is selecting, ordering and rewording with the posting's vocabulary; numbers, employers, dates, job titles and degrees are copied verbatim. Describe the user by the titles and levels they actually held; a higher title or level (e.g. "Engineer", "L2") goes in only when the base CV or a confirmed skill says so.

## Steps

1. **Read the posting.** A link: try `node scripts/jobs.mjs posting <url>` first; if it says the ATS is not supported, read the page. If it can't be opened (LinkedIn, login walls), ask the user to paste the text. Done when you have company, title, requirements, responsibilities, location/eligibility and salary (or "not published").

2. **Write the company brief.** A minute of reading about the company itself, from its website (home and about pages), the posting, and one web search for recent news: what it does and for whom (one line), size and stage (startup, Series A/B, large company), one recent or specific detail (launch, funding, customer, market), and in one sentence why the user's backed experience helps this company. Done when all four lines exist; write "not found" for a line you couldn't fill.

3. **Check fit before writing.** Against `my-data/profile/search-profile.md`: if the posting hits a discard rule or dealbreaker, or its affinity would be 2 or lower, or the role has little to do with the user's field (e.g. a support title that is really sales or operations), tell the user why before writing anything and ask whether to continue. Missing country or salary → note it as **to verify** and continue.

4. **Map requirements.** Classify each requirement:
   - **Covered**: the base CV or a confirmed skill backs it → note which line.
   - **Gap**: no backing. If the skill is under "Declined" or "To learn", it stays a gap; otherwise it's a **skill to confirm**.
   Done when every requirement has a class.

5. **Ask about skills to confirm.** A short yes/no list (AskUserQuestion when ≤ 4, text when more), asking for one line of real context for each "yes" (where and how they used it). Save each answer in `confirmed-skills.md` (Confirmed, To learn or Declined) with the date. In the same round, when one of the posting's top requirements maps to a bullet with no result, ask whether the user knows a real number for it (volume, time saved, CSAT, people trained); save numbers under Confirmed as `**Metric** — ...`. Skip this step when nothing needs confirming.

6. **Write the tailored CV.** Copy `my-data/profile/cv.html` to `my-data/jobs/<company>-<role>/cv.html` (kebab-case, ASCII) and edit it following "Writing rules" below:
   - **Summary**: 1–2 lines framing the user for this role (see Writing rules); it adds context, never repeats the evidence below or the posting.
   - **Skills**: reorder categories and items so what the posting asks for comes first; add only confirmed skills.
   - **Experience**: reorder bullets by relevance; reword with the posting's keywords where the meaning is identical; cut the least relevant bullets to fit the profile's max pages.

7. **Render and check the PDF.** Pass the posting's top 8–15 requirement terms as keywords:
   `node scripts/html-to-pdf.mjs my-data/jobs/<folder>/cv.html --keywords "term, term, ..."`
   It prints the PDF path, page count, CV checks and keyword coverage. Done when the checks pass, pages fit the profile, and every missing keyword is a known gap (not a backed skill you forgot to include). Read the PDF to confirm the text is complete.

8. **Write `my-data/jobs/<folder>/job.md`** with: link, company, role, date, affinity (scale in the profile), the company brief under a "Company brief" heading, a requirements table (covered/gap + backing), what changed from the base CV, a "For the application form" list (availability, shifts, salary, work authorization the posting asks about, with the user's backed answers), and 2–3 talking points for the interview. The brief is the source for "Why us?" questions in application forms and for `outreach` messages.

9. **Log it in `my-data/applications.md`**: one row with the "cv ready" status (or "to verify"), using the status words listed at the top of that file.

10. **Deliver**: PDF path, affinity, the company brief in two lines, honest gaps and what changed. If the session can send files to the user's device (e.g. SendUserFile under Remote Control), send the PDF. The user submits the application.

Done when the PDF, `job.md` and the `applications.md` row exist, and every claim in the CV has backing.

## Writing rules

Background and sources: `docs/cv-writing.md`. A recruiter's first pass is a skim of seconds that lands on titles, employers, dates and education; ATS search then ranks on skill keywords and job titles (automatic rejection comes from the application form's questions, not the CV text). So the match is carried by an accurate title line, ordering and bullets; the Summary only frames it. A CV that echoes every line of the posting reads as copied and makes recruiters distrust it.

- **Summary: context the rest doesn't give.** 1–2 lines, at most ~35 words: the role family the user actually held, years, and what no single bullet shows at a glance (the mix of environments they supported, languages, working setup). Never repeat a number, tool or achievement that appears in Skills or Experience, and never restate the headline. At most two posting terms, only backed ones. Never list the posting's requirements. If nothing new is left to say, drop the Summary.
- **No filler.** No self-assessed traits or posting boilerplate in any section: motivated, passionate, results-oriented, detail-oriented, team player, hard-working, fast learner, excellent communication, problem solving under pressure, sense of urgency, and similar. Show the trait in a bullet with what happened, or leave it out.
- **Logistics stay out of the CV.** Availability, shifts, on-call, weekends, start date, salary, work authorization and relocation go in `job.md` under "For the application form", never in the CV.
- **Bullets show results.** Shape each bullet as *result → measure → how* ("Reduced resolution time by 20% by rewriting KB articles"), using only numbers from the base CV or confirmed metrics; an estimate the user gave goes with "~" and is recorded as an estimate. Lead with a strong past-tense verb (present tense for a current role). Keep each bullet within two lines and give recent roles 4–8 bullets, older roles 2–4.
- **Mirror nouns, not sentences.** Use the posting's exact term for tools, certifications, titles and channels when the meaning is identical ("Microsoft 365" vs "Office 365"); never copy a phrase of four or more words from it. Write an acronym and its long form once ("Single Sign-On (SSO)").
- **Each term at most twice.** A posting term appears once in Skills and once in the bullet that proves it; the Summary counts toward that cap.
- **Scope partial experience.** When the user used part of a tool, name the part: "Jira (ticket triage)", not "Jira". No proficiency word stronger than the confirmed context supports.
- **Length by profile.** One full page, or two pages when the profile allows it and the second page is at least half full; a page with a few stray lines reads as a formatting error.
- **Plain and parseable.** One column, standard headings, contact details in the body, three-letter month dates, no photo or personal data. The render script checks these mechanically.
- **Spanish CVs.** Headings "Perfil profesional", "Experiencia", "Educación", "Habilidades", "Idiomas"; dates as "ene. 2023 – mar. 2025"; job titles and employers stay as in the base CV; no photo, age, marital status, CURP or street address unless the posting asks. For a foreign employer, follow that market's conventions in the posting's language.
