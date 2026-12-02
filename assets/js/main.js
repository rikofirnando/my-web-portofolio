/* Portfolio UI orchestration: theme, language, navigation and delegated events.
 * Edit public content in assets/js/data/. */
(() => {
  'use strict';
  const data = window.PORTFOLIO_DATA && window.PortfolioContentModel.visibleData(window.PORTFOLIO_DATA);
  if (!data) return;
  const learningFields = {
    training: ['title', 'period', 'description', 'materials'],
    certifications: ['title', 'items'],
    courses: ['title', 'period', 'description'],
    workshops: ['title', 'period', 'description', 'materials']
  };
  const hasText = value => typeof value === 'string' && Boolean(value.trim());
  const hasTranslation = value => Array.isArray(value) ? value.some(hasText) : hasText(value);
  const asList = value => Array.isArray(value) ? value : hasText(value) ? [value] : [];
  // Counts and details use the same visible collections, in their saved order.
  for (const [group, fields] of Object.entries(learningFields)) {
    data[group] = data[group].map(item => {
      const normalized = { ...item };
      for (const field of fields) {
        const value = item[field];
        const { id, en } = value && typeof value === 'object' && !Array.isArray(value)
          ? value
          : { id: value, en: value };
        const translatedId = hasTranslation(id) ? id : en ?? '';
        const translatedEn = hasTranslation(en) ? en : id ?? '';
        normalized[field] = field === 'items' || field === 'materials'
          ? { id: asList(translatedId), en: asList(translatedEn) }
          : { id: translatedId, en: translatedEn };
      }
      return normalized;
    });
  }
  let language = 'id';
  const sections = ['beranda', 'tentang', 'pendidikan', 'pengalaman', 'keahlian', 'pelatihan', 'proyek', 'kontak'];
  const navigationSections = [...sections.slice(0, -1), 'galeri', sections[sections.length - 1]];
  const t = value => value && typeof value === 'object' && !Array.isArray(value) && 'id' in value ? (value[language] ?? value.id) : value;
  const label = key => t(data.ui[key]);
  const { escape, safeUrl } = window.PortfolioSecurity;
  const { icon, platformIcon } = window.PortfolioIcons;
  const { mainMarkup, archiveMarkup, archiveCards, archiveHeading, navMarkup, avatar, educationArt, projectPreview, credentialBody, learningCollection, textBlock, detailList, skillItems, gallery, educationPhotos } = window.createPortfolioRenderer({ data, t, label, escape, safeUrl, icon, platformIcon, sections, navigationSections });
  // Browser enhancement. Initial semantic HTML remains usable without JavaScript.
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* Storage can be denied in file/private mode. */ } }
  };
  language = storage.get('portfolio-language') === 'en' ? 'en' : 'id';
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  let theme = storage.get('portfolio-theme');
  if (!['dark', 'light'].includes(theme)) theme = scheme.matches ? 'dark' : 'light';
  document.documentElement.classList.replace('no-js', 'js');
  const isError = document.body.classList.contains('error-page');
  const archive = document.body.dataset.archive;
  let archiveShowAll = false;
  const sectionId = id => id === 'experience' ? 'pengalaman' : id === 'training' ? 'pelatihan' : id;
  const progress = $('#reading-progress');
  const visitorStats = window.createVisitorStats?.(data.site.url);
  const latestPosts = window.createLatestPosts?.();
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let toastTimer;
  let navObserver;
  let copyInProgress = false;
  let languageRevision = 0;
  let scrollFrame = false;
  const closingAnimations = new WeakMap();
  const { setupExperienceDialog, setupContentDialog, openExperience, openContentDetail } = window.createDetailDialogs({ data, t, label, escape, icon, $, credentialBody, learningCollection, textBlock, detailList, skillItems });
  const setupMotion = window.createPortfolioMotion({ $$ });
  function setMetadata(tag, attribute, key, valueAttribute, value) {
    let node = $(`${tag}[${attribute}="${key}"]`);
    if (!value || !/^https?:\/\//i.test(value)) { node?.remove(); return; }
    if (!node) { node = document.createElement(tag); node.setAttribute(attribute, key); document.head.append(node); }
    node.setAttribute(valueAttribute, value);
  }
  function syncControls() {
    document.documentElement.dataset.theme = theme;
    $$('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    $('.language-switch').setAttribute('aria-label', label('language'));
    const toggle = $('#theme-toggle');
    toggle.innerHTML = `${icon(theme === 'dark' ? 'sun' : 'moon')}<span>${escape(label(theme === 'dark' ? 'darkName' : 'lightName'))}</span>`;
    toggle.setAttribute('aria-label', label(theme === 'dark' ? 'light' : 'dark'));
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim();
    $('meta[name="theme-color"]').content = themeColor;
    const menu = $('#menu-toggle');
    if (menu) menu.innerHTML = `<span>${escape(label('menu'))}</span>${icon(menu.getAttribute('aria-expanded') === 'true' ? 'close' : 'menu')}`;
    $('.skip-link').textContent = label('skip');
    $('#back-top')?.setAttribute('aria-label', label('back'));
  }
  function measureHeader() {
    // Measure the closed header row, so anchors also work when the mobile menu closes.
    document.documentElement.style.setProperty('--header-offset', `${Math.ceil($('.header-row').getBoundingClientRect().height) + 24}px`);
  }
  function setActive(id) {
    $$('.desktop-nav a, .mobile-nav a').forEach(link => {
      if (link.getAttribute('href') === `#${sectionId(id)}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function observeSections() {
    navObserver?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    navObserver = new IntersectionObserver(entries => {
      const entry = entries.filter(item => item.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (entry) setActive(entry.target.id);
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    navigationSections.forEach(id => { const node = document.getElementById(id); if (node) navObserver.observe(node); });
  }
  function render() {
    languageRevision++;
    document.documentElement.lang = language;
    $('.brand').textContent = data.profile.name;
    if (archive) {
      $('#main-content').innerHTML = archiveMarkup(archive, archiveShowAll);
      if (archive === 'experience') setupExperienceDialog();
      else setupContentDialog();
      document.title = `${archiveHeading(archive)} / ${data.profile.name}`;
      $('meta[property="og:title"]').content = document.title;
      $('meta[name="twitter:title"]').content = document.title;
      $('meta[property="og:locale"]').content = language === 'en' ? 'en_US' : 'id_ID';
      const description = t(data.site.description);
      $('meta[name="description"]').content = description;
      $('meta[property="og:description"]').content = description;
      $('meta[name="twitter:description"]').content = description;
      syncControls();
      return;
    }
    if (!isError) {
      const openIds = $$('.case-details[open]').map(node => node.id);
      $('#main-content').innerHTML = mainMarkup();
      latestPosts?.render(language);
      gallery?.setup();
      educationPhotos?.setup();
      setupExperienceDialog();
      setupContentDialog();
      $$('.case-details').forEach(updateDetails);
      openIds.forEach(id => { const node = document.getElementById(id); if (node) { node.open = true; updateDetails(node); } });
      setActive(location.hash.slice(1) || 'beranda');
      observeSections();
    } else {
      $('#error-heading').textContent = label('errorTitle');
      $('#error-description').textContent = label('errorDescription');
      $('#error-home').innerHTML = `${escape(label('home'))}${icon('arrow')}`;
    }
    $$('.desktop-nav, .mobile-nav').forEach(nav => { nav.innerHTML = isError ? navMarkup().replaceAll('href="#', 'href="/index.html#') : navMarkup(); });
    if (!isError) setActive(location.hash.slice(1) || 'beranda');
    $('.desktop-nav').setAttribute('aria-label', label('mainNav'));
    $('.mobile-nav').setAttribute('aria-label', label('mobileNav'));
    $('#copyright').textContent = `© ${new Date().getFullYear()} ${data.profile.name}`;
    $('#footer-location').textContent = t(data.profile.footer);
    $('#footer-back').innerHTML = `${escape(label(isError ? 'home' : 'back'))}${icon('up')}`;
    visitorStats?.render(language);
    document.title = isError ? `${label('errorPageTitle')} / ${data.profile.name}` : t(data.site.title);
    $('meta[name="description"]').content = isError ? label('errorDescription') : t(data.site.description);
    $('meta[property="og:title"]').content = document.title;
    $('meta[property="og:description"]').content = $('meta[name="description"]').content;
    if (!isError) setMetadata('link', 'rel', 'canonical', 'href', safeUrl(data.site.url));
    setMetadata('meta', 'property', 'og:url', 'content', !isError && safeUrl(data.site.url));
    setMetadata('meta', 'property', 'og:image', 'content', safeUrl(data.site.image));
    window.PortfolioSEO?.sync(data, language, isError);
    syncControls();
    measureHeader();
    setupMotion();
    scheduleScroll();
    // Cached broken images may fail before their event is observed.
    $$('img').filter(img => img.complete && !img.naturalWidth).forEach(img => imageFallback(img));
  }
  function imageFallback(img) {
    if (!(img instanceof HTMLImageElement)) return;
    const parent = img.parentElement;
    if (!parent?.dataset.media) return;
    if (parent.dataset.media === 'portrait') parent.innerHTML = avatar();
    else if (parent.dataset.media === 'education') parent.innerHTML = educationArt();
    else {
      const project = data.projects.find(item => item.id === parent.dataset.media);
      if (project) parent.innerHTML = projectPreview(project);
    }
  }
  function closeMenu(restoreFocus = false) {
    $('#mobile-navigation').hidden = true;
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    syncControls();
    if (restoreFocus) $('#menu-toggle').focus();
  }
  function navigate(id, push = true) {
    id = sectionId(id);
    const target = document.getElementById(id);
    if (!target) return false;
    closeMenu();
    measureHeader();
    if (push && location.hash !== `#${id}`) {
      try { history.pushState(null, '', `#${id}`); } catch { location.hash = id; }
    }
    target.focus({ preventScroll: true });
    const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-offset'));
    scrollTo({ top: id === 'beranda' ? 0 : Math.max(0, target.getBoundingClientRect().top + scrollY - offset), behavior: reducedMotion() ? 'instant' : 'smooth' });
    setActive(id);
    return true;
  }
  function updateBackTop() {
    const button = $('#back-top');
    if (!button) return;
    const visible = scrollY > 400;
    button.classList.toggle('is-visible', visible);
    button.setAttribute('aria-hidden', String(!visible));
    button.tabIndex = visible ? 0 : -1;
  }
  function scheduleScroll() {
    if (scrollFrame) return;
    scrollFrame = true;
    requestAnimationFrame(() => {
      scrollFrame = false;
      updateBackTop();
      if (!progress) return;
      const root = document.scrollingElement;
      const extent = root.scrollHeight - root.clientHeight;
      const ratio = extent > 0 ? Math.max(0, Math.min(1, root.scrollTop / extent)) : 0;
      progress.style.setProperty('--reading-progress', ratio);
    });
  }
  function announce(message) {
    clearTimeout(toastTimer);
    const status = $('#global-status');
    status.textContent = message;
    status.classList.add('is-visible');
    toastTimer = setTimeout(() => { status.classList.remove('is-visible'); status.textContent = ''; }, 4500);
  }
  function updateDetails(details) {
    const summary = $('summary', details);
    summary.setAttribute('aria-expanded', String(details.open));
    $('span', summary).textContent = label(details.open ? 'closeDetails' : 'details');
  }
  function toggleDetails(summary) {
    const details = summary.parentElement;
    const running = closingAnimations.get(details);
    const from = details.getBoundingClientRect().height;
    const wasOpen = running ? details.dataset.closing !== 'true' : details.open;
    running?.cancel();
    closingAnimations.delete(details);
    details.open = true;
    const to = wasOpen ? summary.getBoundingClientRect().height : details.getBoundingClientRect().height;
    if (reducedMotion() || typeof details.animate !== 'function') {
      details.open = !wasOpen;
      details.style.overflow = '';
      delete details.dataset.closing;
      updateDetails(details);
      return;
    }
    details.dataset.closing = String(wasOpen);
    details.style.overflow = 'hidden';
    const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    closingAnimations.set(details, animation);
    animation.finished.then(() => {
      if (closingAnimations.get(details) !== animation) return;
      details.open = !wasOpen;
      details.style.overflow = '';
      delete details.dataset.closing;
      closingAnimations.delete(details);
      updateDetails(details);
    }).catch(() => { /* A repeated toggle cancels the previous height transition. */ });
  }
  async function copyEmail() {
    if (copyInProgress) return;
    copyInProgress = true;
    const revision = languageRevision;
    const button = $('#copy-email');
    const hadFocus = document.activeElement === button;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    $('span', button).textContent = label('copying');
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(data.profile.email); copied = true; }
    } catch { /* File URLs and denied permissions use the legacy fallback below. */ }
    if (!copied) {
      const input = document.createElement('textarea');
      input.value = data.profile.email;
      input.className = 'visually-hidden';
      input.setAttribute('readonly', '');
      input.setAttribute('aria-hidden', 'true');
      document.body.append(input);
      input.select();
      input.setSelectionRange(0, input.value.length);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      input.remove();
      if (button.isConnected) button.focus({ preventScroll: true });
    }
    copyInProgress = false;
    if (button.isConnected) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      $('span', button).textContent = label('copy');
      if (hadFocus && document.activeElement === document.body) button.focus({ preventScroll: true });
    }
    if (revision === languageRevision) {
      const status = $('#copy-status');
      status.dataset.state = copied ? 'success' : 'error';
      status.textContent = label(copied ? 'copied' : 'copyFailed');
    }
  }
  document.addEventListener('click', event => {
    const experienceTrigger = event.target.closest('[data-experience-open]');
    if (experienceTrigger) { openExperience(experienceTrigger); return; }
    const detailTrigger = event.target.closest('[data-detail-open]');
    if (detailTrigger) { openContentDetail(detailTrigger); return; }
    const langButton = event.target.closest('[data-language]');
    if (langButton && langButton.dataset.language !== language) {
      language = langButton.dataset.language;
      storage.set('portfolio-language', language);
      if (archive) { render(); return; }
      clearTimeout(toastTimer);
      $('#global-status').textContent = '';
      $('#global-status').classList.remove('is-visible');
      // Keep the visible reading position stable when translated text changes height.
      const anchor = navigationSections.map(id => document.getElementById(id)).filter(Boolean).reverse().find(node => node.getBoundingClientRect().top <= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-offset')) + 1);
      const offset = anchor?.getBoundingClientRect().top;
      const id = anchor?.id;
      render();
      if (id) scrollBy({ top: document.getElementById(id).getBoundingClientRect().top - offset, behavior: 'instant' });
      updateBackTop();
      return;
    }
    if (archive) {
      const view = event.target.closest('[data-archive-view]');
      if (!view || view.getAttribute('aria-pressed') === 'true') return;
      archiveShowAll = view.dataset.archiveView === 'all';
      $('#archive-cards').innerHTML = archiveCards(archive, archiveShowAll);
      $$('[data-archive-view]').forEach(button => button.setAttribute('aria-pressed', String(button === view)));
      return;
    }
    const summary = event.target.closest('.case-details summary');
    if (summary) { event.preventDefault(); toggleDetails(summary); return; }
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
      const id = anchor.getAttribute('href').slice(1);
      if (document.getElementById(id)) { event.preventDefault(); navigate(id); }
      return;
    }
    if (event.target.closest('#copy-email')) copyEmail();
    if (event.target.closest('[data-cv-unavailable]')) announce(label('cvUnavailable'));
    if (event.target.closest('[data-unavailable]')) announce(label('unavailable'));
    if (event.target.closest('#back-top')) navigate('beranda');
  });
  $('#theme-toggle').addEventListener('click', () => { theme = theme === 'light' ? 'dark' : 'light'; storage.set('portfolio-theme', theme); syncControls(); });
  scheme.addEventListener('change', event => { if (!['light', 'dark'].includes(storage.get('portfolio-theme'))) { theme = event.matches ? 'dark' : 'light'; syncControls(); } });
  addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') { theme = ['light', 'dark'].includes(event.newValue) ? event.newValue : scheme.matches ? 'dark' : 'light'; syncControls(); }
    if (event.key === 'portfolio-language') { language = event.newValue === 'en' ? 'en' : 'id'; render(); }
  });
  if (archive) { render(); return; }
  $('#menu-toggle').addEventListener('click', () => {
    const open = $('#menu-toggle').getAttribute('aria-expanded') === 'true';
    $('#menu-toggle').setAttribute('aria-expanded', String(!open));
    $('#mobile-navigation').hidden = open;
    syncControls();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('#mobile-navigation').hidden) closeMenu(true); });
  document.addEventListener('click', event => { if (!event.composedPath().includes($('#site-header')) && !$('#mobile-navigation').hidden) closeMenu(); });
  document.addEventListener('focusin', event => { if (!event.composedPath().includes($('#site-header')) && !$('#mobile-navigation').hidden) closeMenu(); });
  document.addEventListener('toggle', event => { if (event.target.matches('.case-details')) updateDetails(event.target); }, true);
  document.addEventListener('error', event => imageFallback(event.target), true);
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', () => { measureHeader(); scheduleScroll(); if (matchMedia('(min-width: 1024px)').matches) closeMenu(); });
  addEventListener('popstate', () => { if (!isError) navigate(location.hash.slice(1) || 'beranda', false); });
  addEventListener('hashchange', () => { if (!isError) navigate(location.hash.slice(1) || 'beranda', false); });
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe($('.header-row'));
  if (progress && 'ResizeObserver' in window) new ResizeObserver(scheduleScroll).observe(document.body);
  render();
  updateBackTop();
  if (!isError && location.hash) requestAnimationFrame(() => navigate(location.hash.slice(1), false));
})();
