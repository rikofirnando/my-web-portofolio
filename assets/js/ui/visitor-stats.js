/* Homepage-only visit recording, once per session on the canonical origin. */
'use strict';
window.createVisitorStats = async canonical => {
  const service = 'https://www.stats4u.net';
  const counterId = '7753544048';
  const sessionKey = `portfolio-visit:${counterId}`;

  try {
    const site = new URL(canonical);
    if (location.protocol !== 'https:' || location.origin !== site.origin || sessionStorage.getItem(sessionKey)) return;

    const hit = new URL('/index.php', service);
    hit.search = new URLSearchParams({ action: 'pic', s4uid: counterId, s4ustyleid: '981', url: `${site.origin}/`, sndref: '', nocache: Date.now() });
    const response = await fetch(hit, { credentials: 'omit', referrerPolicy: 'origin', cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (response.ok) sessionStorage.setItem(sessionKey, '1');
  } catch { /* Storage and tracking can be blocked. */ }
};
