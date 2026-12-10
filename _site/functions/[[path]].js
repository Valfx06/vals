// Files over Pages' 25 MiB limit (videos), stored in parts under /_big/ (flat: videos__a.mp4.part0, so the folder rewrites leave them alone) by _site/build.js and sent back whole,
// with byte ranges so videos can seek. Asked at any depth like the other own folders (/work/x/videos/a.mp4).
import BIG from './big.json';
const DIRS = ['assets', 'videos', 'models', 'logos', 'players', 'scripts', 'medias'];
const PART = 20 * 1024 * 1024;
export async function onRequest({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const segs = decodeURIComponent(url.pathname).split('/'), i = segs.findIndex(s => DIRS.includes(s));
  const key = i >= 0 ? '/' + segs.slice(i).join('/') : '';
  const f = BIG[key];
  if (!f) return env.ASSETS.fetch(request);
  // behind valfx.fr, Cloudflare's cache drops the Range header of .mp4 requests (the whole file would come back and
  // videos would not play on iPhone): these few videos are sent from the project's own address, which keeps ranges
  if (/(^|\.)valfx\.fr$/.test(url.hostname)) return new Response(null, { status: 302, headers: { Location: 'https://valfx.pages.dev' + url.pathname, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' } });
  const type = /\.mp4$/i.test(key) ? 'video/mp4' : 'application/octet-stream';
  const m = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') || '');
  let s = 0, e = f.size - 1;
  if (m) { if (m[1] === '') { s = Math.max(0, f.size - +m[2]); } else { s = +m[1]; if (m[2]) e = Math.min(+m[2], f.size - 1); } }
  if (s > e || s >= f.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${f.size}` } });
  const { readable, writable } = new TransformStream();
  waitUntil((async () => {
    try {
      for (let p = Math.floor(s / PART); p <= Math.floor(e / PART); p++) {
        const a = Math.max(s, p * PART) - p * PART, b = Math.min(e, p * PART + PART - 1) - p * PART;
        const r = await env.ASSETS.fetch(new Request(new URL('/_big/' + encodeURI(key.slice(1).split('/').join('__')) + '.part' + p, url.origin), { headers: { Range: `bytes=${a}-${b}` } }));
        if (r.status === 206) await r.body.pipeTo(writable, { preventClose: true });
        else { const buf = new Uint8Array(await r.arrayBuffer()).subarray(a, b + 1); const w = writable.getWriter(); await w.write(buf); w.releaseLock(); }
      }
      await writable.close();
    } catch (err) { try { await writable.abort(err); } catch (_) {} }
  })());
  const h = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(e - s + 1), 'Cache-Control': 'private, max-age=86400', 'Access-Control-Allow-Origin': '*' };   /* private: Cloudflare's cache would answer byte ranges with the whole file (videos would not play on iPhone) */
  if (m) h['Content-Range'] = `bytes ${s}-${e}/${f.size}`;
  return new Response(readable, { status: m ? 206 : 200, headers: h });
}
