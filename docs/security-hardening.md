# Catatan penguatan keamanan

Restrukturisasi ini mempertahankan markup halaman dan kedua stylesheet sebelumnya, dengan perubahan yang disengaja hanya pada path aset dan rincian lokasi pekerjaan yang dipersingkat. Ini merupakan pemeriksaan dan penguatan pada situs statis lokal, bukan hasil pengujian server produksi.

## Data dan DOM

- Konten publik dibagi di [assets/js/data/](../assets/js/data/); data JS tetap merupakan kode yang hanya boleh diedit pemilik tepercaya, bukan format input pengguna jarak jauh.
- [security.js](../assets/js/security.js) menyediakan escape untuk `& < > " '` dan validasi URL sebelum penyisipan atribut. URL skrip/data, protocol-relative, kredensial dalam URL, karakter kontrol dan traversal direktori ditolak. Link eksternal menggunakan HTTPS; email menggunakan `mailto:`.
- Penulisan teks biasa seperti metadata, status clipboard dan footer tetap menggunakan `textContent`. `innerHTML` dipertahankan hanya untuk template markup terkontrol dengan data yang di-escape serta SVG lokal tepercaya, termasuk isi modal dan fallback gambar. Seluruh jalur renderer diperiksa.
- Tidak ditemukan `eval`, `new Function`, `document.write`, atau timer berbasis string pada script publik aktif. Selector Galeri memakai `CSS.escape` saat menyisipkan ID foto dinamis.
- Seluruh tautan tab baru menggunakan `rel="noopener noreferrer"`. Tidak ada form input kontak atau kredensial backend pada frontend.

## CSP, font dan hosting

[config.cjs](../scripts/config.cjs) menjadi sumber tunggal CSP dan header. [sync-content.cjs](../scripts/sync-content.cjs) menghasilkan meta CSP pada kedua entry, [_headers](../_headers), dan [vercel.json](../vercel.json), sehingga kebijakannya tetap selaras.

- `default-src 'none'`, `script-src 'self'` dengan hash SHA-256 untuk JSON-LD Person, `script-src-attr 'none'`: script file hanya lokal; blok JSON-LD diserialisasi aman dan hash dihitung ulang saat build. Tidak ada izin inline JavaScript umum atau `unsafe-eval`.
- `style-src 'self' https://fonts.googleapis.com`, `style-src-attr 'none'`: stylesheet lokal dan Google Fonts. Animasi/drag tetap mengatur properti CSS lewat CSSOM, yang berbeda dari menyisipkan atribut style atau string CSS. [Referensi MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src-attr).
- Font hanya dari origin sendiri atau `https://fonts.gstatic.com`. Gambar lokal, favicon data, dan gambar HTTPS diizinkan; izin script tidak diperluas ke origin gambar.
- `connect-src 'self' https://api.github.com` mendukung dashboard GitHub dan snapshot lokal. `object-src`, `frame-src`, `form-action`, dan `base-uri` tetap `'none'`. Preview gambar admin memakai Blob URL; `img-src` mengizinkan `blob:` selain aset/gambar HTTPS.
- CSP HTTP menambahkan `frame-ancestors 'none'` dan `X-Frame-Options: DENY`. `frame-ancestors` sengaja tidak dimasukkan ke meta karena browser tidak menerapkannya di sana. [Panduan CSP MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- Header tambahan: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

Google Fonts tetap memakai URL HTTPS yang sama agar tipografi terjaga, dengan `crossorigin="anonymous"`. CSS Google Fonts menyesuaikan respons dengan browser dan tidak menyediakan satu hash SRI universal stabil; hash rekaan tidak dipasang karena akan memblokir font. Semua ikon dan script sudah lokal, tanpa library CDN. [SRI MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity).

Konfigurasi hosting mengikuti mekanisme resmi [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/), [Netlify](https://docs.netlify.com/manage/routing/headers/), dan [Vercel](https://vercel.com/docs/project-configuration/vercel-json). Server lokal menguji respons HTTP yang menerapkan nilai yang sama; penerapan oleh domain produksi tetap perlu diperiksa setelah deployment.

## Privasi dan publikasi

- Lokasi TPS pada pengalaman KPU dipersingkat ke nomor TPS/kecamatan/kabupaten/provinsi; RT, lingkungan/alamat blok dan kode pos rinci tidak lagi ada pada data baru maupun HTML publik.
- Tautan WhatsApp resmi dan email kontak publik dipertahankan. Tidak ditemukan literal API key/token/private key atau NIK pada kode publik aktif. Kata “password” pada uraian pengalaman menjelaskan tugas pekerjaan, bukan kredensial yang disimpan.
- [.gitignore](../.gitignore) dan [.vercelignore](../.vercelignore) mengecualikan dokumen pribadi, PDF, environment, kunci privat, sampah editor, cache browser, hasil build, dan path legacy agar backup lama tidak ikut terunggah kembali.
- [build.cjs](../scripts/build.cjs) menggunakan allowlist untuk output publik. Ini penting karena `.gitignore` bukan kontrol akses hosting; root proyek tetap berisi dokumen dan backup lokal.
- Sumber lama dipertahankan selama restrukturisasi, kemudian dibersihkan setelah persetujuan eksplisit pemilik. Sebanyak 680 file teknis, 322 folder dan 3 symlink cache dihapus tanpa mengikuti target symlink; dokumen sumber dan metadata desain tetap disimpan. Lihat [arsip inventaris](cleanup-candidates.md) dan [log penyelesaian](cleanup-completed.json). Build dan pemeriksaan aset/keamanan kembali lulus setelah pembersihan.

## Pemeriksaan yang dapat diulang

```sh
node scripts/build.cjs
node scripts/verify.cjs
node scripts/preview.cjs
```

[verify.cjs](../scripts/verify.cjs) memeriksa sintaks, path aset pada kedua entry dan output, atribut tautan eksternal, paritas CSP/header, URL berbahaya, escape markup, jumlah item timeline, serta pola data sensitif publik. Pemeriksaan browser mencakup load HTTP, seluruh modal, bahasa, tema, slider/drag, navigasi, lightbox, keyboard, dan layout responsif. Pemeriksaan ini tidak menggantikan peninjauan setiap data/gambar baru yang akan dipublikasikan.

Hasil pemeriksaan lokal pada restrukturisasi ini:

| Pemeriksaan | Hasil |
|---|---|
| Markup renderer dibanding renderer sebelumnya | Identik byte setelah menyamakan path gambar dan penyederhanaan lokasi yang disengaja |
| Kedua stylesheet dibanding file sebelumnya | Identik byte |
| Kartu Pengalaman + timeline + Keahlian/Pelatihan, ID/EN | 186 pembukaan modal sesuai data; fokus kembali ke pemicu |
| Koleksi/lightbox Pendidikan dan Galeri, ID/EN | 34 assertion lulus, termasuk next/previous dan pelepasan scroll lock |
| Bahasa × tema × lebar 320/375/768/1024/1440 px | 20 kombinasi tanpa overflow atau timeline terpotong |
| Drag Pendidikan dan Galeri | Status drag aktif, animasi dilanjutkan, tidak membuka lightbox tanpa sengaja |
| Keyboard, menu mobile, navigasi, penyimpanan tema/bahasa | Lulus; 10 tautan kontak tetap tersedia |
| Normal load HTTP, font, stylesheet, script dan gambar | Tidak ada request gagal, gambar rusak, error JavaScript atau pelanggaran CSP |
| Header HTTP lokal | CSP, anti-iframe, nosniff, referrer dan permissions sesuai konfigurasi |
| URL salah bertingkat | Status dokumen 404 sesuai tujuan; aset tetap termuat, ID/EN dan tautan Beranda bekerja |
| Pemindaian tambahan 24 file publik | Tidak ditemukan pola literal kredensial/private key atau alamat IP privat |
| Build diulang | Idempoten; 37 file publik, tanpa duplikasi tag dan tanpa penghapusan |
| Gambar yatim pada struktur baru | 0; 12 gambar lama identik SHA-256 dengan salinannya |

Request dokumen salah yang sengaja dipakai untuk menguji halaman 404 menghasilkan log status HTTP 404 yang diharapkan; tidak ada aset gagal pada halaman fallback tersebut. Hosting publik belum di-deploy atau diuji.
