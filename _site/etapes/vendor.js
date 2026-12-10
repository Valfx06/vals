// Faster first visit, same scripts: the libraries the 3D scenes take from jsdelivr / cdnjs (three.js r128 and its
// helpers, lenis, cannon-es) are copied onto the site itself (/vendor/), and every page asks for the ones it will need
// at once (<link rel=preload>) instead of one after the other once its scripts run. The intro skips itself when its
// scene is not ready within 3 s: on a first visit, twelve files fetched in turn from another server made it miss that.
// Run by build.js
const fs = require('fs'), path = require('path');
const PUB = process.argv[2], CACHE = path.join(__dirname, '..', 'vendor-cache');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const J = 'https://cdn.jsdelivr.net/npm/', CF = 'https://cdnjs.cloudflare.com/ajax/libs/', T = J + 'three@0.128.0/';
const local = u => u.startsWith(J) ? '/vendor/npm/' + u.slice(J.length) : '/vendor/cdnjs/' + u.slice(CF.length);

// our own pages and scripts (not Framer's)
const texts = [...walk(path.join(PUB, 'scripts')).filter(f => f.endsWith('.js')), ...walk(path.join(PUB, 'work', 'portfolio')).filter(f => f.endsWith('.html'))];
const urls = new Set();
for (const f of texts) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/https:\/\/(?:cdn\.jsdelivr\.net\/npm|cdnjs\.cloudflare\.com\/ajax\/libs)\/[^'"`\s)]+\.js/g)) urls.add(m[0]);
  if (s.includes(T)) for (const m of s.matchAll(/['"`]((?:build|examples\/js)\/[\w/.-]+\.js)['"`]/g)) urls.add(T + m[1]);
}
(async () => {
  for (const u of urls) {
    const c = path.join(CACHE, local(u));
    if (!fs.existsSync(c)) {
      const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u);
      fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, Buffer.from(await r.arrayBuffer()));
    }
    const d = path.join(PUB, local(u)); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(c, d);
  }
  for (const f of texts) {
    const s = fs.readFileSync(f, 'utf8'), t = s.split(J).join('/vendor/npm/').split(CF).join('/vendor/cdnjs/');
    if (t !== s) fs.writeFileSync(f, t);
  }
  // what each page will ask for: the home page (intro, booster, wall, footer), the other Framer pages (footer), project pages (their own tags)
  const three = n => '/vendor/npm/three@0.128.0/' + n;
  const common = [three('build/three.min.js'), three('examples/js/environments/RoomEnvironment.js'), three('examples/js/loaders/GLTFLoader.js'), three('examples/js/geometries/RoundedBoxGeometry.js'), '/vendor/npm/lenis@1.1.13/dist/lenis.min.js'];
  const intro = ['build/three.min.js', 'examples/js/loaders/GLTFLoader.js', 'examples/js/shaders/CopyShader.js', 'examples/js/shaders/LuminosityHighPassShader.js', 'examples/js/shaders/GammaCorrectionShader.js', 'examples/js/postprocessing/EffectComposer.js', 'examples/js/postprocessing/RenderPass.js', 'examples/js/postprocessing/ShaderPass.js', 'examples/js/postprocessing/UnrealBloomPass.js', 'examples/js/lights/RectAreaLightUniformsLib.js', 'examples/js/geometries/RoundedBoxGeometry.js', 'examples/js/geometries/DecalGeometry.js'].map(three);
  const tag = (list, extra = '') => [...new Set(list)].filter(u => fs.existsSync(path.join(PUB, u))).map(u => `<link rel="preload" as="script" href="${u}">`).join('') + extra;
  const pages = { 'index.html': tag([...intro, ...common], '<link rel="preload" as="fetch" crossorigin="anonymous" href="/models/desk.glb">'), 'about.html': tag(common), 'contact.html': tag(common), 'work/portfolio.html': tag(common), '404.html': tag(common) };
  for (const [p, links] of Object.entries(pages)) {
    const f = path.join(PUB, p); if (!fs.existsSync(f)) continue;
    const s = fs.readFileSync(f, 'utf8'); if (s.includes('rel="preload" as="script" href="/vendor/')) continue;
    fs.writeFileSync(f, s.replace(/<\/head>/i, links + '</head>'));   // after Framer's own files, which stay first
  }
  console.log(`vendor: ${urls.size} files on the site, preloads on ${Object.keys(pages).length} pages`);
})();
