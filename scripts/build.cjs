/* Allowlisted deployment: never publish raw profiles, legacy scripts or browser caches. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { homeScripts, publicPages, styles, adminFiles } = require('./config.cjs');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
// Refuse unexpected/stale files rather than deleting anything without permission.
const allowed = new Set([...publicPages, '_headers', 'sitemap.xml', 'robots.txt', 'assets/js/theme-init.js', 'assets/data/latest-posts.json', ...homeScripts, ...styles, ...adminFiles]);
if (fs.existsSync(path.join(root,'assets/documents/cv.pdf'))) allowed.add('assets/documents/cv.pdf');
function images(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isSymbolicLink()) throw Error(`Symlink cannot be published: ${relative}`);
    if (entry.isDirectory()) images(relative);
    else if (/\.(?:svg|png|jpe?g|gif|webp|avif|ico)$/i.test(entry.name)) allowed.add(relative);
  }
}
images('assets/images');
function checkOutput(dir, prefix = '') {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isSymbolicLink()) throw Error(`Unexpected symlink in dist: ${relative}`);
    if (entry.isDirectory()) checkOutput(path.join(dir, entry.name), relative + '/');
    else if (!allowed.has(relative)) throw Error(`Stale/unexpected deployment file: ${relative}. Review it before removing manually.`);
  }
}
checkOutput(output);
require('./sync-content.cjs');
for (const relative of allowed) {
  const input = path.join(root, relative);
  if (fs.lstatSync(input).isSymbolicLink()) throw Error(`Symlink cannot be published: ${relative}`);
  const target = path.join(output, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(input, target);
}
console.log(`Prepared ${allowed.size} public files in dist. No files deleted.`);
