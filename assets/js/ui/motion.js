/* Existing reveal, spotlight, tilt and magnetic motion, including reduced-motion support. */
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
      ['--mx', '--my', '--rx', '--ry', '--px', '--py', '--shadow-x', '--shadow-y', '--spot-x', '--spot-y', '--spot-opacity'].forEach(key => node.style.removeProperty(key));
    };
    const reveal = $$('.section, .about-item, .entry, .skill-card, .project-card');
    if (!motionQuery.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }), { threshold: 0.06 });
      reveal.forEach((node, index) => {
        // Focus/hash navigation must never land on invisible content.
        node.classList.add('reveal');
        node.style.setProperty('--reveal-delay', `${(index % 3) * 65}ms`);
        observer.observe(node);
      });
    }
    function showAll() {
      observer?.disconnect();
      reveal.forEach(node => node.classList.add('is-revealed'));
      changed.forEach(reset);
    }
    motionQuery.addEventListener('change', showAll, options);
    document.addEventListener('focusin', event => {
      for (let node = event.target; node; node = node.parentElement) {
        if (node.classList.contains('reveal')) node.classList.add('is-revealed');
      }
    }, options);
    const magneticSelector = '.hero-actions .primary, .language-switch button, .theme-toggle, .contact-link';
    const surfaceSelector = '.hero, .about-item, .skill-card, .project-card, .portrait-frame';
    function paint() {
      frame = 0;
      if (!pending || motionQuery.matches || !finePointer.matches) return;
      const { target, x, y } = pending;
      const magnetic = target.closest(magneticSelector);
      const surface = target.closest(surfaceSelector);
      const active = new Set([magnetic, surface].filter(Boolean));
      changed.forEach(node => { if (!active.has(node)) { reset(node); changed.delete(node); } });
      if (magnetic) {
        const rect = magnetic.getBoundingClientRect();
        magnetic.style.setProperty('--mx', `${(x - rect.left - rect.width / 2) * .16}px`);
        magnetic.style.setProperty('--my', `${(y - rect.top - rect.height / 2) * .16}px`);
        changed.add(magnetic);
      }
      if (surface) {
        const rect = surface.getBoundingClientRect();
        const px = x - rect.left, py = y - rect.top;
        surface.style.setProperty('--spot-x', `${px}px`);
        surface.style.setProperty('--spot-y', `${py}px`);
        surface.style.setProperty('--spot-opacity', '1');
        if (surface.matches('.project-card, .portrait-frame')) {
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
      observer?.disconnect();
      changed.forEach(reset);
    };
  }

  return setupMotion;
};
