/* Scroll reveal and the existing decorative spotlight and portrait tilt. */
'use strict';
window.createPortfolioMotion = ({ $$ }) => {
  let motionCleanup = () => {};
  function setupMotion() {
    motionCleanup();
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let pending = null;
    let observer;
    const changed = new Set();
    const reset = node => {
      ['--rx', '--ry', '--px', '--py', '--shadow-x', '--shadow-y', '--spot-x', '--spot-y', '--spot-opacity'].forEach(key => node.style.removeProperty(key));
    };
    let reveal = [];
    if (!motionQuery.matches && 'IntersectionObserver' in window) {
      const fold = document.documentElement.clientHeight;
      reveal = $$('.about-item, .education-entry, .experience-card, .skill-detail-card, .project-card')
        .filter(node => node.getBoundingClientRect().top >= fold);
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }));
      reveal.forEach(node => {
        node.classList.add('reveal');
        observer.observe(node);
      });
    }
    function showAll() {
      observer?.disconnect();
      reveal.forEach(node => node.classList.remove('reveal', 'is-revealed'));
      changed.forEach(reset);
    }
    motionQuery.addEventListener('change', showAll, options);
    document.addEventListener('focusin', event => {
      const node = event.target.closest('.reveal');
      if (!node) return;
      observer?.unobserve(node);
      node.classList.remove('reveal', 'is-revealed');
    }, options);
    const surfaceSelector = '.hero, .about-item, .skill-card, .portrait-frame';
    function paint() {
      frame = 0;
      if (!pending || motionQuery.matches || !finePointer.matches) return;
      const { target, x, y } = pending;
      const surface = target.closest(surfaceSelector);
      changed.forEach(node => { if (node !== surface) { reset(node); changed.delete(node); } });
      if (surface) {
        const rect = surface.getBoundingClientRect();
        const px = x - rect.left, py = y - rect.top;
        surface.style.setProperty('--spot-x', `${px}px`);
        surface.style.setProperty('--spot-y', `${py}px`);
        surface.style.setProperty('--spot-opacity', '1');
        if (surface.matches('.portrait-frame')) {
          surface.style.setProperty('--px', `${(px / rect.width - .5) * 4}px`);
          surface.style.setProperty('--py', `${(py / rect.height - .5) * 4}px`);
          surface.style.setProperty('--rx', `${-(py / rect.height - .5) * 7}deg`);
          surface.style.setProperty('--ry', `${(px / rect.width - .5) * 7}deg`);
          surface.style.setProperty('--shadow-x', `${-(px / rect.width - .5) * 16}px`);
          surface.style.setProperty('--shadow-y', `${16 - (py / rect.height - .5) * 12}px`);
        }
        changed.add(surface);
      }
    }
    document.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || motionQuery.matches || !finePointer.matches) return;
      pending = { target: event.target, x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paint);
    }, options);
    document.documentElement.addEventListener('pointerleave', () => {
      pending = null;
      changed.forEach(reset);
      changed.clear();
    }, options);
    motionCleanup = () => {
      controller.abort();
      cancelAnimationFrame(frame);
      showAll();
    };
  }

  return setupMotion;
};
