// Local preview of the site, straight from the portfolio folder: change a file, reload the page.
// Same addresses as online. Run from the portfolio folder: node _site/serve.js   then open http://localhost:8790
const http = require('http'), fs = require('fs'), path = require('path');
const S = require('./config'), ROOT = S.ROOT;
const port = +(process.argv[2] || 8790);
const inside = f => f.startsWith(ROOT + path.sep) && !/[\\/](_site|_archives|\.claude)([\\/]|$)/.test(path.relative(ROOT, f).replace(/^/, '/'));

function sendFile(req, res, f, status = 200) {
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) return notFound(req, res);
    const h = { 'Content-Type': S.types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m && status === 200) {   // videos are read piece by piece
      const s = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      res.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${end}/${st.size}`, 'Content-Length': end - s + 1 });
      return fs.createReadStream(f, { start: s, end }).pipe(res);
    }
    res.writeHead(status, { ...h, 'Content-Length': st.size }); fs.createReadStream(f).pipe(res);
  });
}
const notFound = (req, res) => sendFile(req, res, path.join(ROOT, S.NOT_FOUND), 404);

// the Etsy shop, read from its public feed (online: functions/etsy.json.js and etsy-img.js)
const ETSY_RSS = 'https://www.etsy.com/shop/ValfxStudio/rss';
let etsyCache = null;
async function etsy(res) {
  try {
    if (!etsyCache || Date.now() - etsyCache.at > 6e5) {
      const x = await (await fetch(ETSY_RSS, { headers: { 'user-agent': 'Mozilla/5.0' } })).text();
      const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      const items = [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
        const g = t => (m[1].match(new RegExp('<' + t + '>([\\s\\S]*?)</' + t + '>')) || [])[1] || '', d = dec(g('description'));
        return { title: dec(g('title')).replace(/\s+by ValfxStudio$/i, '').trim(), link: g('link').trim().replace(/\?ref=rss$/, ''), img: (d.match(/src="([^"]+)"/) || [])[1] || '', price: ((d.match(/class="price">([^<]+)</) || [])[1] || '').trim() };
      });
      etsyCache = { at: Date.now(), body: JSON.stringify({ shop: 'https://www.etsy.com/fr/shop/ValfxStudio', items }) };
    }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(etsyCache.body);
  } catch (e) { res.writeHead(502).end('{"items":[]}'); }
}
async function etsyImg(res, url) {
  const u = url.searchParams.get('u') || '';
  if (!/^https:\/\/i\.etsystatic\.com\//.test(u)) return res.writeHead(400).end();
  try { const r = await fetch(u); res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'max-age=3600' }).end(Buffer.from(await r.arrayBuffer())); }
  catch (e) { res.writeHead(502).end(); }
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname), route = p.replace(/\/$/, '') || '/';
  if (p === '/etsy.json') return etsy(res);
  if (p === '/etsy-img') return etsyImg(res, url);
  // a folder of files, at any depth
  const parts = p.split('/'), i = parts.findIndex(s => S.DIRS.includes(s));
  if (i >= 0) {
    let rel = parts.slice(i).join('/');
    if (rel.startsWith('medias/')) {   // the size of picture asked for
      const tries = S.mediaFile(rel.slice(7), url.search).map(r => path.join(ROOT, 'medias', r));
      rel = path.relative(ROOT, tries.find(f => fs.existsSync(f)) || tries[0]);
    }
    const f = path.join(ROOT, rel);
    return inside(f) && !S.SKIP.test(rel) ? sendFile(req, res, f) : notFound(req, res);
  }
  // a page, or a file at the top (favicon.ico, robots.txt, sitemap.xml)
  const page = path.join(ROOT, S.pageFile(route)), file = path.join(ROOT, p);
  if (!p.endsWith('.html') && inside(page) && fs.existsSync(page)) return sendFile(req, res, page);
  if (inside(file) && path.dirname(file) === ROOT && fs.existsSync(file) && fs.statSync(file).isFile()) return sendFile(req, res, file);
  notFound(req, res);
}).listen(port, () => console.log(`site on http://localhost:${port}`));
