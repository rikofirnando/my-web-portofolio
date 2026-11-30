/* Homepage-only public aggregates. Stats4U derives the country from the request IP. */
'use strict';
window.createVisitorStats = canonical => {
  const widget = document.getElementById('visitor-stats');
  if (!widget) return;

  const service = 'https://www.stats4u.net';
  const counterId = '7753544048';
  const sessionKey = `portfolio-visit:${counterId}`;
  const copy = {
    id: { heading: 'Statistik Pengunjung', total: 'Total kunjungan', countries: 'Asal negara · 30 hari terakhir', loading: 'Memuat statistik…', unavailable: 'Statistik pengunjung belum tersedia.', empty: 'Belum ada data negara.', unknown: 'Tidak diketahui' },
    en: { heading: 'Visitor Statistics', total: 'Total visits', countries: 'Visitor countries · last 30 days', loading: 'Loading statistics…', unavailable: 'Visitor statistics are currently unavailable.', empty: 'No country data yet.', unknown: 'Unknown' }
  };
  const find = part => widget.querySelector(`[data-visitor="${part}"]`);
  let language = 'id';
  let message = 'loading';
  let stats;
  widget.hidden = false;

  function render(nextLanguage = language) {
    language = nextLanguage;
    const labels = copy[language];
    for (const part of ['heading', 'total', 'countries']) find(part).textContent = labels[part];
    const count = new Intl.NumberFormat(language);
    find('count').textContent = stats ? count.format(stats.total) : '—';
    const status = find('status');
    status.textContent = stats?.countries.length ? '' : labels[stats ? 'empty' : message];
    status.hidden = !status.textContent;
    const list = find('list');
    list.replaceChildren();
    if (!stats?.countries.length) return;

    const countryNames = new Intl.DisplayNames([language], { type: 'region', fallback: 'none' });
    for (const [code, visits] of stats.countries) {
      const name = countryNames.of(code);
      const row = document.createElement('li');
      const flag = document.createElement('span');
      flag.className = 'visitor-flag';
      flag.setAttribute('aria-hidden', 'true');
      flag.textContent = !name || code === 'ZZ' || code === 'XX'
        ? '🌐'
        : String.fromCodePoint(...Array.from(code, letter => letter.charCodeAt(0) + 127397));
      const label = document.createElement('span');
      label.textContent = !name || code === 'ZZ' || code === 'XX' ? labels.unknown : name;
      const value = document.createElement('strong');
      value.textContent = count.format(visits);
      row.append(flag, label, value);
      list.append(row);
    }
    list.tabIndex = list.scrollHeight > list.clientHeight ? 0 : -1;
  }

  async function load() {
    try {
      const site = new URL(canonical);
      const production = location.protocol === 'https:' && location.origin === site.origin;
      if (!production) { message = 'unavailable'; return; }

      let record = false;
      try {
        if (!sessionStorage.getItem(sessionKey)) {
          // Reserve the visit before sending it so a refresh during the request cannot count twice.
          sessionStorage.setItem(sessionKey, '1');
          record = true;
        }
      } catch { /* Read the public report without incrementing when session storage is blocked. */ }

      const options = { credentials: 'omit', referrerPolicy: 'no-referrer' };
      if (record) {
        const hit = new URL('/index.php', service);
        hit.search = new URLSearchParams({ action: 'pic', s4uid: counterId, s4ustyleid: '981', url: `${site.origin}/`, sndref: '', nocache: Date.now() });
        try {
          await fetch(hit, { ...options, referrerPolicy: 'origin', mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(4000) });
        } catch { /* The public report can still be available when tracking requests are blocked. */ }
      }

      const response = await fetch(`${service}/live/${counterId}/stats.json`, { ...options, redirect: 'error', signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw Error('Visitor report unavailable');
      const data = await response.json();
      if (!Number.isSafeInteger(data.totals?.all) || data.totals.all < 0 || !Array.isArray(data.countries)) throw Error('Invalid visitor report');
      const grouped = new Map();
      for (const row of data.countries) {
        if (!row || !Number.isSafeInteger(row.hits) || row.hits < 1) continue;
        const code = typeof row.country_code === 'string' && /^[A-Z]{2}$/.test(row.country_code) && row.country_code !== 'XX' ? row.country_code : 'ZZ';
        grouped.set(code, (grouped.get(code) || 0) + row.hits);
      }
      stats = { total: data.totals.all, countries: [...grouped].sort((a, b) => b[1] - a[1]) };
    } catch { message = 'unavailable'; }
    finally { render(); }
  }

  void load();
  return { render };
};
