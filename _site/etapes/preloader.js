// The preloader: on the first page opened in a visit (tab), a black screen with the VAL logo covers the site while it
// loads, then fades away once everything is there, so the first seconds play as smoothly as on a computer that already
// has every file. On the home page it waits for the intro's 3D scene to be ready and fades as the intro starts.
// On the home page it first fetches every file the page will use (_site/warm-home.json), so
// nothing is left to download while the intro plays, and the intro starts only once it has gone. It stays at most 12-15 s. Later pages of the same visit open without it.
// Run by build.js
const fs = require('fs'), path = require('path');
const PUB = process.argv[2];
const S = require('../config');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(S.ROOT, 'scripts', 'val-logo.png')).toString('base64');

const WARM = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'warm-home.json'), 'utf8')).filter(u => !/[?&]t=\d/.test(u));
const PL = warm => `<style id="vfx-pl-css">#vfx-pl{position:fixed;inset:0;z-index:2147483647;background:#000;display:flex;align-items:center;justify-content:center;transition:opacity .6s ease}#vfx-pl i{position:absolute;left:50%;top:calc(50% + 62px);width:96px;height:1px;margin-left:-48px;background:rgba(255,255,255,.14);overflow:hidden}#vfx-pl i b{display:block;height:100%;width:0;background:rgba(255,255,255,.85);transition:width .25s ease}#vfx-pl img{width:76px;height:auto;opacity:0;animation:vfx-pl-in .8s ease .1s forwards,vfx-pl-pulse 1.8s ease-in-out .9s infinite alternate}@keyframes vfx-pl-in{to{opacity:1}}@keyframes vfx-pl-pulse{from{opacity:1}to{opacity:.45}}html.vfx-pl-on,html.vfx-pl-on body{overflow:hidden!important}</style><script>(function(){
var first=false;try{first=!sessionStorage.getItem('vfx-loaded')}catch(e){}
if(!first||/[?&]pl=0/.test(location.search))return;
window.__vfxPL=1;var de=document.documentElement;de.classList.add('vfx-pl-on');
var d=document.createElement('div');d.id='vfx-pl';d.innerHTML='<img alt="VAL FX" src="${logo}"><i><b></b></i>';var bar=d.querySelector('b');de.appendChild(d);
var t0=Date.now(),loaded=false,intro=false,gone=false,W=${JSON.stringify(warm)},warmed=!W.length,open;window.__vfxPLGate=new Promise(function(r){open=r});
function prog(x){bar.style.width=Math.round(x*100)+'%'}
if(W.length){var i=0,n=0,go=function(){if(i>=W.length)return;var u=W[i++];fetch(u,{credentials:'same-origin'}).then(function(r){return r.blob()}).catch(function(){}).then(function(){n++;prog(n/W.length);if(n>=W.length){warmed=true;check()}else go()})};for(var k=0;k<6;k++)go()}
function hide(){if(gone)return;gone=true;prog(1);setTimeout(function(){open();d.style.opacity='0';de.classList.remove('vfx-pl-on');window.__vfxPL=0;try{sessionStorage.setItem('vfx-loaded','1')}catch(e){}dispatchEvent(new Event('vfx-preloader-done'));setTimeout(function(){d.remove()},650)},Math.max(0,900-(Date.now()-t0)))}
function check(){if(loaded&&intro&&warmed)hide()}
addEventListener('DOMContentLoaded',function(){if(!window.VFX_INTRO_PENDING){intro=true;check()}});
addEventListener('vfx-intro-start',function(){intro=true;check()});
addEventListener('vfx-intro-done',function(){intro=true;check()});
addEventListener('load',function(){var f=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();f.then(function(){setTimeout(function(){loaded=true;check()},200)})});
setTimeout(hide,W.length?12000:15000);
})()</script>`;

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const pages = ['index.html', 'about.html', 'contact.html', '404.html', 'work/portfolio.html', ...walk(path.join(PUB, 'work', 'portfolio')).filter(f => f.endsWith('.html')).map(f => path.relative(PUB, f))];
let n = 0;
for (const p of pages) {
  const f = path.join(PUB, p); if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8'); if (s.includes('id="vfx-pl-css"')) continue;
  fs.writeFileSync(f, s.replace(/<head([^>]*)>/i, m => m + PL(p === 'index.html' ? WARM : []))); n++;
}
// the intro tells the preloader when its scene starts (or when it gives up), and waits for its files as long as the
// preloader is up (its own 3 s limit was there so that nobody stares at a black screen; the preloader takes that role)
const I = path.join(PUB, 'scripts', 'intro.js');
let s = fs.readFileSync(I, 'utf8');
if (!s.includes('vfx-intro-start')) {
  const a = s;
  s = s.replace('const timeout = setTimeout(finish, 3000);', 'const timeout = setTimeout(finish, window.__vfxPL ? 15000 : 3000);')
       .replace(/clearTimeout\(timeout\);(\s*)start\(\);/, "clearTimeout(timeout);$1dispatchEvent(new Event('vfx-intro-start'));$1(window.__vfxPLGate || Promise.resolve()).then(() => start());")
       .replace('if (done) return; done = true;', "if (done) return; done = true; dispatchEvent(new Event('vfx-intro-done'));");
  const hits = ['15000 : 3000', "new Event('vfx-intro-start')", "new Event('vfx-intro-done')", '__vfxPLGate'].filter(x => s.includes(x)).length;
  if (hits !== 4) throw new Error('intro.js: only ' + hits + '/4 hooks found');
  fs.writeFileSync(I, s);
}
console.log(`preloader on ${n} pages, intro hooked`);
