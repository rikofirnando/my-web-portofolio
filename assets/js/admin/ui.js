/* Shared Content Studio controls. Native fields own their values and events. */
(() => {
  'use strict';

  function icon(name) {
    const paths = {
      up: 'M12 20V4M5 11l7-7 7 7',
      down: 'M12 4v16M5 13l7 7 7-7',
      eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
      eyeOff: 'M3 3l18 18M9 5q7-2 13 7l-3 4M6 7l-4 5q6 9 14 6M10 10a3 3 0 0 0 4 4',
      grip: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
      upload: 'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
      search: 'M15 15l5 5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
      check: 'M20 6 9 17l-5-5',
      warning: 'M12 4 3 20h18L12 4zm0 6v4m0 3h.01',
      error: 'M12 8v5m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  }

  function combobox(input, getOptions, choose, restore) {
    const { normalize } = window.StudioSearch;
    const wrapper = document.createElement('div');
    wrapper.className = 'dropdown';
    const list = document.createElement('ul');
    list.id = input.id + '-options';
    list.hidden = true;
    list.setAttribute('role', 'listbox');
    const label = input.labels?.[0];
    if (label) {
      label.id ||= input.id + '-label';
      list.setAttribute('aria-labelledby', label.id);
    }
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', list.id);
    input.before(wrapper);
    wrapper.append(input, list);
    let shown = [];
    let active = -1;

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
      restore?.();
    }
    function open(query) {
      const term = normalize(query);
      shown = getOptions().filter(option => normalize(option.label + ' ' + option.value).includes(term));
      if (!shown.length && !restore) { close(); return; }
      const rect = input.getBoundingClientRect();
      wrapper.classList.toggle('opens-up', innerHeight - rect.bottom < 220 && rect.top > innerHeight - rect.bottom);
      list.replaceChildren(...shown.map((option, index) => {
        const item = document.createElement('li');
        item.id = list.id + '-' + index;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', 'false');
        item.textContent = option.label;
        return item;
      }));
      if (!shown.length) {
        const empty = document.createElement('li');
        empty.setAttribute('role', 'option');
        empty.setAttribute('aria-disabled', 'true');
        empty.textContent = 'Tidak ada opsi yang cocok.';
        list.append(empty);
      }
      active = -1;
      input.removeAttribute('aria-activedescendant');
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }
    function highlight(index) {
      if (!shown.length) return;
      list.children[active]?.setAttribute('aria-selected', 'false');
      active = Math.min(shown.length - 1, Math.max(0, index));
      const item = list.children[active];
      item.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    }
    function select(index) {
      if (!shown[index]) return;
      const option = shown[index];
      close();
      choose(option);
    }
    input.addEventListener('input', event => {
      if (event.isTrusted && !event.isComposing) open(input.value);
    });
    input.addEventListener('compositionend', () => open(input.value));
    input.addEventListener('blur', close);
    list.addEventListener('mousedown', event => event.preventDefault());
    list.addEventListener('click', event => {
      const option = event.target.closest('[role="option"]');
      if (option) select([...list.children].indexOf(option));
    });
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      const { key } = event;
      if (key === 'Escape' && !list.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        if (list.hidden) open(restore ? '' : input.value);
        highlight(active < 0 && key === 'ArrowUp' ? shown.length - 1 : active + (key === 'ArrowUp' ? -1 : 1));
      } else if (key === 'Enter' && !list.hidden && active >= 0) {
        event.preventDefault();
        select(active);
      }
    });
    return { wrapper, open, close };
  }

  const dropdowns = new WeakMap();
  function enhanceSelect(select, label) {
    if (dropdowns.has(select)) return dropdowns.get(select)();
    const input = document.createElement('input');
    input.type = 'text';
    input.id = select.id + '-input';
    input.autocomplete = 'off';
    input.className = 'select-input';
    input.placeholder = 'Cari opsi…';
    label.htmlFor = input.id;
    select.after(input);
    select.hidden = true;
    const sync = () => {
      input.disabled = select.disabled || !select.length;
      input.value = select.selectedOptions[0]?.label ?? '';
    };
    const options = () => Array.from(select.options, option => ({ value: option.value, label: option.label }));
    const control = combobox(input, options, option => {
      if (select.value === option.value && select.selectedIndex >= 0) return;
      select.value = option.value;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }, sync);
    input.addEventListener('focus', () => {
      input.select();
      control.open('');
    });
    input.addEventListener('click', () => {
      if (input.getAttribute('aria-expanded') === 'false') control.open('');
    });
    select.addEventListener('change', control.close);
    dropdowns.set(select, control.close);
    sync();
  }

  function suggest(input, getOptions) {
    combobox(input, getOptions, option => {
      input.value = option.value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  function reveal(root) {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    const nodes = [...root.querySelectorAll('.array-item, .draft-card')];
    const fold = document.documentElement.clientHeight;
    const below = nodes.filter(node => node.getBoundingClientRect().top >= fold);
    const controller = new AbortController();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) show(entry.target);
    });
    function show(node) {
      node.classList.add('is-revealed');
      observer.unobserve(node);
    }
    root.addEventListener('focusin', event => {
      const node = event.target.closest('.studio-reveal');
      if (!node) return;
      node.classList.remove('studio-reveal');
      observer.unobserve(node);
    }, { signal: controller.signal });
    for (const node of below) {
      node.classList.add('studio-reveal');
      observer.observe(node);
    }
    return () => {
      observer.disconnect();
      controller.abort();
      below.forEach(node => node.classList.remove('studio-reveal', 'is-revealed'));
    };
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
    const statusIcon = box.querySelector('.status-icon');
    let timer;
    let returnFocus;
    let remaining = 0;
    let deadline = 0;
    function clear() {
      clearTimeout(timer);
      box.classList.remove('toast', 'is-leaving');
      deadline = 0;
      dismiss.hidden = true;
      region.textContent = '';
    }
    function resume() {
      if (deadline || box.classList.contains('is-leaving')) return;
      if (box.classList.contains('toast') && !box.matches(':hover, :focus-within')) {
        deadline = performance.now() + remaining;
        timer = setTimeout(() => {
          deadline = 0;
          box.classList.add('is-leaving');
          timer = setTimeout(clear, 180);
        }, remaining);
      }
    }
    function pause() {
      if (!deadline) return;
      remaining = Math.max(0, deadline - performance.now());
      deadline = 0;
      clearTimeout(timer);
    }
    dismiss.addEventListener('click', () => {
      const restore = box.contains(document.activeElement);
      clear();
      if (restore && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    });
    box.addEventListener('pointerenter', pause);
    box.addEventListener('focusin', pause);
    box.addEventListener('pointerleave', resume);
    box.addEventListener('focusout', () => queueMicrotask(resume));
    function show(message, tone, floating) {
      clear();
      box.dataset.tone = tone;
      region.dataset.error = String(tone === 'error');
      statusIcon.replaceChildren(...(floating ? [icon(tone === 'success' ? 'check' : tone)] : []));
      box.classList.toggle('toast', floating);
      dismiss.hidden = !floating;
      region.textContent = message;
      if (floating) {
        remaining = 12000;
        if (!box.contains(document.activeElement)) returnFocus = document.activeElement;
        resume();
      }
    }
    return {
      status: (message, error = false) => show(message, error ? 'error' : 'info', false),
      toast: (message, tone = 'success') => show(message, tone, true)
    };
  }

  window.StudioUI = Object.freeze({ icon, enhanceSelect, suggest, reveal, autoGrow, messages });
})();
