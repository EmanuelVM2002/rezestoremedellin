// Servidor de desarrollo: construye, sirve /dist y reconstruye al cambiar archivos.
//   npm run dev [puerto]     (por defecto 8890)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.argv[2] || process.env.PORT || 8890);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8')).base || '/';
const build = () => { const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs')], { stdio: 'inherit' }); return r.status === 0; };
build();

let t;
for (const dir of ['public', 'data']) {
  fs.watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 150); });
}
for (const f of ['site.config.json', 'scripts/build.mjs']) {
  fs.watch(path.join(ROOT, f), () => { clearTimeout(t); t = setTimeout(build, 150); });
}

http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (BASE !== '/' && u.startsWith(BASE)) u = '/' + u.slice(BASE.length); // igual que en GitHub Pages (subruta)
  if (u.endsWith('/')) u += 'index.html';
  const fp = path.join(DIST, u);
  if (!fp.startsWith(DIST)) { res.writeHead(403); return res.end('403'); }
  fs.readFile(fp, (e, d) => {
    if (e) {
      return fs.readFile(path.join(DIST, '404.html'), (_, nf) => { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); res.end(nf || '404'); });
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(d);
  });
}).listen(PORT, () => console.log(`REZÉ STORE → http://localhost:${PORT}/`));
