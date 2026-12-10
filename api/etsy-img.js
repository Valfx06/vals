// The Etsy pictures, passed through this site (/etsy-img?u=https://i.etsystatic.com/...: see vercel.json)
module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://x').searchParams.get('u') || '';
  if (!/^https:\/\/i\.etsystatic\.com\//.test(u)) { res.statusCode = 400; return res.end(); }
  try {
    const r = await fetch(u);
    res.statusCode = r.status;
    res.setHeader('content-type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('cache-control', 'public, max-age=86400, s-maxage=86400');
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.statusCode = 502; res.end(); }
};
