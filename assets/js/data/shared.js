/* Shared bilingual helpers and interface labels. Load before section data. */
(() => {
  'use strict';
  const bilingual = (id, en = id) => ({ id, en });
  const bilingualList = (id, en = id) => ({ id, en });
  const photo = (id) => ({
    id,
    image: '',
    caption: bilingual('Dokumentasi foto belum tersedia', 'Education photo documentation pending'),
    featured: true,
  });
  window.PortfolioContent = { bilingual, bilingualList, photo };
  window.PORTFOLIO_DATA = { ui: {
    nav: bilingual(
      [
        'Beranda',
        'Tentang',
        'Pendidikan',
        'Pengalaman',
        'Keahlian',
        'Pelatihan',
        'Proyek',
        'Kontak',
      ],
      ['Home', 'About', 'Education', 'Experience', 'Skills', 'Training', 'Projects', 'Contact']
    ),
    sections: bilingual(
      [
        'Tentang',
        'Pendidikan',
        'Pengalaman',
        'Keahlian',
        'Pelatihan & sertifikasi',
        'Proyek pilihan',
        'Mari terhubung',
      ],
      [
        'About',
        'Education',
        'Experience',
        'Skills',
        'Training & certifications',
        'Selected projects',
        'Let’s connect',
      ]
    ),
    experienceHint: bilingual('Klik untuk lihat detail', 'Click to view details'),
    detailClose: bilingual('Tutup detail', 'Close details'),
    unavailable: bilingual('Tautan ini belum tersedia.', 'This link is not yet available.'),
    light: bilingual('Aktifkan mode terang', 'Switch to light mode'),
    dark: bilingual('Aktifkan mode gelap', 'Switch to dark mode'),
    menu: bilingual('Menu', 'Menu'),
    back: bilingual('Kembali ke atas', 'Back to top'),
    skip: bilingual('Lewati ke konten utama', 'Skip to main content'),
    sample: bilingual('', ''),
    mainNav: bilingual('Navigasi utama', 'Main navigation'),
    mobileNav: bilingual('Navigasi mobile', 'Mobile navigation'),
    noJs: bilingual(
      'Konten tetap dapat dibaca. Aktifkan JavaScript untuk mengganti bahasa, tema, dan menyalin email.',
      'You can still read the content. Enable JavaScript to change language, theme, and copy email.'
    ),
    lightName: bilingual('Terang', 'Light'),
    darkName: bilingual('Gelap', 'Dark'),
    language: bilingual('Pilih bahasa', 'Choose language'),
    errorTitle: bilingual('Halaman tidak ditemukan', 'Page not found'),
    errorDescription: bilingual(
      'Alamat ini mungkin sudah berpindah atau belum tersedia.',
      'This address may have moved or may not exist.'
    ),
    home: bilingual('Kembali ke Beranda', 'Back to Home'),
    errorPageTitle: bilingual('404 / Halaman tidak ditemukan', '404 / Page not found')
  } };
})();
