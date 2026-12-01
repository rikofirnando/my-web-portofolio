/* Pointer sorting for the Content Studio collection list. */
'use strict';
window.setupAdminReordering = (list, move) => {
  let drag;
  let frame = 0;

  function markTarget() {
    const bounds = list.getBoundingClientRect();
    const y = Math.max(bounds.top, Math.min(drag.y, bounds.bottom));
    const rows = [...list.children];
    const next = rows.find(row => y < row.getBoundingClientRect().top + row.offsetHeight / 2);
    const target = next || rows.at(-1);
    const side = next ? 'drop-before' : 'drop-after';
    drag.target?.classList.remove(drag.side);
    drag.target = target;
    drag.side = side;
    drag.destination = next ? rows.indexOf(next) : rows.length;
    if (drag.destination !== drag.from && drag.destination !== drag.from + 1) target.classList.add(side);
  }

  function scrollWhileDragging() {
    const bounds = list.getBoundingClientRect();
    const top = Math.max(bounds.top, 0);
    const bottom = Math.min(bounds.bottom, innerHeight);
    const y = drag.y;
    const direction = y < top + 28 ? -1 : y > bottom - 28 ? 1 : 0;
    if (direction) {
      const previous = list.scrollTop;
      list.scrollTop += direction * 12;
      if (list.scrollTop === previous && (y < 40 || y > innerHeight - 48)) window.scrollBy({ top: direction * 12, behavior: 'instant' });
      markTarget();
    }
    frame = requestAnimationFrame(scrollWhileDragging);
  }

  function finish(commit = false) {
    if (!drag) return;
    const { row, target, side, from, destination } = drag;
    drag = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
    row.classList.remove('is-dragging');
    target?.classList.remove(side);
    if (commit && destination !== undefined) move(from, destination > from ? destination - 1 : destination);
  }

  list.addEventListener('pointerdown', event => {
    const handle = event.target.closest('.drag-handle');
    if (drag || !handle || !event.isPrimary || event.button !== 0) return;
    const row = handle.closest('.collection-row');
    drag = { row, pointer: event.pointerId, from: Number(row.dataset.index), startY: event.clientY, y: event.clientY };
    handle.setPointerCapture(event.pointerId);
  });
  list.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    drag.y = event.clientY;
    if (!frame) {
      if (Math.abs(drag.y - drag.startY) < 5) return;
      drag.row.classList.add('is-dragging');
      frame = requestAnimationFrame(scrollWhileDragging);
    }
    markTarget();
  });
  list.addEventListener('pointerup', event => { if (drag?.pointer === event.pointerId) finish(true); });
  list.addEventListener('pointercancel', event => { if (drag?.pointer === event.pointerId) finish(); });
  list.addEventListener('lostpointercapture', event => { if (drag?.pointer === event.pointerId) finish(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') finish(); });
  return finish;
};

window.setupGalleryQueueReordering = (queue, move) => {
  const cards = [...queue.querySelectorAll('.gallery-queue-card')];
  let drag;
  let frame;

  function markTarget() {
    const hit = document.elementFromPoint(drag.x, drag.y);
    const card = hit?.closest('.gallery-queue-card');
    const target = cards.includes(card) && card !== drag.card ? card : null;
    if (target === drag.target) return;
    drag.target?.classList.remove('queue-drop-target');
    drag.target = target;
    target?.classList.add('queue-drop-target');
  }

  function scrollWhileDragging() {
    if (!queue.isConnected) { finish(); return; }
    const direction = drag.y < 48 ? -1 : drag.y > innerHeight - 48 ? 1 : 0;
    if (direction) {
      window.scrollBy({ top: direction * 14, behavior: 'instant' });
      markTarget();
    }
    frame = requestAnimationFrame(scrollWhileDragging);
  }

  function finish(commit = false) {
    const { card, target } = drag;
    drag = undefined;
    cancelAnimationFrame(frame);
    frame = undefined;
    card.classList.remove('is-dragging');
    target?.classList.remove('queue-drop-target');
    if (commit && target) move(cards.indexOf(card), cards.indexOf(target));
  }

  queue.addEventListener('pointerdown', event => {
    const preview = event.target.closest('.media-preview');
    if (drag || !preview || cards.length < 2 || !event.isPrimary || event.button !== 0) return;
    const card = preview.closest('.gallery-queue-card');
    drag = { card, pointer: event.pointerId, startX: event.clientX, startY: event.clientY };
    preview.setPointerCapture(event.pointerId);
  });
  queue.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (frame === undefined) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 5) return;
      drag.card.classList.add('is-dragging');
      frame = requestAnimationFrame(scrollWhileDragging);
    }
    markTarget();
  });
  queue.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    if (frame !== undefined) {
      drag.x = event.clientX;
      drag.y = event.clientY;
      markTarget();
    }
    finish(true);
  });
  queue.addEventListener('pointercancel', event => { if (drag?.pointer === event.pointerId) finish(); });
  queue.addEventListener('lostpointercapture', event => { if (drag?.pointer === event.pointerId) finish(); });
};
