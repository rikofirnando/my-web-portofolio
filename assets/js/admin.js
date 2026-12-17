/* Visual, bilingual editor. Repository contents are parsed as JSON, never evaluated. */
(() => {
  'use strict';
  const UI = window.StudioUI;
  const { mapSkillsTools, moveSkillItem } = window.StudioSkillsTools;
  const M = window.PortfolioContentModel;
  const R = window.PortfolioCMSRepository;
  const $ = selector => document.querySelector(selector);
  const clearSession = () => { try { sessionStorage.removeItem(R.TOKEN_KEY); } catch { /* Local mode also works when session storage is blocked. */ } };
  let connecting=false;
  function loginBusy(value) { connecting=value;$('#auth-fields').disabled=value;$('#local-open').disabled=value||!window.showDirectoryPicker; }
  const state = { adapter: null, data: null, saved: null, section: 'about', group: 'profile', skillTab: 'skill', index: 0, dirty: false, busy: false, pending: new Map(), urls: new Set(), generation: 0, mode: '' };
  const names = { profile:'Profil / Hero', about:'Tentang Saya', site:'SEO & Situs', education:'Pendidikan', experience:'Pengalaman', skills:'Keahlian / IT Tools', training:'Pelatihan', certifications:'Sertifikasi', projects:'Proyek', previews:'Ilustrasi pratinjau', gallery:'Galeri', contacts:'Kontak', ui:'Teks Antarmuka', educationUi:'Teks Pendidikan', name:'Nama', fullName:'Nama lengkap & gelar', academicName:'Nama & gelar akademik', credentials:'Gelar non-akademik', initials:'Inisial', role:'Jabatan / Peran', company:'Perusahaan', institution:'Institusi', degree:'Gelar / Jenjang', major:'Jurusan', period:'Periode bulan–tahun', start:'Tanggal mulai / Urutan', description:'Deskripsi', responsibilities:'Tanggung jawab', contributions:'Kontribusi', title:'Judul / Kategori', text:'Isi', items:'Daftar poin', toolGroup:'Kategori IT Tools', provider:'Penyelenggara', materials:'Materi', tags:'Teknologi / Tag', summary:'Ringkasan', imageAlt:'Teks alternatif gambar', image:'Gambar', photo:'Foto profil', photoAlt:'Teks alternatif foto', photoCaption:'Keterangan foto', photoGallery:'Aktifkan dokumentasi foto', photos:'Foto dokumentasi', featured:'Tampilkan di slider', caption:'Keterangan foto', links:'Tautan', demo:'Demo', repository:'Repositori', documentation:'Dokumentasi', caseStudy:'Studi kasus', context:'Konteks', goal:'Tujuan', contribution:'Kontribusi pribadi', result:'Hasil', url:'URL', label:'Nama tautan', enabled:'Tautan aktif', bio:'Ringkasan Hero', location:'Domisili', footer:'Teks footer', email:'Email publik', languages:'Bahasa', id:'ID unik', art:'Jenis ilustrasi pratinjau' };
  const label = key => names[key] || key;
  Object.assign(names, { careerTimeline: 'Career Timeline', experienceId: 'Buka detail pengalaman', certificateUrl: 'Tautan sertifikat (HTTPS, opsional)', courses: 'Kursus', workshops: 'Lokakarya', mode: 'Mode belajar', platform: 'Platform / Penyelenggara' });
  Object.assign(names, {
    keywords:'Kata kunci', dashboard:'Dasbor', catalog:'Katalog', notes:'Catatan', components:'Komponen',
    tab:'Tab', tasks:'Tugas', states:'Status', nav:'Navigasi', sections:'Judul bagian', experienceHint:'Petunjuk pengalaman',
    detailClose:'Tutup detail', unavailable:'Tautan tidak tersedia', light:'Aktifkan tema terang', dark:'Aktifkan tema gelap',
    menu:'Menu', back:'Kembali ke atas', skip:'Lewati navigasi', sample:'Konten contoh', mainNav:'Navigasi utama',
    mobileNav:'Navigasi seluler', noJs:'Pemberitahuan tanpa JavaScript', lightName:'Nama tema terang', darkName:'Nama tema gelap',
    language:'Pilihan bahasa', errorTitle:'Judul kesalahan', errorDescription:'Penjelasan kesalahan', home:'Kembali ke beranda',
    viewRemainingExperience:'Sisa pengalaman', viewRemainingTraining:'Sisa pelatihan', archiveRemaining:'Sisa arsip',
    archiveAll:'Semua arsip', errorPageTitle:'Judul halaman kesalahan', greeting:'Sapaan', scrollExplore:'Petunjuk gulir',
    ticker:'Teks berjalan', viewProjects:'Lihat proyek', downloadCv:'Unduh CV', cvUnavailable:'CV belum tersedia',
    imageFallback:'Gambar pengganti', careerTimelineTitle:'Judul perjalanan karier', experienceDialogTitle:'Judul detail pengalaman',
    experienceClose:'Tutup pengalaman', skillDialogTitle:'Judul detail keahlian', trainingDialogTitle:'Judul detail pelatihan',
    technology:'Teknologi', viewCertificate:'Lihat sertifikat', viewCourses:'Lihat kursus', viewWorkshops:'Lihat lokakarya',
    learningEmpty:'Daftar pelatihan kosong', modeOnline:'Mode daring', modeOffline:'Mode luring', modeHybrid:'Mode campuran',
    projectIntro:'Pengantar proyek', details:'Lihat studi kasus', closeDetails:'Tutup studi kasus', sampleProject:'Proyek contoh',
    galleryTitle:'Judul galeri', galleryViewAll:'Lihat semua foto', galleryClose:'Tutup galeri', galleryPhoto:'Lihat foto',
    galleryPrevious:'Foto sebelumnya', galleryNext:'Foto berikutnya', galleryPreview:'Pratinjau galeri', galleryIntro:'Pengantar galeri',
    galleryEmpty:'Galeri kosong', galleryImageFallback:'Pengganti foto galeri', contactIntro:'Pengantar kontak', contactMe:'Hubungi saya',
    copy:'Salin email', copied:'Email tersalin', copyFailed:'Gagal menyalin', copying:'Sedang menyalin', contactSample:'Kontak contoh'
  });
  const educationLabels = {
    title:'Judul dokumentasi', intro:'Pengantar', preview:'Pratinjau', photo:'Foto pendidikan', unavailable:'Dokumentasi belum tersedia',
    emptyFeatured:'Foto pilihan kosong', empty:'Koleksi kosong', viewAll:'Lihat semua', open:'Buka koleksi', enlarge:'Perbesar',
    close:'Tutup', previous:'Foto sebelumnya', next:'Foto berikutnya'
  };
  const selected = new Set();
  const skillTabs = $('#skills-tabs');
  const skillTabButtons = [...skillTabs.querySelectorAll('[role="tab"]')];
  const editorLayout = $('.editor-layout');
  const galleryQueue = new Map();
  const galleryTitlePrefixes = { id: 'Dokumentasi', en: 'Documentation' };
  const galleryTitleLanguages = Object.keys(galleryTitlePrefixes);
  const learningFields = {
    training: ['title', 'period', 'description', 'materials'],
    certifications: ['title', 'items'],
    courses: ['title', 'period', 'description'],
    workshops: ['title', 'period', 'description', 'materials']
  };
  const text = value => typeof value === 'object' && value ? value.id || '' : String(value ?? '');
  const hasText = value => typeof value === 'string' && Boolean(value.trim());
  const hasTranslation = value => Array.isArray(value) ? value.some(hasText) : hasText(value);
  function learningTranslation(value, field) {
    let { id, en } = value;
    if (field === 'title') {
      // Treat an untouched new-item label as empty when the other language has a title.
      if (id === 'Item baru' && hasTranslation(en)) id = en;
      if (en === 'Item baru' && hasTranslation(id)) en = id;
    }
    const fallback = hasTranslation(id) ? id : en;
    return {
      id: hasTranslation(id) ? id : fallback,
      en: hasTranslation(en) ? en : fallback
    };
  }
  function element(tag, value, className) { const node = document.createElement(tag); if (value !== undefined) node.textContent = value; if (className) node.className = className; return node; }
  const { status, toast } = UI.messages($('#status'));
  UI.autoGrow($('.editor-pane'));
  function button(value, action, className) { const node = element('button', value, className); node.type = 'button'; node.addEventListener('click', action); return node; }
  const at = path => path.reduce((value, key) => value[key], state.data);
  const skillIndices = () => mapSkillsTools(state.data.skills)[state.skillTab];
  function activeCollection() {
    return state.group === 'skills'
      ? skillIndices().map(index => state.data.skills[index])
      : state.data[state.group];
  }
  function edit(path, value) {
    if (path[0] === 'skills') {
      const item = state.data.skills[path[1]];
      if (path[2] === 'items') item.items ??= { id: [], en: [] };
      item.type = state.skillTab;
    }
    const parent = at(path.slice(0, -1)); parent[path.at(-1)] = value;
    if (path[0] === 'gallery' && path[2] === 'title') galleryQueue.get(state.data.gallery[path[1]])?.add(path[3]);
    if (path.join('.') === 'profile.email') { const email = state.data.contacts.find(item => item.id === 'email'); if (email) email.url = `mailto:${value}`; }
    if (path[0] === 'contacts' && path.at(-1) === 'url' && state.data.contacts[path[1]]?.id === 'email' && value.startsWith('mailto:')) state.data.profile.email = value.slice(7);
    markDirty();
    const index = path[0] !== state.group ? undefined
      : state.group === 'skills' ? skillIndices().indexOf(path[1]) : path[1];
    const row = Number.isInteger(index) ? $(`#item-list [data-index="${index}"]`) : null;
    if (row) {
      const title = itemTitle(state.data[state.group][path[1]], index);
      row.querySelector('.item-button').textContent = title;
      row.querySelector('.item-select').setAttribute('aria-label', `Pilih ${title}`);
      row.querySelector('.drag-handle').setAttribute('aria-label', `Geser ${title}`);
      row.querySelector('.visibility-toggle')?.setAttribute('aria-label', `Sembunyikan ${title}`);
      if (index === state.index) $('#editor-title').textContent = title;
    }
  }
  function controls() {
    $('#dirty-label').textContent = state.dirty ? `${state.pending.size ? state.pending.size + ' aset · ' : ''}Perubahan belum diterbitkan` : 'Tersimpan';
    $('#publish').disabled = !state.dirty || state.busy;
    $('#discard').disabled = !state.dirty || state.busy;
    $('#workspace').inert = state.busy;
  }
  function markDirty() { state.dirty = true; controls(); }
  function clearUrls() { state.urls.forEach(url => URL.revokeObjectURL(url)); state.urls.clear(); }
  function blobUrl(blob) { const url = URL.createObjectURL(blob); state.urls.add(url); return url; }
  function group(title) {
    const fieldset = element('fieldset');
    fieldset.setAttribute('role', 'group');
    fieldset.append(element('legend', title));
    return fieldset;
  }
  function moveButtons(index, count, move) {
    return ['Naik', 'Turun'].map((title, direction) => {
      const target = index + (direction ? 1 : -1);
      const control = button(title, () => move(target), 'move-button');
      control.prepend(UI.icon(direction ? 'down' : 'up'));
      control.title = title + ' satu posisi';
      control.disabled = target < 0 || target >= count;
      return control;
    });
  }
  function focusMove(container, up) {
    const buttons = container.querySelectorAll('.move-button');
    const preferred = buttons[up ? 0 : 1];
    (preferred.disabled ? buttons[up ? 1 : 0] : preferred).focus();
  }
  const multilineKeys = new Set(['bio','summary','text','description','footer','context','goal','contribution','result']);
  let fieldCounter = 0;
  function inputField(value, path, title, multiline = false, list = false) {
    const field = element('div', undefined, 'field'); const id = `content-field-${++fieldCounter}`;
    const caption = element('label', title); caption.htmlFor = id;
    const input = element(multiline || list ? 'textarea' : 'input'); input.id = id; input.name = path.join('.'); input.maxLength = 50000;
    if (input.tagName === 'INPUT') input.type = { email: 'email', certificateUrl: 'url' }[path.at(-1)] || 'text';
    input.value = list ? value.join('\n') : String(value ?? '');
    input.autocomplete = 'off';
    if (['id', 'url', 'email', 'certificateUrl'].includes(path.at(-1))) input.spellcheck = false;
    if (list) input.setAttribute('aria-describedby', id + '-hint');
    input.addEventListener('input', () => edit(path, list ? input.value.split('\n').map(line => line.trim()).filter(Boolean) : input.value));
    field.append(caption, input);
    if (list) {
      const hint = element('small', 'Satu poin per baris.');
      hint.id = id + '-hint';
      field.append(hint);
    }
    return field;
  }
  function safeFilename(value) {
    return value.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'image';
  }
  async function validateFile(file, pdf = false) {
    const allowed = pdf ? { 'application/pdf':['pdf'] } : { 'image/jpeg':['jpg','jpeg'], 'image/png':['png'], 'image/webp':['webp'], 'image/heic':['heic'], 'image/heif':['heif'], '':['heic','heif'] };
    const extension = file.name.split('.').at(-1).toLowerCase();
    if (!allowed[file.type]?.includes(extension)) throw Error(pdf ? 'CV harus file .pdf dengan MIME application/pdf.' : 'Hanya JPEG, PNG atau WebP dengan ekstensi dan MIME yang sesuai.');
    if (!file.size || file.size > (pdf ? 10 : 5) * 1024 * 1024) throw Error(`Ukuran file harus lebih dari 0 dan maksimal ${pdf ? 10 : 5} MB.`);
    const signature = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const ascii = (a,b) => new TextDecoder().decode(signature.slice(a,b));
    const valid = pdf ? ascii(0,5) === '%PDF-' : file.type === 'image/jpeg' ? signature[0] === 255 && signature[1] === 216 && signature[2] === 255 : file.type === 'image/png' ? signature.slice(0,8).join(',') === '137,80,78,71,13,10,26,10' : /^(image\/hei[cf]|)$/.test(file.type) && /hei[cf]/.test(extension) ? ascii(4,8) === 'ftyp' && /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(ascii(8,12)) : ascii(0,4) === 'RIFF' && ascii(8,12) === 'WEBP';
    if (!valid) throw Error('Isi file tidak cocok dengan tipe file yang diizinkan.');
  }
  async function compress(file) {
    await validateFile(file);
    const heic = /\.hei[cf]$/i.test(file.name);
    if (heic) {
      status('Mengonversi HEIC…');
      // Some browsers can decode HEIC natively. Unsupported browsers fail cleanly.
    }
    let bitmap;
    try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (error) { if (heic) throw Error('Browser ini belum mendukung konversi HEIC/HEIF. Ubah ke JPEG terlebih dahulu.'); throw error; }
    try {
      if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40000000) throw Error('Dimensi gambar terlalu besar (maksimal 40 megapiksel).');
      const scale = Math.min(1, 1600 / bitmap.width);
      const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d'); if (!context) throw Error('Canvas tidak tersedia.'); context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, heic ? 'image/jpeg' : 'image/webp', heic ? .85 : .82));
      if (!blob || blob.type !== (heic ? 'image/jpeg' : 'image/webp')) throw Error('Browser ini belum dapat menghasilkan WebP. Gunakan Chrome/Edge terbaru.');
      return blob;
    } finally { bitmap.close(); }
  }
  function uploadZone(pdf, receive, multiple = false) {
    const zone = element('label', undefined, 'upload-zone');
    const title = pdf ? 'Upload / Ganti CV aktif' : multiple ? 'Pilih atau tarik beberapa gambar' : 'Pilih atau tarik gambar ke sini';
    zone.append(element('strong', title), element('small', pdf ? 'PDF · maksimal 10 MB · mengganti assets/documents/cv.pdf' : 'JPEG, PNG, WebP, HEIC, HEIF · maksimal 5 MB per file · WebP 82%, lebar maksimal 1600 px'));
    const input = document.createElement('input'); input.type = 'file'; input.multiple = multiple; input.accept = pdf ? '.pdf,application/pdf' : 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'; input.setAttribute('aria-label', title); zone.append(input);
    const choose = async files => {
      if (!files?.length || input.disabled || state.busy || !zone.isConnected) return;
      if (!multiple && files.length !== 1) { status('Pilih satu file per unggahan.', true); return; }
      input.disabled = true;
      try { await receive(multiple ? Array.from(files) : files[0]); }
      catch (error) { status(error.message || 'File tidak dapat diproses.', true); }
      finally { input.disabled = false; input.value = ''; }
    };
    input.addEventListener('change', () => choose(input.files));
    zone.addEventListener('dragover', event => { event.preventDefault(); zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', event => { event.preventDefault(); zone.classList.remove('is-over'); choose(event.dataTransfer.files); });
    return zone;
  }
  async function stageImage(file, section) {
    const blob = await compress(file);
    const path = `assets/images/${section}/${safeFilename(file.name)}-${crypto.randomUUID()}.${blob.type === 'image/jpeg' ? 'jpg' : 'webp'}`;
    if (!M.allowedPath(path)) throw Error('Folder gambar tidak diizinkan.');
    return { path, bytes: new Uint8Array(await blob.arrayBuffer()) };
  }
  function imageField(value, path, title) {
    const field = group(title);
    field.append(element('p', value || 'Belum ada gambar.', 'asset-path'));
    const section = path[0] === 'profile' ? 'profile' : path[0];
    field.append(uploadZone(false, async file => {
      const generation = state.generation;
      const { path: asset, bytes } = await stageImage(file, section);
      if (generation !== state.generation || !state.data) return;
      state.pending.set(asset, bytes); edit(path, asset); renderEditor(); status('Gambar siap. Perubahan akan diterapkan saat Simpan & Publish.');
    }));
    if (value) {
      const preview = async () => {
        try {
          const blob = state.pending.has(value) ? new Blob([state.pending.get(value)], { type: value.endsWith('.jpg') ? 'image/jpeg' : 'image/webp' }) : await state.adapter.preview(value);
          if (!field.isConnected) return;
          const mime = value.endsWith('.svg') ? 'image/svg+xml' : blob.type;
          const image = document.createElement('img'); image.alt = `Pratinjau ${title}`; image.className = 'media-preview'; image.width = 320; image.height = 200; image.decoding = 'async'; image.src = blobUrl(new Blob([blob], { type: mime }));
          field.querySelector('.media-preview')?.remove(); field.append(image);
        } catch { status('Pratinjau tidak tersedia. Periksa path aset pada repository/folder yang dipilih.', true); }
      };
      const actions = element('div', undefined, 'image-actions');
      actions.append(button('Lihat gambar', preview), button('Lepaskan gambar dari item', () => { edit(path, ''); renderEditor(); }, 'danger'));
      field.append(actions);
      if (state.pending.has(value)) queueMicrotask(preview);
    }
    return field;
  }
  function selectField(path, title, options, current = at(path), onChange = value => edit(path, value)) {
    const field = element('div', undefined, 'field');
    const input = element('select');
    input.id = `content-field-${++fieldCounter}`;
    input.name = path.join('.');
    const caption = element('label', title);
    caption.htmlFor = input.id;
    for (const [value, name] of options) {
      const option = element('option', name);
      option.value = value;
      input.append(option);
    }
    input.value = current;
    input.addEventListener('change', () => onChange(input.value));
    field.append(caption, input);
    UI.enhanceSelect(input, caption);
    return field;
  }
  function courseProvider(value, path) {
    const manual = !M.courseProviders.includes(value);
    const custom = inputField(value, path, 'Nama platform / penyelenggara');
    custom.hidden = !manual;
    const input = custom.querySelector('input');
    const menu = selectField(path, label('platform'), [...M.courseProviders.map(name => [name, name]), ['', 'Lainnya / Isi manual']], manual ? '' : value, choice => {
      custom.hidden = Boolean(choice);
      input.value = choice;
      edit(path, choice);
      if (!choice) input.focus();
    });
    const fieldset = element('div', undefined, 'plain-fields');
    fieldset.append(menu, custom);
    return fieldset;
  }
  function fieldEditor(value, path, title) {
    const key = path.at(-1);
    if (path[0] === 'careerTimeline' && key === 'experienceId') {
      const options = state.data.experience.map(item => [item.id, `${item.role.id} — ${item.company} · ${item.period.id}`]);
      return selectField(path, title, [['', 'Belum dipetakan'], ...options]);
    }
    if (path[0] === 'courses' && key === 'mode') return selectField(path, title, M.learningModes.map(mode => [mode, mode]));
    if (path[0] === 'courses' && key === 'provider') return courseProvider(value, path);
    if (typeof value === 'string' && ['image','photo'].includes(key)) return imageField(value, path, title);
    if (typeof value === 'boolean') {
      const wrap = element('label', undefined, 'check');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = value;
      input.name = path.join('.');
      if (key === 'featured') input.setAttribute('role', 'switch');
      input.addEventListener('change', () => edit(path, input.checked));
      wrap.append(input, element('span', title));
      return wrap;
    }
    if (typeof value === 'number') { const wrap = inputField(value, path, title); const input = wrap.querySelector('input'); input.type = 'number'; input.addEventListener('input', () => edit(path, Number(input.value))); return wrap; }
    const multiline = ['ui', 'educationUi'].includes(path[0]) || multilineKeys.has(key);
    if (typeof value === 'string' || value === null) return inputField(value, path, title, multiline);
    const fieldset = group(title);
    if (value && !Array.isArray(value) && Object.hasOwn(value, 'id') && Object.hasOwn(value, 'en')) {
      const pair = element('div', undefined, 'bilingual-fields');
      for (const language of ['id','en']) pair.append(inputField(value[language], [...path, language], language === 'id' ? 'Indonesia (ID)' : 'Inggris (EN)', multiline, Array.isArray(value[language])));
      fieldset.append(pair); return fieldset;
    }
    if (Array.isArray(value)) {
      if (value.every(item => typeof item === 'string') && !['photos','about'].includes(key)) return inputField(value, path, title, true, true);
      value.forEach((item, index) => {
        const row = element('div', undefined, 'array-item');
        row.append(fieldEditor(item, [...path, index], `${title} ${index + 1}`));
        const actions = element('div', undefined, 'array-item-actions');
        actions.dataset.order = [...path, index].join('.');
        const buttons = moveButtons(index, value.length, target => {
          [value[target], value[index]] = [value[index], value[target]];
          markDirty(); renderEditor();
          const next = [...path, target].join('.');
          focusMove($(`[data-order="${CSS.escape(next)}"]`), target < index);
        });
        actions.append(...buttons, button('Hapus item', async () => { if (await review('Hapus item?', 'Item dihapus dari draft konten. File gambar asli tidak ikut dihapus.', [], 'Hapus item')) { value.splice(index,1); markDirty(); renderEditor(); } }, 'danger'));
        row.append(actions); fieldset.append(row);
      });
      fieldset.append(button('+ Tambah ' + title, () => { value.push(value.length ? M.clone(value.at(-1)) : M.newItem(key)); if (value.at(-1)?.id && typeof value.at(-1).id === 'string') value.at(-1).id = `item-${crypto.randomUUID().slice(0,8)}`; markDirty(); renderEditor(); }, 'soft'));
      return fieldset;
    }
    const fields = element('div', undefined, 'object-fields');
    const entries = path[0] === 'skills' && path.length === 2
      ? [['title', value.title], ['items', value.items ?? { id: [], en: [] }], ['toolGroup', Boolean(value.toolGroup)]]
      : Object.entries(value || {});
    for (const [child, item] of entries) {
      if (child === 'hidden') continue;
      if (path[0] === 'profile' && child === 'email') continue;
      if (path[0] === 'experience' && child === 'id') continue;
      if (galleryQueue.has(value) && ['title', 'description'].includes(child)) continue;
      const captions = path[0] === 'educationUi' ? educationLabels
        : path[0] === 'courses' ? { title: 'Judul kursus' }
        : path[0] === 'careerTimeline' ? { company: 'Perusahaan / institusi' }
        : path[0] === 'skills' ? {
          items: state.skillTab === 'tool' ? 'Daftar alat' : 'Rincian keahlian',
          toolGroup: 'Pisahkan poin berdasarkan koma atau titik koma di situs utama'
        } : {};
      const caption = captions[child] || label(child);
      fields.append(fieldEditor(item, [...path, child], caption));
    }
    fieldset.append(fields); return fieldset;
  }
  function itemTitle(item, index) {
    const caption = Object.hasOwn(learningFields, state.group)
      ? text(learningTranslation(item.title, 'title'))
      : text(item.role || item.name || item.title || item.label || item.institution);
    return `${index + 1}. ${caption || item.image?.split('/').at(-1) || 'Item baru'}`;
  }
  const stopReordering = window.setupAdminReordering($('#item-list'), moveItem);
  function moveItem(from, to, focusHandle = false) {
    const collection = state.data && activeCollection();
    if (state.busy || !Array.isArray(collection) || from === to || !collection[from] || !collection[to]) return;
    const active = collection[state.index];
    const moving = collection[from];
    const queueMoved = galleryQueue.has(moving) && collection
      .slice(Math.min(from, to), Math.max(from, to) + 1)
      .some(item => item !== moving && galleryQueue.has(item));
    if (state.group === 'skills') state.data.skills = moveSkillItem(state.data.skills, state.skillTab, from, to);
    else collection.splice(to, 0, collection.splice(from, 1)[0]);
    if (queueMoved) renumberGalleryQueue(collection);
    state.index = activeCollection().indexOf(active);
    markDirty(); renderList(); renderEditor();
    const row = $(`#item-list [data-index="${to}"]`);
    row.scrollIntoView({ block: 'nearest' });
    if (focusHandle) row.querySelector('.drag-handle').focus({ preventScroll: true });
  }
  function updateBulkControls(values) {
    const all = $('#select-all');
    all.checked = selected.size > 0 && selected.size === values.length;
    all.indeterminate = selected.size > 0 && !all.checked;
    all.disabled = !values.length;
    $('#selected-count').textContent = `${selected.size} terpilih`;
    $('#delete-selected').disabled = !selected.size;
  }
  function renderList() {
    stopReordering();
    const values = activeCollection(); const list = $('#item-list');
    const scrollTop = list.scrollTop;
    list.replaceChildren();
    $('#add-item').hidden = !Array.isArray(values); $('#item-count').textContent = Array.isArray(values) ? `${values.length} item` : 'Pengaturan';
    const skills = state.group === 'skills';
    const typeLabel = state.skillTab === 'tool' ? 'kelompok alat' : 'keahlian';
    $('#add-item').textContent = skills ? `+ Tambah ${typeLabel}` : '+ Tambah';
    $('#item-order').textContent = skills ? 'Urutan dalam tab ini' : 'Terbaru di atas · Terlama di bawah';
    $('#collection-actions').hidden = !Array.isArray(values);
    if (Array.isArray(values)) {
      values.forEach((item, index) => {
        const title = itemTitle(item, index);
        const row = element('div', undefined, 'collection-row');
        row.dataset.index = index;
        const handle = element('button', '⋮⋮', 'drag-handle');
        handle.type = 'button';
        handle.setAttribute('aria-label', `Geser ${title}`);
        handle.setAttribute('aria-description', 'Tahan dan geser, atau gunakan tombol panah atas dan bawah.');
        handle.addEventListener('keydown', event => {
          const delta = { ArrowUp: -1, ArrowDown: 1 }[event.key];
          if (delta) { event.preventDefault(); moveItem(index, index + delta, true); }
        });
        const check = element('input');
        check.type = 'checkbox';
        check.className = 'item-select';
        check.checked = selected.has(item);
        check.setAttribute('aria-label', `Pilih ${title}`);
        check.addEventListener('change', () => {
          if (check.checked) selected.add(item); else selected.delete(item);
          updateBulkControls(values);
        });
        const control = button(title, () => {
          state.index = index;
          list.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
          control.setAttribute('aria-current', 'true');
          renderEditor();
        }, 'item-button');
        control.setAttribute('aria-current', String(state.index === index));
        const target = element('label', undefined, 'item-check');
        target.append(check);
        row.append(handle, target, control);
        if (['education','experience','careerTimeline','training','certifications','courses','workshops','skills','projects','gallery','contacts'].includes(state.group)) {
          row.classList.toggle('is-hidden', Boolean(item.hidden));
          if (item.hidden) row.append(element('span', 'Disembunyikan', 'hidden-badge'));
          const toggle = button('', () => {
            item.hidden = !item.hidden;
            if (state.group === 'skills') item.type = state.skillTab;
            markDirty(); renderList(); renderEditor();
            $(`#item-list [data-index="${index}"] .visibility-toggle`).focus({ preventScroll: true });
          }, 'visibility-toggle');
          toggle.title = item.hidden ? 'Tampilkan item' : 'Sembunyikan item';
          toggle.setAttribute('aria-label', `Sembunyikan ${title}`);
          toggle.setAttribute('aria-pressed', String(Boolean(item.hidden)));
          toggle.append(UI.icon(item.hidden ? 'eyeOff' : 'eye'));
          row.append(toggle);
        }
        list.append(row);
      });
      if (!values.length) list.append(element('p', skills ? `Belum ada ${typeLabel}.` : 'Daftar masih kosong. Tambahkan item pertama.', 'empty'));
      updateBulkControls(values);
    } else list.append(element('p', 'Edit isian di sebelah kanan. Perubahan ID dan EN disimpan bersama.', 'empty'));
    list.scrollTop = scrollTop;
  }
  async function deleteItems(items, bulk = false) {
    const collection = state.data[state.group];
    const active = activeCollection()[state.index];
    const multiple = bulk || items.length > 1;
    const ids = state.group === 'experience' ? new Set(items.map(item => item.id)) : new Set();
    const linked = state.data.careerTimeline.filter(item => ids.has(item.experienceId));
    const result = await review(multiple ? `Hapus ${items.length} item?` : 'Hapus item?', `Perubahan diterapkan saat publish. File aset asli tetap tersimpan.${linked.length ? ` ${linked.length} entri Career Timeline perlu dipetakan ulang.` : ''}`, [], multiple ? 'Hapus terpilih' : 'Hapus item');
    if (!result) return;
    const remove = new Set(items);
    const remaining = collection.filter(item => !remove.has(item));
    if (items.some(item => galleryQueue.has(item))) renumberGalleryQueue(remaining);
    for (const item of items) {
      selected.delete(item);
      if (galleryQueue.delete(item)) state.pending.delete(item.image);
    }
    for (const item of linked) item.experienceId = '';
    state.data[state.group] = remaining;
    const visible = activeCollection();
    state.index = visible.includes(active) ? visible.indexOf(active) : Math.max(0, Math.min(state.index, visible.length - 1));
    markDirty(); renderList(); renderEditor();
    if (state.group === 'skills') {
      const next = $(`#item-list [data-index="${state.index}"] .item-button`) || $('#add-item');
      next.focus();
    }
  }
  function highestGalleryTitle(collection, includeAutomatic = true) {
    let highest = 0n;
    for (const item of collection) {
      const manual = galleryQueue.get(item);
      for (const language of galleryTitleLanguages) {
        if (!includeAutomatic && manual && !manual.has(language)) continue;
        const match = item.title?.[language]?.trim().match(/^(?:Dokumentasi|Documentation)\s+(\d+)$/i);
        if (match) {
          const number = BigInt(match[1]);
          if (number > highest) highest = number;
        }
      }
    }
    return highest;
  }
  function renumberGalleryQueue(collection) {
    let number = highestGalleryTitle(collection, false);
    for (const item of collection) {
      const manual = galleryQueue.get(item);
      if (!manual || manual.size === galleryTitleLanguages.length) continue;
      number++;
      for (const language of galleryTitleLanguages) {
        if (!manual.has(language)) item.title[language] = `${galleryTitlePrefixes[language]} ${number}`;
      }
    }
  }
  async function queueGallery(files) {
    const data = state.data;
    const available = 500 - data.gallery.length;
    if (files.length > available) throw Error(`Galeri dapat menerima ${available} gambar lagi (maksimal 500 item).`);
    state.busy = true; controls();
    const queued = [];
    const rejected = [];
    try {
      for (const [index, file] of files.entries()) {
        if (state.data !== data) return;
        status(`Mengompresi gambar ${index + 1} dari ${files.length}…`);
        try { queued.push(await stageImage(file, 'gallery')); }
        catch (error) { rejected.push(`${file.name}: ${error.message}`); }
      }
      if (state.data !== data) return;
      let number = highestGalleryTitle(data.gallery);
      const items = queued.map(({ path, bytes }) => {
        number++;
        const item = Object.assign(M.newItem('gallery'), { image: path, title: { id: `${galleryTitlePrefixes.id} ${number}`, en: `${galleryTitlePrefixes.en} ${number}` } });
        state.pending.set(path, bytes);
        galleryQueue.set(item, new Set());
        return item;
      });
      if (items.length) {
        const index = data.gallery.findLastIndex(item => galleryQueue.has(item)) + 1;
        data.gallery.splice(index, 0, ...items);
        state.index = index;
        markDirty(); renderList(); renderEditor();
        $('#item-list').scrollTop = 0;
      }
      status(`${queued.length} gambar masuk antrean.${rejected.length ? ` ${rejected.length} gagal. ${rejected.slice(0, 3).join(' · ')}` : ' Judul otomatis bisa diedit. Lengkapi deskripsi ID & EN sebelum publish.'}`, Boolean(rejected.length));
    } finally {
      if (state.data === data) { state.busy = false; controls(); }
    }
  }
  function galleryTools(collection) {
    const tools = $('#special-tools');
    const upload = uploadZone(false, queueGallery, true);
    tools.append(upload);
    if (!galleryQueue.size) return;
    const queue = element('section', undefined, 'gallery-queue');
    queue.append(element('h3', `Antrean unggahan (${galleryQueue.size})`));
    const positions = collection.flatMap((item, index) => galleryQueue.has(item) ? [index] : []);
    for (const [position, index] of positions.entries()) {
      const item = collection[index];
      const card = element('article', undefined, 'gallery-queue-card');
      const remove = button('×', () => {
        const position = collection.indexOf(item);
        if (position < 0) return;
        galleryQueue.delete(item); state.pending.delete(item.image); selected.delete(item); collection.splice(position, 1);
        if (!galleryQueue.size) upload.querySelector('input').value = '';
        else renumberGalleryQueue(collection);
        state.index = Math.max(0, Math.min(state.index > position ? state.index - 1 : state.index, collection.length - 1));
        markDirty(); renderList(); renderEditor();
      }, 'queue-remove');
      remove.setAttribute('aria-label', 'Hapus gambar dari antrean'); card.append(remove);
      const bytes = state.pending.get(item.image);
      if (bytes) {
        const preview = element('img');
        preview.src = blobUrl(new Blob([bytes], { type: item.image.endsWith('.jpg') ? 'image/jpeg' : 'image/webp' }));
        preview.alt = `Pratinjau gambar ${index + 1}`;
        preview.width = 320; preview.height = 200; preview.loading = 'lazy';
        preview.className = 'media-preview';
        preview.draggable = false;
        card.append(preview);
      }
      if (item.image) card.append(element('p', item.image.split('/').at(-1), 'asset-path'));
      card.append(fieldEditor(item.title, ['gallery', index, 'title'], 'Judul'), fieldEditor(item.description, ['gallery', index, 'description'], 'Deskripsi'));
      const actions = element('div', undefined, 'array-item-actions');
      actions.append(...moveButtons(position, positions.length, target => {
        reorder(position, target);
        focusMove(tools.querySelectorAll('.gallery-queue-card')[target], target < position);
      }));
      card.append(actions);
      queue.append(card);
    }
    tools.append(queue);
    window.setupGalleryQueueReordering(queue, reorder);
    function reorder(from, to) {
      const active = collection[state.index];
      const items = positions.map(index => collection[index]);
      items.splice(to, 0, items.splice(from, 1)[0]);
      positions.forEach((index, position) => { collection[index] = items[position]; });
      state.index = collection.indexOf(active);
      renumberGalleryQueue(collection);
      markDirty(); renderList(); renderEditor();
    }
  }
  function renderEditor() {
    state.generation++; clearUrls(); fieldCounter = 0;
    const fields = $('#fields'); fields.replaceChildren(); $('#item-actions').replaceChildren(); $('#special-tools').replaceChildren();
    const collection = activeCollection();
    if (state.group === 'gallery') galleryTools(collection);
    if (Array.isArray(collection)) {
      const item = collection[state.index];
      $('#editor-title').textContent = item ? itemTitle(item,state.index) : 'Tambahkan item';
      if (!item) return;
      const buttons = moveButtons(state.index, collection.length, target => {
        const up = target < state.index;
        moveItem(state.index, target);
        focusMove($('#item-actions'), up);
      });
      $('#item-actions').append(...buttons, button('Hapus item', () => deleteItems([item]), 'danger'));
      const skills = state.group === 'skills';
      const index = skills ? skillIndices()[state.index] : state.index;
      const title = skills ? (state.skillTab === 'tool' ? 'IT Tools' : 'Keahlian') : label(state.group);
      fields.append(fieldEditor(item, [state.group, index], title));
    } else { $('#editor-title').textContent = label(state.group); fields.append(fieldEditor(collection,[state.group],label(state.group))); }
    if (state.section === 'about') {
      $('#special-tools').append(uploadZone(true, async file => {
        const generation = state.generation; await validateFile(file,true); const bytes = new Uint8Array(await file.arrayBuffer());
        if (generation !== state.generation || !state.data) return;
        state.pending.set('assets/documents/cv.pdf',bytes); state.data.cvUrl = 'assets/documents/cv.pdf'; state.data.cvAvailable = true; markDirty(); renderEditor(); status('CV baru siap. File CV aktif akan diganti ketika dipublikasikan.');
      }), element('p', state.data.cvAvailable ? `CV aktif: ${state.data.cvUrl}` : 'CV belum tersedia untuk diunduh.', 'asset-path'));
      if (state.data.cvAvailable) $('#special-tools').append(button('Nonaktifkan tombol unduh CV', () => { state.data.cvAvailable = false; markDirty(); renderEditor(); }));
    }
    if (state.section === 'contact') $('#special-tools').append(inputField(state.data.profile.email,['profile','email'],'Email publik (tautan, tampilan dan tombol salin)'));
  }
  function renderSkillTabs() {
    const visible = state.section === 'skills';
    skillTabs.hidden = !visible;
    $('.group-toolbar').hidden = visible;
    for (const tab of skillTabButtons) {
      const active = tab.dataset.skillType === state.skillTab;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !visible || !active;
      if (visible && active && editorLayout.parentElement !== panel) panel.append(editorLayout);
    }
    if (!visible && editorLayout.parentElement.getAttribute('role') === 'tabpanel') skillTabs.after(editorLayout);
  }
  function selectSkillTab(tab) {
    if (tab.dataset.skillType === state.skillTab) return;
    state.skillTab = tab.dataset.skillType;
    selected.clear();
    state.index = 0;
    renderSkillTabs();
    renderList();
    $('#item-list').scrollTop = 0;
    renderEditor();
  }
  for (const [index, tab] of skillTabButtons.entries()) {
    tab.addEventListener('click', () => selectSkillTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowLeft') next = (index + skillTabButtons.length - 1) % skillTabButtons.length;
      if (event.key === 'ArrowRight') next = (index + 1) % skillTabButtons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = skillTabButtons.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectSkillTab(skillTabButtons[next]);
      skillTabButtons[next].focus();
    });
  }
  function renderSection() {
    selected.clear();
    const section = M.sections[state.section];
    $('#section-title').textContent = section.title;
    $('#section-help').textContent = state.section === 'careerTimeline' ? 'Atur urutan timeline dan pilih pengalaman yang akan dibuka di halaman utama.' : 'Edit kedua bahasa. Gambar dan perubahan konten diterapkan bersama saat publish.';
    const groups = $('#group-select'); groups.replaceChildren();
    section.groups.forEach(key => { const option = element('option',label(key)); option.value = key; groups.append(option); }); groups.value = state.group;
    UI.enhanceSelect(groups, $('.group-toolbar label'));
    renderSkillTabs();
    $('#section-nav').querySelectorAll('button').forEach(node => { if (node.dataset.section === state.section) node.setAttribute('aria-current','page'); else node.removeAttribute('aria-current'); });
    renderList(); renderEditor();
    $('#item-list').scrollTop = 0;
  }
  function showWorkspace(data, identity, mode) {
    state.data = M.clone(data);
    state.data.contacts.forEach(item => { item.enabled ??= true; if (typeof item.label === 'string') item.label = M.bilingual(item.label); });
    state.data.education.forEach(item => { item.photos ??= []; item.photoGallery ??= false; });
    state.skillTab = 'skill';
    state.data.experience.forEach(item => { for (const key of ['description','responsibilities','contributions']) item[key] ??= {id:[],en:[]}; });
    [...state.data.training, ...state.data.workshops].forEach(item => { item.description ??= {id:[],en:[]}; item.materials ??= {id:[],en:[]}; item.tags ??= []; });
    [...state.data.training, ...state.data.certifications, ...state.data.courses].forEach(item => { item.certificateUrl ??= ''; });
    state.saved = M.clone(state.data); state.mode = mode; state.pending.clear(); state.dirty = false; state.section = 'about'; state.group = 'profile'; state.index = 0;
    $('#connection').textContent = identity; $('#login-screen').hidden = true; $('#workspace').hidden = false; $('#logout').hidden = false; $('#github-token').value = '';
    $('#section-nav').replaceChildren();
    for (const [name, section] of Object.entries(M.sections)) { const node = button(section.title, () => { state.section=name;state.group=section.groups[0];state.index=0;renderSection(); }); node.dataset.section = name; $('#section-nav').append(node); }
    renderSection(); controls(); status(mode === 'github' ? 'Akun dan izin Contents tulis terverifikasi. Siap mengelola konten.' : 'Folder lokal terhubung. Semua perubahan menunggu tombol Simpan & Publish.');
  }
  function review(title, description, files, confirmLabel = 'Terbitkan perubahan') {
    const dialog = $('#review-dialog'); $('#review-title').textContent = title; $('#review-description').textContent = description; $('#review-files').replaceChildren(...files.map(file => element('li',file))); $('#review-confirm').textContent = confirmLabel; dialog.returnValue = '';
    return new Promise(resolve => { dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), {once:true}); dialog.showModal(); });
  }
  $('#review-confirm').addEventListener('click', () => $('#review-dialog').close('confirm'));
  document.querySelectorAll('[data-cancel]').forEach(node => node.addEventListener('click', () => $('#review-dialog').close('cancel')));
  $('#review-dialog').addEventListener('cancel', event => { event.preventDefault(); $('#review-dialog').close('cancel'); });
  $('#editor-form').addEventListener('submit', event => event.preventDefault());
  $('#group-select').addEventListener('change', event => { selected.clear();state.group=event.target.value;state.index=0;renderList();$('#item-list').scrollTop=0;renderEditor(); });
  $('#select-all').addEventListener('change', event => {
    const values = activeCollection();
    selected.clear();
    if (event.target.checked) values.forEach(item => selected.add(item));
    updateBulkControls(values);
    $('#item-list').querySelectorAll('.item-select').forEach(check => { check.checked = event.target.checked; });
  });
  $('#delete-selected').addEventListener('click', () => deleteItems([...selected], true));
  $('#add-item').addEventListener('click', () => {
    const list = state.data[state.group];
    if (list.length >= 500) { status('Maksimal 500 item per daftar.', true); return; }
    const item = M.newItem(state.group);
    if (state.group === 'skills') {
      item.type = state.skillTab;
      item.toolGroup = state.skillTab === 'tool';
      list.splice(skillIndices()[0] ?? list.length, 0, item);
    } else list.unshift(item);
    state.index = 0;
    markDirty(); renderList(); $('#item-list').scrollTop = 0; renderEditor();
  });
  $('#discard').addEventListener('click', async () => { if (await review('Batalkan perubahan?', 'Draft dan unggahan yang belum diterbitkan akan dilepas. Repository/folder tidak diubah.', [], 'Batalkan perubahan')) { state.data=M.clone(state.saved);state.pending.clear();galleryQueue.clear();state.dirty=false;state.index=0;renderSection();controls();status('Draft dikembalikan ke versi terakhir yang dimuat/disimpan.'); } });
  $('#publish').addEventListener('click', async () => {
    const adapter = state.adapter;
    try {
      const prepared = { ...state.data };
      for (const [group, fields] of Object.entries(learningFields)) {
        prepared[group] = state.data[group].map(item => {
          const normalized = { ...item };
          for (const field of fields) {
            if (item[field]) normalized[field] = learningTranslation(item[field], field);
          }
          return normalized;
        });
      }
      const sourceFiles = M.serializeAll(prepared);
      const references = M.safeJson(prepared);
      const assets = [...state.pending].filter(([path]) => references.includes(path));
      const files = new Map([...assets,...sourceFiles]);
      if (!await review('Tinjau & terbitkan', state.mode === 'github' ? 'Perubahan disiapkan di cabang sementara, lalu branch tujuan diperbarui sekaligus. GitHub menyimpan riwayat commit. Aset yang dilepas dari item tidak dihapus dari repository.' : 'File pada folder proyek terpilih akan diperbarui. Setelah selesai, jalankan build untuk menyinkronkan HTML statis dan SEO.', [...files.keys()])) return;
      state.busy=true;controls();
      const result = await adapter.publish(files);
      if (state.adapter !== adapter) return;
      for (const group of Object.keys(learningFields)) {
        state.data[group].forEach((item, index) => Object.assign(item, prepared[group][index]));
      }
      if (Object.hasOwn(learningFields, state.group)) renderList();
      state.saved=M.clone(state.data);state.pending.clear();galleryQueue.clear();state.dirty=false;renderEditor();
      toast(`${result.count} file berhasil ${state.mode === 'github' ? 'diterbitkan. Tunggu deployment hosting selesai, lalu muat ulang portofolio.' : 'disimpan.'}${result.warning ? ' '+result.warning : ''}`);
    } catch (error) { if (state.adapter === adapter) status(error.message || 'Publikasi gagal. Draft dipertahankan.',true); }
    finally { if (state.adapter === adapter) { state.busy=false;controls(); } }
  });
  function logout() {
    stopReordering(); selected.clear(); galleryQueue.clear(); state.generation++; state.adapter?.cancel(); clearSession(); state.adapter=null;state.data=null;state.saved=null;state.pending.clear();state.dirty=false;state.busy=false;clearUrls();
    if ($('#review-dialog').open) $('#review-dialog').close('cancel'); $('#fields').replaceChildren();$('#special-tools').replaceChildren();$('#item-list').replaceChildren();$('#connection').textContent='';$('#github-token').value='';$('#workspace').hidden=true;$('#workspace').inert=false;$('#login-screen').hidden=false;$('#logout').hidden=true;status('Sesi dan token sudah dihapus.');$('#github-token').focus();
  }
  $('#logout').addEventListener('click',logout);
  $('#login-form').addEventListener('submit', async event => {
    event.preventDefault();
    if(connecting)return;
    loginBusy(true);
    const connect=$('#connect');connect.disabled=true;
    try {
      if (!window.isSecureContext) throw Error('Buka admin melalui HTTPS atau localhost agar token aman.');
      const settings = R.validateSettings({ owner:$('#owner').value.trim(),repo:$('#repo').value.trim(),branch:$('#branch').value.trim() });
      sessionStorage.setItem(R.TOKEN_KEY,$('#github-token').value.trim());$('#github-token').value='';try{localStorage.setItem('portfolio-admin-repository',JSON.stringify(settings));}catch{/* Repository preferences are optional; never fall back to storing the token elsewhere. */}
      status('Memvalidasi akun dan izin tulis GitHub…');const adapter=R.github(settings,message=>status(message));state.adapter=adapter;
      const result=await adapter.connect();showWorkspace(result.data,result.identity,'github');
    } catch (error) { clearSession();state.adapter=null;status(error.message || 'Tidak dapat terhubung ke GitHub.',true); }
    finally { connect.disabled=false;loginBusy(false); }
  });
  $('#local-open').addEventListener('click', async () => {
    if(connecting)return;
    loginBusy(true);
    try { clearSession(); const directory=await window.showDirectoryPicker({mode:'readwrite'});status('Membaca snapshot konten dari folder…');const adapter=await R.local(directory,message=>status(message));state.adapter=adapter;showWorkspace(adapter.data,adapter.identity,'local'); }
    catch (error) { status(error.name==='AbortError' ? 'Pemilihan folder dibatalkan.' : error.message || 'Folder tidak dapat dibaca. Pilih root proyek dengan content.json.',error.name!=='AbortError'); }
    finally { loginBusy(false); }
  });
  function theme() { const dark=document.documentElement.dataset.theme==='dark';$('#admin-theme').textContent=dark?'Gelap':'Terang';$('#admin-theme').setAttribute('aria-label',dark?'Aktifkan tema terang':'Aktifkan tema gelap');$('#admin-theme').setAttribute('aria-pressed',String(dark)); }
  $('#admin-theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('portfolio-theme',document.documentElement.dataset.theme);}catch{}theme();});
  window.addEventListener('beforeunload',event=>{if(state.dirty){event.preventDefault();event.returnValue='';}});
  try { const settings=JSON.parse(localStorage.getItem('portfolio-admin-repository')||'null');if(settings)for(const key of ['owner','repo','branch'])$('#'+key).value=typeof settings[key]==='string'?settings[key]:'';$('#github-token').value=sessionStorage.getItem(R.TOKEN_KEY)||''; } catch { status('Penyimpanan browser tidak tersedia. Gunakan mode lokal atau izinkan sessionStorage.',true); }
  if (!window.showDirectoryPicker) { $('#local-open').disabled=true;$('#local-support').textContent='Gunakan Chrome/Edge desktop di HTTPS atau localhost untuk mode folder lokal.'; }
  theme();
  // Enable credentials only after every handler has been installed successfully.
  $('#auth-fields').disabled=false;
  // Pure helpers are exposed for deterministic validation tests; no token/state access.
  window.PortfolioCMSUploads=Object.freeze({safeFilename,validateFile,compress});
})();
