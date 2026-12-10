/* VAL FX footer, on every page (prototype): replaces the site's footer. Laid out like wearebulletproof.com (positions
   measured on it, as shares of the width and of the footer's height). One screen, black, on the site's slanted cut, the
   Connect (left, centred on a quarter of the width), the pages in big letters (centre),
   the shop (right, on three quarters), a thin line (local time / e-mail / ©), my clubs and clients centred on three lines,
   and a giant VAL FX at the foot: whole at first, covering the clients; when it is reached it splits, VAL to the left
   edge, FX to the right one, and the clients appear between them.
   Re-applied after every page change (the site changes pages in place). */
(() => {
  const PAGES = [['Home', './'], ['Projects', './work/portfolio'], ['About', './about'], ['Contact', './contact']];
  const MAIL = 'valfxmail@icloud.com';
  const SHOP = 'https://www.etsy.com/fr/shop/ValfxStudio';
  const CONNECT = [['Get in touch', './contact'], ['Instagram', 'https://www.instagram.com/_val_fx/'], ['LinkedIn', 'https://www.linkedin.com/in/valentin-michaut-0623522bb']];
  const CLIENTS = [[['DE', 'RB Leipzig'], ['DE', 'Bundesliga']], [['FR', 'Kings League'], ['FR', 'Panam All Starz']], [['FR', 'GF38'], ['FR', 'Palms Bet']]];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  function css(font) {
    if (document.getElementById('vf-css')) return;
    const s = document.createElement('style'); s.id = 'vf-css';
    s.textContent = `
      #vf-foot{position:relative;z-index:2;width:100%;align-self:stretch;flex:none;background:#000;color:#fff;font-family:${font};letter-spacing:-.03em;overflow-x:clip;overflow-y:visible;height:100vh;min-height:620px;box-sizing:border-box}
      #vf-foot .clip{position:absolute;inset:0;overflow:hidden;pointer-events:none}
      #vf-foot .blk{position:absolute;transform:translateX(-50%);text-align:center;z-index:2}
      #vf-foot .eye{font-size:max(10px,.8vw);font-weight:500;letter-spacing:.08em;text-transform:uppercase;opacity:.55;margin-bottom:max(8px,.7vw)}
      #vf-foot .l{left:24.6%;top:23%} #vf-foot .r{left:75.4%;top:24.2%}
      #vf-foot .l a,#vf-foot .r .big{display:block;color:rgba(255,255,255,.7);text-decoration:none;font-size:max(14px,1.6vw);line-height:1.32;font-weight:500;text-transform:uppercase;letter-spacing:-.02em;transition:color .3s ease}
      #vf-foot .l a:hover{color:#fff} #vf-foot .l a.todo{color:rgba(255,255,255,.3);cursor:default}
      #vf-foot .r .pill{display:inline-block;margin-top:max(12px,1.1vw);font-size:max(11px,.9vw);font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:#000;text-decoration:none;background:#fff;border-radius:999px;padding:.55em 1.1em;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
      #vf-foot .r .pill:hover{transform:translateY(-3px)}
      #vf-foot nav{left:50%;top:17%}
      #vf-foot nav a{display:block;color:rgba(255,255,255,.5);text-decoration:none;font-weight:1000;text-transform:uppercase;font-size:max(30px,3.5vw);line-height:1.07;letter-spacing:-.05em;transition:color .3s ease}
      #vf-foot nav a:hover,#vf-foot nav a.cur{color:#fff}
      #vf-foot .line{position:absolute;left:2.4vw;right:2.4vw;top:60.4%;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-size:max(10px,.8vw);font-weight:500;letter-spacing:.06em;text-transform:uppercase;z-index:2}
      #vf-foot .line>*{opacity:.6} #vf-foot .line>:last-child{text-align:right} #vf-foot .line button{all:unset;cursor:pointer;opacity:.6;transition:opacity .3s ease} #vf-foot .line button:hover{opacity:1}
      #vf-foot .clients{left:50%;top:auto;bottom:max(64px,9vh);white-space:nowrap;opacity:0;z-index:0}
      #vf-foot .clients{text-align:center}
      #vf-foot .clients div{font-size:var(--fs,max(15px,2vw));line-height:1.02;font-weight:500;text-transform:uppercase;letter-spacing:-.03em}
      #vf-foot .clients span{display:inline-flex;align-items:flex-start;gap:.25em;margin:0 .3em;transition:opacity .3s ease}
      #vf-foot .clients i{font-style:normal;font-size:max(9px,.6em);opacity:.55;margin-top:.15em}
      #vf-foot .clients:hover span{opacity:.35} #vf-foot .clients span:hover{opacity:1}
      #vf-foot .word{position:absolute;left:0;bottom:-.02em;font-weight:1000;font-size:17vw;line-height:.74;letter-spacing:-.06em;text-transform:uppercase;white-space:nowrap;will-change:transform;user-select:none;z-index:1}
      @media (max-width:820px){
        #vf-foot{min-height:600px}
        #vf-foot nav{top:13%} #vf-foot .l{left:26%;top:44%} #vf-foot .r{left:74%;top:44%}
        #vf-foot .line{top:62%} #vf-foot .line>span:last-child{display:none}
        #vf-foot .word{font-size:18vw}
      }
      /* tablets and phones: the same parts as on a computer, in a tidy, symmetric order: the pages centred at the top,
         the profiles and the shop side by side, each centred in its half, the time · e-mail · © centred on one line,
         then VAL FX (unchanged) */
      @media (max-width:1024px){
        #vf-foot{height:auto;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-areas:"nav nav" "l r" "line line";
          justify-items:center;align-content:start;row-gap:clamp(36px,6vh,64px);column-gap:6vw;padding:clamp(90px,14vh,150px) 6vw calc(18vw * .74 + clamp(80px,12vh,130px))}
        #vf-foot>.blk:not(.clients),#vf-foot>nav,#vf-foot>.line{position:relative!important;left:auto!important;top:auto!important;right:auto!important;transform:none!important}
        #vf-foot nav{grid-area:nav;text-align:center}
        #vf-foot nav a{font-size:clamp(34px,8vw,64px)}
        #vf-foot .l{grid-area:l;text-align:center} #vf-foot .r{grid-area:r;text-align:center}
        #vf-foot .l a,#vf-foot .r .big{font-size:clamp(14px,2.4vw,19px)}
        #vf-foot .line{grid-area:line;width:100%;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;border-top:1px solid rgba(255,255,255,.16);padding-top:18px;text-align:center}
        #vf-foot .line>span:last-child{display:inline}
      }`;
    document.head.appendChild(s);
  }

  function make() {
    const f = document.createElement('footer'); f.id = 'vf-foot'; f.className = 'edge';   // the slanted cut (nav.js)
    const here = location.pathname.replace(/\/$/, '') || '/';
    f.innerHTML = `<div class="clip"><div class="word a">VAL</div><div class="word b">FX</div></div>
      <div class="blk l"><div class="eye">Connect</div>${CONNECT.map(([n, u]) => u ? `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${n}</a>` : `<a class="todo" data-todo>${n}</a>`).join('')}</div>
      <nav class="blk">${PAGES.map(([n, h]) => `<a href="${h}" class="${(h === './' ? '/' : h.slice(1)) === here ? 'cur' : ''}">${n}</a>`).join('')}</nav>
      <div class="blk r"><div class="eye">Shop</div><div class="big">Sports templates</div><a class="pill" href="${SHOP}" target="_blank" rel="noopener">Visit the shop ↗</a></div>
      <div class="line"><span class="clock">Grenoble, FR</span><button type="button" class="mail">${MAIL}</button><span>© ${new Date().getFullYear()} VAL FX. All rights reserved</span></div>
      <div class="blk clients"><div><span>Valentin Michaut</span></div><div><span>${(window.VFXT || (x => x))('Sports Graphic Designer')}</span></div></div>`;   // between VAL and FX: who I am (no more client names)
    const mail = f.querySelector('.mail');
    mail.addEventListener('click', () => {
      if (!navigator.clipboard) { location.href = 'mailto:' + MAIL; return; }
      navigator.clipboard.writeText(MAIL).then(() => { mail.textContent = 'Copied ✓'; setTimeout(() => (mail.textContent = MAIL), 1600); }, () => { location.href = 'mailto:' + MAIL; });
    });
    f.querySelectorAll('[data-todo]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
    return f;
  }

  let mine = null;
  function apply() {
    if (window.VFX_INTRO_PENDING) return;                                  // after the intro (it films a copy of the page)
    const theirs = [...document.querySelectorAll('#main footer')].filter(e => e.id !== 'vf-foot');
    if (!theirs.length) return;
    const font = getComputedStyle(document.querySelector('#main h1,#main h2,#main p') || document.body).fontFamily;
    css(font);
    const last = theirs[theirs.length - 1];
    theirs.forEach(e => { e.style.display = 'none'; });
    if (!mine || !mine.isConnected || !(last.compareDocumentPosition(mine) & Node.DOCUMENT_POSITION_FOLLOWING)) { if (mine) mine.remove(); mine = make(); last.after(mine); }   // the FAQ may sit in between
  }
  function tick() {
    apply();
    if (mine && mine.isConnected) {
      const t = new Date().toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
      const c = mine.querySelector('.clock'); if (c) c.textContent = `Grenoble, FR — ${t}`;
    }
  }
  // VAL FX sits at its place, at the foot of the footer, whole and centred over the clients. Once it is fully in view it
  // splits (a timed move, so it is always seen whole): VAL to the left edge, FX to the right one, the clients appear.
  // Scrolling back up closes it again.
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let open = 0, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!mine || !mine.isConnected) return;
    const H = document.documentElement.clientHeight, W = mine.clientWidth, r = mine.getBoundingClientRect();
    if (r.top > H || r.bottom < 0) { open = 0; return; }
    const a = mine.querySelector('.word.a'), b = mine.querySelector('.word.b'), cl = mine.querySelector('.clients');
    const wa = a.offsetWidth, wb = b.offsetWidth, pad = W * .024, gap = W * .02;
    const seen = r.bottom - a.offsetHeight * .9 <= H;                     // the word is entirely on screen
    open = clamp(open + (seen ? 1 : -1) * dt / 1.5);                       // 1.5 s to open, the same to close
    const e = ease(open);
    const xa = (W / 2 - gap / 2 - wa) * (1 - e) + (-W * .008) * e, xb = (W / 2 + gap / 2) * (1 - e) + (W - pad - wb) * e;
    a.style.transform = `translate3d(${xa.toFixed(1)}px,0,0)`; b.style.transform = `translate3d(${xb.toFixed(1)}px,0,0)`;
    // small screens: the name sits right between VAL and FX, at their height, its size fitted to the room left between them
    if (W < 821) {
      const room = (W - pad - wb) - (wa - W * .008) - W * .06;
      if (!cl._nw || cl._W !== W) { cl.style.removeProperty('--fs'); cl._base = parseFloat(getComputedStyle(cl.firstElementChild).fontSize); cl._nw = cl.scrollWidth; cl._W = W; }
      cl.style.setProperty('--fs', Math.max(8, Math.min(cl._base, cl._base * room / cl._nw)).toFixed(2) + 'px');
      cl.style.bottom = Math.max(0, a.offsetHeight * .5 - cl.offsetHeight / 2).toFixed(1) + 'px';
      cl.style.left = (((wa - W * .008) + (W - pad - wb)) / 2).toFixed(1) + 'px';   // the middle of the room between them
    } else if (cl._nw) { cl.style.removeProperty('--fs'); cl.style.bottom = ''; cl.style.left = ''; cl._nw = 0; }
    const c = clamp((e - .35) / .55);
    cl.style.opacity = c.toFixed(3); cl.style.transform = `translate(-50%, ${((1 - c) * 14).toFixed(1)}px)`;
  }
  const start = () => { tick(); setInterval(tick, 1000); requestAnimationFrame(frame); };
  if (document.readyState === 'complete') setTimeout(start, 500); else addEventListener('load', () => setTimeout(start, 500), { once: true });
})();
