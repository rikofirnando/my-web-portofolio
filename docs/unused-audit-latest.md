# Audit aset — tidak ada kandidat teknis baru

Tidak ada file/folder yang dihapus oleh audit ini. Pemeriksaan berbasis referensi runtime/build aktif, bukan anggapan bahwa semua dokumen di luar runtime boleh dibuang. Inventaris ini dibuat dengan `node scripts/audit-unused.cjs`; perintah ini hanya membaca dan menulis laporan.

Pembersihan terdahulu tetap tercatat di [arsip persetujuan](cleanup-candidates.md) dan [log penyelesaian](cleanup-completed.json); audit ini tidak menimpa arsip tersebut.

| Kelompok | Root path | File | Folder | Ukuran | Usulan |
|---|---|---:|---:|---:|---|
| legacy | [app.js](../app.js), [data.js](../data.js), [styles.css](../styles.css), [education.css](../education.css), [education.js](../education.js), [gallery.js](../gallery.js), [slider.js](../slider.js) | 0 | 0 | 0.00 MiB | Hapus hanya setelah persetujuan |
| legacy-images | [assets/gallery](../assets/gallery) | 0 | 0 | 0.00 MiB | Hapus hanya setelah persetujuan |
| scratch | [tmp](../tmp) | 0 | 0 | 0.00 MiB | Hapus hanya setelah persetujuan |
| wireframe | [wireframe-preview.html](../wireframe-preview.html) | 0 | 0 | 0.00 MiB | Hapus hanya setelah persetujuan |
| design-metadata | [.hallmark](../.hallmark) | 1 | 1 | 0.00 MiB | Simpan; di luar usulan hapus teknis |
| source-documents | [output](../output), [profil_lengkap_riko_firnando.md](../profil_lengkap_riko_firnando.md), [tambahan_konten_portofolio_riko_firnando.md](../tambahan_konten_portofolio_riko_firnando.md) | 5 | 3 | 0.23 MiB | Simpan; di luar usulan hapus teknis |

Gambar yatim di struktur baru: **0**. Semua gambar lama yang disalin cocok SHA-256 dengan penggantinya. Folder cache kosong berada dalam inventaris `tmp/`; folder gambar kosong yang memang diminta tidak dianggap sampah.

Tidak ada file teknis lama/sementara atau gambar yatim yang terdeteksi. Dokumen sumber, output PRD/desain, dan `.hallmark/` tetap disimpan kecuali ada persetujuan tambahan yang menyebutnya.

## Rincian lengkap nama, lokasi, dan alasan

Kolom lokasi memakai path relatif root proyek; [inventaris JSON](unused-audit-latest.json) juga mencantumkan path absolut untuk setiap file dan folder.

### design-metadata

Metadata proses desain; tidak dipakai runtime atau build. Disarankan tetap disimpan bila workflow desain Hallmark masih digunakan.

| Lokasi lengkap dari root | Jenis | Alasan |
|---|---|---|
| [.hallmark](<../.hallmark>) | folder | design-metadata: alasan kelompok di atas berlaku untuk entri ini. |
| [.hallmark/salt](<../.hallmark/salt>) | file | design-metadata: alasan kelompok di atas berlaku untuk entri ini. |

### source-documents

Dokumen sumber/referensi manusia, bukan dependency runtime. Sengaja diabaikan Git dan tidak diterbitkan. Disarankan tetap disimpan; bukan bagian usulan hapus teknis.

| Lokasi lengkap dari root | Jenis | Alasan |
|---|---|---|
| [output](<../output>) | folder | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [output/design](<../output/design>) | folder | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [output/design/spesifikasi-desain-ui-portofolio.md](<../output/design/spesifikasi-desain-ui-portofolio.md>) | file | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [output/pdf](<../output/pdf>) | folder | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [output/pdf/prd-web-portofolio-pribadi.md](<../output/pdf/prd-web-portofolio-pribadi.md>) | file | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [output/pdf/prd-web-portofolio-pribadi.pdf](<../output/pdf/prd-web-portofolio-pribadi.pdf>) | file | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [profil_lengkap_riko_firnando.md](<../profil_lengkap_riko_firnando.md>) | file | source-documents: alasan kelompok di atas berlaku untuk entri ini. |
| [tambahan_konten_portofolio_riko_firnando.md](<../tambahan_konten_portofolio_riko_firnando.md>) | file | source-documents: alasan kelompok di atas berlaku untuk entri ini. |

## Tetap disimpan

- .git/: metadata version control
- .agents/, .codex/, .aws/: direktori lingkungan; bukan kandidat penghapusan
- assets/images/profile/, education/, projects/: folder cadangan yang diminta, dengan .gitkeep
- dist/: hasil build aktif
- scripts/, docs/, README dan konfigurasi: tooling/dokumentasi aktif

Tidak ada kandidat teknis baru yang perlu dimintakan persetujuan.
