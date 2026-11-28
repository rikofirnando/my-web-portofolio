/* Shared pointer interaction for the education and gallery marquees. */
'use strict';
window.setupDragSlider = (viewport, trackSelector, groupSelector) => {
  if (!viewport) return;
  const track = viewport.querySelector(trackSelector);
  const group = track?.querySelector(groupSelector);
  if (!track || !group) return;
  let pointerId = null;
  let startX = 0;
  let startPhase = 0;
  let startScroll = 0;
  let groupWidth = 0;
  let duration = 0;
  let animated = false;
  let dragged = false;
  let dragDelta = 0;
  let suppressClick = false;
  const wrap = value => ((value % groupWidth) + groupWidth) % groupWidth;
  function finish() {
    if (pointerId === null) return;
    if (animated && groupWidth) {
      const phase = dragged ? wrap(startPhase - dragDelta) : startPhase;
      track.style.transform = '';
      track.style.animation = '';
      track.style.animationDelay = `-${phase / groupWidth * duration}ms`;
    }
    viewport.classList.remove('is-dragging');
    if (dragged && viewport.contains(document.activeElement)) document.activeElement.blur();
    suppressClick = dragged;
    if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
    pointerId = null;
    if (suppressClick) setTimeout(() => { suppressClick = false; }, 0);
  }
  viewport.addEventListener('pointerdown', event => {
    if (pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    dragged = false;
    dragDelta = 0;
    animated = getComputedStyle(track).animationName !== 'none';
    startScroll = viewport.scrollLeft;
    if (animated) {
      const style = getComputedStyle(track);
      groupWidth = group.getBoundingClientRect().width;
      duration = parseFloat(style.animationDuration) * 1000;
      const matrix = new DOMMatrixReadOnly(style.transform);
      startPhase = groupWidth ? wrap(-matrix.m41) : 0;
      track.style.animation = 'none';
      track.style.transform = `translate3d(${-startPhase}px, 0, 0)`;
    }
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId) return;
    const delta = event.clientX - startX;
    if (!dragged && Math.abs(delta) < 6) return;
    if (!dragged) {
      dragged = true;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(pointerId);
    }
    event.preventDefault();
    if (animated && groupWidth) {
      dragDelta = delta;
      track.style.transform = `translate3d(${-wrap(startPhase - delta)}px, 0, 0)`;
    } else viewport.scrollLeft = startScroll - delta;
  });
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('pointerleave', () => { if (pointerId !== null && !dragged) finish(); });
  viewport.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = false;
  }, true);
  viewport.addEventListener('dragstart', event => event.preventDefault());
};
