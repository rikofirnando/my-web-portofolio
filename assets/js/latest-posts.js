/* Latest articles from the portfolio snapshot, with an optional live refresh. */
(() => {
  'use strict';

  const origin = 'https://blog.learnwithriko.my.id';
  const snapshotPath = 'assets/data/latest-posts.json';
  const languages = ['id', 'en'];
  const endpoint = language => `${origin}/api/public/posts?limit=3&lang=${language}`;
  const copy = {
    id: { title: 'Tulisan Terbaru', all: 'Lihat Semua Tulisan', minutes: count => `${count} menit baca` },
    en: { title: 'Latest Articles', all: 'View All Articles', minutes: count => `${count} min read` },
  };

  function blogUrl(value) {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value);
      return url.origin === origin && !url.username && !url.password ? url : null;
    } catch { return null; }
  }

  function validatePosts(value, language) {
    if (!Array.isArray(value)) throw new Error('Expected a post array');
    const seen = new Set();
    const posts = [];
    for (const item of value) {
      const url = blogUrl(item?.url);
      const cover = blogUrl(item?.cover_image);
      if (!url || !languages.includes(item.language) || (language && item.language !== language) ||
          typeof item.title !== 'string' || !item.title.trim() ||
          typeof item.permalink !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.permalink) ||
          url.pathname !== '/p/' + item.permalink || url.search || url.hash ||
          typeof item.published_at !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(item.published_at) ||
          !Number.isFinite(Date.parse(item.published_at)) ||
          !Number.isInteger(item.reading_minutes) || item.reading_minutes < 1) {
        throw new Error('Invalid public article');
      }
      if (seen.has(url.href)) continue;
      seen.add(url.href);
      posts.push({
        title: item.title.trim().slice(0, 255),
        permalink: item.permalink,
        url: url.href,
        excerpt: typeof item.excerpt === 'string' ? item.excerpt.trim().slice(0, 320) : '',
        cover_image: cover?.pathname.startsWith('/uploads/') ? cover.href : null,
        category: typeof item.category === 'string' ? item.category.trim().slice(0, 100) : '',
        language: item.language,
        published_at: item.published_at,
        reading_minutes: item.reading_minutes,
      });
    }
    posts.sort((first, second) => Date.parse(second.published_at) - Date.parse(first.published_at));
    return language ? posts.slice(0, 3) : languages.flatMap(key => posts.filter(post => post.language === key).slice(0, 3));
  }

  async function fetchJson(url, options = {}, fetcher = fetch) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetcher(url, { ...options, signal: controller.signal, redirect: 'error' });
      if (!response.ok) throw new Error('Blog data unavailable');
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  function createLatestPosts() {
    const snapshots = new Map();
    const requests = new Map();
    let fallback;
    let visibleLanguage;

    function element(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    }

    function card(post, language, formatDate) {
      const article = element('article', 'latest-post-card');
      const cover = element('div', 'latest-post-cover');
      cover.setAttribute('aria-hidden', 'true');
      if (post.cover_image) {
        const image = element('img');
        image.alt = '';
        image.width = 960;
        image.height = 540;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
        image.addEventListener('error', () => image.remove(), { once: true });
        image.src = post.cover_image;
        cover.append(image);
      }
      const content = element('div', 'latest-post-body');
      if (post.category) content.append(element('p', 'latest-post-category', post.category));
      const heading = element('h3');
      const link = element('a', '', post.title);
      link.href = post.url;
      heading.append(link);
      content.append(heading);
      if (post.excerpt) content.append(element('p', 'latest-post-excerpt', post.excerpt));

      const metadata = element('p', 'meta latest-post-meta');
      const date = element('time', '', formatDate.format(new Date(post.published_at)));
      date.dateTime = post.published_at;
      metadata.append(date, ' · ', copy[language].minutes(post.reading_minutes));
      content.append(metadata);
      article.append(cover, content);
      return article;
    }

    function paint(language) {
      if (language !== visibleLanguage) return;
      const section = document.getElementById('latest-posts');
      if (!section) return;
      const posts = snapshots.get(language) ?? [];
      section.hidden = !posts.length;
      if (!posts.length) {
        section.querySelector('.latest-posts-grid').replaceChildren();
        return;
      }
      section.classList.add('is-revealed');
      const formatDate = new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB',
        { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
      section.querySelector('h2').textContent = copy[language].title;
      section.querySelector('.latest-posts-all-label').textContent = copy[language].all;
      section.querySelector('.latest-posts-grid').replaceChildren(...posts.map(post => card(post, language, formatDate)));
    }

    function render(language) {
      if (!document.getElementById('latest-posts')) return;
      visibleLanguage = language;
      paint(language);
      if (requests.has(language)) return;

      fallback ??= fetchJson(snapshotPath).then(value => validatePosts(value)).catch(() => []);
      const request = fallback.then(posts => {
        snapshots.set(language, posts.filter(post => post.language === language));
        paint(language);
        return fetchJson(endpoint(language), { cache: 'no-store' });
      }).then(response => {
        const refreshed = validatePosts(response?.data, language);
        if (JSON.stringify(refreshed) === JSON.stringify(snapshots.get(language))) return;
        snapshots.set(language, refreshed);
        paint(language);
      }).catch(() => { /* Keep the snapshot when the origin or network is unavailable. */ });
      requests.set(language, request);
    }

    return { render };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { origin, snapshotPath, languages, endpoint, validatePosts, fetchJson };
  else window.createLatestPosts = createLatestPosts;
})();
