/* Read-only inventory; this script NEVER removes files or folders. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { loadPortfolio } = require('./render-static.cjs');
const root = path.resolve(__dirname, '..');
const definitions = [
  { group: 'legacy', roots: ['app.js', 'data.js', 'styles.css', 'education.css', 'education.js', 'gallery.js', 'slider.js'], reason: 'Sumber lama tidak lagi dimuat entry, renderer statis atau build. Penggantinya ada di assets/css/ dan assets/js/. Referensi dari draft/backup lama tidak termasuk dependency produksi.', proposal: true },
  { group: 'legacy-images', roots: ['assets/gallery'], reason: 'Salinan aset lama; data aktif dan HTML memakai assets/images/gallery/. Isi pasangan gambar diperiksa identik berdasarkan SHA-256.', proposal: true },
  { group: 'scratch', roots: ['tmp'], reason: 'File sementara, screenshot, generator sekali pakai, backup dan profil/cache browser. Tidak dimuat kode publik atau tooling build aktif. Backup mungkin masih bernilai; tinjau sebelum memberi persetujuan.', proposal: true },
  { group: 'wireframe', roots: ['wireframe-preview.html'], reason: 'Draft wireframe lama; tidak direferensikan entry atau build publik. Hapus hanya jika draft tidak dibutuhkan lagi.', proposal: true },
  { group: 'design-metadata', roots: ['.hallmark'], reason: 'Metadata proses desain; tidak dipakai runtime atau build. Disarankan tetap disimpan bila workflow desain Hallmark masih digunakan.', proposal: false },
  { group: 'source-documents', roots: ['output', 'profil_lengkap_riko_firnando.md', 'tambahan_konten_portofolio_riko_firnando.md'], reason: 'Dokumen sumber/referensi manusia, bukan dependency runtime. Sengaja diabaikan Git dan tidak diterbitkan. Disarankan tetap disimpan; bukan bagian usulan hapus teknis.', proposal: false },
];
const entries = [];
const visit = (relative, definition) => {
  const absolutePath = path.join(root, relative);
  if (!fs.existsSync(absolutePath)) return;
  const stat = fs.lstatSync(absolutePath);
  const type = stat.isSymbolicLink() ? 'symlink' : stat.isDirectory() ? 'folder' : 'file';
  entries.push({ path: relative, absolutePath, type, bytes: type === 'file' ? stat.size : 0, group: definition.group, reason: definition.reason, proposedDeletion: definition.proposal });
  if (type === 'folder') for (const name of fs.readdirSync(absolutePath).sort()) visit(`${relative}/${name}`, definition);
};
for (const definition of definitions) for (const relative of definition.roots) visit(relative, definition);
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
for (const entry of entries.filter(e => e.group === 'legacy-images' && e.type === 'file')) {
  const replacement = entry.path.replace('assets/gallery/', 'assets/images/gallery/');
  if (!fs.existsSync(path.join(root, replacement)) || hash(entry.path) !== hash(replacement)) throw Error(`Image copy differs: ${entry.path}`);
}
const { data } = loadPortfolio();
const references = new Set();
const collect = value => {
  if (typeof value === 'string') {
    if (value.startsWith('assets/images/')) references.add(value);
    else if (value.startsWith('https://')) { try { const url=new URL(value);if(url.origin===new URL(data.site.url).origin&&url.pathname.startsWith('/assets/images/'))references.add(decodeURIComponent(url.pathname.slice(1))); } catch {} }
  } else if (value && typeof value === 'object') Object.values(value).forEach(collect);
};
collect(data);
// Favicons and social previews can be referenced by HTML/meta/CSS, outside section data.
for(const file of ['index.html','404.html','admin/index.html','assets/css/styles.css','assets/css/education.css','assets/css/admin.css']) {
  if(!fs.existsSync(path.join(root,file)))continue;
  for(const match of fs.readFileSync(path.join(root,file),'utf8').matchAll(/assets\/images\/[a-z0-9_./-]+\.(?:svg|png|jpe?g|webp|gif|avif|ico)/gi))references.add(match[0]);
}
const orphanImages = [];
const scanImages = dir => {
  for (const item of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const relative = `${dir}/${item.name}`;
    if (item.isDirectory()) scanImages(relative);
    else if (/\.(svg|png|jpe?g|webp|gif|avif|ico)$/i.test(item.name) && !references.has(relative)) orphanImages.push(relative);
  }
};
scanImages('assets/images');
for (const relative of orphanImages) visit(relative, { group: 'orphan-images', reason: 'Gambar dalam struktur baru tidak direferensikan data publik aktif. Periksa juga tautan manual sebelum menghapus.', proposal: true });
const summary = definitions.map(definition => ({ group: definition.group, roots: definition.roots, proposedDeletion: definition.proposal, files: entries.filter(e => e.group === definition.group && e.type === 'file').length, folders: entries.filter(e => e.group === definition.group && e.type === 'folder').length, bytes: entries.filter(e => e.group === definition.group).reduce((sum, e) => sum + e.bytes, 0) }));
const report = { generatedAt: new Date().toISOString(), root, deleted: [], summary, orphanImages, exclusions: ['.git/: metadata version control', '.agents/, .codex/, .aws/: direktori lingkungan; bukan kandidat penghapusan', 'assets/images/profile/, education/, projects/: folder cadangan yang diminta, dengan .gitkeep', 'dist/: hasil build aktif', 'scripts/, docs/, README dan konfigurasi: tooling/dokumentasi aktif'], entries };
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
const archiveExists=fs.existsSync(path.join(root,'docs/cleanup-completed.json'));
const stem=archiveExists?'unused-audit-latest':'cleanup-candidates';
const candidateCount=entries.filter(entry=>entry.proposedDeletion&&entry.type==='file').length;
if(archiveExists)report.cleanupHistory='cleanup-completed.json';
fs.writeFileSync(path.join(root, `docs/${stem}.json`), JSON.stringify(report, null, 2) + '\n');
const size = bytes => (bytes / 1024 / 1024).toFixed(2) + ' MiB';
let markdown = (candidateCount?'# Daftar kandidat pembersihan — MENUNGGU PERSETUJUAN':'# Audit aset — tidak ada kandidat teknis baru')+'\n\nTidak ada file/folder yang dihapus oleh audit ini. Pemeriksaan berbasis referensi runtime/build aktif, bukan anggapan bahwa semua dokumen di luar runtime boleh dibuang. Inventaris ini dibuat dengan `node scripts/audit-unused.cjs`; perintah ini hanya membaca dan menulis laporan.\n\n';
if(archiveExists)markdown+='Pembersihan terdahulu tetap tercatat di [arsip persetujuan](cleanup-candidates.md) dan [log penyelesaian](cleanup-completed.json); audit ini tidak menimpa arsip tersebut.\n\n';
markdown += '| Kelompok | Root path | File | Folder | Ukuran | Usulan |\n|---|---|---:|---:|---:|---|\n';
for (const group of summary) markdown += `| ${group.group} | ${group.roots.map(p => '[' + p + '](../' + p + ')').join(', ')} | ${group.files} | ${group.folders} | ${size(group.bytes)} | ${group.proposedDeletion ? 'Hapus hanya setelah persetujuan' : 'Simpan; di luar usulan hapus teknis'} |\n`;
markdown += `\nGambar yatim di struktur baru: **${orphanImages.length}**. Semua gambar lama yang disalin cocok SHA-256 dengan penggantinya. Folder cache kosong berada dalam inventaris \`tmp/\`; folder gambar kosong yang memang diminta tidak dianggap sampah.\n\n`;
markdown += (candidateCount?'Kandidat teknis yang masih ada di disk tercantum dalam rincian di bawah. Persetujuan menghapus satu file tidak berarti persetujuan menghapus seluruh kelompok. ':'Tidak ada file teknis lama/sementara atau gambar yatim yang terdeteksi. ')+'Dokumen sumber, output PRD/desain, dan `.hallmark/` tetap disimpan kecuali ada persetujuan tambahan yang menyebutnya.\n\n';
markdown += `## Rincian lengkap nama, lokasi, dan alasan\n\nKolom lokasi memakai path relatif root proyek; [inventaris JSON](${stem}.json) juga mencantumkan path absolut untuk setiap file dan folder.\n\n`;
for (const group of [...definitions, { group: 'orphan-images', reason: 'Gambar tidak direferensikan.', proposal: true }]) {
  const rows = entries.filter(e => e.group === group.group);
  if (!rows.length) continue;
  markdown += `### ${group.group}\n\n${group.reason}\n\n| Lokasi lengkap dari root | Jenis | Alasan |\n|---|---|---|\n`;
  for (const row of rows) markdown += `| [${row.path.replace(/\|/g, '\\|')}](<../${row.path}>) | ${row.type} | ${row.group}: alasan kelompok di atas berlaku untuk entri ini. |\n`;
  markdown += '\n';
}
markdown += '## Tetap disimpan\n\n' + report.exclusions.map(value => '- ' + value).join('\n') + (candidateCount?'\n\n**Apakah Anda setuju untuk menghapus kandidat teknis di atas?** Tunggu jawaban eksplisit sebelum menjalankan penghapusan apa pun.\n':'\n\nTidak ada kandidat teknis baru yang perlu dimintakan persetujuan.\n');
fs.writeFileSync(path.join(root, `docs/${stem}.md`), markdown);
console.log(JSON.stringify({ summary, orphanImages, totalEntries: entries.length, deleted: [] }));
