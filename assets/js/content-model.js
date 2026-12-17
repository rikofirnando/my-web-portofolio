/* Shared by the visual CMS and build tools. JSON data never becomes executable input. */
(() => {
  'use strict';
  const sections = {
    about: { title: 'Profil & Tentang', keys: ['sampleContent', 'cvUrl', 'cvAvailable', 'site', 'profile', 'about'], groups: ['profile', 'about', 'site'], labels: ['greeting', 'scrollExplore', 'ticker', 'viewProjects', 'downloadCv', 'cvUnavailable'] },
    education: { title: 'Pendidikan', keys: ['education', 'educationUi'], groups: ['education'], labels: ['imageFallback'] },
    experience: { title: 'Pengalaman', keys: ['experience', 'careerTimeline'], groups: ['experience'], labels: ['responsibilities', 'contributions', 'careerTimelineTitle', 'experienceDialogTitle', 'experienceClose'] },
    careerTimeline: { title: 'Career Timeline', groups: ['careerTimeline'] },
    skills: { title: 'Keahlian & Tools', keys: ['skills'], groups: ['skills'], labels: ['skillDialogTitle', 'viewTools', 'toolsTitle'] },
    training: { title: 'Pelatihan & Sertifikasi', keys: ['training', 'certifications', 'courses', 'workshops'], groups: ['training', 'certifications', 'courses', 'workshops'], labels: ['trainingDialogTitle', 'materials', 'technology', 'certifications', 'viewCertificate', 'courses', 'workshops', 'viewCourses', 'viewWorkshops', 'learningEmpty', 'modeOnline', 'modeOffline', 'modeHybrid'] },
    projects: { title: 'Proyek', keys: ['projects', 'previews'], groups: ['projects', 'previews'], labels: ['projectIntro', 'context', 'goal', 'contribution', 'result', 'role', 'details', 'closeDetails', 'demo', 'repository', 'documentation', 'sampleProject'] },
    gallery: { title: 'Galeri', keys: ['gallery'], groups: ['gallery'], labels: ['galleryTitle', 'galleryViewAll', 'galleryClose', 'galleryPhoto', 'galleryPrevious', 'galleryNext', 'galleryPreview', 'galleryIntro', 'galleryEmpty', 'galleryImageFallback'] },
    contact: { title: 'Kontak & Media Sosial', keys: ['contacts'], groups: ['contacts'], labels: ['contactIntro', 'contactMe', 'copy', 'copied', 'copyFailed', 'copying', 'contactSample'] },
    shared: { title: 'Teks Antarmuka', keys: [], groups: ['ui', 'educationUi'], labels: [] }
  };
  const dataSections = Object.keys(sections).filter(name => sections[name].keys);
  const clone = value => JSON.parse(JSON.stringify(value));
  const bilingual = (value = '') => ({ id: value, en: value });
  const learningModes = ['Online', 'Offline', 'Hybrid'];
  const courseProviders = ['Udemy', 'Coursera', 'Dicoding', 'LinkedIn Learning', 'IBM SkillsBuild', 'edX', 'Google Skillshop', 'Microsoft Learn'];
  const learningLabels = {
    viewCertificate: { id: 'Lihat Sertifikat', en: 'View Certificate' },
    courses: { id: 'Kursus', en: 'Courses' },
    workshops: { id: 'Workshop', en: 'Workshops' },
    viewCourses: { id: 'Lihat Daftar Kursus ({count})', en: 'View Courses ({count})' },
    viewWorkshops: { id: 'Lihat Daftar Workshop ({count})', en: 'View Workshops ({count})' },
    learningEmpty: { id: 'Daftar ini masih kosong.', en: 'This list is empty.' },
    ...Object.fromEntries(learningModes.map(mode => [`mode${mode}`, bilingual(mode)]))
  };
  const toolLabels = {
    viewTools: { id: 'Lihat Daftar IT Tools ({count})', en: 'View IT Tools List ({count})' },
    toolsTitle: { id: 'IT Tools', en: 'IT Tools' }
  };
  function newItem(group) {
    const id = `item-${crypto.randomUUID().slice(0, 8)}`;
    const description = { id: [], en: [] };
    const period = bilingual();
    const title = bilingual('Item baru');
    const photo = { id, image: '', caption: bilingual(), featured: true };
    return clone({
      experience: { id, company: '', role: bilingual('Jabatan baru'), period, description, responsibilities: { id: [], en: [] }, contributions: { id: [], en: [] } },
      careerTimeline: { role: bilingual(), company: '', period, experienceId: '' },
      education: { institution: 'Institusi baru', degree: bilingual(), major: bilingual(), period, description, photoGallery: true, photos: [] },
      skills: { title, items: { id: [], en: [] }, toolGroup: false },
      training: { title, provider: '', period, description, materials: { id: [], en: [] }, tags: [], certificateUrl: '' },
      certifications: { title, items: { id: [], en: [] }, certificateUrl: '' },
      courses: { title: bilingual(), period, mode: 'Online', provider: '', description: bilingual(), certificateUrl: '' },
      workshops: { title, provider: '', period, description, materials: { id: [], en: [] }, tags: [] },
      projects: { id, name: title, summary: bilingual(), role: bilingual(), tags: [], image: '', imageAlt: bilingual(), art: 'dashboard', links: { demo: '', repository: '', documentation: '' }, caseStudy: { context: bilingual(), goal: bilingual(), contribution: bilingual(), result: bilingual() } },
      gallery: { id, image: '', title, description: bilingual(), featured: true },
      contacts: { id, label: bilingual('Website'), url: '', enabled: true },
      about: { title, text: description }, photos: photo
    }[group] ?? '');
  }
  // Older repositories have no timeline IDs or independent learning collections.
  function upgrade(data) {
    if (Array.isArray(data.experience)) {
      const existing = new Set(data.experience.map(item => item.id));
      data.experience.forEach((item, index) => {
        if (item.id !== undefined) return;
        let id = `experience-${index + 1}`;
        while (existing.has(id)) id += '-legacy';
        item.id = id;
        existing.add(id);
      });
      if (!Object.hasOwn(data, 'careerTimeline')) data.careerTimeline = data.experience.map(item => ({
        role: clone(item.role), company: item.company, period: clone(item.period), experienceId: item.id
      }));
    }
    if (!Object.hasOwn(data, 'courses')) data.courses = [];
    if (!Object.hasOwn(data, 'workshops') && Array.isArray(data.training)) {
      const isWorkshop = item => /^workshop\b/i.test(item.title?.id || '');
      data.workshops = data.training.filter(isWorkshop);
      data.training = data.training.filter(item => !isWorkshop(item));
    }
    if (data.ui && typeof data.ui === 'object') {
      for (const [key, value] of Object.entries({ ...learningLabels, ...toolLabels })) if (!Object.hasOwn(data.ui, key)) data.ui[key] = clone(value);
    }
    return data;
  }
  const safeJson = value => JSON.stringify(value, null, 2).replace(/[<>&\u2028\u2029]/g, char => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
  function validate(data) {
    let nodes = 0;
    function visit(value, depth = 0) {
      if (++nodes > 30000 || depth > 14) throw Error('Konten terlalu besar atau terlalu dalam.');
      if (typeof value === 'string' && value.length > 50000) throw Error('Teks terlalu panjang.');
      if (Array.isArray(value) && value.length > 500) throw Error('Maksimal 500 item per daftar.');
      if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
        if (['__proto__', 'constructor', 'prototype'].includes(key)) throw Error('Nama properti tidak aman.');
        visit(child, depth + 1);
      }
      else if (value !== null && !['string', 'number', 'boolean'].includes(typeof value)) throw Error('Tipe data tidak valid.');
    }
    visit(data);
    upgrade(data);
    for (const key of ['experience', 'careerTimeline', 'education', 'skills', 'training', 'certifications', 'courses', 'workshops', 'projects', 'gallery', 'contacts', 'about']) if (!Array.isArray(data[key])) throw Error(`Daftar ${key} tidak valid.`);
    for (const key of ['profile', 'site', 'ui', 'educationUi', 'previews']) if (!data[key] || Array.isArray(data[key]) || typeof data[key] !== 'object') throw Error(`Objek ${key} tidak valid.`);
    const required = (value, label) => { if (typeof value !== 'string' || !value.trim()) throw Error(`${label} wajib diisi.`); };
    required(data.profile.name, 'Nama profil');
    for (const [group, key] of [['experience', 'role'], ['careerTimeline', 'role'], ['skills', 'title'], ['training', 'title'], ['courses', 'title'], ['workshops', 'title'], ['projects', 'name'], ['gallery', 'title'], ['certifications', 'title'], ['about', 'title']]) {
      for (const item of data[group]) for (const language of ['id', 'en']) required(item[key]?.[language], `${group}: ${key} ${language.toUpperCase()}`);
    }
    for (const item of data.education) required(item.institution, 'Institusi');
    for (const item of [...data.experience, ...data.careerTimeline]) { required(item.company,'Perusahaan'); for (const lang of ['id','en']) required(item.period?.[lang],`Periode ${lang.toUpperCase()}`); }
    for (const group of ['experience', 'gallery', 'projects', 'contacts']) {
      const ids = data[group].map(item => item.id);
      if (ids.some(id => typeof id !== 'string' || !/^[a-z0-9_-]+$/.test(id)) || new Set(ids).size !== ids.length) throw Error(`ID ${group} harus unik, huruf kecil, angka, - atau _.`);
    }
    const experienceIds = new Set(data.experience.map(item => item.id));
    for (const item of data.careerTimeline) if (item.experienceId !== '' && !experienceIds.has(item.experienceId)) throw Error('Pemetaan Career Timeline harus merujuk ke Pengalaman yang tersedia.');
    for (const item of data.courses) {
      required(item.provider, 'Platform kursus');
      if (!learningModes.includes(item.mode)) throw Error('Pilih mode belajar kursus.');
      for (const lang of ['id', 'en']) {
        required(item.period?.[lang], `Periode kursus ${lang.toUpperCase()}`);
        required(item.description?.[lang], `Deskripsi kursus ${lang.toUpperCase()}`);
      }
    }
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.profile.email)) throw Error('Email publik tidak valid.');
    if (data.cvAvailable && data.cvUrl !== 'assets/documents/cv.pdf') throw Error('CV aktif harus menggunakan assets/documents/cv.pdf.');
    for (const item of data.projects) if (!Object.hasOwn(data.previews, item.art)) throw Error('Jenis preview proyek tidak tersedia.');
    const stringList = value => Array.isArray(value) && value.every(item => typeof item === 'string');
    const localized = (value, list = false) => value && typeof value === 'object' && ['id','en'].every(lang => list ? stringList(value[lang]) : typeof value[lang] === 'string');
    for (const key of Object.keys({ ...learningLabels, ...toolLabels })) if (!localized(data.ui[key])) throw Error(`Teks antarmuka ${key} harus tersedia dalam ID dan EN.`);
    for (const [group, fields] of [['experience',['responsibilities','contributions']],['skills',['items']],['training',['materials']],['workshops',['materials']],['certifications',['items']]]) for (const item of data[group]) for (const key of fields) if (item[key] !== undefined && !localized(item[key],true)) throw Error(`${group}: ${key} harus berupa daftar ID dan EN.`);
    for (const item of data.education) if (item.photos !== undefined && !Array.isArray(item.photos)) throw Error('Daftar foto pendidikan tidak valid.');
    if (!localized(data.ui.nav,true) || data.ui.nav.id.length!==8 || data.ui.nav.en.length!==8 || !localized(data.ui.sections,true) || data.ui.sections.id.length!==7 || data.ui.sections.en.length!==7) throw Error('Navigasi harus berisi 8 label dan section 7 label untuk kedua bahasa.');
    const urls = [...data.contacts.filter(x => x.enabled !== false).map(x => x.url), ...data.projects.flatMap(x => Object.values(x.links || {})), data.site.url, data.site.image];
    for (const value of urls.filter(Boolean)) {
      if (typeof value !== 'string' || /[\u0000-\u0020<>"'\\]/.test(value)) throw Error('URL mengandung karakter yang tidak sah.');
      let parsed; try { parsed = new URL(value); } catch { throw Error('URL harus lengkap, diawali HTTPS atau mailto:.'); }
      if (!['https:', 'mailto:'].includes(parsed.protocol) || parsed.username || parsed.password) throw Error('Protokol atau kredensial URL tidak diizinkan.');
    }
    for (const item of [...data.training, ...data.certifications, ...data.courses]) {
      const value = item.certificateUrl;
      if (value === undefined || value === '') continue;
      let parsed;
      try { parsed = new URL(value); } catch { /* The validation error below identifies the field. */ }
      if (typeof value !== 'string' || /[\s<>"'\\\u0000-\u0020\u007f]/u.test(value) || parsed?.protocol !== 'https:' || parsed.username || parsed.password || !/^https:\/\//i.test(value)) throw Error('Link sertifikat harus berupa URL HTTPS lengkap tanpa kredensial.');
    }
    return data;
  }
  function serializeSection(name, model) {
    if (!sections[name]?.keys) throw Error('Section data tidak dikenal.');
    const payload = Object.fromEntries(sections[name].keys.map(key => [key, clone(model[key])]));
    if (name === 'about') delete payload.profile.email;
    const owned = new Set(Object.values(sections).flatMap(section => section.labels || []));
    const labels = Object.fromEntries(Object.entries(model.ui).filter(([key]) => name === 'shared' ? !owned.has(key) : sections[name].labels.includes(key)));
    let body = name === 'shared'
      ? "const bilingual = (id, en = id) => ({ id, en });\n  const bilingualList = bilingual;\n  const photo = id => ({ id, image: '', caption: bilingual('Dokumentasi foto belum tersedia', 'Education photo documentation pending'), featured: true });\n  window.PortfolioContent = { bilingual, bilingualList, photo };\n  window.PORTFOLIO_DATA = { ui: {} };\n  "
      : `Object.assign(window.PORTFOLIO_DATA, ${safeJson(payload)});\n  `;
    if (name === 'contact') body += `window.PORTFOLIO_DATA.profile.email = ${safeJson(model.profile.email)};\n  `;
    body += `Object.assign(window.PORTFOLIO_DATA.ui, ${safeJson(labels)});`;
    return `/* ${sections[name].title}: edited visually or manually. ID/EN content is JSON-escaped. */\n(() => {\n  'use strict';\n  ${body}\n})();\n`;
  }
  function visibleData(data) {
    const result = { ...data };
    for (const key of ['education','experience','careerTimeline','training','certifications','courses','workshops','skills','projects','gallery','contacts']) result[key] = (data[key] || []).filter(item => !item.hidden);
    return result;
  }
  const contentPath = 'assets/js/data/content.json';
  function serializeAll(model) {
    validate(model);
    const names = ['shared', ...dataSections.filter(name => name !== 'shared')];
    return new Map([...names.map(name => [`assets/js/data/${name}.js`, serializeSection(name, model)]), [contentPath, safeJson(model) + '\n']]);
  }
  function allowedPath(value) {
    return typeof value === 'string' && (/^assets\/js\/data\/(?:shared|about|education|experience|skills|training|projects|gallery|contact)\.js$/.test(value)
      || value === contentPath || value === 'assets/documents/cv.pdf'
      || /^assets\/images\/(?:profile|education|gallery|projects)\/[a-z0-9_-]+\.(?:webp|png|jpe?g)$/.test(value));
  }
  window.PortfolioContentModel = Object.freeze({ visibleData, sections, dataSections, clone, bilingual, newItem, safeJson, validate, serializeSection, serializeAll, allowedPath, contentPath, learningModes, courseProviders });
})();
