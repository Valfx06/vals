// Etsy pictures, passed through this site
export async function onRequest({ request }) {
  const u = new URL(request.url).searchParams.get('u') || '';
  if (!/^https:\/\/i\.etsystatic\.com\//.test(u)) return new Response(null, { status: 400 });
  try { const r = await fetch(u, { cf: { cacheTtl: 86400, cacheEverything: true } }); return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public, max-age=86400' } }); }
  catch (e) { return new Response(null, { status: 502 }); }
}
