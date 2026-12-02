# Portofolio Riko Firnando

Website statis tanpa framework atau dependency produksi. Desain Ocean Blue, bahasa Indonesia/Inggris, light/dark, animasi, slider, lightbox, dan modal dipertahankan.

**Content Studio:** buka [admin/index.html](admin/index.html) melalui HTTPS/localhost untuk mengelola konten ID/EN, gambar dan CV secara visual dengan GitHub PAT atau folder lokal. Lihat [panduan admin lengkap](docs/admin-cms.md). Token hanya disimpan di sessionStorage; tidak ada kredensial bawaan.

## Struktur aktif

```text
index.html / 404.html              Entry dan fallback tanpa JavaScript
admin/index.html                  Dashboard GitHub/lokal, noindex
sitemap.xml / robots.txt           SEO homepage, /admin/ tidak di-crawl
assets/
  css/                            styles.css, education.css
  data/latest-posts.json          Snapshot artikel blog ID/EN
  js/
    data/
      shared.js                   Helper bilingual, navigasi dan label umum
      about.js                    Hero, profil, Tentang, metadata dan konfigurasi CV
      education.js                Riwayat, foto dan label modal Pendidikan
      experience.js               Pengalaman dan Career Timeline yang terhubung lewat ID
      skills.js                   Keahlian dan kategori IT Tools
      training.js                 Pelatihan, sertifikasi, kursus dan workshop
      projects.js                 Proyek, link bukti dan ilustrasi preview
      gallery.js                  Koleksi foto, caption, featured dan label Galeri
      contact.js                  Kontak, media sosial dan label salin email
      content.json                Snapshot CMS, dibuat otomatis saat build
    theme-init.js                 Tema tersimpan/sistem, dimuat defer
    content-model.js              Validasi dan serializer data CMS
    admin.js / admin-repository.js Editor visual, GitHub API dan folder lokal
    seo.js                        Metadata dan Schema Person
    security.js                   Escape HTML dan validasi URL bersama
    icons.js                      Ikon SVG lokal
    timeline.js                   Pemetaan entri timeline ke modal Pengalaman
    render.js                     Markup section dan komposisi halaman
    main.js                       Tema, bahasa, navigasi, event dan clipboard
    latest-posts.js               Snapshot dan penyegaran artikel di homepage
    ui/
      slider.js                   Drag slider bersama
      education.js                Slider, koleksi dan lightbox Pendidikan
      gallery.js                  Slider, koleksi dan lightbox Galeri
      details.js                  Modal Pengalaman, Keahlian dan kategori pembelajaran
      motion.js                   Reveal, spotlight, tilt dan magnetic interaction
  images/
    profile/ education/ gallery/ projects/
    favicon.svg / social-preview.png
  documents/cv.pdf                CV publik, dibuat/diganti lewat upload admin
scripts/
  config.cjs                      Urutan script, stylesheet dan kebijakan keamanan
  render-static.cjs               Renderer untuk konten HTML statis
  sync-content.cjs                Sinkronisasi HTML dan konfigurasi header
  build.cjs                       Build publik berbasis allowlist, tanpa menghapus
  preview.cjs                     Preview HTTP lokal dengan security headers
  verify.cjs                      Pemeriksaan aset, policy, URL dan data publik
docs/                             Catatan keamanan dan daftar kandidat pembersihan
_headers / vercel.json / netlify.toml
.gitignore / .vercelignore
```

## Mengedit konten secara manual

1. Edit file section yang sesuai di [assets/js/data/](assets/js/data/). `bilingual('Indonesia', 'English')` menyimpan kedua bahasa berdampingan; `bilingualList([...], [...])` untuk daftar. Bila teks sama di kedua bahasa, argumen kedua boleh tidak diisi.
2. Tambahkan gambar ke subfolder [assets/images/](assets/images/). Semua path dihitung dari **index.html**, misalnya `assets/images/education/pens-01.webp`, bukan dari lokasi file JS. `image: ''` tetap memakai fallback yang sudah ada dan tidak membuat request kosong/404. `featured: true` memasukkan foto ke slider, sedangkan semua foto tetap tersedia di modal koleksi.
3. Urutkan `experience` dan `careerTimeline` dari terbaru ke terlama dalam [experience.js](assets/js/data/experience.js). Hubungkan entri timeline ke detail pengalaman dengan `experienceId` yang sama dengan `id` pengalaman. Periode memakai format teks ID/EN.
4. [training.js](assets/js/data/training.js) menyimpan `training`, `certifications`, `courses`, dan `workshops`. Isi `certificateUrl` dengan HTTPS untuk menampilkan verifikasi sertifikat. Biarkan kosong jika tautannya belum tersedia.
5. Jalankan sinkronisasi agar HTML fallback ikut diperbarui:

```sh
node scripts/sync-content.cjs
node scripts/build.cjs
node scripts/verify.cjs
node scripts/preview.cjs
```

Buka `http://127.0.0.1:4173`. Node.js 18+ cukup; tidak perlu `npm install`. [index.html](index.html) juga tetap mendukung pembukaan langsung melalui `file://`. Jangan menjalankan generator migrasi sekali pakai di folder lokal `tmp/` lagi.

[404.html](404.html) diuji lewat HTTP: path aset dan tautan Berandanya diawali `/` agar tetap bekerja ketika hosting menyajikan fallback ini untuk URL salah bertingkat seperti `/halaman/tidak-ada`.

Seluruh script file dimuat dengan `defer`. Urutan ditentukan di [config.cjs](scripts/config.cjs): tema → helper/data → utilitas/ikon/SEO → slider/lightbox → timeline/renderer → dialog/motion → main. Tetap gunakan urutan ini bila menambah script. Setelah edit manual, commit juga snapshot [content.json](assets/js/data/content.json) hasil build agar dashboard membaca versi yang sama.

## Deployment

- **Vercel:** [vercel.json](vercel.json) mengatur build `node scripts/build.cjs` dan output `dist` serta security headers.
- **Netlify:** [netlify.toml](netlify.toml) sudah menentukan command dan publish directory yang sama.
- **Cloudflare Pages:** atur Build command `node scripts/build.cjs` dan Build output directory `dist`. File [_headers](_headers) disalin ke hasil build.
- Upload manual: upload **isi `dist/` saja**, jangan root proyek. `dist/` merupakan hasil build yang diabaikan Git.

Build hanya menyalin HTML, script aktif, stylesheet aktif dan gambar publik. Dokumen sumber, PDF, file lama, konfigurasi lokal, cache browser, dan laporan tidak masuk hasil publik. Build tidak menghapus apa pun: jika mendeteksi file tak dikenal atau file sisa di output, build berhenti dan meminta peninjauan manual. Untuk CV PDF publik di masa depan, tinjau isi dokumen dan tambahkan file itu secara eksplisit ke allowlist build serta pengecualian ignore.

Konfigurasi header baru berlaku di hosting yang mendukungnya. Preview lokal menerapkan konfigurasi yang sama; verifikasi juga response header pada domain produksi setelah deploy. Tidak ada deployment publik yang dijalankan dalam restrukturisasi ini.

## Tulisan Terbaru

Homepage memuat `assets/data/latest-posts.json` dari hosting portofolio lebih dulu. Snapshot berisi maksimal tiga artikel per bahasa. Sesudah itu, aplikasi mencoba API blog dengan batas tiga detik. Jika API gagal, kartu dari snapshot tetap tampil. Bila bahasa yang dipilih tidak punya data, section disembunyikan. Kartu tetap dapat dibaca ketika gambar dari blog tidak termuat.

Workflow [sync-blog.yml](.github/workflows/sync-blog.yml) memeriksa feed ID dan EN setiap enam jam serta saat menerima `repository_dispatch` bertipe `blog-published`. Perubahan snapshot dikomit dan diteruskan ke workflow Pages melalui `workflow_dispatch`. Kedua respons harus valid sebelum snapshot diganti. Bila blog sedang offline, workflow mempertahankan file terakhir dan selesai tanpa perubahan.

Untuk verifikasi manual, jalankan **Sync latest blog posts** dari Actions. Periksa file dan run deploy Pages ketika ada perubahan. Pengirim event dari luar repo perlu mengirim `blog-published` ke endpoint repository dispatch portofolio dengan token yang punya akses tulis ke konten. Jadwal sinkronisasi tetap berlaku tanpa event ini. [Repository dispatch](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event) · [Pemicu workflow dengan GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Keamanan dan pembersihan

Lihat [catatan keamanan](docs/security-hardening.md), [arsip inventaris pembersihan](docs/cleanup-candidates.md), dan [log pembersihan yang telah disetujui](docs/cleanup-completed.json). Setelah persetujuan eksplisit pemilik, 680 file teknis lama/sementara, 322 folder dan 3 symlink cache telah dibersihkan; dokumen profil, PRD/desain dan metadata desain tetap disimpan. Mengabaikan file di Git tidak menghapusnya dari disk atau dari riwayat Git yang sudah ada; bila suatu rahasia pernah ter-commit, lakukan rotasi dan tinjau riwayat secara terpisah.
