// The same pages on two servers (A = before, B = after), intro skipped: screenshots at several scroll heights compared pixel by pixel.
// Run (from the outils folder): A=https://valfx.fr B=http://localhost:8790 node tests/comparaison.js   → images of the differences in outils/tests/comparaison.nosync/
// Optional: PAGES=/,/about LANGS=fr DEVS=ip15 to compare fewer pages, one language or one screen (default: all of them).
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const { PNG } = require('pngjs'), pixelmatch = require('pixelmatch');
const A = process.env.A, B = process.env.B, OUT = path.join(__dirname, 'comparaison.nosync'); fs.mkdirSync(OUT, { recursive: true });
const PAGES = process.env.PAGES ? process.env.PAGES.split(',') : ['/', '/work/portfolio', '/about', '/contact', '/nimportequoi', '/work/portfolio/rbleipzig', '/work/portfolio/panamallstarz', '/work/portfolio/grenoble', '/work/portfolio/michoulego', '/work/portfolio/palmsbet', '/work/portfolio/matchdayvisuals'];
const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : ['fr', 'en'];
const DEV_ALL = [['d1440', 1440, 900, false], ['ip15', 393, 852, true], ['ipad', 768, 1024, true]];
const DEV = process.env.DEVS ? DEV_ALL.filter(d => process.env.DEVS.split(',').includes(d[0])) : DEV_ALL;   // DEVS=ip15,ipad: only those screens
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  for (const lang of LANGS) for (const [dn, w, h, mob] of DEV) for (const p of PAGES) {
    const shots = {};
    for (const [k, base] of [['A', A], ['B', B]]) {
      const page = await b.newPage(); await page.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: 1 });
      await page.evaluateOnNewDocument(l => { try { sessionStorage.setItem('vfx-intro-seen', '1'); sessionStorage.setItem('vfx-loaded', '1'); localStorage.setItem('vfx-lang', l); } catch (e) {} }, lang);
      await page.goto(base + p, { waitUntil: 'load', timeout: 90e3 }).catch(() => {});
      await new Promise(r => setTimeout(r, 5000));
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      shots[k] = { H, img: [] };
      for (const y of [0, h * 1.5, h * 4, H - h]) {
        await page.evaluate(y => window.VFXLenis ? window.VFXLenis.scrollTo(y, { immediate: true }) : scrollTo(0, y), Math.max(0, Math.round(y)));
        await new Promise(r => setTimeout(r, 1800));
        shots[k].img.push(PNG.sync.read(Buffer.from(await page.screenshot())));
      }
      await page.close();
    }
    const res = shots.A.img.map((a, i) => { const bb = shots.B.img[i], d = new PNG({ width: a.width, height: a.height }); const n = pixelmatch(a.data, bb.data, d.data, a.width, a.height, { threshold: 0.12 });
      const pct = (100 * n / (a.width * a.height)).toFixed(2); if (n) { const name = `${p.replace(/\//g, '_') || '_'}-${dn}-${lang}-${i}`; fs.writeFileSync(path.join(OUT, name + '-A.png'), PNG.sync.write(a)); fs.writeFileSync(path.join(OUT, name + '-B.png'), PNG.sync.write(bb)); fs.writeFileSync(path.join(OUT, name + '-diff.png'), PNG.sync.write(d)); } return pct + '%'; });
    console.log(`${p} ${dn} ${lang}: height ${shots.A.H}/${shots.B.H} · ${res.join(' ')}`);
  }
  await b.close();
})();
