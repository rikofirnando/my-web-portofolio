'use strict';
const dataScripts = ['shared', 'about', 'education', 'experience', 'skills', 'training', 'projects', 'gallery', 'contact'].map(name => `assets/js/data/${name}.js`);
const scripts = [...dataScripts, 'assets/js/content-model.js', 'assets/js/security.js', 'assets/js/icons.js', 'assets/js/seo.js', 'assets/js/ui/slider.js', 'assets/js/ui/gallery.js', 'assets/js/ui/education.js', 'assets/js/timeline.js', 'assets/js/render.js', 'assets/js/ui/details.js', 'assets/js/ui/motion.js', 'assets/js/main.js'];
const blogOrigin = 'https://blog.learnwithriko.my.id';
const homeScripts = [...scripts.slice(0, -1), 'assets/js/ui/visitor-stats.js', 'assets/js/latest-posts.js', scripts.at(-1)];
const archivePages = ['experience', 'training'];
const publicPages = ['index.html', '404.html', ...archivePages.map(group => `${group}.html`)];
const styles = ['assets/css/styles.css', 'assets/css/education.css'];
const csp = "default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self' https://fonts.googleapis.com; style-src-attr 'none'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' blob: https://api.github.com; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const headers = {
  'Content-Security-Policy': `${csp}; frame-ancestors 'none'`,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
function getPolicy(schema = '', visitors = false, blog = false) {
  let policy = visitors ? csp.replace("connect-src 'self' blob: https://api.github.com", "connect-src 'self' blob: https://api.github.com https://www.stats4u.net https://api.counterapi.dev https://ipwho.is https://ipapi.co https://freeipapi.com") : csp;
  if (blog) policy = policy.replace('img-src ', `img-src ${blogOrigin} `).replace('connect-src ', `connect-src ${blogOrigin} `);
  return schema ? policy.replace("script-src 'self'", `script-src 'self' 'sha256-${require('node:crypto').createHash('sha256').update(schema).digest('base64')}'`) : policy;
}
const getHeaders = (schema = '') => ({ ...headers, 'Content-Security-Policy': `${getPolicy(schema, true, true)}; frame-ancestors 'none'` });
const adminFiles = ['admin/index.html', 'assets/css/admin.css', 'assets/js/admin/ui.js', 'assets/js/admin/skills-tools.js', 'assets/js/admin.js', 'assets/js/admin-reorder.js', 'assets/js/admin-repository.js', 'assets/js/content-model.js', 'assets/js/data/content.json'];
module.exports = { dataScripts, scripts, homeScripts, archivePages, publicPages, styles, csp, headers, getPolicy, getHeaders, adminFiles };
