/* GitHub REST / local-directory adapters. No credential is stored in source or localStorage. */
(() => {
  'use strict';
  const TOKEN_KEY = 'portfolio-admin-token';
  const API = 'https://api.github.com';
  const model = () => window.PortfolioContentModel;
  const encodePath = value => value.split('/').map(encodeURIComponent).join('/');
  function base64(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }
  const encodeText = text => base64(new TextEncoder().encode(text));
  const decodeText = encoded => new TextDecoder().decode(Uint8Array.from(atob(encoded.replace(/\s/g, '')), c => c.charCodeAt(0)));
  function validateSettings(settings) {
    if (!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(settings.owner) || !/^[a-z0-9_.-]{1,100}$/i.test(settings.repo) || ['.', '..'].includes(settings.repo)) throw Error('Owner/repository tidak valid.');
    if (!/^[a-z0-9][a-z0-9/_-]{0,100}$/i.test(settings.branch) || settings.branch.includes('//') || settings.branch.endsWith('/')) throw Error('Nama branch tidak valid. Gunakan huruf, angka, /, - atau _.');
    return settings;
  }
  function github(settings, report = () => {}) {
    validateSettings(settings);
    const repo = `/repos/${encodeURIComponent(settings.owner)}/${encodeURIComponent(settings.repo)}`;
    const baselines = new Map();
    let head = '';
    let controller = new AbortController();
    async function request(endpoint, method = 'GET', body, raw = false) {
      if (!sessionStorage.getItem(TOKEN_KEY)) throw Error('Sesi berakhir. Masuk kembali.');
      const timeout = new AbortController();
      const cancel = () => timeout.abort();
      controller.signal.addEventListener('abort', cancel, { once: true });
      const timer = setTimeout(cancel, 30000);
      try {
        const response = await fetch(API + endpoint, {
          method, cache: 'no-store', credentials: 'omit', redirect: 'error', signal: timeout.signal,
          headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}`, 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
          ...(body ? { body: JSON.stringify(body) } : {})
        });
        if (!response.ok) {
          const messages = { 401: 'Token tidak valid atau kedaluwarsa.', 403: 'Akses ditolak. Periksa Contents: Read and write, aturan branch, atau rate limit GitHub.', 404: 'Repository, branch atau file CMS tidak ditemukan. Pastikan snapshot content.json sudah di-commit.', 409: 'Repository berubah atau branch tidak dapat diperbarui. Muat ulang konten sebelum mencoba kembali.', 422: 'GitHub menolak perubahan. Periksa aturan branch dan nama file.' };
          throw Error(messages[response.status] || `GitHub tidak dapat memproses permintaan (${response.status}). Coba kembali nanti.`);
        }
        return response.status === 204 ? null : raw ? await response.blob() : await response.json();
      } finally { clearTimeout(timer); controller.signal.removeEventListener('abort', cancel); }
    }
    const reference = branch => `${repo}/git/ref/heads/${encodePath(branch)}`;
    const contents = (path, branch = settings.branch) => `${repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`;
    async function assetVersions(paths, commitSha) {
      const versions = new Map();
      if (!paths.length) return versions;
      const commit = await request(`${repo}/git/commits/${encodeURIComponent(commitSha)}`);
      const trees = new Map();
      async function entries(sha) {
        if (!trees.has(sha)) {
          const result = await request(`${repo}/git/trees/${encodeURIComponent(sha)}`);
          if (result.truncated || !Array.isArray(result.tree)) throw Error('Daftar aset GitHub tidak lengkap. Publikasi dibatalkan.');
          trees.set(sha, new Map(result.tree.map(item => [item.path, item])));
        }
        return trees.get(sha);
      }
      for (const path of paths) {
        let directory = commit.tree.sha;
        const parts = path.split('/');
        for (const [index, part] of parts.entries()) {
          const entry = (await entries(directory)).get(part);
          if (!entry) break;
          if (index === parts.length - 1) {
            if (path !== 'assets/documents/cv.pdf' || !['100644', '100755'].includes(entry.mode)) throw Error('Path aset sudah terpakai. Pilih ulang gambar yang akan diunggah.');
            versions.set(path, entry.sha);
          } else {
            if (entry.type !== 'tree') throw Error('Folder aset GitHub tidak valid.');
            directory = entry.sha;
          }
        }
      }
      return versions;
    }
    async function connect() {
      controller = new AbortController();
      const user = await request('/user');
      const repository = await request(repo);
      if (!repository.permissions?.push || repository.archived || repository.disabled) throw Error('Akun tidak memiliki akses push ke repository aktif ini.');
      const ref = await request(reference(settings.branch));
      head = ref.object.sha;
      const probe = `cms-access-check-${crypto.randomUUID()}`;
      let created = false;
      try {
        await request(`${repo}/git/refs`, 'POST', { ref: `refs/heads/${probe}`, sha: head });
        created = true;
      } finally {
        if (created) await request(`${repo}/git/refs/heads/${probe}`, 'DELETE');
      }
      const snapshot = await request(contents(model().contentPath));
      if (!snapshot?.content || snapshot.encoding !== 'base64') throw Error('Snapshot CMS tidak valid. Jalankan build dan commit content.json terlebih dahulu.');
      const data = model().validate(JSON.parse(decodeText(snapshot.content)));
      baselines.set(model().contentPath, { sha: snapshot.sha, text: decodeText(snapshot.content) });
      // Read source metadata/text only. Never evaluate JavaScript from a repository.
      await Promise.all(model().dataSections.map(async name => {
        const path = `assets/js/data/${name}.js`;
        const file = await request(contents(path));
        if (!file?.content) throw Error('File data CMS tidak tersedia.');
        baselines.set(path, { sha: file.sha, text: decodeText(file.content) });
      }));
      return { data, identity: `${user.login} · ${settings.owner}/${settings.repo} · ${settings.branch}` };
    }
    async function publish(files) {
      for (const path of files.keys()) if (!model().allowedPath(path)) throw Error('Path publikasi di luar daftar yang diizinkan.');
      const current = await request(reference(settings.branch));
      if (current.object.sha !== head) throw Error('Branch telah berubah sejak konten dimuat. Muat ulang dashboard untuk menghindari penimpaan perubahan orang lain.');
      const changes = [...files].filter(([path, value]) => typeof value !== 'string' || baselines.get(path)?.text !== value);
      if (!changes.length) return { count: 0, warning: '' };
      const versions = await assetVersions(changes.filter(([, value]) => typeof value !== 'string').map(([path]) => path), head);
      const staging = `cms-publish-${crypto.randomUUID()}`;
      await request(`${repo}/git/refs`, 'POST', { ref: `refs/heads/${staging}`, sha: head });
      const written = new Map();
      let nextHead = head;
      let applied = false;
      let warning = '';
      try {
        for (const [index, [path, value]] of changes.entries()) {
          report(`Menyiapkan ${index + 1}/${changes.length}: ${path}`);
          const previous = typeof value === 'string' ? (await request(contents(path, staging))).sha : versions.get(path);
          if (baselines.has(path) && previous !== baselines.get(path).sha) throw Error('SHA file berubah. Publikasi dibatalkan sebelum branch tujuan diperbarui.');
          const content = typeof value === 'string' ? encodeText(value) : base64(value);
          const result = await request(`${repo}/contents/${encodePath(path)}`, 'PUT', { message: `content: update ${path} via portfolio CMS`, content, branch: staging, ...(previous ? { sha: previous } : {}) });
          nextHead = result.commit.sha;
          written.set(path, { sha: result.content.sha, ...(typeof value === 'string' ? { text: value } : {}) });
        }
        if ((await request(reference(settings.branch))).object.sha !== head) throw Error('Branch tujuan berubah selama persiapan. Tidak ada file tujuan yang ditimpa; muat ulang sebelum menerbitkan ulang.');
        await request(`${repo}/git/refs/heads/${encodePath(settings.branch)}`, 'PATCH', { sha: nextHead, force: false });
        head = nextHead;
        applied = true;
        for (const [path, value] of written) baselines.set(path, value);
      } finally {
        try { await request(`${repo}/git/refs/heads/${staging}`, 'DELETE'); }
        catch { warning = `Cabang sementara ${staging} belum dapat dibersihkan. Periksa GitHub sebelum menghapusnya secara manual.`; if (!applied) report(warning); }
      }
      return { count: changes.length, warning };
    }
    const preview = path => {
      if (!/^assets\/images\/(?:profile|education|projects|gallery)\/[a-z0-9_-]+\.(?:svg|png|jpe?g|webp)$/i.test(path)) throw Error('Path gambar tidak valid.');
      return request(contents(path), 'GET', undefined, true);
    };
    return { connect, publish, preview, cancel: () => controller.abort() };
  }
  async function local(directory, report = () => {}) {
    const baselines = new Map();
    async function handle(path, create = false) {
      if (!model().allowedPath(path) && !(create === false && /^assets\/images\/(?:profile|education|projects|gallery)\/[a-z0-9_-]+\.svg$/.test(path))) throw Error('Path lokal tidak diizinkan.');
      const parts = path.split('/');
      let parent = directory;
      for (const part of parts.slice(0, -1)) parent = await parent.getDirectoryHandle(part, { create });
      return parent.getFileHandle(parts.at(-1), { create });
    }
    const read = async path => (await (await handle(path)).getFile()).text();
    const data = model().validate(JSON.parse(await read(model().contentPath)));
    for (const path of model().serializeAll(data).keys()) baselines.set(path, await read(path));
    async function publish(files) {
      for (const path of files.keys()) if (!model().allowedPath(path)) throw Error('Path lokal tidak diizinkan.');
      for (const [path, content] of baselines) if (await read(path) !== content) throw Error('File lokal berubah di luar dashboard. Muat ulang agar perubahan tersebut tidak tertimpa.');
      let count = 0;
      for (const [path, value] of files) {
        if (typeof value === 'string' && baselines.get(path) === value) continue;
        report(`Menyimpan lokal: ${path}`);
        try {
          const writable = await (await handle(path, true)).createWritable();
          try { await writable.write(value); await writable.close(); }
          catch (error) { await writable.abort().catch(() => {}); throw error; }
        } catch { throw Error(`Penyimpanan lokal terhenti setelah ${count} file. Pilihan folder/izin mungkin berubah. Jangan tutup draft; periksa file sebelum melanjutkan.`); }
        if (typeof value === 'string') baselines.set(path, value);
        count++;
      }
      return { count, warning: 'Jalankan node scripts/build.cjs untuk memperbarui HTML statis, SEO dan hasil deployment. Muat ulang halaman utama untuk melihat konten runtime.' };
    }
    return { data, identity: `Folder lokal · ${directory.name}`, publish, preview: async path => (await handle(path)).getFile(), cancel: () => {} };
  }
  window.PortfolioCMSRepository = Object.freeze({ TOKEN_KEY, github, local, validateSettings, encodeText, decodeText });
})();
