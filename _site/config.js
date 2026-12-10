// What the site is made of. The portfolio folder (the folder above this one) is laid out like the site's addresses:
//   /                           → index.html
//   /about, /contact            → about.html, contact.html
//   /work/portfolio             → work/portfolio.html
//   /work/portfolio/grenoble    → work/portfolio/grenoble.html   (and the 5 other projects)
//   any other address           → 404.html
// A new page is just a new .html file at the place of its address.
const path = require('path');
exports.ROOT = path.join(__dirname, '..');
// the HTML file of an address (none for the folders below)
exports.pageFile = route => route === '/' ? 'index.html' : route.replace(/^\//, '') + '.html';
exports.NOT_FOUND = '404.html';
// folders of files, asked for at any depth too (/work/portfolio/assets/x = /assets/x: the project pages name them
// relative to their own address)
exports.DIRS = ['assets', 'videos', 'models', 'logos', 'players', 'scripts', 'medias'];
// never put online
exports.SKIP = /(^|\/)(\.DS_Store|zz-[^/]*)$|\.py$/;
exports.types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.otf': 'font/otf', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};
// The pictures kept from Framer (medias/images) exist in several sizes (X.png.sd512.webp ... X.png.webp, the
// original): ?scale-down-to=N picks one, as Framer's own server did. Online: functions/medias/[[path]].js
exports.mediaFile = (rel, search) => {
  if (/^images\/[^/]+\.(png|jpe?g|webp|avif|heic|tiff?)$/i.test(rel)) {
    const sd = +(new URLSearchParams(search).get('scale-down-to') || 0);
    return [rel + ([512, 1024, 2048, 4096].includes(sd) ? '.sd' + sd : '') + '.webp', rel + '.webp'];
  }
  return [rel];
};
