/* Edit education content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  const education = [
    {
      institution: 'Politeknik Elektronika Negeri Surabaya (PENS)',
      degree: bilingual(
        'Program Pembelajaran Jarak Jauh (Diploma 3)',
        'Distance Learning Program (Three-year diploma)'
      ),
      major: bilingual('Teknik Informatika', 'Informatics'),
      period: bilingual('September 2020 – Agustus 2024', 'September 2020 – August 2024'),
      description: bilingualList(
        [
          'IPK: 3,47.',
          'Mengikuti perkuliahan, mengambil pelatihan online, dan mengisi waktu dengan tenis meja.',
          'Kuliah kedua di PENS mengambil jurusan Program Jarak Jauh Teknik Informatika tingkat Diploma 3 di Sub Kampus SMK IPTEK Tangerang Selatan tahun 2020 hingga lulus dengan Beasiswa KIP.',
        ],
        [
          'GPA: 3.47.',
          'Attended lectures, took online training, and spent free time playing table tennis.',
          'My second degree was the Informatics distance-learning Diploma 3 program at the SMK IPTEK Tangerang Selatan subcampus, completed from 2020 to graduation with a KIP scholarship.',
        ]
      ),
      photoGallery: true,
      photos: [photo('pens-photo-1')],
    },
    {
      institution: 'Universitas Pramita Indonesia (UNPRI)',
      degree: bilingual('Teknik Informatika (Strata 1 / S1)', 'Informatics (Bachelor’s degree)'),
      major: bilingual('Kelas reguler malam', 'Regular evening class'),
      period: bilingual('September 2019 – Juli 2024', 'September 2019 – July 2024'),
      description: bilingualList(
        [
          'IPK: 3,50.',
          'Barisan Islam Dunia Kampus (BIDIK).',
          'Himpunan Mahasiswa Informatika (HMIF).',
          'Pernah menjadi asisten dosen (AsDos) lab komputer.',
          'Kuliah pertama di UNPRI mengambil jurusan Teknik Informatika jenjang S1 kelas reguler malam dengan sebagian beasiswa di semester tiga.',
        ],
        [
          'GPA: 3.50.',
          'Barisan Islam Dunia Kampus (BIDIK) student organization.',
          'Informatics Student Association (HMIF).',
          'Served as a computer laboratory teaching assistant.',
          'My first degree was Informatics at UNPRI in the regular evening class, with a partial scholarship in the third semester.',
        ]
      ),
      photoGallery: true,
      photos: [photo('unpri-photo-1')],
    },
    {
      institution: 'SMK Prima Bakti',
      degree: bilingual('Sekolah Menengah Kejuruan', 'Vocational high school'),
      major: bilingual('Teknik Komputer Jaringan', 'Computer and Network Engineering'),
      period: bilingual('Agustus 2017 – Agustus 2019', 'August 2017 – August 2019'),
      description: bilingualList(
        [
          'OSIS sebagai seksi kebangsaan, Karate, Klub Bahasa Inggris (English Club), dan Musik.',
          'Terkadang menyampaikan pidato dalam bahasa Inggris pada upacara pengibaran bendera setiap hari Senin.',
          'Mengikuti lomba pidato berbahasa Inggris tahun 2019 di INSAN Pembangunan.',
          'Mengikuti Lomba Keterampilan Siswa (LKS) IT Network System Administration 2019 di SMK Miftahul Jannah Curug.',
          'Meraih juara 3 lomba Karate INKAI tingkat se-Kabupaten Tangerang.',
        ],
        [
          'Student council nationality section, Karate, English Club, and Music.',
          'Occasionally delivered English speeches during Monday flag ceremonies.',
          'Joined the 2019 English speech competition at INSAN Pembangunan.',
          'Joined the 2019 IT Network System Administration Student Skills Competition at SMK Miftahul Jannah Curug.',
          'Won third place in the INKAI Karate competition across Tangerang Regency.',
        ]
      ),
      photoGallery: true,
      photos: [photo('smk-prima-bakti-photo-1')],
    },
    {
      institution: 'SMP Darussalam Panongan',
      degree: bilingual('Sekolah Menengah Pertama', 'Junior high school'),
      major: bilingual('Pendidikan umum', 'General education'),
      period: bilingual('2013 – 2017'),
      description: bilingualList(
        [
          'Mengikuti kegiatan ekstrakurikuler Pencak Silat.',
          'Di luar sekolah mengikuti beladiri Taekwondo.',
        ],
        [
          'Participated in Pencak Silat extracurricular activities.',
          'Practiced Taekwondo outside school.',
        ]
      ),
      photos: [],
    },
    {
      institution: 'SDN Mekar Bakti 1',
      degree: bilingual('Sekolah Dasar', 'Primary school'),
      major: bilingual('Pendidikan dasar', 'Primary education'),
      period: bilingual('2007 – 2013'),
      description: bilingual(
        'Pendidikan dasar di SDN Mekar Bakti 1.',
        'Primary education at SDN Mekar Bakti 1.'
      ),
      photos: [],
    },
  ];
  Object.assign(window.PORTFOLIO_DATA, {
    education,
    educationUi: {
      title: bilingual('Dokumentasi pendidikan', 'Education photos'),
      intro: bilingual(
        'Seluruh foto dari jenjang ini. Pilih foto untuk memperbesar.',
        'All photos from this school. Select a photo to enlarge it.'
      ),
      preview: bilingual('Foto pendidikan', 'Education photo'),
      photo: bilingual('Foto pendidikan', 'Education photo'),
      unavailable: bilingual(
        'Dokumentasi pendidikan belum tersedia',
        'Education photo is not yet available'
      ),
      emptyFeatured: bilingual('Belum ada foto pilihan.', 'No featured photos yet.'),
      empty: bilingual('Belum ada foto pendidikan.', 'No education photos yet.'),
      viewAll: bilingual('Lihat semua foto pendidikan', 'View all education photos'),
      open: bilingual('Buka koleksi foto pendidikan', 'Open education photo collection'),
      enlarge: bilingual('Perbesar foto', 'Enlarge photo'),
      close: bilingual('Tutup', 'Close'),
      previous: bilingual('Foto sebelumnya', 'Previous photo'),
      next: bilingual('Foto berikutnya', 'Next photo'),
    }
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    imageFallback: bilingual(
      'Ilustrasi sementara; dokumentasi pendidikan akan diperbarui',
      'Placeholder illustration; education photos will be updated'
    )
  });
})();
