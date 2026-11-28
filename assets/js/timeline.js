/* Uses the same experience array and modal indices as the cards. */
'use strict';
window.renderCareerTimeline = ({ data, t, label, escape, icon }) => {
  function careerTimelineMarkup() {
    // Keep the source array's newest-first order and original modal indices.
    return `<div class="career-timeline" aria-labelledby="career-timeline-heading"><h3 id="career-timeline-heading">${escape(label('careerTimelineTitle'))}</h3><ol class="career-timeline-list" role="list">${data.experience.map((item, index) => {
      const period = t(item.period).replace(/\s*\([^)]*\)/g, '').trim();
      return `<li class="career-timeline-item"><button class="career-timeline-trigger" type="button" data-experience-open="${index}" aria-label="${escape(`${t(item.role)} — ${item.company}. ${period}. ${label('experienceHint')}`)}" aria-haspopup="dialog" aria-controls="experience-dialog"><strong class="career-timeline-role">${escape(t(item.role))}</strong><span class="career-timeline-company">${escape(item.company)}</span><span class="career-timeline-footer"><span class="meta">${escape(period)}</span><span class="career-timeline-hint" aria-hidden="true">${escape(label('experienceHint'))}${icon('arrow')}</span></span></button></li>`;
    }).join('')}</ol></div>`;
  }

  return careerTimelineMarkup();
};
