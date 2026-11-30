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
