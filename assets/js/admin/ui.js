/* Shared Content Studio controls. Native fields own their values and events. */
(() => {
  'use strict';

  function icon(name) {
    const paths = {
      up: 'M12 20V4M5 11l7-7 7 7',
      down: 'M12 4v16M5 13l7 7 7-7',
      eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
      eyeOff: 'M3 3l18 18M9 5q7-2 13 7l-3 4M6 7l-4 5q6 9 14 6M10 10a3 3 0 0 0 4 4'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  }

  const dropdowns = new WeakMap();
  function enhanceSelect(select, label) {
    if (dropdowns.has(select)) return dropdowns.get(select)();
    const wrapper = document.createElement('div');
    wrapper.className = 'dropdown';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = select.id + '-trigger';
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-expanded', 'false');
    label.id = select.id + '-label';
    label.htmlFor = trigger.id;
    trigger.setAttribute('aria-labelledby', label.id);
    const list = document.createElement('ul');
    list.id = select.id + '-options';
    list.hidden = true;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-labelledby', label.id);
    trigger.setAttribute('aria-controls', list.id);
    select.before(wrapper);
    wrapper.append(select, trigger, list);
    select.hidden = true;
    let active = -1;

    function close() {
      list.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
      document.removeEventListener('pointerdown', outside, true);
    }
    function outside(event) {
      if (!wrapper.contains(event.target) && event.target !== label) close();
    }
    function sync() {
      close();
      trigger.textContent = select.selectedOptions[0]?.label ?? 'Pilih opsi';
      trigger.disabled = select.disabled || !select.length;
      list.replaceChildren(...Array.from(select.options, (option, index) => {
        const item = document.createElement('li');
        item.id = list.id + '-' + index;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(option.selected));
        item.textContent = option.label;
        return item;
      }));
    }
    function highlight(index) {
      list.children[active]?.classList.remove('highlight');
      active = Math.min(select.length - 1, Math.max(0, index));
      const item = list.children[active];
      item.classList.add('highlight');
      trigger.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      trigger.focus({ preventScroll: true });
      const rect = trigger.getBoundingClientRect();
      wrapper.classList.toggle('opens-up', innerHeight - rect.bottom < 280 && rect.top > innerHeight - rect.bottom);
      list.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', outside, true);
      highlight(select.selectedIndex);
    }
    function choose(index) {
      close();
      trigger.focus({ preventScroll: true });
      if (select.selectedIndex === index) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    trigger.addEventListener('click', () => list.hidden ? open() : close());
    trigger.addEventListener('blur', close);
    list.addEventListener('mousedown', event => event.preventDefault());
    list.addEventListener('click', event => {
      if (event.target.parentNode === list) choose(Array.prototype.indexOf.call(list.children, event.target));
    });
    trigger.addEventListener('keydown', event => {
      const key = event.key;
      if (key === 'Tab') return close();
      if (key === 'Escape' && !list.hidden) {
        event.preventDefault();
        close();
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) {
        event.preventDefault();
        const wasClosed = list.hidden;
        if (wasClosed) open();
        if (key === 'Home') highlight(0);
        else if (key === 'End') highlight(select.length - 1);
        else if (!wasClosed && (key === 'Enter' || key === ' ')) choose(active);
        else if (!wasClosed) highlight(active + (key === 'ArrowUp' ? -1 : 1));
      }
    });
    select.addEventListener('change', sync);
    dropdowns.set(select, sync);
    sync();
  }

  // Rows are the CSP-safe fallback for engines without field-sizing.
  function autoGrow(root) {
    if (CSS.supports('field-sizing', 'content')) return;
    function fit(inputs) {
      inputs.forEach(input => { input.rows = 1; });
      const rows = inputs.map(input => {
        const style = getComputedStyle(input);
        const height = input.scrollHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        return Math.round(height / parseFloat(style.lineHeight));
      });
      inputs.forEach((input, i) => { input.rows = Math.max(2, rows[i]); });
    }
    function resize() { fit(Array.from(root.querySelectorAll('textarea'))); }
    root.addEventListener('input', event => {
      if (event.target.tagName === 'TEXTAREA') fit([event.target]);
    });
    let width;
    new ResizeObserver(([entry]) => {
      if (width !== entry.contentRect.width) { width = entry.contentRect.width; resize(); }
    }).observe(root);
    const changes = new MutationObserver(resize);
    for (const container of root.querySelectorAll('#fields, #special-tools')) {
      changes.observe(container, { childList: true });
    }
  }

  function messages(region) {
    const box = region.parentElement;
    const dismiss = box.querySelector('button');
    let timer;
    function clear() {
      clearTimeout(timer);
      box.classList.remove('toast');
      dismiss.hidden = true;
      region.textContent = '';
    }
    function resume() {
      clearTimeout(timer);
      if (box.classList.contains('toast') && !box.matches(':hover, :focus-within')) {
        timer = setTimeout(clear, 12000);
      }
    }
    dismiss.addEventListener('click', clear);
    box.addEventListener('pointerenter', () => clearTimeout(timer));
    box.addEventListener('focusin', () => clearTimeout(timer));
    box.addEventListener('pointerleave', resume);
    box.addEventListener('focusout', resume);
    function show(message, error, floating) {
      clear();
      region.dataset.error = String(error);
      box.classList.toggle('toast', floating);
      dismiss.hidden = !floating;
      region.textContent = message;
      if (floating) resume();
    }
    return {
      status: (message, error = false) => show(message, error, false),
      toast: message => show(message, false, true)
    };
  }

  window.StudioUI = Object.freeze({ icon, enhanceSelect, autoGrow, messages });
})();
