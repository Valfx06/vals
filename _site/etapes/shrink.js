// Lightens the heavy JPEGs of the folder put online, from the originals in the portfolio folder (never changed):
// - the posters of the home page wall (assets/wall): 960 px wide, more than a quarter of a 1920 px Retina screen
// - every other JPEG over 300 KB: same size in pixels, re-encoded with mozjpeg (quality 88)
// Saved at maximum quality, they made the pages slow online (40 MB on the home page). Run by build.js
const fs = require('fs'), path = require('path'), sharp = require('sharp');
const S = require('../config');
const PUB = process.argv[2];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = ['assets', 'scripts', 'players', 'logos'].flatMap(d => walk(path.join(PUB, d)))
  .map(f => ({ f, src: path.join(S.ROOT, path.relative(PUB, f)) }))
  .filter(({ f, src }) => /\.jpe?g$/i.test(f) && fs.existsSync(src) && fs.statSync(src).size > 300 * 1024);
let before = 0, after = 0;
async function one({ f, src }) {
  const s0 = fs.statSync(src).size; before += s0;
  const wall = /\/assets\/wall\//.test(f);
  let img = sharp(src, { failOn: 'none' }).rotate();
  if (wall) img = img.resize({ width: 960, withoutEnlargement: true });
  const out = await img.jpeg({ quality: wall ? 85 : 88, mozjpeg: true }).withMetadata({ icc: 'srgb' }).toBuffer();
  if (out.length < s0) { fs.writeFileSync(f, out); after += out.length; } else { fs.copyFileSync(src, f); after += s0; }
}
(async () => {
  const q = [...files];
  await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const x = q.shift(); try { await one(x); } catch (e) { console.log('skip', x.f, e.message); } } }));
  console.log(`${files.length} JPEGs: ${(before / 1048576).toFixed(0)} MB → ${(after / 1048576).toFixed(0)} MB`);
})();
