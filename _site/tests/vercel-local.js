// Serves the copy built for Vercel (node _site/build.js --vercel) the way Vercel does, to check it before sending it:
// the files first (/about → about.html), then the rewrites of vercel.json, the api/ functions, 404.html for the rest.
//   node _site/tests/vercel-local.js   then open http://localhost:8796
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), V = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json')));
const OUT = path.join(ROOT, V.outputDirectory), types = require('../config').types, port = +(process.argv[2] || 8796);
// "/:a/:d(x|y)/:path*" → a regular expression with named groups
const toRe = src => new RegExp('^' + src.replace(/\/:(\w+)(\([^)]*\))?(\*)?/g, (m, n, g, star) => star ? `(?:/(?<${n}>.*))?` : `/(?<${n}>${g ? g.slice(1, -1) : '[^/]+'})`) + '$');
const rewrites = V.rewrites.map(r => ({ re: toRe(r.source), to: r.destination }));
const file = p => { const f = path.join(OUT, p); return f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
const find = p => file(p) || (V.cleanUrls && !p.endsWith('.html') && file((p === '/' ? '/index' : p) + '.html')) || (p === '/' && file('/index.html'));
function send(req, res, f, status = 200) {
  const st = fs.statSync(f), h = { 'Content-Type': types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m && status === 200) { const s = m[1] ? +m[1] : st.size - +m[2], e = m[1] && m[2] ? +m[2] : st.size - 1; res.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 }); return fs.createReadStream(f, { start: s, end: e }).pipe(res); }
  res.writeHead(status, { ...h, 'Content-Length': st.size }); fs.createReadStream(f).pipe(res);
}
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  if (V.cleanUrls && p.endsWith('.html')) { res.writeHead(308, { Location: p.replace(/(index)?\.html$/, '') || '/' }); return res.end(); }
  if (V.trailingSlash === false && p.length > 1 && p.endsWith('/')) { res.writeHead(308, { Location: p.slice(0, -1) + u.search }); return res.end(); }
  let f = find(p);
  if (!f) for (const r of rewrites) { const m = r.re.exec(p); if (!m) continue;
    const to = r.to.replace(/:(\w+)\*?/g, (x, n) => (m.groups || {})[n] || '');
    if (to.startsWith('/api/')) { const fn = path.join(ROOT, to + '.js'); delete require.cache[fn]; return require(fn)(req, res); }
    f = find(to); break; }
  if (f) return send(req, res, f);
  send(req, res, path.join(OUT, '404.html'), 404);
}).listen(port, () => console.log(`Vercel copy on http://localhost:${port}`));
