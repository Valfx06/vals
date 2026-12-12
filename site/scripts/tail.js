/* VAL FX home page: everything after the ball scene, rebuilt (prototype).
   Services (black) → reviews as 3D cards (white) → "360° of Impact": a black & white planet with the places I worked
   for and my visuals orbiting it (black) → stats (white) → FAQ (white) → "Let's work together" (black).
   site3d.js calls VFXTail.build() when it mounts the home page; the original Framer sections are hidden, the footer
   stays. Black & white, BDO Grotesk, the site's "(0X) · Name · © 2026" bars and diagonal transitions. */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const range = (v, a, b) => smooth(clamp((v - a) / (b - a)));
  const lerp = (a, b, t) => a + (b - a) * t;

  const SERVICES = [
    { n: '01', t: 'Digital content', d: 'Matchday posters, campaign visuals and social media posts.', tags: ['Matchday', 'Social media', 'Ads', 'Motion'] },
    { n: '02', t: 'Identity & branding', d: 'Logos, colour systems and templates: one visual language on every platform.', tags: ['Rebranding', 'Templates', 'Art direction'] },
    { n: '03', t: 'Custom projects', d: 'Print, merch, programs, and creative support for clubs and agencies.', tags: ['Print', 'Merch', 'Freelance support'] }];
  const REVIEWS = [
    { who: 'RB Leipzig', what: 'Bundesliga', logo: ['rbleipzig.webp', 'dark'], project: 'rbleipzig', q: 'We really love the visuals, they look wonderful. Strong, polished and perfectly executed, with nothing to correct.' },
    { who: 'Panam All Starz', what: 'Kings League', logo: ['panam.webp', 'dark'], project: 'panamallstarz', q: 'An incredible creative direction. A level of quality usually seen at the highest level, with a real impact on the club’s image.' },
    { who: 'Palms Bet', what: 'Sports betting', logo: ['palmsbet.png', 'dark'], project: 'palmsbet', q: 'Absolutely marvellous. A fresh, original approach that truly elevated our brand.' }];
  // countries I worked for: [lat, lon, name]
  const PLACES = [[46.6, 2.4, 'France'], [51.2, 10.4, 'Germany'], [47.6, 14.1, 'Austria'], [46.8, 8.2, 'Switzerland'], [42.8, 12.5, 'Italy'], [52.2, 5.5, 'Netherlands'],
    [52.1, 19.4, 'Poland'], [42.7, 25.5, 'Bulgaria'], [39.1, 22.0, 'Greece'], [39.0, 35.2, 'Turkey'], [24.0, 45.0, 'Saudi Arabia'], [24.4, 54.4, 'United Arab Emirates'],
    [7.5, -5.5, 'Ivory Coast'], [39.6, -8.0, 'Portugal'], [52.5, -1.5, 'England'], [-34.6, -64.0, 'Argentina'], [39.8, -98.6, 'United States']];
  const STATS = [['6.41M', 'Impressions', 'on social media'], ['10.6K', 'Followers', 'on all platforms'], ['1000+', 'Creative hours', 'logged'], ['220+', 'Projects', 'delivered']];
  // TO CONFIRM: the original answers are not in the published page
  const FAQ = [
    ['Do you only work in football?', 'Football is my core, but I work across sports and creators too: tennis, Kings League, YouTube.'],
    ['Are you available at all times, being based in France?', 'I work remotely with clubs and brands across Europe and beyond. Time zones and matchday deadlines are part of the job.'],
    ['How fast can you deliver a project?', 'It depends on the scope: a matchday visual moves fast, a full identity takes a few weeks. You get a clear timeline before we start.'],
    ['Can you manage a full campaign from concept to delivery?', 'Yes: concept, art direction, visuals for every format and delivery files.'],
    ['How can I contact you?', 'Through the contact page or by email at valfxmail@icloud.com.']];

  function css(font) {
    if (document.getElementById('vt-css')) return;
    const s = document.createElement('style'); s.id = 'vt-css';
    s.textContent = `
      .vt{position:relative;width:100%;align-self:stretch;flex:none;font-family:${font};letter-spacing:-.03em;overflow-x:clip;overflow-y:visible}
      .vt.edge{z-index:2}
      .vt.dark{background:#000;color:#fff} .vt.light{background:#fff;color:#000}
      .vt .bar{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:500;padding:100px 2.4vw 0;position:relative;z-index:2}   /* below the fixed top bar */
      .vt .bar:before{content:"";position:absolute;left:2.4vw;right:2.4vw;top:84px;height:1px;background:currentColor;opacity:.2}
      .vt .bar span:first-child:before{content:"◆ ";font-size:10px}
      .vt .big{font-weight:1000;text-transform:uppercase;line-height:.86;letter-spacing:-.055em;margin:0}
      .vt .mask{display:block;overflow:hidden;padding-bottom:.06em} .vt .mask>span{display:inline-block;will-change:transform}
      /* services */
      #vt-services{padding:14vh 0 32vh}   /* room for the slanted cuts before and after */
      #vt-services .head{padding:10vh 2.4vw 7vh;font-size:clamp(54px,11.5vw,210px)}
      #vt-services .row{position:relative;display:grid;grid-template-columns:7vw 1fr auto;align-items:center;gap:2vw;padding:3.4vh 2.4vw;border-top:1px solid rgba(255,255,255,.18);cursor:pointer;overflow:hidden}
      #vt-services .row:last-child{border-bottom:1px solid rgba(255,255,255,.18)}
      #vt-services .row{isolation:isolate}
      #vt-services .row:before{content:"";position:absolute;left:0;right:0;top:-1px;bottom:-1px;background:#fff;transform:translate3d(0,101%,0);transition:transform .55s cubic-bezier(.7,0,.2,1);z-index:0;backface-visibility:hidden}
      #vt-services .row>*{position:relative;z-index:1;transition:color .35s ease,transform .55s cubic-bezier(.2,.8,.2,1)}
      #vt-services .row .n{font-size:13px;opacity:.6}
      #vt-services .row .t{font-weight:1000;text-transform:uppercase;font-size:clamp(30px,5.6vw,104px);line-height:.9;letter-spacing:-.05em}
      #vt-services .row .d{grid-column:2/4;max-width:46ch;font-size:clamp(14px,1.15vw,19px);line-height:1.25;opacity:0;transform:translateY(8px);transition:opacity .4s ease,transform .55s cubic-bezier(.2,.8,.2,1);margin:1.4vh 0 0}   /* its room is kept: hovering never moves the page */
      #vt-services .row .tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:26vw}
      #vt-services .row .tags i{font-style:normal;font-size:12px;border:1px solid currentColor;border-radius:999px;padding:5px 10px;opacity:.75}
      #vt-services .row.on:before{transform:translate3d(0,0,0)}
      #vt-services .row.on>*{color:#000} #vt-services .row.on .t{transform:translateX(1.5vw)}
      #vt-services .row.on .d{opacity:.8;transform:none}
      /* the white version (About page): black lines, the hovered row fills in black */
      #vt-services.light .row{border-top-color:rgba(0,0,0,.14)} #vt-services.light .row:last-child{border-bottom-color:rgba(0,0,0,.14)}
      #vt-services.light .row:before{background:#000} #vt-services.light .row.on>*{color:#fff}
      /* reviews */
      #vt-reviews .stage{position:sticky;top:0;height:100vh;overflow:hidden;perspective:1400px}
      #vt-reviews .bgtxt{position:absolute;left:0;white-space:nowrap;font-weight:1000;text-transform:uppercase;font-size:clamp(80px,17vw,320px);line-height:.85;letter-spacing:-.06em;will-change:transform;color:#000}
      #vt-reviews .bgtxt.b{color:transparent;-webkit-text-stroke:1.5px #000}
      /* review cards: the same cards as the offers and the projects (a chrome, pearl white or onyx frame around a dark card) */
      #vt-reviews .card{position:absolute;left:50%;top:50%;width:min(27vw,46vh);aspect-ratio:720/1008;will-change:transform;cursor:pointer;container-type:inline-size;text-decoration:none}
      #vt-reviews .face{position:absolute;inset:0;border-radius:5.2%/3.7%;overflow:hidden;background:var(--frame);padding:1.7cqw;box-sizing:border-box;box-shadow:0 0 0 1px rgba(0,0,0,.1),0 40px 90px -24px rgba(0,0,0,.6)}
      #vt-reviews .rv-in{position:relative;height:100%;border-radius:4.2cqw;overflow:hidden;background:var(--bg);display:flex;flex-direction:column;padding:6cqw 6cqw 4.4cqw;box-sizing:border-box;color:#fff}
      #vt-reviews .rv-in .big{position:absolute;right:-2cqw;top:8cqw;font-weight:1000;font-size:70cqw;line-height:.8;color:transparent;-webkit-text-stroke:1px var(--line);pointer-events:none;font-family:Georgia,serif}
      #vt-reviews .rv-top{display:flex;justify-content:space-between;align-items:center;position:relative}
      #vt-reviews .rv-top>img{height:6.4cqw;width:auto}
      #vt-reviews .rv-pill{font-weight:800;font-size:3.1cqw;border:1px solid var(--line);border-radius:99px;padding:1.2cqw 3cqw;color:var(--num);background:rgba(0,0,0,.4)}
      #vt-reviews .lg{margin-top:9cqw;height:15cqw;position:relative} #vt-reviews .lg img{height:100%;width:auto;max-width:55%;object-fit:contain}
      #vt-reviews .rv-kick{margin-top:5cqw;font-size:2.6cqw;font-weight:700;letter-spacing:.5cqw;color:var(--accent);position:relative;text-transform:uppercase}
      #vt-reviews .rv-in q{display:block;margin-top:2.6cqw;font-size:6.2cqw;line-height:1.08;letter-spacing:-.035em;font-weight:600;quotes:"“" "”";position:relative}
      #vt-reviews .rv-panel{margin-top:auto;position:relative;border:1px solid var(--line);border-radius:3.4cqw;background:var(--panel);padding:3.6cqw 4cqw;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
      #vt-reviews .rv-panel .r{display:flex;justify-content:space-between;align-items:center;gap:2cqw;font-size:2.3cqw;font-weight:700;letter-spacing:.35cqw;text-transform:uppercase}
      #vt-reviews .rv-panel .tg{border:1px solid var(--line);border-radius:99px;padding:1cqw 2.6cqw;background:rgba(255,255,255,.06)}
      #vt-reviews .rv-panel .ed{color:var(--accent)}
      #vt-reviews .rv-panel b{display:block;margin-top:2.6cqw;font-size:4.6cqw;font-weight:900;letter-spacing:-.03em;text-transform:uppercase}
      #vt-reviews .glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;mix-blend-mode:screen;
        background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.05) 46%,rgba(255,255,255,.16) 49.6%,rgba(255,255,255,.22) 50%,rgba(255,255,255,.16) 50.4%,rgba(255,255,255,.05) 54%,rgba(255,255,255,0) 60%);background-size:300% 300%;background-position:var(--gx,50%) var(--gy,50%)}
      #vt-reviews .card:hover .glare{opacity:1}
      #vt-reviews .face:after{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;opacity:0;transition:opacity .45s ease;z-index:3;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.95),rgba(255,255,255,0) 32%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}#vt-reviews .card:hover .face:after{opacity:1}
      #vt-reviews .f-silver{--frame:linear-gradient(135deg,#fbfbfb,#9a9a9a 22%,#fff 42%,#6f6f6f 58%,#e8e8e8 78%,#8a8a8a);--bg:radial-gradient(120% 80% at 80% 0%,#2b2f38,#0b0c10 60%,#050506);--line:rgba(255,255,255,.22);--accent:rgba(255,255,255,.78);--num:#fff;--panel:rgba(8,9,12,.66)}
      #vt-reviews .f-white{--frame:linear-gradient(135deg,#fff,#d9d9d9 22%,#fff 44%,#bdbdbd 60%,#f4f4f4 80%,#cfcfcf);--bg:radial-gradient(120% 80% at 80% 0%,#26272b,#0a0a0c 60%,#040405);--line:rgba(255,255,255,.2);--accent:rgba(255,255,255,.75);--soft:rgba(255,255,255,.6);--num:#fff;--panel:rgba(6,6,8,.7)}
      #vt-reviews .f-black{--frame:linear-gradient(135deg,#55575d,#0a0a0b 25%,#8a8c92 45%,#0b0b0c 60%,#3a3b40 80%,#0d0d0e);--bg:radial-gradient(120% 80% at 80% 0%,#1c1c1f,#060607 60%,#000);--line:rgba(255,255,255,.16);--accent:rgba(255,255,255,.72);--num:#fff;--panel:rgba(0,0,0,.78)}
      /* diagonal into the black: same cut as the site's other transitions */
      .vt .cut{position:absolute;left:-5%;right:-5%;top:calc(100% + 16vh);height:150vh;background:#000;transform-origin:left top;will-change:transform;z-index:4;pointer-events:none}
      /* 360 */
      #vt-impact .stage{position:sticky;top:0;height:100vh;overflow:hidden}
      #vt-impact canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
      #vt-impact .country{position:absolute;right:2.4vw;bottom:7vh;z-index:2;text-align:right;pointer-events:none}
      #vt-impact .country small{display:block;font-size:13px;font-weight:500;opacity:.55;margin-bottom:8px}
      #vt-impact .country .nm{display:block;overflow:hidden;height:1.02em;font-weight:1000;text-transform:uppercase;font-size:clamp(24px,2.6vw,46px);line-height:1;letter-spacing:-.05em}
      #vt-impact .country .nm span{display:block;transition:transform .6s cubic-bezier(.2,.8,.2,1),opacity .4s ease}
      #vt-impact .country .nm.out span{transform:translateY(-105%);opacity:0}
      #vt-impact .country .nm.in span{transform:translateY(105%);opacity:0;transition:none}
      #vt-impact .ttl .big .ch{display:inline-block;will-change:transform,opacity,filter}
      #vt-impact .ttl{position:absolute;left:2.4vw;bottom:7vh;z-index:2;pointer-events:none}
      #vt-impact .ttl .big{font-size:clamp(40px,6.2vw,118px);line-height:.9}
      #vt-impact .ttl p{max-width:34ch;font-size:clamp(14px,1.1vw,18px);line-height:1.25;opacity:.7;margin:2vh 0 0}
      /* stats */
      #vt-stats .grid{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #e6e6e6;margin:8vh 2.4vw 0}
      #vt-stats .st{padding:3vh 1.2vw 5vh;border-right:1px solid #e6e6e6;position:relative}
      #vt-stats .st:last-child{border-right:0}
      #vt-stats .num{font-weight:1000;font-size:clamp(46px,6.6vw,124px);letter-spacing:-.06em;line-height:.9;display:flex;overflow:hidden}
      #vt-stats .num span{display:inline-block;will-change:transform}
      #vt-stats .lbl{margin-top:2vh;font-size:14px;font-weight:500} #vt-stats .lbl i{display:block;font-style:normal;color:#9a9a9a}
      #vt-stats .line{position:absolute;left:0;top:-1px;height:2px;background:#000;width:0}
      /* faq */
      #vt-faq{display:grid;grid-template-columns:1fr 1.25fr;gap:4vw;padding:12vh 2.4vw 28vh}
      #vt-faq .big{font-size:clamp(48px,7.5vw,140px);position:sticky;top:12vh;align-self:start}
      #vt-faq .q{border-top:1px solid #e6e6e6;cursor:pointer}
      #vt-faq .q:last-child{border-bottom:1px solid #e6e6e6}
      #vt-faq .q h4{margin:0;display:flex;justify-content:space-between;gap:20px;align-items:center;padding:2.6vh 0;font-size:clamp(17px,1.6vw,26px);font-weight:500;letter-spacing:-.03em;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
      #vt-faq .q:hover h4{transform:translateX(8px)}
      #vt-faq .q h4 i{flex:none;width:28px;height:28px;border-radius:50%;border:1px solid #000;position:relative;transition:background .3s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
      #vt-faq .q h4 i:before,#vt-faq .q h4 i:after{content:"";position:absolute;left:50%;top:50%;width:11px;height:1.5px;background:currentColor;transform:translate(-50%,-50%)}
      #vt-faq .q h4 i:after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .4s ease}
      #vt-faq .q.on h4 i{background:#000;color:#fff;transform:rotate(180deg)} #vt-faq .q.on h4 i:after{transform:translate(-50%,-50%) rotate(0)}
      #vt-faq .a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.2,.8,.2,1)}
      #vt-faq .q.on .a{grid-template-rows:1fr}
      #vt-faq .a p{overflow:hidden;margin:0;color:#6a6a6a;font-size:clamp(15px,1.15vw,19px);line-height:1.3;max-width:52ch}
      #vt-faq .q.on .a p{padding-bottom:2.6vh}
      /* call to action */
      #vt-cta{overflow:visible!important;min-height:100vh;padding-top:18vh!important;padding-bottom:32vh!important;display:flex;flex-direction:column;justify-content:center;padding:10vh 2.4vw;cursor:none}
      #vt-cta .big{font-size:clamp(56px,13.5vw,260px);display:flex;flex-wrap:wrap;column-gap:.25em}
      #vt-cta .big .w{display:flex}
      #vt-cta .big .l{display:inline-block;will-change:transform;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      #vt-cta .row{display:flex;justify-content:space-between;align-items:flex-end;margin-top:6vh;font-size:14px;font-weight:500;gap:20px;flex-wrap:wrap}
      #vt-cta .row a{color:#fff}
      #vt-cta .blob{position:absolute;left:0;top:0;width:92px;height:92px;font-size:12px!important;line-height:1.15;border-radius:50%;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;text-align:center;font-size:14px;font-weight:500;pointer-events:none;transform:translate(-50%,-50%) scale(0);transition:transform .35s cubic-bezier(.2,.8,.2,1);z-index:3}
      #vt-cta.in .blob{transform:translate(-50%,-50%) scale(1)}
      @media (max-width:820px){
        #vt-impact .country{top:120px;transform:none;right:4vw}
        #vt-impact .ttl{bottom:8vh;right:4vw}
        #vt-services .row{grid-template-columns:1fr;gap:8px}
        #vt-services .row .tags{justify-content:flex-start;max-width:none}
        #vt-services .row .d{grid-column:1;opacity:.75;transform:none;margin-top:4px}
        #vt-reviews .card{width:min(72vw,46vh)}
        #vt-stats .grid{grid-template-columns:1fr 1fr} #vt-stats .st:nth-child(2){border-right:0} #vt-stats .st:nth-child(-n+2){border-bottom:1px solid #e6e6e6}
        #vt-faq{grid-template-columns:1fr} #vt-faq .big{position:static}
        #vt-cta{cursor:auto} #vt-cta .blob{position:relative;left:auto!important;top:auto!important;transform:none!important;width:88px;height:88px;margin-top:5vh;pointer-events:auto;text-decoration:none}
      }`;
    document.head.appendChild(s);
  }

  const words = (txt, cls = '') => txt.split('\n').map(l => `<span class="mask ${cls}"><span data-vt-text>${l}</span></span>`).join('');

  function build(story, life, opts) {
    const { projects = [], blackLogo, font = 'inherit' } = opts || {};
    css(font);
    const T = window.VFXT || (x => x);                                     // French / English (lang.js)
    const byKey = k => projects.find(p => (p.href || '').includes('/' + k)) || {};
    const pics = projects.filter(p => p.bg).map(p => p.bg);

    // ---------- out: the original sections after the ball scene, up to the footer ----------
    const isFooter = e => /Let.s work together/i.test(e.textContent || '') && !!e.querySelector('a[href*="contact"]');
    const hidden = [];
    // hide every following element; a wrapper that holds the footer is opened up and its own children are looked at
    const hideUntilFooter = e => {
      for (; e; e = e.nextElementSibling) {
        if (e.id === 'vf-foot' || e.tagName === 'FOOTER') return;
        if (e.id === 'vq') continue;
        if (isFooter(e) && e.tagName !== 'SECTION' && e.firstElementChild) { hideUntilFooter(e.firstElementChild); return; }   // their own "Let's work together" section goes too
        e.style.display = 'none'; hidden.push(e);
      }
    };

    // (the services moved to the About page: makeServices below)

    // ---------- reviews ----------
    const reviews = document.createElement('section'); reviews.id = 'vt-reviews'; reviews.className = 'vt light edge'; reviews.style.height = innerWidth <= 1024 ? '270vh' : '360vh';   // tablets and phones: shorter reviews.style.paddingBottom = '8vh';
    reviews.innerHTML = `<div class="stage"><div class="bar"><span>(02)</span><span>${T('Reviews')}</span><span>© 2026</span></div>
      <div class="bgtxt a" style="top:38vh">Testimonial© — Reviews — Testimonial© — Reviews —</div>
      ${REVIEWS.map((r, i) => { const p = byKey(r.project), fin = ['silver', 'white', 'black'][i % 3], fr = (window.VFX_LANG || document.documentElement.lang) === 'fr'; return `<a class="card" data-i="${i}" href="${p.href || '#'}" data-cursor="Open">
        <div class="face f-${fin}"><div class="rv-in"><span class="big">“</span>
          <div class="rv-top"><img src="/scripts/val-logo.png" alt="VAL FX"><span class="rv-pill">0${i + 1}/0${REVIEWS.length}</span></div>
          <div class="lg"><img src="/logos/clients/${r.logo[0]}" alt="${r.who}"></div>
          <div class="rv-kick">${fr ? 'Avis client' : 'Client review'} 0${i + 1}</div>
          <q>${r.q}</q>
          <div class="rv-panel"><div class="r"><span class="tg">Client</span><span class="ed">◆ ${r.what}</span></div><b>${r.who}</b></div>
        </div><div class="glare"></div></div>
      </a>`; }).join('')}
      </div>`;

    // ---------- 360 ----------
    const impact = document.createElement('section'); impact.id = 'vt-impact'; impact.className = 'vt dark edge'; impact.style.height = innerWidth <= 1024 ? '220vh' : '300vh'; impact.style.paddingTop = '0'; impact.style.paddingBottom = innerWidth <= 1024 ? '4vh' : '26vh';   // room for the cut into the white FAQ
    impact.innerHTML = `<div class="stage"><div class="bar"><span>(03)</span><span>Sports Graphic (VAL® — FX)</span><span>© 2026</span></div>
      <div class="ttl"><h2 class="big">${[T('360° of'), T('Impact')].map(l => '<span style="display:block;white-space:nowrap">' + [...l].map(c => '<span class="ch">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('') + '</span>').join('')}</h2></div>
      <div class="country"><small>(Worked for) <b class="no">01</b> / ${String(PLACES.length).padStart(2, '0')}</small><span class="nm"><span>${PLACES[0][2]}</span></span></div></div>`;

    // ---------- stats ----------
    const stats = document.createElement('section'); stats.id = 'vt-stats'; stats.className = 'vt light edge'; stats.style.padding = '22vh 0 62vh';
    stats.innerHTML = `<div class="bar"><span>(05)</span><span>Stats</span><span>© 2026</span></div>
      <div class="grid">${STATS.map(([v, l, s]) => `<div class="st"><div class="line"></div><div class="num" data-v="${v}">${[...v].map(c => `<span>${c}</span>`).join('')}</div><div class="lbl">${l}<i>${s}</i></div></div>`).join('')}</div>`;

    // ---------- call to action ----------
    const cta = document.createElement('section'); cta.id = 'vt-cta'; cta.className = 'vt dark';
    const letters = "Let’s work together".split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="l">${c}</span>`).join('')}</span>`).join('');
    cta.innerHTML = `<div class="bar" style="position:absolute;left:0;right:0;top:0"><span>(05)</span><span>Contact</span><span>© 2026</span></div>
      <h2 class="big">${letters}</h2>
      <div class="row"><span>Clubs, athletes, brands: let’s build your next matchday.</span><a href="mailto:valfxmail@icloud.com">valfxmail@icloud.com</a></div>
      <a class="blob" href="./contact">Contact<br>now ↗</a>`;

    // room after the scene, black: the pack's dark studio runs straight on into the black services
    const gap = document.createElement('div'); gap.className = 'vt dark'; gap.style.height = '32vh'; gap.style.zIndex = '1'; gap.style.background = '#000';
    const tail = [gap, reviews, impact];                        // (no stats, no call to action: the 360 cuts into the FAQ)   // the FAQ is added at the bottom of every page by faq.js
    let at = story; tail.forEach(s => { at.after(s); at = s; });
    hideUntilFooter(impact.nextElementSibling);
    [...document.querySelectorAll('#main section')].forEach(e => {
      if (e.style.display === 'none' || e.closest('footer') || tail.some(t => t === e || t.contains(e)) || story.contains(e)) return;
      if (e.compareDocumentPosition(story) & Node.DOCUMENT_POSITION_PRECEDING) { e.style.display = 'none'; hidden.push(e); }
    });
    // everything after the services sits above the 3D ball layer (it sinks under the white)
    tail.slice(1).forEach(s => { s.style.zIndex = '2'; });

    // ---------- behaviour ----------
    // reveal lines of big titles as they come into view
    const masks = [...document.querySelectorAll('.vt .mask>span')];

    // reviews: the card leans to the cursor and a light runs over it (like the offers); a click opens the project
    const cards = [...reviews.querySelectorAll('.card')];
    const tilt = cards.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
    cards.forEach((c, i) => {
      life.listen(c, 'pointermove', e => { const b = c.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height; tilt[i].tx = (u - .5) * 22; tilt[i].ty = (v - .5) * -18; c.style.setProperty('--gx', u * 100 + '%'); c.style.setProperty('--gy', v * 100 + '%'); });
      life.listen(c, 'pointerleave', () => { tilt[i].tx = tilt[i].ty = 0; });
    });

    // call to action: letters lean away from the cursor, a round "Contact now" follows it
    const ls = [...cta.querySelectorAll('.l')], blob = cta.querySelector('.blob');
    let cx = -1e4, cy = -1e4, lpos = null;
    life.listen(cta, 'pointermove', e => { const b = cta.getBoundingClientRect(); cx = e.clientX - b.left; cy = e.clientY - b.top; cta.classList.add('in'); blob.style.left = cx + 'px'; blob.style.top = cy + 'px'; });
    life.listen(cta, 'pointerleave', () => { cx = cy = -1e4; lpos = null; cta.classList.remove('in'); });
    life.listen(cta, 'click', e => { if (matchMedia('(min-width:821px)').matches && !e.target.closest('a')) location.href = blob.getAttribute('href'); });

    // stats count up when they come in
    const nums = [];
    const countTo = (el, t) => {
      const v = el.dataset.v, m = v.match(/^([\d.,]+)(.*)$/); if (!m) return;
      const target = parseFloat(m[1].replace(',', '.')), dec = (m[1].split(/[.,]/)[1] || '').length, sep = m[1].includes(',') ? ',' : '.';
      const val = (target * smooth(t)).toFixed(dec).replace('.', sep);
      el.textContent = val + m[2];
    };

    // ---------- the planet ----------
    const planet = makePlanet(impact, life, pics);

    // ---------- scroll-driven frame ----------
    let H = innerHeight, W = innerWidth;
    life.listen(window, 'resize', () => { H = document.documentElement.clientHeight; W = document.documentElement.clientWidth; });
    const statT = nums.map(() => 0);
    (function frame() {
      if (!life.on) return;
      requestAnimationFrame(frame);
      H = document.documentElement.clientHeight; W = document.documentElement.clientWidth;
      // title lines rise in
      const mr = masks.map(m => m.parentElement.getBoundingClientRect());
      masks.forEach((m, i) => { const r = mr[i]; if (r.bottom < -50 || r.top > H + 50) return; const k = range(H * .95 - r.top, 0, H * .3); m.style.transform = `translateY(${((1 - k) * 105).toFixed(1)}%)`; });

      // reviews: cards fly in fanned out over the moving words, then leave
      const rr = reviews.getBoundingClientRect();
      if (rr.bottom > 0 && rr.top < H) {
        const p = clamp(-rr.top / (rr.height - H));
        reviews.querySelector('.bgtxt.a').style.transform = `translateX(${(-p * 45).toFixed(2)}%)`;
        const narrow = W < 821;
        cards.forEach((c, i) => {
          const t = tilt[i]; t.x = lerp(t.x, t.tx, .12); t.y = lerp(t.y, t.ty, .12);
          // each card rises through the screen, left, right, left, one after the other, over the moving words
          const t0 = .04 + i * .26, k = clamp((p - t0) / .42);
          const x = narrow ? (i % 2 ? 6 : -6) : (i % 2 ? 22 : -22), y = lerp(85, -85, k);
          const rz = (i % 2 ? 1 : -1) * lerp(9, -4, k), rx = lerp(18, -12, k);
          c.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(2)}vw,${y.toFixed(2)}vh,0) rotateZ(${rz.toFixed(2)}deg) rotateX(${(rx + t.y).toFixed(2)}deg) rotateY(${t.x.toFixed(2)}deg)`;
          c.style.zIndex = 2; c.style.visibility = k > 0 && k < 1 ? 'visible' : 'hidden';
        });
      }
      // 360
      const ir = impact.getBoundingClientRect();
      if (ir.top < H && ir.bottom > 0) {
        const t = clamp((H * .9 - ir.top) / (H * .9));
        impact.querySelectorAll('.ttl .ch').forEach((c, i) => {
          const l = smooth(clamp(t * 1.9 - i * .055));
          c.style.transform = `translateY(${((1 - l) * 70).toFixed(1)}%) rotate(${((1 - l) * 9).toFixed(2)}deg)`;
          c.style.opacity = l.toFixed(3);
        });
      }
      if (ir.bottom > 0 && ir.top < H) {
        const ip = clamp(-ir.top / (ir.height - H));
        planet.frame(ip, clamp((H - ir.top) / H));
      }
      else planet.sleep();
      // stats
      nums.forEach((n, i) => { const r = n.getBoundingClientRect(); const go = r.top < H * .85; statT[i] = go ? Math.min(1, statT[i] + .012) : Math.max(0, statT[i] - .05); countTo(n, statT[i]); n.parentElement.querySelector('.line').style.width = (smooth(statT[i]) * 100) + '%'; });
      // letters
      if (cx > -1e3 && !lpos) { const cb = cta.getBoundingClientRect(); lpos = ls.map(l => { const b = l.getBoundingClientRect(); return [b.left - cb.left + b.width / 2, b.top - cb.top + b.height / 2]; }); }   // measured once
      if (cx > -1e3) ls.forEach((l, i) => { const [lx, ly] = lpos[i], dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / 260); l.style.transform = `translate(${(dx / (d || 1) * f * 28).toFixed(1)}px,${(dy / (d || 1) * f * 28).toFixed(1)}px) rotate(${(dx * f * .05).toFixed(1)}deg)`; });
      else ls.forEach(l => { l.style.transform = ''; });
    })();

    return { services: gap, after: reviews, remove() { tail.forEach(s => s.remove()); hidden.forEach(e => (e.style.display = '')); planet.dispose(); } };
  }

  // ---------- services ("What I bring to the game"): the section and its behaviour, mounted by the About page ----------
  function makeServices(life, n = '02') {
    // black, like the map before it and the footer after it. A giant title in the middle of the screen, and the three
    // offers as cards (framed like the project cards, but all words: what each offer is, what it includes, who it is for)
    // that rise one after the other across the screen, in front of it
    const fr = (window.VFX_LANG || document.documentElement.lang) === 'fr';
    const L1 = fr ? 'Trois offres' : 'Three offers', L2 = fr ? 'une exigence' : 'one standard';
    const OFFERS = fr ? [
      { fin: 'silver', ed: 'MATCHDAY EDITION', name: ['Contenu', 'digital'], sub: 'Toute votre communication, du matchday aux réseaux.', inc: ['Affiches de match', 'Visuels de campagne et publicité', 'Posts réseaux sociaux et motion'], who: 'Clubs · ligues · athlètes' },
      { fin: 'white', ed: 'BRAND EDITION', name: ['Pack', 'identité'], sub: 'Une image forte, cohérente sur chaque support.', inc: ['Identité visuelle et logo', 'Charte graphique et templates', 'Direction artistique'], who: 'Clubs · marques · créateurs' },
      { fin: 'black', ed: 'CUSTOM EDITION', name: ['Projet', 'sur mesure'], sub: 'Un projet à part, pensé avec vous.', inc: ['Print et affichage', 'Merch et textile', 'Renfort créatif pour agences'], who: 'Clubs · agences · événements' }
    ] : [
      { fin: 'silver', ed: 'MATCHDAY EDITION', name: ['Digital', 'content'], sub: 'All your communication, from matchday to social media.', inc: ['Matchday posters', 'Campaign and ad visuals', 'Social media posts and motion'], who: 'Clubs · leagues · athletes' },
      { fin: 'white', ed: 'BRAND EDITION', name: ['Identity', 'pack'], sub: 'A strong image, consistent everywhere.', inc: ['Visual identity and logo', 'Brand guidelines and templates', 'Art direction'], who: 'Clubs · brands · creators' },
      { fin: 'black', ed: 'CUSTOM EDITION', name: ['Custom', 'project'], sub: 'A one-off project, built with you.', inc: ['Print and display', 'Merch and apparel', 'Creative support for agencies'], who: 'Clubs · agencies · events' }];
    if (!document.getElementById('vt-sv-css')) {
      const c = document.createElement('style'); c.id = 'vt-sv-css';
      c.textContent = `
        #vt-services.sv{background:#000;color:#fff;padding:0;position:relative;z-index:0}
        #vt-services .sv-run{position:relative;height:340vh}
        #vt-services .sv-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;display:grid;place-items:center}
        #vt-services .sv-t{margin:0;text-align:center;text-transform:uppercase;font-weight:1000;line-height:.84;letter-spacing:-.055em;white-space:nowrap;position:relative;z-index:1}
        #vt-services .sv-t .rw{display:block} #vt-services .sv-t .rw+.rw{color:#b4b4b4;letter-spacing:-.06em}
        #vt-services .sv-t .l{display:inline-block;overflow:hidden;padding:.04em .14em .02em;margin:0 -.14em -.02em;vertical-align:top}   /* room on the sides: with the tight spacing, a letter is wider than its place */
        #vt-services .sv-t .l i{display:inline-block;font-style:normal;transform:translateY(110%);transition:transform 1.3s cubic-bezier(.2,.8,.2,1) var(--d)}
        #vt-services.in .sv-t .l i{transform:none}
        #vt-services .sv-k{position:absolute;left:50%;top:50%;width:min(27vw,46vh);aspect-ratio:720/1008;margin:0;z-index:2;will-change:transform;perspective:1400px;container-type:inline-size}
        #vt-services .sv-c{position:absolute;inset:0;border-radius:5.2%/3.7%;padding:1.7cqw;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 40px 90px -20px rgba(0,0,0,.95);background:var(--frame)}
        #vt-services .sv-in{position:relative;height:100%;border-radius:4.2cqw;overflow:hidden;background:var(--bg);display:flex;flex-direction:column;padding:6cqw 6cqw 4.4cqw;box-sizing:border-box;color:#fff}
        #vt-services .sv-in .big{position:absolute;right:-4cqw;top:22cqw;font-weight:1000;font-size:62cqw;line-height:.8;letter-spacing:-.08em;color:transparent;-webkit-text-stroke:1px var(--line);pointer-events:none}
        #vt-services .sv-top{display:flex;justify-content:space-between;align-items:center;position:relative}
        #vt-services .sv-top img{height:6.4cqw;width:auto}
        #vt-services .sv-pill{font-weight:800;font-size:3.1cqw;border:1px solid var(--line);border-radius:99px;padding:1.2cqw 3cqw;color:var(--num);background:rgba(0,0,0,.4)}
        #vt-services .sv-kick{margin-top:12cqw;font-size:2.6cqw;font-weight:700;letter-spacing:.5cqw;color:var(--accent);position:relative}
        #vt-services .sv-in h3{margin:2.2cqw 0 0;font-weight:1000;text-transform:uppercase;font-size:12.6cqw;line-height:.86;letter-spacing:-.055em;position:relative}
        #vt-services .sv-in h3 span{display:block} #vt-services .sv-in h3 span+span{color:var(--accent)}
        #vt-services .sv-sub{margin:3.4cqw 0 0;font-size:3.5cqw;line-height:1.3;color:var(--soft);max-width:80%;position:relative}
        #vt-services .sv-in ul{list-style:none;margin:7cqw 0 0;padding:0;position:relative}
        #vt-services .sv-in li{display:flex;gap:2.4cqw;align-items:baseline;font-size:3.6cqw;line-height:1.2;padding:2.5cqw 0;border-top:1px solid var(--line)}
        #vt-services .sv-in li:before{content:"◆";font-size:2.2cqw;color:var(--accent)}
        #vt-services .sv-panel{margin-top:auto;position:relative;border:1px solid var(--line);border-radius:3.4cqw;background:var(--panel);padding:3.6cqw 4cqw;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
        #vt-services .sv-panel .r{display:flex;justify-content:space-between;align-items:center;gap:2cqw;font-size:2.3cqw;font-weight:700;letter-spacing:.35cqw}
        #vt-services .sv-panel .tg{border:1px solid var(--line);border-radius:99px;padding:1cqw 2.6cqw;background:rgba(255,255,255,.06)}
        #vt-services .sv-panel .ed{color:var(--accent)}
        #vt-services .sv-panel b{display:block;margin:2.6cqw 0 .4cqw;font-size:4.2cqw;font-weight:900;letter-spacing:-.03em;text-transform:uppercase}
        #vt-services .sv-panel .r.ft{border-top:1px solid var(--line);padding-top:2.4cqw;color:var(--accent)}
        #vt-services .sv-c .h{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;mix-blend-mode:screen;
          background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.05) 46%,rgba(255,255,255,.16) 49.6%,rgba(255,255,255,.22) 50%,rgba(255,255,255,.16) 50.4%,rgba(255,255,255,.05) 54%,rgba(255,255,255,0) 60%);background-size:300% 300%;background-position:var(--hx,50%) var(--hy,50%)}
        #vt-services .sv-c .g{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .45s ease;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.1),rgba(255,255,255,0) 38%)}
        #vt-services .sv-k:hover .h,#vt-services .sv-k:hover .g{opacity:1}
      #vt-services .sv-c:after{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;opacity:0;transition:opacity .45s ease;z-index:3;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.95),rgba(255,255,255,0) 32%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}#vt-services .sv-k:hover .sv-c:after{opacity:1}
        /* three finishes, black & white like the rest of the site: chrome, pearl white and onyx */
        #vt-services .f-silver{--frame:linear-gradient(135deg,#fbfbfb,#9a9a9a 22%,#fff 42%,#6f6f6f 58%,#e8e8e8 78%,#8a8a8a);--bg:radial-gradient(120% 80% at 80% 0%,#2b2f38,#0b0c10 60%,#050506);--line:rgba(255,255,255,.22);--accent:rgba(255,255,255,.78);--soft:rgba(255,255,255,.6);--num:#fff;--panel:rgba(8,9,12,.66)}
        #vt-services .f-white{--frame:linear-gradient(135deg,#fff,#d9d9d9 22%,#fff 44%,#bdbdbd 60%,#f4f4f4 80%,#cfcfcf);--bg:radial-gradient(120% 80% at 80% 0%,#26272b,#0a0a0c 60%,#040405);--line:rgba(255,255,255,.2);--accent:rgba(255,255,255,.75);--soft:rgba(255,255,255,.6);--num:#fff;--panel:rgba(6,6,8,.7)}
        #vt-services .f-black{--frame:linear-gradient(135deg,#55575d,#0a0a0b 25%,#8a8c92 45%,#0b0b0c 60%,#3a3b40 80%,#0d0d0e);--bg:radial-gradient(120% 80% at 80% 0%,#1c1c1f,#060607 60%,#000);--line:rgba(255,255,255,.16);--accent:rgba(255,255,255,.72);--soft:rgba(255,255,255,.5);--num:#fff;--panel:rgba(0,0,0,.78)}
        @media (max-width:820px){ #vt-services .sv-k{width:min(70vw,46vh)} #vt-services .sv-run{height:300vh} }`;
      document.head.appendChild(c);
    }
    const letters = (w, d0) => [...w].map((ch, k) => ch === ' ' ? ' ' : `<span class="l"><i style="--d:${(d0 + k) * 45}ms">${ch}</i></span>`).join('');
    const services = document.createElement('section'); services.id = 'vt-services'; services.className = 'vt dark sv';
    services.innerHTML = `<div class="sv-run"><div class="sv-stage">
      <h2 class="sv-t" aria-label="${L1} ${L2}"><span class="rw">${letters(L1, 0)}</span><span class="rw">${letters(L2, L1.length)}</span></h2>
      ${OFFERS.map((o, k) => `<figure class="sv-k" data-k="${k}"><div class="sv-c f-${o.fin}"><div class="sv-in">
        <div class="sv-top"><img src="/scripts/val-logo.png" alt="VAL FX"><span class="sv-pill">0${k + 1}/03</span></div>
        <div class="sv-kick">${fr ? 'OFFRE' : 'OFFER'} 0${k + 1}</div>
        <h3><span>${o.name[0]}</span><span>${o.name[1]}</span></h3>
        <p class="sv-sub">${o.sub}</p>
        <ul>${o.inc.map(x => `<li>${x}</li>`).join('')}</ul>
        <div class="sv-panel"><div class="r"><span class="tg">${fr ? 'POUR' : 'FOR'}</span><span class="ed">◆ ${o.ed}</span></div><b>${o.who}</b></div>
      </div><i class="g"></i><i class="h"></i></div></figure>`).join('')}
    </div></div>`;
    const tEl = services.querySelector('.sv-t');
    const fitT = () => { tEl.style.fontSize = '100px'; const w = tEl.scrollWidth; tEl.style.fontSize = Math.min(250, 100 * document.documentElement.clientWidth * .9 / Math.max(1, w)).toFixed(1) + 'px'; };
    requestAnimationFrame(fitT); if (document.fonts) document.fonts.ready.then(fitT); life.listen(window, 'resize', fitT);
    const run = services.querySelector('.sv-run'), ks = [...services.querySelectorAll('.sv-k')];
    const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
    ks.forEach(k => {                                                       // like the project cards: it leans to the cursor, a light runs over it
      const c = k.querySelector('.sv-c');
      life.listen(k, 'mousemove', e => {
        if (!fine()) return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `rotateY(${((x - .5) * 22).toFixed(2)}deg) rotateX(${((.5 - y) * 18).toFixed(2)}deg) translateZ(30px)`;
        ['hx', 'gx'].forEach(v => c.style.setProperty('--' + v, (x * 100).toFixed(1) + '%')); ['hy', 'gy'].forEach(v => c.style.setProperty('--' + v, (y * 100).toFixed(1) + '%'));
      });
      life.listen(k, 'mouseleave', () => { c.style.transform = ''; });
    });
    // each card's way across the screen: where it sits sideways, its lean, and when it sets off (as a share of the scroll)
    const PATH = [{ x: -.29, r: -9, s: 0 }, { x: .02, r: 5, s: .17 }, { x: .3, r: -4, s: .34 }];
    const PATHS = [{ x: -.12, r: -7, s: 0 }, { x: .1, r: 6, s: .2 }, { x: -.04, r: -3, s: .4 }];
    (function frame() {
      if (!life.on) return;
      requestAnimationFrame(frame);
      const H = document.documentElement.clientHeight, W = document.documentElement.clientWidth, r = run.getBoundingClientRect();
      if (r.top < H * .55) services.classList.add('in');
      if (r.bottom < -50 || r.top > H + 50) return;
      const p = clamp(-r.top / Math.max(1, r.height - H)), P = W < 821 ? PATHS : PATH;
      ks.forEach((k, j) => {
        const t = clamp((p - P[j].s) / .66), e = t;                         // steady, like being carried by the scroll
        const y = (1 - e) * (H * .5 + k.offsetHeight * .62) - e * (H * .5 + k.offsetHeight * .62);   // from under the screen to over it
        const rot = P[j].r * (1 - e * 1.6);
        k.style.transform = `translate(-50%,-50%) translate3d(${(P[j].x * W).toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
        k.style.visibility = t <= 0 || t >= 1 ? 'hidden' : '';
      });
    })();
    return services;
  }

  // ---------- the planet: black globe, land in white dots, highlighted places, visuals orbiting around ----------
  function makePlanet(section, life, pics) {
    const stage = section.querySelector('.stage'), nm = section.querySelector('.country .nm'), no = section.querySelector('.country .no');
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 1);
    stage.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 6, 13);
    const cam = new THREE.PerspectiveCamera(52, 1, .05, 50);
    const world = new THREE.Group(); scene.add(world);
    const globe = new THREE.Group(); world.add(globe);
    world.rotation.z = -.32;                                              // a tilted axis: the whole thing leans

    // dark body + a soft white rim
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(.995, 64, 48), new THREE.MeshBasicMaterial({ color: 0x050505 })));
    const rim = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.BackSide,
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
      fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ float f = pow(1. - abs(dot(n, v)), 3.); gl_FragColor = vec4(vec3(1.), f * .55); }'
    }));
    globe.add(rim);
    // faint meridians / parallels
    const grid = new THREE.Group(); globe.add(grid);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07 });
    for (let lat = -60; lat <= 60; lat += 30) { const pts = []; for (let a = 0; a <= 360; a += 4) pts.push(ll(lat, a, 1.002)); grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat)); }
    for (let lon = 0; lon < 360; lon += 30) { const pts = []; for (let a = -90; a <= 90; a += 4) pts.push(ll(a, lon, 1.002)); grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat)); }
    function ll(lat, lon, r = 1) { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); }

    // land as dots, read from a black & white map of the oceans
    const mask = new Image(); mask.crossOrigin = 'anonymous';
    mask.onload = () => {
      const c = document.createElement('canvas'); c.width = 720; c.height = 360; const g = c.getContext('2d'); g.drawImage(mask, 0, 0, 720, 360);
      const d = g.getImageData(0, 0, 720, 360).data, pos = [];
      const rows = 150;
      for (let i = 0; i < rows; i++) {
        const lat = 90 - (i + .5) * 180 / rows, n = Math.max(1, Math.round(rows * 2 * Math.cos(lat * Math.PI / 180)));
        for (let j = 0; j < n; j++) {
          const lon = -180 + (j + .5) * 360 / n, x = Math.floor((lon + 180) / 360 * 719), y = Math.floor((90 - lat) / 180 * 359);
          if (d[(y * 720 + x) * 4] < 90) pos.push(...ll(lat, lon, 1.004).toArray());   // dark in the map = land
        }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const dot = document.createElement('canvas'); dot.width = dot.height = 32; const dg = dot.getContext('2d'); dg.fillStyle = '#fff'; dg.beginPath(); dg.arc(16, 16, 14, 0, 7); dg.fill();
      globe.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: .016, map: new THREE.CanvasTexture(dot), transparent: true, alphaTest: .3, color: 0xd8d8d8, sizeAttenuation: true })));
    };
    // the planet is far down the page: its pictures wait for the wall of visuals at the top (site3d.js)
    const later = f => (window.VFXWall ? window.VFXWall() : Promise.resolve()).then(() => { if (life.on) f(); });
    later(() => { mask.src = '/assets/earth-mask.jpg'; });

    // places: a pin of light and a pulse ring
    const pins = PLACES.map(([lat, lon], i) => {
      const p = ll(lat, lon, 1.005), n = p.clone().normalize();
      const g = new THREE.Group(); g.position.copy(p); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); globe.add(g);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .16, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 })); beam.position.y = .08; g.add(beam);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); head.position.y = .16; g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.02, .026, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; g.add(ring);
      return { g, n, head, ring, beam, i };
    });

    // visuals on a wide, tilted orbit, facing out: they sweep in front of the camera and behind the planet
    const orbit = new THREE.Group(); world.add(orbit); orbit.rotation.x = .3; orbit.position.y = .34;                        // a little higher: the visuals ride above the middle of the planet
    const A = '/assets/';
    const srcs = ['AFCON_1_AFCON_4X5.jpg', 'World_Cup_-_2026_Selection_Germany_Raum_Assa_4x5.jpg', 'Recap_XAVER_SCHLAGER_100_Matchs_2026_02_06_Xaver_Schlager_100_RBL_Matches_4x5.jpg',
      'World_Cup_-_2026_Qualification_Norway_Quarter_Final_4x5_Norway_Quarterfinal.jpg', 'AFCON_2_AFCON_2_4x5_V2.jpg', 'Recap_Castello_Lukeba_100_Matchs_2026_02_06_Castello_Lukeba_100_RBL_Matches_4x5.jpg',
      'World_Cup_-_2026_Selection_Ivory_Coast_4x5_v2.jpg', 'World_Cup_-_2026_Qualification_Austria_Round_of_16_4x5_austria_Round_of_16.jpg', 'Recap_CHRISTOPH_BAUGARTNER_100_matchs_4x5.jpg',
      'World_Cup_-_2026_Selection_Norway_Nusa_4x5.jpg', 'World_Cup_-_2026_Qualification_Germany_Round_of_16_4x5_Germany_Round_of_16.jpg', 'World_Cup_-_2026_Selection_Austria_4x5_Austria.jpg',
      'World_Cup_-_2026_Qualification_Ivory_Coast_Round_of_16_4x5_Ivory_Coast_Round_of_16.jpg', 'World_Cup_-_2026_Selection_Belgium_Maarten_4x5.jpg'].map(f => A + f);   // my visuals, in colour
    let got = 0;
    const N = Math.min(8, srcs.length), cards = [];                     // a few, well spaced: the planet breathes
    // (phones and tablets, touch without a mouse) each visual at the size it can take on screen, a fifth of its height
    // at most: the same picture in a tenth of the memory, so the phone's browser keeps the page open
    const lowMem = matchMedia('(hover: none) and (pointer: coarse)').matches;
    const fitScreen = t => {
      const im = t.image, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 640 / h);
      if (k >= 1) return;
      const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      t.image = c; t.needsUpdate = true;
    };
    for (let i = 0; i < N; i++) {
      const tex = new THREE.Texture(); tex.encoding = THREE.sRGBEncoding;
      later(() => {
        const im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => { tex.image = im; if (lowMem) fitScreen(tex); tex.needsUpdate = true; if (++got === N) warm(); };
        im.src = lowMem ? srcs[i].replace('/assets/', '/assets/planet/').replace(/\.jpg$/, '.webp') : srcs[i];
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .54), new THREE.ShaderMaterial({
        uniforms: { map: { value: tex }, fade: { value: 1 } }, side: THREE.DoubleSide, transparent: true,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        // in colour, rounded corners; the back of the card is plain dark grey
        fragmentShader: `uniform sampler2D map; uniform float fade; varying vec2 vUv;
          float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
          void main(){ vec2 p = vUv - .5; float d = rbox(p * vec2(.42, .54), vec2(.21, .27), .025); if (d > 0.) discard;
            vec3 c = gl_FrontFacing ? texture2D(map, vec2(.5 + p.x * .97, .5 + p.y)).rgb : vec3(.09);
            gl_FragColor = vec4(c * fade, 1.); }`
      }));
      const a = i / N * Math.PI * 2; m.rotation.y = Math.PI / 2 - a;          // facing out from the planet
      orbit.add(m); cards.push({ m, a });
    }

    // DOM pieces
    let active = 0, chosenAt = -1e9, spinTo = null, shownC = 0;
    let mx = 0, my = 0;
    life.listen(section, 'pointermove', e => { const b = section.querySelector('.stage').getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; }, { passive: true });

    let W = 0, H = 0, spin = 0, last = performance.now(), awake = false, extraYaw = 0;
    const v = new THREE.Vector3(), q = new THREE.Quaternion();
    function size() {
      const w = stage.clientWidth, h = stage.clientHeight; if (w === W && h === H) return; W = w; H = h;
      renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    }
    // ready before it is seen: its shaders and pictures are prepared while the page is idle, so it does not freeze the scroll when it comes in
    const warm = () => window.VFX_LITE ? window.VFXQuiet(6000).then(warmNow) : warmNow();   // (light mode: not while the visitor scrolls)
    const warmNow = () => { if (!life.on) return; try { size(); renderer.compile(scene, cam); renderer.render(scene, cam); } catch (e) {} };
    (window.requestIdleCallback || (f => setTimeout(f, 1200)))(warm, { timeout: 2500 });
    setTimeout(warm, 4000);                                              // (again, once its pictures have arrived)
    return {
      sleep() { awake = false; },
      dispose() { renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} },
      frame(p, enter) {
        if (window.VFX_LITE && awake && performance.now() - last < 30) return;   // (light mode: 30 pictures a second)
        size();
        const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; awake = true;
        // scroll: the camera comes from far and high to a close, low, wide angle; the planet and the ring turn
        const k = smooth(p), narrow = W < 821;
        const dist = lerp(narrow ? 6 : 4.6, narrow ? 4.7 : 3.55, k), elev = lerp(1.1, -.15, k);   // stops before getting too close
        cam.position.set(mx * .25, elev - my * .2, dist);                      // centred on the planet
        cam.lookAt(0, lerp(0, .12, k), 0);
        spin += dt * .12;
        // a chosen place turns to face us for a few seconds
        let yaw = spin + p * Math.PI * 2.2;
        if (spinTo !== null) {
          const [lat, lon] = PLACES[spinTo], want = -((lon + 180) * Math.PI / 180) + Math.PI / 2;   // longitude to the front
          let dlt = want - (yaw + extraYaw); dlt = Math.atan2(Math.sin(dlt), Math.cos(dlt));
          extraYaw += dlt * Math.min(1, dt * 3);
          if (now - chosenAt > 5000) spinTo = null;
        }
        globe.rotation.y = yaw + extraYaw;
        orbit.rotation.y = -spin * 1.6 - p * Math.PI * 3;
        cards.forEach(c => {
          const r = 1.75;
          c.m.position.set(Math.cos(c.a) * r, Math.sin(c.a * 3) * .06, Math.sin(c.a) * r);
        });
        // which places face us: the closest one is "active" unless one was chosen
        let best = -1, bestZ = -9;
        pins.forEach(pin => {
          pin.g.getWorldPosition(v); pin.g.getWorldQuaternion(q);
          const facing = new THREE.Vector3(0, 1, 0).applyQuaternion(q).dot(cam.position.clone().sub(v).normalize());   // 1 = right in front of us
          const on = facing > .15;
          const pulse = (now / 1000 + pin.i * .37) % 1.6 / 1.6;
          pin.ring.scale.setScalar(1 + pulse * 3); pin.ring.material.opacity = on ? (1 - pulse) * .8 : 0;
          pin.beam.material.opacity = on ? .9 : .15; pin.head.visible = on;
          if (facing > bestZ) { bestZ = facing; best = pin.i; }
        });
        if (now - chosenAt > 5000) active = best;
        if (active !== shownC && active >= 0) {                                // the country name changes in place
          shownC = active; nm.classList.add('out');
          setTimeout(() => { nm.firstElementChild.textContent = PLACES[shownC][2]; no.textContent = String(shownC + 1).padStart(2, '0'); nm.classList.remove('out'); nm.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => nm.classList.remove('in'))); }, 280);
        }
        renderer.render(scene, cam);
      }
    };
  }

  window.VFXTail = { build, css, makeServices, STATS, FAQ };
})();
