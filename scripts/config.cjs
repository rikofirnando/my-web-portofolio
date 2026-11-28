'use strict';
const dataScripts = ['shared', 'about', 'education', 'experience', 'skills', 'training', 'projects', 'gallery', 'contact'].map(name => `assets/js/data/${name}.js`);
const scripts = [...dataScripts, 'assets/js/security.js', 'assets/js/icons.js', 'assets/js/seo.js', 'assets/js/ui/slider.js', 'assets/js/ui/gallery.js', 'assets/js/ui/education.js', 'assets/js/timeline.js', 'assets/js/render.js', 'assets/js/ui/details.js', 'assets/js/ui/motion.js', 'assets/js/main.js'];
const styles = ['assets/css/styles.css', 'assets/css/education.css'];
const csp = "default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self' https://fonts.googleapis.com; style-src-attr 'none'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const headers = {
  'Content-Security-Policy': `${csp}; frame-ancestors 'none'`,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
const getPolicy = (schema = '') => schema ? csp.replace("script-src 'self'", `script-src 'self' 'sha256-${require('node:crypto').createHash('sha256').update(schema).digest('base64')}'`) : csp;
const getHeaders = (schema = '') => ({ ...headers, 'Content-Security-Policy': `${getPolicy(schema)}; frame-ancestors 'none'` });
const adminFiles = ['admin/index.html', 'assets/css/admin.css', 'assets/js/admin.js', 'assets/js/admin-repository.js', 'assets/js/content-model.js', 'assets/js/data/content.json'];
module.exports = { dataScripts, scripts, styles, csp, headers, getPolicy, getHeaders, adminFiles };
