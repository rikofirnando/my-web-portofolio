/* Deferred local script: apply the saved/system theme before application startup. */
(() => {
  'use strict';
  let mode;
  try { mode = localStorage.getItem('portfolio-theme'); } catch { /* Storage may be unavailable. */ }
  document.documentElement.dataset.theme = ['light', 'dark'].includes(mode)
    ? mode : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
})();
