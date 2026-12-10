// Builds the site put online (Cloudflare Pages, project "valfx") from the portfolio folder, and puts it online if asked.
//   node _site/build.js                  → builds only, in _site/sortie.nosync/ (to look at, or test with wrangler)
//   node _site/build.js --branch test    → builds and puts it on the test address: https://test.valfx.pages.dev
//   node _site/build.js --deploy         → builds and puts it on valfx.fr
//   node _site/build.js --vercel         → builds for Vercel (run by Vercel itself: "npm run build", see vercel.json)
// The portfolio files are never changed: the copy put online is made in _site/sortie.nosync/ (".nosync": iCloud
// leaves it alone), mostly as clones that take no disk space. _site/ and _archives/ are never put online.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const S = require('./config'), ROOT = S.ROOT;
const OUT = path.join(__dirname, 'sortie.nosync'), PUB = path.join(OUT, 'public');
const PART = 20 * 1024 * 1024, LIMIT = 24 * 1024 * 1024;   // Pages takes files up to 25 MiB: bigger ones go in parts

const args = process.argv.slice(2);
const VERCEL = args.includes('--vercel');
const branch = VERCEL ? null : args.includes('--deploy') ? 'main' : args.includes('--branch') ? args[args.indexOf('--branch') + 1] : null;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(PUB, { recursive: true });
const put = (rel, data) => { const f = path.join(PUB, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
// a clone on a Mac (takes no disk space), a plain copy elsewhere (Vercel's Linux)
const clone = (src, rel) => { const f = path.join(PUB, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(src, f, fs.constants.COPYFILE_FICLONE); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const big = [];
let n = 0;

// 1. what goes online: the pages and files at the top, work/ (the projects), and the folders of files
const top = fs.readdirSync(ROOT, { withFileTypes: true }).filter(e => e.isFile() && /\.(html|ico|txt|xml)$/.test(e.name)).map(e => path.join(ROOT, e.name));
for (const f of [...top, ...walk(path.join(ROOT, 'work')), ...S.DIRS.flatMap(d => walk(path.join(ROOT, d)))]) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  if (S.SKIP.test(rel)) continue;
  const st = fs.statSync(f); n++;
  if (st.size > LIMIT && !VERCEL) {   // (Vercel takes big files whole)   // cut in parts, sent back whole (with byte ranges) by functions/[[path]].js
    const fd = fs.openSync(f, 'r'), parts = Math.ceil(st.size / PART);
    for (let i = 0; i < parts; i++) { const b = Buffer.alloc(Math.min(PART, st.size - i * PART)); fs.readSync(fd, b, 0, b.length, i * PART); put(`_big/${rel.split('/').join('__')}.part${i}`, b); }
    fs.closeSync(fd); big.push({ path: '/' + rel, size: st.size, parts });
  } else clone(f, rel);
}
// Cloudflare's Email Obfuscation rewrites e-mail addresses in pages: left alone
for (const f of walk(PUB)) if (f.endsWith('.html')) {
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, s.replace(/(<body[^>]*>)/i, '$1<!--email_off-->').replace(/<\/body>/i, '<!--/email_off--></body>'));
}
// 2. Cloudflare's settings
// the folders at any depth (/work/portfolio/assets/x = /assets/x), medias/ only at the top (its pictures need the function)
if (!VERCEL) {
const redirects = [];
for (const d of S.DIRS.filter(d => d !== 'medias')) for (const pre of ['/:a', '/work/:b', '/work/:b/:c']) redirects.push(`${pre}/${d}/*  /${d}/:splat  200`);
put('_redirects', redirects.join('\n') + '\n');
// only these requests start a function; everything else is a plain file
const include = ['/medias/images/*', '/etsy.json', '/etsy-img'];
for (const b of big) { include.push(b.path); include.push('/*' + b.path); }
put('_routes.json', JSON.stringify({ version: 1, include: [...new Set(include)], exclude: [] }, null, 1));
// www.valfx.fr and valfx.pages.dev load files from each other: allowed. The folders kept a day by browsers.
put('_headers', '/*\n  Access-Control-Allow-Origin: *\n' + S.DIRS.map(d => `/${d}/*\n  Cache-Control: public, max-age=86400\n  Cloudflare-CDN-Cache-Control: max-age=600`).join('\n') + '\n');
fs.cpSync(path.join(__dirname, 'functions'), path.join(OUT, 'functions'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'functions', 'big.json'), JSON.stringify(Object.fromEntries(big.map(b => [b.path, b]))));
}
console.log(`${n} files, ${big.length} cut in parts: ${big.map(b => b.path).join(', ') || 'none'}`);

// 3. lighter JPEGs, the 3D libraries on the site itself, the black VAL screen on the first page of a visit
for (const step of ['shrink', 'vendor', 'preloader']) execFileSync(process.execPath, [path.join(__dirname, 'etapes', step + '.js'), PUB], { stdio: 'inherit' });

// (last: after the preloader's list of files to load in advance)
// Vercel has no server picking the size of a picture (?scale-down-to=N): the pages name the file of that size
// directly, X.png.sd512.webp, or X.png.webp (the original) when no size is asked for
if (VERCEL) for (const f of walk(PUB)) if (/\.(html|js|json)$/.test(f)) {
  const s = fs.readFileSync(f, 'utf8');
  const t = s.replace(/(\/medias\/images\/[^"'\s?)\\]+?\.(?:png|jpe?g|webp|avif|heic|tiff?))(\?[^"'\s)\\]*)?(?=["'\s)\\])/gi, (m, file, q) => {
    const sd = /scale-down-to=(\d+)/.exec(q || ''), n = sd && [512, 1024, 2048, 4096].includes(+sd[1]) ? +sd[1] : 0;
    return file + (n ? '.sd' + n : '') + '.webp';
  });
  if (t !== s) fs.writeFileSync(f, t);
}

// 4. online
if (branch) {
  const wrangler = path.join(__dirname, 'node_modules', '.bin', 'wrangler');
  execFileSync(wrangler, ['pages', 'deploy', 'public', '--project-name', 'valfx', '--branch', branch, '--commit-dirty=true'], { cwd: OUT, stdio: 'inherit' });
  console.log(branch === 'main' ? 'online: https://valfx.fr' : `online: https://${branch}.valfx.pages.dev`);
}
