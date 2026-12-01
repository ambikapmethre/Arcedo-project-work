// Internal design-review server (not part of any client-facing site). No dependencies.
// Serves the workspace read-only so the static variants keep their own paths:
//   /design-review           → design-review/index.html   (comparison page)
//   /                         → index.html                 (Variant 01, HTML site)
//   /Arcedo%20Systems.html    → inner pages linked from the HTML site's menu
// Variant 02 (React) is served by its own `vite preview` on :4173, because its absolute /assets paths
// would collide with the HTML site's /assets folder on a shared origin.
// usage: node tools/review-server.mjs [port=4300]
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath decodes %20 etc. (the project folder name contains spaces)
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = +(process.argv[2] || 4300);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const blocked = /^\/(arcedo-group\/node_modules|\.git|tools)(\/|$)/;

createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/design-review' || p === '/design-review/') p = '/design-review/index.html';
  if (p === '/') p = '/index.html';
  const file = normalize(join(root, p));
  if (!file.startsWith(root) || blocked.test(p)) { res.writeHead(403).end('Forbidden'); return; }
  try {
    const st = statSync(file);
    if (!st.isFile()) throw new Error();
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...(p.startsWith('/design-review') ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}) });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, () => console.log(`design review: http://localhost:${port}/design-review`));
