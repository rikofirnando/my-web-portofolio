/* Edit projects content here. Keep id/en translations together; paths are relative to index.html. */
(() => {
  'use strict';
  const { bilingual, bilingualList, photo } = window.PortfolioContent;
  const projects = [
    {
      id: 'bri-ubs',
      name: bilingual('BRI Universal Biller System (UBS) Integration'),
      summary: bilingual(
        'Pengalaman satu tahun sebagai QA Integrator pada integrasi Universal Biller System BRI.',
        'One year of experience as a QA Integrator on BRI’s Universal Biller System integration.'
      ),
      role: bilingual('QA Integrator – Manual & Automation Tester'),
      tags: ['QA', 'API Testing', 'Integration', 'UT', 'SIT', 'UAT', 'E2E'],
      image: '',
      imageAlt: bilingual(
        'Ilustrasi integrasi UBS; dokumentasi publik belum tersedia.',
        'UBS integration illustration; public documentation is not available.'
      ),
      art: 'dashboard',
      caseStudy: {
        context: bilingual(
          'Mendukung integrasi sistem pembayaran dan biller dengan dokumentasi teknis LLD, IFA, dan HLD.',
          'Supported payment and biller integration using LLD, IFA, and HLD technical documentation.'
        ),
        goal: bilingual(
          'Memastikan kualitas aplikasi, integrasi, dan keandalan transaksi.',
          'Ensure application quality, integration quality, and transaction reliability.'
        ),
        contribution: bilingual(
          'Menyusun test plan dan test case, melakukan exploratory dan happy-path testing, test execution, defect reporting, API testing, dan dokumentasi hasil.',
          'Prepared test plans and cases, performed exploratory and happy-path testing, test execution, defect reporting, API testing, and result documentation.'
        ),
        result: bilingual(
          'Mendukung UT, SIT, UAT, regression, dan E2E testing bersama tim lintas fungsi.',
          'Supported UT, SIT, UAT, regression, and E2E testing with cross-functional teams.'
        ),
      },
      links: { demo: '', repository: '', documentation: '' },
    },
    {
      id: 'telkomsel-hackathon',
      name: bilingual('Telkomsel Projects & Tender Hackathon'),
      summary: bilingual(
        'Lebih dari tiga tahun pengalaman QA dan operasional TI dalam berbagai proyek Telkomsel serta partisipasi dalam Telkomsel Tender Hackathon.',
        'More than three years of QA and IT operations experience across Telkomsel projects and participation in the Telkomsel Tender Hackathon.'
      ),
      role: bilingual(
        'QA, Operations, dan peserta Tender Hackathon',
        'QA, Operations, and Tender Hackathon participant'
      ),
      tags: ['Quality Assurance', 'Operations', 'API', 'Monitoring'],
      image: '',
      imageAlt: bilingual(
        'Ilustrasi proyek Telkomsel; dokumentasi publik belum tersedia.',
        'Telkomsel project illustration; public documentation is not available.'
      ),
      art: 'components',
      caseStudy: {
        context: bilingual(
          'Proyek Telkomsel membutuhkan pengujian, monitoring transaksi, analisis log, dan kolaborasi operasional.',
          'Telkomsel projects required testing, transaction monitoring, log analysis, and operational collaboration.'
        ),
        goal: bilingual(
          'Menjaga reliability layanan dan mendukung proses tender melalui pemahaman teknis.',
          'Maintain service reliability and support the tender process through technical understanding.'
        ),
        contribution: bilingual(
          'Melakukan pengujian manual/otomasi, memantau transaksi dan response time, serta ikut dalam Telkomsel Tender Hackathon.',
          'Performed manual/automation testing, monitored transactions and response times, and joined the Telkomsel Tender Hackathon.'
        ),
        result: bilingual(
          'Kontribusi proyek dan dokumentasi publik akan dilengkapi saat tersedia.',
          'Project contributions and public documentation will be completed when available.'
        ),
      },
      links: { demo: '', repository: '', documentation: '' },
    },
    {
      id: 'network-virtualization-deployment',
      name: bilingual('Infrastruktur Jaringan & Proxmox Virtualization Deployment'),
      summary: bilingual(
        'Instalasi dan deployment infrastruktur jaringan/server di Biznet Technovillage, neuCentrIX, dan Pasmar 1.',
        'Network and server infrastructure installation and deployment at Biznet Technovillage, neuCentrIX, and Pasmar 1.'
      ),
      role: bilingual('Network Support Engineer'),
      tags: ['Cisco', 'MikroTik', 'VLAN', 'Proxmox VE', 'Windows Server', 'Ubuntu'],
      image: '',
      imageAlt: bilingual(
        'Ilustrasi deployment infrastruktur; dokumentasi publik belum tersedia.',
        'Infrastructure deployment illustration; public documentation is not available.'
      ),
      art: 'catalog',
      caseStudy: {
        context: bilingual(
          'Implementasi rack server, switch, router, server, virtualisasi, dan konfigurasi jaringan di tiga lokasi.',
          'Implemented server racks, switches, routers, servers, virtualization, and network configuration across three sites.'
        ),
        goal: bilingual(
          'Membangun segmentasi jaringan, virtualisasi, dan konektivitas yang siap digunakan.',
          'Build usable network segmentation, virtualization, and connectivity.'
        ),
        contribution: bilingual(
          'Memasang perangkat, mengonfigurasi VLAN/MikroTik/Ruijie, memasang Proxmox, men-deploy VM, menyiapkan ISO, dan menyusun dokumentasi port allocation/MOP.',
          'Installed devices; configured VLANs, MikroTik, and Ruijie; installed Proxmox; deployed VMs; prepared ISOs; and created port-allocation/MOP documentation.'
        ),
        result: bilingual(
          'Deployment 10 VM Windows Server dan Ubuntu Server 22.04 di Biznet serta implementasi jaringan dan Proxmox di neuCentrIX/Pasmar 1.',
          'Deployed 10 Windows Server and Ubuntu Server 22.04 VMs at Biznet and implemented networking and Proxmox at neuCentrIX/Pasmar 1.'
        ),
      },
      links: { demo: '', repository: '', documentation: '' },
    },
    // TODO: lengkapi detail proyek lainnya nanti
  ];
  Object.assign(window.PORTFOLIO_DATA, {
    projects,
    previews: {
      dashboard: {
        title: bilingual('Ilustrasi integrasi QA', 'QA integration illustration'),
        tab: bilingual('Dokumentasi menyusul', 'Evidence pending'),
        tasks: bilingual(
          ['Pengujian', 'Integrasi', 'Operasional'],
          ['Testing', 'Integration', 'Operations']
        ),
        states: bilingual(['QA', 'Sistem', 'TI'], ['QA', 'System', 'IT']),
      },
      catalog: {
        title: bilingual('Infrastruktur proyek', 'Project infrastructure'),
        tab: bilingual('Dokumentasi menyusul', 'Evidence pending'),
        items: bilingual(
          ['Switch', 'Server', 'Virtualisasi'],
          ['Switch', 'Server', 'Virtualization']
        ),
      },
      notes: {
        title: bilingual('Proyek jaringan', 'Network project'),
        tabs: bilingual(
          ['Jaringan', 'Konfigurasi', 'Implementasi'],
          ['Networking', 'Configuration', 'Implementation']
        ),
        text: bilingual(
          'Detail topologi dan dokumentasi proyek akan dilengkapi.',
          'Topology and project documentation will be completed.'
        ),
      },
      components: {
        title: bilingual('Quality Assurance', 'Quality Assurance'),
        tab: bilingual('Telkomsel Projects', 'Telkomsel Projects'),
        buttons: bilingual(
          ['Quality Assurance', 'Operasional TI'],
          ['Quality Assurance', 'IT Operations']
        ),
      },
    }
  });
  Object.assign(window.PORTFOLIO_DATA.ui, {
    projectIntro: bilingual(
      'Proyek nyata dari pengalaman QA, Telkomsel, BRI UBS, dan deployment infrastruktur. Dokumentasi publik akan dilengkapi bertahap.',
      'Real projects from QA, Telkomsel, BRI UBS, and infrastructure-deployment experience. Public documentation will be added over time.'
    ),
    context: bilingual('Konteks', 'Context'),
    goal: bilingual('Tujuan', 'Goal'),
    contribution: bilingual('Kontribusi Pribadi', 'Personal Contribution'),
    result: bilingual('Hasil', 'Results'),
    role: bilingual('Peran', 'Role'),
    details: bilingual('Lihat studi kasus', 'Read case study'),
    closeDetails: bilingual('Tutup studi kasus', 'Close case study'),
    demo: bilingual('Demo', 'Demo'),
    repository: bilingual('Repositori', 'Repository'),
    documentation: bilingual('Dokumentasi', 'Documentation'),
    sampleProject: bilingual('Proyek nyata', 'Real project')
  });
})();
