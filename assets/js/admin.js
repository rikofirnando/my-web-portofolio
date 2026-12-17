/* Visual, bilingual editor. Repository contents are parsed as JSON, never evaluated. */
(() => {
  'use strict';
  const UI = window.StudioUI;
  const Search = window.StudioSearch;
  const Media = window.StudioMedia;
  const { mapSkillsTools, moveSkillItem } = window.StudioSkillsTools;
  const M = window.PortfolioContentModel;
  const R = window.PortfolioCMSRepository;
  const $ = selector => document.querySelector(selector);
  const clearSession = () => { try { sessionStorage.removeItem(R.TOKEN_KEY); } catch { /* Local mode also works when session storage is blocked. */ } };
  let connecting=false;
  function loginBusy(value) { connecting=value;$('#auth-fields').disabled=value;$('#local-open').disabled=value||!window.showDirectoryPicker; }
  const state = { adapter: null, data: null, saved: null, section: 'about', group: 'profile', skillTab: 'skill', index: 0, dirty: false, busy: false, pending: new Map(), generation: 0, mode: '' };
  const names = { profile:'Profil / Hero', about:'Tentang Saya', site:'SEO & Situs', education:'Pendidikan', experience:'Pengalaman', skills:'Keahlian / IT Tools', training:'Pelatihan', certifications:'Sertifikasi', projects:'Proyek', previews:'Ilustrasi pratinjau', gallery:'Galeri', contacts:'Kontak', ui:'Teks Antarmuka', educationUi:'Teks Pendidikan', name:'Nama', fullName:'Nama lengkap & gelar', academicName:'Nama & gelar akademik', credentials:'Gelar non-akademik', initials:'Inisial', role:'Jabatan / Peran', company:'Perusahaan', institution:'Institusi', degree:'Gelar / Jenjang', major:'Jurusan', period:'Periode bulan–tahun', start:'Tanggal mulai / Urutan', description:'Deskripsi', responsibilities:'Tanggung jawab', contributions:'Kontribusi', title:'Judul / Kategori', category:'Kategori', text:'Isi', items:'Daftar poin', toolGroup:'Kategori IT Tools', provider:'Penyelenggara', materials:'Materi', tags:'Teknologi / Tag', summary:'Ringkasan', imageAlt:'Teks alternatif gambar', image:'Gambar', photo:'Foto profil', photoAlt:'Teks alternatif foto', photoCaption:'Keterangan foto', photoGallery:'Aktifkan dokumentasi foto', photos:'Foto dokumentasi', featured:'Tampilkan di slider', caption:'Keterangan foto', links:'Tautan', demo:'Demo', repository:'Repositori', documentation:'Dokumentasi', caseStudy:'Studi kasus', context:'Konteks', goal:'Tujuan', contribution:'Kontribusi pribadi', result:'Hasil', url:'URL', label:'Nama tautan', enabled:'Tautan aktif', bio:'Ringkasan Hero', location:'Domisili', footer:'Teks footer', email:'Email publik', languages:'Bahasa', id:'ID unik', art:'Jenis ilustrasi pratinjau' };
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
  const queries = new Map();
  const searchInput = $('#search-items');
  const searchKey = () => state.group === 'skills' ? state.skillTab : state.group;
  const query = () => Search.normalize(queries.get(searchKey()));
  const interfaceGroup = () => ['ui', 'educationUi'].includes(state.group);
  let searchTimer;
  let itemRefresh;
  let editorReveal = () => {};
  const visibleRows = values => values.flatMap((item, index) => Search.matches(item, query()) ? [{ item, index }] : []);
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
      if (path[2] === 'toolGroup') {
        item.toolGroup = value;
        item.type = value ? 'tool' : 'skill';
        state.skillTab = item.type;
        state.index = mapSkillsTools(state.data.skills)[item.type].indexOf(path[1]);
        markDirty();
        renderSkillTabs();
        renderList();
        renderEditor();
        return;
      }
    }
    if (path[0] === 'gallery' && path[2] === 'category' && path.length === 4) state.data.gallery[path[1]].category ??= M.bilingual();
    const parent = at(path.slice(0, -1)); parent[path.at(-1)] = value;
    if (path.join('.') === 'profile.email') { const email = state.data.contacts.find(item => item.id === 'email'); if (email) email.url = `mailto:${value}`; }
    if (path[0] === 'contacts' && path.at(-1) === 'url' && state.data.contacts[path[1]]?.id === 'email' && value.startsWith('mailto:')) state.data.profile.email = value.slice(7);
    markDirty();
    const index = path[0] !== state.group ? undefined
      : state.group === 'skills' ? skillIndices().indexOf(path[1]) : path[1];
    const row = Number.isInteger(index) ? $(`#item-list [data-index="${index}"]`) : null;
    if (row) {
      const title = itemTitle(state.data[state.group][path[1]], index);
      Search.highlight(row.querySelector('.item-button'), title, query());
      row.querySelector('.item-select').setAttribute('aria-label', `Pilih ${title}`);
      row.querySelector('.drag-handle').setAttribute('aria-label', `Geser ${title}`);
      const visibility = row.querySelector('.visibility-toggle');
      if (visibility) visibility.setAttribute('aria-label', `${visibility.title}: ${title}`);
      if (index === state.index) $('#editor-title').textContent = title;
    }
    if (query() && !interfaceGroup() && path[0] === state.group) {
      clearTimeout(itemRefresh);
      const key = searchKey();
      itemRefresh = setTimeout(() => { if (state.data && key === searchKey()) renderList(); }, 180);
    }
  }
  function controls() {
    $('#dirty-label').textContent = state.dirty ? `${state.pending.size ? state.pending.size + ' aset · ' : ''}Perubahan belum diterbitkan` : 'Tersimpan';
    $('#publish').disabled = !state.dirty || state.busy || Boolean(activeBatch);
    $('#discard').disabled = !state.dirty || state.busy;
    $('#workspace').inert = state.busy;
  }
  function markDirty() { state.dirty = true; controls(); }
  function group(title) {
    const fieldset = element('fieldset');
    fieldset.setAttribute('role', 'group');
    const legend = element('legend', title);
    if (interfaceGroup()) Search.highlight(legend, title, query());
    fieldset.append(legend);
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
    input.addEventListener('input', () => edit(path, list ? input.value.split('\n').map(line => line.trim()).filter(Boolean) : typeof value === 'number' ? Number(input.value) : input.value));
    field.append(caption, input);
    if (input.type === 'text' && Search.suggestable(path)) {
      UI.suggest(input, () => Search.suggestions(state.data, path));
    }
    if (interfaceGroup()) Search.highlight(caption, title, query());
    if (list) {
      const hint = element('small', 'Satu poin per baris.');
      hint.id = id + '-hint';
      field.append(hint);
    }
    return field;
  }
  const drafts = new Map();
  const galleryImages = () => state.data?.gallery;
  const previewOptions = { pending: state.pending, adapter: () => state.adapter };
  const previews = Media.createPreviews(previewOptions);
  const thumbnails = Media.lazyPreviews();
  const viewer = Media.createViewer($('#image-dialog'), Media.createPreviews(previewOptions));
  let activeBatch;
  let autoNumber = true;

  function renumberGallery(force = false) {
    if (force || autoNumber) Media.renumberGallery(state.data.gallery);
  }

  function newGalleryItem(number = Media.nextGalleryNumber(state.data.gallery)) {
    const item = M.newItem('gallery');
    Media.galleryTitle(item, number);
    item.category = M.bilingual();
    return item;
  }

  function imageEntry(item, key = 'image', fallback = 'Gambar') {
    const value = item[key];
    const name = item.title || item.caption || item.name || item.photoCaption;
    const asset = value?.match(/(?:^|\/)(assets\/images\/(?:profile|projects|education|gallery)\/[^/?#]+\.webp)$/i)?.[1];
    const draft = drafts.get(asset);
    return { item, value, asset, name: draft?.name, draft, id: typeof name === 'string' ? name : name?.id || fallback, en: name?.en };
  }

  function dropDraft(path) {
    drafts.delete(path);
    state.pending.delete(path);
  }

  function pruneDrafts() {
    const references = M.safeJson(state.data);
    for (const [path, draft] of drafts) {
      if (draft.owner && !ownerExists(draft.owner)) dropDraft(path);
      else if (!draft.owner && !references.includes(path)) dropDraft(path);
    }
  }

  function ownerExists(owner) {
    const data = state.data;
    return data.profile === owner || data.site === owner || data.projects.includes(owner);
  }

  function uploadZone(pdf, receive) {
    const zone = element('label', undefined, 'upload-zone');
    const title = pdf ? 'Upload / Ganti CV aktif' : 'Tarik gambar ke sini atau pilih file';
    zone.append(UI.icon('upload'), element('strong', title),
      element('small', pdf ? 'PDF · maksimal 10 MB' : 'JPEG, PNG, WebP, HEIC, HEIF · maks. 5 MB per file'));
    const input = element('input');
    input.type = 'file';
    input.multiple = !pdf;
    input.accept = pdf ? '.pdf,application/pdf' : '.jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif';
    input.setAttribute('aria-label', title);
    zone.append(input);
    async function choose(files, source) {
      if (!files?.length || input.disabled || state.busy || !zone.isConnected) return;
      if (pdf && files.length !== 1) { toast('Pilih satu file PDF.', 'warning'); return; }
      input.disabled = true;
      try { await receive(pdf ? files[0] : Array.from(files), source); }
      catch (error) { toast(error.message || 'File tidak dapat diproses.', 'error'); }
      finally { input.disabled = false; input.value = ''; }
    }
    input.addEventListener('change', () => choose(input.files, 'picker'));
    zone.addEventListener('dragover', event => { event.preventDefault(); zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', event => { if (!zone.contains(event.relatedTarget)) zone.classList.remove('is-over'); });
    zone.addEventListener('drop', event => {
      event.preventDefault();
      zone.classList.remove('is-over');
      choose(event.dataTransfer.files, 'drop');
    });
    return zone;
  }

  function paintProgress(batch, list) {
    if (!list?.isConnected) return;
    const focused = document.activeElement?.dataset.job;
    list.replaceChildren(...batch.jobs.map((job, index) => {
      const row = element('li');
      const name = element('strong', job.file.name);
      name.title = job.file.name;
      row.append(name, element('small', job.status));
      if (!job.cancelled && !job.error) {
        const cancel = button('Batalkan', () => {
          job.cancelled = true;
          job.status = 'Dibatalkan';
          job.asset = null;
          paintProgress(batch, list);
        });
        cancel.dataset.job = String(index);
        cancel.setAttribute('aria-label', `Batalkan unggahan ${job.file.name}`);
        row.append(cancel);
      }
      return row;
    }));
    if (focused !== undefined) (list.querySelector(`[data-job="${focused}"]`) || list).focus({ preventScroll: true });
  }

  function imageUpload({ scope, section, exists, commit }) {
    const wrapper = element('div', undefined, 'image-upload');
    const progress = element('ul', undefined, 'upload-progress');
    progress.setAttribute('aria-label', 'Status konversi per file');
    progress.setAttribute('aria-live', 'polite');
    progress.tabIndex = -1;
    let replacement;
    const zone = uploadZone(false, async (files, source) => {
      const target = source === 'picker' ? replacement : null;
      replacement = null;
      if (activeBatch) { toast('Tunggu konversi gambar yang sedang berjalan.', 'warning'); return; }
      const batch = { scope, model: state.data, progress, jobs: files.map(file => ({ file, status: 'Menunggu konversi' })) };
      const current = () => activeBatch === batch && state.data === batch.model && exists();
      activeBatch = batch;
      controls();
      const paint = () => paintProgress(batch, batch.progress);
      try {
        paint();
        for (const job of batch.jobs) {
          if (!current()) return;
          if (job.cancelled) continue;
          function update(message) {
            if (job.cancelled) return;
            job.status = message;
            paint();
          }
          try {
            update('Memeriksa file…');
            const { blob, width, height } = await Media.compress(job.file, update);
            if (!current()) return;
            if (job.cancelled) continue;
            const path = `assets/images/${section}/${Media.safeFilename(job.file.name)}-${crypto.randomUUID()}.webp`;
            if (!M.allowedPath(path)) throw Error('Folder gambar tidak diizinkan.');
            job.asset = { path, name: job.file.name, width, height, bytes: new Uint8Array(await blob.arrayBuffer()), status: 'draft' };
            if (job.cancelled) { job.asset = null; continue; }
            update('WebP siap');
          } catch (error) {
            job.error = true;
            update(error.message || 'File tidak dapat diproses.');
          }
        }
        if (!current()) return;
        const assets = batch.jobs.flatMap(job => job.asset && !job.cancelled ? [job.asset] : []);
        const count = commit(assets, target);
        const errors = batch.jobs.filter(job => job.error && !job.cancelled);
        const skipped = assets.length - count;
        if (count) markDirty();
        // Navigating during conversion keeps the editor currently on screen.
        const modal = $('dialog[open]');
        const refresh = () => {
          if (state.data !== batch.model || !batch.progress.isConnected) return;
          const focused = document.activeElement;
          const uploadFocused = batch.progress.parentElement.contains(focused);
          const fieldName = focused.closest('#fields') ? focused.name : '';
          renderEditor();
          if (uploadFocused) $('#editor-title').focus({ preventScroll: true });
          else if (fieldName) {
            const field = $(`#fields [name="${CSS.escape(fieldName)}"]`);
            field?.focus({ preventScroll: true });
            if (field && focused.selectionStart != null) field.setSelectionRange(focused.selectionStart, focused.selectionEnd);
          }
        };
        renderList();
        if (count && modal) modal.addEventListener('close', refresh, { once: true });
        else if (count) {
          activeBatch = null;
          refresh();
        }
        if (errors.length) {
          const reason = errors.map(job => `${job.file.name}: ${job.status}`).join(' · ');
          toast(`${count} gambar masuk Draft. ${errors.length} gagal. ${reason}${skipped ? ` · ${skipped} melebihi kapasitas daftar.` : ''}`, count ? 'warning' : 'error');
        } else if (skipped) toast(`${count} gambar masuk Draft. ${skipped} melebihi kapasitas daftar.`, 'warning');
        else if (count) toast(`${count} gambar masuk Draft.`);
      } finally {
        if (activeBatch === batch) { activeBatch = null; batch.progress.replaceChildren(); }
        if (state.data === batch.model) controls();
      }
    });
    const input = zone.querySelector('input');
    input.addEventListener('cancel', () => { replacement = null; });
    zone.addEventListener('click', event => { if (event.isTrusted) replacement = null; });
    wrapper.append(zone, progress);
    if (activeBatch?.scope === scope) {
      const batch = activeBatch;
      batch.progress = progress;
      queueMicrotask(() => { if (activeBatch === batch) paintProgress(batch, progress); });
    }
    if (scope === galleryImages || section === 'education') {
      wrapper.dataset.collectionUpload = scope === galleryImages ? 'gallery' : 'education';
      wrapper.addEventListener('replace-image', event => {
        replacement = event.detail;
        input.click();
      });
    }
    return wrapper;
  }

  function stageDraft(asset, { owner, key, previous } = {}) {
    const { bytes, ...metadata } = asset;
    drafts.set(asset.path, { ...metadata, owner, key, previous });
    state.pending.set(asset.path, bytes);
  }

  function collectionUpload(group, scope, getItems) {
    return imageUpload({
      section: group === 'gallery' ? 'gallery' : 'education',
      scope,
      exists: () => Boolean(getItems()),
      commit(assets, target) {
        const items = getItems();
        const originalLength = items.length;
        let count = 0;
        let number = group === 'gallery' ? Media.nextGalleryNumber(items) : 0n;
        for (const asset of assets) {
          const replace = count === 0 && items.includes(target);
          if (!replace && items.length >= 500) break;
          const item = replace ? target : group === 'gallery' ? newGalleryItem(number++) : M.newItem('photos');
          const former = drafts.get(item.image);
          const previous = replace ? (former ? former.previous : item.image || '') : undefined;
          item.image = asset.path;
          stageDraft(asset, { previous });
          if (!replace) items.push(item);
          count++;
        }
        if (group === 'gallery' && items.length !== originalLength) renumberGallery();
        pruneDrafts();
        return count;
      }
    });
  }

  function thumbnail(entry) {
    const figure = element('figure', undefined, 'media-card');
    const frame = element('div', undefined, 'media-frame');
    const img = element('img', undefined, 'media-preview');
    img.width = 480;
    img.height = 300;
    img.alt = entry.id;
    img.referrerPolicy = 'no-referrer';
    img.draggable = false;
    const backdrop = img.cloneNode();
    backdrop.alt = '';
    backdrop.className = 'media-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    const placeholder = element('span', 'Memuat pratinjau…', 'media-placeholder');
    img.hidden = true;
    backdrop.hidden = true;
    frame.append(placeholder, backdrop, img);
    const caption = element('figcaption', undefined, 'media-caption');
    const name = element('span', entry.name || entry.value.split('/').at(-1), 'media-filename');
    name.title = name.textContent;
    const info = element('small');
    caption.append(element('span', entry.draft?.status === 'draft' ? 'Draft' : 'Published', 'media-badge'), name, info);
    figure.append(frame, caption);
    thumbnails.load(figure, async () => {
      if (!figure.isConnected) return;
      try {
        const source = await previews.load(entry);
        if (!figure.isConnected) return;
        img.src = source.url;
        await img.decode();
        if (!figure.isConnected) return;
        backdrop.src = source.url;
        backdrop.hidden = false;
        img.hidden = false;
        placeholder.hidden = true;
        info.textContent = Media.summary(entry, img, source, false);
      } catch {
        if (figure.isConnected) placeholder.textContent = 'Pratinjau tidak tersedia';
      }
    });
    return { figure, frame };
  }

  function seeImage(entry, entries) {
    const look = button('Lihat gambar', () => viewer.open(entries(), entry, look));
    look.setAttribute('aria-haspopup', 'dialog');
    look.setAttribute('aria-controls', 'image-dialog');
    return look;
  }

  function imageField(value, path, title) {
    const key = path.at(-1);
    const owner = at(path.slice(0, -1));
    const groupKey = path[0];
    const shared = groupKey === 'gallery' || groupKey === 'education';
    const field = group(title);
    const entry = imageEntry(owner, key, title);
    const entries = () => {
      if (groupKey === 'gallery' || groupKey === 'projects') return activeImageEntries(visibleRows(activeCollection()).map(row => row.item));
      if (groupKey === 'education') return activeImageEntries(state.data.education[path[1]].photos);
      return [entry];
    };

    let uploader;
    if (!shared) {
      uploader = imageUpload({
        scope: owner,
        section: groupKey === 'site' ? 'profile' : groupKey,
        exists: () => ownerExists(owner),
        commit(assets) {
          for (const asset of assets) stageDraft(asset, { owner, key });
          return assets.length;
        }
      });
    }
    function chooseImage() {
      if (!shared) { uploader.querySelector('input').click(); return; }
      const zone = groupKey === 'gallery' ? $('[data-collection-upload="gallery"]') : field.closest('.photos-group').querySelector('[data-collection-upload="education"]');
      zone.dispatchEvent(new CustomEvent('replace-image', { detail: owner }));
    }
    if (value) {
      const { figure, frame } = thumbnail(entry);
      const actions = element('div', undefined, 'image-actions media-overlay');
      const remove = button('Lepaskan gambar dari item', () => {
        edit(path, '');
        pruneDrafts();
        renderEditor();
        $('#editor-title').focus({ preventScroll: true });
      }, 'danger');
      actions.append(seeImage(entry, entries), button('Ganti', chooseImage));
      if (entry.draft?.previous && groupKey === 'education') {
        actions.append(button('Pulihkan gambar sebelumnya', () => {
          edit(path, entry.draft.previous);
          pruneDrafts();
          renderEditor();
          $('#editor-title').focus({ preventScroll: true });
        }));
      }
      actions.append(remove);
      frame.after(actions);
      field.append(figure);
    } else if (shared) {
      field.append(element('p', 'Belum ada gambar.', 'asset-path'), button('Pilih gambar untuk item ini', chooseImage, 'soft'));
    }
    if (uploader) field.append(uploader, imageChoices(owner, path));
    return field;
  }

  function activeImageEntries(items) {
    return items.filter(item => item.image).map(item => imageEntry(item));
  }

  function imageChoices(owner, path) {
    const queue = element('div', undefined, 'draft-grid');
    const key = path.at(-1);
    const options = [...drafts.values()].filter(draft => draft.owner === owner && draft.key === key);
    const alternatives = options.filter(draft => imageEntry(owner, key).asset !== draft.path);
    if (!alternatives.length) return queue;
    queue.append(element('h3', `Antrean Draft (${alternatives.length})`));
    for (const draft of alternatives) {
      const card = element('article', undefined, 'draft-card');
      const entry = { value: draft.path, name: draft.name, draft, id: draft.name };
      const actions = element('div', undefined, 'image-actions');
      const use = button('Gunakan sebagai gambar aktif', () => {
        try {
          const value = path[0] === 'site' ? new URL(draft.path, state.data.site.url).href : draft.path;
          if (path[0] === 'site' && !/^https:\/\//.test(value)) throw Error();
          edit(path, value);
          if (draft.alt) owner[path[0] === 'profile' ? 'photoAlt' : 'imageAlt'] = draft.alt;
          renderEditor();
          $('#editor-title').focus({ preventScroll: true });
        } catch { toast('Isi URL situs dengan HTTPS sebelum memilih gambar SEO.', 'error'); }
      }, 'soft');
      const remove = button('Hapus draft', () => {
        dropDraft(draft.path);
        renderEditor();
        controls();
        $('#editor-title').focus({ preventScroll: true });
      }, 'danger');
      actions.append(seeImage(entry, () => alternatives.map(item => ({ value: item.path, name: item.name, draft: item, id: item.name }))), use, remove);
      card.append(thumbnail(entry).figure);
      const altKey = path[0] === 'profile' ? 'photoAlt' : path[0] === 'projects' ? 'imageAlt' : '';
      if (altKey) {
        const alt = group('Teks alternatif draft');
        const pair = element('div', undefined, 'bilingual-fields');
        for (const [lang, title] of [['id', 'Indonesia (ID)'], ['en', 'Inggris (EN)']]) {
          const label = element('label', title, 'field');
          const input = element('input');
          input.type = 'text';
          input.maxLength = 50000;
          input.autocomplete = 'off';
          input.value = draft.alt?.[lang] ?? owner[altKey]?.[lang] ?? '';
          input.addEventListener('input', () => {
            draft.alt ??= { id: owner[altKey]?.id ?? '', en: owner[altKey]?.en ?? '' };
            draft.alt[lang] = input.value;
          });
          label.append(input);
          pair.append(label);
        }
        alt.append(pair);
        card.append(alt);
      }
      card.append(actions);
      queue.append(card);
    }
    return queue;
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
    if ((typeof value === 'string' || value === null) && ['image','photo'].includes(key)) return imageField(value, path, title);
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
    if (typeof value === 'number') { const wrap = inputField(value, path, title); wrap.querySelector('input').type = 'number'; return wrap; }
    const multiline = ['ui', 'educationUi'].includes(path[0]) || multilineKeys.has(key);
    if (typeof value === 'string' || value === null) return inputField(value, path, title, multiline);
    const fieldset = group(title);
    if (value && !Array.isArray(value) && Object.hasOwn(value, 'id') && Object.hasOwn(value, 'en')) {
      const pair = element('div', undefined, 'bilingual-fields');
      for (const language of ['id','en']) pair.append(inputField(value[language], [...path, language], language === 'id' ? 'Indonesia (ID)' : 'Inggris (EN)', multiline, Array.isArray(value[language])));
      fieldset.append(pair); return fieldset;
    }
    if (Array.isArray(value)) {
      if (key === 'photos' && path[0] === 'education') {
        const owner = state.data.education[path[1]];
        const getItems = () => state.data?.education.includes(owner) ? owner.photos : null;
        fieldset.classList.add('photos-group');
        fieldset.append(collectionUpload('photos', owner, getItems));
      }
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
        actions.append(...buttons, button('Hapus item', async () => { if (await review('Hapus item?', 'Item dihapus dari draft konten. File gambar asli tidak ikut dihapus.', [], 'Hapus item')) { value.splice(index,1); pruneDrafts(); markDirty(); renderList(); renderEditor(); } }, 'danger'));
        row.append(actions); fieldset.append(row);
      });
      fieldset.append(button('+ Tambah ' + title, () => {
        if (value.length >= 500) { toast('Maksimal 500 item per daftar.', 'warning'); return; }
        const item = value.length ? M.clone(value.at(-1)) : M.newItem(key);
        if (typeof item?.id === 'string') item.id = `item-${crypto.randomUUID().slice(0,8)}`;
        value.push(item);
        markDirty(); renderEditor();
      }, 'soft'));
      return fieldset;
    }
    const fields = element('div', undefined, 'object-fields');
    const entries = path[0] === 'skills' && path.length === 2
      ? [['title', value.title], ['items', value.items ?? { id: [], en: [] }], ['toolGroup', value.type === 'tool' || (value.type !== 'skill' && Boolean(value.toolGroup))]]
      : Object.entries(value || {});
    if (path[0] === 'gallery' && path.length === 2 && !Object.hasOwn(value, 'category')) entries.push(['category', M.bilingual()]);
    for (const [child, item] of entries) {
      if (child === 'hidden') continue;
      if (path[0] === 'profile' && child === 'email') continue;
      if (path[0] === 'experience' && child === 'id') continue;
      if (interfaceGroup() && query() && !interfaceMatches(child, item, path)) continue;
      const captions = path[0] === 'educationUi' ? educationLabels
        : path[0] === 'courses' ? { title: 'Judul kursus' }
        : path[0] === 'careerTimeline' ? { company: 'Perusahaan / institusi' }
        : path[0] === 'skills' ? {
          items: state.skillTab === 'tool' ? 'Daftar alat' : 'Rincian keahlian',
          toolGroup: 'Masukkan ke IT Tools (matikan untuk memindah ke Keahlian)'
        } : {};
      const caption = captions[child] || label(child);
      fields.append(fieldEditor(item, [...path, child], caption));
    }
    fieldset.append(fields);
    if (path[0] === 'skills' && path.length === 2 && state.skillTab === 'tool') {
      const chips = element('ul', undefined, 'tool-chips');
      const source = fields.querySelector('textarea');
      function refresh() {
        const values = source.value.split(value.toolGroup ? /[,;\n]/ : /\n/).map(item => item.trim()).filter(Boolean);
        chips.replaceChildren(...values.map(item => element('li', item)));
        chips.hidden = !values.length;
      }
      fields.addEventListener('input', refresh);
      refresh();
      fieldset.append(chips);
    }
    return fieldset;
  }
  function itemTitle(item, index) {
    const caption = Object.hasOwn(learningFields, state.group)
      ? text(learningTranslation(item.title, 'title'))
      : text(item.role || item.name || item.title || item.label || item.institution);
    const title = caption || item.image?.split('/').at(-1) || 'Item baru';
    return state.group === 'gallery' ? title : `${index + 1}. ${title}`;
  }
  const stopReordering = window.setupAdminReordering($('#item-list'), moveItem);
  function moveItem(from, to, focusHandle = false) {
    const collection = state.data && activeCollection();
    if (state.busy || query() || !Array.isArray(collection) || from === to || !collection[from] || !collection[to]) return;
    const active = collection[state.index];
    if (state.group === 'skills') state.data.skills = moveSkillItem(state.data.skills, state.skillTab, from, to);
    else collection.splice(to, 0, collection.splice(from, 1)[0]);
    if (state.group === 'gallery') renumberGallery();
    state.index = activeCollection().indexOf(active);
    markDirty(); renderList(); renderEditor();
    const row = $(`#item-list [data-index="${to}"]`);
    row?.scrollIntoView({ block: 'nearest' });
    if (focusHandle) row?.querySelector('.drag-handle').focus({ preventScroll: true });
  }
  function interfaceMatches(key, value, path) {
    const captions = path[0] === 'educationUi' ? educationLabels : names;
    return Search.matches(key, query()) || Search.matches(captions[key], query()) || Search.matches(value, query());
  }
  function syncSearch() {
    clearTimeout(searchTimer);
    searchInput.value = queries.get(searchKey()) || '';
    searchInput.placeholder = interfaceGroup() ? 'Cari key atau teks ID dan EN…' : 'Cari judul atau isi…';
    $('#collection-search').hidden = !(Array.isArray(activeCollection()) || interfaceGroup());
    $('#search-clear').hidden = !searchInput.value;
  }
  function applySearch() {
    const values = activeCollection();
    if (Array.isArray(values)) {
      const rows = visibleRows(values);
      if (!rows.some(row => row.index === state.index) && rows.length) state.index = rows[0].index;
    }
    renderList();
    $('#item-list').scrollTop = 0;
    renderEditor();
  }
  function scheduleSearch() {
    clearTimeout(searchTimer);
    const key = searchKey();
    searchTimer = setTimeout(() => {
      if (!state.data || key !== searchKey()) return;
      queries.set(key, searchInput.value);
      applySearch();
    }, 180);
  }
  searchInput.addEventListener('input', () => {
    $('#search-clear').hidden = !searchInput.value;
    selected.clear();
    updateBulkControls([]);
    scheduleSearch();
  });
  $('#search-clear').addEventListener('click', () => {
    queries.delete(searchKey());
    syncSearch();
    applySearch();
    searchInput.focus();
  });
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) { event.preventDefault(); $('#search-clear').click(); }
  });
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
    $('#add-item').hidden = !Array.isArray(values); $('#item-count').textContent = Array.isArray(values)
      ? state.group === 'skills' ? `${values.filter(item => !item.hidden).length} aktif / ${values.length} item` : `${values.length} item`
      : 'Pengaturan';
    const skills = state.group === 'skills';
    const typeLabel = state.skillTab === 'tool' ? 'kelompok alat' : 'keahlian';
    $('#add-item').textContent = skills ? `+ Tambah ${typeLabel}` : '+ Tambah';
    $('#item-order').textContent = query() ? 'Kosongkan pencarian untuk mengurutkan.' : state.group === 'gallery' ? 'Urutan sesuai tampilan galeri' : skills ? 'Urutan dalam tab ini' : 'Terbaru di atas · Terlama di bawah';
    $('#select-all-label').textContent = query() ? 'Pilih semua hasil' : 'Pilih semua';
    $('#delete-selected').textContent = query() ? 'Hapus hasil terpilih' : 'Hapus terpilih';
    $('#collection-actions').hidden = !Array.isArray(values);
    if (Array.isArray(values)) {
      const rows = visibleRows(values);
      const matched = rows.map(row => row.item);
      const scope = new Set(matched);
      for (const item of selected) if (!scope.has(item)) selected.delete(item);
      $('#search-count').textContent = `${rows.length} / ${values.length} item`;
      const fragment = document.createDocumentFragment();
      rows.forEach(({ item, index }) => {
        const title = itemTitle(item, index);
        const row = element('div', undefined, 'collection-row');
        row.dataset.index = index;
        const handle = element('button', undefined, 'drag-handle');
        handle.append(UI.icon('grip'));
        handle.disabled = Boolean(query());
        handle.title = query() ? 'Kosongkan pencarian untuk mengurutkan' : 'Geser item';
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
          updateBulkControls(matched);
        });
        const control = button(title, () => {
          state.index = index;
          list.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
          control.setAttribute('aria-current', 'true');
          renderEditor();
        }, 'item-button');
        Search.highlight(control, title, query());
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
            $(`#item-list [data-index="${index}"] .visibility-toggle`)?.focus({ preventScroll: true });
          }, 'visibility-toggle');
          toggle.title = item.hidden ? 'Tampilkan item' : 'Sembunyikan item';
          toggle.setAttribute('aria-label', `${toggle.title}: ${title}`);
          toggle.dataset.hidden = String(Boolean(item.hidden));
          toggle.append(UI.icon(item.hidden ? 'eyeOff' : 'eye'));
          row.append(toggle);
        }
        fragment.append(row);
      });
      list.append(fragment);
      if (!values.length) list.append(element('p', skills ? `Belum ada ${typeLabel}.` : 'Daftar masih kosong. Tambahkan item pertama.', 'empty'));
      if (values.length && !rows.length) list.append(element('p', 'Tidak ada item yang cocok. Coba kata kunci lain.', 'empty'));
      updateBulkControls(matched);
    } else if (interfaceGroup()) {
      const keys = Object.entries(values);
      const count = keys.filter(([key, value]) => interfaceMatches(key, value, [state.group])).length;
      $('#search-count').textContent = `${count} / ${keys.length} entri`;
      list.append(element('p', count ? 'Cari nama key atau isi terjemahan ID dan EN.' : 'Tidak ada teks yang cocok. Coba kata kunci lain.', 'empty'));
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
    for (const item of items) selected.delete(item);
    for (const item of linked) item.experienceId = '';
    state.data[state.group] = remaining;
    if (state.group === 'gallery') renumberGallery();
    pruneDrafts();
    const visible = activeCollection();
    state.index = visible.includes(active) ? visible.indexOf(active) : Math.max(0, Math.min(state.index, visible.length - 1));
    markDirty(); renderList(); renderEditor();
    const next = $(`#item-list [data-index="${state.index}"] .item-button`) || $('#add-item');
    next.focus();
  }
  function galleryTools(collection) {
    const tools = $('#special-tools');
    const settings = element('div', undefined, 'numbering-tools');
    const toggle = element('label', undefined, 'check');
    const input = element('input');
    input.type = 'checkbox';
    input.checked = autoNumber;
    input.setAttribute('role', 'switch');
    input.addEventListener('change', () => { autoNumber = input.checked; });
    toggle.append(input, element('span', 'Auto-number'));
    const normalize = button('Rapikan Nomor', () => {
      renumberGallery(true);
      markDirty(); renderList(); renderEditor();
      $('#number-gallery').focus({ preventScroll: true });
    });
    normalize.id = 'number-gallery';
    normalize.disabled = !collection.length;
    settings.append(toggle, normalize, element('small', 'Judul Dokumentasi / Documentation mengikuti urutan galeri. Judul kustom tetap dipakai.'));
    tools.append(settings, collectionUpload('gallery', galleryImages, galleryImages));

    const items = collection.filter(item => drafts.has(item.image));
    if (!items.length) return;
    const queue = element('section', undefined, 'draft-grid');
    queue.append(element('h3', `Antrean Draft (${items.length})`));
    for (const [index, item] of items.entries()) {
      const card = element('article', undefined, 'draft-card');
      const entry = imageEntry(item);
      const editDraft = button('Edit draft', () => {
        queries.delete(searchKey());
        state.index = collection.indexOf(item);
        syncSearch();
        renderList(); renderEditor();
        $('#fields input')?.focus();
      }, 'soft');
      const actions = element('div', undefined, 'image-actions');
      const movements = moveButtons(index, query() ? 0 : items.length, target => {
        reorder(index, target);
        focusMove($('#special-tools').querySelectorAll('.draft-card')[target], target < index);
      });
      const drag = element('span', undefined, 'queue-grip');
      drag.setAttribute('aria-hidden', 'true');
      drag.title = 'Geser draft';
      drag.append(UI.icon('grip'));
      if (!query() && items.length > 1) actions.append(drag);
      actions.append(editDraft, ...movements, button('Hapus draft', () => {
        const active = collection[state.index];
        if (entry.draft.previous === undefined) {
          collection.splice(collection.indexOf(item), 1);
          selected.delete(item);
          renumberGallery();
        } else item.image = entry.draft.previous;
        pruneDrafts();
        state.index = Math.max(0, collection.indexOf(active));
        markDirty(); renderList(); renderEditor();
        $('#editor-title').focus({ preventScroll: true });
      }, 'danger'));
      card.append(thumbnail(entry).figure, actions);
      queue.append(card);
    }
    tools.append(queue);
    if (!query()) window.setupGalleryQueueReordering(queue, reorder);

    function reorder(from, to) {
      const active = collection[state.index];
      const positions = items.map(item => collection.indexOf(item));
      items.splice(to, 0, items.splice(from, 1)[0]);
      positions.forEach((position, index) => { collection[position] = items[index]; });
      state.index = collection.indexOf(active);
      renumberGallery();
      markDirty(); renderList(); renderEditor();
    }
  }

  function renderEditor() {
    state.generation++;
    editorReveal();
    viewer.close();
    thumbnails.clear();
    previews.clear();
    fieldCounter = 0;
    const fields = $('#fields'); fields.replaceChildren(); $('#item-actions').replaceChildren(); $('#special-tools').replaceChildren();
    const collection = activeCollection();
    if (state.group === 'gallery') galleryTools(collection);
    if (Array.isArray(collection)) {
      const item = visibleRows(collection).some(row => row.index === state.index) ? collection[state.index] : undefined;
      $('#editor-title').textContent = item ? itemTitle(item,state.index) : query() ? 'Pilih hasil pencarian' : 'Tambahkan item';
      if (!item) { editorReveal = UI.reveal($('.editor-pane')); return; }
      const buttons = moveButtons(state.index, query() ? 0 : collection.length, target => {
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
        const generation = state.generation; await Media.validateFile(file,true); const bytes = new Uint8Array(await file.arrayBuffer());
        if (generation !== state.generation || !state.data) return;
        state.pending.set('assets/documents/cv.pdf',bytes); state.data.cvUrl = 'assets/documents/cv.pdf'; state.data.cvAvailable = true; markDirty(); renderEditor(); status('CV baru siap. File CV aktif akan diganti ketika dipublikasikan.');
      }), element('p', state.data.cvAvailable ? `CV aktif: ${state.data.cvUrl}` : 'CV belum tersedia untuk diunduh.', 'asset-path'));
      if (state.data.cvAvailable) $('#special-tools').append(button('Nonaktifkan tombol unduh CV', () => { state.data.cvAvailable = false; markDirty(); renderEditor(); }));
    }
    if (state.section === 'contact') $('#special-tools').append(inputField(state.data.profile.email,['profile','email'],'Email publik (tautan, tampilan dan tombol salin)'));
    editorReveal = UI.reveal($('.editor-pane'));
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
    syncSearch();
    applySearch();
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
    syncSearch(); applySearch();
  }
  function showWorkspace(data, identity, mode) {
    state.data = M.clone(data);
    state.data.contacts.forEach(item => { item.enabled ??= true; if (typeof item.label === 'string') item.label = M.bilingual(item.label); });
    state.data.education.forEach(item => { item.photos ??= []; item.photoGallery ??= false; });
    state.skillTab = 'skill';
    state.data.experience.forEach(item => { for (const key of ['description','responsibilities','contributions']) item[key] ??= {id:[],en:[]}; });
    [...state.data.training, ...state.data.workshops].forEach(item => { item.description ??= {id:[],en:[]}; item.materials ??= {id:[],en:[]}; item.tags ??= []; });
    [...state.data.training, ...state.data.certifications, ...state.data.courses].forEach(item => { item.certificateUrl ??= ''; });
    state.saved = M.clone(state.data); state.mode = mode; state.pending.clear(); drafts.clear(); queries.clear(); autoNumber = true; state.dirty = false; state.section = 'about'; state.group = 'profile'; state.index = 0;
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
  $('#group-select').addEventListener('change', event => { selected.clear();state.group=event.target.value;state.index=0;syncSearch();applySearch(); });
  $('#select-all').addEventListener('change', event => {
    const values = visibleRows(activeCollection()).map(row => row.item);
    selected.clear();
    if (event.target.checked) values.forEach(item => selected.add(item));
    updateBulkControls(values);
    $('#item-list').querySelectorAll('.item-select').forEach(check => { check.checked = event.target.checked; });
  });
  $('#delete-selected').addEventListener('click', () => deleteItems([...selected], true));
  $('#add-item').addEventListener('click', () => {
    const list = state.data[state.group];
    if (list.length >= 500) { status('Maksimal 500 item per daftar.', true); return; }
    const item = state.group === 'gallery' ? newGalleryItem() : M.newItem(state.group);
    if (state.group === 'skills') {
      item.type = state.skillTab;
      item.toolGroup = state.skillTab === 'tool';
      list.splice(skillIndices()[0] ?? list.length, 0, item);
    } else if (state.group === 'gallery') {
      list.push(item);
      renumberGallery();
    } else list.unshift(item);
    queries.delete(searchKey());
    syncSearch();
    state.index = activeCollection().indexOf(item);
    markDirty(); renderList(); renderEditor();
    $(`#item-list [data-index="${state.index}"]`)?.scrollIntoView({ block: 'nearest' });
    $('#editor-title').focus({ preventScroll: true });
  });
  $('#discard').addEventListener('click', async () => { if (await review('Batalkan perubahan?', 'Draft dan unggahan yang belum diterbitkan akan dilepas. Repository/folder tidak diubah.', [], 'Batalkan perubahan')) { activeBatch=null;state.data=M.clone(state.saved);state.pending.clear();drafts.clear();state.dirty=false;state.index=0;renderSection();controls();status('Draft dikembalikan ke versi terakhir yang dimuat/disimpan.'); } });
  $('#publish').addEventListener('click', async () => {
    const adapter = state.adapter;
    if (activeBatch) return;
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
      const unused = [...drafts.values()].filter(draft => !references.includes(draft.path)).length;
      const destination = state.mode === 'github' ? 'Perubahan disiapkan di cabang sementara, lalu branch tujuan diperbarui sekaligus. GitHub menyimpan riwayat commit. Aset yang dilepas dari item tidak dihapus dari repository.' : 'File pada folder proyek terpilih akan diperbarui. Setelah selesai, jalankan build untuk menyinkronkan HTML statis dan SEO.';
      const choices = unused ? ` ${unused} draft gambar yang belum dipilih akan dilepas setelah publikasi berhasil.` : '';
      if (!await review('Tinjau & terbitkan', destination + choices, [...files.keys()])) return;
      state.busy=true;controls();
      const result = await adapter.publish(files);
      if (state.adapter !== adapter) return;
      for (const group of Object.keys(learningFields)) {
        state.data[group].forEach((item, index) => Object.assign(item, prepared[group][index]));
      }
      if (Object.hasOwn(learningFields, state.group)) renderList();
      state.saved=M.clone(state.data);state.pending.clear();drafts.clear();state.dirty=false;renderEditor();
      toast(`${result.count} file berhasil ${state.mode === 'github' ? 'diterbitkan. Tunggu deployment hosting selesai, lalu muat ulang portofolio.' : 'disimpan.'}${result.warning ? ' '+result.warning : ''}`, result.warning ? 'warning' : 'success');
    } catch (error) { if (state.adapter === adapter) toast(error.message || 'Publikasi gagal. Draft dipertahankan.', 'error'); }
    finally { if (state.adapter === adapter) { state.busy=false;controls(); } }
  });
  function logout() {
    stopReordering(); editorReveal(); selected.clear(); drafts.clear(); queries.clear(); clearTimeout(searchTimer); clearTimeout(itemRefresh); activeBatch=null; viewer.close(); thumbnails.clear(); previews.clear(); state.generation++; state.adapter?.cancel(); clearSession(); state.adapter=null;state.data=null;state.saved=null;state.pending.clear();state.dirty=false;state.busy=false;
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
  window.PortfolioCMSUploads = Object.freeze({ safeFilename: Media.safeFilename, validateFile: Media.validateFile, compress: async file => (await Media.compress(file)).blob });
})();
