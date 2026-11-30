/* Dependency-free checks for public content, URL handling, headers and asset paths. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { scripts, homeScripts, styles, getPolicy, getHeaders, adminFiles } = require('./config.cjs');
const { loadPortfolio } = require('./render-static.cjs');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const { data, renderer, seo } = loadPortfolio();
const schema=seo.stringify(seo.person(data));
const headers = getHeaders(schema);
const sandbox = { window: {}, URL };
vm.runInNewContext(read('assets/js/security.js'), sandbox);
const { escape, safeUrl } = sandbox.window.PortfolioSecurity;
for (const url of ['javascript:alert(1)', 'data:text/html,<script>', '//evil.example/a', 'https://user:password@example.com', 'https://example.com/\nscript']) assert.equal(safeUrl(url), '');
for (const url of ['../profile.md', '%2e%2e/profile.md', 'assets/../profile.md', 'assets\\secret', '//evil.example/a']) assert.equal(safeUrl(url, true), '');
assert.equal(safeUrl('https://example.com/project'), 'https://example.com/project');
assert.equal(safeUrl('mailto:hello@example.com'), 'mailto:hello@example.com');
assert.equal(safeUrl('assets/images/gallery/coding.svg', true), 'assets/images/gallery/coding.svg');
assert.equal(escape('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
for (const name of ['index.html', '404.html']) {
  const html = read(name);
  const home = name === 'index.html';
  const pageScripts = home ? homeScripts : scripts;
  const csp = getPolicy(schema, home);
  assert(!/<script\b(?![^>]*(?:\bsrc=|type="application\/ld\+json"))[^>]*>/i.test(html), `${name}: executable inline script`);
  assert(html.includes(escape(csp)), `${name}: CSP mismatch`);
  assert.equal((html.match(/<script\b/g) || []).length, pageScripts.length + 1 + (home ? 1 : 0), `${name}: duplicate scripts`);
  for (const tag of html.matchAll(/<script\b[^>]*src=[^>]*>/g)) assert(/\bdefer\b/.test(tag[0]), `${name}: script without defer`);
  assert.equal((html.match(/href="\/?assets\/css\//g) || []).length, styles.length, `${name}: duplicate styles`);
  for (const file of ['assets/js/theme-init.js', ...pageScripts, ...styles]) assert(html.includes(`"${home ? '' : '/'}${file}"`), `${name}: missing ${file}`);
  for (const id of ['visitor-stats', 'reading-progress']) assert.equal(html.includes(`id="${id}"`), home);
  for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https:|data:)/.test(match[1])) continue;
    assert(fs.existsSync(path.join(root, match[1])), `${name}: missing asset ${match[1]}`);
    assert(fs.existsSync(path.join(root, 'dist', match[1])), `${name}: unpublished asset ${match[1]}`);
  }
  for (const match of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert(/rel="noopener noreferrer"/.test(match[0]), `${name}: unsafe external link`);
}
for (const file of [...new Set(['assets/js/theme-init.js', ...homeScripts, ...adminFiles.filter(x=>x.endsWith('.js'))])]) {
  const code = read(file);
  new vm.Script(code, { filename: file });
  assert(!/\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(|set(?:Timeout|Interval)\s*\(\s*['"`]/.test(code), `${file}: unsafe code execution`);
}
const hostedHeaders = JSON.parse(read('vercel.json')).headers[0].headers;
for (const [key, value] of Object.entries(headers)) {
  assert(hostedHeaders.some(h => h.key === key && h.value === value));
  assert(read('_headers').includes(`${key}: ${value}`));
}
assert(read('robots.txt').includes('Disallow: /admin/'));
assert(read('sitemap.xml').includes('https://learnwithriko.my.id/'));
assert(read('admin/index.html').includes('noindex, nofollow'));
assert(read('admin/index.html').includes(escape(getPolicy(schema))));
assert(!/stats4u|reading-progress|visitor-stats/.test(read('admin/index.html')));
assert(read('index.html').includes('id="person-schema"'));
assert(JSON.parse(read('index.html').match(/id="person-schema">([\s\S]*?)<\/script>/)[1])['@type']==='Person');
for(const file of adminFiles) assert(fs.existsSync(path.join(root,'dist',file)),`Missing public CMS file: ${file}`);
const markup = renderer.mainMarkup();
assert.equal((markup.match(/class="career-timeline-item"/g) || []).length, data.careerTimeline.length);
assert(markup.indexOf('career-timeline') > markup.indexOf('experience-grid'));
assert(markup.indexOf('career-timeline') < markup.indexOf('id="keahlian"'));
assert(!/RT 03|alamat J0[58]|addresses J0[58]|15710/.test(read('assets/js/data/experience.js')));
assert(!/\b(?:sk-[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)\b/.test(scripts.map(read).join('\n')));
// Exercise real section templates with hostile text, without executing a payload.
const payload = '<img src=x onerror="alert(1)"> & "quoted"';
const bilingualPayload = { id: payload, en: payload };
data.profile.name = payload;
data.about[0].title = bilingualPayload;
data.education[0].institution = payload;
data.education[0].photos[0].caption = bilingualPayload;
data.experience[0].role = bilingualPayload;
data.skills[0].title = bilingualPayload;
data.training[0].title = bilingualPayload;
data.projects[0].name = bilingualPayload;
data.gallery[0].title = bilingualPayload;
data.contacts[0].label = payload;
const poisonedMarkup = renderer.mainMarkup();
assert(!poisonedMarkup.includes(payload), 'A section rendered unescaped data');
assert(poisonedMarkup.includes(escape(payload)), 'Hostile text should remain readable as text');
console.log(`PASS: ${homeScripts.length + 1} homepage scripts; 2 HTML entries; ${data.careerTimeline.length} timeline items; URL/XSS guards; asset paths; hosting-header parity; privacy checks.`);
