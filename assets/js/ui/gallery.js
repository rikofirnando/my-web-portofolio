/* Gallery enhancement. Content and featured selections live in assets/js/data/gallery.js. */
'use strict';
window.createPortfolioGallery = ({ data, t, label, escape, safeUrl, icon }) => {
  let dialog;
  let lightbox;
  let opener;
  let photoOpener;
  let activePhoto = '';
  let outsidePress = false;
  const items = () => Array.isArray(data.gallery) ? data.gallery : [];
  const fallback = () => `<svg viewBox="0 0 640 400" role="img" aria-label="${escape(label('galleryImageFallback'))}"><rect width="640" height="400" fill="currentColor" opacity=".08"/><path d="M160 290 260 170l80 90 60-60 80 90H160Z" fill="currentColor" opacity=".35"/><circle cx="405" cy="115" r="32" fill="currentColor" opacity=".35"/></svg>`;
  function image(item, decorative = false, fullSize = false) {
    const src = safeUrl(item.image, true);
    return `<div class="gallery-image"${decorative ? ' aria-hidden="true"' : ''}>${src ? `<img src="${escape(src)}" alt="${decorative ? '' : escape(t(item.title))}"${fullSize ? '' : ' width="640" height="400"'} loading="lazy" decoding="async">` : fallback()}</div>`;
  }
  function gridMarkup() {
    return items().length ? `<div class="gallery-grid">${items().map(item => `<figure class="gallery-card" data-gallery-id="${escape(item.id)}"><button type="button" class="gallery-grid-photo" data-gallery-preview="${escape(item.id)}" aria-label="${escape(`${label('galleryPhoto')}: ${t(item.title)}`)}" aria-haspopup="dialog" aria-controls="gallery-lightbox">${image(item)}</button><figcaption><h3>${escape(t(item.title))}</h3>${t(item.description) ? `<p>${escape(t(item.description))}</p>` : ''}</figcaption></figure>`).join('')}</div>` : `<p class="gallery-empty">${escape(label('galleryEmpty'))}</p>`;
  }
  function slide(item, decorative) {
    return `<button type="button" class="gallery-slide" data-gallery-preview="${escape(item.id)}" aria-label="${escape(`${label('galleryPhoto')}: ${t(item.title)}`)}" aria-haspopup="dialog" aria-controls="gallery-lightbox"${decorative ? ' aria-hidden="true" tabindex="-1"' : ''}>${image(item, decorative)}</button>`;
  }
  function markup() {
    const featured = items().filter(item => item.featured === true).slice(0, 10);
    // Five cards cover the 1120px container even at the smaller 256px card size.
    // Repeat short selections so neither half of the looping track can expose a gap.
    const minimumLoopCards = 5;
    const repeats = featured.length ? Math.ceil(minimumLoopCards / featured.length) : 0;
    const group = decorative => `<div class="gallery-marquee-group"${decorative ? ' aria-hidden="true"' : ''}>${Array.from({ length: repeats }, (_, index) => featured.map(item => slide(item, decorative || index > 0)).join('')).join('')}</div>`;
    return `<section id="galeri" class="section gallery-section" aria-labelledby="heading-galeri" tabindex="-1"><div class="container"><div class="section-lead"><div class="section-heading"><h2 id="heading-galeri">${escape(label('galleryTitle'))}</h2></div></div>${featured.length ? `<div class="gallery-marquee" tabindex="0" role="region" aria-label="${escape(label('galleryPreview'))}"><div class="gallery-marquee-track">${group(false)}${group(true)}</div></div>` : `<p class="gallery-empty">${escape(label('galleryEmpty'))}</p>`}<div class="gallery-actions"><button type="button" class="button primary" data-gallery-open aria-haspopup="dialog" aria-controls="gallery-dialog">${escape(label('galleryViewAll'))}${icon('arrow')}</button></div></div></section>`;
  }
  function imageFallback(img) {
    if (!(img instanceof HTMLImageElement) || !img.closest('.gallery-image')) return;
    img.parentElement.innerHTML = fallback();
  }
  function syncScrollLock() {
    document.body.classList.toggle('gallery-modal-open', Boolean(dialog?.open || lightbox?.open));
  }
  function lightboxMarkup(item) {
    return `<div class="gallery-panel gallery-lightbox-panel"><div class="gallery-lightbox-header"><button type="button" class="icon-button" data-gallery-lightbox-close aria-label="${escape(label('galleryClose'))}">${icon('close')}</button></div><figure class="gallery-lightbox-figure">${image(item, false, true)}<figcaption><h2 id="gallery-lightbox-title">${escape(t(item.title))}</h2>${t(item.description) ? `<p>${escape(t(item.description))}</p>` : ''}</figcaption></figure><div class="gallery-lightbox-navigation"><button type="button" class="button secondary" data-gallery-step="-1" aria-label="${escape(label('galleryPrevious'))}">${icon('arrow')}${escape(label('galleryPrevious'))}</button><button type="button" class="button secondary" data-gallery-step="1" aria-label="${escape(label('galleryNext'))}">${escape(label('galleryNext'))}${icon('arrow')}</button></div></div>`;
  }
  function showPhoto(trigger) {
    const item = items().find(photo => photo.id === trigger.dataset.galleryPreview);
    if (!item || !lightbox) return;
    photoOpener = trigger;
    activePhoto = item.id;
    lightbox.innerHTML = lightboxMarkup(item);
    lightbox.showModal();
    syncScrollLock();
  }
  function setup() {
    if (!document.getElementById('galeri')) return;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'gallery-dialog';
      dialog.className = 'gallery-dialog';
      dialog.setAttribute('aria-labelledby', 'gallery-dialog-title');
      dialog.setAttribute('aria-describedby', 'gallery-dialog-intro');
      document.body.append(dialog);
      dialog.addEventListener('pointerdown', event => { outsidePress = event.target === dialog; });
      dialog.addEventListener('click', event => {
        const photo = event.target.closest('[data-gallery-preview]');
        if (photo) { showPhoto(photo); return; }
        if (event.target.closest('[data-gallery-close]') || (event.target === dialog && outsidePress)) dialog.close();
      });
      dialog.addEventListener('keydown', event => {
        if (event.key === 'Escape' && dialog.open) {
          event.preventDefault();
          dialog.close();
        }
      });
      dialog.addEventListener('close', () => {
        syncScrollLock();
        opener?.isConnected && opener.focus({ preventScroll: true });
      });
      document.addEventListener('error', event => imageFallback(event.target), true);
      lightbox = document.createElement('dialog');
      lightbox.id = 'gallery-lightbox';
      lightbox.className = 'gallery-dialog gallery-lightbox';
      lightbox.setAttribute('aria-labelledby', 'gallery-lightbox-title');
      document.body.append(lightbox);
      let lightboxOutsidePress = false;
      lightbox.addEventListener('pointerdown', event => { lightboxOutsidePress = event.target === lightbox; });
      lightbox.addEventListener('click', event => {
        const step = event.target.closest('[data-gallery-step]');
        if (step) {
          const list = items();
          const index = list.findIndex(item => item.id === activePhoto);
          const next = list[(index + Number(step.dataset.galleryStep) + list.length) % list.length];
          activePhoto = next.id;
          lightbox.innerHTML = lightboxMarkup(next);
          lightbox.querySelector(`[data-gallery-step="${step.dataset.galleryStep}"]`).focus({ preventScroll: true });
          return;
        }
        if (event.target.closest('[data-gallery-lightbox-close]') || (event.target === lightbox && lightboxOutsidePress)) lightbox.close();
      });
      lightbox.addEventListener('cancel', event => { event.preventDefault(); lightbox.close(); });
      lightbox.addEventListener('keydown', event => {
        if (event.key === 'Escape' && lightbox.open) {
          event.preventDefault();
          event.stopPropagation();
          lightbox.close();
        }
      });
      lightbox.addEventListener('close', () => {
        syncScrollLock();
        if (photoOpener?.isConnected) photoOpener.focus({ preventScroll: true });
      });
    }
    const wasOpen = dialog.open;
    dialog.innerHTML = `<div class="gallery-panel"><div class="gallery-dialog-header"><div><h2 id="gallery-dialog-title">${escape(label('galleryTitle'))}</h2><p id="gallery-dialog-intro">${escape(label('galleryIntro'))}</p></div><button type="button" class="icon-button" data-gallery-close aria-label="${escape(label('galleryClose'))}" autofocus>${icon('close')}</button></div><div class="gallery-dialog-content">${gridMarkup()}</div></div>`;
    document.querySelector('[data-gallery-open]').addEventListener('click', event => {
      opener = event.currentTarget;
      dialog.showModal();
      syncScrollLock();
      dialog.querySelector('.gallery-panel').scrollTop = 0;
    });
    document.querySelector('.gallery-marquee')?.addEventListener('click', event => {
      const photo = event.target.closest('[data-gallery-preview]');
      if (photo) showPhoto(photo);
    });
    window.setupDragSlider?.(document.querySelector('.gallery-marquee'), '.gallery-marquee-track', '.gallery-marquee-group');
    if (wasOpen) {
      opener = document.querySelector('[data-gallery-open]');
      dialog.querySelector('[data-gallery-close]').focus({ preventScroll: true });
    }
    if (lightbox.open && activePhoto) {
      const item = items().find(photo => photo.id === activePhoto);
      photoOpener = document.querySelector(`.gallery-marquee [data-gallery-preview="${CSS.escape(activePhoto)}"]`) || dialog.querySelector(`[data-gallery-preview="${CSS.escape(activePhoto)}"]`);
      if (item) {
        lightbox.innerHTML = lightboxMarkup(item);
        lightbox.querySelector('[data-gallery-lightbox-close]').focus({ preventScroll: true });
      } else lightbox.close();
    }
    document.querySelectorAll('.gallery-image img').forEach(img => {
      if (img.complete && !img.naturalWidth) imageFallback(img);
    });
  }
  return { markup, setup };
};
