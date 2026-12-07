// Small, dependency-free catalog API.
//
//   node server/index.mjs               -> serves GET /api/catalog on :3001 (used by `npm run dev`)
//   node server/index.mjs --serve-dist  -> also serves the production build from ./dist (`npm start`)
//
// The catalog is read from data/catalog.json on every request, so edits show up on reload.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const catalogPath = join(root, 'data', 'catalog.json');
const distDir = join(root, 'dist');
const serveDist = process.argv.includes('--serve-dist');
const port = Number(process.env.PORT ?? process.env.API_PORT ?? (serveDist ? 4173 : 3001));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

async function serveCatalog(res) {
  try {
    const json = await readFile(catalogPath, 'utf8');
    JSON.parse(json); // fail loudly on a malformed file instead of serving it
    send(res, 200, json, { 'Content-Type': MIME['.json'] });
  } catch (err) {
    console.error('[api] could not read catalog:', err.message);
    send(res, 500, JSON.stringify({ error: 'Catalog unavailable' }), { 'Content-Type': MIME['.json'] });
  }
}

async function serveStatic(pathname, res) {
  // Resolve inside dist only (no path traversal), fall back to index.html for the SPA.
  const safe = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
  let file = join(distDir, safe);
  if (!file.startsWith(distDir + sep) && file !== distDir) return send(res, 403, 'Forbidden');
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(distDir, 'index.html');
  }
  try {
    const body = await readFile(file);
    const type = MIME[extname(file)] ?? 'application/octet-stream';
    const cache = file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
    send(res, 200, body, { 'Content-Type': type, 'Cache-Control': cache });
  } catch {
    send(res, 404, 'Not found — run `npm run build` first.');
  }
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  if (pathname === '/api/catalog') return serveCatalog(res);
  if (pathname === '/api/health') return send(res, 200, '{"ok":true}', { 'Content-Type': MIME['.json'] });
  if (pathname.startsWith('/api/')) {
    return send(res, 404, JSON.stringify({ error: 'Not found' }), { 'Content-Type': MIME['.json'] });
  }
  if (serveDist) return serveStatic(pathname, res);
  send(res, 404, 'Not found');
});

server.listen(port, () => {
  const what = serveDist ? 'app + API' : 'API';
  console.log(`[server] ${what} listening on http://localhost:${port}`);
});
