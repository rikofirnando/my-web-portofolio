/* Edit gallery content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  const gallery = [
    ['workshop', 'Dokumentasi pelatihan jaringan', 'Network training documentation'],
    ['discussion', 'Kolaborasi dan diskusi teknis', 'Technical collaboration and discussion'],
    ['presentation', 'Presentasi dan berbagi pengetahuan', 'Presentation and knowledge sharing'],
    ['coding', 'Pengujian dan pekerjaan teknis', 'Testing and technical work'],
    ['community', 'Kegiatan komunitas IT', 'IT community activity'],
    ['design', 'Perancangan solusi sistem', 'System solution design'],
    ['learning', 'Pembelajaran dan sertifikasi', 'Learning and certification'],
    ['planning', 'Perencanaan implementasi', 'Implementation planning'],
    ['review', 'Review kualitas dan dokumentasi', 'Quality and documentation review'],
    ['photography', 'Dokumentasi implementasi', 'Implementation documentation'],
    ['mentoring', 'Mentoring dan pendampingan', 'Mentoring and guidance'],
    ['volunteer', 'Kontribusi dan kegiatan sosial', 'Contribution and social activity'],
  ].map(([id, title, en]) => ({
    id,
    image: `assets/images/gallery/${id}.svg`,
    title: bilingual(title, en),
    description: bilingual(
      'Dokumentasi visual terkait perjalanan profesional Riko Firnando.',
      'Visual documentation from Riko Firnando’s professional journey.'
    ),
    featured: !['mentoring', 'volunteer'].includes(id),
  }));
  Object.assign(window.PORTFOLIO_DATA, {
    gallery
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    galleryTitle: bilingual('Galeri', 'Gallery'),
    galleryViewAll: bilingual('Lihat Semua Galeri', 'View Full Gallery'),
    galleryClose: bilingual('Tutup galeri', 'Close gallery'),
    galleryPhoto: bilingual('Lihat foto', 'View photo'),
    galleryPrevious: bilingual('Foto sebelumnya', 'Previous photo'),
    galleryNext: bilingual('Foto berikutnya', 'Next photo'),
    galleryPreview: bilingual(
      'Dokumentasi kegiatan dan perjalanan profesional',
      'Professional activity and journey documentation'
    ),
    galleryIntro: bilingual(
      'Koleksi dokumentasi kegiatan, pembelajaran, dan pekerjaan teknis.',
      'A collection of activity, learning, and technical-work documentation.'
    ),
    galleryEmpty: bilingual('Belum ada dokumentasi galeri.', 'No gallery documentation yet.'),
    galleryImageFallback: bilingual(
      'Dokumentasi visual belum tersedia',
      'Visual documentation is not available'
    )
  });
})();
