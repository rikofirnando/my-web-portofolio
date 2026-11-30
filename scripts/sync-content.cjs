/* Refresh static content from assets/js/data/ using the portfolio renderer.
 * Run from any directory: node scripts/sync-content.cjs
 * No browser, dependencies, or runtime JavaScript changes are needed.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { loadPortfolio } = require('./render-static.cjs');
const { scripts, homeScripts, styles, getPolicy, getHeaders } = require('./config.cjs');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const { data, renderer, model, seo } = loadPortfolio();
model.validate(data);
const schema = seo.stringify(seo.person(data));
const headers = getHeaders(schema);
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const replace = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Static content target missing: ${pattern}`);
  return html.replace(pattern, () => value);
};
// Prepare both files before writing; preserve the existing head, shell, and scripts.
const outputs = ['index.html', '404.html'].map(name => {
  let html = read(name);
  const error = name === '404.html';
  const csp = getPolicy(schema, !error);
  const pageScripts = error ? scripts : homeScripts;
  // Replace head scripts only; the body/shell remains owned by the HTML file.
  html = html.replace(/\s*<script\b[\s\S]*?<\/script>/g, '');
  html = html.replace(/\s*<link rel="stylesheet" href="(?:styles|education)\.css">/g, '');
  html = html.replace(/\s*<link rel="stylesheet" href="\/?assets\/css\/[^\"]+">/g, '');
  html = html.replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/g, '');
  html = html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n    <meta http-equiv="Content-Security-Policy" content="${escape(csp)}">\n    <script defer src="assets/js/theme-init.js"></script>`);
  html = html.replace(/(href="https:\/\/fonts.googleapis.com[^\"]+")(?= rel="stylesheet")/g, '$1 crossorigin="anonymous"');
  html = html.replace(/\s*<\/head>/, `\n${styles.map(href => `    <link rel="stylesheet" href="${href}">`).join('\n')}\n${pageScripts.map(src => `    <script defer src="${src}"></script>`).join('\n')}\n  </head>`);
  html = html.replaceAll('assets/gallery/', 'assets/images/gallery/');
  // A hosting fallback can be served at /missing/deep/path, so its assets/home links
  // must resolve from the site root rather than from the unknown request directory.
  if (error) html = html.replace(/((?:src|href)=")(?=assets\/|index\.html)/g, '$1/');
  const title = error ? `${data.ui.errorPageTitle.id} / ${data.profile.name}` : data.site.title.id;
  const description = error ? data.ui.errorDescription.id : data.site.description.id;
  html = replace(html, /<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`);
  for (const [attribute, key, value] of [
    ['name', 'description', description],
    ['property', 'og:title', title],
    ['property', 'og:description', description]
  ]) {
    const pattern = new RegExp(`<meta ${attribute}="${key}" content="[^"]*">`);
    html = replace(html, pattern, `<meta ${attribute}="${key}" content="${escape(value)}">`);
  }
  html = html.replace(/<meta name="author" content="[^"]*">/,
    () => `<meta name="author" content="${escape(data.profile.name)}">`);
  const meta = (attribute,key,value) => {
    const pattern = new RegExp(`<meta ${attribute}="${key}" content="[^"]*">`);
    const tag = `<meta ${attribute}="${key}" content="${escape(value)}">`;
    html = pattern.test(html) ? html.replace(pattern, () => tag) : html.replace('</head>', () => `  ${tag}\n  </head>`);
  };
  meta('name','author',data.profile.name);
  meta('name','keywords',data.site.keywords?.id || 'Riko Firnando, QA Integrator, Quality Assurance, Manual Testing, Automation Testing, Tangerang');
  for (const [key,value] of Object.entries({ 'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':seo.person(data).image })) meta('name',key,value);
  for (const [key,value] of Object.entries({ 'og:type':'website','og:image':seo.person(data).image,'og:image:width':'1200','og:image:height':'630','og:image:alt':`${data.profile.name} — QA Integrator`,'og:locale':'id_ID' })) meta('property',key,value);
  html = html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${error ? '/' : ''}assets/images/favicon.svg" type="image/svg+xml">`);
  if (!error) {
    html = html.replace(/\s*<link rel="canonical"[^>]*>/g,'');
    html = html.replace('</head>', () => `  <link rel="canonical" href="${escape(seo.canonical(data))}">\n    <script type="application/ld+json" id="person-schema">${schema}</script>\n  </head>`);
    meta('property','og:url',seo.canonical(data));
  }
  html = replace(html, /(<a class="brand"[^>]*>)[\s\S]*?(<\/a>)/,
    html.match(/<a class="brand"[^>]*>/)[0] + escape(data.profile.name) + '</a>');
  html = replace(html, /<p id="copyright">[\s\S]*?<\/p>/,
    `<p id="copyright">© ${new Date().getFullYear()} ${escape(data.profile.name)}</p>`);
  html = replace(html, /<span id="footer-location">[\s\S]*?<\/span>/,
    `<span id="footer-location">${escape(data.profile.footer.id)}</span>`);
  if (!error) {
    html = replace(html, /<main id="main-content" tabindex="-1">[\s\S]*?<\/main>/,
      `<main id="main-content" tabindex="-1">\n    ${renderer.mainMarkup().replaceAll('</section>', '</section>\n    ')}\n  </main>`);
  }
  return [name, html];
});
for (const [name, html] of outputs) fs.writeFileSync(path.join(root, name), html);
fs.writeFileSync(path.join(root, 'assets/js/data/content.json'), model.safeJson(data) + '\n');
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(seo.canonical(data))}</loc></url></urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${new URL('sitemap.xml',seo.canonical(data)).href}\n`);
let admin = read('admin/index.html').replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/g,'');
admin = admin.replace(/(<meta name="viewport"[^>]*>)/, `$1\n  <meta http-equiv="Content-Security-Policy" content="${escape(getPolicy(schema))}">`);
fs.writeFileSync(path.join(root,'admin/index.html'),admin);
fs.writeFileSync(path.join(root, '_headers'), '/*\n' + Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`).join('\n') + '\n');
fs.writeFileSync(path.join(root, 'vercel.json'), JSON.stringify({ buildCommand: 'node scripts/build.cjs', outputDirectory: 'dist', headers: [{ source: '/(.*)', headers: Object.entries(headers).map(([key, value]) => ({ key, value })) }, {source:'/admin/(.*)',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'no-store'}]},{source:'/assets/documents/cv.pdf',headers:[{key:'Content-Disposition',value:'attachment; filename="riko-firnando-cv.pdf"'},{key:'Cache-Control',value:'no-cache, max-age=0, must-revalidate'}]}] }, null, 2) + '\n');
fs.appendFileSync(path.join(root,'_headers'),'\n/admin/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n\n/assets/documents/cv.pdf\n  Content-Disposition: attachment; filename="riko-firnando-cv.pdf"\n  Cache-Control: no-cache, max-age=0, must-revalidate\n');
console.log('Static HTML, asset paths and security headers synchronized from modular sources.');
