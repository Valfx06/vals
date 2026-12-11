/* VAL FX "Projects" page (/work/portfolio): everything it shows below its white top is built here (the page itself,
   work/portfolio.html, only gives the place, #vp-root, and the list of project pages, #vp-list). The footer stays; in between, after landonorris.com/off-track, in VAL's way:
   1. A giant PROJECTS across the page, in the home page's title type, its letters rising in; a line
      of facts; a big visual overlapping the title; a short text; my clients' logos running by (faster while the page
      moves).
   2. A statement in big letters that fills in word by word as it crosses the screen (no pause). The visual of the opening travels
      down with the scroll and lands, smaller, over the middle of the statement, flicking through my visuals all the way.
   3. The projects pack (booster.js, as on the home page): torn open by hand, one card per project.
   4. "All Projects", then the projects as vertical bands side by side: the hovered one opens on its picture and
      its name (on a phone they are stacked and the one in the middle of the screen opens). Six per row, more rows after.
   Everything opens the projects through the site's navigation. */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = n => String(n).padStart(2, '0');
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;

  // my clients, as on the About page (how each logo is turned black: see VFXBlackLogo in site3d.js)
  const LOGOS = [['rbleipzig.webp', 'dark'], ['bundesliga.svg', 'dark'], ['panam.webp', 'dark'], ['palmsbet.png', 'dark'], ['subway.webp', 'dark'], ['lego.png', 'dark'],
    ['grenoble.webp', 'dark'], ['hyeres.webp', 'dark'], ['sambakonate.png', 'light'], ['michou.jpg', 'key'], ['e.png', 'light'], ['a.png', 'dark']];
  // my selection of visuals (the home page's wall)
  const WALL = [6, 10, 1, 21, 16, 2, 8, 17, 3, 9, 5, 13, 14, 11, 20, 15, 12, 19, 4, 7, 18].map(i => `/assets/wall/w${pad2(i)}.jpg`);
  // the statement: [words, serif?]
  const STATEMENT = [['Designing the', 0], ['matchdays, telling', 1], ['the stories. Bringing', 0], ['every club to life,', 1], ['post after post.', 0]];
  const STATEMENT_FR = [['Mettre en images', 0], ['les matchs, raconter', 1], ['les histoires. Faire vivre', 0], ['chaque club,', 1], ['post après post.', 0]];
  const T = s => (window.VFXT ? window.VFXT(s) : s);                       // French / English (lang.js)

  function css(font) {
    if (document.getElementById('vp-css')) return;

    const s = document.createElement('style'); s.id = 'vp-css';
    s.textContent = `
      section[data-framer-name="Work"] [data-framer-name="Mobile Black"],section[data-framer-name="Work"] [data-framer-name="Black"]{display:none!important}   /* the "(01) (Projects) © 2026" bar at the top: not needed */
      .vp{position:relative;z-index:2;width:100%;align-self:stretch;flex:none;font-family:${font};letter-spacing:-.03em;background:#fff;color:#000}   /* above the hero, which stays stuck behind */
      .vp a{color:inherit;text-decoration:none}
      .vp .se{color:#b4b4b4}   /* the second voice: the site's typeface and weights, in grey (as the home page's titles) */
      .vp .eye{font-size:max(11px,.8vw);font-weight:500;letter-spacing:.08em;text-transform:uppercase}

      /* ---- 1. the opening ---- */
      .ot{position:relative;padding:13vh 2.4vw 0}
      .ot-title{margin:0;display:inline-flex;align-items:baseline;white-space:nowrap;line-height:.78;text-transform:uppercase;font-size:20vw}
      .ot-title .sa{font-weight:1000;letter-spacing:-.035em}
      .ot-title .se{font-weight:1000;letter-spacing:-.06em}
      .ot-title{transform-origin:left top}   /* stretched up, so it is as tall as a poster title */
      .ot-title .l{display:inline-block;overflow:hidden;padding:.04em 0 .02em;margin-bottom:-.02em}
      .ot-title .l i{display:inline-block;font-style:normal;transform:translateY(110%);transition:transform 1.3s cubic-bezier(.2,.8,.2,1) var(--d)}
      .ot.in .ot-title .l i{transform:none}
      .ot-facts{display:flex;justify-content:space-between;width:min(44vw,720px);margin-top:1.6vh;font-size:max(11px,.85vw);font-weight:500;text-transform:uppercase;letter-spacing:.03em;opacity:0;transform:translateY(10px);transition:opacity 1s ease .6s,transform 1s cubic-bezier(.2,.8,.2,1) .6s}
            .ot.in .ot-facts{opacity:1;transform:none}
      .ot-img{position:absolute;right:2.4vw;width:min(36vw,560px);aspect-ratio:4/5;visibility:hidden}   /* where the visual starts */
      .ot-tv{position:fixed;left:0;top:0;z-index:3;overflow:hidden;border-radius:4px;pointer-events:none;will-change:transform;clip-path:inset(100% 0 0 0);transition:clip-path 1.5s cubic-bezier(.7,0,.2,1) .35s}
      .ot-tv.in{clip-path:inset(0)}
      .ot-tv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;visibility:hidden}
      .ot-tv img.on{visibility:visible}
      .ot-body{position:relative;z-index:1;width:min(44vw,720px);margin-top:9vh;opacity:0;transform:translateY(24px);transition:opacity 1s ease .8s,transform 1.2s cubic-bezier(.2,.8,.2,1) .8s}
      .ot.in .ot-body{opacity:1;transform:none}
      .ot-lead{margin:0;font-weight:500;font-size:clamp(20px,2.1vw,40px);line-height:1.08;letter-spacing:-.04em}
      .ot-lead .se{color:#a3a3a3}
      .ot-small{margin:13vh 0 0 30%;width:min(15vw,240px);font-size:max(12px,.85vw);font-weight:500;line-height:1.3;letter-spacing:-.01em}
      /* the logos are white and drawn in difference: black on the page, in negative over the visual going down */
      .ot-logos{position:relative;z-index:5;margin:7vh -2.4vw 0;mix-blend-mode:difference;padding:3.4vh 0;overflow:hidden;opacity:0;transition:opacity 1.2s ease 1s;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
      .ot.in .ot-logos{opacity:1}
      .ot-run{display:flex;align-items:center;width:max-content;will-change:transform}
      .ot-run span{display:flex;align-items:center;justify-content:center;height:max(30px,2.6vw);padding:0 3.2vw}
      .ot-run img{height:100%;width:auto;max-width:9vw;object-fit:contain;filter:invert(1)}

      /* ---- 2. the statement ---- */
      .ot-st{position:relative}
      .ot-st .stg{position:relative;height:100vh;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center}
      .ot-st .eye{position:absolute;top:16vh;left:50%;transform:translateX(-50%);display:flex;gap:.8em;align-items:center;opacity:.55;white-space:nowrap}
      .ot-st p{position:relative;z-index:1;margin:0;max-width:min(1250px,88vw);text-align:center;font-weight:1000;text-transform:uppercase;font-size:clamp(36px,6.2vw,124px);line-height:.9;letter-spacing:-.055em}
      .ot-st p .w{color:#e1e1e1;transition:color .35s ease}
      .ot-st p .w.on{color:#000}
      .ot-st p .se .w.on{color:#9f9f9f}
      .ot-st p .se{letter-spacing:-.065em}
      .ot-slot{position:absolute;left:50%;top:50%;width:clamp(130px,13vw,250px);aspect-ratio:4/5;transform:translate(-50%,-50%);visibility:hidden}   /* where the visual lands */

      /* ---- 4. All Projects: the bands ---- */
      .bx{position:relative;height:260vh;background:#000}
      .bx-pin{position:sticky;top:0;height:100vh;min-height:560px;overflow:hidden}
      .bx-host{position:absolute;inset:0}
      .bx-eye{position:absolute;left:2.4vw;right:2.4vw;top:12vh;z-index:2;color:#fff;display:flex;justify-content:space-between;font-size:max(11px,.8vw);font-weight:500;opacity:.45;text-transform:uppercase;letter-spacing:.05em;pointer-events:none}
      .st{padding:6vh 2.4vw 20vh;background:#000;color:#fff}   /* black, straight on from the pack */
      .st-head{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:4vh}
      .st-h2{margin:0;text-transform:uppercase;font-size:clamp(40px,6vw,120px);line-height:.86}
      .st-h2 .ln{display:block;overflow:hidden;padding-bottom:.04em}
      .st-h2 .ln i{display:inline-block;font-style:normal;transform:translateY(110%);transition:transform 1.2s cubic-bezier(.2,.8,.2,1) var(--d,0s)}
      .st-h2.seen .ln i{transform:none}
      .st-h2 .sa{font-weight:1000;letter-spacing:-.06em}
      .st-head>span{font-size:max(11px,.8vw);font-weight:500;opacity:.45;text-transform:uppercase;letter-spacing:.05em}
      .st-row{display:flex;gap:6px;height:78vh;margin-top:6px}
      .st-b{position:relative;flex:1 1 0;min-width:0;overflow:hidden;border-radius:6px;background:#111;transition:flex-grow .9s cubic-bezier(.7,0,.2,1);clip-path:inset(100% 0 0 0)}
      .st-b.seen{clip-path:inset(0);transition:flex-grow .9s cubic-bezier(.7,0,.2,1),clip-path 1.1s cubic-bezier(.7,0,.2,1) calc(var(--i,0) * 90ms)}
      .st-b.open{flex-grow:5.5}
      .st-b img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) brightness(.75);transform:scale(1.15);transition:filter .9s ease,transform 1.4s cubic-bezier(.2,.8,.2,1)}
      .st-b.open img{filter:none;transform:none}
      .st-b:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.6));pointer-events:none}
      .st-v{position:absolute;left:50%;bottom:2.2vh;transform:translateX(-50%) rotate(180deg);writing-mode:vertical-rl;color:#fff;z-index:2;display:flex;gap:1.2em;align-items:center;font-size:max(12px,1vw);font-weight:600;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;transition:opacity .4s ease}
      .st-b.open .st-v{opacity:0}
      .st-o{position:absolute;left:2vw;right:2vw;bottom:3.2vh;z-index:2;color:#fff;display:grid;grid-template-columns:1fr auto;align-items:end;gap:1vw;opacity:0;transform:translateY(20px);transition:opacity .4s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
      .st-b.open .st-o{opacity:1;transform:none;transition-delay:.35s}
      .st-o small{display:block;font-size:max(11px,.8vw);font-weight:500;text-transform:uppercase;letter-spacing:.05em;opacity:.75;margin-bottom:.6em}
      .st-o b{display:block;font-weight:1000;text-transform:uppercase;font-size:max(30px,4.6vw);line-height:.95;letter-spacing:-.055em}
      .st-o em{font-style:normal;background:#fff;color:#000;border-radius:999px;padding:.55em 1em;font-size:max(11px,.85vw);font-weight:600;text-transform:uppercase;letter-spacing:.03em;white-space:nowrap}

      /* ---- 4. the collection: every project's card, laid out like a binder ---- */
      .cl{position:relative;background:#000;color:#fff;padding:16vh 2.4vw 24vh}
      .cl-eye{display:flex;gap:2.2em;font-size:max(11px,.8vw);font-weight:500;opacity:.45;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2.6vh}
      .cl-head{display:flex;justify-content:space-between;align-items:flex-end;gap:4vw;margin-bottom:9vh}
      .cl-h2{margin:0;text-transform:uppercase;font-size:clamp(56px,10vw,200px);line-height:.84}
      .cl-h2 .ln{display:block;overflow:hidden;padding-bottom:.04em}
      .cl-h2 .ln i{display:inline-block;font-style:normal;transform:translateY(110%);transition:transform 1.2s cubic-bezier(.2,.8,.2,1) var(--d,0s)}
      .cl.seen .cl-h2 .ln i{transform:none}
      .cl-h2 .sa{font-weight:1000;letter-spacing:-.06em}
      .cl-side{max-width:330px;font-size:max(13px,1vw);line-height:1.35;color:rgba(255,255,255,.55);letter-spacing:-.02em}
      .cl-side b{display:block;color:#fff;font-weight:600;margin-bottom:.8em;text-transform:uppercase;letter-spacing:.05em;font-size:max(11px,.8vw)}
      .cl-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8vh 3.4vw;perspective:1600px;max-width:min(1180px,74vw);margin:0 auto}
      .cl-it{position:relative;cursor:pointer;opacity:0;transform:translateY(80px) rotateX(14deg);transition:opacity 1s ease calc(var(--i) * 110ms),transform 1.2s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 110ms)}
      .cl-it.seen{opacity:1;transform:none}
      .cl-top{display:flex;justify-content:space-between;gap:8px;white-space:nowrap;overflow:hidden;font-size:max(11px,.75vw);font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:1.6vh}
      .cl-c{position:relative;aspect-ratio:720/1008;border-radius:5.2%/3.7%;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.8,.2,1),box-shadow .6s ease;box-shadow:0 34px 70px -20px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.06);will-change:transform}
      .cl-c img{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;display:block;object-fit:cover}
      .cl-c .h{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;mix-blend-mode:screen;
        background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.05) 46%,rgba(255,255,255,.16) 49.6%,rgba(255,255,255,.22) 50%,rgba(255,255,255,.16) 50.4%,rgba(255,255,255,.05) 54%,rgba(255,255,255,0) 60%);background-size:300% 300%;background-position:var(--hx,50%) var(--hy,50%)}
      .cl-c .g{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.1),rgba(255,255,255,0) 38%)}
      .cl-it:hover .cl-c .h,.cl-it:hover .cl-c .g{opacity:1}
      .cl-c:after{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;opacity:0;transition:opacity .45s ease;z-index:3;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.95),rgba(255,255,255,0) 32%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}.cl-it:hover .cl-c:after{opacity:1}
      .cl-it:hover .cl-c{box-shadow:0 50px 90px -24px rgba(0,0,0,.95),0 0 0 1px rgba(255,255,255,.14),0 0 60px rgba(255,255,255,.08)}
      .cl-soon{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);background:rgba(0,0,0,.72);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:.55em 1.1em;font-size:max(10px,.7vw);font-weight:700;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
      .cl-meta{display:flex;justify-content:space-between;align-items:baseline;gap:1em;margin-top:2.4vh}
      .cl-meta b{font-weight:900;text-transform:uppercase;font-size:max(17px,1.35vw);white-space:nowrap;letter-spacing:-.045em;line-height:.95}
      .cl-meta span{font-size:max(11px,.75vw);color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:.06em;white-space:nowrap}
      .cl-dim{position:fixed;inset:0;z-index:2147483590;background:#000;opacity:0;transition:opacity .6s ease;pointer-events:none}
      .cl-dim.on{opacity:.88;pointer-events:auto;cursor:pointer}
      .cl-fly{position:fixed;z-index:2147483600;pointer-events:none;transform-style:preserve-3d}
      .cl-fly .f,.cl-fly .b{position:absolute;inset:0;border-radius:5.2%/3.7%;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
      .cl-fly .f img{width:100%;height:100%;display:block}
      .cl-fly .b{background:#000;transform:rotateY(180deg);box-shadow:0 0 0 1px rgba(255,255,255,.14),0 40px 90px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8em;color:#fff;text-align:center;padding:10%}
      .cl-fly .b small{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;opacity:.55}
      .cl-fly .b strong{font-weight:1000;text-transform:uppercase;font-size:clamp(22px,2.4vw,40px);line-height:.9;letter-spacing:-.05em}
      .cl-fly .b em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.3em;text-transform:uppercase}
      @media (max-width:600px){ .cl-top span+span{display:none} }   /* phones: the number only, the edition is on the card */
      @media (max-width:820px){
        .cl{padding:12vh 4vw 18vh} .cl-head{flex-direction:column;align-items:flex-start;margin-bottom:6vh} .cl-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6vh 4vw;max-width:none}
        .cl-meta{flex-direction:column;gap:.4em} .cl-meta b{white-space:normal} .cl-meta span{white-space:normal;line-height:1.3}
      }
      @media (max-width:820px){
        .ot{padding:12vh 4vw 0}
        .ot-facts{width:auto}
        .ot-img{position:relative;right:auto;top:auto!important;width:100%;margin-top:4vh}
        .ot-body{width:auto;margin-top:5vh}
        .ot-small{margin:3vh 0 0 0;width:70%}
        .ot-logos{margin:6vh -4vw 0}
        .ot-run span{height:26px;padding:0 6vw} .ot-run img{max-width:22vw}
        .ot-slot{width:30vw}
        .st{padding:6vh 4vw 16vh}
        .st-row{flex-direction:column;height:auto}
        .st-b{flex:none;height:13vh;transition:height .9s cubic-bezier(.7,0,.2,1)}
        .st-b.seen{transition:height .9s cubic-bezier(.7,0,.2,1),clip-path 1.1s cubic-bezier(.7,0,.2,1) calc(var(--i,0) * 90ms)}
        .st-b.open{height:62vh}
        .st-v{writing-mode:horizontal-tb;transform:translateY(-50%);left:4vw;bottom:auto;top:50%}
      }`;
    document.head.appendChild(s);
  }

  // ---------- 1. the opening ----------
  function buildOpening(projects) {
    const el = document.createElement('div'); el.className = 'ot';
    const letters = (w, cls, d0) => [...w].map((c, j) => `<span class="l ${cls}"><i style="--d:${(d0 + j) * 55}ms">${c}</i></span>`).join('');
    el.innerHTML = `<h2 class="ot-title" aria-label="${T('Projects')}">${letters(T('Projects'), 'sa', 0)}</h2>
      <div class="ot-facts"><span>Valentin Michaut</span><span>(${pad2(window.VFXBooster && window.VFXBooster.PROJ ? window.VFXBooster.PROJ.filter(P => !P.soon).length : projects.length)}) projects</span></div>
      <div class="ot-img"></div>
      <div class="ot-body"><p class="ot-lead">Social media rebrands, matchday visuals and campaigns for clubs, leagues and athletes, <span class="se">built on sports industry know-how and tailored to every brief.</span></p>
        <p class="ot-small">Over four years of experience in the sports industry, now at the service of your projects.</p></div>
      <div class="ot-logos"><div class="ot-run"></div></div>`;
    const title = el.querySelector('.ot-title'), img = el.querySelector('.ot-img'), run = el.querySelector('.ot-run');
    // the title across the whole width
    function fit() {
      title.style.fontSize = '100px';
      const w = title.scrollWidth, avail = el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft);
      title.style.fontSize = (100 * avail / Math.max(1, w)).toFixed(2) + 'px';
      img.style.top = (title.offsetTop + title.offsetHeight * .7) + 'px';
      // the logos run below the visual (on a phone the visual is in the flow already)
    }
    // the logos: two copies running by, black (as on the About page)
    const cells = LOGOS.map((l, i) => `<span data-l="${i}"><img src="/logos/clients/${l[0]}" alt="" draggable="false" style="filter:grayscale(1) brightness(0) invert(1);opacity:.6"></span>`).join('');
    run.innerHTML = cells + cells;
    const bl = window.VFXBlackLogo;
    if (bl) LOGOS.forEach(([f, m], i) => bl('/logos/clients/' + f, m).then(u => { if (u) run.querySelectorAll(`[data-l="${i}"]`).forEach(c => (c.innerHTML = `<img src="${u}" alt="" draggable="false">`)); }));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: .12 });
    io.observe(el);
    let x = 0, lastY = scrollY, last = performance.now(), boost = 0, dir = 1;
    return {
      el, fit, frame(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        const dy = scrollY - lastY; lastY = scrollY;
        if (dy) dir = dy < 0 ? -1 : 1;
        boost = lerp(boost, Math.min(30, Math.abs(dy)), .1);
        const half = run.scrollWidth / 2;
        x -= (55 + boost * 26) * dt * dir;                       // they run with the page, faster when it moves
        if (half > 0) { x %= half; if (x > 0) x -= half; }
        run.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }, slot: img, destroy() { io.disconnect(); }
    };
  }

  // ---------- 2. the statement ----------
  function buildStatement() {
    const el = document.createElement('div'); el.className = 'ot-st';
    let n = 0;
    const ST = window.VFX_LANG === 'fr' ? STATEMENT_FR : STATEMENT;
    const words = ST.map(([t, serif]) => `<span${serif ? ' class="se"' : ''}>${t.split(' ').map(w => `<span class="w" data-n="${n++}">${esc(w)}</span>`).join(' ')}</span>`).join(' ');
    el.innerHTML = `<div class="stg"><div class="eye"><span>VAL FX</span><span>—</span><span>Matchday after matchday</span></div><p>${words}</p><div class="ot-slot"></div></div>`;
    const ws = [...el.querySelectorAll('.w')];
    const progress = () => { const r = el.getBoundingClientRect(), H = innerHeight; return clamp((H * .15 - r.top) / (H * .75)); };   // it is not pinned: grey when the visual lands, filled as it scrolls on
    return {
      el, slot: el.querySelector('.ot-slot'), progress, frame() {
        const r = el.getBoundingClientRect(), H = innerHeight;
        if (r.bottom < 0 || r.top > H) return;
        // the words fill in one after the other
        const k = progress() * ws.length;
        ws.forEach((w, i) => w.classList.toggle('on', i < k));
      }
    };
  }

  // ---------- 3. the projects pack (booster.js, same as on the home page): torn open by hand, one card per project ----------
  function buildPack(projects, ctx) {
    const el = document.createElement('div'); el.className = 'bx';
    el.innerHTML = `<div class="bx-pin"><div class="bx-eye"><span>(${pad2(window.VFXBooster && window.VFXBooster.PROJ ? window.VFXBooster.PROJ.length : projects.length)}) ${T('Project cards')}</span><span>Open the pack</span></div><div class="bx-host"></div></div>`;
    const host = el.querySelector('.bx-host');
    let pack = null, dead = false;
    if (window.VFXBooster) window.VFXBooster.mount(host, { projects, go: ctx.go }).then(b => { if (dead) b.destroy(); else pack = b; }).catch(e => console.warn('pack', e));
    // a fast scroll stops here (nav.js): the ring centred on the screen
    const unhold = window.VFXHold ? window.VFXHold(() => el.getBoundingClientRect().top + scrollY) : () => {};
    return {
      el, frame() {
        if (!pack) return;
        const r = el.getBoundingClientRect(), H = innerHeight, pr = el.firstElementChild.getBoundingClientRect();
        pack.set({ grow: smooth01(clamp(Math.min((H - pr.top) / (H * .8), pr.bottom / (H * .8)))), active: pr.top < H * .5 && pr.bottom > H * .5, scroll: -r.top / H });   // in from below, held while scrolled through (the scroll turns the ring), out at the top
      }, inst: () => pack, destroy() { dead = true; unhold(); if (pack) pack.destroy(); }
    };
  }
  const smooth01 = t => t * t * (3 - 2 * t);
  // the Projects page shows no boosters: the pack is mounted out of sight, only to draw the collection's cards
  function hiddenPack(projects, ctx) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-10px;top:0;width:8px;height:8px;overflow:hidden;opacity:0;pointer-events:none;visibility:hidden';
    host.setAttribute('aria-hidden', 'true');
    let pack = null, dead = false;
    if (window.VFXBooster) window.VFXBooster.mount(host, { projects, go: ctx.go }).then(b => { if (dead) b.destroy(); else { pack = b; b.set({ grow: 0, active: false }); } }).catch(e => console.warn('pack', e));
    return { el: host, frame() {}, inst: () => pack, destroy() { dead = true; if (pack) pack.destroy(); } };
  }

  // ---------- 4. The Collection: every project as its card (the same card as in its booster). A card clicked turns
  // round several times, stops on its white back as it grows to fill the window, and the project comes up out of the white ----------
  function buildCollection(ctx, getPack) {
    const el = document.createElement('div'); el.className = 'cl';
    el.innerHTML = `<div class="cl-eye"><span>VAL FX</span><span>Series 01</span><span class="cl-count"></span></div>
      <div class="cl-head"><h2 class="cl-h2" aria-label="${T('The')} ${T('Collection')}"><span class="ln sa"><i>${T('The')}</i></span><span class="ln sa"><i style="--d:.12s">${T('Collection')}</i></span></h2></div>
      <div class="cl-grid"></div>`;
    const grid = el.querySelector('.cl-grid');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    let items = [], dead = false, busy = false;
    (function wait() {                                                     // the cards are drawn by the booster: once it is there, ask it for them
      if (dead) return;
      const p = getPack(); if (!p || !p.faces) return setTimeout(wait, 300);
      p.faces().then(list => { if (!dead) fillGrid(list); }).catch(e => console.warn('collection', e));
    })();
    function fillGrid(list) {
      el.querySelector('.cl-count').textContent = `(${pad2(list.length)}) ${T('cards')}`;
      grid.innerHTML = list.map((d, i) => `<div class="cl-it" style="--i:${i % 3}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(d.client)}">
        <div class="cl-c"><img src="${d.img}" alt="${esc(d.title)}" draggable="false"><i class="g"></i><i class="h"></i>${d.soon ? '<span class="cl-soon">Coming soon</span>' : ''}</div></div>`).join('');
      items = [...grid.querySelectorAll('.cl-it')];
      items.forEach((it, i) => {
        io.observe(it);
        const c = it.querySelector('.cl-c');
        ctx.listen(it, 'mousemove', e => {                                   // it leans to the cursor, the light runs over it
          if (!fine() || busy) return;
          const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.transform = `rotateY(${((x - .5) * 22).toFixed(2)}deg) rotateX(${((.5 - y) * 18).toFixed(2)}deg) translateZ(30px)`;
          c.style.setProperty('--hx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--hy', (y * 100).toFixed(1) + '%');
          c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        });
        ctx.listen(it, 'mouseleave', () => { c.style.transform = ''; });
        ctx.listen(it, 'click', () => open(it, list[i]));
        ctx.listen(it, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(it, list[i]); } });
      });
    }
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function open(it, d) {
      if (busy) return; busy = true;
      const c = it.querySelector('.cl-c'); c.style.transition = 'none'; c.style.transform = '';
      const r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const dim = document.createElement('div'); dim.className = 'cl-dim'; document.body.appendChild(dim); requestAnimationFrame(() => dim.classList.add('on'));
      const fly = document.createElement('div'); fly.className = 'cl-fly';
      Object.assign(fly.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      fly.innerHTML = `<div class="f"><img src="${d.img}" alt=""></div><div class="b">${d.soon ? `<small>${esc(d.client)}</small><strong>${esc(d.title)}</strong><em>Coming soon</em>` : ''}</div>`;
      document.body.appendChild(fly); c.style.visibility = 'hidden';
      const dx = W / 2 - (r.left + r.width / 2), dy = H / 2 - (r.top + r.height / 2);
      const big = Math.min(H * .66 / r.height, W * .8 / r.width), cover = Math.max(W / r.width, H / r.height) * 1.12;
      const T = d.soon ? 1.9 : 1.6, turns = 3, t0 = performance.now();   // (quicker: less time on the black back)
      let done = false;
      const close = () => {                                                // (a card still to come: back into its place)
        dim.classList.remove('on'); fly.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), opacity .5s ease .2s'; fly.style.transform = 'perspective(1800px) translate3d(0,0,0) rotateY(0deg) scale(1)';
        setTimeout(() => { fly.remove(); dim.remove(); c.style.visibility = ''; c.style.transition = ''; busy = false; }, 760);
      };
      (function step(now) {
        if (done) return;
        const t = (now - t0) / 1000, sp = Math.min(1, t / T), es = 1 - Math.pow(1 - sp, 3);
        const mv = ease(Math.min(1, t / .9)), z = d.soon ? 0 : ease(Math.max(0, Math.min(1, (t - T * .48) / (T * .52))));
        const sc = z > 0 ? big + (cover - big) * z : 1 + (big - 1) * mv;
        fly.style.transform = `perspective(1800px) translate3d(${(dx * mv).toFixed(1)}px,${(dy * mv).toFixed(1)}px,0) rotateY(${(180 * turns * es).toFixed(2)}deg) rotateX(${(Math.sin(Math.PI * es) * 9 * (1 - z)).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        if (sp < 1) return requestAnimationFrame(step);
        done = true;
        if (d.soon) { dim.addEventListener('click', close, { once: true }); setTimeout(() => { if (fly.isConnected && !fly.dataset.closed) { fly.dataset.closed = 1; } }, 0); return; }
        if (window.VFXBooster && window.VFXBooster.enterWhite) window.VFXBooster.enterWhite(d.href, ctx.go); else ctx.go(d.href);
        setTimeout(() => { fly.remove(); dim.remove(); c.style.visibility = ''; c.style.transition = ''; busy = false; }, 1400);
      })(performance.now());
    }
    return { el, frame() {}, destroy() { dead = true; io.disconnect(); } };
  }

  // ---------- 4. All Projects ----------
  function buildStrips(projects, ctx) {
    const N = projects.length, PER = 6, groups = [];
    for (let i = 0; i < N; i += PER) groups.push(projects.slice(i, i + PER).map((p, j) => [p, i + j]));
    const el = document.createElement('div'); el.className = 'st';
    el.innerHTML = `<div class="st-head"><h2 class="st-h2" aria-label="All Projects"><span class="ln sa"><i>All</i></span><span class="ln se"><i style="--d:.12s">Projects</i></span></h2><span>${fine() ? 'Hover to open' : 'Scroll to open'}</span></div>
      ${groups.map(g => `<div class="st-row">${g.map(([p, i], j) => `<a class="st-b${j ? '' : ' open'}" href="${p.href}" data-i="${i}" style="--i:${j}"><img src="${p.bg}" alt="${esc(p.name)}" draggable="false" loading="lazy">
        <span class="st-v"><b>${pad2(i + 1)}</b><span>${esc(p.name)}</span></span>
        <span class="st-o"><span><small>${pad2(i + 1)} — ${esc(p.cat || p.sub)}</small><b>${esc(p.name)}</b></span><em>View project ↗</em></span></a>`).join('')}</div>`).join('')}`;
    const bs = [...el.querySelectorAll('.st-b')];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    bs.forEach(b => io.observe(b)); io.observe(el.querySelector('.st-h2'));
    const open = b => [...b.parentNode.children].forEach(x => x.classList.toggle('open', x === b));
    bs.forEach(b => {
      ctx.listen(b, 'mouseenter', () => { if (fine()) open(b); });
      ctx.listen(b, 'click', e => { e.preventDefault(); if (b.classList.contains('open')) ctx.go(b.getAttribute('href')); else open(b); });
    });
    return {
      el, frame() {
        if (fine()) return;
        const H = innerHeight; let best = null, bd = 1e9;
        bs.forEach(b => { const r = b.getBoundingClientRect(), d = Math.abs(r.top + Math.min(r.height, H * .3) / 2 - H * .4); if (d < bd) { bd = d; best = b; } });
        if (best && !best.classList.contains('open')) bs.forEach(x => x.classList.toggle('open', x === best));
      }, destroy() { io.disconnect(); }
    };
  }

  function mount() {
    // the page written by hand (work/portfolio.html) gives the place to fill (#vp-root) and the list of the project pages
    // (#vp-list). The old Framer page (in case a browser still has it) gives them in its "Work" part, whose words change
    const root = document.getElementById('vp-root');
    let hero = null, work = null, projects;
    if (root) {
      projects = [...document.querySelectorAll('#vp-list [data-href]')].map(e => ({ href: e.dataset.href, name: e.textContent.trim(), sub: e.dataset.sub || '', cat: e.dataset.cat || '', bg: e.dataset.bg ? new URL(e.dataset.bg, location.href).href : '' }));
    } else {
      const all = [...document.querySelectorAll('#main section')].filter(e => e.offsetHeight > 0);
      hero = all.find(e => e.getAttribute('data-framer-name') === 'Hero'); work = all.find(e => e.getAttribute('data-framer-name') === 'Work');
      if (!hero || !work) return null;
      const img = (e, name) => { const i = e.querySelector(`[data-framer-name="${name}"] img`) || e.querySelector('img'); if (!i || !i.getAttribute('src')) return ''; const u = new URL(i.getAttribute('src'), location.href); u.search = '?scale-down-to=2048'; return u.href; };
      projects = [...work.querySelectorAll('a')].filter(a => /portfolio\//.test(a.getAttribute('href') || '')).map(a => {
        const t = [...a.querySelectorAll('p,h1,h2,h3,h4,h5,h6')].map(x => x.textContent.trim()).filter(Boolean);
        const main = t.find(x => !/^\(\d+\)$/.test(x) && !/©/.test(x)) || a.textContent || '';   // (their cards start with a number)
        const [name, sub] = main.split(/\s+-\s+/);
        return { href: a.getAttribute('href'), name: (name || '').trim(), sub: (sub || '').trim(), cat: t.find(x => x !== main && !/^\(\d+\)$/.test(x) && !/©/.test(x)) || '', bg: img(a, 'BG Image') };
      }).filter((p, i, arr) => p.href && arr.findIndex(q => q.href === p.href) === i);
    }
    if (!projects.length) return null;
    const N = window.VFXBooster && window.VFXBooster.PROJ ? window.VFXBooster.PROJ.filter(P => !P.soon).length : projects.length;   // every project card, not only the site's own list
    const offs = [], ctx = {
      listen(t, ev, f, o) { t.addEventListener(ev, f, o); offs.push(() => t.removeEventListener(ev, f, o)); },
      go: href => (window.VFXGo || (h => (location.href = h)))(href)
    };
    css(getComputedStyle(root || work.querySelector('p,h1,h2,h3') || work).fontFamily);

    // the page's own words: "Projects" (the portfolio is the whole site), and the real number of projects
    const renamed = [];
    const rename = () => [hero, work].filter(Boolean).forEach(part => {
      const tw = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const v = n.nodeValue, nv = v.replace(/\bPortfolio\b/g, 'Projects').replace(/^\(0?7\)$/, `(${pad2(N)})`);
        if (nv !== v) { renamed.push([n, v]); n.nodeValue = nv; }
      }
    });
    rename();

    const sec = document.createElement('section'); sec.id = 'vp-proj'; sec.className = 'vp';
    const parts = [buildOpening(projects), buildStatement(), hiddenPack(projects, ctx)];
    parts.push(buildCollection(ctx, () => parts[2].inst()));
    parts.forEach(p => sec.appendChild(p.el));

    const hidden = []; let heroWas = '';
    if (root) root.append(sec);
    else {
      // in the page: the section after the hero stays (the hero's transition hangs on it), white, only its grid goes
      [...work.children].forEach(c => { if (c.getAttribute('data-framer-name') === 'Container') c.style.display = 'none'; });
      work.after(sec);
      heroWas = hero.style.display; hero.style.display = 'none';      // no photo header: the page opens on its white part
      [...document.querySelectorAll('#main section')].forEach(e => { if (e === hero || hero.contains(e) || e === work || work.contains(e) || e.closest('footer') || e === sec || sec.contains(e)) return; e.style.display = 'none'; hidden.push(e); });
    }

    // the visual that travels from the opening to the middle of the statement, where it flicks through my visuals
    const tv = document.createElement('div'); tv.className = 'ot-tv';
    tv.innerHTML = WALL.map((u, i) => `<img src="${u}" alt="" draggable="false"${i ? '' : ' class="on"'}>`).join('');
    sec.appendChild(tv);
    const tvImgs = [...tv.children], eio = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    let shown = 0;
    function travel() {
      const H = innerHeight, a = parts[0].slot.getBoundingClientRect(), b = parts[1].slot.getBoundingClientRect();
      const y = scrollY, y0 = a.top + y - H * .12, y1 = parts[1].el.getBoundingClientRect().top + y;   // from: the visual near the top of the screen; to: the statement filling the screen (then it scrolls on with it)
      const t = eio(clamp((y - y0) / Math.max(1, y1 - y0))), p = parts[1].progress();
      const x = lerp(a.left, b.left, t), top = lerp(a.top, b.top, t), w = lerp(a.width, b.width, t), h = lerp(a.height, b.height, t);
      tv.style.width = w.toFixed(1) + 'px'; tv.style.height = h.toFixed(1) + 'px';
      tv.style.transform = `translate3d(${x.toFixed(1)}px,${top.toFixed(1)}px,0)`;
      tv.style.visibility = (t === 0 && a.top > H * 1.5) || (t >= 1 && b.bottom < -20) ? 'hidden' : 'visible';
      tv.classList.toggle('in', parts[0].el.classList.contains('in'));
      const i = y > y0 ? Math.floor((y - y0) / (H * .17)) % tvImgs.length : 0;   // it flicks through the visuals as the page scrolls, from the moment it leaves
      if (i !== shown) { tvImgs[shown].classList.remove('on'); tvImgs[i].classList.add('on'); shown = i; }
    }

    const fit = () => parts[0].fit();
    fit(); ctx.listen(window, 'resize', fit);
    if (document.fonts) document.fonts.ready.then(() => on && fit());
    const t1 = setTimeout(fit, 600), t2 = setTimeout(fit, 1600);         // (the serif arrives from the web)

    let on = true;
    function frame(now) {
      if (!on) return; requestAnimationFrame(frame);
      const r = sec.getBoundingClientRect(), H = innerHeight;
      if (r.bottom < -H || r.top > 2 * H) return;
      parts.forEach(p => p.frame(now));
      travel();
    }
    requestAnimationFrame(frame);

    const un = () => {
      if (hero) hero.style.display = heroWas; on = false; clearTimeout(t1); clearTimeout(t2); offs.forEach(f => f()); parts.forEach(p => p.destroy && p.destroy()); sec.remove();
      if (work) [...work.children].forEach(c => (c.style.display = '')); hidden.forEach(e => (e.style.display = ''));
      renamed.forEach(([n, v]) => { if (n.isConnected) n.nodeValue = v; });
    };
    un.alive = () => sec.isConnected && (root || hero).isConnected;
    un.rename = rename;
    return un;
  }

  let mounted = null;
  function route() {
    const here = /^\/work\/portfolio\/?$/.test(location.pathname);
    if (mounted && (!here || !mounted.alive())) { mounted(); mounted = null; }
    if (!mounted && here) { try { mounted = mount(); } catch (e) { console.warn('projects', e); mounted = null; } }
    else if (mounted) mounted.rename();                  // the site may write its own words again
  }
  // into a project from the collection, then back (the browser's arrow): the collection again, where it was left
  addEventListener('pagehide', () => { if (/^\/work\/portfolio\/?$/.test(location.pathname)) try { sessionStorage.setItem('vfx-ret-pf', JSON.stringify({ y: scrollY, t: Date.now() })); } catch (e) {} });
  const backSpot = () => {
    let r = null; try { r = JSON.parse(sessionStorage.getItem('vfx-ret-pf') || 'null'); sessionStorage.removeItem('vfx-ret-pf'); } catch (e) {}
    const nv = performance.getEntriesByType('navigation')[0];
    if (!r || Date.now() - r.t > 36e5 || !nv || nv.type !== 'back_forward' || r.y < 50) return;
    const t0 = performance.now();
    (function jump() {                                                    // the cards come in after the page: once the page is long enough, it goes there
      const max = document.documentElement.scrollHeight - innerHeight, y = Math.min(r.y, max);
      if (window.VFXLenis) { window.VFXLenis.resize(); window.VFXLenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y);   // (the smooth scrolling learns the new length first, or it stops short)
      if ((max < r.y || Math.abs(scrollY - y) > 2) && performance.now() - t0 < 3000) setTimeout(jump, 150);
    })();
  };
  const start = () => { route(); setInterval(route, 150); if (/^\/work\/portfolio\/?$/.test(location.pathname)) setTimeout(backSpot, 200); };
  // once the site's React has taken the page over (changing it earlier makes React rebuild the whole page); the page
  // written by hand has no React: it starts as soon as it is loaded
  const wait = document.getElementById('vp-root') ? 0 : 600;
  if (document.readyState === 'complete') setTimeout(start, wait); else addEventListener('load', () => setTimeout(start, wait), { once: true });
})();
