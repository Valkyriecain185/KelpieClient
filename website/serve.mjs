// Serves this folder's pages on loopback, behind the Cloudflare Tunnel.
// Files are read once at startup, so restart the service after an update.
import { createServer } from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

// script-src 'self' is for Cloudflare's email protection, which it serves from /cdn-cgi/
const ROOT = import.meta.dirname;
const PORT = Number(process.env.PORT ?? 4940);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

const files = new Map();
for (const dir of ['', 'fonts']) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const type = TYPES[extname(entry.name)];
    if (entry.isFile() && type) {
      files.set(`/${dir ? `${dir}/` : ''}${entry.name}`, { type, body: readFileSync(join(ROOT, dir, entry.name)) });
    }
  }
}
files.set('/', files.get('/index.html'));

createServer((req, res) => {
  const headers = {
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  };
  if (req.headers['x-forwarded-proto'] === 'http') {
    res.writeHead(301, { ...headers, location: `https://kelpieclient.sentinal-dev.co.uk${req.url}` }).end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...headers, allow: 'GET, HEAD' }).end();
    return;
  }
  const file = files.get(req.url.split('?')[0]);
  if (!file) {
    res.writeHead(404, { ...headers, 'content-type': 'text/plain; charset=utf-8' }).end('Page not found');
    return;
  }
  res.writeHead(200, { ...headers, 'content-type': file.type, 'content-length': file.body.length, 'cache-control': 'public, max-age=300' });
  res.end(req.method === 'HEAD' ? undefined : file.body);
}).listen(PORT, '127.0.0.1');
