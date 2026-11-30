# Remote work from Mexico/LATAM: contracts, pay, scams and eligibility

Researched notes for judging remote technical support, IT support, service desk and customer success postings from Mexico or elsewhere in LATAM, junior to mid level, with Mexican or foreign employers. Generic: personal numbers belong in `my-data/`. Researched in November 2026; laws, tax thresholds and pay data change, so recheck the dated figures. Sources at the end.

Convention: plain statements come from a cited primary or official source. **Estimate** marks our own arithmetic. **Opinion** marks judgment or vendor claims without a stated method. None of this is tax or legal advice. Before invoicing for the first time, the candidate should check with a *contador* (accountant).

## Employee vs contractor for a foreign company

A foreign company can pay someone in Mexico in three ways:

- **Employee of a Mexican entity**: the company's own subsidiary, or an EOR (employer of record: Deel, Remote, Oyster and others employ the person locally on the company's behalf). All Ley Federal del Trabajo (LFT) and social security rights apply.
- **Direct contractor**: the person invoices the company. No labor rights.
- **Contractor through a platform** (Deel, Remote and others pay contractors too): same legal position as a direct contractor. The platform only handles contracts and payments.

### What an employee has by law (LFT, IMSS)

- **Aguinaldo** (year-end bonus): at least 15 days of salary, paid before December 20 (LFT art. 87).
- **Vacaciones**: 12 days in year 1, rising 2 days a year to 20 in year 5, then 2 more every 5 years (art. 76, reformed January 2023). **Prima vacacional** (vacation bonus) is at least 25% of the vacation pay (art. 80).
- **PTU** (profit sharing): 10% of the employer's taxable profit, shared among employees. It is capped at 3 months of salary or the average received over the last 3 years, whichever is higher (art. 127 fr. VIII, added in 2021 and upheld by the SCJN). A company or EOR entity with no Mexican profit pays nothing, so don't count on it.
- **IMSS** (social security): health care, sick and maternity pay, disability and life insurance, retirement (Afore) and **Infonavit** (housing fund). Employer and employee both contribute.
- Paid statutory holidays (art. 74), and severance protection when the employer ends the relationship.

### What a contractor loses or gains

- **Loses** everything above. A contractor can buy IMSS coverage through the *Personas Trabajadoras Independientes* scheme (voluntary entry into the mandatory regime, full five insurances since the December 2023 reform, simplified rules in force since May 2024). That includes health care and optional Infonavit contributions. IMSS has a quota simulator on its site.
- **Gains** usually higher gross pay, a much lower income tax rate under RESICO (below), and sometimes payment in USD.
- **Misclassification risk** falls mostly on the company. Under the LFT, subordination (fixed hours, direct supervision, tools provided, exclusivity) makes the relationship employment whatever the contract says. A "contractor" role with a full employee-style schedule is legally fragile, and the candidate has no benefits while it lasts.

### How a contractor in Mexico invoices and pays tax

- **Register** with the SAT (Mexico's tax authority): RFC (tax ID), e.firma (e-signature) and an active *buzón tributario* (tax mailbox). Every invoice is a **CFDI** (electronic invoice). A foreign client with no Mexican tax ID goes on the CFDI with the SAT's generic foreign RFC `XEXX010101000`.
- **RESICO** (Régimen Simplificado de Confianza, regime code 626) for individuals with professional or business activity:
  - ISR (income tax) of 1% to 2.5% on income actually collected, with no deductions.
  - The 2026 cap is MXN 3.5 million a year. A decree published in the DOF (official gazette) on 13 Nov 2026 raises it to MXN 5 million from 1 Jan 2027, with these annual bands: 1.0% up to 300k, 1.1% up to 600k, 1.5% up to 1M, 2.0% up to 2.5M, 2.5% above.
  - A support salary is far below the cap, so in practice the rate is 1% to 1.1%.
- **Actividades empresariales y profesionales** (general regime): progressive ISR on profit after deductions. It only makes sense above the RESICO cap or with large deductible costs.
- **IVA (VAT) at 0% on exported services** (Ley del IVA art. 29 fr. IV). It applies only when the service is *aprovechado en el extranjero* (used abroad) and fits a closed list, which includes:
  - technical assistance (inciso a)
  - call-center service for calls originating abroad (h)
  - information technology services (i)

  Conditions in the regulations and SAT criterion 2/IVA/N:
  - The client is a non-resident with no permanent establishment in Mexico.
  - The client contracts and pays the service directly.
  - The contractor can document that the service is used abroad.

  A support contractor for a foreign company usually fits, but this is a classification call for the *contador*. If any condition fails, 16% IVA applies.
- **Paid through a platform**: the contract is with the platform's entity or with the client, depending on the platform. Check who the invoice is addressed to, because IVA 0% depends on the payer being a non-resident.
- **US clients** ask a foreign contractor for IRS **Form W-8BEN** (not a W-9). Services performed outside the US are generally not subject to US withholding.
- **Employee of a foreign company with no Mexican entity and no EOR**: the employer doesn't withhold Mexican tax. The employee files and pays their own monthly ISR by the 17th of the next month and files an annual return (LISR art. 96 and 98). This setup is rare and a red flag for rights: no IMSS, no aguinaldo unless contracted.

### Rule of thumb: USD contractor rate vs MXN employee gross

**Estimate.** Value of what an employee gets on top of 12 monthly salaries:

| Item | ≈ % of annual salary |
|---|---|
| Aguinaldo, 15 days | +4% |
| Prima vacacional, 25% × 12 days | +1% |
| ~19 paid days off (12 vacation + ~7 holidays) that a contractor doesn't get paid for | +7–8% |
| Health care, retirement and housing a contractor must buy or save for | +10–15% (Opinion: depends on age and insurance choice) |
| PTU | 0 to +25% (ignore unless the employer has a Mexican profit history) |

The total without PTU is about **+22% to +28%**. Taxes push the other way: an employee's ISR withheld at junior/mid support salaries is roughly 10–17% effective (SAT tariff, art. 96), against 1–1.1% under RESICO.

The rule:

1. Convert the contractor offer to MXN per month: hourly × 173 (2,080 h / 12); annual ÷ 12. Use the day's Banxico FIX rate.
2. Compare it with the employee monthly **gross** (*bruto*, not *neto*):
   - **≥ 1.3× employee gross**: the contractor offer is better even after buying benefits.
   - **1.0–1.3×**: roughly even. The lower RESICO tax usually tips it to the contractor; job stability tips it to the employee.
   - **< 1.0×**: worse. Decline, or treat it as a stepping stone only.
3. Keep a currency buffer. The FIX moved from 17.20 (15 Jun 2026) to 19.73 (30 Nov 2026), about 15% in five months. A USD income that is fine today can drop 10% in MXN within months. Also deduct platform withdrawal and FX fees (check each platform's fee page).

Example (**Estimate**): MXN 20,000 gross/month as an employee ≈ MXN 26,000/month as a contractor ≈ USD 1,320/month at 19.73.

## Pay ranges, 2025–2026

No source with a published methodology covers "remote support hired from Mexico by a US company". The data below is the best available and should be read as bands, not facts.

### Mexican employers (MXN, gross)

| Source (date) | Role | Figure |
|---|---|---|
| Indeed MX (Sep–Oct 2026, ~1.8k reported salaries, 36 months) | Technical support engineer | avg ≈ 13,500/month; typical 9,000–20,300/month |
| Payscale (2026) | Service desk analyst | avg ≈ 250k/yr (≈ 20.8k/month); early career ≈ 219k/yr |
| Payscale (Mar 2026, only 13 profiles) | Technical support specialist | median ≈ 300k/yr; early career 300k, mid 360k (total pay) |
| Salary.com (date not stated) | Junior help desk | 96k–231k/yr, avg 155k (≈ 13k/month) |

**Opinion (synthesis):** junior support at a Mexican company pays roughly MXN 10k–18k/month gross; mid level MXN 18k–30k. Higher figures come from multinationals and bilingual roles in CDMX, Guadalajara or Monterrey.

### US and foreign employers hiring remotely from LATAM (USD)

| Source (date) | Role | Figure |
|---|---|---|
| South (hireinsouth.com, 2026 guide) | Technical support specialist, LATAM | junior 21k–24k; mid 24k–28k; senior 28k–34k/yr. Mexico 22k–34k/yr (1,850–2,850/month) |
| Near (hirewithnear.com, updated Apr 2026) | Tech support analyst / customer success manager, LATAM | 18k–36k / 18k–42k/yr |
| Jobicy (aggregator) | Customer support specialist, Mexico | avg ≈ 22,750/yr |
| Salary.com via South | Technical customer support, US-based (for contrast) | I ≈ 63k, II ≈ 73k/yr |
| Nearshore BPO rate cards (2025) | Contact-center agent, Mexico | USD 14–18/h billed to the client, not paid to the agent |

**Opinion:** South and Near are staffing vendors that market cost savings. They describe their figures as "planning estimates" with no stated sample. Read them as what US companies budget for a LATAM hire, not as survey data.

Deel's 2025 State of Global Compensation report (with Carta, 1M+ contracts) says contractor hiring is "booming" in Mexico but publishes no Mexico pay figures.

**Estimate:** at 19.73, USD 1,850–2,850/month is MXN 36k–56k, about twice the local band. That is why foreign-employer roles are worth targeting, and why the minimum should be set per currency rather than by converting one figure.

## Red flags in postings and recruiters

### Evidence: official guidance

- **Any payment to get hired is a scam.** Covers equipment, training, certification, "exams", uniforms or background checks, even with a promise to reimburse from the first paycheck. Sources: FTC; SSC-CDMX Policía Cibernética; CFE warning about fake hiring calls.
- **Fake check**: the "employer" sends a check or transfer and asks you to send part back, buy gift cards or pay a "vendor". The check bounces later and the bank collects from you (FTC).
- **Payment in gift cards, crypto or wire transfer.** Unsolicited offers by text, WhatsApp or Telegram, and high pay for little work (FTC). The Mexican variant reported by the Policía Cibernética: "te pagamos 2,800 al día, 2 horas" ("we pay you 2,800 a day, 2 hours").
- **Placement agencies in Mexico can't charge job seekers anything**, in money, services or kind, directly or by deducting from salary (Reglamento de Agencias de Colocación de Trabajadores art. 10 fr. I; LFT art. 28-B for jobs abroad). For-profit agencies must be registered with the STPS (labor ministry), which publishes the registry.
- **Personal or bank data before a formal contract**: don't share it (CONDUSEF). This covers INE, CURP, RFC, bank account and selfies with ID.
- **LinkedIn's own list**: recruiter email on Gmail/Yahoo or a domain that doesn't match the company; vague postings; spelling errors; unusually fast hiring; company page with no activity or employees; links off the official domain. Check the verification badge and that the job also appears on the company's careers site. LinkedIn's 2026 safety report says 36% of recruiters report being impersonated.
- **Where to report**: Mexico, Policía Cibernética (SSC-CDMX) or FGR (federal prosecutor), and the bank if money moved; US, ReportFraud.ftc.gov.

### Opinion: practitioner rules

- **Unpaid tests**: a short take-home or a mock-ticket exercise (about 1–3 hours) after a first conversation is normal. Red flags:
  - real customer tickets or production work
  - multi-day tasks
  - a test before any human contact
  - a paid course or certification required to continue
- **Interview only by chat**, an offer with no interview, or a "job" that is reshipping packages or moving money (money mule) or rating products for commissions (a task scam): discard.
- **A posting that exists only on aggregators or social media**, with no ATS or careers page at the company's domain: treat it as unverified, which is already `find-jobs`' rule.
- **An "agency" that recruits for an unnamed "US client"** and won't say who the employer, EOR or contract type is before the interview: to verify at best.

## Reading eligibility in postings

| Posting says | Mexico-based candidate (no US work authorization) |
|---|---|
| "Mexico", "LATAM", "Latin America", "Hispanic America" | Eligible. Check that an explicit country list doesn't leave Mexico out. |
| "Americas", "North America", "Western Hemisphere" | To verify. Sometimes means US + Canada only. Eligible if Mexico is named, the company hires via EOR/contractors, or the posting mentions LATAM elsewhere. |
| "Remote, anywhere", "worldwide" | To verify. Often narrowed later by the company's EOR country list or legal entities. |
| "US time zones", "EST/PST hours", "overlap with US hours" | A schedule requirement, not eligibility. Read it with the rest of the posting. |
| "Must be authorized to work in the US", "no sponsorship", "US citizen or green card", "US-based", "remote (US)", a list of US states, "W-2", "1099" | Discard. All of these assume a US person. |
| Security clearance, US government or federal contracts, ITAR, FedRAMP or CJIS data, "US persons only" | Discard. |
| "International contractor", "via Deel/Remote/Oyster", "W-8BEN", "paid in USD" | Eligible if Mexico is in the countries list. A contractor role → apply the rule of thumb above. |
| A list of hiring countries or entities (e.g. "we hire in US, Canada, Mexico, Brazil") | Eligible only if Mexico is listed. A list without Mexico is a discard, even if the role is "remote". |
| Location field and body disagree | The body and the application form win. Aggregator tags are often wrong. |

Time zones: since the 2022 Ley de los Husos Horarios, most of Mexico has no daylight saving time. Central Mexico is UTC-6 all year, so it matches US Central from November to March and is 1 hour behind US Central (2 hours behind US Eastern) from March to November. Some border municipalities still change their clocks. Remote has said it may pause hiring of foreign nationals in Mexico at times; that affects non-Mexican residents, not Mexican citizens.

## Implications for the tool

These are proposals; skills and templates were not edited.

**Search-profile template** (`templates/search-profile.md`, "Location and contract" and "Salary"):
- Replace the single "Minimum" with two lines:
  - "Minimum as employee: MXN gross/month".
  - "Minimum as contractor: USD/month". Suggested default: employee minimum × 1.3 ÷ the FIX on the day it was set, stored with that date.
- Add a "Work authorization" line that states plainly "no US work authorization" when that's the case, so the discard rule below is mechanical.
- Add "Time zone: UTC-6 fixed; latest acceptable shift end".
- Add "Fiscal readiness: RFC / e.firma / RESICO yes or no". If no, contractor roles stay valid but carry an alert ("needs SAT registration before the first invoice").

**Salary conversion** (`find-jobs` step 5):
- Use the Banxico FIX of the day (banxico.org.mx tipCamMIAction). Write the rate and date into the log note.
- Normalize to monthly: hourly × 173, annual ÷ 12, biweekly × 2.
- Compare contractor pay against the contractor minimum and employee pay against the employee minimum, never one against the other directly.
- A Mexican salary not marked bruto/neto → assume neto is lower and note "verify gross vs net".
- Flag USD pay converted at a "company rate" or paid in MXN by the platform.

**Eligibility reading** (`find-jobs` steps 4–5):
- Ask the `web-fetch` agent to quote the exact eligibility sentence, the hiring entity or EOR, and the contract type.
- Apply the table above: US-authorization phrases, US state lists, W-2/1099 and clearance → **Discarded**; "Americas" or "worldwide" with no country list → **To verify**; Mexico/LATAM or an EOR list that includes Mexico → eligible.

**Scam filtering** (new check before scoring):
- **Discard with the reason "scam signals"** when any of these appears:
  - any fee or purchase requested
  - a check or money-forwarding step
  - contact only via WhatsApp/Telegram/SMS
  - pay far above the bands here for minimal requirements
  - a recruiter on a free-mail domain for a company that has its own domain
  - a posting found nowhere on the employer's careers site or ATS
- **To verify** when an agency won't name the client or the contract type.
- Never treat a test that requires payment, or production work, as a normal step.

## Sources

Law, tax and government:
- Cámara de Diputados, [Ley Federal del Trabajo](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf) (arts. 74, 76, 80, 87, 117–131, 127 fr. VIII, 28-B); [vacation reform, DOF 27 Dec 2022](https://gaceta.diputados.gob.mx/PDF/65/2022/dic/DOF27DIC2022-Arts76y78LeyFedTrabajoVacaciones.pdf)
- SCJN, [PTU cap ruling (AR 633/2023)](https://www.scjn.gob.mx/sites/default/files/listas/documento_dos/2024-03/AR%20633.pdf); EY, [PTU three-month cap](https://ey.com/content/dam/ey-unified-site/ey-com/es-mx/technical/tax/documents/ey-tax-flash-tres-meses-ptu.pdf)
- IMSS, [Personas trabajadoras independientes](https://www.imss.gob.mx/personas-trabajadoras-independientes); [Incorporación voluntaria al régimen obligatorio](https://imss.gob.mx/tramites/imss02030c)
- Ley del IVA art. 29, transcribed at [SDV compendio](https://sdv.com.mx/compendio/ley-iva/articulo-29/); SAT criterion 2/IVA/N, [SDV compendio](https://sdv.com.mx/compendio/criterios-normativos-sat/criterio-2-iva-n/)
- IDC Online, [LISR 2027 reform published in the DOF](https://idconline.mx/fiscal-contable/2026/11/13/reforma-lisr-2027-en-el-dof-impacto-y-entrada-en-vigor); El Contribuyente, [RESICO 2027 caps and rates](https://www.elcontribuyente.mx/2026/11/resico-2027-nuevos-topes-tasas-salida-y-reingreso-al-regimen/); [SIDOF 13 Nov 2026](https://sidof.segob.gob.mx/notas/getNewsletter/13-11-2026/Matutina/330805)
- IDC Online, [ISR for employees of foreign employers without residence](https://idconline.mx/fiscal-contable/2022/08/30/como-se-paga-el-isr-de-asalariados-de-patrones-extranjeros-sin-residencia)
- IRS, [About Form W-8BEN](https://www.irs.gov/forms-pubs/about-form-w-8-ben)
- Banxico, [FIX exchange rate](https://www.banxico.org.mx/tipcamb/tipCamMIAction.do?idioma=en) (19.7268 on 30 Nov 2026)
- Reglamento de Agencias de Colocación de Trabajadores, [text](https://tabasco.gob.mx/leyes/federales/reglamento/pdf/1384); STPS, [registry of placement agencies](https://www.gob.mx/cms/uploads/attachment/file/906407/REGISTRO_CENTRAL_AGENCIAS_COLOCACIO_N_MARZO_2024.pdf)
- Expansión, [time-zone changes 2026](https://politica.expansion.mx/mexico/2026/10/05/cambio-de-horario-2026-mexico-cuando-es-donde-ajustar-reloj)

Scams:
- FTC, [Job scams](https://consumer.ftc.gov/articles/job-scams); [Remote job searches and identity theft](https://consumer.ftc.gov/consumer-alerts/2023/11/searching-job-work-remotely-avoid-scams-identity-theft); [Phony job postings](https://www.consumer.ftc.gov/consumer-alerts/2022/06/job-hunting-look-out-phony-job-postings)
- LinkedIn Help, [Job scams](https://www.linkedin.com/help/lms/answer/56325); LinkedIn News, [Job Search Safety Pulse 2026](https://news.linkedin.com/2026/LinkedIn-Job-Search-Safety-Pulse)
- CONDUSEF via Uno TV, [freelance job fraud warning](https://www.unotv.com/negocios/condusef-riesgos-fraudes-trabajar-freelance/); Policía Cibernética via Uno TV, [fake job offers](https://www.unotv.com/ciencia-y-tecnologia/policia-cibernetica-advierte-por-estafas-con-falsas-ofertas-de-empleo-en-redes-sociales/); El Imparcial, ["Te pagamos 2,800 al día"](https://www.elimparcial.com/mexico/2026/05/14/te-pagamos-2800-al-dia-asi-operan-las-falsas-ofertas-de-trabajo-que-estan-robando-datos-y-dinero-en-whatsapp-y-sms/)

Pay and platforms:
- Indeed México, [Technical support engineer salaries](https://mx.indeed.com/career/technical-support-engineer/salaries)
- Payscale, [Technical support specialist, Mexico](https://www.payscale.com/research/MX/Job=Technical_Support_Specialist/Salary); [Service desk analyst, Mexico](https://www.payscale.com/research/MX/Job=Service_Desk_Analyst/Salary)
- Salary.com, [Junior help desk support, Mexico](https://www.salary.com/research/mx-salary/alternate/junior-help-desk-support-salary/mx)
- South, [Technical support specialist salary, US vs LATAM](https://www.hireinsouth.com/post/technical-support-specialist-salary); Near, [Customer support roles salary guide](https://www.hirewithnear.com/blog/customer-support-roles-salary-guide-us-vs-latin-america); Jobicy, [Customer support specialist, Mexico](https://jobicy.com/salaries/mx/customer-support-specialist)
- Deel and Carta, [2025 State of Global Compensation](https://www.deel.com/resources/2025-state-of-global-compensation-report/); Deel, [Mexico misclassification risks](https://www.deel.com/blog/mexico-employee-misclassification-risks-and-best-practices/)
- Remote, [Employer of record in Mexico](https://remote.com/blog/eor-peo/how-to-use-employer-of-record-mexico); [Country explorer: Mexico](https://remote.com/en-sg/country-explorer/mexico/employer-of-record)
