/* Local preview of the public build, with the same security headers as hosting. */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { getHeaders } = require('./config.cjs');
const root = path.resolve(__dirname, '../dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.pdf':'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon' };
http.createServer((request, response) => {
  const schema=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script type="application\/ld\+json" id="person-schema">([\s\S]*?)<\/script>/)?.[1] || '';
  for (const [name, value] of Object.entries(getHeaders(schema))) response.setHeader(name, value);
  if(request.url.startsWith('/admin')) { response.setHeader('X-Robots-Tag','noindex, nofollow');response.setHeader('Cache-Control','no-store'); }
  if(request.url==='/assets/documents/cv.pdf') { response.setHeader('Content-Disposition','attachment; filename="riko-firnando-cv.pdf"');response.setHeader('Cache-Control','no-cache, max-age=0, must-revalidate'); }
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }); response.end(); return; }
  let file;
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname.includes('\\') || pathname.includes('\0') || pathname.split('/').some(part => part.startsWith('.'))) throw Error('Invalid path');
    file = path.resolve(root, pathname === '/' ? 'index.html' : /^\/admin\/?$/.test(pathname) ? 'admin/index.html' : '.' + pathname);
    if (!file.startsWith(root + path.sep) || !types[path.extname(file)]) throw Error('Invalid file');
    if (fs.realpathSync(file) !== file || !fs.statSync(file).isFile()) throw Error('Not a regular file');
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : fs.readFileSync(path.join(root, '404.html')));
    return;
  }
  response.writeHead(200, { 'Content-Type': types[path.extname(file)] });
  response.end(request.method === 'HEAD' ? undefined : fs.readFileSync(file));
}).listen(4173, '127.0.0.1', () => console.log('Portfolio preview: http://127.0.0.1:4173'));
