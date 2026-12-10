// How heavy and how smooth a page is: bytes downloaded, main-thread long tasks while loading, then frame times while
// scrolling down the page. Run: node _site/tests/fluidite.js https://valfx.fr/ [width] [throttle: 0 | 4g]
const puppeteer = require('puppeteer-core');
const [url, W = 1280, net = '0'] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
  const page = await b.newPage(); await page.setViewport({ width: +W, height: +W < 800 ? 852 : 900, isMobile: +W < 800, hasTouch: +W < 800 });
  const cdp = await page.target().createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (net === '4g') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 12e6 / 8, uploadThroughput: 3e6 / 8 });
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('vfx-intro-seen', '1'); } catch (e) {} window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); });
  let bytes = 0; const big = []; const reqs = {};
  cdp.on('Network.responseReceived', e => { reqs[e.requestId] = e.response.url; });
  cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; if (e.encodedDataLength > 400e3) big.push([Math.round(e.encodedDataLength / 1024), (reqs[e.requestId] || '').replace(/^https?:\/\/[^/]+/, '').slice(0, 90)]); });
  const t0 = Date.now(); await page.goto(url, { waitUntil: 'load', timeout: 90e3 }); const load = Date.now() - t0;
  await new Promise(r => setTimeout(r, 6000));
  const mb1 = bytes / 1048576;
  const lt = await page.evaluate(() => window.__lt);
  // scroll down the whole page in steps, measuring frame gaps
  const frames = await page.evaluate(async () => {
    const gaps = []; let last = performance.now(), run = true;
    const tick = t => { gaps.push(t - last); last = t; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += 120) { window.scrollBy(0, 120); await new Promise(r => setTimeout(r, 50)); }
    await new Promise(r => setTimeout(r, 1500)); run = false; return gaps;
  });
  const slow = frames.filter(g => g > 50).length, worst = Math.round(Math.max(...frames));
  console.log(`${url} W${W} net=${net}: load ${load} ms · ${mb1.toFixed(1)} MB in first ${((load + 6000) / 1000).toFixed(0)} s, ${(bytes / 1048576).toFixed(1)} MB after scrolling`);
  console.log(`  long tasks while loading: ${lt.length}, total ${lt.reduce((s, x) => s + x[1], 0)} ms, worst ${Math.max(0, ...lt.map(x => x[1]))} ms`);
  console.log(`  scrolling: ${frames.length} frames, ${slow} over 50 ms, worst ${worst} ms`);
  big.sort((a, b) => b[0] - a[0]).slice(0, 12).forEach(x => console.log(`   ${x[0]} KB ${x[1]}`));
  await b.close();
})();
