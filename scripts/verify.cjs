/* Dependency-free checks for public content, URL handling, headers and asset paths. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { scripts, homeScripts, archivePages, publicPages, styles, getPolicy, getHeaders, adminFiles } = require('./config.cjs');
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
for (const name of publicPages) {
  const html = read(name);
  const home = name === 'index.html';
  const error = name === '404.html';
  const pageScripts = home ? homeScripts : scripts;
  const csp = getPolicy(schema, !error, home);
  assert(fs.existsSync(path.join(root, 'dist', name)), `${name}: page missing from dist`);
  assert(!/<script\b(?![^>]*(?:\bsrc=|type="application\/ld\+json"))[^>]*>/i.test(html), `${name}: executable inline script`);
  assert(html.includes(escape(csp)), `${name}: CSP mismatch`);
  assert.equal((html.match(/<script\b/g) || []).length, pageScripts.length + 1 + (error ? 0 : 1), `${name}: duplicate scripts`);
  for (const tag of html.matchAll(/<script\b[^>]*src=[^>]*>/g)) assert(/\bdefer\b/.test(tag[0]), `${name}: script without defer`);
  assert.equal((html.match(/href="\/?assets\/css\//g) || []).length, styles.length, `${name}: duplicate styles`);
  for (const file of ['assets/js/theme-init.js', ...pageScripts, ...styles]) assert(html.includes(`"${error ? '/' : ''}${file}"`), `${name}: missing ${file}`);
  for (const id of ['visitor-stats', 'reading-progress', 'latest-posts']) assert.equal(html.includes(`id="${id}"`), home);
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
const [hostedHeaderRule] = JSON.parse(read('vercel.json')).headers;
assert.equal(hostedHeaderRule.source, '/(.*)');
assert(read('_headers').startsWith('/*\n'));
for (const [key, value] of Object.entries(headers)) {
  assert(hostedHeaderRule.headers.some(h => h.key === key && h.value === value));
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
const blogSnapshot = 'assets/data/latest-posts.json';
const { origin: blogOrigin, validatePosts } = require('../assets/js/latest-posts.js');
assert.equal(read('dist/' + blogSnapshot), read(blogSnapshot), 'Blog snapshot must be published');
assert.deepEqual(validatePosts(JSON.parse(read(blogSnapshot))), JSON.parse(read(blogSnapshot)));
assert.equal((read('index.html').match(new RegExp('href="' + blogOrigin.replaceAll('.', '\\.') + '"', 'g')) || []).length, 4,
  'Expected desktop, mobile, footer, and section links to Blog');
assert(getPolicy(schema, true, true).includes('connect-src ' + blogOrigin));
assert(!getPolicy(schema).includes(blogOrigin), 'CMS policy should stay scoped to its existing services');
const markup = renderer.mainMarkup();
for (const group of archivePages) {
  const cards = group === 'experience' ? /class="experience-card"/g : /class="detail-card training-card"/g;
  const detailIndices = group === 'experience' ? /data-experience-open="(\d+)"/g : /data-detail-open="training-(\d+)"/g;
  const linkKey = group === 'experience' ? 'viewRemainingExperience' : 'viewRemainingTraining';
  const expected = data[group].filter(item => !item.hidden).length;
  const firstPage = Math.min(expected, 10);
  const remaining = expected - firstPage;
  const archiveHtml = read(`${group}.html`);
  const allMarkup = renderer.archiveMarkup(group, true);
  const url = new URL(`${group}.html`, seo.canonical(data)).href;
  assert.equal(read(`dist/${group}.html`), archiveHtml, `${group}: deployment copy mismatch`);
  assert(archiveHtml.includes(renderer.archiveMarkup(group)), `${group}: stale static archive`);
  assert.equal((archiveHtml.match(cards) || []).length, remaining, `${group}: default remaining card count`);
  assert.equal((allMarkup.match(cards) || []).length, expected, `${group}: all card count`);
  assert.deepEqual([...archiveHtml.matchAll(detailIndices)].map(match => Number(match[1])),
    Array.from({ length: remaining }, (_, i) => firstPage + i), `${group}: remaining modal indices`);
  assert.deepEqual([...allMarkup.matchAll(detailIndices)].map(match => Number(match[1])),
    Array.from({ length: expected }, (_, i) => i), `${group}: all modal indices`);
  const caption = data.ui[linkKey].id;
  const linkCaption = caption.includes('{count}') ? caption.replace('{count}', remaining) : `${caption} (${remaining})`;
  for (const home of [markup, read('index.html'), read('dist/index.html')]) {
    assert.equal((home.match(cards) || []).length, firstPage, `${group}: home card count`);
    const slot = home.match(new RegExp(`data-remaining-slot="${group}">([\\s\\S]*?)</div>`))?.[1];
    assert.notEqual(slot, undefined, `${group}: missing homepage action slot`);
    assert.equal(slot.includes(`href="${group}.html"`), remaining > 0, `${group}: remaining link visibility`);
    if (remaining > 0) assert(slot.includes(`href="${group}.html">${escape(linkCaption)}`), `${group}: remaining count on link`);
  }
  assert(archiveHtml.includes(`href="index.html#${group}"`) && markup.includes(`id="${group}" class="section-alias"`));
  assert(archiveHtml.includes(`rel="canonical" href="${escape(url)}"`));
  assert(read('sitemap.xml').includes(`<loc>${escape(url)}</loc>`));
}
assert.equal((markup.match(/class="career-timeline-item"/g) || []).length, data.careerTimeline.filter(item => !item.hidden).length);
for (const [index, item] of data.experience.filter(item => !item.hidden).entries()) {
  if (index >= 10 && data.careerTimeline.some(entry => !entry.hidden && entry.experienceId === item.id)) {
    assert(markup.includes(`class="career-timeline-trigger" type="button" data-experience-open="${index}"`));
  }
}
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
console.log(`PASS: ${homeScripts.length + 1} homepage scripts; ${publicPages.length} HTML entries; home card limits, remaining/all archives and timeline links; URL/XSS guards; asset paths; hosting-header parity; privacy checks.`);
