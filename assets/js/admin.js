/* Visual, bilingual editor. Repository contents are parsed as JSON, never evaluated. */
(() => {
  'use strict';
  const M = window.PortfolioContentModel;
  const R = window.PortfolioCMSRepository;
  const $ = selector => document.querySelector(selector);
  const clearSession = () => { try { sessionStorage.removeItem(R.TOKEN_KEY); } catch { /* Local mode also works when session storage is blocked. */ } };
  let connecting=false;
  function loginBusy(value) { connecting=value;$('#auth-fields').disabled=value;$('#local-open').disabled=value||!window.showDirectoryPicker; }
  const state = { adapter: null, data: null, saved: null, section: 'about', group: 'profile', index: 0, dirty: false, busy: false, pending: new Map(), urls: new Set(), generation: 0, mode: '' };
  const names = { profile:'Profil / Hero', about:'Tentang Saya', site:'SEO & Situs', education:'Pendidikan', experience:'Pengalaman', skills:'Keahlian / IT Tools', training:'Pelatihan', certifications:'Sertifikasi', projects:'Proyek', previews:'Ilustrasi Preview', gallery:'Galeri', contacts:'Kontak', ui:'Teks Antarmuka', educationUi:'Teks Pendidikan', name:'Nama', fullName:'Nama lengkap & gelar', academicName:'Nama & gelar akademik', credentials:'Gelar non-akademik', initials:'Inisial', role:'Jabatan / Peran', company:'Perusahaan', institution:'Institusi', degree:'Gelar / Jenjang', major:'Jurusan', period:'Periode bulan–tahun', start:'Tanggal mulai / Urutan', description:'Deskripsi', responsibilities:'Tanggung jawab', contributions:'Kontribusi', title:'Judul / Kategori', text:'Isi', items:'Daftar poin', toolGroup:'Kategori IT Tools', provider:'Penyelenggara', materials:'Materi', tags:'Tech stack / Tags', summary:'Ringkasan', imageAlt:'Teks alternatif gambar', image:'Gambar', photo:'Foto profil', photoAlt:'Teks alternatif foto', photoCaption:'Keterangan foto', photoGallery:'Aktifkan dokumentasi foto', photos:'Foto dokumentasi', featured:'Tampilkan di slider', caption:'Keterangan foto', links:'Tautan', demo:'Demo', repository:'Repository', documentation:'Dokumentasi', caseStudy:'Studi kasus', context:'Konteks', goal:'Tujuan', contribution:'Kontribusi pribadi', result:'Hasil', url:'URL', label:'Nama tautan', enabled:'Tautan aktif', bio:'Ringkasan Hero', location:'Domisili', footer:'Teks footer', email:'Email publik', languages:'Bahasa', id:'ID unik', art:'Jenis ilustrasi preview' };
  const label = key => names[key] || key;
  const text = value => typeof value === 'object' && value ? value.id || '' : String(value ?? '');
  function element(tag, value, className) { const node = document.createElement(tag); if (value !== undefined) node.textContent = value; if (className) node.className = className; return node; }
  function status(message, error = false) { $('#status').textContent = message; $('#status').dataset.error = String(error); }
  function button(value, action, className) { const node = element('button', value, className); node.type = 'button'; node.addEventListener('click', action); return node; }
  const at = path => path.reduce((value, key) => value[key], state.data);
  function edit(path, value) {
    const parent = at(path.slice(0, -1)); parent[path.at(-1)] = value;
    if (path.join('.') === 'profile.email') { const email = state.data.contacts.find(item => item.id === 'email'); if (email) email.url = `mailto:${value}`; }
    if (path[0] === 'contacts' && path.at(-1) === 'url' && state.data.contacts[path[1]]?.id === 'email' && value.startsWith('mailto:')) state.data.profile.email = value.slice(7);
    markDirty();
    const selected = $('#item-list [aria-current="true"]'); if (selected && Array.isArray(state.data[state.group])) selected.textContent = itemTitle(state.data[state.group][state.index], state.index);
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
  let fieldCounter = 0;
  function inputField(value, path, title, multiline = false, list = false) {
    const field = element('div', undefined, 'field'); const id = `content-field-${++fieldCounter}`;
    const caption = element('label', title); caption.htmlFor = id;
    const input = element(multiline || list ? 'textarea' : 'input'); input.id = id; input.name = path.join('.'); input.maxLength = 50000;
    if (input.tagName === 'INPUT') input.type = path.at(-1) === 'email' ? 'email' : 'text';
    input.value = list ? value.join('\n') : String(value ?? '');
    if (list) { input.rows = Math.min(12, Math.max(4, value.length + 1)); input.setAttribute('aria-description', 'Satu poin per baris.'); }
    input.addEventListener('input', () => edit(path, list ? input.value.split('\n').map(line => line.trim()).filter(Boolean) : input.value));
    field.append(caption, input); if (list) field.append(element('small', 'Satu poin per baris.'));
    return field;
  }
  function safeFilename(value) {
    return value.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'image';
  }
  async function validateFile(file, pdf = false) {
    const allowed = pdf ? { 'application/pdf':['pdf'] } : { 'image/jpeg':['jpg','jpeg'], 'image/png':['png'], 'image/webp':['webp'] };
    const extension = file.name.split('.').at(-1).toLowerCase();
    if (!allowed[file.type]?.includes(extension)) throw Error(pdf ? 'CV harus file .pdf dengan MIME application/pdf.' : 'Hanya JPEG, PNG atau WebP dengan ekstensi dan MIME yang sesuai.');
    if (!file.size || file.size > (pdf ? 10 : 5) * 1024 * 1024) throw Error(`Ukuran file harus lebih dari 0 dan maksimal ${pdf ? 10 : 5} MB.`);
    const signature = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const ascii = (a,b) => new TextDecoder().decode(signature.slice(a,b));
    const valid = pdf ? ascii(0,5) === '%PDF-' : file.type === 'image/jpeg' ? signature[0] === 255 && signature[1] === 216 && signature[2] === 255 : file.type === 'image/png' ? signature.slice(0,8).join(',') === '137,80,78,71,13,10,26,10' : ascii(0,4) === 'RIFF' && ascii(8,12) === 'WEBP';
    if (!valid) throw Error('Isi file tidak cocok dengan tipe file yang diizinkan.');
  }
  async function compress(file) {
    await validateFile(file);
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
      if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40000000) throw Error('Dimensi gambar terlalu besar (maksimal 40 megapiksel).');
      const scale = Math.min(1, 1600 / bitmap.width);
      const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d'); if (!context) throw Error('Canvas tidak tersedia.'); context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .82));
      if (!blob || blob.type !== 'image/webp') throw Error('Browser ini belum dapat menghasilkan WebP. Gunakan Chrome/Edge terbaru.');
      return blob;
    } finally { bitmap.close(); }
  }
  function uploadZone(pdf, receive) {
    const zone = element('label', undefined, 'upload-zone');
    zone.append(element('strong', pdf ? 'Upload / Ganti CV aktif' : 'Pilih atau tarik gambar ke sini'), element('small', pdf ? 'PDF · maksimal 10 MB · mengganti assets/documents/cv.pdf' : 'JPEG, PNG, WebP · maksimal 5 MB · WebP 82%, lebar maksimal 1600 px'));
    const input = document.createElement('input'); input.type = 'file'; input.accept = pdf ? '.pdf,application/pdf' : '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'; input.setAttribute('aria-label', pdf ? 'Pilih file CV PDF' : 'Pilih gambar untuk diunggah'); zone.append(input);
    const choose = async files => {
      if (!files?.length) return;
      if (files.length !== 1) { status('Pilih satu file per unggahan.', true); return; }
      input.disabled = true;
      try { await receive(files[0]); }
      catch (error) { status(error.message || 'File tidak dapat diproses.', true); }
      finally { input.disabled = false; input.value = ''; }
    };
    input.addEventListener('change', () => choose(input.files));
    zone.addEventListener('dragover', event => { event.preventDefault(); zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', event => { event.preventDefault(); zone.classList.remove('is-over'); choose(event.dataTransfer.files); });
    return zone;
  }
  function imageField(value, path, title) {
    const field = element('fieldset'); field.append(element('legend', title), element('p', value || 'Belum ada gambar.', 'asset-path'));
    const section = path[0] === 'profile' ? 'profile' : path[0];
    field.append(uploadZone(false, async file => {
      const generation = state.generation;
      const blob = await compress(file);
      const asset = `assets/images/${section}/${safeFilename(file.name)}-${crypto.randomUUID().slice(0,8)}.webp`;
      if (!M.allowedPath(asset)) throw Error('Folder gambar tidak diizinkan.');
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (generation !== state.generation || !state.data) return;
      state.pending.set(asset, bytes); edit(path, asset); renderEditor(); status('Gambar siap. Perubahan akan diterapkan saat Simpan & Publish.');
    }));
    if (value) {
      const preview = async () => {
        try {
          const blob = state.pending.has(value) ? new Blob([state.pending.get(value)], { type: 'image/webp' }) : await state.adapter.preview(value);
          if (!field.isConnected) return;
          const mime = value.endsWith('.svg') ? 'image/svg+xml' : blob.type;
          const image = document.createElement('img'); image.alt = `Pratinjau ${title}`; image.className = 'media-preview'; image.width = 320; image.height = 200; image.decoding = 'async'; image.src = blobUrl(new Blob([blob], { type: mime }));
          field.querySelector('.media-preview')?.remove(); field.append(image);
        } catch { status('Pratinjau tidak tersedia. Periksa path aset pada repository/folder yang dipilih.', true); }
      };
      field.append(button('Lihat gambar', preview));
      field.append(button('Lepaskan gambar dari item', () => { edit(path, ''); renderEditor(); }, 'danger'));
      if (state.pending.has(value)) queueMicrotask(preview);
    }
    return field;
  }
  function fieldEditor(value, path, title) {
    const key = path.at(-1);
    if (typeof value === 'string' && ['image','photo'].includes(key)) return imageField(value, path, title);
    if (typeof value === 'boolean') {
      const wrap = element('label', undefined, 'check'); const input = document.createElement('input'); input.type = 'checkbox'; input.checked = value; input.name = path.join('.'); input.addEventListener('change', () => edit(path, input.checked)); wrap.append(input, element('span', title)); return wrap;
    }
    if (typeof value === 'number') { const wrap = inputField(value, path, title); const input = wrap.querySelector('input'); input.type = 'number'; input.addEventListener('input', () => edit(path, Number(input.value))); return wrap; }
    if (typeof value === 'string' || value === null) return inputField(value, path, title, ['bio','summary','text','description','footer','context','goal','contribution','result'].includes(key) || String(value).length > 120);
    const fieldset = element('fieldset'); fieldset.append(element('legend', title));
    if (value && !Array.isArray(value) && Object.hasOwn(value, 'id') && Object.hasOwn(value, 'en')) {
      const pair = element('div', undefined, 'bilingual-fields');
      for (const language of ['id','en']) pair.append(inputField(value[language], [...path, language], language === 'id' ? 'Indonesia (ID)' : 'English (EN)', true, Array.isArray(value[language])));
      fieldset.append(pair); return fieldset;
    }
    if (Array.isArray(value)) {
      if (value.every(item => typeof item === 'string') && !['photos','about'].includes(key)) return inputField(value, path, title, true, true);
      value.forEach((item, index) => {
        const row = element('div', undefined, 'array-item');
        row.append(fieldEditor(item, [...path, index], `${title} ${index + 1}`));
        const actions = element('div', undefined, 'array-item-actions');
        const up = button('Naik', () => { [value[index-1],value[index]] = [value[index],value[index-1]]; markDirty(); renderEditor(); }); up.disabled = index === 0;
        const down = button('Turun', () => { [value[index+1],value[index]] = [value[index],value[index+1]]; markDirty(); renderEditor(); }); down.disabled = index === value.length - 1;
        actions.append(up, down, button('Hapus', async () => { if (await review('Hapus item?', 'Item dihapus dari draft konten. File gambar asli tidak ikut dihapus.', [], 'Hapus item')) { value.splice(index,1); markDirty(); renderEditor(); } }, 'danger'));
        row.append(actions); fieldset.append(row);
      });
      fieldset.append(button('+ Tambah ' + title, () => { value.push(value.length ? M.clone(value.at(-1)) : M.newItem(key)); if (value.at(-1)?.id && typeof value.at(-1).id === 'string') value.at(-1).id = `item-${crypto.randomUUID().slice(0,8)}`; markDirty(); renderEditor(); }));
      return fieldset;
    }
    const fields = element('div', undefined, 'object-fields');
    for (const [child, item] of Object.entries(value || {})) {
      if (path[0] === 'profile' && child === 'email') continue;
      fields.append(fieldEditor(item, [...path, child], label(child)));
    }
    fieldset.append(fields); return fieldset;
  }
  function itemTitle(item, index) { return `${index + 1}. ${text(item.role || item.name || item.title || item.label || item.institution || 'Item')}`; }
  function renderList() {
    const values = state.data[state.group]; const list = $('#item-list'); list.replaceChildren();
    $('#add-item').hidden = !Array.isArray(values); $('#item-count').textContent = Array.isArray(values) ? `${values.length} item` : 'Pengaturan';
    if (Array.isArray(values)) {
      values.forEach((item, index) => { const control = button(itemTitle(item,index), () => { state.index = index; renderList(); renderEditor(); }, 'item-button'); control.setAttribute('aria-current', String(state.index === index)); list.append(control); });
      if (!values.length) list.append(element('p','Daftar masih kosong. Tambahkan item pertama.','empty'));
    } else list.append(element('p', 'Edit isian di sebelah kanan. Perubahan ID dan EN disimpan bersama.', 'empty'));
  }
  function renderEditor() {
    state.generation++; clearUrls(); fieldCounter = 0;
    const fields = $('#fields'); fields.replaceChildren(); $('#item-actions').replaceChildren(); $('#special-tools').replaceChildren();
    const collection = state.data[state.group];
    if (Array.isArray(collection)) {
      const item = collection[state.index];
      $('#editor-title').textContent = item ? itemTitle(item,state.index) : 'Tambahkan item';
      if (!item) return;
      const up = button('Naik', () => { [collection[state.index-1],collection[state.index]] = [collection[state.index],collection[state.index-1]]; state.index--; markDirty(); renderList(); renderEditor(); }); up.disabled = state.index === 0;
      const down = button('Turun', () => { [collection[state.index+1],collection[state.index]] = [collection[state.index],collection[state.index+1]]; state.index++; markDirty(); renderList(); renderEditor(); }); down.disabled = state.index === collection.length - 1;
      $('#item-actions').append(up, down, button('Hapus item', async () => { if (await review('Hapus item?', 'Hanya menghapus item dari draft. Aset aslinya tetap disimpan; penghapusan diterapkan saat publish.', [], 'Hapus item')) { collection.splice(state.index,1); state.index = Math.max(0,state.index-1); markDirty(); renderList(); renderEditor(); } }, 'danger'));
      fields.append(fieldEditor(item, [state.group,state.index], label(state.group)));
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
  function renderSection() {
    const section = M.sections[state.section];
    $('#section-title').textContent = section.title;
    $('#section-help').textContent = state.section === 'experience' ? 'Urutkan terbaru ke terlama. Kartu, timeline dan modal selalu memakai daftar yang sama.' : 'Edit kedua bahasa. Gambar dan perubahan konten diterapkan bersama saat publish.';
    const groups = $('#group-select'); groups.replaceChildren();
    section.groups.forEach(key => { const option = element('option',label(key)); option.value = key; groups.append(option); }); groups.value = state.group;
    $('#section-nav').querySelectorAll('button').forEach(node => { if (node.dataset.section === state.section) node.setAttribute('aria-current','page'); else node.removeAttribute('aria-current'); });
    renderList(); renderEditor();
  }
  function showWorkspace(data, identity, mode) {
    state.data = M.clone(data);
    state.data.contacts.forEach(item => { item.enabled ??= true; if (typeof item.label === 'string') item.label = M.bilingual(item.label); });
    state.data.education.forEach(item => { item.photos ??= []; item.photoGallery ??= false; });
    state.data.skills.forEach(item => { item.toolGroup ??= false; });
    state.data.experience.forEach(item => { for (const key of ['description','responsibilities','contributions']) item[key] ??= {id:[],en:[]}; });
    state.data.training.forEach(item => { item.description ??= {id:[],en:[]}; item.materials ??= {id:[],en:[]}; item.tags ??= []; });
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
  $('#group-select').addEventListener('change', event => { state.group=event.target.value;state.index=0;renderList();renderEditor(); });
  $('#add-item').addEventListener('click', () => { const list=state.data[state.group];list.push(M.newItem(state.group));state.index=list.length-1;markDirty();renderList();renderEditor(); });
  $('#discard').addEventListener('click', async () => { if (await review('Batalkan perubahan?', 'Draft dan unggahan yang belum diterbitkan akan dilepas. Repository/folder tidak diubah.', [], 'Batalkan perubahan')) { state.data=M.clone(state.saved);state.pending.clear();state.dirty=false;state.index=0;renderSection();controls();status('Draft dikembalikan ke versi terakhir yang dimuat/disimpan.'); } });
  $('#publish').addEventListener('click', async () => {
    try {
      const sourceFiles = M.serializeAll(state.data);
      const references = M.safeJson(state.data);
      const assets = [...state.pending].filter(([path]) => references.includes(path));
      const files = new Map([...assets,...sourceFiles]);
      if (!await review('Tinjau & terbitkan', state.mode === 'github' ? 'Perubahan disiapkan di cabang sementara, lalu branch tujuan diperbarui sekaligus. GitHub menyimpan riwayat commit. Aset yang dilepas dari item tidak dihapus dari repository.' : 'File pada folder proyek terpilih akan diperbarui. Setelah selesai, jalankan build untuk menyinkronkan HTML statis dan SEO.', [...files.keys()])) return;
      state.busy=true;controls();
      const result = await state.adapter.publish(files);
      state.saved=M.clone(state.data);state.pending.clear();state.dirty=false;clearUrls();
      status(`${result.count} file berhasil ${state.mode === 'github' ? 'diterbitkan. Tunggu deployment hosting selesai, lalu muat ulang portofolio.' : 'disimpan.'}${result.warning ? ' '+result.warning : ''}`);
    } catch (error) { status(error.message || 'Publikasi gagal. Draft dipertahankan.',true); }
    finally { state.busy=false;controls(); }
  });
  function logout() {
    state.generation++; state.adapter?.cancel(); clearSession(); state.adapter=null;state.data=null;state.saved=null;state.pending.clear();state.dirty=false;state.busy=false;clearUrls();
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
