/* Semantic section markup. Every data string is escaped before HTML insertion. */
'use strict';
window.createPortfolioRenderer = ({ data, t, label, escape, safeUrl, icon, platformIcon, sections, navigationSections, staticFallback = false }) => {
  function avatar() {
    return `<svg viewBox="0 0 400 400" role="img" aria-label="${escape(data.profile.name)}"><path class="avatar-guide" d="M0 100h400M0 300h400M100 0v400M300 0v400"/><text class="avatar-initials" x="195" y="245" text-anchor="middle">${escape(data.profile.initials)}</text></svg>`;
  }
  function educationArt() {
    return `<svg class="education-art" viewBox="0 0 640 360" role="img" aria-label="${escape(label('imageFallback'))}"><path d="M0 300h640M60 60h520v240H60zM100 260V105l220-35 220 35v155M320 70v230M100 260l220 30 220-30"/><path class="art-accent" d="m140 135 140-22m-140 52 140-22m-140 52 100-16m-100 46 120-20m100-70 140 22m-140 8 140 22m-140 8 100 16m-100 14 120 20"/></svg>`;
  }
  function projectPreview(item) {
    const content = data.previews[item.art];
    const title = `<span class="preview-title">${escape(t(content.title))}</span>`;
    if (item.art === 'dashboard') return `<div class="preview preview-dashboard" aria-hidden="true"><div class="preview-top">${title}<span>${escape(t(content.tab))}</span></div><div class="preview-rows">${t(content.tasks).map((task, i) => `<div class="preview-task"><span class="task-check"></span><span>${escape(task)}</span><span class="task-state">${escape(t(content.states)[i])}</span></div>`).join('')}</div></div>`;
    if (item.art === 'catalog') {
      const silhouettes = ['<path d="M8 14h24v20a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8V14Zm24 4h4a7 7 0 0 1 0 14h-4M5 46h32"/>', '<path d="M8 18h28l3 30H5l3-30Zm7 0v-7a7 7 0 0 1 14 0v7"/>', '<path d="M15 4h14v9c0 6 9 12 9 23a14 14 0 0 1-28 0c0-11 9-17 9-23V4M15 8h14"/>'];
      return `<div class="preview preview-catalog" aria-hidden="true"><div class="preview-top">${title}<span>${escape(t(content.tab))}</span></div><div class="catalog-samples">${t(content.items).map((name, i) => `<div class="catalog-sample"><div class="catalog-swatch"><svg viewBox="0 0 44 52">${silhouettes[i]}</svg></div>${escape(name)}</div>`).join('')}</div></div>`;
    }
    if (item.art === 'notes') return `<div class="preview preview-notes" aria-hidden="true"><div class="note-index">${t(content.tabs).map(text => `<span>${escape(text)}</span>`).join('')}</div><div class="note-page">${title}<p>${escape(t(content.text))}</p><div class="note-code">&lt;main&gt;…&lt;/main&gt;</div></div></div>`;
    return `<div class="preview preview-components" aria-hidden="true"><div class="preview-top">${title}<span>${escape(t(content.tab))}</span></div><div class="component-samples">${t(content.buttons).map(text => `<span class="sample-control">${escape(text)}</span>`).join('')}</div><div class="sample-colors"><span></span><span></span><span></span><div class="sample-type">Aa Bb</div></div></div>`;
  }
  function media(path, alt, fallback, kind, eager = false) {
    const src = safeUrl(path, true);
    const dimensions = kind === 'portrait' ? [800, 800] : kind === 'education' ? [960, 540] : [960, 600];
    return src ? `<img src="${escape(src)}" alt="${escape(alt || data.profile.name)}" width="${dimensions[0]}" height="${dimensions[1]}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>` : fallback;
  }
  function tags(items) { return `<ul class="tags">${t(items).map(item => `<li class="tag">${escape(item)}</li>`).join('')}</ul>`; }
  function descriptionPoints(value) {
    const content = t(value);
    return (Array.isArray(content) ? content : [content])
      .filter(point => typeof point === 'string' && point.trim())
      .flatMap(point => point.trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/u));
  }
  function textBlock(value, className = 'description') {
    const points = descriptionPoints(value);
    return points.length ? `<ul class="${className} description-list">${points.map(point => `<li>${escape(point)}</li>`).join('')}</ul>` : '';
  }
  function detailList(title, items) {
    const values = t(items);
    return values?.length ? `<div class="entry-detail"><h4>${escape(title)}</h4><ul>${values.map(item => `<li>${escape(item)}</li>`).join('')}</ul></div>` : '';
  }
  function skillItems(item) {
    const values = t(item.items) || [];
    return isTool(item) ? values.flatMap(value => value.split(/;\s*|,\s*/).map(part => part.trim().replace(/\.$/, '')).filter(Boolean)) : values;
  }
  const isTool = item => item.type === 'tool' || (item.type !== 'skill' && Boolean(item.toolGroup));
  function cardPreview(points) {
    return `<ul class="detail-card-preview">${points.slice(0, 2).map(point => `<li>${escape(point)}</li>`).join('')}</ul>`;
  }
  const gallery = window.createPortfolioGallery?.({ data, t, label, escape, safeUrl, icon });
  const educationPhotos = window.createEducationPhotos?.({ data, t, escape, safeUrl, icon, staticFallback });
  function navMarkup() { return navigationSections.map((id, i) => `<a href="#${id}"${i === 0 ? ' aria-current="location"' : ''}>${escape(id === 'galeri' ? label('galleryTitle') : t(data.ui.nav)[sections.indexOf(id)])}</a>`).join('') + '<a href="https://blog.learnwithriko.my.id">Blog</a>'; }
  function heading(index) { return `<div class="section-heading"><span class="section-number" aria-hidden="true">${String(index).padStart(2, '0')}</span><h2 id="heading-${sections[index]}">${escape(t(data.ui.sections)[index - 1])}</h2></div>`; }
  // Use the CMS order and keep the full collections available to the dialogs and timeline.
  const homeCardLimit = 10;
  const archiveSections = { experience: 'pengalaman', training: 'pelatihan' };
  function archiveHeading(group) {
    return `${t(data.ui.nav)[sections.indexOf(archiveSections[group])]} (${data[group].length})`;
  }
  const remainingCount = group => Math.max(0, data[group].length - homeCardLimit);
  function countedLabel(key, count) {
    const caption = label(key);
    return escape(caption.includes('{count}') ? caption.replace('{count}', count) : `${caption} (${count})`);
  }
  function remainingLink(group, key) {
    const count = remainingCount(group);
    return count > 0
      ? `<a class="button secondary" href="${group}.html">${countedLabel(key, count)}${icon('arrow')}</a>`
      : '';
  }
  function archiveCards(group, showAll) {
    const offset = showAll ? 0 : homeCardLimit;
    const items = data[group].slice(offset);
    if (!items.length) return `<p>${escape(label('learningEmpty'))}</p>`;
    const grid = group === 'experience' ? experienceGrid : trainingGrid;
    return grid(items, offset);
  }
  function archiveMarkup(group, showAll = false) {
    const remaining = countedLabel('archiveRemaining', remainingCount(group));
    const all = countedLabel('archiveAll', data[group].length);
    return `<section class="section" aria-labelledby="archive-heading"><div class="container"><div class="archive-heading"><a class="button secondary archive-back" href="index.html#${group}">${icon('arrow')}${escape(label('home'))}</a><h1 id="archive-heading">${escape(archiveHeading(group))}</h1><div class="archive-views" role="group" aria-labelledby="archive-heading"><button type="button" class="button secondary" data-archive-view="remaining" aria-controls="archive-cards" aria-pressed="${!showAll}">${remaining}</button><button type="button" class="button secondary" data-archive-view="all" aria-controls="archive-cards" aria-pressed="${showAll}">${all}</button></div></div><div id="archive-cards">${archiveCards(group, showAll)}</div></div></section>`;
  }
  function section(index, content, className = '', split = true, intro = '') {
    const alias = index === 3 ? 'experience' : index === 5 ? 'training' : '';
    return `<section id="${sections[index]}" class="section ${className}" aria-labelledby="heading-${sections[index]}" tabindex="-1">${alias ? `<span id="${alias}" class="section-alias" aria-hidden="true"></span>` : ''}<div class="container${split ? ' section-split' : ''}">${split ? heading(index) + content : `<div class="section-lead">${heading(index)}${intro ? `<p class="section-intro">${escape(intro)}</p>` : ''}</div>${content}`}</div></section>`;
  }
  function entryTop(title, organization, period) { return `<div class="entry-top"><div><h3>${escape(t(title))}</h3>${organization ? `<p class="organization">${escape(organization)}</p>` : ''}</div><p class="meta">${escape(t(period))}</p></div>`; }
  function certificateLink(item) {
    const href = safeUrl(item.certificateUrl);
    return /^https:\/\//i.test(href) ? `<a class="certificate-link" href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(label('viewCertificate'))}${icon('external')}</a>` : '';
  }
  function detailTrigger(key, title, className = 'detail-card-trigger') {
    return `<button class="${className}" type="button" data-detail-open="${key}" aria-label="${escape(`${title}. ${label('experienceHint')}`)}" aria-haspopup="dialog" aria-controls="content-dialog">${escape(label('experienceHint'))}${icon('arrow')}</button>`;
  }
  function credentialBody(item, kind, modal = false) {
    if (kind === 'certification') return `<h3>${escape(t(item.title))}</h3>${tags(item.items)}${certificateLink(item)}`;
    if (kind === 'courses') {
      return `${entryTop(item.title, '', item.period)}${tags([label(`mode${item.mode}`), item.provider])}${textBlock(item.description)}${certificateLink(item)}`;
    }
    const topics = modal ? detailList(label('technology'), item.tags) : tags(item.tags || []);
    return `${entryTop(item.title, item.provider, item.period)}${textBlock(item.description)}${detailList(label('materials'), item.materials)}${topics}${certificateLink(item)}`;
  }
  function learningCollection(kind) {
    return data[kind].length
      ? `<ol class="learning-list" role="list">${data[kind].map(item => `<li><article>${credentialBody(item, kind)}</article></li>`).join('')}</ol>`
      : `<p>${escape(label('learningEmpty'))}</p>`;
  }
  function learningCaption(kind) {
    return countedLabel(kind === 'courses' ? 'viewCourses' : 'viewWorkshops', data[kind].length);
  }
  function trainingGrid(items, offset = 0) {
    return `<div class="training-grid">${items.map((item, index) => {
      const certificate = certificateLink(item);
      return `<article class="detail-card training-card"><div class="detail-card-summary"><h3>${escape(t(item.title))}</h3><p class="detail-card-provider">${escape(item.provider)}</p><p class="meta">${escape(t(item.period))}</p>${cardPreview([...descriptionPoints(item.description), ...(t(item.materials) || [])])}<div class="training-card-actions">${detailTrigger(`training-${index + offset}`, `${t(item.title)} — ${item.provider}`)}${certificate}</div></div><div class="detail-card-static">${credentialBody(item, 'training')}</div></article>`;
    }).join('')}</div>`;
  }
  function trainingMarkup() {
    const certifications = data.certifications.map((item, index) => `<article class="skill-card"><h4>${escape(t(item.title))}</h4>${tags(item.items)}<div class="training-card-actions">${detailTrigger(`certification-${index}`, t(item.title), 'certification-trigger')}${certificateLink(item)}</div></article>`).join('');
    const kinds = ['courses', 'workshops'];
    const triggers = kinds.map(kind => `<button class="button secondary" type="button" data-detail-open="${kind}" aria-haspopup="dialog" aria-controls="content-dialog">${learningCaption(kind)}${icon('arrow')}</button>`).join('');
    const fallback = staticFallback ? `<noscript>${kinds.map(kind => `<details class="case-details learning-fallback"><summary>${learningCaption(kind)}${icon('plus')}</summary>${learningCollection(kind)}</details>`).join('')}</noscript>` : '';
    const remainingTraining = remainingLink('training', 'viewRemainingTraining');
    return `<div>${trainingGrid(data.training.slice(0, homeCardLimit))}<div class="certifications"><h3>${escape(label('certifications'))}</h3><div class="skills-grid">${certifications}</div></div><div class="learning-triggers" data-remaining-slot="training">${remainingTraining}${triggers}</div>${fallback}</div>`;
  }
  function evidence(item) {
    return ['demo', 'repository', 'documentation'].map(key => {
      const href = safeUrl(item.links[key]);
      return href ? `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(label(key))}${icon('external')}</a>` : `<button type="button" data-unavailable>${escape(label(key))}${icon('external')}</button>`;
    }).join('');
  }
  function scrollBadge() {
    return `<a class="scroll-badge" href="#tentang" aria-label="${escape(label('scrollExplore'))}"><svg class="scroll-ring" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="scroll-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs><text><textPath href="#scroll-circle" textLength="276">SCROLL DOWN • EXPLORE MORE • </textPath></text></svg><svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6"/></svg></a>`;
  }
  function tickerMarkup() {
    const items = t(data.ui.ticker).map(text => `<span>${escape(text)}<span class="ticker-star">✦</span></span>`).join('');
    return `<div class="hero-ticker"><div class="ticker-track"><div class="ticker-group">${items}</div><div class="ticker-group" aria-hidden="true">${items}</div></div></div>`;
  }
  function experienceGrid(items, offset = 0) {
    return `<div class="experience-grid">${items.map((item, index) => {
      const preview = [...descriptionPoints(item.description), ...(t(item.responsibilities) || []), ...(t(item.contributions) || [])].slice(0, 2);
      return `<article class="experience-card"><div class="experience-card-summary"><h3 class="experience-card-role">${escape(t(item.role))}</h3><p class="experience-card-company">${escape(item.company)}</p><p class="experience-card-period">${escape(t(item.period))}</p><ul class="experience-card-preview">${preview.map(point => `<li>${escape(point)}</li>`).join('')}</ul><button class="experience-card-trigger" type="button" data-experience-open="${index + offset}" aria-label="${escape(`${t(item.role)} — ${item.company}. ${label('experienceHint')}`)}" aria-haspopup="dialog" aria-controls="experience-dialog"><span class="experience-card-hint">${escape(label('experienceHint'))}${icon('arrow')}</span></button></div><div class="experience-static">${entryTop(item.role, item.company, item.period)}${textBlock(item.description)}${detailList(label('responsibilities'), item.responsibilities)}${detailList(label('contributions'), item.contributions)}</div></article>`;
    }).join('')}</div>`;
  }
  function mainMarkup() {
    const cvUrl = data.cvAvailable === true ? safeUrl(data.cvUrl, true) : '';
    const cvButton = cvUrl ? `<a class="button tertiary download-cv" href="${escape(cvUrl)}" download>${icon('download')}${escape(label('downloadCv'))}</a>` : `<button class="button tertiary download-cv" type="button" data-cv-unavailable>${icon('download')}${escape(label('downloadCv'))}</button>`;
    const hero = `<section id="beranda" class="hero" aria-labelledby="hero-name" tabindex="-1"><div class="container hero-layout"><div class="hero-content"><p class="greeting-badge">${escape(label('greeting').replace('{name}', data.profile.name))}</p><h1 id="hero-name" class="hero-name-layout"><span class="hero-academic-name">${escape(t(data.profile.academicName))}</span><span class="hero-credentials">${escape(t(data.profile.credentials))}</span></h1><p class="hero-role">${escape(t(data.profile.role))}</p><p class="hero-bio">${escape(t(data.profile.bio))}</p><div class="hero-actions"><a class="button primary" href="#proyek">${escape(label('viewProjects'))}${icon('arrow')}</a><a class="button secondary" href="#kontak">${escape(label('contactMe'))}</a>${cvButton}</div></div><figure class="portrait"><div class="portrait-stage"><div class="portrait-frame" data-media="portrait">${media(data.profile.photo, t(data.profile.photoAlt), avatar(), 'portrait', true)}</div>${scrollBadge()}</div><figcaption><span>${escape(t(data.profile.photoCaption))}</span><span>${escape(t(data.profile.location))}</span></figcaption></figure></div>${tickerMarkup()}</section>`;
    const about = section(1, `<div class="about-list">${data.about.map(item => `<article class="about-item"><h3>${escape(t(item.title))}</h3>${textBlock(item.text)}${item.items ? tags(item.items) : ''}</article>`).join('')}</div>`);
    const education = section(2, `<div>${data.education.map(item => `<article class="education-entry"><h3>${escape(item.institution)}</h3><p class="education-degree">${escape(t(item.degree))} / ${escape(t(item.major))}</p><p class="meta">${escape(t(item.period))}</p>${textBlock(item.description)}${item.photoGallery && item.photos?.length ? educationPhotos?.markup(item) || '' : ''}</article>`).join('')}</div>`, 'education-section');
    const list = items => `<ul>${t(items).map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
    const remainingExperience = remainingLink('experience', 'viewRemainingExperience');
    const experience = section(3, `<div class="experience-content">${experienceGrid(data.experience.slice(0, homeCardLimit))}<div class="experience-actions" data-remaining-slot="experience">${remainingExperience}</div>${window.renderCareerTimeline({ data, t, label, escape, icon })}</div>`);
    const toolCount = data.skills.filter(isTool).length;
    const skillCards = data.skills.map((item, index) => ({ item, index })).filter(({ item }) => !isTool(item));
    const toolButton = `<button class="button secondary" type="button" data-detail-open="tools" aria-label="${countedLabel('viewTools', toolCount)}" aria-expanded="false" aria-haspopup="dialog" aria-controls="content-dialog">${countedLabel('viewTools', toolCount)}${icon('arrow')}</button>`;
    const skills = section(4, `<div class="skills-grid">${skillCards.map(({ item, index }) => `<article class="detail-card skill-detail-card"><div class="detail-card-summary"><h3>${escape(t(item.title))}</h3>${cardPreview(skillItems(item))}<button class="detail-card-trigger" type="button" data-detail-open="skill-${index}" aria-label="${escape(`${t(item.title)}. ${label('experienceHint')}`)}" aria-haspopup="dialog" aria-controls="content-dialog">${escape(label('experienceHint'))}${icon('arrow')}</button></div><div class="detail-card-static"><h3>${escape(t(item.title))}</h3><ul class="description-list">${skillItems(item).map(point => `<li>${escape(point)}</li>`).join('')}</ul></div></article>`).join('')}</div><div class="learning-triggers skill-tools-trigger">${toolButton}</div>`, 'skills-section', false);
    const training = section(5, trainingMarkup());
    const projects = section(6, `<div class="projects-grid">${data.projects.map((item, index) => `<article class="project-card" id="project-${escape(item.id)}"><div class="project-media" data-media="${escape(item.id)}" role="img" aria-label="${escape(t(item.imageAlt) || t(item.name))}">${media(item.image, t(item.imageAlt) || t(item.name), projectPreview(item), 'project')}</div><div class="project-body"><div class="project-title-row"><h3>${escape(t(item.name))}</h3><span>${String(index + 1).padStart(2, '0')}</span></div>${textBlock(item.summary, 'project-summary')}<p class="project-role"><strong>${escape(label('role'))}:</strong> ${escape(t(item.role))}</p>${tags(item.tags)}<details class="case-details" id="case-${escape(item.id)}"><summary aria-controls="panel-${escape(item.id)}"><span>${escape(label('details'))}</span>${icon('plus')}</summary><div class="case-panel" id="panel-${escape(item.id)}">${Object.entries(item.caseStudy).map(([key, value]) => `<div><h4>${escape(label(key))}</h4>${textBlock(value)}</div>`).join('')}<div class="evidence-links">${evidence(item)}</div></div></details></div></article>`).join('')}</div>`, 'projects-section', false, label('projectIntro'));
    const contact = section(7, `<div class="contact-grid">${data.contacts.filter(item => item.enabled !== false).map(item => { const href = safeUrl(item.id === 'email' ? `mailto:${data.profile.email}` : item.url); return href ? `<a class="contact-link" aria-label="${escape(t(item.label))}" title="${escape(t(item.label))}" href="${escape(href)}"${item.id !== 'email' ? ' target="_blank" rel="noopener noreferrer"' : ''}>${platformIcon(item.id)}</a>` : `<button class="contact-link" aria-label="${escape(t(item.label))}" title="${escape(t(item.label))}" type="button" data-unavailable>${platformIcon(item.id)}</button>`; }).join('')}</div>${!data.contacts.some(item => item.id === 'email' && item.enabled !== false) ? '' : `<div class="email-block"><a class="email-address" href="mailto:${escape(data.profile.email)}">${escape(data.profile.email)}</a><button type="button" class="button secondary copy-button" id="copy-email">${icon('copy')}<span>${escape(label('copy'))}</span></button></div><p id="copy-status" class="inline-status" role="status" aria-live="polite" aria-atomic="true"></p>`}${data.sampleContent ? `<p class="sample-notice">${escape(label('sample'))} ${escape(label('contactSample'))}</p>` : ''}`, 'contact-section', false, label('contactIntro'));
    const latestPosts = '<section id="latest-posts" class="section latest-posts-section" aria-labelledby="latest-posts-heading" hidden>' +
      '<div class="container"><div class="latest-posts-header"><h2 id="latest-posts-heading">Tulisan Terbaru</h2>' +
      '<a class="button secondary" href="https://blog.learnwithriko.my.id"><span class="latest-posts-all-label">Lihat Semua Tulisan</span>' +
      '<span aria-hidden="true">→</span></a></div><div class="latest-posts-grid"></div></div></section>';
    return hero + about + education + experience + skills + training + projects + (gallery?.markup() || '') + latestPosts + contact;
  }

  return { mainMarkup, archiveMarkup, archiveCards, archiveHeading, navMarkup, avatar, educationArt, projectPreview, credentialBody, learningCollection, textBlock, detailList, skillItems, gallery, educationPhotos };
};
