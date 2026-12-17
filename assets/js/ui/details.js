/* Existing Experience, Skills and Training dialogs; shared by cards and timeline. */
'use strict';
window.createDetailDialogs = ({ data, t, label, escape, icon, $, credentialBody, learningCollection, textBlock, detailList, skillItems }) => {
  let experienceDialog;
  let experienceOpener;
  let activeExperienceIndex = -1;
  let contentDialog;
  let contentOpener;
  let activeDetail = '';
  const isTool = item => item.type === 'tool' || (item.type !== 'skill' && Boolean(item.toolGroup));
  function toolDialogContent() {
    const panel = document.createElement('div');
    panel.className = 'experience-dialog-panel';
    const header = document.createElement('header');
    header.className = 'experience-dialog-header';
    const heading = document.createElement('h2');
    heading.id = 'content-dialog-heading';
    heading.textContent = label('toolsTitle');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'icon-button';
    close.dataset.contentClose = '';
    close.setAttribute('aria-label', label('detailClose'));
    close.textContent = '×';
    header.append(heading, close);
    const body = document.createElement('div');
    body.className = 'experience-dialog-content content-dialog-body tool-groups';
    const tools = data.skills.filter(isTool);
    if (!tools.length) {
      const empty = document.createElement('p');
      empty.textContent = label('learningEmpty');
      body.append(empty);
    }
    for (const item of tools) {
      const card = document.createElement('article');
      card.className = 'skill-card';
      const title = document.createElement('h3');
      title.textContent = t(item.title);
      const list = document.createElement('ul');
      list.className = 'description-list';
      for (const point of skillItems(item)) {
        const entry = document.createElement('li');
        entry.textContent = point;
        list.append(entry);
      }
      card.append(title, list);
      body.append(card);
    }
    panel.append(header, body);
    return panel;
  }
  function updateContentDialog() {
    if (activeDetail === 'tools') contentDialog.replaceChildren(toolDialogContent());
    else contentDialog.innerHTML = contentDialogMarkup(activeDetail);
  }
  function experienceDialogMarkup(item) {
    return `<div class="experience-dialog-panel"><header class="experience-dialog-header"><h2 id="experience-dialog-heading">${escape(label('experienceDialogTitle'))}</h2><button type="button" class="icon-button" data-experience-close aria-label="${escape(label('experienceClose'))}">${icon('close')}</button></header><div class="experience-dialog-content"><h3>${escape(t(item.role))}</h3><p class="organization">${escape(item.company)}</p><p class="meta">${escape(t(item.period))}</p>${textBlock(item.description)}<div class="experience-details">${detailList(label('responsibilities'), item.responsibilities)}${detailList(label('contributions'), item.contributions)}</div></div></div>`;
  }
  function setupExperienceDialog() {
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    if (!experienceDialog) {
      experienceDialog = document.createElement('dialog');
      experienceDialog.id = 'experience-dialog';
      experienceDialog.className = 'experience-dialog';
      experienceDialog.setAttribute('aria-labelledby', 'experience-dialog-heading');
      let outsidePress = false;
      experienceDialog.addEventListener('pointerdown', event => { outsidePress = event.target === experienceDialog; });
      experienceDialog.addEventListener('click', event => {
        if (event.target.closest('[data-experience-close]') || (event.target === experienceDialog && outsidePress)) experienceDialog.close();
      });
      experienceDialog.addEventListener('keydown', event => {
        if (event.key === 'Escape' && experienceDialog.open) {
          event.preventDefault();
          event.stopPropagation();
          experienceDialog.close();
        }
      });
      experienceDialog.addEventListener('cancel', event => { event.preventDefault(); experienceDialog.close(); });
      experienceDialog.addEventListener('close', () => {
        document.body.classList.remove('experience-modal-open');
        if (experienceOpener?.isConnected) experienceOpener.focus({ preventScroll: true });
        activeExperienceIndex = -1;
      });
      document.body.append(experienceDialog);
    }
    if (experienceDialog.open && activeExperienceIndex >= 0) {
      experienceOpener = $(`[data-experience-open="${activeExperienceIndex}"]`);
      experienceDialog.innerHTML = experienceDialogMarkup(data.experience[activeExperienceIndex]);
      $('[data-experience-close]', experienceDialog).focus({ preventScroll: true });
    }
  }
  function openExperience(trigger) {
    const index = Number(trigger.dataset.experienceOpen);
    const item = data.experience[index];
    if (!item || !experienceDialog) return;
    activeExperienceIndex = index;
    experienceOpener = trigger;
    experienceDialog.innerHTML = experienceDialogMarkup(item);
    experienceDialog.showModal();
    document.body.classList.add('experience-modal-open');
    $('[data-experience-close]', experienceDialog).focus({ preventScroll: true });
  }
  function contentDialogMarkup(key) {
    const [kind, index] = key.split('-');
    const titles = { skill: 'skillDialogTitle', training: 'trainingDialogTitle', certification: 'certifications', courses: 'courses', workshops: 'workshops' };
    let body;
    if (kind === 'courses' || kind === 'workshops') {
      body = learningCollection(kind);
    } else {
      const collections = { skill: data.skills, training: data.training, certification: data.certifications };
      const item = collections[kind]?.[Number(index)];
      if (!item) return '';
      body = kind === 'skill'
        ? `<h3>${escape(t(item.title))}</h3><ul class="description-list">${skillItems(item).map(point => `<li>${escape(point)}</li>`).join('')}</ul>`
        : credentialBody(item, kind, true);
    }
    return `<div class="experience-dialog-panel"><header class="experience-dialog-header"><h2 id="content-dialog-heading">${escape(label(titles[kind]))}</h2><button type="button" class="icon-button" data-content-close aria-label="${escape(label('detailClose'))}">${icon('close')}</button></header><div class="experience-dialog-content content-dialog-body">${body}</div></div>`;
  }
  function setupContentDialog() {
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    if (!contentDialog) {
      contentDialog = document.createElement('dialog');
      contentDialog.id = 'content-dialog';
      contentDialog.className = 'experience-dialog content-dialog';
      contentDialog.setAttribute('aria-labelledby', 'content-dialog-heading');
      let outsidePress = false;
      contentDialog.addEventListener('pointerdown', event => { outsidePress = event.target === contentDialog; });
      contentDialog.addEventListener('click', event => {
        if (event.target.closest('[data-content-close]') || (event.target === contentDialog && outsidePress)) contentDialog.close();
      });
      contentDialog.addEventListener('keydown', event => {
        if (event.key === 'Escape' && contentDialog.open) {
          event.preventDefault();
          event.stopPropagation();
          contentDialog.close();
        }
        if (activeDetail === 'tools' && event.key === 'Tab') {
          const focusables = [...contentDialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
          const first = focusables[0];
          const last = focusables.at(-1);
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      });
      contentDialog.addEventListener('cancel', event => { event.preventDefault(); contentDialog.close(); });
      contentDialog.addEventListener('close', () => {
        document.body.classList.remove('content-modal-open');
        contentOpener?.setAttribute('aria-expanded', 'false');
        if (contentOpener?.isConnected) contentOpener.focus({ preventScroll: true });
        activeDetail = '';
      });
      document.body.append(contentDialog);
    }
    if (contentDialog.open && activeDetail) {
      contentOpener = $(`[data-detail-open="${activeDetail}"]`);
      updateContentDialog();
      if (activeDetail === 'tools') contentOpener?.setAttribute('aria-expanded', 'true');
      $('[data-content-close]', contentDialog).focus({ preventScroll: true });
    }
  }
  function openContentDetail(trigger) {
    if (!contentDialog) return;
    activeDetail = trigger.dataset.detailOpen;
    contentOpener = trigger;
    updateContentDialog();
    contentDialog.showModal();
    if (activeDetail === 'tools') trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('content-modal-open');
    $('[data-content-close]', contentDialog).focus({ preventScroll: true });
  }

  return { setupExperienceDialog, setupContentDialog, openExperience, openContentDetail };
};
