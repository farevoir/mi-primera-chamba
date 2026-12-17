// Run with: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCv } from '../scripts/lib/cv-check.mjs';

const cv = ({ skills = 'ServiceNow, Jira', bullets = [], extra = '' } = {}) => `<html><head><style>body{font-size:10pt}</style></head><body>
<h1>Jane Doe</h1><p>jane@example.com | +52 55 1234 5678</p>
<h2>Skills</h2><p>${skills}</p>
<h2>Experience</h2><div>Support Agent, Acme <strong>Jan 2024 – Mar 2025</strong></div>
<ul>${bullets.map(b => `<li>${b}</li>`).join('')}</ul>${extra}
<h2>Education</h2><p>BSc, 2023</p></body></html>`;

const good = [
  'Resolved 20+ tickets a day for users at several client companies',
  'Cut average resolution time by 20% by rewriting the knowledge base',
  'Reset passwords and unlocked accounts in Active Directory',
  'Trained 5 new hires',
];

test('a plain, varied CV passes', () => {
  assert.deepEqual(checkCv(cv({ bullets: good })), []);
});

test('flags em dashes, placeholders and stock words', () => {
  const issues = checkCv(cv({ bullets: ['Spearheaded a seamless migration — cutting time by [X]%', ...good] })).join('\n');
  assert.match(issues, /Em dash/);
  assert.match(issues, /Square brackets/);
  assert.match(issues, /spearheaded/);
  assert.match(issues, /seamless/);
});

test('flags Spanish stock words too', () => {
  assert.match(checkCv(cv({ bullets: ['Profesional orientado a resultados y proactivo', ...good] })).join('\n'), /orientado a resultados/);
});

test('flags a Technologies line and wording repeated across sections', () => {
  const issues = checkCv(cv({
    skills: 'Support by phone, chat, email and screen share',
    bullets: ['Helped customers by phone, chat, email and screen share every day', ...good],
    extra: '<p class="tech">Technologies: ServiceNow</p>',
  })).join('\n');
  assert.match(issues, /Technologies/);
  assert.match(issues, /Repeated wording/);
});

test('flags six or more bullets that are all long', () => {
  const long = 'Resolved a long list of hardware, software and connectivity incidents for corporate users across several sites';
  assert.match(checkCv(cv({ bullets: Array(6).fill(0).map((_, i) => `${long} number ${i}`) })).join('\n'), /Every bullet is long/);
});

test('flags missing sections and contact details', () => {
  const issues = checkCv('<html><body><h1>Jane</h1><h2>Experience</h2></body></html>').join('\n');
  assert.match(issues, /Education/);
  assert.match(issues, /Skills/);
  assert.match(issues, /email/);
});
