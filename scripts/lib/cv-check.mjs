// Mechanical CV checks run after each render (scripts/html-to-pdf.mjs). Each returns a short fix-it message.
import { plain } from './text.mjs';

// Checks based on recruiter-scan and ATS-parsing guidance; each one is mechanical on purpose.
export function checkCv(src) {
  const out = [];
  const body = src.replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/i, '');
  const style = src.match(/<style[\s\S]*?<\/style>/i)?.[0] ?? '';
  const text = plain(body);

  // Layout: elements parsers misread.
  for (const [re, what] of [[/<table/i, 'tables'], [/<img|<svg/i, 'images or icons'], [/<(header|footer)\b/i, 'header/footer elements']]) {
    if (re.test(body)) out.push(`Uses ${what}; ATS parsers may scramble or skip them.`);
  }
  if (/columns\s*:|grid-template-columns/i.test(style)) out.push('Multi-column CSS layout; keep one column.');
  for (const m of style.matchAll(/([.\w#\s-]+)\{[^}]*font-size:\s*([\d.]+)pt/g)) {
    if (Number(m[2]) < 9.5) out.push(`Font size ${m[2]}pt in "${m[1].trim()}"; keep text at 9.5pt or more.`);
  }

  // Standard section names, in the body, so ATS maps them to fields.
  const headings = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => plain(m[1]).toLowerCase());
  // Spanish equivalents count too, for CVs written in Spanish.
  const sections = { experience: ['experiencia'], education: ['educación', 'formación'], skills: ['habilidades', 'competencias'] };
  for (const [s, alt] of Object.entries(sections)) {
    if (!headings.some(h => [s, ...alt].some(name => h.includes(name)))) out.push(`Missing a standard "${s[0].toUpperCase() + s.slice(1)}" heading.`);
  }

  // Contact details in the body: email, phone with country code.
  if (!/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) out.push('No email address found.');
  if (!/\+\d[\d\s().-]{7,}/.test(text)) out.push('No phone number with country code (+..) found.');

  // Dates: one consistent "Mon YYYY" style.
  const months = [...text.matchAll(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+\d{4}/g)].map(m => m[1]);
  const abbreviated = months.filter(m => m.length === 3 && m !== 'May');
  const full = months.filter(m => m.length > 3);
  if (abbreviated.length && full.length) out.push(`Mixed month formats (${[...new Set(full)].join(', ')} next to ${[...new Set(abbreviated)].join(', ')}); use three-letter months: Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec.`);

  // Bullets: start with an action, stay skimmable.
  const bullets = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => plain(m[1]));
  for (const b of bullets) {
    const short = b.length > 60 ? b.slice(0, 57) + '...' : b;
    if (/^(responsible for|duties|in charge of|helped|assisted with|worked on|tasked with)/i.test(b)) out.push(`Bullet starts with a weak phrase: "${short}"`);
    if (b.length > 230) out.push(`Bullet longer than ~2 lines (${b.length} chars): "${short}"`);
  }
  for (const m of body.matchAll(/<ul[^>]*>([\s\S]*?)<\/ul>/gi)) {
    const n = (m[1].match(/<li/gi) ?? []).length;
    if (n > 8) out.push(`A role has ${n} bullets; keep 3–8, fewer for older roles.`);
  }

  // Machine-written tells recruiters report (docs/cv-writing.md, section 7). Each is a hint to rewrite, not proof.
  if (/—/.test(text)) out.push('Em dash (—) in the text; recruiters read it as an AI tell. Use a comma, a period or parentheses (an en dash stays only in date ranges).');
  if (/\[[^\]]*\]/.test(text)) out.push('Square brackets in the text: an unfilled placeholder? Fill it with a backed fact or delete it.');
  const buzz = /\b(proficient|detail[- ]oriented|proven track record|results[- ](driven|oriented)|foster(ed|ing)?|utiliz(e|ed|ing)|leverag(e|ed|ing)|comprehensive|streamlin(e|ed|ing)|dynamic|facilitat(e|ed|ing)|spearhead(ed|ing)?|seamless(ly)?|robust|passionate|orchestrat(e|ed|ing)|synerg(y|ies)|pivotal|showcas(e|ed|ing)|cutting[- ]edge|orientad[oa] a resultados|apasionad[oa]|proactiv[oa]|sinergia|robust[oa]|fort[ea] de)\b/gi;
  const hits = [...new Set((text.match(buzz) ?? []).map(w => w.toLowerCase()))];
  if (hits.length) out.push(`Stock CV words (${hits.join(', ')}); say what was done with a plain verb or name the tool.`);
  if (/<p[^>]*class="tech"/i.test(body)) out.push('A "Technologies:" line under a role repeats Skills and the bullets; remove it.');
  if (bullets.length >= 6 && !bullets.some(b => b.length < 90)) out.push('Every bullet is long and shaped alike; recruiters read uniform rhythm as machine-written. Make one or two bullets short.');
  // The same run of four words in two places means the CV repeats itself (a channel list, a tool list, a phrase).
  const blocks = [...body.matchAll(/<(li|p)[^>]*>([\s\S]*?)<\/\1>/gi)].map(m => plain(m[2]).toLowerCase().match(/[\p{L}\d+#./-]+/gu) ?? []);
  const seen = new Map(), repeats = new Set();
  blocks.forEach((w, i) => { for (let k = 0; k + 4 <= w.length; k++) { const g = w.slice(k, k + 4).join(' '); if (seen.has(g) && seen.get(g) !== i) repeats.add(g); else seen.set(g, i); } });
  if (repeats.size) out.push(`Repeated wording across sections: "${[...repeats].slice(0, 4).join('", "')}"; say each thing once.`);

  // Personal data that US/remote employers neither need nor want.
  if (/\b(CURP|RFC|date of birth|birth ?date|marital status|estado civil|nationality|nacionalidad)\b/i.test(text)) out.push('Contains personal data (ID, birth date, marital status or nationality); remove it.');
  return out;
}
