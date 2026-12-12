/* VAL FX home page, 3D additions (prototype):
   Portfolio: after the statement, a 3D booster pack (booster.js) takes its place in the centre. The visitor tears it
   open by hand; the projects come out as cards (click one to open the project). It replaced the football.
   Loads three.js itself if needed. */
(() => {
  // ---------- the wall of visuals, ready before it is seen ----------
  // The first visuals under the hero. They are asked for before everything further down the page (the packs, the planet wait
  // for VFXWall), during the intro when it plays, and decoded, so the wall opens complete. Phones and tablets get the light
  // versions (assets/wall/sm, players/sm: the size they take on screen).
  const LIGHT = Math.min(innerWidth, screen.width || innerWidth) <= 1024;
  // my selection (assets/wall, w21 = Kevin Durant), clients mixed so no two of the same one sit together
  const WALL = [6, 10, 1, 21, 16, 2, 8, 17, 3, 9, 5, 13, 14, 11, 20, 15, 12, 19, 4, 7, 18].map(i => `/assets/wall/${LIGHT ? 'sm/' : ''}w${String(i).padStart(2, '0')}.${LIGHT ? 'webp' : 'jpg'}`);
  const playerSrc = f => LIGHT ? '/players/sm/' + f.replace(/\.\w+$/, '.webp') : '/players/' + f;
  const kept = []; let wallP = null;                                       // (kept: the browser holds on to the decoded pictures)
  const grab = (u, high) => { const i = new Image(); if (high) i.fetchPriority = 'high'; i.src = u; kept.push(i); return (i.decode ? i.decode() : Promise.resolve()).catch(() => {}); };
  let wallN = 0; window.VFXWallDone = () => wallN / WALL.length;           // (how much of it is in: the intro's preloader)
  window.VFXWall = () => wallP || (wallP = Promise.race([Promise.all(WALL.map(u => grab(u, true).then(() => { wallN++; }))), new Promise(r => setTimeout(r, 8000))]));   // (never holds the rest back more than 8 s)
  if ((location.pathname.replace(/\/$/, '') || '/') === '/') {
    const early = () => window.VFXWall().then(() => { if (window.VFX_INTRO_PENDING) Promise.all(PLAYERS.map(([, f]) => grab(playerSrc(f)))).then(() => fetch('/scripts/pack-open.bin', { priority: 'low' }).catch(() => {})); });   // (then the opening of the packs, the heaviest file)
    if (window.VFX_INTRO_PENDING) { addEventListener('vfx-intro-loaded', () => early(), { once: true }); setTimeout(() => early(), 6000); }   // the intro's own files first
    else setTimeout(() => early(), 0);
  }
  // the first screen: no "01/ Sport Graphic Designer" any more (the line at the top already says it)
  { const s = document.createElement('style'); s.textContent = 'section[data-framer-name="Hero"] [data-framer-name="Services"]{visibility:hidden!important}'; (document.head || document.documentElement).appendChild(s); }
  // ---------- arriving on the home page: VAL FX comes in letter by letter, each letter rising out of its own mask, the same
  // way as the big titles of the other pages (PROJECTS...). The page itself just appears, without the zoom ----------
  (function homeArrive() {
    // each letter of the VAL FX picture on its own picture (same size as the whole, only that letter in it: V and A lean
    // into each other, so no straight cut could part them cleanly)
    const CUTS = [1, 2, 3, 4, 5].map(k => `/scripts/cards/valfx-${k}.png`);
    CUTS.forEach(u => { const i = new Image(); i.src = u; });
    const st = document.createElement('style');
    st.textContent = `html.vfx-arr section[data-framer-name="Hero"] [data-framer-name="Place Your Logo Here"]{opacity:0!important}
      html.vfx-arr section[data-framer-name="Hero"] [data-framer-appear-id]{transform:none!important}
      .vfx-arr-l{position:fixed;z-index:50;pointer-events:none}
      .vfx-arr-l span{position:absolute;inset:0;overflow:hidden}
      .vfx-arr-l i{position:absolute;inset:0;background-repeat:no-repeat;transform:translateY(110%);transition:transform 1.3s cubic-bezier(.2,.8,.2,1) var(--d)}
      .vfx-arr-l.in i{transform:none}`;
    (document.head || document.documentElement).appendChild(st);
    const html = document.documentElement, isHome = () => (location.pathname.replace(/\/$/, '') || '/') === '/';
    let busy = false;
    function run() {
      if (busy) return; busy = true; html.classList.add('vfx-arr');
      const t0 = performance.now(), end = () => { html.classList.remove('vfx-arr'); busy = false; };
      (function wait() {
        if (!isHome()) return end();
        const hero = [...document.querySelectorAll('#main section[data-framer-name="Hero"]')].find(e => e.offsetHeight > 0);
        const img = hero && hero.querySelector('[data-framer-name="Place Your Logo Here"] img');
        if (!(img && img.complete && img.naturalWidth && img.getBoundingClientRect().width > 0)) { if (performance.now() - t0 < 3500) return setTimeout(wait, 40); return end(); }
        const src = img.currentSrc || img.src, ar = img.naturalWidth / img.naturalHeight;
        const box = document.createElement('div'); box.className = 'vfx-arr-l';
        box.innerHTML = CUTS.map((u, j) => `<span><i style="--d:${j * 55}ms;background-image:url('${u}')"></i></span>`).join('');
        const parts = [...box.querySelectorAll('i')];
        const place = () => {                                           // over the picture exactly (it keeps its place if the page scrolls)
          const r = img.getBoundingClientRect(); let dw = r.width, dh = dw / ar; if (dh > r.height) { dh = r.height; dw = dh * ar; }
          Object.assign(box.style, { left: (r.left + (r.width - dw) / 2) + 'px', top: (r.top + (r.height - dh) / 2) + 'px', width: dw + 'px', height: dh + 'px' });
          parts.forEach(p => { p.style.backgroundSize = `${dw}px ${dh}px`; p.style.backgroundPosition = '0 0'; });
        };
        if (Math.abs(scrollY) > 4) return end();                    // already scrolled down: no arrival to play
        place(); document.body.appendChild(box);
        const yA = scrollY; (function guard() { if (!box.isConnected) return; if (Math.abs(scrollY - yA) > 4) { html.classList.remove('vfx-arr'); box.remove(); busy = false; return; } requestAnimationFrame(guard); })();   // (while the letters still load, too)
        Promise.all(CUTS.map(u => { const i = new Image(); i.src = u; return (i.decode ? i.decode() : Promise.resolve()).catch(() => {}); })).then(() => {
          requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('in')));
          const stop = performance.now() + 1300 + CUTS.length * 55 + 120;
          // the layer sits over the whole page: as soon as the page scrolls (the next section slides over the hero), it
          // hands over to the real logo at once, or it would float over what comes next
          const y0 = scrollY; let done = false;
          const finish = () => { if (done) return; done = true; html.classList.remove('vfx-arr'); requestAnimationFrame(() => { box.remove(); busy = false; }); };
          (function follow() { if (done) return; if (Math.abs(scrollY - y0) > 4 || !isHome() || !box.isConnected) return finish(); place(); if (performance.now() < stop) return requestAnimationFrame(follow); finish(); })();
          setTimeout(finish, 4000);
        });
      })();
    }
    let was = '';
    setInterval(() => { const p = location.pathname; if (p !== was) { was = p; if (isHome() && !(window.VFX_CARD_PAGE || performance.now() - (window.VFX_CARD_T || -1e9) < 900)) run(); } }, 40);
  })();
  // ---------- tablets: the line about me ("Graphiste sportif · Valentin Michaut · Découvrir") sits just above the VAL FX
  // mark, on the left, instead of at the top (computers and phones keep their layout) ----------
  (function heroTablet() {
    const st = document.createElement('style'); st.id = 'vfx-hero-tab'; (document.head || document.documentElement).appendChild(st);
    let last = '';
    function place() {
      const W = innerWidth, home = location.pathname === '/' || location.pathname === '';
      let css = '';
      if (home && W >= 600 && W <= 1024) {
        const hero = [...document.querySelectorAll('#main section[data-framer-name="Hero"]')].find(e => e.offsetHeight > 0);
        const top = hero && hero.querySelector('[data-framer-name="Top"]'), logo = hero && hero.querySelector('[data-framer-name="Place Your Logo Here"]');
        if (top && logo) {
          // the block's real height (its own box can be smaller than what it holds)
          let lo = 1e9, hi = -1e9; top.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0) { lo = Math.min(lo, r.top); hi = Math.max(hi, r.bottom); } });
          const tr = top.getBoundingClientRect(), off = lo < 1e9 ? lo - tr.top : 0, h = lo < 1e9 ? hi - lo : tr.height;
          const y = Math.round(logo.getBoundingClientRect().top - hero.getBoundingClientRect().top - h - off - 26);
          css = `section[data-framer-name="Hero"] [data-framer-name="Top"]{top:${y}px!important;bottom:auto!important;left:24px!important;transform:none!important}`;
        }
      }
      if (css !== last) { st.textContent = last = css; }
    }
    const go = () => setTimeout(() => { place(); setInterval(place, 500); addEventListener('resize', place); }, 600);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  })();
  const T = '/vendor/three/';
  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  const need = async () => {
    const pending = !window.THREE && document.querySelector('script[src*="three.min.js"]');   // the intro may already be loading it
    if (pending) await new Promise(r => { pending.addEventListener('load', r); pending.addEventListener('error', r); setTimeout(r, 6000); });
    if (!window.THREE) await load(T + 'build/three.min.js');
    if (!THREE.RoomEnvironment) await load(T + 'examples/js/environments/RoomEnvironment.js');
  };
  const ready = () => new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const range = (v, a, b) => smooth(clamp((v - a) / (b - a)));
  const easeOutBack = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---------- the section after the hero (inspired by nickho-motorsports.nl) ----------
  // One pinned scene. A big statement fills in word by word while the athletes I worked for drift up on both sides
  // (black & white, in colour under the mouse). The statement then leaves and the ball takes its place in the centre,
  // turning with the scroll, while the clients' logos (in black) keep drifting up the same way. Once the last logo has
  // passed, the ball bursts open into the projects; after a moment to play with it, the black section comes.
  // It replaces the posters, the Pre / Post / Results block, the logo strip and the portfolio block.
  // the page's own title, now the opening of the scene (lines for wide screens / phones)
  // (wide screens, phones) × (English, French)
  const TITLES = {
    en: [['3+ years in the game,', 'sports visual creation,', 'discipline and creative', 'ambition®.'],
      ['3+ years', 'in the game,', 'sports visual', 'creation,', 'discipline and', 'creative', 'ambition®.']],
    fr: [['+3 ans sur le terrain,', 'création de visuels sportifs,', 'discipline et ambition', 'créative®.'],
      ['+3 ans', 'sur le terrain,', 'création de', 'visuels sportifs,', 'discipline et', 'ambition', 'créative®.']] };
  // the window under the title: a wall of my posters moving in columns (in black & white, in colour once open)
  // (WALL, its pictures: at the top of this file)
  const STATEMENT = 'The emotion of the pitch, turned into visuals that clubs, brands and athletes trust. From matchday posters to full campaigns.';
  const PLAYERS = [
    ['Brajan Gruda', 'brajan-gruda.jpg'], ['Holger Rune', 'holger-rune.jpg'], ['Moussa Diaby', 'moussa-diaby.jpg'], ['Castello Lukeba', 'castello-lukeba.webp'],
    ['Odilon Kossounou', 'odilon-kossounou.jpg'], ['Piero Hincapié', 'piero-hincapie.webp'], ['Ridle Baku', 'ridle-baku.webp'], ['Adam Aznou', 'adam-aznou.avif'],
    ['Ryan Babel', 'ryan-babel.avif'], ['Robert Andrich', 'robert-andrich.jpg']];
  // mode: how the logo becomes black. dark = its dark/coloured parts turn black; light = a white logo turns black; key = only its white letters
  const LOGOS = [
    ['rbleipzig.webp', 'dark'], ['bundesliga.svg', 'dark'], ['panam.webp', 'dark'], ['palmsbet.png', 'dark'], ['subway.webp', 'dark'], ['lego.png', 'dark'],
    ['grenoble.webp', 'dark'], ['hyeres.webp', 'dark'], ['sambakonate.png', 'light'], ['michou.jpg', 'key'], ['e.png', 'light'], ['a.png', 'dark']];
  // timeline of the pinned scene (share of its scroll)
  const TL = { fill: [.03, .4], textOut: [.44, .53], ballIn: [.5, .64], blast: .7, close: .64 };
  const HOLD_P = .68;                                                       // where a fast scroll stops: the boosters, all out
  // the opening, in its own share of scroll (OPEN screens) before the scene above; its steps as shares of that stretch
  let OPEN = 1.45, OT = { title: [.04, .28], open: [.2, .66], lift: [.68, 1] };
  const SMALL = () => innerWidth <= 1024;                                  // tablets and phones: shorter, no empty screens
  if (SMALL()) { OPEN = 1.15; OT = { title: [.1, .36], open: [.06, .56], lift: [.6, 1] }; }   // a passage: no pause on the full wall   // (shorter: no empty screens on the way)   // a passage: no pause on the full wall
  // progress of the scene after the opening (0..1), from the story's box
  const sceneP = (r, H) => clamp((-r.top - OPEN * H) / Math.max(1, r.height - H - OPEN * H));   // the logos moved to the About page

  function blackLogo(src, mode) {
    return new Promise(res => {
      const im = new Image(); im.onload = () => {
        const w = im.naturalWidth || 600, h = im.naturalHeight || 600, k = Math.min(1, 900 / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
        const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
        let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
        for (let i = 0; i < px.length; i += 4) {
          const r = px[i], gg = px[i + 1], b = px[i + 2], a = px[i + 3] / 255, lum = (.2126 * r + .7152 * gg + .0722 * b) / 255, sat = (Math.max(r, gg, b) - Math.min(r, gg, b)) / 255;
          const al = mode === 'light' ? a * clamp((lum - .25) / .5) : mode === 'key' ? clamp((lum - .8) / .12) * clamp((.25 - sat) / .15) : a * clamp((.93 - lum) / .45);
          px[i] = px[i + 1] = px[i + 2] = 0; px[i + 3] = Math.round(al * 255);
          if (al > .08) { const j = i / 4, x = j % c.width, y = (j / c.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        g.putImageData(d, 0, 0);
        if (x1 <= x0) return res(null);
        const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;   // trimmed to the logo itself
        o.getContext('2d').drawImage(c, -x0, -y0); res(o.toDataURL());
      };
      im.onerror = () => res(null); im.src = src;
    });
  }

  window.VFXBlackLogo = blackLogo;                                       // the other pages use it too

  function buildStory(services, life) {
    const about = [...document.querySelectorAll('#main [data-framer-name="About"]')].find(e => e.getBoundingClientRect().height > 600)
      || (document.getElementById('vh-list') && document.getElementById('about'));   // the home page written by hand: only the white bar
    if (!about) return null;
    // out: the posters + Pre/Post/Results block (the bar and title above them stay: the hero-to-white transition hangs on them)
    [...about.children].forEach(c => { if (/^(Bottom|Phone)$/.test(c.getAttribute('data-framer-name') || '')) c.style.display = 'none'; });
    const font = getComputedStyle(about.querySelector('h1,h2,h3,p') || about).fontFamily;

    const css = document.createElement('style');
    css.textContent = `
      #vfx-story{position:relative;z-index:1;width:100%;align-self:stretch;flex:none;background:#fff;color:#000;font-family:${font}}
      #vfx-story .vs-stage{position:sticky;top:0;height:100vh;overflow:hidden}
      #vfx-story .vs-bg{position:absolute;left:50%;top:50%;white-space:nowrap;font-weight:1000;text-transform:uppercase;font-size:21vw;line-height:.8;letter-spacing:-.06em;color:#000;opacity:0;pointer-events:none;will-change:transform,opacity}
      #vfx-story .vs-copy{position:absolute;left:50%;top:50%;width:min(720px,40vw);margin:0;text-align:center;will-change:transform,opacity;
        font-weight:500;font-size:clamp(24px,3.2vw,56px);line-height:1.06;letter-spacing:-.045em;transform:translate(-50%,-50%)}
      #vfx-story .vs-copy span{color:#d2d2d2;transition:color .25s linear}
      /* the opening (after wearebulletproof.com, in VAL's way): the title rises line by line over a small film window
         with the VAL mark cut in; the window opens to the whole screen while the mark flies through the camera,
         then the film lifts off like a curtain onto the statement */
      #vfx-story .vs-open{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
      #vfx-story .vs-title{margin:0;text-align:center;font-weight:1000;text-transform:uppercase;line-height:.86;letter-spacing:-.06em}
      #vfx-story .vs-title .ln{display:block;overflow:hidden;padding:.03em .05em .05em;white-space:nowrap}
      #vfx-story .vs-title .in{display:inline-block;will-change:transform}
      #vfx-story .vs-title .ln:first-child{color:#a8a8a8}
      #vfx-story .vs-win{width:min(30vw,460px);aspect-ratio:16/9;margin-top:5vh;visibility:hidden}
      #vfx-story .vs-media{position:absolute;inset:0;z-index:2;overflow:hidden;background:#000;will-change:clip-path;pointer-events:none}
      #vfx-story .vs-wall{position:absolute;left:-1vw;right:-1vw;top:-10vh;bottom:-10vh;display:flex;gap:1.2vw;will-change:transform,filter}
      #vfx-story .vs-wall .col{flex:1;position:relative;overflow:visible}
      #vfx-story .vs-wall .tr{display:flex;flex-direction:column;gap:1.2vw;will-change:transform}
      #vfx-story .vs-wall img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:4px;background:#141414}   /* (a dark card, not a hole, if one is still on its way) */
      /* "keep scrolling": shown on the open wall */
      #vfx-story .vs-cue{position:absolute;left:50%;bottom:calc(5vh + 64px);z-index:3;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;color:#fff;font:500 13px "BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;letter-spacing:-.02em;pointer-events:none;opacity:0;text-shadow:0 2px 14px rgba(0,0,0,.6)}
      #vfx-story .vs-cue i{display:block;width:1px;height:54px;background:rgba(255,255,255,.3);position:relative;overflow:hidden}
      #vfx-story .vs-cue i:after{content:"";position:absolute;left:0;top:0;width:1px;height:45%;background:#fff;animation:vscue 1.6s cubic-bezier(.7,0,.3,1) infinite}
      @keyframes vscue{0%{transform:translateY(-100%)}100%{transform:translateY(230%)}}
      #vfx-story .vs-shade{position:absolute;inset:0;background:#000;pointer-events:none}
      #vfx-story .vs-media .mk{position:absolute;left:0;top:0;transform-origin:50% 50%;will-change:transform,opacity}
      @media (max-width:760px){ #vfx-story .vs-win{width:72vw} }
      /* the athletes drifting up on both sides */
      #vfx-story .vs-item{position:absolute;top:0;left:0;margin:0;will-change:transform;visibility:hidden}
      #vfx-story .vs-player{width:calc(clamp(110px,12.5vw,230px) * var(--s,1))}
      #vfx-story .vs-copy{z-index:3}
      @media (max-width:760px){ #vfx-story .vs-player{width:calc(30vw * var(--s,1))} #vfx-story .vs-player figcaption{font-size:11px;margin-top:6px} }
      #vfx-story .vs-player .ph{overflow:hidden;border-radius:6px;aspect-ratio:4/5}
      #vfx-story .vs-player img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%;filter:grayscale(1) contrast(1.08);
        transition:filter .45s ease,transform .6s cubic-bezier(.2,.7,.2,1)}
      #vfx-story .vs-player:hover img{filter:none;transform:scale(1.04)}
      #vfx-story .vs-player figcaption{margin-top:10px;font-size:13px;font-weight:500;letter-spacing:-.02em;display:flex;justify-content:space-between}
      #vfx-story .vs-player figcaption i{font-style:normal;color:#9a9a9a}
      #vfx-story .vs-logo{width:calc(10vw * var(--s,1));height:calc(7vw * var(--s,1));display:flex;align-items:center;justify-content:center}
      #vfx-story .vs-logo img{max-width:100%;max-height:100%;object-fit:contain}
      @media (min-width:761px) and (max-width:1100px) and (orientation:portrait){ #vfx-story .vs-copy{width:54vw;font-size:4.4vw} }   /* tablets upright */
      @media (max-width:760px){
        #vfx-story .vs-copy{width:62vw;font-size:clamp(22px,6.4vw,34px)}
        #vfx-story .vs-player{width:calc(14vw * var(--s,1))} #vfx-story .vs-player figcaption{font-size:9px;margin-top:4px} #vfx-story .vs-player figcaption i{display:none}
        #vfx-story .vs-logo{width:calc(14vw * var(--s,1));height:calc(10vw * var(--s,1))}
      }`;
    css.id = 'vfx-story-css'; if (!document.getElementById(css.id)) document.head.appendChild(css);

    const story = document.createElement('section'); story.id = 'vfx-story';
    const words = (window.VFXT || (x => x))(STATEMENT).split(' ').map(w => `<span>${w}</span>`).join(' ');
    const players = PLAYERS.map(([n, f], i) => `<figure class="vs-item vs-player"><div class="ph"><img src="${playerSrc(f)}" alt="${n}" draggable="false"></div><figcaption><span>${n}</span><i>(${String(i + 1).padStart(2, '0')})</i></figcaption></figure>`).join('');
    const logos = '';
    const narrowT = document.documentElement.clientWidth < 760, tlines = TITLES[window.VFX_LANG === 'fr' ? 'fr' : 'en'][narrowT ? 1 : 0];   // the language chosen by then (also on the intro)
    const nCol = document.documentElement.clientWidth < 760 ? 3 : 4, per = Math.ceil(WALL.length / nCol);   // every column as full as the others (the last ones borrow from the start), so no hole
    const cols = Array.from({ length: nCol }, (_, c) => { const list = Array.from({ length: per }, (_, k) => WALL[(c * per + k) % WALL.length]); return `<div class="col"><div class="tr">${[...list, ...list].map(u => `<img src="${u}" alt="" decoding="sync" draggable="false">`).join('')}</div></div>`; }).join('');
    const title = `<div class="vs-media"><div class="vs-wall">${cols}</div><div class="vs-shade"></div><div class="vs-cue"><span>${(window.VFXT || (x => x))('Scroll to continue')}</span><i></i></div><img class="mk" src="/scripts/val-logo.png" alt="" draggable="false"></div>
      <div class="vs-open"><h2 class="vs-title">${tlines.map(l => `<span class="ln"><span class="in">${l}</span></span>`).join('')}</h2><div class="vs-win"></div></div>`;
    story.innerHTML = `<div class="vs-stage"><div class="vs-bg">Projects</div>${title}<p class="vs-copy">${words}</p>${players}${logos}</div>`;
    story.style.height = (430 + OPEN * 100) + 'vh';   // room to open the pack and look at the cards
    if (SMALL()) story.style.marginTop = '-22vh';                        // tablets and phones: the title comes right after the bar, no white gap
    // the page's own title (under "(01) (About Us)") is now the scene's opening
    const top = about.querySelector('[data-framer-name="Top"]'); if (top) [...top.children].slice(1).forEach(c => (c.style.display = 'none'));   // (theirs, or ours from nav.js)
    about.after(story);
    // everything between this section and the black one goes (logo strip, portfolio block): the ball shows the projects
    if (services) for (let e = story.nextElementSibling; e && e !== services && !e.contains(services); e = e.nextElementSibling) e.style.display = 'none';

    const logoEls = [...story.querySelectorAll('.vs-logo')];

    const bgw = story.querySelector('.vs-bg');
    const copy = story.querySelector('.vs-copy'), spans = [...copy.querySelectorAll('span')];
    // the opening: title + film window (see the CSS above)
    const tEl = story.querySelector('.vs-title'), tLines = [...tEl.querySelectorAll('.ln')].map(l => l.firstElementChild);
    const stage = story.querySelector('.vs-stage'), win = story.querySelector('.vs-win'), media = story.querySelector('.vs-media'), wall = media.querySelector('.vs-wall'), shade = media.querySelector('.vs-shade'), cue = media.querySelector('.vs-cue'), mark = media.querySelector('.mk');
    const trs = [...wall.querySelectorAll('.tr')];
    const fit = () => { tEl.style.fontSize = '100px'; const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
      const w = Math.max(...tLines.map(t => t.scrollWidth)); tEl.style.fontSize = Math.min(100 * W * .92 / w, H * .4 / tLines.length / .9) + 'px'; };
    fit(); if (document.fonts) document.fonts.ready.then(fit);
    life.listen(window, 'resize', () => { fit(); loopH = 0; });
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let loopH = 0, wallT = 0;
    // one stream of things drifting up on both sides: the players while the statement is there, then the logos around the ball
    // the athletes at three depths: far ones small, pale and slow behind the sentence; near ones big, a little soft and quick,
    // passing in front of it; the others along the sides. Spread over the whole width, several on screen at once
    // (c: where the card's centre runs, as a share of the width; d: its depth, 1 = the sentence's plane)
    const PL = [{ c: .1, d: 1.05 }, { c: .84, d: .72 }, { c: .6, d: 1.45 }, { c: .3, d: .62 }, { c: .9, d: 1.1 }, { c: .16, d: .75 }, { c: .4, d: 1.4 }, { c: .74, d: .6 }, { c: .06, d: 1.2 }, { c: .55, d: .66 }];
    const items = [...story.querySelectorAll('.vs-player'), ...logoEls].map((el, i) => {
      const logo = el.classList.contains('vs-logo'), j = logo ? i - PLAYERS.length : i, n = logo ? LOGOS.length : PLAYERS.length;
      if (!logo) {
        const L = PL[j % PL.length];
        el.style.setProperty('--s', L.d.toFixed(2));
        el.style.zIndex = L.d > 1.3 ? '5' : '1';                           // the near ones in front of the sentence
        if (L.d > 1.3) el.style.filter = 'blur(1.5px)'; else if (L.d < .8) { el.style.opacity = '.55'; el.style.filter = 'blur(.6px)'; }
        return { el, c: L.c, depth: L.d, start: .02 + .3 * j / (n - 1), dur: .3 / Math.pow(L.d, .8) };
      }
      const from = .3, to = .56;
      // the logos: two lanes per side (outer, big / inner, smaller), taking turns
      const lane = [{ side: 'l', x: 3, s: 1.05 }, { side: 'r', x: 19, s: .78 }, { side: 'l', x: 19, s: .78 }, { side: 'r', x: 3, s: 1.05 }][j % 4];
      const size = lane.s * [1, .9, 1.1, .95, 1.05][(j >> 2) % 5];
      el.style.setProperty('--s', size.toFixed(2));
      return { el, side: lane.side, x: lane.x, inner: lane.x > 10, start: from + (to - from) * j / (n - 1), dur: .17 * (lane.x > 10 ? 1.12 : 1) };
    });
    let P = 0;
    function update() {
      const H = document.documentElement.clientHeight, W = document.documentElement.clientWidth, r = story.getBoundingClientRect();
      if (r.bottom < -H || r.top > H * 2) return;
      P = sceneP(r, H);
      const Po = clamp(-r.top / (OPEN * H));                                // progress through the opening
      const enter = clamp((H - r.top) / H);                                 // 0: the scene shows at the bottom, 1: it is pinned
      const sr = stage.getBoundingClientRect(), wr = win.getBoundingClientRect();
      const g = ease(clamp((Po - OT.open[0]) / (OT.open[1] - OT.open[0])));     // the window opens to the whole screen
      const lift = ease(clamp((Po - OT.lift[0]) / (OT.lift[1] - OT.lift[0])));  // then the film lifts off
      // title: lines rise in as the scene comes up, and rise out as the window opens
      tLines.forEach((t, i) => {
        const dl = i / Math.max(1, tLines.length - 1) * (SMALL() ? .18 : .28), ei = SMALL() ? ease(clamp((enter - .02 - dl) / .4)) : ease(clamp((enter - .15 - dl) / .5));
        const eo = ease(clamp((Po - OT.title[0] - i * .012) / (OT.title[1] - OT.title[0] - .08)));
        t.style.transform = `translate3d(0,${((1 - ei) * 112 - eo * 112).toFixed(2)}%,0)`;
      });
      tEl.style.visibility = Po > OT.title[1] + .02 ? 'hidden' : 'visible';
      // the film window: from the box under the title to the whole screen
      const we = ease(clamp((enter - .5) / .45)), sc = .8 + .2 * we;          // it grows in a little after the title
      const bx = wr.left - sr.left, by = wr.top - sr.top, bw = wr.width, bh = wr.height;
      const x0 = bx + bw * (1 - sc) / 2, y0 = by + bh * (1 - sc) / 2, x1 = sr.width - (bx + bw) + bw * (1 - sc) / 2, y1 = sr.height - (by + bh) + bh * (1 - sc) / 2;
      const it = y0 * (1 - g), il = x0 * (1 - g), ir = x1 * (1 - g), ib = y1 * (1 - g) + lift * sr.height;
      const shown = we > .001 && lift < 1;
      media.style.visibility = shown ? 'visible' : 'hidden';
      if (shown) {
        media.style.clipPath = `inset(${it.toFixed(1)}px ${ir.toFixed(1)}px ${ib.toFixed(1)}px ${il.toFixed(1)}px round ${(window.VFX_LITE ? 0 : 12 * (1 - g)).toFixed(1)}px)`;
        media.style.opacity = Math.min(1, we * 1.5).toFixed(3);
        // the columns run up and down in turn, a little faster while scrolling; grey in the window, colour once open
        wallT = Po * 520;                                                   // they move only with the scroll
        if (!loopH) loopH = trs[0].scrollHeight / 2;
        if (loopH) trs.forEach((t, c) => { const v = (((wallT * (1 + (c % 3) * .18) + c * 137) % loopH) + loopH) % loopH; t.style.transform = `translate3d(0,${(c % 2 ? v - loopH : -v).toFixed(1)}px,0)`; });
        wall.style.transform = `translate3d(0,${(-lift * 12).toFixed(2)}%,0) scale(${(1.18 - .18 * g).toFixed(4)})`;
        wall.style.filter = g < .999 && !window.VFX_LITE ? `grayscale(${(1 - g).toFixed(3)})` : '';
        shade.style.opacity = ((window.VFX_LITE ? .5 : .38) * (1 - g)).toFixed(3);
        cue.style.opacity = (ease(clamp((g - .6) / .4)) * (1 - ease(clamp(lift / .35)))).toFixed(3);   // once the wall is open, until the curtain goes
        // the mark: in the middle of the window, then it grows through the camera
        const mh = bh * sc * .58, mw = mh * 512 / 474, cx = (bx + bw / 2) * (1 - g) + sr.width / 2 * g, cy = (by + bh / 2) * (1 - g) + sr.height / 2 * g;
        const ms = 1 + Math.pow(g, 2.4) * 18;
        mark.style.width = mw.toFixed(1) + 'px';
        mark.style.transform = `translate3d(${(cx - mw / 2).toFixed(1)}px,${(cy - mh / 2).toFixed(1)}px,0) scale(${ms.toFixed(3)})`;
        mark.style.opacity = (1 - ease(clamp((g - .45) / .45))).toFixed(3);
      }
      const f = clamp((P - TL.fill[0]) / (TL.fill[1] - TL.fill[0]));
      spans.forEach((sp, i) => { const on = f * spans.length * 1.05 - i; sp.style.color = on >= 1 ? '#000' : on > 0 ? '#7a7a7a' : '#d2d2d2'; });
      const cin = ease(clamp((Po - OT.lift[0] - .05) / (1 - OT.lift[0] - .05)));             // the statement, behind the parting lines
      // "PROJECTS", faint, behind the pack as it comes
      const bk = range(P, TL.ballIn[0] - .05, TL.ballIn[1] + .02);
      bgw.style.opacity = (.075 * bk).toFixed(3);
      bgw.style.transform = `translate(-50%,-50%) scale(${(1.18 - .18 * bk).toFixed(4)})`;
      bgw.style.letterSpacing = `${(-.02 - .04 * bk).toFixed(4)}em`;
      const out = range(P, TL.textOut[0], TL.textOut[1]);
      copy.style.opacity = (cin * (1 - out)).toFixed(3);
      copy.style.filter = cin < .99 && !window.VFX_LITE ? `blur(${((1 - cin) * 10).toFixed(1)}px)` : '';
      copy.style.transform = `translate(-50%, calc(-50% - ${(out * 12).toFixed(2)}vh)) scale(${(.86 + .14 * cin).toFixed(4)})`;
      items.forEach(it => {
        const t = (P - it.start) / it.dur, w = it.el.offsetWidth, h = it.el.offsetHeight;
        const y = H * 1.04 - t * (H * 1.08 + h);
        let x;
        if (it.c != null) x = Math.min(W - w * .7, Math.max(-w * .3, it.c * W - w / 2));   // athletes: may be cut a little by the edges
        else { const gx = W < 760 ? W * (it.inner ? .015 : .03) : W * it.x / 100; x = it.side === 'l' ? gx : W - w - gx; }
        const on = t > -.02 && t < 1.02;
        it.el.style.visibility = on ? 'visible' : 'hidden';
        if (on) it.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      });
    }
    life.listen(window, 'scroll', update, { passive: true }); life.listen(window, 'resize', update);
    (function loop() { if (!life.on) return; update(); requestAnimationFrame(loop); })();
    return story;
  }

  // The home page can be left and come back to without a reload (the site moves between pages in place): everything
  // below is mounted when the home page is on screen and taken down when it is not.
  function init() {
    const life = { on: true, offs: [], listen(t, ev, f, o) { t.addEventListener(ev, f, o); this.offs.push(() => t.removeEventListener(ev, f, o)); } };
    // ---------- page elements (looked up again if the site re-renders them) ----------
    const find = () => {
      const all = [...document.querySelectorAll('#main [data-framer-name]')];
      const big = name => all.find(e => e.getAttribute('data-framer-name') === name && e.getBoundingClientRect().height > 1000);
      const portfolio = big('Portfolio'), services = big('Services');
      return { portfolio, services, after: services && services.nextElementSibling };
    };
    // the home page written by hand has no Framer sections: its projects are listed in the page itself (#vh-list)
    const list = document.getElementById('vh-list');
    let el = list ? { portfolio: null, services: null, after: null } : find();
    if (!list && (!el.portfolio || !el.services)) return null;
    const prepare = () => {
      const cards = el.portfolio && el.portfolio.querySelector('[data-framer-name="Middle"]');
      if (cards) cards.style.visibility = 'hidden';                          // the pack shows the projects instead
      // the page sections sit at z-index 1; everything from the white section after the services goes one level up
      for (let e = el.after; e; e = e.nextElementSibling) { const cs = getComputedStyle(e); if (cs.position === 'static') e.style.position = 'relative'; if (cs.zIndex === 'auto' || +cs.zIndex < 2) e.style.zIndex = '2'; }
    };
    const img = (e, name) => { const i = (name && e.querySelector(`[data-framer-name="${name}"] img`)) || e.querySelector('img'); if (!i || !i.getAttribute('src')) return null; const u = new URL(i.getAttribute('src'), location.href); u.search = '?scale-down-to=1024'; return u.href; };
    const abs = u => (u ? new URL(u, location.href).href : null);
    let projects;
    if (list) projects = [...list.querySelectorAll('li[data-href]')].map(li => Object.assign({ href: abs(li.dataset.href), title: li.dataset.title || '', sub: li.dataset.sub || '', bg: abs(li.dataset.bg), hover: abs(li.dataset.hover) }, li.hasAttribute('data-all') ? { all: true } : {}));
    else {
      projects = [...el.portfolio.querySelectorAll('[data-framer-name="Project"]')].map(e => {
        const a = e.closest('a') || e.querySelector('a'), t = [...e.querySelectorAll('p,h1,h2,h3,h4,h5,h6')].map(x => x.textContent.trim()).filter(Boolean);
        const [name, sub] = (t[0] || '').split(/\s+-\s+/);
        return { href: a && a.href, title: name || '', sub: sub || t[1] || '', bg: img(e, 'BG Image'), hover: img(e, 'Inner Image') };
      }).filter(p => p.href && p.bg);
      const all = [...el.portfolio.querySelectorAll('a')].find(a => /work\/portfolio\/?$/.test(a.getAttribute('href') || ''));
      if (all) projects.push({ href: all.href, title: 'See all', sub: (all.textContent.match(/\(\d+\)/) || [''])[0] + ' projects', bg: img(all), hover: null, all: true });
      prepare();
    }
    const story = buildStory(el.services, life);
    if (!story) return null;
    // everything after the ball scene (tail.js): the ball then descends through its new black services section
    const tail = window.VFXTail ? window.VFXTail.build(story, life, { projects, blackLogo, font: getComputedStyle(story).fontFamily }) : null;
    if (tail) el = { portfolio: el.portfolio, services: tail.services, after: tail.after };

    // ---------- the projects pack (booster.js): it takes the statement's place in the scene, and is opened by hand ----------
    const stage = story.querySelector('.vs-stage');
    const bhost = document.createElement('div'); bhost.className = 'vs-booster';
    bhost.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none;visibility:hidden';
    stage.appendChild(bhost);
    // a small title over the ring: what to do here, and that the page goes on below
    const pickT = document.createElement('div'); pickT.className = 'vs-pick';
    pickT.innerHTML = '<b>Pick a project</b><span>Scroll to discover what comes next</span>';
    pickT.style.cssText = 'position:absolute;left:50%;top:13vh;transform:translate(-50%,8px);z-index:5;display:flex;flex-direction:column;align-items:center;gap:6px;color:#fff;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1);font-family:inherit';
    pickT.firstElementChild.style.cssText = 'font-size:clamp(15px,1.25vw,20px);font-weight:600;letter-spacing:-.03em;line-height:1';
    pickT.lastElementChild.style.cssText = 'font-size:12px;font-weight:500;letter-spacing:-.01em;color:rgba(255,255,255,.5)';
    stage.appendChild(pickT);
    let pickOn = false;
    let booster = null, dead = false;
    if (window.VFXBooster) window.VFXWall().then(() => window.VFXQuiet ? window.VFXQuiet(4000) : 0).then(() => dead ? new Promise(() => {}) : window.VFXBooster.mount(bhost, { projects, go: h => (window.VFXGo || (u => (location.href = u)))(h) }))   // (after the wall's visuals)
      .then(b => { if (dead) b.destroy(); else booster = b; }).catch(e => console.warn('booster', e));
    // into a project from a booster, then back (the browser's arrow): the boosters again, not the top of the page
    const keepSpot = () => { if (booster && /^(opening|leaving|page)$/.test(booster.state())) try { sessionStorage.setItem('vfx-ret', JSON.stringify({ rel: scrollY - (story.getBoundingClientRect().top + scrollY), t: Date.now() })); } catch (e) {} };
    addEventListener('pagehide', keepSpot); life.offs.push(() => removeEventListener('pagehide', keepSpot));
    try {
      const r = JSON.parse(sessionStorage.getItem('vfx-ret') || 'null'), nv = performance.getEntriesByType('navigation')[0];
      sessionStorage.removeItem('vfx-ret');
      if (r && Date.now() - r.t < 36e5 && nv && nv.type === 'back_forward') {
        const to = () => story.getBoundingClientRect().top + scrollY + r.rel;
        const jump = () => { if (window.VFXLenis) window.VFXLenis.scrollTo(to(), { immediate: true, force: true }); else scrollTo(0, to()); };
        setTimeout(jump, 120); setTimeout(jump, 700);                     // (once more when the page above has settled)
      }
    } catch (e) {}
    (function frame() {
      if (!life.on) return;
      requestAnimationFrame(frame);
      if (!booster) return;
      const H = document.documentElement.clientHeight, sc = story.getBoundingClientRect(), P = sceneP(sc, H);
      const grow = sc.top > 0 ? 0 : range(P, TL.ballIn[0], TL.ballIn[1]), on = grow > .01 && sc.bottom > 0;
      bhost.style.visibility = on ? 'visible' : 'hidden'; bhost.style.pointerEvents = on ? 'auto' : 'none';
      booster.set({ grow: on ? grow : 0, active: grow > .9 });
      const st = booster.state(), show = on && grow > .85 && (st === 'idle' || st === 'choose');
      if (show !== pickOn) { pickOn = show; pickT.style.opacity = show ? '1' : '0'; pickT.style.transform = show ? 'translate(-50%,0)' : 'translate(-50%,8px)'; }
      if (P < TL.ballIn[0] - .04) booster.reset();                           // scrolled back up: sealed again, ready to open
    })();

    // a fast scroll stops on the boosters (nav.js): the ring, fully out, at the middle of its passage
    const unhold = window.VFXHold ? window.VFXHold(() => { const r = story.getBoundingClientRect(), H = document.documentElement.clientHeight; return r.top + scrollY + OPEN * H + HOLD_P * Math.max(1, r.height - H - OPEN * H); }) : () => {};
    const unmount = () => {
      unhold();
      life.on = false; life.offs.forEach(f => f());
      dead = true; if (booster) booster.destroy();
      if (story) story.remove();
      if (tail) tail.remove();
    };
    unmount.alive = () => story.isConnected && (!el.services || el.services.isConnected);
    return unmount;
  }

  // mount on the home page, unmount elsewhere; checked a few times a second (page changes happen without a reload)
  let mounted = null;
  function route() {
    if (window.VFX_CARD_PAGE) return;                                    // a project opened through its card: still the home page underneath
    const home = location.pathname === '/' || location.pathname === '';
    if (mounted && (!home || !mounted.alive())) { mounted(); mounted = null; }
    if (!mounted && home && !window.VFX_INTRO_PENDING) { try { mounted = init(); } catch (e) { mounted = null; } }   // after the intro: it films a copy of the page
  }
  Promise.all([need(), ready()]).then(() => { route(); setInterval(route, 200); }).catch(() => {});
})();
