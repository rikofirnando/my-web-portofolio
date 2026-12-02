/* Teks Antarmuka: edited visually or manually. ID/EN content is JSON-escaped. */
(() => {
  'use strict';
  const bilingual = (id, en = id) => ({ id, en });
  const bilingualList = bilingual;
  const photo = id => ({ id, image: '', caption: bilingual('Dokumentasi foto belum tersedia', 'Education photo documentation pending'), featured: true });
  window.PortfolioContent = { bilingual, bilingualList, photo };
  window.PORTFOLIO_DATA = { ui: {} };
  Object.assign(window.PORTFOLIO_DATA.ui, {
  "nav": {
    "id": [
      "Beranda",
      "Tentang",
      "Pendidikan",
      "Pengalaman",
      "Keahlian",
      "Pelatihan",
      "Proyek",
      "Kontak"
    ],
    "en": [
      "Home",
      "About",
      "Education",
      "Experience",
      "Skills",
      "Training",
      "Projects",
      "Contact"
    ]
  },
  "sections": {
    "id": [
      "Tentang",
      "Pendidikan",
      "Pengalaman",
      "Keahlian",
      "Pelatihan \u0026 sertifikasi",
      "Proyek pilihan",
      "Mari terhubung"
    ],
    "en": [
      "About",
      "Education",
      "Experience",
      "Skills",
      "Training \u0026 certifications",
      "Selected projects",
      "Let’s connect"
    ]
  },
  "experienceHint": {
    "id": "Klik untuk lihat detail",
    "en": "Click to view details"
  },
  "detailClose": {
    "id": "Tutup detail",
    "en": "Close details"
  },
  "unavailable": {
    "id": "Tautan ini belum tersedia.",
    "en": "This link is not yet available."
  },
  "light": {
    "id": "Aktifkan mode terang",
    "en": "Switch to light mode"
  },
  "dark": {
    "id": "Aktifkan mode gelap",
    "en": "Switch to dark mode"
  },
  "menu": {
    "id": "Menu",
    "en": "Menu"
  },
  "back": {
    "id": "Kembali ke atas",
    "en": "Back to top"
  },
  "skip": {
    "id": "Lewati ke konten utama",
    "en": "Skip to main content"
  },
  "sample": {
    "id": "",
    "en": ""
  },
  "mainNav": {
    "id": "Navigasi utama",
    "en": "Main navigation"
  },
  "mobileNav": {
    "id": "Navigasi mobile",
    "en": "Mobile navigation"
  },
  "noJs": {
    "id": "Konten tetap dapat dibaca. Aktifkan JavaScript untuk mengganti bahasa, tema, dan menyalin email.",
    "en": "You can still read the content. Enable JavaScript to change language, theme, and copy email."
  },
  "lightName": {
    "id": "Terang",
    "en": "Light"
  },
  "darkName": {
    "id": "Gelap",
    "en": "Dark"
  },
  "language": {
    "id": "Pilih bahasa",
    "en": "Choose language"
  },
  "errorTitle": {
    "id": "Halaman tidak ditemukan",
    "en": "Page not found"
  },
  "errorDescription": {
    "id": "Alamat ini mungkin sudah berpindah atau belum tersedia.",
    "en": "This address may have moved or may not exist."
  },
  "home": {
    "id": "Kembali ke Beranda",
    "en": "Back to Home"
  },
  "viewRemainingExperience": {
    "id": "Lihat Sisa Pengalaman ({count})",
    "en": "View Remaining Experiences ({count})"
  },
  "viewRemainingTraining": {
    "id": "Lihat Sisa Pelatihan ({count})",
    "en": "View Remaining Trainings ({count})"
  },
  "archiveRemaining": {
    "id": "Sisa ({count})",
    "en": "Remaining ({count})"
  },
  "archiveAll": {
    "id": "Semua ({count})",
    "en": "All ({count})"
  },
  "errorPageTitle": {
    "id": "404 / Halaman tidak ditemukan",
    "en": "404 / Page not found"
  }
});
})();
