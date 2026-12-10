// The pictures kept from Framer, in several sizes (medias/images/X.png.sd512.webp ... X.png.webp): ?scale-down-to=N picks
// the size the page asks for, as Framer's own server did. Every other file of medias/ is sent as it is.
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const rel = decodeURIComponent(url.pathname.replace(/^.*?\/medias\//, ''));
  let tries = [rel];
  if (/^images\/[^/]+\.(png|jpe?g|webp|avif|heic|tiff?)$/i.test(rel)) {
    const sd = +(url.searchParams.get('scale-down-to') || 0);
    tries = [rel + ([512, 1024, 2048, 4096].includes(sd) ? '.sd' + sd : '') + '.webp', rel + '.webp'];
  }
  for (const t of tries) {
    const r = await env.ASSETS.fetch(new Request(new URL('/medias/' + encodeURI(t), url.origin), { headers: request.headers }));
    if (r.status !== 200 && r.status !== 206 && r.status !== 304) continue;
    const h = new Headers(r.headers);
    h.set('Cache-Control', 'public, max-age=86400');
    h.set('Access-Control-Allow-Origin', '*');
    return new Response(r.body, { status: r.status, headers: h });
  }
  return new Response('not found', { status: 404 });
}
