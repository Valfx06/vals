/* VAL FX "About" page: everything it shows is built here (the page itself, about.html, only gives the place, #va-root).
   A short statement that fills in, the story in four chapters scrolling sideways, a 3D map of France with the places of
   my studies and jobs (click a point to open its card), the clients' logos scrolling and the FAQ. Texts kept short.
   Mounted when /about is on screen, taken down when leaving it (the site changes pages in place). */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const range = (v, a, b) => smooth(clamp((v - a) / (b - a)));
  const lerp = (a, b, t) => a + (b - a) * t;

  const STATEMENT = 'Valentin Michaut — sports graphic designer for four years, creating visuals for clubs, leagues and athletes.';
  const CHAPTERS = [
    ['2023', 'Discovery', 'Everything started on a phone: experiments, tutorials, and a passion that took over.', ['Self-taught', 'First experiments']],
    ['2024', 'Progression', 'First PC, the Adobe Suite mastered, and the first paying clients.', ['Photoshop', 'Illustrator', 'After Effects']],
    ['2025', 'Launch', 'Freelance for real: more projects, bigger clubs, a style of my own.', ['Freelance', 'Clubs & athletes']],
    ['2026', 'Pro game', 'Kings League in Paris, then a work-study at Grenoble Foot 38.', ['Kings League', 'GF38']]];
  // the journey on the map (TO CONFIRM: wording)
  const STOPS = [
    { city: 'Angoulême', lat: 45.65, lon: .16, when: '2024', what: 'Baccalauréat', text: 'Where it all started: bac in hand, and the first visuals made on a phone turning into first clients.', logo: null },
    { city: 'Bordeaux', lat: 44.84, lon: -.58, when: '2024 → 2027', what: 'LISAA Bordeaux · Bachelor in Graphic Design', text: 'Art school: typography, layout and art direction, the fundamentals behind every sports visual.', logo: null, mark: 'LISAA' },
    { city: 'Paris', lat: 48.86, lon: 2.35, when: '2026 · 1 month', what: 'Internship · Kings League · Panam All Starz (PFUT)', text: 'Matchday content in the heat of the Kings League: fast turnarounds, huge audiences.', logo: ['panam.webp', 'dark'] },
    { city: 'Grenoble', lat: 45.19, lon: 5.72, when: 'Since August 2026', what: 'Work-study · Grenoble Foot 38', text: 'Designing for a pro club week in, week out: matchdays, signings, partners.', logo: ['grenoble.webp', 'dark'] }];
  // after Grenoble the map turns into the planet: every country I worked for as a freelance, with its clients, in the order
  // the planet turns to them [lat, lon, French name, English name, clients]
  const COUNTRIES = [
    [46.6, 2.4, 'France', 'France', ['Panam All Starz', 'Grenoble Foot 38', 'Hyères FC', 'Michou', 'Lego', 'Subway']],
    [51.2, 10.4, 'Allemagne', 'Germany', ['RB Leipzig', 'Bundesliga', 'Robert Andrich', 'Piero Hincapié', 'Castello Lukeba', 'Ridle Baku']],
    [46.8, 8.2, 'Suisse', 'Switzerland', ['Maksim Paskotši']],
    [47.6, 14.1, 'Autriche', 'Austria', ['Bobby Clark']],
    [42.8, 12.5, 'Italie', 'Italy', ['Caleb Okoli', 'Odilon Kossounou']],
    [52.2, 5.5, 'Pays-Bas', 'Netherlands', ['Ryan Babel']],
    [52.1, 19.4, 'Pologne', 'Poland', ['Lamine Diaby-Fadiga']],
    [42.7, 25.5, 'Bulgarie', 'Bulgaria', ['Palms Bet']],
    [39.1, 22.0, 'Grèce', 'Greece', ['Federico Macheda']],
    [39.0, 35.2, 'Turquie', 'Turkey', ['Kwasi Okyere Wriedt']],
    [24.0, 45.0, 'Arabie saoudite', 'Saudi Arabia', ['Moussa Diaby · Al-Ittihad']],
    [25.2, 55.3, 'Dubaï', 'Dubai', ['Epic Sports']],
    [7.5, -5.5, 'Côte d’Ivoire', 'Ivory Coast', ['Yan Diomande']],
    [39.6, -8.0, 'Portugal', 'Portugal', ['Leonardo Vonić']],
    [52.5, -1.5, 'Angleterre', 'England', ['Brajan Gruda', 'Caleb Okoli']],
    [-34.6, -64.0, 'Argentine', 'Argentina', ['Emiliano Martínez']],
    [33.7, -116.3, 'États-Unis', 'United States', ['Holger Rune · Indian Wells']]];
  // mainland France, simplified outline [lon, lat]
  const FRANCE = [[2.55, 51.08], [1.85, 50.95], [1.6, 50.73], [1.37, 50.06], [.1, 49.49], [-1.2, 49.36], [-1.62, 49.65], [-1.94, 49.72], [-1.6, 48.84], [-1.51, 48.64], [-2.0, 48.65], [-3.0, 48.8], [-4.2, 48.65], [-4.78, 48.4], [-4.49, 48.3], [-4.73, 48.04], [-4.1, 47.8], [-3.37, 47.73], [-2.75, 47.5], [-2.2, 47.27], [-2.25, 46.95], [-1.78, 46.5], [-1.15, 46.15], [-1.03, 45.62], [-1.2, 44.65], [-1.45, 43.9], [-1.56, 43.48], [-1.78, 43.36], [-1.4, 43.05], [-.7, 42.85], [.7, 42.8], [1.45, 42.6], [2.17, 42.42], [3.17, 42.43], [3.05, 42.7], [3.0, 43.2], [3.5, 43.28], [4.2, 43.45], [4.85, 43.35], [5.37, 43.3], [5.9, 43.1], [6.6, 43.17], [7.0, 43.55], [7.27, 43.7], [7.53, 43.78], [7.67, 44.15], [6.98, 44.25], [6.63, 45.1], [7.07, 45.9], [6.8, 46.4], [6.1, 46.25], [6.13, 46.6], [6.98, 47.45], [7.58, 47.58], [7.57, 48.1], [7.8, 48.6], [8.2, 48.97], [7.4, 49.15], [6.73, 49.17], [6.36, 49.47], [5.8, 49.54], [4.85, 49.95], [4.15, 49.98], [3.65, 50.35], [3.1, 50.78]];

  // clients, in black, scrolling left to right (moved here from the home page)
  const LOGOS = [['rbleipzig.webp', 'dark'], ['bundesliga.svg', 'dark'], ['panam.webp', 'dark'], ['palmsbet.png', 'dark'], ['subway.webp', 'dark'], ['lego.png', 'dark'],
    ['grenoble.webp', 'dark'], ['hyeres.webp', 'dark'], ['sambakonate.png', 'light'], ['michou.jpg', 'key'], ['e.png', 'light'], ['a.png', 'dark']];

  const FR = () => (window.VFX_LANG || document.documentElement.lang) === 'fr';
  function css(font) {
    if (document.getElementById('va-css')) return;
    const s = document.createElement('style'); s.id = 'va-css';
    s.textContent = `
      .va{position:relative;width:100%;align-self:stretch;flex:none;font-family:${font};letter-spacing:-.03em;overflow-x:clip;overflow-y:visible}
      .va.dark{background:#000;color:#fff} .va.light{background:#fff;color:#000}
      .va.edge{z-index:2}
      #va-intro .stage{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}
      #va-intro p{margin:0;width:min(1240px,86vw);text-align:center;font-weight:1000;text-transform:uppercase;font-size:clamp(30px,4.7vw,88px);line-height:.9;letter-spacing:-.05em}
      #va-intro p span{color:#e2e2e2;transition:color .2s linear}
      #va-story{padding-top:4vh}
      #va-story .stage{position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center}
      #va-story .track{display:flex;gap:4vw;padding:0 8vw;will-change:transform}
      #va-story .ch{flex:none;width:min(560px,78vw);border-top:1px solid rgba(255,255,255,.25);padding-top:22px;position:relative}
      #va-story .yr{font-weight:1000;font-size:clamp(90px,15vw,280px);line-height:.8;letter-spacing:-.07em;color:transparent;-webkit-text-stroke:1.5px #fff;transition:color .5s ease}
      #va-story .ch.on .yr{color:#fff}
      #va-story h3{margin:2vh 0 1vh;font-size:clamp(22px,2.2vw,36px);font-weight:500;letter-spacing:-.04em}
      #va-story p{margin:0;font-size:clamp(15px,1.15vw,19px);line-height:1.3;color:rgba(255,255,255,.7);max-width:40ch}
      #va-story .tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:2vh}
      #va-story .tags i{font-style:normal;font-size:12px;border:1px solid rgba(255,255,255,.5);border-radius:999px;padding:5px 10px}
      #va-story .prog{position:absolute;left:8vw;right:8vw;bottom:8vh;height:1px;background:rgba(255,255,255,.2)}
      #va-story .prog i{position:absolute;left:0;top:0;bottom:0;background:#fff;width:0}
      #va-map .stage{position:sticky;top:0;height:100vh;overflow:hidden}
      #va-map canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
      #va-map .ttl{position:absolute;left:2.4vw;top:110px;z-index:4;pointer-events:none}
      #va-map .ttl h2{margin:0;font-weight:1000;text-transform:uppercase;font-size:clamp(40px,6.5vw,120px);line-height:.86;letter-spacing:-.055em}
      #va-map .ttl p{margin:1.5vh 0 0;font-size:13px;opacity:.6}
      #va-map .ttl h2 span{display:block;overflow:hidden;padding:0 .12em .06em 0;margin-right:-.12em} #va-map .ttl h2 span i{display:block;font-style:normal;transform:translateY(105%);transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
      #va-map .ttl h2 span+span i{transition-delay:.1s}
      #va-map .ttl p,#va-map .steps,#va-map .pin{opacity:0;transition:opacity .8s ease}
      #va-map.in .ttl h2 span i{transform:none} #va-map.in .ttl p,#va-map.in .steps{opacity:.6} #va-map.in .steps{opacity:1}
      #va-map .steps{position:absolute;left:2.4vw;bottom:8vh;z-index:2;display:flex;gap:6px}
      #va-map .steps button{all:unset;cursor:pointer;width:34px;height:4px;border-radius:2px;background:rgba(255,255,255,.25);transition:background .3s ease,width .4s ease}
      #va-map .steps button.on{background:#fff;width:56px}
      #va-map .pin{position:absolute;left:0;top:0;z-index:2;transform:translate(-50%,-130%);cursor:pointer;user-select:none}
      #va-map .pin b{display:block;background:rgba(0,0,0,.6);color:#fff;border:1px solid rgba(255,255,255,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-radius:999px;padding:6px 11px;font-size:12px;font-weight:500;white-space:nowrap;transition:transform .35s cubic-bezier(.2,.8,.2,1),background .3s,color .3s,border-color .3s}
      #va-map .pin b em{font-style:normal;opacity:.5;margin-right:6px}
      #va-map .pin:hover b{transform:scale(1.1)}
      #va-map .pin.on b{background:#fff;color:#000;border-color:#fff;transform:scale(1.12)}
      #va-map .card{position:absolute;right:2.4vw;bottom:8vh;z-index:3;width:min(290px,80vw);background:#fff;color:#000;border-radius:12px;padding:16px 18px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);transition:opacity .4s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
      #va-map .card.off{opacity:0;transform:translateY(20px);pointer-events:none}
      #va-map .card .top{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:500;color:#9a9a9a}
      #va-map .card .lg{height:30px;margin:10px 0 8px;display:flex;align-items:center;font-weight:1000;font-size:28px;letter-spacing:-.05em}
      #va-map .card .lg img{height:100%;width:auto}
      #va-map .card h3{margin:0;font-size:clamp(22px,1.9vw,30px);font-weight:1000;text-transform:uppercase;letter-spacing:-.05em;line-height:.9}
      #va-map .card h4{margin:6px 0 6px;font-size:12.5px;font-weight:500}
      #va-map .card p{margin:0;font-size:12.5px;line-height:1.3;color:#555}
      #va-map .card .nav{display:flex;gap:6px;margin-top:10px}
      #va-map .card .nav button{all:unset;cursor:pointer;width:30px;height:30px;font-size:13px;border-radius:50%;border:1px solid #000;display:flex;align-items:center;justify-content:center;transition:background .3s,color .3s}
      #va-map .card .nav button:hover{background:#000;color:#fff}
      /* the planet, after Grenoble: its title takes the place of the map's, the city points and steps go */
      #va-map .ttl{transition:opacity .6s ease} #va-map.g2 .ttl{opacity:0}
      #va-map.glb .pin,#va-map.glb .steps{opacity:0!important;pointer-events:none}
      #va-map .gttl{position:absolute;left:2.4vw;top:110px;z-index:4;pointer-events:none;opacity:0;transition:opacity .4s ease} #va-map.g3 .gttl{opacity:1}
      #va-map .gttl h2{margin:0;font-weight:1000;text-transform:uppercase;font-size:clamp(40px,5.2vw,100px);line-height:.86;letter-spacing:-.055em}
      #va-map .gttl h2 span{display:block;overflow:hidden;padding:0 .12em .06em 0;margin-right:-.12em} #va-map .gttl h2 span i{display:block;font-style:normal;transform:translateY(130%);transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
      #va-map .gttl h2 span+span i{transition-delay:.1s;color:#b4b4b4}
      #va-map .gttl p{margin:2vh 0 0;font-size:14px;line-height:1.35;max-width:34ch;color:rgba(255,255,255,.6);opacity:0;transition:opacity .8s ease .3s}
      #va-map.g3 .gttl h2 span i{transform:none} #va-map.g3 .gttl p{opacity:1}
      #va-map .card.glb .lg{display:none} #va-map .card.glb h3{margin-top:10px}
      #va-map .gpin{position:absolute;left:0;top:0;z-index:2;transform:translate(-50%,-140%);pointer-events:none;opacity:0;transition:opacity .3s ease}
      #va-map .gdots{position:absolute;inset:0;z-index:2;pointer-events:none}
      #va-map .gd{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;padding:0;border:0;background:none;cursor:pointer;pointer-events:none;opacity:0;transition:opacity .25s ease}
      #va-map .gd.v{pointer-events:auto}
      #va-map .gd s{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(255,255,255,.18);transition:transform .25s ease}
      #va-map .gd:hover s{transform:scale(1.5)}
      #va-map .gd em{position:absolute;left:50%;bottom:100%;transform:translate(-50%,-4px);font-style:normal;background:#fff;color:#000;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:600;white-space:nowrap;opacity:0;transition:opacity .2s ease;pointer-events:none}
      #va-map .gd.lb em{opacity:.9;background:rgba(255,255,255,.12);color:#fff;backdrop-filter:blur(4px)}
      #va-map .gd:hover em{opacity:1;background:#fff;color:#000} #va-map .gd.on{opacity:0!important;pointer-events:none}
      #va-map .ghint{position:absolute;right:2.4vw;bottom:28px;z-index:3;font-size:12px;letter-spacing:.02em;color:rgba(255,255,255,.55);opacity:0;transition:opacity .6s ease;pointer-events:none}
      #va-map.g3 .ghint{opacity:1}
      @media (max-width:1100px){#va-map .ghint{display:none}}
      #va-map .gpin b{display:block;background:#fff;color:#000;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap}
      #va-logos{padding:14vh 0 12vh}
      #va-logos .head{display:flex;justify-content:space-between;align-items:flex-end;padding:0 2.4vw 8vh;gap:20px;flex-wrap:wrap}
      #va-logos h2{margin:0;font-weight:1000;text-transform:uppercase;font-size:clamp(40px,6.5vw,120px);line-height:.86;letter-spacing:-.055em}
      #va-logos .head span{font-size:13px;color:#9a9a9a}
      #va-logos .row{display:flex;width:max-content;will-change:transform;border-top:1px solid #ececec;border-bottom:1px solid #ececec}
      #va-logos .row+.row{border-top:0}
      #va-logos .cell{flex:none;width:clamp(150px,16vw,260px);height:clamp(110px,11vw,180px);display:flex;align-items:center;justify-content:center;border-right:1px solid #ececec}
      #va-logos .cell img{max-width:56%;max-height:52%;object-fit:contain;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      #va-logos .cell:hover img{transform:scale(1.12)}
      @media (min-width:1101px){
        #va-map .card{right:auto;left:2.4vw;bottom:calc(8vh + 26px)}
      }
      @media (max-width:820px){
        #va-map .card{left:4vw;right:4vw;width:auto;bottom:4vh;padding:16px}
        #va-map .steps{display:none}
        #va-map .ttl{top:100px}
      }`;
    document.head.appendChild(s);
  }

  function mount() {
    if (!window.THREE) return null;
    // the page written by hand (about.html) gives the place to fill: #va-root. The old Framer page (in case a browser still
    // has it) is filled after its "About" part, and its own parts are hidden
    const root = document.getElementById('va-root');
    let hero = null, about = null;
    if (!root) {
      // the page's early hiding (site.js) is lifted for the time of this measure only (same frame, nothing shows)
      const H = document.documentElement, had = H.classList.contains('vfx-on-about'); H.classList.remove('vfx-on-about');
      const all = [...document.querySelectorAll('#main section')].filter(e => e.offsetHeight > 0);
      if (had) H.classList.add('vfx-on-about');
      hero = all.find(e => e.getAttribute('data-framer-name') === 'Hero');
      about = all.find(e => e.getAttribute('data-framer-name') === 'About');
      if (!hero || !about) return null;
    }
    const life = { on: true, offs: [], listen(t, ev, f, o) { t.addEventListener(ev, f, o); this.offs.push(() => t.removeEventListener(ev, f, o)); } };
    const font = getComputedStyle(root || about.querySelector('p,h1,h2,h3') || about).fontFamily;
    css(font);
    if (window.VFXTail) window.VFXTail.css(font);

    const T = window.VFXT || (x => x);                                     // French / English (lang.js)
    // the page opens straight on this sentence (no title above it, no years scrolling by: the map tells the journey)
    // the page opens straight on the map (no sentence before it), which builds itself as the page arrives
    const map = document.createElement('section'); map.id = 'va-map'; map.className = 'va dark'; map.style.height = '800vh';   // the journey, then France turning into the planet
    map.innerHTML = `<div class="stage"><div class="ttl"><h2>${T('The road<br>so far').split('<br>').map(l => `<span><i>${l}</i></span>`).join('')}</h2><p>${T('From Angoulême to Grenoble · scroll, or click a point')}</p></div>
      ${STOPS.map((s, i) => `<div class="pin" data-i="${i}"><b><em>0${i + 1}</em>${s.city}</b></div>`).join('')}
      <div class="gttl"><h2>${(FR() ? [COUNTRIES.length + ' pays,', 'un seul terrain'] : [COUNTRIES.length + ' countries,', 'one pitch']).map(l => `<span><i>${l}</i></span>`).join('')}</h2><p>${FR() ? 'En freelance, pour des clubs, des joueurs et des marques du monde entier.' : 'Freelance work for clubs, players and brands all over the world.'}</p></div>
      <div class="gpin"><b></b></div>
      <div class="gdots">${COUNTRIES.map((C, i) => `<button class="gd" data-i="${i}" aria-label="${FR() ? C[2] : C[3]}"><s></s><em>${FR() ? C[2] : C[3]}</em></button>`).join('')}</div>
      <div class="ghint">${FR() ? 'Scrolle pour faire le tour · glisse ou clique un pays' : 'Scroll to go round · drag or click a country'}</div>
      <div class="steps">${STOPS.map((s, i) => `<button type="button" data-i="${i}" aria-label="${s.city}"></button>`).join('')}</div>
      <div class="card off"><div class="top"><span class="n"></span><span class="w"></span></div><div class="lg"></div><h3></h3><h4></h4><p></p><div class="nav"><button type="button" data-d="-1">←</button><button type="button" data-d="1">→</button></div></div></div>`;
    // (the "They trusted me" logos are gone from this page)
    // the About section keeps its shell (the hero's transition hangs on it); only its long text goes
    if (about) [...about.children].forEach(c => { if (/^(Bottom|Phone)$/.test(c.getAttribute('data-framer-name') || '')) c.style.display = 'none'; });
    // room of the right colour before each slanted cut
    const room = (c, h) => { const d = document.createElement('div'); d.className = 'va ' + c; d.style.height = h; return d; };
    // after the map: what I do ("What I bring to the game", moved here from the home page)
    // (white, after the black map; no "They trusted me" logos any more)
    const services = window.VFXTail && window.VFXTail.makeServices ? window.VFXTail.makeServices(life, '02', true) : null;
    if (services) services.style.paddingBottom = '6vh';                    // no white gap before the black footer
    const blocks = [map, room('dark', '8vh'), services].filter(Boolean);   // (no stats)   // the FAQ comes from faq.js
    const hidden = []; let heroWas = '', aboutWas = '';
    if (root) root.append(...blocks);
    else {
      let at = about; blocks.forEach(b => { at.after(b); at = b; });
      heroWas = hero.style.display; hero.style.display = 'none';      // no photo header: the page opens on its white part
      aboutWas = about.style.display; about.style.display = 'none';   // nor its big title: straight to the sentence
      // every other part of the old page goes (its "Recap" strip of visuals included), and stays gone: the site can swap in
      // another version of a part when the window changes size, so this looks again now and then
      const hideRest = () => [...document.querySelectorAll('#main section')].forEach(e => { if (e.dataset.vaHid || e === hero || hero.contains(e) || e === about || about.contains(e) || e.closest('footer') || blocks.some(b => b === e || b.contains(e))) return; e.dataset.vaHid = '1'; e.style.setProperty('display', 'none', 'important'); hidden.push(e); });
      hideRest(); const hideT = setInterval(hideRest, 400); life.offs.push(() => clearInterval(hideT));
    }


    const mapper = makeMap(map, life);

    (function frame() {
      if (!life.on) return;
      requestAnimationFrame(frame);
      const H = document.documentElement.clientHeight, W = document.documentElement.clientWidth;
      const mr = map.getBoundingClientRect();
      if (mr.bottom > 0 && mr.top < H) mapper.frame(clamp(-mr.top / (mr.height - H)));
    })();

    const un = () => { if (hero) { hero.style.display = heroWas; about.style.display = aboutWas; } life.on = false; life.offs.forEach(f => f()); blocks.forEach(b => b.remove()); if (about) [...about.children].forEach(c => (c.style.display = '')); hidden.forEach(e => { e.style.display = ''; delete e.dataset.vaHid; }); mapper.dispose(); };
    un.alive = () => map.isConnected && (root || hero).isConnected;
    return un;
  }

  // ---------- 3D map of France ----------
  function glowTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }
  function makeMap(section, life) {
    const stage = section.querySelector('.stage'), pins = [...section.querySelectorAll('.pin')], card = section.querySelector('.card'), steps = [...section.querySelectorAll('.steps button')];
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 1.5)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.setClearColor(0x000000, 1);
    stage.prepend(renderer.domElement);
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x000000, 4.5, 10);
    const cam = new THREE.PerspectiveCamera(36, 1, .05, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x111111, .7));
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 5, 2); scene.add(key);
    const K = .36, LAT0 = 46.6, LON0 = 2.4, CL = Math.cos(LAT0 * Math.PI / 180);
    const xy = (lon, lat) => new THREE.Vector2((lon - LON0) * CL * K, (lat - LAT0) * K);
    const poly = FRANCE.map(([lo, la]) => xy(lo, la));
    const DEPTH = .07, TOP = DEPTH + .012;
    // the land: a black slab with soft dark-grey walls
    const land = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(poly), { depth: DEPTH, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 4 }),
      [new THREE.MeshBasicMaterial({ color: 0x050505 }), new THREE.MeshBasicMaterial({ color: 0x141414 })]);   // same as the planet: a near-black body
    land.rotation.x = -Math.PI / 2; scene.add(land);
    land.scale.z = .001;                                                    // it rises as the page arrives (frame)
    // a fine dotted surface, brighter near the middle
    const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
    // even white dots, like the land on the planet; on arrival they light up in a wave from Angoulême outwards and drop into place
    const pts = [], dist = [], A0 = xy(STOPS[0].lon, STOPS[0].lat);
    for (let x = -1.7; x <= 1.7; x += .03) for (let y = -1.8; y <= 1.8; y += .03) if (inside(x, y)) { pts.push(x, TOP + .002, -y); dist.push(Math.hypot(x - A0.x, y - A0.y) / 3.2 + Math.random() * .04); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); dg.setAttribute('d', new THREE.Float32BufferAttribute(dist, 1));
    const dotMat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, scale: { value: 500 }, fade: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float d; uniform float t; uniform float scale; varying float vA;
        void main(){ float k = clamp((t * 1.25 - d) / .18, 0., 1.); vA = k; vec3 p = position; p.y += (1. - k) * .35;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = .017 * scale / -mv.z * (1. + (1. - k) * 1.5); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float fade; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; if (dot(c, c) > .19) discard; gl_FragColor = vec4(vec3(.85), vA * fade); }`
    });
    scene.add(new THREE.Points(dg, dotMat));
    // a crisp outline with a soft glow under it
    const ring3 = h => [...poly, poly[0]].map(p => new THREE.Vector3(p.x, h, -p.y));
    const outlines = [];                                                    // drawn around the country on arrival
    { const g = new THREE.BufferGeometry().setFromPoints(ring3(TOP + .004)); outlines.push(g); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff }))); }
    [.006, .012, .02].forEach((o, i) => { const g = new THREE.BufferGeometry().setFromPoints(ring3(TOP + .004 - o)); outlines.push(g); scene.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25 - i * .07 }))); });
    outlines.forEach(g => g.setDrawRange(0, 0));
    // faint meridians and parallels over the map, like the lines on the planet
    const gm = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    for (let lat = 42; lat <= 51; lat += 1) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([-6, 10].map(lo => { const q = xy(lo, lat); return new THREE.Vector3(q.x, TOP + .003, -q.y); })), gm));
    for (let lon = -5; lon <= 9; lon += 1) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([41, 52].map(la => { const q = xy(lon, la); return new THREE.Vector3(q.x, TOP + .003, -q.y); })), gm));
    const glow = glowTex();

    // the stops, and the route through them as a glowing tube that draws itself
    const stops = STOPS.map((s, i) => {
      const p = xy(s.lon, s.lat), pos = new THREE.Vector3(p.x, TOP, -p.y);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .42, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
      beam.position.copy(pos).add(new THREE.Vector3(0, .21, 0)); scene.add(beam);
      const spot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 }));
      spot.position.copy(pos).add(new THREE.Vector3(0, .42, 0)); spot.scale.setScalar(.12); scene.add(spot);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(.32, 48), new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      pool.rotation.x = -Math.PI / 2; pool.position.copy(pos).add(new THREE.Vector3(0, .003, 0)); scene.add(pool);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.035, .042, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.copy(pos).add(new THREE.Vector3(0, .005, 0)); scene.add(ring);
      return { ...s, pos, beam, spot, pool, ring, top: pos.clone().add(new THREE.Vector3(0, .46, 0)), i };
    });
    const SEG = 80, path = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i].pos, b = stops[i + 1].pos, h = .22 + a.distanceTo(b) * .32;
      const c = new THREE.QuadraticBezierCurve3(a.clone().add(new THREE.Vector3(0, .01, 0)), a.clone().lerp(b, .5).add(new THREE.Vector3(0, h, 0)), b.clone().add(new THREE.Vector3(0, .01, 0)));
      path.push(...c.getPoints(SEG).slice(i ? 1 : 0));
    }
    const curve = new THREE.CatmullRomCurve3(path);
    const TS = 400, RS = 8;
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, TS, .007, RS, false), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    scene.add(tube);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.022, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(head);
    const headGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); headGlow.scale.setScalar(.22); scene.add(headGlow);
    // where each stop sits along the route, as a share of its length (the light and the drawn tube both move by length: even speed)
    const DIV = 2000, LEN = curve.getLengths(DIV);
    const stopU = stops.map((s, i) => LEN[Math.round(i / (stops.length - 1) * DIV)] / LEN[DIV]);
    const tAt = i => stopU[i];

    // ---------- after Grenoble: France turns into the planet, with every country I worked for ----------
    // everything of the map so far fades away as the planet takes over
    const mapObjs = scene.children.filter(o => !o.isLight && !(o.isPoints));
    // (the stops' lights and the grid get their opacity anew every frame: those are only scaled down; the others keep theirs)
    const dyn = new Set([gm, ...stops.flatMap(s => [s.beam.material, s.spot.material, s.pool.material, s.ring.material])]);
    const fadeMap = f => mapObjs.forEach(o => o.traverse(m => { if (!m.material) return; const ms = Array.isArray(m.material) ? m.material : [m.material];
      ms.forEach(mt => { if (mt.userData.o == null) { mt.userData.o = mt.opacity; mt.userData.tr = mt.transparent; } mt.transparent = f > 0 || mt.userData.tr; if (dyn.has(mt)) mt.opacity *= 1 - f; else mt.opacity = mt.userData.o * (1 - f); });
      if (f >= .999) { if (m.visible) { m.visible = false; m.userData.hid = true; } } else if (m.userData.hid) { m.visible = true; m.userData.hid = false; } }));
    const G0 = new THREE.Vector3(0, .25, 0), GR = 1.45;
    const gW = new THREE.Group(), gY = new THREE.Group(); gW.position.copy(G0); gW.add(gY); scene.add(gW);
    const llv = (lat, lon, r) => { const ph = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)); };
    const faceY = lon => Math.PI / 2 - (lon + 180) * Math.PI / 180, faceX = lat => lat * Math.PI / 180;   // turns that bring a place to the front
    let gx = faceX(COUNTRIES[0][0]) * .85, gy = faceY(COUNTRIES[0][1]); gW.rotation.x = gx; gY.rotation.y = gy;
    const body = new THREE.Mesh(new THREE.SphereGeometry(GR * .995, 64, 48), new THREE.MeshBasicMaterial({ color: 0x050505, transparent: true, opacity: 0 })); gY.add(body);
    const rimMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { op: { value: 0 } },
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
      fragmentShader: 'uniform float op; varying vec3 n; varying vec3 v; void main(){ float f = pow(1. - abs(dot(n, v)), 3.); gl_FragColor = vec4(vec3(1.), f * .55 * op); }' });
    gY.add(new THREE.Mesh(new THREE.SphereGeometry(GR * 1.06, 64, 48), rimMat));
    const gridMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    for (let lat = -60; lat <= 60; lat += 30) { const q = []; for (let a = 0; a <= 360; a += 4) q.push(llv(lat, a, GR * 1.002)); gY.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(q), gridMat)); }
    for (let lon = 0; lon < 360; lon += 30) { const q = []; for (let a = -90; a <= 90; a += 4) q.push(llv(a, lon, GR * 1.002)); gY.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(q), gridMat)); }
    // the land of the planet: its dots start where France's dots are on the map, and fly to their place on the globe
    // (France's part first, then outwards: the country wraps itself into the world)
    const morphMat = new THREE.ShaderMaterial({
      uniforms: { uM: { value: 0 }, scale: { value: 500 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 aS; attribute float dl; uniform float uM; uniform float scale; varying float vA;
        void main(){ float k = clamp((uM - dl) / .45, 0., 1.); k = k * k * (3. - 2. * k);
          vec3 p = mix(aS, position, k) + normalize(position) * sin(k * 3.14159) * .45;
          vA = step(.0005, uM); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = .017 * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - .5; if (dot(c, c) > .19) discard; gl_FragColor = vec4(vec3(.85), vA); }` });
    { const mask = new Image(); mask.onload = () => {
        const c = document.createElement('canvas'); c.width = 720; c.height = 360; const g = c.getContext('2d'); g.drawImage(mask, 0, 0, 720, 360);
        const d = g.getImageData(0, 0, 720, 360).data, end = [], rows = 130;
        for (let i = 0; i < rows; i++) {
          const lat = 90 - (i + .5) * 180 / rows, n = Math.max(1, Math.round(rows * 2 * Math.cos(lat * Math.PI / 180)));
          for (let j = 0; j < n; j++) { const lon = -180 + (j + .5) * 360 / n, x = Math.floor((lon + 180) / 360 * 719), y = Math.floor((90 - lat) / 180 * 359); if (d[(y * 720 + x) * 4] < 90) end.push(llv(lat, lon, GR * 1.004)); }
        }
        gW.updateMatrixWorld(true); const inv = gY.matrixWorld.clone().invert(), nF = llv(COUNTRIES[0][0], COUNTRIES[0][1], 1).normalize();
        const P = new Float32Array(end.length * 3), S = new Float32Array(end.length * 3), DL = new Float32Array(end.length), v0 = new THREE.Vector3();
        end.forEach((e, k) => {
          P.set([e.x, e.y, e.z], k * 3);
          const q = Math.floor(Math.random() * (pts.length / 3)) * 3; v0.set(pts[q], pts[q + 1], pts[q + 2]).applyMatrix4(inv); S.set([v0.x, v0.y, v0.z], k * 3);
          DL[k] = Math.acos(Math.max(-1, Math.min(1, e.clone().normalize().dot(nF)))) / Math.PI * .5 + Math.random() * .05;
        });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aS', new THREE.BufferAttribute(S, 3)); geo.setAttribute('dl', new THREE.BufferAttribute(DL, 1));
        const pp = new THREE.Points(geo, morphMat); pp.frustumCulled = false; gY.add(pp);
      }; mask.src = '/assets/earth-mask.jpg'; }
    // each country: a beam of light and a pulse ring, lit one after the other once the planet is formed
    const lands = COUNTRIES.map(([lat, lon], i) => {
      const p = llv(lat, lon, GR * 1.005), g = new THREE.Group(); g.position.copy(p); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); gY.add(g);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .24, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); beam.position.y = .12; g.add(beam);
      const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); head.position.y = .24; head.scale.setScalar(.12); g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.03, .038, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; g.add(ring);
      return { g, beam, head, ring, top: new THREE.Vector3(0, .26, 0), i };
    });
    // from France to every other country: an arc of light over the planet, a spark running along it (fills the oceans)
    const nFr = llv(COUNTRIES[0][0], COUNTRIES[0][1], 1).normalize(), AN = 72;
    const arcs = COUNTRIES.slice(1).map(([lat, lon], j) => {
      const nB = llv(lat, lon, 1).normalize(), ang = Math.acos(clamp(nFr.dot(nB), -1, 1)), lift = .03 + .3 * ang / Math.PI, pts = [];
      for (let k = 0; k <= AN; k++) { const t = k / AN, a1 = Math.sin((1 - t) * ang) / Math.sin(ang), a2 = Math.sin(t * ang) / Math.sin(ang);
        pts.push(nFr.clone().multiplyScalar(a1).add(nB.clone().multiplyScalar(a2)).normalize().multiplyScalar(GR * (1.006 + lift * Math.sin(Math.PI * t)))); }
      const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), AN, .0045, 5, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      line.geometry.setDrawRange(0, 0); line.renderOrder = 2; gY.add(line);
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      spark.scale.setScalar(.13); gY.add(spark);
      return { line, spark, pts, j };
    });
    gW.visible = false;
    const gpin = section.querySelector('.gpin'), gpinB = gpin.querySelector('b');
    let glbOn = false, shownC = -1, curC = 0, offY = 0, offX = 0, gvy = 0, gvx = 0, tgt = null;
    const gds = [...section.querySelectorAll('.gd')];
    const fillC = i => {
      const C = COUNTRIES[i], fr = FR(), n = C[4].length;
      card.querySelector('.n').textContent = `${String(i + 1).padStart(2, '0')} / ${COUNTRIES.length}`;
      card.querySelector('.w').textContent = fr ? `${n} client${n > 1 ? 's' : ''}` : `${n} client${n > 1 ? 's' : ''}`;
      card.querySelector('h3').textContent = fr ? C[2] : C[3]; card.querySelector('h4').textContent = C[4].join(' · ');
      card.querySelector('p').textContent = fr ? 'Missions en freelance, à distance.' : 'Freelance work, remotely.';
      gpinB.textContent = fr ? C[2] : C[3];
    };
    const showC = i => { if (i === shownC) return; shownC = i; card.classList.add('glb'); fillC(i); card.classList.remove('off'); };
    // a country chosen by hand: the planet turns it to the front (on top of where the scroll has it)
    const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const pickC = i => { gvy = gvx = 0; tgt = [offY + wrap(faceY(COUNTRIES[i][1]) - gy), faceX(COUNTRIES[i][0]) * .85 - (gx - offX)]; };
    gds.forEach((b, i) => life.listen(b, 'click', e => { e.stopPropagation(); pickC(i); }));

    // card
    const logosCache = {};
    const fill = i => {
      const s = STOPS[i];
      card.querySelector('.n').textContent = `0${i + 1} / 0${STOPS.length}`; card.querySelector('.w').textContent = s.when;
      card.querySelector('h3').textContent = s.city; card.querySelector('h4').textContent = s.what; card.querySelector('p').textContent = s.text;
      const lg = card.querySelector('.lg');
      if (s.logo) { if (logosCache[i]) lg.innerHTML = `<img src="${logosCache[i]}" alt="">`; else { lg.innerHTML = ''; const bl = window.VFXBlackLogo; if (bl) bl('/logos/clients/' + s.logo[0], s.logo[1]).then(u => { logosCache[i] = u; if (shown === i) lg.innerHTML = `<img src="${u}" alt="">`; }); } }
      else lg.textContent = s.mark || '';
    };
    let shown = -1, picked = -1, pickedAt = -1e9;
    const show = i => { if (i === shown) return; shown = i; card.classList.toggle('off', i < 0); if (i >= 0) fill(i); pins.forEach((p, j) => p.classList.toggle('on', j === i)); steps.forEach((b, j) => b.classList.toggle('on', j === i)); };
    const pick = i => { picked = i; pickedAt = performance.now(); show(i); };
    pins.forEach((p, i) => life.listen(p, 'click', () => pick(i)));
    steps.forEach((b, i) => life.listen(b, 'click', () => pick(i)));
    card.querySelectorAll('.nav button').forEach(b => life.listen(b, 'click', () => glbOn ? pickC((Math.max(0, curC) + +b.dataset.d + COUNTRIES.length) % COUNTRIES.length) : pick((Math.max(0, shown) + +b.dataset.d + STOPS.length) % STOPS.length)));
    let yawU = 0, pitchU = 0, dragging = false, lx = 0, ly = 0;
    let gTime = 0;
    life.listen(renderer.domElement, 'pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; gvy = gvx = 0; });
    life.listen(window, 'pointerup', () => { dragging = false; });
    life.listen(window, 'pointermove', e => { if (!dragging) return;
      // on the planet: a free spin, all the way round, that keeps turning a little after the hand lets go
      if (glbOn) { const dx = e.clientX - lx, dy = e.clientY - ly, t = performance.now(), d = Math.max(8, t - gTime) / 1000; gTime = t; lx = e.clientX; ly = e.clientY;
        tgt = null; offY += dx * .006; offX = clamp(offX + dy * .004, -.8, .8); gvy = dx * .006 / d; gvx = dy * .004 / d; return; }
      yawU = clamp(yawU + (e.clientX - lx) * .004, -.9, .9); pitchU = clamp(pitchU + (e.clientY - ly) * .003, -.35, .35); lx = e.clientX; ly = e.clientY; });
    renderer.domElement.style.touchAction = 'pan-y';

    let W = 0, H = 0, prog = 0, zoom = 0, last = performance.now(), born = 0;
    const focus = new THREE.Vector3(), camPos = new THREE.Vector3(0, 9, .4), v = new THREE.Vector3();
    const ease = t => 1 - Math.pow(1 - clamp(t), 3), NPOLY = poly.length + 1;
    stops.forEach(s => { s.beam.scale.y = .001; s.spot.visible = false; });
    return {
      dispose() { renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} },
      frame(P) {
        // the page's stretch: the journey (0 → .5), France turning into the planet (.52 → .72), then the scroll takes it
        // once round the world (.73 → .98) before the page moves on; by hand it can be spun or a country clicked
        let p = clamp(P / .5);
        const tr = clamp((P - .52) / .2), spin = smooth(clamp((P - .73) / .25));
        const w = stage.clientWidth, h = stage.clientHeight; if (w !== W || h !== H) { W = w; H = h; renderer.setSize(W, H, false); cam.aspect = W / H;
          // wide screens: the map sits on the right (the title on the left, the city card under it); phones and tablets keep it centred
          if (W > 1100) cam.setViewOffset(W, H, -W * .2, 0, W, H); else cam.clearViewOffset();
          cam.updateProjectionMatrix(); }
        const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), narrow = W < 821; last = now;
        if (now - pickedAt > 7000) picked = -1;
        dotMat.uniforms.scale.value = H * renderer.getPixelRatio() / 2;      // as three.js sizes its points
        // ---- arrival (time, not scroll): the camera swoops down from above while the land rises, the dots light up
        // in a wave, the outline draws itself, then the stops come up one by one ----
        if (!born) { born = now + 250; section.classList.add('in'); }
        const a = Math.max(0, (now - born) / 1000);
        const aCam = ease(a / 2.8), aLand = ease((a - .15) / 1.3), aLine = ease((a - .5) / 1.6);
        dotMat.uniforms.t.value = clamp(a / 1.9);
        land.scale.z = Math.max(.001, aLand);
        outlines.forEach(g => g.setDrawRange(0, Math.floor(aLine * NPOLY)));
        gm.opacity = .07 * ease((a - 1) / 1);
        stops.forEach((s, i) => { const k = ease((a - 1.5 - i * .18) / .6); s.beam.scale.y = Math.max(.001, k); s.beam.position.y = TOP + .21 * k; s.spot.visible = k > .95; s.ring.visible = k > .2; pins[i].dataset.k = k.toFixed(2); });
        // where the journey should be: from the scroll, or the stop that was clicked
        const seg = clamp((p - .08) / .84) * (stops.length - 1);               // 0 → 3 along the scroll
        const si = Math.min(stops.length - 2, Math.floor(seg)), sl = seg - si;
        const glide = clamp((sl - .2) / .6), step = si + glide * glide * (3 - 2 * glide);   // a pause on each city, a smooth glide between
        const target = picked >= 0 ? tAt(picked) : stopU[si] + (stopU[si + 1] - stopU[si]) * (step - si);
        prog += (target - prog) * (1 - Math.exp(-dt * 5));
        const cur = p < .06 && picked < 0 ? -1 : stopU.reduce((b, u, i) => (Math.abs(u - prog) < Math.abs(stopU[b] - prog) ? i : b), 0);
        if (tr <= 0) { if (glbOn) { glbOn = false; section.classList.remove('glb', 'g2', 'g3'); card.classList.remove('glb'); shown = -2; shownC = -1; } show(a < 2.4 ? -1 : cur); }
        else if (!glbOn) { glbOn = true; section.classList.add('glb'); card.classList.add('off'); shownC = -1; }
        tube.geometry.setDrawRange(0, Math.max(0, Math.floor(prog * TS)) * RS * 6);
        const hp = curve.getPointAt(clamp(prog)); head.position.copy(hp); headGlow.position.copy(hp);
        // camera: one continuous move. Wide over the whole country at the top of the page, then it closes in and follows
        // the light along the route, turning a little (no jumps from one framing to the next)
        zoom += ((picked >= 0 || p > .06 ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 1.6));
        const z = zoom * zoom * (3 - 2 * zoom);
        const f = new THREE.Vector3(0, 0, .15).lerp(hp.clone().setY(0), z);
        focus.lerp(f, 1 - Math.exp(-dt * 3));
        const dist = (narrow ? 7.4 : 4.9) + ((narrow ? 4.2 : 2.9) - (narrow ? 7.4 : 4.9)) * z;   // phones: further back, the whole country fits
        const ang = -.4 + prog * .8 + yawU - (1 - aCam) * 1.4;                 // on arrival it also turns into place
        const hgt = 3.9 + (2.1 - 3.9) * z + (1 - aCam) * 5;
        const want = new THREE.Vector3(focus.x + Math.sin(ang) * dist * .55, hgt + pitchU * 2, focus.z + Math.cos(ang) * dist);
        if (a < 2.8) camPos.copy(want); else camPos.lerp(want, 1 - Math.exp(-dt * 4));
        // from the map to the planet: the camera rises and draws back in one long arc while France flies apart into the globe
        const e = smooth(clamp(tr / .9)), arc = Math.sin(e * Math.PI);
        const look = v.set(focus.x + (narrow ? 0 : -.3 * z), 0, focus.z + (narrow ? -.45 * z : 0)).lerp(G0, e).clone();
        cam.position.copy(camPos).lerp(new THREE.Vector3(G0.x, G0.y + .45, G0.z + (narrow ? 10.5 : 7.4)), e); cam.position.y += arc * 1.3; cam.position.z += arc * .8;
        cam.lookAt(look);   // phones: the light sits lower, between the title and the card
        stops.forEach(s => {
          const on = s.i === cur, k = ((now / 1000 + s.i * .4) % 1.8) / 1.8;
          s.ring.scale.setScalar(1 + k * 2.4); s.ring.material.opacity = (1 - k) * (on ? 1 : .35);
          s.pool.material.opacity += ((on ? .55 : 0) - s.pool.material.opacity) * .08;
          s.beam.material.opacity = on ? 1 : .35; s.spot.material.opacity = on ? 1 : .4;
        });
        stops.forEach((s, i) => { v.copy(s.top).project(cam); const pin = pins[i]; pin.style.left = ((v.x + 1) / 2 * W).toFixed(1) + 'px'; pin.style.top = ((1 - v.y) / 2 * H).toFixed(1) + 'px'; pin.style.opacity = v.z < 1 ? (+pin.dataset.k || 0).toFixed(2) : '0'; });
        // ---- the planet ----
        gW.visible = tr > 0;
        if (tr > 0) {
          const fm = clamp(tr / .3);
          fadeMap(fm); dotMat.uniforms.fade.value = tr > .02 ? 0 : 1;
          morphMat.uniforms.uM.value = clamp((tr - .02) / .8); morphMat.uniforms.scale.value = dotMat.uniforms.scale.value;
          const gb = smooth(clamp((tr - .35) / .5));
          body.material.opacity = gb; rimMat.uniforms.op.value = gb; gridMat.opacity = .07 * gb;
          section.classList.toggle('g2', tr > .15); section.classList.toggle('g3', tr > .75);
          // where it faces: France, then once round (westward: the Atlantic, the Americas, the Pacific, Asia, back home)
          // with the scroll, plus what the hand added (a drag that glides to a stop, or a clicked country)
          if (tr < 1) { offY *= .9; offX *= .9; tgt = null; }
          if (tgt) { const k = 1 - Math.exp(-dt * 3.5); offY += (tgt[0] - offY) * k; offX += (tgt[1] - offX) * k; if (Math.abs(tgt[0] - offY) + Math.abs(tgt[1] - offX) < .002) tgt = null; }
          else if (!dragging) { offY += gvy * dt; offX = clamp(offX + gvx * dt, -.8, .8); const fr = Math.exp(-dt * 2.6); gvy *= fr; gvx *= fr; }
          // the tour slows where there is work to see (Africa, the Americas, the Gulf) and hurries over the empty Pacific
          const TOUR = [[0, 2.4, 46.6], [.22, -12, 12], [.48, -75, 5], [.62, -235, 28], [.8, -312, 30], [1, -357.6, 46.6]];
          let q = 1; while (q < TOUR.length - 1 && spin > TOUR[q][0]) q++;
          const s0 = TOUR[q - 1], s1 = TOUR[q], u = smooth(clamp((spin - s0[0]) / (s1[0] - s0[0])));
          const bY = faceY(s0[1] + (s1[1] - s0[1]) * u), bX = faceX(s0[2] + (s1[2] - s0[2]) * u) * .85;
          const kk = 1 - Math.exp(-dt * 6); gy += wrap(bY + offY - gy) * kk; gx += (bX + offX - gx) * kk;
          gW.rotation.x = gx; gY.rotation.y = gy; gW.updateMatrixWorld(true);
          // the country shown: the one turned towards us
          if (tr >= 1) { const cd0 = cam.position.clone().sub(gW.position).normalize(); let bd = -2;
            lands.forEach((L, i) => { L.g.getWorldPosition(v); const d = v.sub(gW.position).normalize().dot(cd0); if (d > bd) { bd = d; curC = i; } }); } else curC = 0;
          gW.rotation.x = gx; gY.rotation.y = gy;
          lands.forEach((L, i) => {
            const lit = smooth(clamp((tr - .78 - i * .012) / .12)), on = i === curC && tr >= 1, k2 = ((now / 1000 + i * .37) % 1.8) / 1.8;
            L.beam.material.opacity = lit * (on ? 1 : .45); L.head.material.opacity = lit * (on ? 1 : .5); L.beam.scale.y = Math.max(.001, lit * (on ? 1.5 : 1));
            L.ring.scale.setScalar(1 + k2 * 2.4); L.ring.material.opacity = lit * (1 - k2) * (on ? 1 : .3);
            L.head.position.y = .24 * (on ? 1.5 : 1);
          });
          arcs.forEach(A => { const k = smooth(clamp((tr - .8 - A.j * .006) / .1)); A.line.geometry.setDrawRange(0, Math.floor(k * AN) * 30);
            const on = A.j + 1 === curC; A.line.material.opacity = k * (on ? .9 : .4);
            const t = ((now / 1000) / 2.6 + A.j * .17) % 1; A.spark.position.copy(A.pts[Math.floor(t * AN)]); A.spark.material.opacity = k * Math.sin(Math.PI * t) * (on ? 1 : .7); });
          if (tr >= 1) showC(curC); else if (!card.classList.contains('off')) { card.classList.add('off'); shownC = -1; }
          // the name of the country in front, over its beam
          cam.updateMatrixWorld(); gW.updateMatrixWorld(true);
          const L = lands[curC]; v.set(0, .26 * 1.5 + .04, 0); L.g.localToWorld(v); const facing = v.clone().sub(gW.position).normalize().dot(cam.position.clone().sub(gW.position).normalize());
          v.project(cam);
          gpin.style.left = ((v.x + 1) / 2 * W).toFixed(1) + 'px'; gpin.style.top = ((1 - v.y) / 2 * H).toFixed(1) + 'px';
          gpin.style.opacity = tr >= 1 && facing > .3 ? '1' : '0';
          // a dot to click on every country turned towards us
          const cd = cam.position.clone().sub(gW.position).normalize();
          gds.forEach((b, i) => { lands[i].g.localToWorld(v.set(0, .02, 0)); const fc = v.clone().sub(gW.position).normalize().dot(cd), vis = tr >= 1 && fc > .15;
            v.project(cam); b.style.left = ((v.x + 1) / 2 * W).toFixed(1) + 'px'; b.style.top = ((1 - v.y) / 2 * H).toFixed(1) + 'px';
            b.style.opacity = vis ? Math.min(1, (fc - .15) * 4).toFixed(2) : '0'; b.classList.toggle('v', vis); b.classList.toggle('on', i === curC);
            b._x = (v.x + 1) / 2 * W; b._y = (1 - v.y) / 2 * H; b._v = vis && fc > .35; });
          // a country standing alone on screen keeps its name (Europe is too crowded: there, the name comes on hover)
          gds.forEach(b => { let alone = b._v && b._x > 70 && b._x < W - 70; if (alone) for (const o of gds) if (o !== b && o._v && Math.hypot(o._x - b._x, o._y - b._y) < 90) { alone = false; break; } b.classList.toggle('lb', alone); });
          renderer.domElement.dataset.cursor = 'Drag';
        } else if (gW.userData.was) { fadeMap(0); dotMat.uniforms.fade.value = 1; gpin.style.opacity = '0'; gds.forEach(b => { b.style.opacity = '0'; b.classList.remove('v'); }); delete renderer.domElement.dataset.cursor; }
        gW.userData.was = tr > 0;
        renderer.render(scene, cam);
      }
    };
  }

  // mount on /about, unmount elsewhere
  let mounted = null;
  function route() {
    const here = /^\/about\/?$/.test(location.pathname);
    if (mounted && (!here || !mounted.alive())) { mounted(); mounted = null; }
    if (!mounted && here) { try { mounted = mount(); } catch (e) { console.warn('about', e); mounted = null; } if (mounted) requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('vfx-about-in'))); }   // (the page may show: site.js)
  }
  const ready = () => new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
  ready().then(() => setInterval(() => { if (window.THREE) route(); }, 150));
})();
