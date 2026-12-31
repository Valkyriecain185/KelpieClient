// Serves the built site (dist/) on loopback, behind the Cloudflare Tunnel.
// Files are read once at startup, so restart the service after an update.
import { createServer } from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const ROOT = join(import.meta.dirname, 'dist');
const PORT = Number(process.env.PORT ?? 4940);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  // The font licence, which has to be published with the fonts
  '.txt': 'text/plain; charset=utf-8',
};
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  // script-src 'self' also covers Cloudflare's email protection, which it serves from /cdn-cgi/
  'content-security-policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const files = new Map();
// The site used to have .html addresses, and the launcher and Microsoft still link to them
const moved = new Map();
for (const entry of readdirSync(ROOT, { recursive: true, withFileTypes: true })) {
  const type = TYPES[extname(entry.name)];
  if (!entry.isFile() || !type) continue;
  const path = join(entry.parentPath, entry.name);
  let url = path.slice(ROOT.length).replaceAll('\\', '/');
  if (url.endsWith('.html')) {
    const clean = url === '/index.html' ? '/' : url.slice(0, -'.html'.length);
    moved.set(url, clean);
    if (clean !== '/') moved.set(`${clean}/`, clean);
    url = clean;
  }
  // Names in assets/ change with their content
  const cache = url.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300';
  files.set(url, { type, cache, body: readFileSync(path) });
}
const missing = files.get('/404');
files.delete('/404');

/** The one byte range a video player asks for, or null to send the whole file */
function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return { start, end, valid: start <= end && start < size };
}

createServer((req, res) => {
  const send = (status, headers, body) => {
    res.writeHead(status, { ...SECURITY, ...headers });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (req.headers['x-forwarded-proto'] === 'http') {
    return send(301, { location: `https://kelpieclient.sentinal-dev.co.uk${req.url}` });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { allow: 'GET, HEAD' });

  const [path, query] = req.url.split('?');
  if (moved.has(path)) return send(301, { location: moved.get(path) + (query ? `?${query}` : '') });

  const file = files.get(path);
  if (!file) {
    return send(404, { 'content-type': missing.type, 'content-length': missing.body.length }, missing.body);
  }
  const size = file.body.length;
  const headers = { 'content-type': file.type, 'cache-control': file.cache, 'accept-ranges': 'bytes' };
  const range = parseRange(req.headers.range, size);
  if (range && !range.valid) return send(416, { 'content-range': `bytes */${size}` });
  if (range) {
    const { start, end } = range;
    return send(
      206,
      { ...headers, 'content-length': end - start + 1, 'content-range': `bytes ${start}-${end}/${size}` },
      file.body.subarray(start, end + 1),
    );
  }
  send(200, { ...headers, 'content-length': size }, file.body);
}).listen(PORT, '127.0.0.1');
