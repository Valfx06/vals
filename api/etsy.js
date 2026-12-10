// The Etsy shop, read from its public feed (the "Shop" screen of the intro asks for /etsy.json: see vercel.json)
const RSS = 'https://www.etsy.com/shop/ValfxStudio/rss';
module.exports = async (req, res) => {
  try {
    const x = await (await fetch(RSS, { headers: { 'user-agent': 'Mozilla/5.0' } })).text();
    const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const items = [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
      const g = t => (m[1].match(new RegExp('<' + t + '>([\\s\\S]*?)</' + t + '>')) || [])[1] || '', d = dec(g('description'));
      return { title: dec(g('title')).replace(/\s+by ValfxStudio$/i, '').trim(), link: g('link').trim().replace(/\?ref=rss$/, ''), img: (d.match(/src="([^"]+)"/) || [])[1] || '', price: ((d.match(/class="price">([^<]+)/) || [])[1] || '').trim(), date: g('pubDate').trim() };
    });
    res.setHeader('content-type', 'application/json');
    res.setHeader('cache-control', 'public, max-age=600, s-maxage=600');   // Vercel keeps it 10 minutes
    res.end(JSON.stringify({ shop: 'https://www.etsy.com/fr/shop/ValfxStudio', items }));
  } catch (e) { res.statusCode = 502; res.setHeader('content-type', 'application/json'); res.end('{"items":[]}'); }
};
