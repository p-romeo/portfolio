const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

test('resume page has every resume section', () => {
  for (const id of ['experience', 'projects', 'education', 'certifications', 'skills', 'awards']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /IT Systems and Security Manager/);
  assert.match(html, /mailto:paul@paulromeo\.net/);
});

test('page fits the site CSP: no inline or third-party scripts, no external fonts', () => {
  assert.doesNotMatch(html, /<script/i);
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
