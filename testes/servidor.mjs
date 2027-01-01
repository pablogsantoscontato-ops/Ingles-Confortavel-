/* Servidor local simples: npm start */
import http from 'node:http'; import fs from 'node:fs/promises'; import path from 'node:path';
const RAIZ = path.resolve(import.meta.dirname, '..'), TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
export const servir = (porta = 4173) => new Promise((ok) => { const s = http.createServer(async (q, r) => {
  const p = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try { if (!p.startsWith(RAIZ + path.sep)) throw 0; const b = await fs.readFile(p); r.writeHead(200, { 'content-type': (TIPOS[p.split('.').pop()] || 'application/octet-stream') + '; charset=utf-8' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(porta, '127.0.0.1', () => ok(s)); });
if (process.argv[1] === import.meta.filename) servir().then(() => console.log('http://127.0.0.1:4173'));
