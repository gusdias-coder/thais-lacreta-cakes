const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const prefix = '/thais-lacreta-cakes/';
const types = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};
const root = path.resolve(process.argv[2]);
http
  .createServer((q, r) => {
    let p = new URL(q.url, 'http://localhost').pathname;
    if (p.endsWith('/')) p += 'index.html';
    let file = path.resolve(root, p.slice(prefix.length));
    if (
      !p.startsWith(prefix) ||
      !file.startsWith(root + path.sep) ||
      !fs.existsSync(file) ||
      !fs.statSync(file).isFile()
    ) {
      r.writeHead(404);
      return r.end();
    }
    r.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(r);
  })
  .listen(Number(process.argv[3]), '127.0.0.1');
