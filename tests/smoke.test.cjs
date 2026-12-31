const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

test('resume page has every resume section', () => {
  for (const id of ['experience', 'projects', 'education', 'certifications', 'skills']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /IT and Security Administrator/);
  assert.doesNotMatch(html, /IT Systems and Security Manager|IT Manager|Digital Operations Manager/);
  assert.match(html, /IT Administrator/);
  assert.match(html, /E-commerce Operations Specialist/);
  assert.match(html, /mailto:paul@paulromeo\.net/);
});

test('page fits the site CSP: no inline or third-party scripts, no external fonts', () => {
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  assert.match(scripts[0][1], /src="\/theme\.js"/);
  assert.equal(scripts[0][2].trim(), '');
  assert.ok(fs.existsSync(path.join(dist, 'theme.js')));
  assert.match(html, /class="theme-toggle"/);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
  assert.doesNotMatch(html, /\sstyle="/);
});

test('no em dashes and no removed project items', () => {
  assert.doesNotMatch(html, /—/);
  assert.doesNotMatch(html, /fakeboot|storefront impersonation|takedown/i);
});

test('old projects page is gone', () => {
  assert.equal(fs.existsSync(path.join(dist, 'projects', 'index.html')), false);
});

test('every image the page uses is served from the site and exists', () => {
  const srcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(srcs.length >= 10);
  for (const src of srcs) {
    assert.match(src, /^\/assets\/logos\//);
    assert.ok(fs.existsSync(path.join(dist, src)), src);
  }
});

test('deploy payload: no legacy or unused static assets in dist', () => {
  const banned = [
    'assets/icons/shield-source.png',
    'assets/certs/pokemon-professor.pdf',
    'assets/logos/hackerrank.svg',
    'assets/logos/rowan.png',
    'assets/logos/pokeball.svg',
    'assets/logos/sba4u.webp',
  ];
  for (const rel of banned) {
    assert.equal(fs.existsSync(path.join(dist, rel)), false, rel);
  }
  assert.equal(fs.existsSync(path.join(dist, 'assets', 'certs')), false);
});

test('open port easter egg: only a console hint, hidden page, not in robots or sitemap', () => {
  assert.doesNotMatch(html, /31337|7a69/);
  assert.match(fs.readFileSync(path.join(dist, 'theme.js'), 'utf8'), /0x7a69/);
  const egg = fs.readFileSync(path.join(dist, '31337', 'index.html'), 'utf8');
  assert.match(egg, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(egg, /—/);
  const b64 = egg.match(/class="t-flag">([A-Za-z0-9+/=]+)/)[1];
  assert.equal(Buffer.from(b64, 'base64').toString(), 'flag{0p3n_p0rt_f0und}');
  assert.doesNotMatch(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8'), /31337/);
  const maps = fs.readdirSync(dist).filter((f) => f.startsWith('sitemap'));
  for (const f of maps) assert.doesNotMatch(fs.readFileSync(path.join(dist, f), 'utf8'), /31337/);
});

// The PDF is the page's own print layout, saved from a browser. After any wording change:
// 1. npm test (this one fails), then serve dist/ and print the home page to PDF: Letter, default margins, no headers or footers.
// 2. Save it as public/Paul-Romeo-Resume.pdf. It has to be one page.
// 3. Put the new hash from the failure message in PDF_TEXT_HASH.
const PDF_TEXT_HASH = '26296b8cda57c6bd';

test('resume PDF: the only download, one page, and made from the current wording', () => {
  const served = fs.readdirSync(dist).filter((f) => /\.(pdf|docx)$/i.test(f));
  assert.deepEqual(served, ['Paul-Romeo-Resume.pdf']);
  assert.match(html, /<a class="download" href="\/Paul-Romeo-Resume\.pdf" download>Download PDF<\/a>/);
  const pdf = fs.readFileSync(path.join(dist, served[0]), 'latin1');
  assert.equal((pdf.match(/\/Type\s*\/Page\b/g) || []).length, 1, 'the resume PDF must be one page');
  const text = html.match(/<main[\s\S]*<\/main>/)[0]
    .replace(/<nav[\s\S]*?<\/nav>|<a class="download"[\s\S]*?<\/a>|<div class="stats"[\s\S]*?(?=<section)|<article class="entry web-only"[\s\S]*?<\/article>/g, '')
    .replace(/<[^>]+>|\s+/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const hash = require('node:crypto').createHash('sha256').update(text).digest('hex').slice(0, 16);
  assert.equal(hash, PDF_TEXT_HASH, 'page wording changed: make a new resume PDF (steps above this test)');
});

test('link preview uses the name and title card', () => {
  assert.match(html, /<meta property="og:image" content="https:\/\/paulromeo\.net\/assets\/og-card\.png">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.ok(fs.existsSync(path.join(dist, 'assets', 'og-card.png')));
  assert.doesNotMatch(html, /id="awards"|250%/);
  assert.doesNotMatch(html, /Eagle Scout/);
  assert.doesNotMatch(html, /Paul J\b|>J<\/span>/);
  assert.match(html, /<title>Paul Romeo \| Resume<\/title>/);
  assert.doesNotMatch(html, /Acronis/i);
  assert.doesNotMatch(html, /incident/i);
  assert.doesNotMatch(html, /alerts daily|false positives/);
  assert.equal((html.match(/Wazuh/g) || []).length, 1, 'Wazuh only in the capstone');
  assert.match(html, /TrueNAS/);
  for (const k of ['Cloudflare', 'GitHub', 'phishing triage', 'OSINT', 'Proton Mail', 'Home Assistant', 'Claude Code']) assert.ok(html.includes(k), k);
});

test('bold layout: hero, at-a-glance row, and Experience first in the chosen order', () => {
  assert.match(html, /<main id="main" class="page bold">/);
  assert.match(html, /class="hero"/);
  assert.match(html, /class="stats"/);
  const order = [...html.matchAll(/<section id="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(order, ['experience', 'certifications', 'skills', 'projects', 'education']);
  const certCount = (html.match(/class="cert-name"/g) || []).length;
  assert.match(html, new RegExp(`<span class="n">${certCount}</span><span class="k">Certifications</span>`));
  assert.match(fs.readFileSync(path.join(dist, 'theme.js'), 'utf8'), /IntersectionObserver/);
  const egg = fs.readFileSync(path.join(dist, '31337', 'index.html'), 'utf8');
  assert.match(egg, /<main id="main" class="page">/);
});

test('liquid glass: tokens, and fallbacks for no blur and less transparency', () => {
  const css = fs.readdirSync(path.join(dist, '_astro')).filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(path.join(dist, '_astro', f), 'utf8')).join('');
  for (const t of ['--glass-on-ink', '--glass-blur', 'backdrop-filter']) assert.ok(css.includes(t), t);
  assert.match(css, /@supports not/);
  assert.match(css, /prefers-reduced-transparency/);
});

test('section nav lists every section in page order, and there is no print button', () => {
  const nav = html.match(/<nav class="sections"[\s\S]*?<\/nav>/)[0];
  const targets = [...nav.matchAll(/href="#([a-z]+)"/g)].map((m) => m[1]);
  const sections = [...html.matchAll(/<section id="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(targets, sections);
  assert.doesNotMatch(html, />Print</);
  assert.doesNotMatch(fs.readFileSync(path.join(dist, 'theme.js'), 'utf8'), /window\.print/);
});

test('certifications: nine link to the issuer page in a new tab, the rest are plain text', () => {
  const section = html.match(/<section id="certifications"[\s\S]*?<\/section>/)[0];
  const rows = [...section.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  const linked = rows.filter((r) => r.includes('<a '));
  assert.equal(linked.length, 9);
  const hrefs = linked.map((r) => r.match(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer"/)[1]);
  assert.equal(new Set(hrefs).size, 9);
  for (const h of hrefs) assert.match(h, /^https:\/\/(cp\.certmetrics\.com\/CompTIA\/en\/public\/verify\/credential|lpi\.org\/v|www\.credly\.com\/badges)\/\w+/);
  for (const r of rows.filter((x) => !x.includes('<a '))) assert.match(r, /ITIL/);
});

test('theme toggle skips the circle wash when the visitor asks for less motion', () => {
  const js = fs.readFileSync(path.join(dist, 'theme.js'), 'utf8');
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /if \(!document\.startViewTransition \|\| still\) \{ apply\(next, btn\); return; \}/);
});

test('projects: capstone first, then Belmont Prep with no link, each app with its live address, then the Darkline change', () => {
  const section = html.match(/<section id="projects"[\s\S]*?<\/section>/)[0];
  const titles = [...section.matchAll(/<h3[^>]*>([^<]+)</g)].map((m) => m[1]);
  assert.deepEqual(titles, ['Cybersecurity Capstone', 'Belmont Prep', 'Trainboard', 'Stillframe', 'Darkline']);
  const links = [...section.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links, ['https://trainboard.paulromeo.net', 'https://stillframe.paulromeo.net', 'https://github.com/anomalyco/darkline/pull/1003']);
});

test('Belmont Prep is on the web page only: hidden in print, no link', () => {
  const entries = [...html.matchAll(/<article class="entry web-only"[^>]*>[\s\S]*?<\/article>/g)].map((m) => m[0]);
  assert.equal(entries.length, 1);
  assert.match(entries[0], /Belmont Prep/);
  assert.doesNotMatch(entries[0], /<a |https?:/i);
  const css = fs.readdirSync(path.join(dist, '_astro')).filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(path.join(dist, '_astro', f), 'utf8')).join('');
  assert.match(css.slice(css.lastIndexOf('@media print')), /\.web-only\{display:none/);
});
