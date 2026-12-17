/* Education photos are independent from the portfolio gallery. */
'use strict';
window.createEducationPhotos = ({ data, t, escape, safeUrl, icon, staticFallback }) => {
  let collection;
  let lightbox;
  let opener;
  let lightboxOpener;
  let activePhoto = '';
  let activeInstitution = -1;
  let sectionController;
  const ui = key => t(data.educationUi?.[key]) || '';
  const entries = () => Array.isArray(data.education) ? data.education : [];
  const photos = entry => (Array.isArray(entry?.photos) ? entry.photos : []).filter(photo => photo && typeof photo === 'object');
  const allPhotos = () => entries().flatMap((entry, institutionIndex) => entry.photoGallery
    ? photos(entry).map((photo, photoIndex) => ({ ...photo, institution: entry.institution || '', key: `${institutionIndex}-${photoIndex}` }))
    : []);
  const collectionPhotos = () => allPhotos().filter(photo => photo.key.startsWith(`${activeInstitution}-`));
  const caption = photo => typeof t(photo.caption) === 'string' ? t(photo.caption) : '';
  const photoLabel = photo => [ui('photo'), photo.institution, caption(photo)].filter(Boolean).join(' — ');
  const monogram = institution => institution.match(/\((\p{Lu}{2,6})\)\s*$/u)?.[1]
    || (institution.match(/\p{L}[\p{L}\p{M}]*/gu) || []).slice(0, 3).map(word => [...word][0]).join('').toUpperCase();
  function image(photo, fullSize = false) {
    const src = safeUrl(photo.image, true);
    const placeholder = staticFallback && !src
      ? `<span class="education-photo-placeholder" role="img" aria-label="${escape(ui('unavailable'))}">${escape(monogram(photo.institution))}</span>` : '';
    return `<span class="education-photo-media" data-education-photo="${photo.key}">${placeholder}${src ? `<img src="${escape(src)}" alt="${escape(photoLabel(photo))}"${fullSize ? '' : ' width="640" height="400"'} loading="lazy" decoding="async">` : ''}</span>`;
  }
  function photoButton(photo, duplicate = false, grid = false) {
    return `<button type="button" class="education-photo-button${grid ? ' education-grid-photo' : ''}" data-education-${grid ? 'enlarge' : 'open'}="${photo.key}" aria-label="${escape([ui('enlarge'), photoLabel(photo)].join(': '))}" aria-haspopup="dialog" aria-controls="education-lightbox"${duplicate ? ' data-education-duplicate aria-hidden="true" tabindex="-1"' : ''} disabled>${image(photo)}</button>`;
  }
  function markup(entry) {
    if (!entry.photoGallery) return '';
    const institutionIndex = entries().indexOf(entry);
    const items = photos(entry).map((photo, photoIndex) => ({ ...photo, institution: entry.institution || '', key: `${institutionIndex}-${photoIndex}` }));
    const featured = items.filter(photo => photo.featured === true).slice(0, 10);
    // 180px × 16/10 = 288px; four cards plus token gaps cover 1120px.
    const repeats = featured.length ? Math.ceil(4 / featured.length) : 0;
    const group = duplicate => `<div class="education-photo-group"${duplicate ? ' aria-hidden="true"' : ''}>${Array.from({ length: repeats }, (_, index) => featured.map(photo => photoButton(photo, duplicate || index > 0)).join('')).join('')}</div>`;
    return `<div class="education-photos">${featured.length ? `<div class="education-photo-strip" role="region" aria-label="${escape([ui('preview'), entry.institution].join(' — '))}"><div class="education-photo-track">${group(false)}${group(true)}</div></div>` : `<p class="education-photos-empty">${escape(ui('emptyFeatured'))}</p>`}${items.length ? `<div class="education-photos-actions"><button type="button" class="button secondary" data-education-collection="${institutionIndex}" aria-haspopup="dialog" aria-controls="education-dialog" disabled>${escape(ui('viewAll'))}${icon('arrow')}</button></div><details class="education-photos-static"><summary>${escape(ui('viewAll'))}</summary><div class="education-photos-grid">${items.map(photo => `<figure>${image(photo)}${caption(photo) ? `<figcaption>${escape(caption(photo))}</figcaption>` : ''}</figure>`).join('')}</div></details>` : ''}</div>`;
  }
  function gridMarkup() {
    const items = collectionPhotos();
    return items.length ? `<div class="education-photos-grid">${items.map(photo => `<figure class="education-photos-card">${photoButton(photo, false, true)}${caption(photo) ? `<figcaption>${escape(caption(photo))}</figcaption>` : ''}</figure>`).join('')}</div>` : `<p class="education-photos-empty">${escape(ui('empty'))}</p>`;
  }
  function closeButton(kind) {
    return `<button type="button" class="icon-button" data-education-close="${kind}" aria-label="${escape(ui('close'))}" autofocus>${icon('close')}</button>`;
  }
  function showPlaceholder(media) {
    if (media.querySelector('.education-photo-placeholder')) return;
    const institutionIndex = Number(media.dataset.educationPhoto.split('-')[0]);
    const placeholder = document.createElement('span');
    placeholder.className = 'education-photo-placeholder';
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', ui('unavailable'));
    placeholder.textContent = monogram(entries()[institutionIndex]?.institution || '');
    media.replaceChildren(placeholder);
  }
  function imageFallback(img) {
    if (img instanceof HTMLImageElement && img.parentElement?.hasAttribute('data-education-photo')) showPlaceholder(img.parentElement);
  }
  function refreshMedia(root) {
    root.querySelectorAll('[data-education-photo]').forEach(media => {
      const img = media.querySelector('img');
      if (!img || (img.complete && !img.naturalWidth)) showPlaceholder(media);
    });
  }
  function refreshImages(root) {
    root.querySelectorAll('.education-photo-button[disabled]').forEach(button => { button.disabled = false; });
    refreshMedia(root);
  }
  function syncScrollLock() {
    document.body.classList.toggle('education-photos-modal-open', Boolean(collection?.open || lightbox?.open));
  }
  function restoreFocus(target) {
    if (target?.isConnected) target.focus({ preventScroll: true });
  }
  function createDialog(kind) {
    const dialog = document.createElement('dialog');
    dialog.id = `education-${kind}`;
    dialog.className = `education-photos-dialog${kind === 'lightbox' ? ' education-photos-lightbox' : ''}`;
    dialog.setAttribute('aria-labelledby', `education-${kind}-title`);
    let outsidePress = false;
    dialog.addEventListener('pointerdown', event => { outsidePress = event.target === dialog; });
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-education-close]') || (event.target === dialog && outsidePress)) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dialog.open) {
        event.preventDefault();
        event.stopPropagation();
        dialog.close();
      }
    });
    dialog.addEventListener('cancel', event => { event.preventDefault(); dialog.close(); });
    dialog.addEventListener('close', () => {
      syncScrollLock();
      restoreFocus(kind === 'lightbox' ? lightboxOpener : opener);
    });
    document.body.append(dialog);
    return dialog;
  }
  function lightboxMarkup(photo) {
    const canNavigate = collectionPhotos().length > 1;
    return `<div class="education-photos-panel"><header class="education-photos-header"><h2 id="education-lightbox-title">${escape(photo.institution)}</h2>${closeButton('lightbox')}</header><figure class="education-photos-full">${image(photo, true)}<figcaption>${escape(caption(photo) || photo.institution)}</figcaption></figure><div class="education-lightbox-navigation"><button type="button" class="button secondary" data-education-step="-1" aria-label="${escape(ui('previous'))}"${canNavigate ? '' : ' disabled'}>${icon('arrow')}${escape(ui('previous'))}</button><button type="button" class="button secondary" data-education-step="1" aria-label="${escape(ui('next'))}"${canNavigate ? '' : ' disabled'}>${escape(ui('next'))}${icon('arrow')}</button></div></div>`;
  }
  function openPhoto(trigger) {
    const key = trigger.dataset.educationOpen ?? trigger.dataset.educationEnlarge;
    const photo = allPhotos().find(item => item.key === key);
    if (!photo || !lightbox) return;
    activeInstitution = Number(key.split('-')[0]);
    lightboxOpener = trigger.hasAttribute('data-education-duplicate')
      ? document.getElementById('pendidikan').querySelector(`[data-education-open="${key}"]:not([data-education-duplicate])`) || trigger
      : trigger;
    activePhoto = key;
    lightbox.innerHTML = lightboxMarkup(photo);
    refreshImages(lightbox);
    lightbox.showModal();
    syncScrollLock();
  }
  function openCollection(trigger) {
    activeInstitution = Number(trigger.dataset.educationCollection ?? trigger.dataset.educationOpen?.split('-')[0]);
    opener = trigger.hasAttribute('data-education-duplicate')
      ? document.getElementById('pendidikan').querySelector(`[data-education-open="${trigger.dataset.educationOpen}"]:not([data-education-duplicate])`) || trigger
      : trigger;
    collection.querySelector('#education-dialog-title').textContent = `${ui('title')}: ${entries()[activeInstitution]?.institution || ''}`;
    collection.querySelector('.education-photos-content').innerHTML = gridMarkup();
    refreshImages(collection);
    collection.showModal();
    collection.querySelector('.education-photos-panel').scrollTop = 0;
    syncScrollLock();
  }
  function setup() {
    const section = document.getElementById('pendidikan');
    if (!section) return;
    refreshMedia(section);
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    sectionController?.abort();
    sectionController = new AbortController();
    if (!collection) {
      collection = createDialog('dialog');
      collection.setAttribute('aria-describedby', 'education-dialog-intro');
      lightbox = createDialog('lightbox');
      collection.addEventListener('click', event => {
        const trigger = event.target.closest('[data-education-enlarge]');
        if (trigger) openPhoto(trigger);
      });
      lightbox.addEventListener('click', event => {
        const step = event.target.closest('[data-education-step]');
        if (!step) return;
        const list = collectionPhotos();
        const index = list.findIndex(photo => photo.key === activePhoto);
        const next = list[(index + Number(step.dataset.educationStep) + list.length) % list.length];
        if (!next) return;
        activePhoto = next.key;
        lightbox.innerHTML = lightboxMarkup(next);
        refreshImages(lightbox);
        lightbox.querySelector(`[data-education-step="${step.dataset.educationStep}"]`).focus({ preventScroll: true });
      });
      document.addEventListener('error', event => imageFallback(event.target), true);
    }
    const wasOpen = collection.open;
    const wasEnlarged = lightbox.open;
    const openerKey = opener?.dataset.educationOpen;
    const openerInstitution = opener?.dataset.educationCollection;
    collection.innerHTML = `<div class="education-photos-panel"><header class="education-photos-header"><div><h2 id="education-dialog-title">${escape(ui('title'))}: ${escape(entries()[activeInstitution]?.institution || '')}</h2><p id="education-dialog-intro">${escape(ui('intro'))}</p></div>${closeButton('dialog')}</header><div class="education-photos-content">${gridMarkup()}</div></div>`;
    if (wasOpen) {
      opener = openerKey != null ? section.querySelector(`[data-education-open="${openerKey}"]:not([data-education-duplicate])`) : section.querySelector(`[data-education-collection="${openerInstitution}"]`);
      if (wasEnlarged) {
        const photo = allPhotos().find(item => item.key === activePhoto);
        lightboxOpener = collection.querySelector(`[data-education-enlarge="${activePhoto}"]`);
        if (photo) {
          lightbox.innerHTML = lightboxMarkup(photo);
          refreshImages(lightbox);
          lightbox.querySelector('[data-education-close]').focus({ preventScroll: true });
        } else lightbox.close();
      } else collection.querySelector('[data-education-close]').focus({ preventScroll: true });
    }
    if (wasEnlarged && !wasOpen) {
      const photo = allPhotos().find(item => item.key === activePhoto);
      lightboxOpener = section.querySelector(`[data-education-open="${activePhoto}"]:not([data-education-duplicate])`);
      if (photo) {
        lightbox.innerHTML = lightboxMarkup(photo);
        refreshImages(lightbox);
        lightbox.querySelector('[data-education-close]').focus({ preventScroll: true });
      } else lightbox.close();
    }
    section.querySelectorAll('[data-education-open], [data-education-collection]').forEach(button => { button.disabled = false; });
    section.addEventListener('click', event => {
      const photo = event.target.closest('[data-education-open]');
      if (photo) { openPhoto(photo); return; }
      const collectionTrigger = event.target.closest('[data-education-collection]');
      if (collectionTrigger) openCollection(collectionTrigger);
    }, { signal: sectionController.signal });
    section.querySelectorAll('.education-photo-strip').forEach(strip => window.setupDragSlider?.(strip, '.education-photo-track', '.education-photo-group'));
    refreshImages(collection);
  }
  return { markup, setup };
};
