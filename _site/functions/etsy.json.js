// The Etsy shop, read from its public feed (same as the local servers)
const RSS = 'https://www.etsy.com/shop/ValfxStudio/rss';
export async function onRequest() {
  try {
    const x = await (await fetch(RSS, { headers: { 'user-agent': 'Mozilla/5.0' }, cf: { cacheTtl: 600, cacheEverything: true } })).text();
    const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const items = [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
      const g = t => (m[1].match(new RegExp('<' + t + '>([\\s\\S]*?)</' + t + '>')) || [])[1] || '', d = dec(g('description'));
      return { title: dec(g('title')).replace(/\s+by ValfxStudio$/i, '').trim(), link: g('link').trim().replace(/\?ref=rss$/, ''), img: (d.match(/src="([^"]+)"/) || [])[1] || '', price: ((d.match(/class="price">([^<]+)/) || [])[1] || '').trim(), date: g('pubDate').trim() };
    });
    return new Response(JSON.stringify({ shop: 'https://www.etsy.com/fr/shop/ValfxStudio', items }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=600' } });
  } catch (e) { return new Response('{"items":[]}', { status: 502, headers: { 'content-type': 'application/json' } }); }
}
