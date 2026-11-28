/* Edit contact content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  // Single source for the public email link, display and clipboard action.
  const email = 'rikofirnando73@yahoo.com';
  window.PORTFOLIO_DATA.profile.email = email;
  
  Object.assign(window.PORTFOLIO_DATA, {
    contacts: [
      { id: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/6289629678468' },
      { id: 'email', label: 'Email', url: `mailto:${email}` },
      { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/riko-firnando/' },
      { id: 'github', label: 'GitHub', url: 'https://github.com/rikofirnando' },
      { id: 'discord', label: 'Discord', url: 'https://discordapp.com/users/474390620299984906' },
      { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@mamangengineer' },
      { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/firnando.riko73/' },
      { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/rikofirnando37/' },
      { id: 'threads', label: 'Threads', url: 'https://www.threads.com/@riko_firnando37' },
      { id: 'quora', label: 'Quora', url: 'https://www.quora.com/profile/Riko-Firnando' },
    ]
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    contactIntro: bilingual(
      'Terhubung melalui sepuluh kanal kontak dan media sosial yang tersedia.',
      'Connect through the ten available contact and social-media channels.'
    ),
    contactMe: bilingual('Hubungi Saya', 'Contact Me'),
    copy: bilingual('Salin email', 'Copy email'),
    copied: bilingual('Alamat email berhasil disalin.', 'Email address copied.'),
    copyFailed: bilingual(
      'Belum bisa menyalin otomatis. Pilih dan salin alamat email secara manual.',
      'Automatic copying is unavailable. Select and copy the email manually.'
    ),
    copying: bilingual('Menyalin…', 'Copying…'),
    contactSample: bilingual('', '')
  });
})();
