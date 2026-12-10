// Walk the exported site like a visitor: every page loaded directly, then from page to page through the menu links,
// back and forward; reports errors, files missing and calls to Framer's servers. Run: node _site/tests/navigation.js [http://localhost:8790] [width]
const puppeteer = require('puppeteer-core');
const base = process.argv[2] || 'http://localhost:8790', W = +(process.argv[3] || 1280);
const PAGES = ['/', '/work/portfolio', '/about', '/contact', '/work/portfolio/rbleipzig', '/work/portfolio/panamallstarz', '/work/portfolio/grenoble', '/work/portfolio/michoulego', '/work/portfolio/palmsbet', '/work/portfolio/matchdayvisuals'];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio'] });
  const page = await b.newPage(); await page.setViewport({ width: W, height: W < 800 ? 852 : 900, isMobile: W < 800, hasTouch: W < 800 });
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('vfx-intro-seen', '1'); localStorage.setItem('vfx-lang', 'fr'); } catch (e) {} });
  let errs = [], bad = [], ext = new Set(), missing = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message.slice(0, 140)));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 140)); });
  page.on('response', r => { if (r.status() >= 400) missing.push(r.status() + ' ' + r.url()); if (r.status() >= 400 && !/favicon/.test(r.url())) bad.push(r.status() + ' ' + r.url().replace(base, '').slice(0, 140)); });
  page.on('request', r => { const h = new URL(r.url()).host; if (/framer/.test(h)) ext.add(r.url().slice(0, 120)); });
  const state = () => page.evaluate(() => ({ path: location.pathname, h: document.documentElement.scrollHeight, main: !!document.querySelector('#main') && document.querySelector('#main').offsetHeight, text: document.body.innerText.length, framerCrash: !!document.querySelector('#__framer-error, [data-framer-error]') || /Fatal error/.test(document.body.innerText) }));
  const report = async label => { const s = await state(); console.log(`${errs.length || bad.length ? '✗' : '✓'} ${label} → ${s.path} · height ${s.h} · text ${s.text}${errs.length ? ' · ERR ' + errs.slice(0, 2).join(' | ') : ''}${bad.length ? ' · HTTP ' + bad.slice(0, 3).join(', ') : ''}`); errs = []; bad = []; };
  const wait = ms => new Promise(z => setTimeout(z, ms));
  for (const p of PAGES) { await page.goto(base + p, { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {}); await wait(2500); await report('load ' + p); }
  // through the menu, in place (Framer changes pages without reloading)
  await page.goto(base + '/', { waitUntil: 'networkidle2' }); await wait(2500);
  for (const href of ['/work/portfolio', '/about', '/contact', '/', '/contact', '/work/portfolio', '/']) {
    const ok = await page.evaluate(h => { const vis = a => { const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const a = [...document.querySelectorAll('a')].find(a => a.getAttribute('href') === h && vis(a)); /* the menu's own links, as a visitor clicks them */ if (!a) return false; a.click(); return true; }, href);
    await wait(3500); await report(`menu ${href}${ok ? '' : ' (no link found)'}`);
  }
  await page.goBack().catch(() => {}); await wait(3000); await report('back');
  await page.goBack().catch(() => {}); await wait(3000); await report('back');
  await page.goForward().catch(() => {}); await wait(3000); await report('forward');
  console.log('calls to Framer:\n  ' + ([...ext].join('\n  ') || 'none'));
  console.log('failed files:\n  ' + ([...new Set(missing)].join('\n  ') || 'none'));
  await b.close();
})();
