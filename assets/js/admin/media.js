/* Studio image validation, previews and keyboard-accessible viewer. */
(() => {
  'use strict';

  const raster = {
    'image/jpeg': ['jpg', 'jpeg'],
    'image/png': ['png'],
    'image/webp': ['webp'],
    'image/heic': ['heic'],
    'image/heif': ['heif']
  };
  const extension = name => name.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase();
  const repositoryImage = /^assets\/images\/(?:profile|education|projects|gallery)\/[a-z0-9_-]+\.(?:svg|png|jpe?g|webp)$/i;

  function safeFilename(value) {
    return value.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'image';
  }

  async function validateFile(file, pdf = false) {
    const ext = extension(file.name);
    const validType = pdf ? file.type === 'application/pdf' && ext === 'pdf' : Object.hasOwn(raster, file.type) && raster[file.type].includes(ext);
    if (!validType) throw Error(pdf ? 'CV harus file .pdf dengan MIME application/pdf.' : 'Gunakan JPEG, PNG, WebP, HEIC, atau HEIF dengan ekstensi dan MIME yang sesuai.');
    const limit = pdf ? 10 : 5;
    if (!file.size || file.size > limit * 1024 * 1024) throw Error(`Ukuran file harus lebih dari 0 dan maksimal ${limit} MB.`);
    const bytes = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
    const ascii = (start, length) => String.fromCharCode(...bytes.subarray(start, start + length));
    let valid;
    if (pdf) valid = ascii(0, 5) === '%PDF-';
    else if (ext === 'jpg' || ext === 'jpeg') valid = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    else if (ext === 'png') valid = bytes.subarray(0, 8).join(',') === '137,80,78,71,13,10,26,10';
    else if (ext === 'webp') valid = ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP';
    else if (bytes.length >= 16 && ascii(4, 4) === 'ftyp') {
      const size = new DataView(bytes.buffer).getUint32(0);
      const brands = [ascii(8, 4)];
      if (size >= 16 && size <= bytes.length && size % 4 === 0) {
        for (let offset = 16; offset < size; offset += 4) brands.push(ascii(offset, 4));
        valid = brands.some(brand => /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand))
          && !brands.some(brand => /^(avif|avis)$/.test(brand));
      }
    }
    if (!valid) throw Error('Isi file tidak cocok dengan tipe file yang diizinkan.');
  }

  async function decode(file) {
    try {
      const source = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source, width: source.width, height: source.height, release: () => source.close() };
    } catch (error) {
      // Some browsers decode HEIC through an image element only.
      if (!/^image\/hei[cf]$/.test(file.type)) throw Error('Gambar rusak atau tidak dapat dibaca.');
      const url = URL.createObjectURL(file);
      const source = new Image();
      source.src = url;
      try {
        await source.decode();
        return { source, width: source.naturalWidth, height: source.naturalHeight, release: () => URL.revokeObjectURL(url) };
      } catch {
        URL.revokeObjectURL(url);
        throw Error('Browser ini belum dapat membaca HEIC/HEIF. Konversikan gambar ke JPEG dan coba lagi.');
      }
    }
  }

  async function compress(file, progress = () => {}) {
    await validateFile(file);
    progress('Mendekode gambar…');
    const { source, width, height, release } = await decode(file);
    try {
      if (!width || !height || width * height > 40_000_000) throw Error('Dimensi gambar tidak valid atau melebihi 40 megapiksel.');
      const scale = Math.min(1, 1600 / width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw Error('Canvas tidak tersedia.');
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      progress('Mengonversi ke WebP…');
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .82));
      if (blob?.type !== 'image/webp') throw Error('Browser ini belum dapat menghasilkan WebP.');
      return { blob, width: canvas.width, height: canvas.height };
    } finally {
      release();
    }
  }

  function safeUrl(value, base, ownsBlob = () => false) {
    if (typeof value !== 'string' || !value || /[\u0000-\u0020\u007f<>"'\\]/.test(value)) return null;
    try {
      const parsed = new URL(value, base);
      if (parsed.username || parsed.password) return null;
      if (/^blob:/i.test(value)) return ownsBlob(value) ? value : null;
      if (/^https:\/\/[^/?#]/i.test(value)) return parsed.protocol === 'https:' ? parsed.href : null;
      if (/^[a-z][a-z\d+.-]*:|^\/\/|^[?#]/i.test(value)) return null;
      if (parsed.origin !== new URL(base).origin || !['https:', 'http:'].includes(parsed.protocol)) return null;
      const pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
      if (pathname.split('/').some(part => part === '..' || part === '.') || /[\\\u0000-\u001f]/.test(pathname)) return null;
      return parsed.href;
    } catch { return null; }
  }

  function createPreviews({ pending, adapter }) {
    const base = new URL('../', location.href).href;
    const urls = new Set();
    const cache = new Map();
    let revision = 0;

    async function read(entry, current) {
      const { value, asset = value } = entry;
      const sanitized = safeUrl(value, base);
      if (!sanitized) throw Error('URL gambar tidak diizinkan.');
      const bytes = pending.get(asset);
      let blob;
      if (bytes) blob = new Blob([bytes], { type: 'image/webp' });
      else if (repositoryImage.test(asset) && !/^https:/i.test(value)) {
        blob = await adapter().preview(asset);
        const suffix = extension(asset);
        const type = { svg: 'image/svg+xml', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[suffix];
        blob = new Blob([blob], { type });
      }
      if (current !== revision) throw Error('Pratinjau sudah ditutup.');
      if (!blob) return { url: sanitized, format: extension(new URL(sanitized).pathname)?.toUpperCase() };
      const url = URL.createObjectURL(blob);
      urls.add(url);
      return { url: safeUrl(url, base, key => urls.has(key)), bytes: blob.size, format: blob.type.split('/').at(-1).toUpperCase() };
    }

    return {
      load(entry) {
        if (!cache.has(entry.value)) cache.set(entry.value, read(entry, revision));
        return cache.get(entry.value);
      },
      clear() {
        revision++;
        urls.forEach(url => URL.revokeObjectURL(url));
        urls.clear();
        cache.clear();
      }
    };
  }

  function lazyPreviews() {
    const loaders = new WeakMap();
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        observer.unobserve(node);
        loaders.get(node)?.();
        loaders.delete(node);
      }
    }, { rootMargin: '160px' }) : null;
    return {
      load(node, callback) {
        if (!observer) return queueMicrotask(callback);
        loaders.set(node, callback);
        observer.observe(node);
      },
      clear() { observer?.disconnect(); }
    };
  }

  function summary(entry, image, source, withName = true) {
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const info = [
      withName ? entry.name || entry.value.split(/[?#]/, 1)[0].split('/').at(-1) : '',
      width && height ? `${width} × ${height} px · ${(width / height).toFixed(2)}:1` : '',
      source.format === 'SVG+XML' ? 'SVG' : source.format,
      source.bytes ? `${Math.max(1, Math.round(source.bytes / 1024))} KB` : ''
    ];
    return info.filter(Boolean).join(' · ');
  }

  function createViewer(dialog, previews) {
    const image = dialog.querySelector('#viewer-image');
    const stage = image.parentElement;
    const notice = dialog.querySelector('#viewer-status');
    const title = dialog.querySelector('#viewer-title');
    const details = dialog.querySelector('#viewer-meta');
    const position = dialog.querySelector('#viewer-position');
    const controls = Object.fromEntries([...dialog.querySelectorAll('[data-media-action]')].map(button => [button.dataset.mediaAction, button]));
    let entries = [];
    let index = 0;
    let zoom = 1;
    let step = 0;
    let trigger;

    function setZoom(value) {
      zoom = value;
      stage.dataset.zoom = String(zoom);
      controls.reset.textContent = zoom * 100 + '%';
      controls.out.disabled = zoom === 1 || image.hidden;
      controls.in.disabled = zoom === 3 || image.hidden;
      controls.reset.disabled = zoom === 1 || image.hidden;
      if (zoom === 1) stage.scrollTo(0, 0);
    }

    async function draw() {
      const request = ++step;
      const entry = entries[index];
      image.hidden = true;
      image.removeAttribute('src');
      previews.clear();
      setZoom(1);
      notice.textContent = 'Memuat gambar…';
      title.textContent = [entry.id, entry.en === entry.id ? '' : entry.en].filter(Boolean).join(' / ');
      details.textContent = '';
      position.textContent = `${index + 1} / ${entries.length}`;
      controls.previous.disabled = index === 0;
      controls.next.disabled = index === entries.length - 1;
      try {
        const source = await previews.load(entry);
        if (request !== step || !dialog.open) return;
        image.src = source.url;
        await image.decode();
        if (request !== step || !dialog.open) return;
        image.alt = title.textContent || entry.name || 'Pratinjau gambar';
        image.hidden = false;
        notice.textContent = '';
        details.textContent = summary(entry, image, source);
        setZoom(1);
      } catch {
        if (request === step && dialog.open) notice.textContent = 'Gambar tidak dapat ditampilkan.';
      }
    }

    function navigate(change) {
      const next = index + change;
      if (!entries[next]) return;
      const focus = document.activeElement;
      index = next;
      draw();
      if (focus.disabled) (change > 0 ? controls.previous : controls.next).focus();
    }
    const actions = {
      close: () => dialog.close(),
      previous: () => navigate(-1),
      next: () => navigate(1),
      in: () => setZoom(Math.min(3, zoom + 1)),
      out: () => setZoom(Math.max(1, zoom - 1)),
      reset: () => setZoom(1)
    };
    for (const [name, control] of Object.entries(controls)) {
      control.addEventListener('click', () => {
        actions[name]();
        if (dialog.open && control.disabled) (controls.reset.disabled ? controls.in : controls.reset).focus();
      });
    }
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (event.key === 'Tab') {
        const focusable = [...dialog.querySelectorAll('button:not(:disabled), [tabindex="0"]')];
        const end = event.shiftKey ? focusable[0] : focusable.at(-1);
        if (document.activeElement === end) {
          event.preventDefault();
          (event.shiftKey ? focusable.at(-1) : focusable[0]).focus();
        }
      }
    });
    dialog.addEventListener('close', () => {
      step++;
      image.hidden = true;
      image.removeAttribute('src');
      previews.clear();
      entries = [];
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      trigger = null;
    });
    stage.tabIndex = 0;
    stage.setAttribute('aria-label', 'Area gambar');

    return {
      open(images, current, source) {
        const match = images.findIndex(entry => current.item ? entry.item === current.item : entry.value === current.value);
        entries = match < 0 ? [current, ...images] : images;
        index = Math.max(0, match);
        trigger = source;
        if (!dialog.open) dialog.showModal();
        draw();
      },
      close() { if (dialog.open) dialog.close(); }
    };
  }

  function galleryTitle(item, number) {
    for (const [lang, prefix] of [['id', 'Dokumentasi'], ['en', 'Documentation']]) item.title[lang] = `${prefix} ${number}`;
  }

  const defaultTitle = { id: /^Dokumentasi\s+\d+$/i, en: /^Documentation\s+\d+$/i };
  function renumberGallery(items) {
    let number = 0;
    for (const item of items) {
      const id = defaultTitle.id.test(item.title?.id?.trim());
      const en = defaultTitle.en.test(item.title?.en?.trim());
      if (!id && !en) continue;
      number++;
      if (id) item.title.id = `Dokumentasi ${number}`;
      if (en) item.title.en = `Documentation ${number}`;
    }
  }

  function nextGalleryNumber(items) {
    let highest = 0n;
    for (const item of items) {
      for (const lang of ['id', 'en']) {
        const title = item.title?.[lang]?.trim();
        if (!defaultTitle[lang].test(title)) continue;
        const number = BigInt(title.match(/\d+$/)[0]);
        if (number > highest) highest = number;
      }
    }
    return highest + 1n;
  }

  window.StudioMedia = Object.freeze({ safeFilename, validateFile, compress, createPreviews, lazyPreviews, createViewer, summary, galleryTitle, renumberGallery, nextGalleryNumber, safeUrl });
})();
