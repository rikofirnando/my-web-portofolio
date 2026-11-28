/* Edit about content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  
  Object.assign(window.PORTFOLIO_DATA, {
    sampleContent: false,
    cvUrl: '',
    cvAvailable: false,
    site: {
      url: 'https://learnwithriko.my.id/',
      image: 'https://learnwithriko.my.id/assets/images/social-preview.png',
      keywords: bilingual('Riko Firnando, QA Integrator, Quality Assurance, Manual Testing, Automation Testing, Portofolio, Tangerang', 'Riko Firnando, QA Integrator, Quality Assurance, Manual Testing, Automation Testing, Portfolio, Tangerang'),
      title: bilingual('Riko Firnando — QA Integrator', 'Riko Firnando — QA Integrator'),
      description: bilingual(
        'Portofolio Riko Firnando: QA Integrator, manual dan automation testing, operasional TI, administrasi sistem, dan jaringan.',
        'Riko Firnando’s portfolio: QA integration, manual and automation testing, IT operations, system administration, and networking.'
      ),
    },
    profile: {
      name: 'Riko Firnando',
      fullName: bilingual(
        'Riko Firnando, S.Kom., Amd.Kom. | MTCNA, MTCRE, DCNA, OCNA',
        'Riko Firnando, S.Kom., Amd.Kom. | MTCNA, MTCRE, DCNA, OCNA'
      ),
      academicName: bilingual('Riko Firnando, S.Kom., Amd.Kom.'),
      credentials: bilingual('MTCNA, MTCRE, DCNA, OCNA'),
      initials: 'RF',
      photo: '',
      photoAlt: bilingual('Foto profil Riko Firnando', 'Portrait of Riko Firnando'),
      location: bilingual('Tangerang, Banten', 'Tangerang, Banten'),
      role: bilingual(
        'QA Integrator - Manual & Automation Tester',
        'QA Integrator - Manual & Automation Tester'
      ),
      bio: bilingual(
        'Memiliki lebih dari 3 tahun pengalaman profesional di IT Quality Assurance dan Operations, berkontribusi pada berbagai proyek Telkomsel dan Telkomsel Tender Hackathon, serta 1 tahun sebagai QA Integrator untuk proyek BRI Universal Biller System (UBS).',
        'Over 3 years of professional experience in IT Quality Assurance and Operations, contributing to Telkomsel projects and the Telkomsel Tender Hackathon, plus 1 year as a QA Integrator for BRI’s Universal Biller System (UBS).'
      ),
      footer: bilingual(
        'Tangerang, Banten / Quality Assurance & Operasional TI',
        'Tangerang, Banten / Quality Assurance & IT Operations'
      ),
      photoCaption: bilingual(
        'QA Integrator – Manual & Automation Tester',
        'QA Integrator – Manual & Automation Tester'
      ),
      languages: bilingualList([
        'English (Professional Working)',
        'Indonesian (Native or Bilingual)',
      ]),
    },
    about: [
      {
        title: bilingual('Professional Summary', 'Professional Summary'),
        text: bilingualList(
          [
            'Saya memiliki lebih dari 3 tahun pengalaman profesional di IT Quality Assurance dan Operations, berkontribusi pada berbagai proyek Telkomsel dan berpartisipasi dalam Telkomsel Tender Hackathon. Selain itu, saya memiliki 1 tahun pengalaman sebagai QA Integrator untuk proyek BRI Universal Biller System (UBS).',
            'Keahlian saya mencakup Manual dan Automation Testing, kemampuan menganalisis dan memahami dokumentasi teknis seperti Low-Level Design (LLD), IFA, dan High-Level Design (HLD). Saya berpengalaman menyusun Test Plan dan Test Case, melakukan exploratory dan happy-path testing, mengeksekusi skenario pengujian, serta mendukung UT, SIT, UAT, Regression, dan E2E Testing.',
            'Saya juga terbiasa menyiapkan dokumentasi pengujian terstruktur, mengidentifikasi dan melaporkan defect, menganalisis hasil pengujian, serta berkolaborasi dengan tim lintas fungsi untuk memastikan kualitas aplikasi, keandalan sistem, dan integrasi yang seamless.',
          ],
          [
            'I have over 3 years of professional experience in IT Quality Assurance and Operations, contributing to Telkomsel projects and participating in the Telkomsel Tender Hackathon. I also have 1 year of experience as a QA Integrator for BRI’s Universal Biller System (UBS).',
            'My expertise includes Manual and Automation Testing and analyzing technical documentation such as Low-Level Design (LLD), IFA, and High-Level Design (HLD). I prepare Test Plans and Test Cases, perform exploratory and happy-path testing, execute test scenarios, and support UT, SIT, UAT, Regression, and E2E Testing.',
            'I also prepare structured test documentation, identify and report defects, analyze test results, and collaborate with cross-functional teams to ensure application quality, system reliability, and seamless integration.',
          ]
        ),
      },
      {
        title: bilingual('Hobi & Minat Belajar', 'Hobbies & Learning Interests'),
        text: bilingualList(
          [
            'Saya tertarik pada olahraga, khususnya tenis meja, serta jogging, berlari, dan bersepeda. Tenis meja adalah olahraga favorit karena menyenangkan dan menantang.',
            'Saya senang mengeksplorasi dan mempelajari hal-hal baru. Saya memanfaatkan waktu luang untuk meningkatkan pengetahuan dan keterampilan dengan gaya belajar terstruktur: mendalami satu bidang hingga menguasainya sebelum beralih ke hal baru.',
          ],
          [
            'I enjoy sports, especially table tennis, as well as jogging, running, and cycling. Table tennis is my favorite because it is fun and challenging.',
            'I enjoy exploring and learning new things. I use my free time to improve my knowledge and skills through structured learning: mastering one area before moving to a new one.',
          ]
        ),
      },
      {
        title: bilingual('Interested in / Target Roles', 'Interested in / Target Roles'),
        text: bilingualList([
          'IT Quality Assurance',
          'QA Automation Engineer',
          'QA Engineer / QA Analyst',
          'Manual Tester',
          'IT Operations',
          'DevOps Engineer',
          'System Administrator',
        ]),
      },
      {
        title: bilingual('Bahasa', 'Languages'),
        text: bilingualList(['English (Professional Working)', 'Indonesian (Native or Bilingual)']),
      },
      {
        title: bilingual('Domisili', 'Location'),
        text: bilingual('Tangerang, Banten', 'Tangerang, Banten'),
      },
    ]
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    greeting: bilingual('Halo, saya {name} 👋', 'Hi, I’m {name} 👋'),
    scrollExplore: bilingual('Gulir untuk menjelajah', 'Scroll to explore'),
    ticker: bilingual(
      ['Quality Assurance', 'Pengujian API', 'Integrasi sistem', 'Operasional TI'],
      ['Quality Assurance', 'API testing', 'System integration', 'IT operations']
    ),
    viewProjects: bilingual('Lihat Proyek', 'View Projects'),
    downloadCv: bilingual('Unduh CV', 'Download CV'),
    cvUnavailable: bilingual(
      'CV publik sedang disiapkan. Silakan hubungi saya melalui email untuk meminta CV.',
      'A public CV is being prepared. Please email me to request a copy.'
    )
  });
})();
