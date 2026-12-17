/* Shared search rules for existing bilingual content and plain-text highlighting. */
(() => {
  'use strict';

  const normalize = value => String(value ?? '').normalize('NFC').toLocaleLowerCase('id').trim();
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function matches(value, query) {
    if (!query) return true;
    if (Array.isArray(value)) return value.some(child => matches(child, query));
    if (value && typeof value === 'object') return Object.values(value).some(child => matches(child, query));
    return normalize(value).includes(query);
  }

  function highlight(node, label, query) {
    node.textContent = label;
    if (!query) return;
    const pattern = new RegExp(escape(query), 'giu');
    const parts = [];
    let end = 0;
    for (const match of label.matchAll(pattern)) {
      if (match.index > end) parts.push(document.createTextNode(label.slice(end, match.index)));
      const mark = document.createElement('mark');
      mark.textContent = match[0];
      parts.push(mark);
      end = match.index + match[0].length;
    }
    if (!parts.length) return;
    parts.push(document.createTextNode(label.slice(end)));
    node.replaceChildren(...parts);
  }

  function suggestions(data, path) {
    const last = path.at(-1);
    const lang = path.length > 2 && ['id', 'en'].includes(last) && typeof path.at(-2) === 'string' ? last : '';
    const field = lang ? path.at(-2) : last;
    const related = ['company', 'institution', 'provider'].includes(field) ? ['company', 'institution', 'provider']
      : ['title', 'name'].includes(field) ? ['title', 'name'] : [field];
    const values = new Set();
    for (const group of ['profile', 'about', 'education', 'experience', 'careerTimeline', 'skills', 'training', 'certifications', 'courses', 'workshops', 'projects', 'gallery', 'contacts']) {
      const items = data[group];
      for (const item of Array.isArray(items) ? items : [items]) {
        for (const key of related) {
          const value = item?.[key];
          const candidate = typeof value === 'string' || !lang ? value : value?.[lang];
          if (typeof candidate === 'string' && candidate.trim()) values.add(candidate);
        }
      }
    }
    return [...values].map(value => ({ value, label: value }));
  }

  function suggestable(path) {
    const key = path.at(-1);
    return ['company', 'institution', 'provider', 'title', 'category', 'name', 'role', 'degree', 'major', 'period'].includes(key)
      || (['id', 'en'].includes(key) && ['title', 'category', 'name', 'role', 'degree', 'major', 'period'].includes(path.at(-2)));
  }

  window.StudioSearch = Object.freeze({ normalize, matches, highlight, suggestions, suggestable });
})();
