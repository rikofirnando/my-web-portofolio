/* Shared HTML escaping and URL validation. Templates accept escaped data only. */
(() => {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  function safeUrl(value, media = false) {
    if (typeof value !== 'string' || !value.trim()) return '';
    const url = value.trim();
    if (/[\u0000-\u001f\u007f<>"'\\]/u.test(url)) return '';
    if (media && !/^[a-z][a-z\d+.-]*:|^\/\//i.test(url)) {
      // Keep assets relative to the entry document, without parent-directory traversal.
      const pathname = url.split(/[?#]/)[0];
      let decoded;
      try { decoded = decodeURIComponent(pathname); } catch { return ''; }
      return /(?:^|\/)\.\.(?:\/|$)|[\\\u0000-\u001f]/u.test(decoded) ? '' : url;
    }
    try {
      const parsed = new URL(url);
      if (parsed.username || parsed.password) return '';
      if (parsed.protocol === 'https:') return url;
      if (!media && parsed.protocol === 'mailto:' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parsed.pathname)) return url;
    } catch { /* An invalid URL is rendered as the existing unavailable state. */ }
    return '';
  }
  window.PortfolioSecurity = Object.freeze({ escape, safeUrl });
})();
