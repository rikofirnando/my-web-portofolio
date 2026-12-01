'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { dataScripts } = require('./config.cjs');
const root = path.resolve(__dirname, '..');
function loadPortfolio() {
  const sandbox = { window: {}, URL };
  const load = name => vm.runInNewContext(fs.readFileSync(path.join(root, name), 'utf8'), sandbox, { filename: name, timeout: 1000 });
  for (const name of [...dataScripts, 'assets/js/security.js', 'assets/js/icons.js', 'assets/js/content-model.js', 'assets/js/seo.js', 'assets/js/ui/gallery.js', 'assets/js/ui/education.js', 'assets/js/timeline.js', 'assets/js/render.js']) load(name);
  const { window } = sandbox;
  const data = window.PORTFOLIO_DATA;
  const visible = window.PortfolioContentModel.visibleData(data);
  const t = value => value && typeof value === 'object' && !Array.isArray(value) && 'id' in value ? value.id : value;
  const sections = ['beranda', 'tentang', 'pendidikan', 'pengalaman', 'keahlian', 'pelatihan', 'proyek', 'kontak'];
  const renderer = window.createPortfolioRenderer({ data: visible, t, label: key => t(data.ui[key]), ...window.PortfolioSecurity, ...window.PortfolioIcons, sections, navigationSections: [...sections.slice(0, -1), 'galeri', 'kontak'], staticFallback: true });
  return { data, renderer, escape: window.PortfolioSecurity.escape, model: window.PortfolioContentModel, seo: window.PortfolioSEO };
}
module.exports = { loadPortfolio };
