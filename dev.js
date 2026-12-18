// Local dev server: serves app on :8787 and run on :8788 with the same _headers as production.
// Usage: node dev.js
const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function serve(dir, port) {
  const root = path.join(__dirname, dir, 'public');
  const hdrs = {};
  let cur = null;
  for (const ln of fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n')) {
    if (!ln.trim()) continue;
    if (!/^\s/.test(ln)) { cur = ln.trim(); continue; }
    const i = ln.indexOf(':');
    hdrs[ln.slice(0, i).trim()] = ln.slice(i + 1).trim();
  }
  http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.normalize(path.join(root, p));
    if (!f.startsWith(root) || path.basename(f) === '_headers' || !fs.existsSync(f)) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', ...hdrs });
    fs.createReadStream(f).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log(`${dir}: http://localhost:${port}/`));
}
serve('app', 8787);
serve('run', 8788);
