# Content Studio: admin GitHub dan lokal

Dashboard ada di [admin/index.html](../admin/index.html). Styling admin terpisah di [admin.css](../assets/css/admin.css). Halaman utama tetap memakai stylesheet, layout dan modul section yang sama.

## Persiapan pertama

1. Jalankan `node scripts/build.cjs`, `node scripts/verify.cjs`, dan `node scripts/verify-cms.cjs`.
2. Commit/push struktur terbaru ke repository, termasuk [content.json](../assets/js/data/content.json), file data per section, admin, aset dan konfigurasi build. Snapshot ini hanya berisi konten portofolio publik, tanpa token.
3. Deploy dengan command `node scripts/build.cjs` dan publish directory `dist`. Konfigurasi Vercel dan Netlify sudah disediakan; Cloudflare Pages memakai setting yang sama. Buka `https://learnwithriko.my.id/admin/`, atau jalankan `node scripts/preview.cjs` lalu buka `http://127.0.0.1:4173/admin/`.
4. Buat **fine-grained Personal Access Token** pada GitHub untuk owner dan repository yang benar, dengan izin **Contents: Read and write**. Gunakan masa berlaku seperlunya. Persetujuan organisasi/SSO tetap mengikuti aturan GitHub.

Tidak ada token/password default. Jangan memasukkan token ke kode, URL, dokumen, issue atau percakapan.

## Masuk dan pengelolaan sesi

Isi owner, repo, branch tujuan dan token. Owner/repo/branch dapat diingat di `localStorage`; token hanya disimpan di `sessionStorage`, tidak pernah di pengaturan repository tersebut.

Centang izin pemeriksaan tulis lalu pilih **Hubungkan & Verifikasi Akses**. Dashboard memanggil `/user`, memeriksa akses push akun, dan menguji izin Contents tulis dengan membuat serta menghapus cabang `cms-access-check-…` dari commit branch tujuan. Isi branch tujuan tidak berubah. Panel hanya dibuka setelah pemeriksaan ini serta pembacaan data berhasil. [GitHub: izin Git references](https://docs.github.com/en/rest/git/refs).

**Logout / Hapus Sesi** menghapus token, membersihkan draft dari UI/memori, membatalkan request yang sedang berjalan dan mengembalikan layar masuk. Gunakan Logout di komputer bersama: sessionStorage bersifat per sesi tab, tetapi browser dapat memulihkan sesi tab melalui fitur restore. Tautan keluar memakai `noopener noreferrer` untuk menghindari penyalinan sesi melalui opener. [MDN: sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).

Isian token dinonaktifkan di HTML sampai handler JavaScript berhasil terpasang. CSP melarang pengiriman form biasa. Token dikirim hanya sebagai header Authorization ke `https://api.github.com`, bukan ke server situs.

## Editor visual

Pilih section pada sidebar, kelompok pada dropdown, lalu item pada daftar. Isian ID dan EN tampil berdampingan; satu poin deskripsi/materi/tag per baris. Gunakan **Tambah**, **Hapus item**, **Naik**, dan **Turun**. Perubahan masih berupa draft sampai dipublikasikan. **Batalkan Perubahan** mengembalikan versi terakhir yang dimuat/disimpan.

| Section | Konten yang dikelola |
|---|---|
| Profil & Tentang | Identitas, gelar, Hero, bio, About, foto profil, SEO, CV |
| Pendidikan | Institusi, gelar/jurusan, periode, deskripsi; foto, caption ID/EN, pilihan slider |
| Pengalaman | Perusahaan, jabatan, periode, deskripsi, tanggung jawab dan kontribusi ID/EN |
| Career Timeline | Perusahaan/institusi, jabatan dan periode ID/EN, pemetaan ke modal Pengalaman |
| Keahlian & Tools | Kategori, daftar poin ID/EN, penanda kategori IT Tools |
| Pelatihan & Sertifikasi | Pelatihan, Sertifikasi, Kursus, dan Workshop. Kursus mendukung mode belajar, platform pilihan/manual, serta judul, periode, dan deskripsi ID/EN. Tautan sertifikat HTTPS tersedia untuk Pelatihan, Sertifikasi, dan Kursus. |
| Proyek | Judul, ringkasan, peran, tags, studi kasus, demo/repo/dokumentasi, thumbnail dan alt |
| Galeri | Foto, judul/deskripsi ID/EN, pilihan slider |
| Kontak | Email publik tunggal, tautan/label ID/EN, ID platform, aktif/nonaktif |
| Teks Antarmuka | Label navbar, judul section, petunjuk dan teks modal termasuk Pendidikan |

Daftar konten memakai urutan terbaru ke terlama. Geser item lewat gagangnya atau gunakan tombol **Naik** dan **Turun**. Centang beberapa item atau gunakan **Pilih semua**, lalu konfirmasikan **Hapus terpilih**.

Career Timeline memiliki urutan sendiri. Pilih **Buka detail pengalaman** untuk menghubungkan entri timeline ke modal Pengalaman. Jika pengalaman dihapus, entri timeline tetap tampil dan dapat dipetakan ulang dari Studio.

Untuk foto Pendidikan, buka **Foto dokumentasi**, tambah foto, isi caption, dan aktifkan **Tampilkan di slider** bila diperlukan. Di Galeri, pilih atau jatuhkan beberapa gambar sekaligus. Isi judul dan deskripsi ID/EN pada setiap kartu antrean sebelum publish.

ID proyek/galeri/kontak harus unik, dengan huruf kecil, angka, `-` atau `_`. Platform kontak baru dapat memakai ikon tautan umum. Link harus HTTPS atau `mailto:`. Email publik diubah dari section Kontak agar tautan, tampilan dan tombol salin selalu sinkron.

## Gambar dan CV

- Unggah gambar melalui pemilih file atau drag-and-drop. Hanya JPEG/PNG/WebP dengan ekstensi dan MIME sesuai, ukuran 0–5 MB, signature file yang sesuai, serta dimensi maksimal 40 megapiksel.
- Gambar didekode, digambar ulang melalui canvas dan disimpan sebagai WebP kualitas **82%**, lebar maksimal **1600 px**, rasio asli tetap dipertahankan. Nama diubah menjadi huruf kecil, angka, `-`/`_` dengan ID unik. Metadata sumber tidak ikut disalin canvas.
- Foto profil, Pendidikan, Galeri dan Proyek masuk subfolder terkait di [assets/images/](../assets/images/). Pratinjau gambar lama dibaca dari repository/folder terpilih, bukan melalui eksekusi file JS remote.
- CV hanya menerima PDF ber-MIME `application/pdf`, ekstensi `.pdf`, maksimal **10 MB**, dan signature `%PDF-`. File aktif selalu [assets/documents/cv.pdf](../assets/documents/), diganti ketika publish, sekaligus mengaktifkan konfigurasi unduhan pada data About. Pemeriksaan ini bukan pemindaian malware atau sanitasi isi dokumen PDF; unggah CV yang Anda percayai.
- CV memakai header unduhan dan revalidasi cache agar versi terbaru diambil setelah deployment. Hanya file CV publik ini yang dikecualikan dari aturan ignore PDF mentah.
- Menghapus item atau melepaskan gambar hanya mengubah referensi data. File aset lama tidak otomatis dihapus; ini mempertahankan aturan persetujuan pembersihan. Menonaktifkan tombol CV juga bukan penghapusan file PDF dari repository.

## Simpan & Publish ke GitHub

1. Pilih **Simpan & Publish**, periksa daftar file, lalu konfirmasi **Terbitkan perubahan**.
2. Dashboard memvalidasi data, memeriksa HEAD branch agar edit orang lain tidak tertimpa, dan menyiapkan cabang `cms-publish-…`.
3. Gambar/PDF diunggah lebih dahulu, lalu modul data yang berubah dan snapshot JSON. Setiap file memakai Contents API, Base64 UTF-8/biner, SHA sebelumnya jika ada, serta pesan commit yang menyebut path. Penulisan dilakukan berurutan. [GitHub: Contents API](https://docs.github.com/en/rest/repos/contents).
4. Setelah semuanya berhasil, branch tujuan diperbarui sekali dengan fast-forward tanpa force. Bila branch berubah atau aturan proteksi menolak, isi branch tujuan tidak diterbitkan sebagian. Cabang sementara dibersihkan setelah operasi.
5. Tunggu build/deployment hosting selesai, lalu muat ulang portofolio. Pengalaman dan timeline, aset baru, CV, metadata serta HTML statis mengikuti build yang sama.

Aturan protected branch tetap berlaku. Bila GitHub mewajibkan PR, gunakan branch konten yang diizinkan sebagai tujuan dan ajukan PR melalui GitHub; dashboard tidak melewati proteksi tersebut. Jika koneksi putus, periksa riwayat branch sebelum mencoba ulang. Jika pembersihan cabang sementara gagal/operasi dibatalkan ketika request aktif, dashboard memberi petunjuk cabang atau cabang `cms-*` mungkin perlu ditinjau manual. Tidak ada force push atau penimpaan otomatis terhadap konflik.

[content-model.js](../assets/js/content-model.js) menyerialisasi data dengan JSON.stringify dan escape karakter HTML/Unicode. Repository JS dibaca sebagai teks/metadata SHA saja, tidak dijalankan dengan eval atau new Function. Nama file publish dibatasi ke modul data, folder gambar terkait dan CV aktif; dashboard tidak dapat menulis file konfigurasi, script UI, workflow atau file di luar daftar tersebut.

## Mode folder lokal / offline

Gunakan Chrome/Edge desktop di HTTPS atau localhost, pilih **Pilih Folder Proyek**, lalu berikan akses baca/tulis ke root proyek. PAT tidak diperlukan. Folder harus memuat [content.json](../assets/js/data/content.json) dan modul data. Dukungan browser lain berbeda; tombol dinonaktifkan dengan penjelasan bila API tidak tersedia. [MDN: File System Access](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker).

Saat disimpan, file modul dan aset di folder itu diperbarui langsung. Setelah berhasil, jalankan:

```sh
node scripts/build.cjs
node scripts/verify.cjs
```

Build diperlukan untuk HTML tanpa JavaScript, SEO, snapshot terbaru, header dan output deployment. Browser tidak dapat menjalankan Node.js atau mengubah repository Git lokal sendiri. Bila file berubah di luar dashboard, penyimpanan dibatalkan sebelum menimpa. Penulisan lokal bersifat per file, tidak merupakan transaksi seluruh direktori; bila izin dicabut/operasi gagal, pesan menunjukkan penyimpanan parsial dan draft dipertahankan untuk ditinjau.

Mode offline memerlukan halaman/aset admin sudah tersedia secara lokal; dashboard bukan PWA dan tidak meng-cache kredensial atau repository untuk penggunaan offline.

## Edit manual dan snapshot

Struktur [assets/js/data/](../assets/js/data/) tetap didukung. Bila melakukan edit manual, jalankan build/sinkronisasi dan commit **modul beserta content.json** sebelum membuka admin. Build selalu membuat snapshot dari modul terbaru; snapshot bukan sumber kedua yang harus diedit manual. Pada publikasi CMS, modul dan snapshot dihasilkan dari model yang sama lalu diterapkan bersama.

## SEO, performa dan aksesibilitas

- Canonical default `https://learnwithriko.my.id/`, description/keywords/author, Open Graph dan Twitter large-image card disinkronkan pada build serta ketika bahasa berubah.
- JSON-LD Person memuat nama lengkap/gelar, pekerjaan, domisili dan tautan profil. Hash CSP untuk blok JSON-LD dihitung otomatis tanpa mengizinkan inline JavaScript umum.
- [social-preview.png](../assets/images/social-preview.png) berukuran 1200×630; [favicon.svg](../assets/images/favicon.svg) memakai monogram RF. [sitemap.xml](../sitemap.xml) memuat homepage; [robots.txt](../robots.txt) melarang `/admin/`.
- Admin memakai meta `noindex, nofollow` dan header X-Robots-Tag/no-store. Ini mengatur pengindeksan, bukan menyembunyikan source HTML; otorisasi perubahan ditentukan GitHub atau izin folder lokal.
- Seluruh script file dimuat dengan defer. Gambar section memakai lazy/async dan dimensi eksplisit; Hero memakai eager/fetchpriority tinggi. CSS publik tetap dipertahankan.
- Tombol native/label/fokus/keyboard dipertahankan, termasuk Escape pada dialog/lightbox. Teks admin dibuat dengan textContent, bukan interpretasi HTML.
- Halaman [404.html](../404.html) tetap bilingual/light-dark dan memakai path aset dari root agar URL salah bertingkat tetap dapat menampilkan halaman beserta tombol Beranda.

## Validasi yang dijalankan

- `node scripts/verify.cjs`: aset, metadata/Schema, defer, tautan eksternal, CSP/header, path, dan escape data.
- `node scripts/verify-cms.cjs`: round-trip sembilan modul, teks berbahaya/Unicode, whitelist path, write probe, publish atomik, konflik/penolakan tulis, penghapusan token, save lokal dan konflik lokal; seluruh request dan penulisan memakai fixture memori.
- [browser-cms-check.cjs](../scripts/browser-cms-check.cjs) dapat dipanggil dengan Playwright Page. Pengujian browser memakai respons GitHub tiruan: CRUD lintas section, urutan pengalaman, foto Pendidikan, kompresi nyata 2400×900 menjadi 1600×600, PDF, penonaktifan kontak, 12 upload staged/1 update branch, sesi/logout. Pengujian tidak memakai PAT nyata atau memublikasikan ke repository sungguhan.
- Mode folder lokal diuji dengan handle in-memory: tambah/hapus Pengalaman, tambah Galeri dengan teks mirip HTML, penyimpanan sepuluh file, serta token tetap kosong. File invalid dan melewati batas 5/10 MB ditolak.
- Halaman utama diuji dalam 20 kombinasi ID/EN, light/dark dan lebar 320–1440 px, termasuk modal, koleksi/lightbox, SEO, dimensi gambar dan header: tanpa error console/request aset pada alur normal.
- Seluruh sembilan section editor admin diuji dalam 72 kombinasi section/tema/lebar 320–1440 px tanpa overflow atau error console. Token tidak valid dan akun read-only ditolak sebelum panel dibuka; sesi dibersihkan. Header noindex/no-store admin dan terjemahan halaman 404 juga diperiksa.

Publikasi nyata dan deployment pada domain produksi belum dijalankan: keduanya memerlukan repository yang sudah memuat perubahan ini dan PAT yang Anda masukkan langsung pada dashboard.
