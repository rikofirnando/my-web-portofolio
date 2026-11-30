/* Map the independent timeline order to the Experience dialog. */
'use strict';
window.renderCareerTimeline = ({ data, t, label, escape, icon }) => {
  function careerTimelineMarkup() {
    const positions = new Map(data.experience.map((item, index) => [item.id, index]));
    const timeline = data.careerTimeline;
    if (!timeline.length) return '';
    return `<div class="career-timeline" aria-labelledby="career-timeline-heading"><h3 id="career-timeline-heading">${escape(label('careerTimelineTitle'))}</h3><ol class="career-timeline-list" role="list">${timeline.map(item => {
      const period = t(item.period).replace(/\s*\([^)]*\)/g, '').trim();
      const index = positions.get(item.experienceId);
      const heading = `<strong class="career-timeline-role">${escape(t(item.role))}</strong><span class="career-timeline-company">${escape(item.company)}</span>`;
      const meta = `<span class="meta">${escape(period)}</span>`;
      const content = index === undefined
        ? `<div class="career-timeline-trigger career-timeline-static">${heading}<span class="career-timeline-footer">${meta}</span></div>`
        : `<button class="career-timeline-trigger" type="button" data-experience-open="${index}" aria-label="${escape(`${t(item.role)} — ${item.company}. ${period}. ${label('experienceHint')}`)}" aria-haspopup="dialog" aria-controls="experience-dialog">${heading}<span class="career-timeline-footer">${meta}<span class="career-timeline-hint" aria-hidden="true">${escape(label('experienceHint'))}${icon('arrow')}</span></span></button>`;
      return `<li class="career-timeline-item">${content}</li>`;
    }).join('')}</ol></div>`;
  }

  return careerTimelineMarkup();
};
