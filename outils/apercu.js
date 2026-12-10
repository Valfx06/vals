// Aperçu du site sur cet ordinateur, avec les mêmes règles que Vercel (vercel.json) :
//   /about → site/about.html · /about.html → /about · /work/portfolio/grenoble → site/work/portfolio/grenoble.html
//   /etsy.json et /etsy-img → les fonctions de api/ · /vendor/npm/… (anciennes adresses) → /vendor/…
//   toute autre adresse → site/404.html
// Lancer depuis le dossier du portfolio :  node outils/apercu.js   puis ouvrir http://localhost:8790
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = path.join(ROOT, 'site');
const port = +(process.argv[2] || 8790);
const API = { '/etsy.json': 'etsy', '/etsy-img': 'etsy-img' };
// the old addresses of the 3D and scroll libraries, for a page left open since the previous version (as in vercel.json)
const OLD = [[/^\/vendor\/npm\/three@0\.128\.0\//, '/vendor/three/'], [/^\/vendor\/npm\/lenis@1\.1\.13\/dist\/lenis\.min\.js$/, '/vendor/lenis.min.js']];
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};
const file = rel => { const f = path.join(SITE, rel); try { return f.startsWith(SITE + path.sep) && fs.statSync(f).isFile() ? f : null; } catch (e) { return null; } };

function send(req, res, f, status = 200) {
  const st = fs.statSync(f), h = { 'Content-Type': types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  // a file that cannot be read (iCloud still bringing it back, for instance) ends this request, not the server
  if (m && status === 200) {   // the videos are read piece by piece
    const s = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    res.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 });
    return fs.createReadStream(f, { start: s, end: e }).on('error', () => res.destroy()).pipe(res);
  }
  res.writeHead(status, { ...h, 'Content-Length': st.size });
  fs.createReadStream(f).on('error', () => res.destroy()).pipe(res);
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p; try { p = decodeURIComponent(u.pathname); } catch (e) { p = u.pathname; }
  for (const [re, to] of OLD) p = p.replace(re, to);
  if (API[p]) { const fn = path.join(ROOT, 'api', API[p] + '.js'); delete require.cache[fn]; return require(fn)(req, res); }
  if (p.endsWith('.html')) { res.writeHead(308, { Location: p.replace(/(index)?\.html$/, '').replace(/(.)\/$/, '$1') || '/' }); return res.end(); }
  if (p.length > 1 && p.endsWith('/')) { res.writeHead(308, { Location: p.slice(0, -1) + u.search }); return res.end(); }
  const f = file(p) || file((p === '/' ? '/index' : p) + '.html');
  if (f) return send(req, res, f);
  send(req, res, path.join(SITE, '404.html'), 404);
}).listen(port, () => console.log(`site sur http://localhost:${port}`));
