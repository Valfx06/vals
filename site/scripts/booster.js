/* VAL FX booster pack (prototype), shared by the home page and the Projects page.
   Three air-filled foil packs (black, silver, gold) turn together in the middle, like a carousel; the visitor picks one
   (the cards inside come in the same finish). The visitor tears it open by hand (grab the top strip along the dotted
   line and drag across: the strip rolls off). Its two sides peel apart and fall (a cloth simulation made in Blender,
   packsim.py), then the first card bursts out into a close-up in a flash of light, and the others fan out behind it,
   held like a hand of cards. Leaving the section puts the pack back, ready to be chosen again. Drag the hand (or use the arrows) to bring a card to the front; click the front card: it turns
   white and comes at the screen, and the project opens under a white veil (no visible loading).
   window.VFXBooster.need()                 loads three.js (and its room lighting) if the page does not have it yet
   window.VFXBooster.mount(host, options)   builds it inside host (a positioned box); options:
       projects  [{ href, title|name, sub, cat, bg, all }]   (all: the "see every project" card)
       go        href => navigation
     returns { set({ grow, active }), reset(), state(), destroy() } */
(() => {
  if (window.VFXBooster) return;
  // phones and tablets (touch, no mouse): the same picture in far less memory. A phone's browser closes a page that
  // holds too much ("a problem repeatedly occurred"), so there the drawings are made at the size the screen can show
  // and are let go once they are on the graphics card. On a computer nothing changes.
  const LOWMEM = matchMedia('(hover: none) and (pointer: coarse)').matches, LOGO_MAX = 1024;
  const drop = c => { if (c && c.getContext) c.width = c.height = 0; };   // (frees a canvas at once on iOS)
  const T = '/vendor/three/';
  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  async function need() {
    const pending = !window.THREE && document.querySelector('script[src*="three.min.js"]');
    if (pending) await new Promise(r => { pending.addEventListener('load', r); pending.addEventListener('error', r); setTimeout(r, 6000); });
    if (!window.THREE) await load(T + 'build/three.min.js');
    if (!THREE.RoomEnvironment) await load(T + 'examples/js/environments/RoomEnvironment.js');
  }
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outCubic = t => 1 - Math.pow(1 - t, 3);
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const FONT = '"BDO Grotesk Variable","BDO Grotesk",Inter,Arial,sans-serif';

  // what each project card says (by the project's address); the client's logo from /logos/clients
  const META = {
    rbleipzig: { desc: 'Matchday posters, player announcements and milestone visuals for RB Leipzig, across the Bundesliga and the Champions League.', title: 'Matchday Design', client: 'RB Leipzig', type: 'Social media', logo: ['rbleipzig.webp', 'dark'] },
    panamallstarz: { desc: 'The season identity of Panam All Starz in the Kings League: matchdays, line-ups, results and the club\'s big moments.', title: 'Kings League Season', client: 'Panam All Starz', type: 'Season campaign', logo: ['panam.webp', 'dark'] },
    palmsbet: { desc: 'Campaign visuals for Palms Bet around football fixtures and athletes, made for social media.', title: 'Sports Campaign', client: 'Palms Bet', type: 'Campaign', logo: ['palmsbet.png', 'dark'] },
    matchdayvisuals: { line: 'Matchday posters in story format', desc: 'A personal series for players: transfers, milestones and the big games, in a matchday style.', title: 'Matchday Visuals', client: 'Matchday', type: 'Athletes', logo: null },
    portfolio: { desc: 'Every project, in one place.', title: 'All Projects', client: 'VAL FX', type: 'Portfolio', logo: null }
  };
  // one booster per project, in this order: black and silver in turn, the client's logo(s) in place of the VAL mark,
  // the art panel in the project's colours. page: opened through the card itself (the card turns, its back is the page)
  // a project's foil: chrome in its colours (front and back), its panel, its ink
  const tone = (base, panel, smoke, light, ink, shadow, mark, inner) => ({ base, baseB: base, panel, panelB: panel, smoke, smokeB: smoke, light, ink, shadow, mark, inner });
  const PROJ = [
    { key: 'rbleipzig', year: '2025 – 2026', big: 'LEIPZIG', design: { c1: '#3d0410', c2: '#c8102e', c3: '#ff9aa8', accent: '#ffffff', ink: '#ffffff', edition: 'BUNDESLIGA EDITION' }, slug: 'rbleipzig', bg: '/assets/RB_leipzig_x_Bundesliga_Lancement_Champiosn_League_Final.jpg', finish: 'black', lines: ['RB', 'LEIPZIG'], sub: 'MATCHDAY DESIGN  ·  BUNDESLIGA', logos: [['/logos/clients/rbleipzig.webp']], page: '/work/portfolio/rbleipzig', panelInk: '#ffffff',
      pal: tone([[0, '#ffe8ec'], [.22, '#d81e36'], [.48, '#fff2f4'], [.72, '#b30d27'], [1, '#f3c9d0']], [[0, '#c8102e'], [.5, '#ffe4e8'], [1, '#9e0b22']], 'rgba(120,0,20,', .25, '#12050a', '#5a0a14', 0xffffff, 0xd83a50) },
    { key: 'panam', year: '2026', big: 'PANAM', design: { c1: '#070708', c2: '#9a0f18', c3: '#ff5a62', accent: '#d8d9de', ink: '#ffffff', edition: 'KINGS LEAGUE EDITION' }, slug: 'panamallstarz', bg: '/assets/panam/card-dragon.jpg', finish: 'black', lines: ['PANAM', 'ALL STARZ'], sub: 'KINGS LEAGUE  ·  SEASON', logos: [['/logos/clients/panam.webp']],
      pal: tone([[0, '#3a0508'], [.25, '#c4161f'], [.5, '#240306'], [.75, '#e0303a'], [1, '#1a0204']], [[0, '#120203'], [.5, '#9a0f17'], [1, '#0a0102']], 'rgba(255,70,70,', .12, '#f6eeee', '#000', 0xffd0d0, 0x8a0c14) },
    { key: 'grenoble', year: '2025 – 2026', big: 'GRENOBLE', design: { c1: '#041a4a', c2: '#1d56b8', c3: '#a9c8ff', accent: '#ffffff', ink: '#ffffff', edition: 'CLUB EDITION' }, finish: 'silver', lines: ['GRENOBLE', 'FOOT 38'], sub: 'GF38  ·  FLOCAGE & SOCIAL', logos: [['/logos/clients/grenoble-blason.png', 'knock']],
      title: 'Grenoble Foot 38', client: 'Grenoble Foot 38', type: 'Club', slug: 'grenoble', page: '/work/portfolio/grenoble', bg: '/assets/grenoble/dom/matchday/j7.jpg', bgY: .1, art: { logo: ['/logos/clients/grenoble-blason.png', 'knock'], bg: ['#0a2f78', '#1d56b8', '#f4f7fd'] },
      pal: tone([[0, '#eef3fc'], [.22, '#2563c9'], [.48, '#f5f8fe'], [.72, '#0b3a8c'], [1, '#d6e2f6']], [[0, '#0b3a8c'], [.5, '#e8eefa'], [1, '#1d56b8']], 'rgba(10,50,140,', .25, '#06163a', '#0b2a66', 0xffffff, 0x2a62c4) },
    { key: 'michou', year: '2026', big: 'MICHOU', design: { c1: '#0b0b0c', c2: '#e3262f', c3: '#ff9aa0', accent: '#ffffff', ink: '#ffffff', edition: 'CREATOR EDITION' }, finish: 'silver', lines: ['MICHOU', '× LEGO'], sub: 'YOUTUBE  ·  LIVE EVENT', logos: [['/logos/clients/michou.jpg', 'michou'], ['/logos/clients/lego.png', 'knock']],
      title: 'Michou × Lego', client: 'Michou × Lego', type: 'Event', slug: 'michoulego', page: '/work/portfolio/michoulego', bg: '/scripts/boosters/michou-lego.jpg',
      pal: tone([[0, '#f4f5f8'], [.22, '#d4d7de'], [.48, '#ffffff'], [.72, '#cdd1d9'], [1, '#eceef2']], [[0, '#ffffff'], [.5, '#f1f2f5'], [1, '#e2e5ea']], 'rgba(60,64,80,', .22, '#0c0c0f', '#3a3c44', 0xffffff, 0xcfd2d9) },
    { key: 'palms', year: '2025', big: 'PALMS', design: { c1: '#020a28', c2: '#1747c8', c3: '#8cbcff', accent: '#e8b84a', ink: '#ffffff', edition: 'CAMPAIGN EDITION' }, slug: 'palmsbet', bg: '/assets/palms/ao-5.jpg', finish: 'black', lines: ['PALMS', 'BET'], sub: 'SPORTS CAMPAIGN', logos: [['/logos/clients/palmsbet.png', 'palmonly']],
      pal: tone([[0, '#0a2a8a'], [.25, '#2f68e6'], [.5, '#061d66'], [.75, '#4580f2'], [1, '#04154d']], [[0, '#04113d'], [.5, '#1747c8'], [1, '#020c2e']], 'rgba(140,210,255,', .14, '#f2f6ff', '#000', 0xf0c24a, 0x1a3ea8) },
    { key: 'matchday', year: '2025 – 2026', big: 'MATCHDAY', design: { c1: '#040405', c2: '#26272c', c3: '#9a9da6', accent: '#e9e9ee', ink: '#ffffff', edition: 'PLAYERS EDITION' }, slug: 'matchdayvisuals', bg: '/assets/matchday/m09.jpg', bgY: .12, finish: 'silver', lines: ['MATCHDAY', 'VISUALS'], sub: 'PLAYERS  ·  MATCHDAY SERIES', logos: null,
      pal: tone([[0, '#4a4c53'], [.25, '#1a1b1f'], [.5, '#5a5c64'], [.75, '#202126'], [1, '#3d3f45']], [[0, '#16171b'], [.5, '#33353c'], [1, '#121317']], 'rgba(170,175,195,', .1, '#f2f2f4', '#000', 0xc9ccd4, 0x3a3b40) }
  ];
  PROJ.forEach(P => { const T = P.pal; P.strip = 'VAL FX PROJECTS'; P.panel = T.panel; P.smoke = T.smoke; P.light = T.light; P.panelInk = P.panelInk || T.ink; });
  // a logo ready to print: the white letters of the Michou title, a logo cut out of its white ground, Palms Bet's black letters in white
  const logoCut = {};
  function prepLogo([src, mode]) {
    return logoCut[src + mode] || (logoCut[src + mode] = loadImg(src).then(im => {
      if (!im) return null;
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, lk = LOWMEM ? Math.min(1, LOGO_MAX / Math.max(iw, ih)) : 1;
      const [c, g] = lk < 1 ? canvas(Math.round(iw * lk), Math.round(ih * lk)) : canvas(iw, ih);
      if (lk < 1) { g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); } else g.drawImage(im, 0, 0);
      if (!mode) return c;
      const W = c.width, H = c.height, d = g.getImageData(0, 0, W, H), px = d.data;
      if (mode === 'michou') {
        for (let i = 0; i < px.length; i += 4) { const lo = Math.min(px[i], px[i + 1], px[i + 2]); if (lo > 205) { px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = 255; } else px[i + 3] = 0; }
      } else if (mode === 'palmonly') {                                     // only the palm tree, left of the words
        for (let i = 0; i < px.length; i += 4) if ((i / 4) % W > W * .3) px[i + 3] = 0;
      } else if (mode === 'palms') {
        for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 0 && Math.max(px[i], px[i + 1], px[i + 2]) < 90) { px[i] = px[i + 1] = px[i + 2] = 255; }
      } else if (mode === 'knock') {                                        // the white ground around the logo, from the edges in
        const seen = new Uint8Array(W * H), st = [];
        const white = k => px[k * 4 + 3] < 10 || Math.min(px[k * 4], px[k * 4 + 1], px[k * 4 + 2]) > 232;
        for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
        while (st.length) { const k = st.pop(); if (seen[k] || !white(k)) continue; seen[k] = 1; px[k * 4 + 3] = 0; const x = k % W;
          if (x > 0) st.push(k - 1); if (x < W - 1) st.push(k + 1); if (k >= W) st.push(k - W); if (k < W * (H - 1)) st.push(k + W); }
      }
      g.putImageData(d, 0, 0);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;                                  // trimmed to what is drawn
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (px[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 <= x0) return c;
      const [t, tg] = canvas(x1 - x0 + 2, y1 - y0 + 2); tg.drawImage(c, -x0, -y0); if (LOWMEM) drop(c); return t;
    }));
  }
  // the white veil: laid over everything when a card opens its project, kept while the page changes (in place or
  // by a full load: a small script in <head> lays it again at once), then lifted when the project page is there
  function whiteVeil(to) {
    let w = document.getElementById('vfx-white');
    if (!w) { w = document.createElement('div'); w.id = 'vfx-white'; w.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#000;opacity:0;pointer-events:none;transition:opacity .25s ease'; document.documentElement.appendChild(w); setTimeout(() => { if (w.isConnected) { w.style.transition = 'opacity .4s'; w.style.opacity = '0'; setTimeout(() => w.remove(), 450); } }, 6000); requestAnimationFrame(() => requestAnimationFrame(() => (w.style.opacity = '1'))); }
    w.dataset.to = to; return w;
  }
  function whiteOut() {
    const w = document.getElementById('vfx-white'); if (!w || w.dataset.out) return; w.dataset.out = '1';
    const to = w.dataset.to, t0 = performance.now();
    (function check() {
      const here = (location.pathname.replace(/\/$/, '') || '/') === to, ready = here && document.readyState === 'complete' && (document.querySelector('#main') || document.body).getBoundingClientRect().height > 200;
      if (!ready && performance.now() - t0 < 4000) return setTimeout(check, 60);
      setTimeout(() => { w.style.transition = 'opacity .45s cubic-bezier(.4,0,.2,1)'; w.style.opacity = '0'; setTimeout(() => w.remove(), 500); try { sessionStorage.removeItem('vfx-white'); } catch (e) {} }, 60);
    })();
  }
  try {                                                                    // arrived here by a full page load under the veil
    const v = JSON.parse(sessionStorage.getItem('vfx-white') || 'null');
    if (v && Date.now() - v.t < 8000) { const w = whiteVeil(v.to); w.style.transition = 'none'; w.style.opacity = '1'; whiteOut(); }
  } catch (e) {}
  const slugOf = h => (h || '').replace(/[?#].*$/, '').replace(/\/$/, '').split('/').pop();

  // the VAL mark as vector outlines (val-shapes.json): drawn on canvas and extruded in 3D
  let shapesP = null;
  const shapes = () => shapesP || (shapesP = fetch('/scripts/val-shapes.json').then(r => r.json()).catch(() => null));
  const MARK = { x0: 60.06, x1: 2671.14, y0: 87.97, y1: 2503.53 };
  function markPath(g, S, cx, cy, w) {
    const k = w / (MARK.x1 - MARK.x0), mx = (MARK.x0 + MARK.x1) / 2, my = (MARK.y0 + MARK.y1) / 2;
    g.beginPath();
    S.forEach(poly => poly.forEach(([x, y], i) => { const X = cx + (x - mx) * k, Y = cy + (y - my) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }));
    g.closePath();
  }
  const MARK_RATIO = (MARK.y1 - MARK.y0) / (MARK.x1 - MARK.x0);

  // ---------- canvas helpers ----------
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const chromeGrad = (g, x0, y0, x1, y1) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    [[0, '#fbfbfb'], [.22, '#9a9a9a'], [.42, '#ffffff'], [.58, '#6f6f6f'], [.78, '#e8e8e8'], [1, '#8a8a8a']].forEach(([o, c]) => gr.addColorStop(o, c));
    return gr;
  };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const fitFont = (g, text, weight, maxW, maxPx) => { g.font = `${weight} ${maxPx}px ${FONT}`; const w = g.measureText(text).width; const px = w > maxW ? maxPx * maxW / w : maxPx; g.font = `${weight} ${px}px ${FONT}`; return px; };
  const spacing = (g, v) => { try { g.letterSpacing = v; } catch (e) {} };
  const loadImg = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  async function whiteLogo(file, mode) {                     // the client's logo as a white silhouette
    if (!file || !window.VFXBlackLogo) return null;
    const u = await window.VFXBlackLogo('/logos/clients/' + file, mode).catch(() => null);
    const im = await loadImg(u); if (!im) return null;
    const [c, g] = canvas(im.width, im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  const fontsReady = () => Promise.race([Promise.all(['900 40px "BDO Grotesk Variable"', '700 40px "BDO Grotesk Variable"', '500 40px "BDO Grotesk Variable"'].map(f => document.fonts ? document.fonts.load(f) : 0)), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

  // ---------- styles of the few page elements around the 3D view ----------
  function css() {
    if (document.getElementById('vb-css')) return;
    const s = document.createElement('style'); s.id = 'vb-css';
    s.textContent = `
      .vb{position:absolute;inset:0;overflow:hidden;touch-action:pan-y;-webkit-tap-highlight-color:transparent;font-family:${FONT};color:#000;user-select:none;-webkit-user-select:none}
      .vb canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
      .vb.ring canvas{-webkit-mask-image:linear-gradient(180deg,#000 0,#000 72%,transparent 100%);mask-image:linear-gradient(180deg,#000 0,#000 72%,transparent 100%)}
      .vb{color:#fff}
      .vb-bg{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
      .vb-glow{position:absolute;left:0;top:0;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,.45) 30%,rgba(255,255,255,.14) 62%,rgba(255,255,255,0));opacity:0;pointer-events:none;will-change:transform,opacity}
      .vb-packs{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity .5s ease}
      .vb-packs .vb-choose button{pointer-events:auto}
      /* the focus view: one card in front, the rest blurred behind, its story beside it */
      .vb-snap{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;transform:scale(1.03);transition:filter .8s cubic-bezier(.2,.7,.2,1)}
      .vb-snap.on{opacity:1} .vb-snap.blur{filter:blur(16px) brightness(.38) saturate(.7)}
      .vb-focus{position:absolute;left:54%;top:50%;transform:translateY(-50%);width:min(420px,36vw);z-index:3;pointer-events:none}
      .vb-focus.on{pointer-events:auto}
      .vb-focus .fx{opacity:0;transform:translateY(18px);transition:opacity .5s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
      .vb-focus.on .fx{opacity:1;transform:none;transition-delay:calc(.45s + var(--d) * 70ms)}
      .vf-head{display:flex;align-items:center;gap:14px;margin-bottom:22px}
      .vf-head img{height:34px;max-width:130px;object-fit:contain;object-position:left center}
      .vf-head small{font-size:10px;font-weight:600;letter-spacing:.22em;color:rgba(255,255,255,.5);white-space:nowrap;text-transform:uppercase}
      .vf-title{display:block;font-weight:1000;text-transform:uppercase;font-size:clamp(30px,3.4vw,56px);line-height:.86;letter-spacing:-.05em}
      .vf-client{display:block;margin-top:12px;font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.62)}
      .vf-desc{margin:20px 0 0;font-size:15px;line-height:1.5;color:rgba(255,255,255,.78);font-weight:400;letter-spacing:-.01em;max-width:38ch}
      .vf-stats{list-style:none;margin:22px 0 0;padding:14px 0 0;border-top:1px solid rgba(255,255,255,.16);display:flex;gap:34px}
      .vf-stats em{display:block;font-style:normal;font-size:9px;font-weight:600;letter-spacing:.2em;color:rgba(255,255,255,.42);text-transform:uppercase;margin-bottom:6px}
      .vf-stats span{font-size:13px;font-weight:700;letter-spacing:-.01em}
      .vf-btns{display:flex;align-items:center;gap:12px;margin-top:28px;flex-wrap:wrap}
      .vf-go{display:inline-flex;align-items:center;gap:10px;height:52px;padding:0 26px;border-radius:999px;border:0;background:#fff;color:#000;font:800 13px/1 ${FONT};letter-spacing:.06em;text-transform:uppercase;cursor:pointer;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s ease;box-shadow:0 0 0 rgba(255,255,255,0)}
      .vf-go:hover{transform:scale(1.04);box-shadow:0 0 34px rgba(255,255,255,.35)}
      .vf-back{height:52px;padding:0 22px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:600 13px/1 ${FONT};letter-spacing:.02em;cursor:pointer;transition:background .25s ease,color .25s ease,border-color .25s ease}
      .vf-back:hover{background:#fff;color:#000;border-color:#fff}
      .vb-back{position:absolute;left:50%;top:13vh;z-index:6;transform:translate(-50%,8px);display:inline-flex;align-items:center;gap:10px;height:42px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:500 14px/1 ${FONT};letter-spacing:-.02em;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .4s ease,transform .4s ease,background .25s ease,color .25s ease,border-color .25s ease}
      .vb-back.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)} .vb-back:hover{background:#fff;color:#000;border-color:#fff}
      @media (max-width:760px){ .vb-back{top:calc(10vh + 6px);height:38px;font-size:13px;padding:0 16px} }
      @media (max-width:760px){ .vb-focus{left:16px;right:16px;width:auto;top:auto;bottom:3vh;transform:none} .vf-head{margin-bottom:12px} .vf-head img{height:26px} .vf-title{font-size:30px} .vf-desc{font-size:13px;margin-top:12px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden} .vf-stats{display:none} .vf-btns{margin-top:16px} .vf-go,.vf-back{height:46px} }
      .vb-choose{position:absolute;left:2.4vw;right:2.4vw;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:space-between;pointer-events:none}
      .vb-choose button{pointer-events:auto} .vb-cmid{display:none!important}
      .vb-choose button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:400 18px/1 ${FONT};cursor:pointer;transition:background .25s ease,color .25s ease,border-color .25s ease}
      .vb-choose button:hover{background:#fff;color:#000;border-color:#fff}
      .vb-cmid{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:min(52vw,320px);text-align:center}
      .vb-cmid small{font-size:11px;font-weight:600;letter-spacing:.14em;color:#8a8a8a;text-transform:uppercase}
      .vb-cmid b{display:block;font-weight:1000;text-transform:uppercase;font-size:clamp(26px,2.8vw,46px);line-height:.85;letter-spacing:-.05em}
      .vb-cmid span{font-size:12px;font-weight:500;color:#9a9a9a}
      .vb-dots{display:flex;gap:7px;margin-top:4px}
      .vb-dots em{display:block;width:22px;height:2px;background:rgba(255,255,255,.2);transition:background .35s ease,width .35s ease}
      .vb-dots em.on{background:#fff;width:38px}
      @media (max-width:760px){ .vb-choose{bottom:calc(4vh + 30px)} .vb-choose button{width:40px;height:40px} }
      .vb-flash{position:absolute;inset:0;z-index:2;background:radial-gradient(ellipse at 50% 46%,#fff 0%,rgba(255,255,255,.92) 35%,rgba(255,255,255,.6) 70%,rgba(255,255,255,.35) 100%);opacity:0;pointer-events:none}
      .vb-hint{position:absolute;left:50%;bottom:6vh;transform:translateX(-50%);display:flex;align-items:center;gap:12px;font-size:13px;font-weight:500;letter-spacing:-.02em;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .5s ease}
      .vb-hint i{position:relative;display:block;width:46px;height:1px;background:rgba(255,255,255,.25);overflow:hidden}
      .vb-hint i:after{content:"";position:absolute;left:0;top:0;height:1px;width:40%;background:#fff;animation:vbrun 1.5s cubic-bezier(.7,0,.3,1) infinite}
      @keyframes vbrun{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}
      .vb-hint.nudge{animation:vbnudge .5s ease}
      @keyframes vbnudge{0%,100%{transform:translateX(-50%)}25%{transform:translateX(calc(-50% - 8px))}75%{transform:translateX(calc(-50% + 8px))}}
      .vb-dot{position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 0 18px rgba(255,255,255,.9);pointer-events:none;opacity:0;transition:opacity .4s ease}
      .vb-dot:after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1px solid rgba(0,0,0,.45);animation:vbping 1.6s ease-out infinite}
      @keyframes vbping{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.5);opacity:0}}
      .vb-nav{position:absolute;left:50%;bottom:4.5vh;transform:translateX(-50%);display:grid;grid-template-columns:auto auto auto;align-items:center;justify-items:center;gap:6px 18px;opacity:0;pointer-events:none;transition:opacity .5s ease}
      .vb-nav.on{opacity:1;pointer-events:auto}
      .vb-nav button{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:400 17px/1 ${FONT};cursor:pointer;transition:background .25s ease,color .25s ease,border-color .25s ease}
      .vb-nav button:hover{background:#fff;color:#000;border-color:#fff}
      .vb-count{font-size:13px;font-weight:700;letter-spacing:.02em;min-width:64px;text-align:center}
      .vb-nav small{grid-column:1 / -1;font-size:11px;font-weight:500;color:#8a8a8a;white-space:nowrap}
      .vb-cap{position:absolute;left:50%;bottom:calc(4.5vh + 78px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s ease;white-space:nowrap}
      .vb-cap small{font-size:12px;font-weight:500;color:#8a8a8a;letter-spacing:-.01em}
      .vb-cap b{display:block;font-weight:900;text-transform:uppercase;font-size:clamp(22px,2.4vw,40px);line-height:.9;letter-spacing:-.05em}
      .vb-cap .wd{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.06em}
      .vb-cap .c{display:inline-block;transform:translateY(105%);transition:transform .55s cubic-bezier(.2,.8,.2,1) calc(var(--i) * 18ms)}
      .vb-cap.on{opacity:1} .vb-cap.on .c{transform:none}
      @media (max-width:760px){ .vb-hint{bottom:4vh;font-size:12px} .vb-nav{bottom:3vh} .vb-cap{bottom:calc(3vh + 74px)} }`;
    document.head.appendChild(s);
  }

  async function mount(host, opt) {
    await need();
    css();
    const S = await shapes();
    await fontsReady();
    const go = opt.go || (h => (location.href = h));
    const siteItems = (opt.projects || []).map(p => ({ href: p.href, bg: p.bg, slug: slugOf(p.href) }));
    const items = PROJ.map(P => {
      const si = siteItems.find(x => x.slug === P.slug), m = META[P.slug] || {};
      return { proj: P, desc: P.desc || m.desc || '', href: P.page || (si && si.href) || null, all: false, bg: P.bg || (si && si.bg) || null, title: P.title || m.title || '', client: P.client || m.client || '', type: P.type || m.type || 'Project', logo: m.logo || null, line: P.line || m.line || null };
    });
    const numbered = items.filter(p => !p.all).length;

    const wrap = document.createElement('div'); wrap.className = 'vb';
    wrap.innerHTML = `<div class="vb-bg"></div><div class="vb-glow"></div><div class="vb-packs"></div><div class="vb-flash"></div><div class="vb-dot"></div><div class="vb-hint"><span>Drag along the top to tear the pack open</span><i></i></div><div class="vb-cap"></div><div class="vb-focus"><div class="vf-head fx" style="--d:0"><img alt=""><small></small></div><b class="vf-title fx" style="--d:1"></b><span class="vf-client fx" style="--d:2"></span><p class="vf-desc fx" style="--d:3"></p><ul class="vf-stats fx" style="--d:4"></ul><div class="vf-btns fx" style="--d:5"><button class="vf-go">Enter the project <span>↗</span></button><button class="vf-back">Back</button></div></div><div class="vb-nav"><button class="vb-prev" aria-label="Previous card">←</button><span class="vb-count"></span><button class="vb-next" aria-label="Next card">→</button><small></small></div>`;
    host.appendChild(wrap);
    const focusEl = wrap.querySelector('.vb-focus'), glowEl = wrap.querySelector('.vb-glow'), bg = wrap.querySelector('.vb-bg'), flashEl = wrap.querySelector('.vb-flash'), dot = wrap.querySelector('.vb-dot'), hint = wrap.querySelector('.vb-hint'), cap = wrap.querySelector('.vb-cap'), nav = wrap.querySelector('.vb-nav'), count = wrap.querySelector('.vb-count');

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 1.75));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.physicallyCorrectLights = true;
    wrap.querySelector('.vb-glow').after(renderer.domElement);
    const snap = document.createElement('canvas'); snap.className = 'vb-snap'; renderer.domElement.before(snap);   // the scene behind the focused card, frozen and blurred
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // a photo studio for the chrome: soft boxes (bright bands) over a grey room, so the mirror parts read as metal
    scene.environment = (() => {
      const [c, g] = canvas(1024, 512);
      const sky = g.createLinearGradient(0, 0, 0, 512);
      [[0, '#ffffff'], [.3, '#b9bbbf'], [.48, '#55575c'], [.52, '#2a2b2e'], [.7, '#6d6f74'], [1, '#9a9ca0']].forEach(([o, col]) => sky.addColorStop(o, col));
      g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
      g.fillStyle = '#fff'; [[90, 150, 70, 170], [400, 120, 40, 220], [600, 170, 120, 60], [860, 130, 60, 200]].forEach(([x, y, w, h]) => { g.filter = 'blur(6px)'; g.fillRect(x, y, w, h); });
      g.filter = 'none'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 225, 1024, 10);
      const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
      const env = pmrem.fromEquirectangular(t).texture; t.dispose(); return env;
    })();
    const FOV = 28, CAMZ = 9;
    const cam = new THREE.PerspectiveCamera(FOV, 1, .1, 60); cam.position.set(0, 0, CAMZ);
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(4, 2, -4); scene.add(rim);
    const flash = new THREE.PointLight(0xffffff, 0, 6, 2); scene.add(flash);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = Math.min(window.VFX_LITE ? 1 : 8, maxAniso); if (srgb) t.encoding = THREE.sRGBEncoding; return t; };

    // light mode (lang.js): the same prints and metals, without the varnish layer and the fine relief, the costliest part of each pixel
    const plain = m => { if (window.VFX_LITE) { m.clearcoat = 0; m.bumpMap = null; } return m; };

    // =============== the pack ===============
    const PW = 1.75, PH = 2.5, CR = .07, BUL = .16, CUT = PH / 2 - CR - .1;   // width, height, thin seals, how puffed up, tear line
    // an air-filled pillow: puffed up almost to the edges, rounded steeply there, gathered in small pinches all around
    const zf = (x, y, back) => {
      const ax = Math.abs(x) / (PW / 2), dSeal = PH / 2 - CR - Math.abs(y);
      const sx = Math.pow(Math.max(0, 1 - Math.pow(ax, 5)), .38), sy = Math.pow(smooth(clamp(dSeal / .32)), .6);
      let z = .004 + BUL * sx * sy;
      const edge = Math.max(clamp(1 - (1 - ax) / .16), dSeal >= 0 ? clamp(1 - dSeal / .3) : 0);
      const pinch = ax > .55 ? Math.sin(y * 19 + Math.sin(y * 4.3) * 2.4) * Math.sin(y * 7.1 + 1) : Math.sin(x * 30 + Math.sin(x * 6 + (y > 0 ? 0 : 2)) * 2);
      z *= 1 - edge * edge * .12 * (pinch * .5 + .5);
      // big soft dents (the air pushes the foil unevenly)
      z += (.007 * Math.sin(x * 4.5 + y * 2.2) * Math.sin(y * 3.7 - x * 1.6) + .004 * Math.sin(x * 11 - y * 6)) * sx * sy;
      if (back) z += .01 * Math.exp(-Math.pow(x / .035, 2)) * clamp(dSeal / .05 + 1);   // the fin seal down the back
      return Math.max(.002, z);
    };
    const jag = x => .011 * (Math.abs((((x * 30) % 2) + 2) % 2 - 1) - .5);                // the torn edge
    function sheet(rows, nx, side) {
      const pos = [], uv = [], idx = [];
      rows.forEach(fy => { for (let i = 0; i <= nx; i++) {
        const x = -PW / 2 + PW * i / nx, y = fy(x), xs = x * (1 - .006 * (Math.sin(y * 17 + Math.sin(y * 4) * 2) + 1) * Math.pow(Math.abs(x) / (PW / 2), 10));   // the outline pinched in places
        pos.push(xs, y, side * zf(x, y, side < 0)); uv.push(side > 0 ? x / PW + .5 : .5 - x / PW, y / PH + .5);
      } });
      for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < nx; i++) {
        const a = r * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
        if (side > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals(); g.userData.base = Float32Array.from(pos);
      return g;
    }
    const NX = 120, NB = 150, NC = 14, rowsBody = [], rowsCap = [];
    for (let r = 0; r <= NB; r++) { const y = -PH / 2 + (CUT + PH / 2) * r / NB; rowsBody.push(r === NB ? (x => CUT + jag(x)) : (() => y)); }
    for (let r = 0; r <= NC; r++) { const y = CUT + (PH / 2 - CUT) * r / NC; rowsCap.push(r === 0 ? (x => CUT + jag(x)) : (() => y)); }

    // ---- its print: iridescent chrome foil, a smoky art panel, black ink; three maps: colour / roughness+metal / relief ----
    const FW = 1024, FH = Math.round(FW * PH / PW), CRP = CR / PH * FH, CUTP = (PH / 2 - CUT) / PH * FH;
    const AX = FW * .31, AY = CRP + 44, AW = FW - AX - 48, AH = FH - 2 * CRP - 88;   // the art panel
    const clients = items.filter(p => !p.all).map(p => p.client.toUpperCase()).join('  ·  ');
    // the three finishes (base foil, the art panel, the smoke in it, the ink, the raised mark)
    const PALS = {
      black: { name: 'Black', sub: 'Onyx edition', base: [[0, '#4a4c53'], [.25, '#1a1b1f'], [.5, '#5a5c64'], [.75, '#202126'], [1, '#3d3f45']], baseB: [[0, '#2c2d32'], [.5, '#46484f'], [1, '#25262a']],
        panel: [[0, '#16171b'], [.5, '#33353c'], [1, '#121317']], panelB: [[0, '#1c1d21'], [.5, '#2c2e33'], [1, '#141518']], smoke: 'rgba(170,175,195,', smokeB: 'rgba(150,152,160,', light: .1, ink: '#f2f2f4', shadow: '#000', mark: 0xc9ccd4, inner: 0x55575e },
      silver: { name: 'Silver', sub: 'Chrome edition', base: [[0, '#eef0f5'], [.22, '#d2cbec'], [.48, '#eef2f8'], [.72, '#c2d0ec'], [1, '#e7e4f2']], baseB: [[0, '#d4d6dc'], [.4, '#b3b5bc'], [.7, '#dadce2'], [1, '#bcbec4']],
        panel: [[0, '#c5cdec'], [.5, '#e9e4f7'], [1, '#b7c4e8']], panelB: [[0, '#8d8f96'], [.5, '#c9cbd0'], [1, '#7e8087']], smoke: 'rgba(70,80,150,', smokeB: 'rgba(25,25,30,', light: .25, ink: '#0c0c0f', shadow: '#2a2c40', mark: 0xffffff, inner: 0xd9dbe2 },
      gold: { name: 'Gold', sub: 'Collector edition', base: [[0, '#fff0c2'], [.22, '#d9ae55'], [.48, '#fff6da'], [.72, '#c99a3e'], [1, '#f2d68e']], baseB: [[0, '#e6c77e'], [.5, '#b88b33'], [1, '#e9cf8f']],
        panel: [[0, '#e8c977'], [.5, '#fff0c9'], [1, '#d6ad5a']], panelB: [[0, '#b38a3a'], [.5, '#e2c27a'], [1, '#a67d2e']], smoke: 'rgba(130,85,20,', smokeB: 'rgba(90,60,15,', light: .25, ink: '#1a1206', shadow: '#5a3c0c', mark: 0xffd27a, inner: 0xe8cf8f }
    };
    function packFace(front, pal, proj, logos) {
      const [cc, c] = canvas(FW, FH), [cm, m] = canvas(FW, FH), [cb, b] = canvas(FW, FH);
      // chrome that shifts from silver to lavender and ice blue
      const base = c.createLinearGradient(0, 0, FW, FH);
      (front ? pal.base : pal.baseB).forEach(([o, col]) => base.addColorStop(o, col));
      c.fillStyle = base; c.fillRect(0, 0, FW, FH);
      m.fillStyle = 'rgb(0,28,255)'; m.fillRect(0, 0, FW, FH);
      b.fillStyle = '#808080'; b.fillRect(0, 0, FW, FH);
      b.save(); b.filter = 'blur(5px)';
      for (let i = 0; i < 45; i++) {                                          // a few soft creases in the foil (relief only)
        let x = Math.random() * FW, y = Math.random() * FH, a = Math.random() * Math.PI * 2; const len = 60 + Math.random() * 160;
        b.strokeStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${.025 + Math.random() * .035})`; b.lineWidth = 2 + Math.random() * 4;
        b.beginPath(); b.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (Math.random() - .5) * .5; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; b.lineTo(x, y); } b.stroke();
      }
      b.restore();
      // thin crimped seals, top and bottom
      [[0, CRP], [FH - CRP, FH]].forEach(([y0, y1]) => { for (let x = 0; x < FW; x += 6) { b.fillStyle = (x / 6) % 2 ? '#4a4a4a' : '#bdbdbd'; b.fillRect(x, y0, 3, y1 - y0); } });
      // the art panel: smoke swirling in the foil
      c.save(); rr(c, AX, AY, AW, AH, 28); c.clip();
      const pg = c.createLinearGradient(AX, AY, AX + AW, AY + AH);
      (proj && front ? proj.panel : front ? pal.panel : pal.panelB).forEach(([o, col]) => pg.addColorStop(o, col));
      c.fillStyle = pg; c.fillRect(AX, AY, AW, AH);
      const tone = proj && front ? proj.smoke : front ? pal.smoke : pal.smokeB, lt = proj && front ? proj.light : pal.light;
      const blob = (x, y, r, col) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
      for (let i = 0; i < 5; i++) blob(AX + Math.random() * AW, AY + Math.random() * AH, 220 + Math.random() * 280, `${tone}${.1 + Math.random() * .1})`);   // depth
      for (let i = 0; i < 3; i++) blob(AX + AW * (.2 + Math.random() * .6), AY + AH * (.1 + Math.random() * .5), 200 + Math.random() * 220, `rgba(255,255,255,${lt * (.7 + Math.random() * .6)})`);   // light
      const sheen = c.createLinearGradient(AX, AY, AX + AW, AY + AH);                                  // a satin sheen across it
      sheen.addColorStop(.28, 'rgba(255,255,255,0)'); sheen.addColorStop(.42, `rgba(255,255,255,${lt * .8})`); sheen.addColorStop(.56, 'rgba(255,255,255,0)');
      c.fillStyle = sheen; c.fillRect(AX, AY, AW, AH);
      if (proj && front && proj.photoImg) {                               // the project's photo, fading into the panel at the bottom
        const im = proj.photoImg, k2 = Math.max(AW / im.width, AH * .86 / im.height), w = im.width * k2, h = im.height * k2;
        c.drawImage(im, AX + (AW - w) / 2, AY, w, h);
        const fade = c.createLinearGradient(0, AY + AH * .42, 0, AY + AH * .86); fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(1, proj.panel[1][1]);
        c.fillStyle = fade; c.fillRect(AX, AY, AW, AH); c.fillStyle = proj.panel[1][1]; c.fillRect(AX, AY + AH * .86, AW, AH * .14);
      }
      c.restore();
      m.fillStyle = 'rgb(0,60,230)'; rr(m, AX, AY, AW, AH, 28); m.fill();
      // black ink: drawn on the three maps at once (matte, not metal, a hair raised)
      const ink = draw => { [[c, pal.ink], [m, 'rgb(0,160,0)'], [b, '#a0a0a0']].forEach(([g, col]) => { g.save(); g.fillStyle = g.strokeStyle = col; draw(g); g.restore(); }); };
      // the big title running up the left strip
      ink(g => { g.translate(FW * .155, FH - CRP - 60); g.rotate(-Math.PI / 2); g.textBaseline = 'middle'; spacing(g, '4px'); const st = proj ? proj.strip : 'VAL FX PROJECTS'; fitFont(g, st, 900, FH - 2 * CRP - 130, 190); g.fillText(st, 0, 0); });
      ink(g => { g.font = `600 17px ${FONT}`; spacing(g, '2px'); g.textAlign = 'right'; g.fillText('VFX-PK01', FW - 70, CUTP + 46); g.fillText('SERIES 01  ·  2026', FW - 70, CUTP + 70); });
      if (front) {
        // the tear line: a perforation and a small word
        ink(g => { g.setLineDash([12, 9]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(30, CUTP); g.lineTo(FW - 30, CUTP); g.stroke(); g.setLineDash([]);
          g.font = `700 16px ${FONT}`; spacing(g, '4px'); g.textAlign = 'center'; g.fillText(`◂  ${window.VFXT ? window.VFXT('TEAR TO OPEN') : 'TEAR TO OPEN'}  ▸`, FW / 2, CUTP - 14); });
        // under the raised chrome mark: its soft shadow printed on the panel
        if (logos && logos.length) {                                       // the client's logo(s), printed on the panel (matte, a hair raised)
          logos = logos.slice();
          const cx = AX + AW / 2, cy = AY + AH * .3, two = logos.length > 1, bw = two ? AW * .4 : AW * .7, bh = two ? AH * .3 : AH * .4;
          let spots = two ? [cx - AW * .235, cx + AW * .235] : [cx];
          if (proj.photoImg) { const L0 = logos[0]; if (L0) { const k3 = Math.min(AW * .36 / L0.width, AH * .14 / L0.height), w3 = L0.width * k3, h3 = L0.height * k3, x3 = AX + AW - 44 - w3, y3 = AY + AH - 250 - h3 * .55;
            c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.drawImage(L0, x3, y3, w3, h3); c.restore(); m.drawImage(tinted(L0, 'rgb(0,170,0)'), x3, y3, w3, h3); } logos = []; }
          logos.forEach((L, i) => { if (!L) return; const k2 = Math.min(bw / L.width, bh / L.height), w = L.width * k2, h = L.height * k2, x = spots[i] - w / 2, y = cy - h / 2;
            c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 28; c.shadowOffsetY = 10; c.drawImage(L, x, y, w, h); c.restore();
            m.drawImage(tinted(L, 'rgb(0,170,0)'), x, y, w, h); b.globalAlpha = .55; b.drawImage(tinted(L, '#b4b4b4'), x, y, w, h); b.globalAlpha = 1; });
          if (two) { c.save(); c.fillStyle = proj.panelInk; c.font = `300 90px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×', cx, cy); c.restore(); }
        } else if (S) { c.save(); c.filter = 'blur(16px)'; c.globalAlpha = .5; c.fillStyle = pal.shadow; markPath(c, S, AX + AW / 2 + 10, AY + AH * .3 + 16, 460); c.fill('evenodd'); c.restore(); }
        const L1 = proj ? proj.lines : ['PROJECT', 'PACK'], sub1 = proj ? proj.sub : `1 PACK  ·  ${numbered} PROJECT CARDS`;
        [[c, proj ? proj.panelInk : pal.ink], [m, 'rgb(0,160,0)'], [b, '#a0a0a0']].forEach(([g, col]) => { g.save(); g.fillStyle = col;
          const x = AX + 40, y = AY + AH - 250; g.font = `900 76px ${FONT}`; spacing(g, '-2px'); L1.forEach((l, i) => { fitFont(g, l, 900, AW - 80, 76); g.fillText(l, x, y + i * 70); });
          g.font = `600 18px ${FONT}`; spacing(g, '2px'); g.fillText(sub1, x, y + 130); if (!proj) { fitFont(g, clients, 600, AW - 80, 16); g.fillText(clients, x, y + 158); } g.restore(); });
      } else {
        ink(g => { const x = AX + 40, y = AY + 120; g.font = `900 60px ${FONT}`; spacing(g, '-1px'); g.fillText('VAL FX', x, y);
          g.font = `500 24px ${FONT}`; spacing(g, '0px'); [window.VFX_LANG === 'fr' ? `Contient ${numbered} cartes projet.` : `Contains ${numbered} project cards.`, 'Each card opens one project.', 'Tear along the top line to open.'].map(l => window.VFXT ? window.VFXT(l) : l).forEach((l, i) => g.fillText(l, x, y + 60 + i * 36)); });
      }
      ink(g => { let x = FW - 330; const y = FH - CRP - 150; for (let i = 0; i < 44; i++) { const w = [2, 3, 5, 2, 4][i % 5]; g.fillRect(x, y, w, 80); x += w + 3; } g.font = `500 15px ${FONT}`; spacing(g, '2px'); g.fillText('3 760 2026 0101 4', FW - 330, y + 104); });
      return { map: tex(cc, true), rm: tex(cm), bump: tex(cb) };
    }
    // a premium pack, drawn on three maps (colour / roughness+metal / relief): the edition's colour edge to edge, chrome
    // prism rays fanning out from a chrome halo, the client's logo (or photo) inside it, guilloche rings, the name below
    const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
    function packFace2(front, P, logos) {
      const Dz = P.design, [cc, c] = canvas(FW, FH), [cm, m] = canvas(FW, FH), [cb, b] = canvas(FW, FH);
      const cx = FW / 2, cy = FH * .43, R0 = FW * .25, all = (fn, cs, ms, bs) => [[c, cs], [m, ms], [b, bs]].forEach(([g, st]) => { if (st == null) return; g.save(); g.fillStyle = g.strokeStyle = st; fn(g); g.restore(); });
      // the ground: deep at the ends, the edition's colour in the middle; satin metal
      let gr = c.createLinearGradient(0, 0, FW * .3, FH); gr.addColorStop(0, Dz.c1); gr.addColorStop(.45, Dz.c2); gr.addColorStop(1, Dz.c1); c.fillStyle = gr; c.fillRect(0, 0, FW, FH);
      m.fillStyle = 'rgb(0,85,150)'; m.fillRect(0, 0, FW, FH); b.fillStyle = '#808080'; b.fillRect(0, 0, FW, FH);
      // prism rays: every other one mirror chrome, so they light up in turn as the pack turns
      const N = 60, RR = FH * 1.3;
      for (let i = 0; i < N; i += 2) {
        const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
        all(g => { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * RR, cy + Math.sin(a0) * RR); g.lineTo(cx + Math.cos(a1) * RR, cy + Math.sin(a1) * RR); g.closePath(); g.fill(); },
          hexA(Dz.c3, front ? .11 : .05), Dz.soft ? 'rgb(0,70,120)' : 'rgb(0,14,255)', null);
      }
      // the light of the halo, and the edges sinking into the dark
      gr = c.createRadialGradient(cx, cy, R0 * .6, cx, cy, FH * .78); gr.addColorStop(0, hexA(Dz.c3, front ? .32 : .15)); gr.addColorStop(.35, hexA(Dz.c2, 0)); gr.addColorStop(1, hexA(Dz.c1, .82)); c.fillStyle = gr; c.fillRect(0, 0, FW, FH);
      // guilloche: fine rings around the halo (printed and a hair raised)
      for (let r = R0 + 40; r < FH * .9; r += 13) all(g => { g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }, hexA(Dz.c3, .07), null, 'rgba(255,255,255,.05)');
      // thin crimped seals, top and bottom
      [[0, CRP], [FH - CRP, FH]].forEach(([y0, y1]) => { for (let x = 0; x < FW; x += 6) { b.fillStyle = (x / 6) % 2 ? '#4a4a4a' : '#bdbdbd'; b.fillRect(x, y0, 3, y1 - y0); } });
      const ink = (fn, col) => all(fn, col || Dz.ink, 'rgb(0,170,0)', '#a6a6a6');
      if (front) {
        // the tear line
        ink(g => { g.globalAlpha = .7; g.setLineDash([12, 9]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(30, CUTP); g.lineTo(FW - 30, CUTP); g.stroke(); g.setLineDash([]);
          g.font = `700 15px ${FONT}`; spacing(g, '5px'); g.textAlign = 'center'; g.fillText(`◂  ${window.VFXT ? window.VFXT('TEAR TO OPEN') : 'TEAR TO OPEN'}  ▸`, FW / 2, CUTP - 14); });
        // header: the VAL FX mark and name, the edition in a chrome-edged pill
        const hy = CUTP + 70;
        if (S) ink(g => { markPath(g, S, 98, hy, 64); g.fill('evenodd'); });
        ink(g => { g.font = `900 30px ${FONT}`; spacing(g, '1px'); g.textBaseline = 'middle'; g.fillText('VAL FX', 146, hy - 10); g.font = `600 14px ${FONT}`; spacing(g, '4px'); g.globalAlpha = .7; g.fillText('PROJECT PACK  ·  S01', 146, hy + 18); });
        c.font = `800 15px ${FONT}`; spacing(c, '4px'); const ed = Dz.edition, ew = c.measureText(ed).width + 44, ex = FW - 70 - ew;
        all(g => { g.lineWidth = 2.5; rr(g, ex, hy - 22, ew, 44, 22); g.stroke(); }, Dz.accent, 'rgb(0,10,255)', '#c8c8c8');
        ink(g => { g.font = `800 15px ${FONT}`; spacing(g, '4px'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ed, ex + ew / 2, hy + 1); }, Dz.accent);
        // corner marks around the halo
        const bx = FW * .2, by0 = cy - FW * .34, by1 = cy + FW * .34, L = 46;
        [[bx, by0, 1, 1], [FW - bx, by0, -1, 1], [bx, by1, 1, -1], [FW - bx, by1, -1, -1]].forEach(([x, y, sx, sy]) => all(g => { g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke(); }, hexA(Dz.accent, .85), 'rgb(0,10,255)', '#c0c0c0'));
      }
      // the halo: a dark plate, a chrome ring, a fine ring outside it
      all(g => { g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fill(); }, hexA(Dz.c1, .5), 'rgb(0,110,150)', null);
      const ringG = c.createLinearGradient(cx - R0, cy - R0, cx + R0, cy + R0); [[0, '#ffffff'], [.25, Dz.accent], [.5, '#6f7077'], [.75, '#ffffff'], [1, Dz.accent]].forEach(([o, col]) => ringG.addColorStop(o, col));
      all(g => { g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.stroke(); }, ringG, 'rgb(0,8,255)', '#d6d6d6');
      all(g => { g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R0 + 26, 0, Math.PI * 2); g.stroke(); }, hexA(Dz.accent, .7), 'rgb(0,8,255)', '#c0c0c0');
      // inside the halo: the project's photo, the client's logo, or the VAL mark
      if (front && P.photoImg) {
        const im = P.photoImg, k = Math.max(2 * R0 / im.width, 2 * R0 / im.height) * 1.05;
        c.save(); c.beginPath(); c.arc(cx, cy, R0 - 8, 0, Math.PI * 2); c.clip(); c.drawImage(im, cx - im.width * k / 2, cy - R0 * .92, im.width * k, im.height * k); c.restore();
        m.save(); m.fillStyle = 'rgb(0,150,40)'; m.beginPath(); m.arc(cx, cy, R0 - 8, 0, Math.PI * 2); m.fill(); m.restore();
      } else if (front && logos && logos[0]) {
        const L0 = logos[0], k = Math.min(R0 * 1.42 / L0.width, R0 * 1.42 / L0.height), w = L0.width * k, h = L0.height * k;
        c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.drawImage(L0, cx - w / 2, cy - h / 2, w, h); c.restore();
        m.drawImage(tinted(L0, 'rgb(0,160,10)'), cx - w / 2, cy - h / 2, w, h); b.globalAlpha = .6; b.drawImage(tinted(L0, '#bdbdbd'), cx - w / 2, cy - h / 2, w, h); b.globalAlpha = 1;
      } else if (S) {
        all(g => { markPath(g, S, cx, cy, R0 * 1.25); g.fill('evenodd'); }, ringG, 'rgb(0,6,255)', '#dcdcdc');
      }
      if (front) {
        // a second logo (a partner) in a small chrome-edged plate under the halo
        if (logos && (P.photoImg ? logos[0] : logos[1])) {
          const L1 = P.photoImg ? logos[0] : logos[1], k = Math.min(FW * .22 / L1.width, 64 / L1.height), w = L1.width * k, h = L1.height * k, y1 = cy + R0 + 64;
          c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.drawImage(L1, cx - w / 2, y1 - h / 2, w, h); c.restore(); m.drawImage(tinted(L1, 'rgb(0,160,10)'), cx - w / 2, y1 - h / 2, w, h);
        }
        // the name: big, at the bottom, on a darkening ground
        gr = c.createLinearGradient(0, FH * .66, 0, FH); gr.addColorStop(0, hexA(Dz.c1, 0)); gr.addColorStop(.5, hexA(Dz.c1, .72)); gr.addColorStop(1, hexA(Dz.c1, .9)); c.fillStyle = gr; c.fillRect(0, FH * .66, FW, FH * .34);
        const L1n = P.lines, ty = FH * .79;
        ink(g => { g.textBaseline = 'alphabetic'; spacing(g, '-3px'); L1n.forEach((l, i) => { fitFont(g, l, 900, FW - 140, 118); g.fillText(l, 70, ty + i * 104); }); });
        all(g => { g.fillRect(70, ty + L1n.length * 104 - 64, 90, 7); }, Dz.accent, 'rgb(0,8,255)', '#d0d0d0');
        ink(g => { g.font = `700 19px ${FONT}`; spacing(g, '5px'); g.globalAlpha = .8; g.fillText(P.sub, 182, ty + L1n.length * 104 - 57); });
        // the foot: series, a single card, the code
        const fy = FH - CRP - 54;
        ink(g => { g.font = `600 15px ${FONT}`; spacing(g, '4px'); g.globalAlpha = .6; g.fillText('SERIES 01  ·  2026', 70, fy); g.textAlign = 'center'; g.fillText('1 PROJECT CARD', FW / 2, fy); });
        ink(g => { let x = FW - 250; for (let i = 0; i < 30; i++) { const w = [2, 3, 5, 2, 4][i % 5]; g.fillRect(x, fy - 34, w, 40); x += w + 3; } });
        // up the right edge, small: the pack's code
        ink(g => { g.translate(FW - 34, FH * .62); g.rotate(-Math.PI / 2); g.font = `600 13px ${FONT}`; spacing(g, '6px'); g.globalAlpha = .45; g.fillText(`VFX-PK01  ·  ${P.key.toUpperCase()}  ·  VAL FX PROJECTS`, 0, 0); });
      } else {
        ink(g => { g.textAlign = 'center'; g.font = `900 64px ${FONT}`; spacing(g, '-1px'); g.fillText('VAL FX', FW / 2, FH * .74);
          g.font = `600 19px ${FONT}`; spacing(g, '5px'); g.globalAlpha = .75; g.fillText('PROJECT PACK  ·  SERIES 01', FW / 2, FH * .74 + 48);
          g.font = `500 22px ${FONT}`; spacing(g, '0px'); g.globalAlpha = .7; [window.VFX_LANG === 'fr' ? 'Contient 1 carte projet.' : 'Contains 1 project card.', 'Tear along the top line to open.'].map(l => window.VFXT ? window.VFXT(l) : l).forEach((l, i) => g.fillText(l, FW / 2, FH * .74 + 110 + i * 34)); });
      }
      return { map: tex(cc, true), rm: tex(cm), bump: tex(cb) };
    }
    // ---- six other directions for the packs (?vbStyle=1..6): modern, minimal, quiet luxury; no rays ----
    // maps: colour / G roughness + B metal / relief. The coat (clearcoat) of each style is set on the material (STYLE_COAT)
    const STYLE = (q => q ? Math.min(6, +q[1]) : 4)(/[?&]vbStyle=(\d)/.exec(location.search));
    const FINISH = (/[?&]vbFinish=(\w+)/.exec(location.search) || [])[1] || 'chrome';
    const STYLE_COAT = { 1: [.15, .5], 2: [.8, .12], 3: [1, .06], 4: FINISH === 'matte' ? [.08, .7] : [.7, .12], 5: [1, .05], 6: [.45, .3] };
    function packFace3(front, P, logos, st) {
      const Dz = P.design, [cc, c] = canvas(FW, FH), [cm, m] = canvas(FW, FH), [cb, b] = canvas(FW, FH);
      const all = (fn, cs, ms, bs) => [[c, cs], [m, ms], [b, bs]].forEach(([g, sty]) => { if (sty == null) return; g.save(); g.fillStyle = g.strokeStyle = sty; fn(g); g.restore(); });
      const fill = (cs, ms) => { c.fillStyle = cs; c.fillRect(0, 0, FW, FH); m.fillStyle = ms; m.fillRect(0, 0, FW, FH); };
      b.fillStyle = '#808080'; b.fillRect(0, 0, FW, FH);
      const light = Dz.soft;                                               // a light edition (white): dark words
      const T = (text, x, y, font, col, o = {}) => all(g => { g.font = font; spacing(g, o.sp || '0px'); g.textAlign = o.al || 'left'; g.textBaseline = o.bl || 'alphabetic'; if (o.a != null) g.globalAlpha = o.a; g.fillText(text, x, y); }, col, o.m || 'rgb(0,150,0)', o.b || '#9a9a9a');
      // the emblem: the project's photo, or the client's logo, or the VAL mark; spot-gloss (smooth, a hair raised)
      const emblem = (cx, cy, size, o = {}) => {
        if (front && P.photoImg) {
          const im = P.photoImg, k = Math.max(size / im.width, size / im.height) * 1.04, rad = o.round != null ? o.round : size / 2;
          const clip = g => { rr(g, cx - size / 2, cy - size / 2, size, size, rad); };
          c.save(); clip(c); c.clip(); c.drawImage(im, cx - im.width * k / 2, cy - size / 2 - size * .02, im.width * k, im.height * k); c.restore();
          m.save(); m.fillStyle = 'rgb(0,40,0)'; clip(m); m.fill(); m.restore();
          if (o.ring) all(g => { g.lineWidth = o.ring; clip(g); g.stroke(); }, o.ringCol || Dz.accent, 'rgb(0,10,255)', '#cfcfcf');
          const L1 = logos && logos[0];
          if (L1 && !o.noSecond) { const k2 = Math.min(size * .5 / L1.width, size * .14 / L1.height), w = L1.width * k2, h = L1.height * k2; c.drawImage(L1, cx - w / 2, cy + size / 2 + 40, w, h); m.drawImage(tinted(L1, 'rgb(0,40,0)'), cx - w / 2, cy + size / 2 + 40, w, h); }
        } else if (logos && logos[0]) {
          const L0 = logos[0], k = Math.min(size / L0.width, size / L0.height), w = L0.width * k, h = L0.height * k, src = o.tone && o.tone !== 'lum' ? tinted(L0, o.tone) : L0;
          if (o.tone === 'lum') {                                          // tone on tone: the logo's light and shade, in the pack's colour, pressed in
            const [lc, lg] = canvas(Math.ceil(w), Math.ceil(h)); lg.drawImage(L0, 0, 0, w, h); const id = lg.getImageData(0, 0, lc.width, lc.height), d = id.data;
            for (let i = 0; i < d.length; i += 4) { const y = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = y; } lg.putImageData(id, 0, 0);
            c.save(); c.globalCompositeOperation = 'soft-light'; c.drawImage(lc, cx - w / 2, cy - h / 2); c.drawImage(lc, cx - w / 2, cy - h / 2); c.restore();
            m.drawImage(tinted(L0, o.metal || 'rgb(0,30,0)'), cx - w / 2, cy - h / 2, w, h); b.drawImage(lc, cx - w / 2, cy - h / 2);
            return;
          }
          if (o.shadow !== false) { c.save(); c.shadowColor = 'rgba(0,0,0,' + (o.shadow || .35) + ')'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.drawImage(src, cx - w / 2, cy - h / 2, w, h); c.restore(); } else c.drawImage(src, cx - w / 2, cy - h / 2, w, h);
          m.drawImage(tinted(L0, o.metal || 'rgb(0,30,0)'), cx - w / 2, cy - h / 2, w, h); b.globalAlpha = o.emboss || .55; b.drawImage(tinted(L0, '#e0e0e0'), cx - w / 2, cy - h / 2, w, h); b.globalAlpha = 1;
        } else if (S) {
          all(g => { markPath(g, S, cx, cy, size * .9); g.fill('evenodd'); }, o.markCol || (light ? '#0c0c0f' : '#ffffff'), o.metal || 'rgb(0,20,0)', '#d8d8d8');
        }
      };
      const name = P.lines.join(' '), N1 = P.lines;
      const inkC = light ? '#0c0c0f' : '#ffffff', mute = light ? 'rgba(12,12,15,.55)' : 'rgba(255,255,255,.55)';
      const tear = col => all(g => { g.globalAlpha = .55; g.setLineDash([10, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(40, CUTP); g.lineTo(FW - 40, CUTP); g.stroke(); g.setLineDash([]); g.font = `600 13px ${FONT}`; spacing(g, '6px'); g.textAlign = 'center'; g.fillText('TEAR TO OPEN', FW / 2, CUTP - 14); }, col, 'rgb(0,150,0)', '#9a9a9a');
      const seals = () => [[0, CRP], [FH - CRP, FH]].forEach(([y0, y1]) => { for (let x = 0; x < FW; x += 6) { b.fillStyle = (x / 6) % 2 ? '#4a4a4a' : '#bdbdbd'; b.fillRect(x, y0, 3, y1 - y0); } });
      const top = CUTP + 64, bot = FH - CRP - 60, padX = 72;
      const back = col => { T('VAL FX', FW / 2, FH * .5, `900 72px ${FONT}`, col, { al: 'center', sp: '-1px' }); T('PROJECT PACK  ·  SERIES 01', FW / 2, FH * .5 + 52, `600 17px ${FONT}`, col, { al: 'center', sp: '6px', a: .6 }); T('Contains 1 project card. Tear along the top line to open.', FW / 2, FH * .5 + 100, `500 19px ${FONT}`, col, { al: 'center', a: .5 }); };

      if (st === 1) {                                                       // MONOLITH: matte colour, hairline frame, spot-gloss logo
        const g0 = c.createLinearGradient(0, 0, 0, FH); g0.addColorStop(0, Dz.c2); g0.addColorStop(1, Dz.c1); fill(g0, 'rgb(0,215,0)'); seals();
        all(g => { g.lineWidth = 1.5; g.strokeRect(padX - 16, top - 30, FW - 2 * (padX - 16), bot - top + 40); }, light ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.28)', 'rgb(0,60,0)', '#a8a8a8');
        if (!front) { back(inkC); return done(); }
        tear(inkC);
        T('VAL FX', padX, top + 14, `800 22px ${FONT}`, inkC, { sp: '2px' }); T('S01 — 2026', FW - padX, top + 14, `600 15px ${FONT}`, mute, { al: 'right', sp: '4px' });
        emblem(FW / 2, FH * .45, FW * .44, { ring: 0 });
        T(name.toUpperCase(), padX, bot - 50, `700 50px ${FONT}`, inkC, { sp: '-1px' }); T(P.sub, padX, bot - 14, `600 14px ${FONT}`, mute, { sp: '4px' });
        T(Dz.edition, FW - padX, bot - 14, `600 14px ${FONT}`, mute, { al: 'right', sp: '4px' });
      } else if (st === 2) {                                                // CHROME SPLIT: brushed chrome above, matte colour below
        const cut = FH * .6, ch = c.createLinearGradient(0, 0, FW, cut); [[0, '#f4f4f6'], [.35, '#b9bbc1'], [.6, '#f9f9fb'], [1, '#a4a6ad']].forEach(([o, k]) => ch.addColorStop(o, k));
        c.fillStyle = ch; c.fillRect(0, 0, FW, cut); m.fillStyle = 'rgb(0,80,255)'; m.fillRect(0, 0, FW, cut);
        for (let y = 0; y < cut; y += 3) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${.02 + Math.random() * .03})`; c.fillRect(0, y, FW, 1); }   // brushed
        c.fillStyle = Dz.c2; c.fillRect(0, cut, FW, FH - cut); m.fillStyle = 'rgb(0,200,0)'; m.fillRect(0, cut, FW, FH - cut); seals();
        all(g => g.fillRect(0, cut - 2, FW, 4), Dz.accent === '#ffffff' ? '#111' : Dz.accent, 'rgb(0,10,255)', '#c8c8c8');
        if (!front) { back(inkC); return done(); }
        tear('#1a1a1c');
        T('VAL FX', padX, top + 14, `900 24px ${FONT}`, '#111113', { sp: '1px' }); T(Dz.edition, FW - padX, top + 14, `700 14px ${FONT}`, '#111113', { al: 'right', sp: '4px', a: .7 });
        emblem(FW / 2, cut * .55, FW * .42, { round: 40, shadow: .25, markCol: '#111113', metal: 'rgb(0,30,0)' });
        T(N1[0].toUpperCase(), padX, cut + 150, `900 120px ${FONT}`, inkC, { sp: '-4px' }); if (N1[1]) T(N1[1].toUpperCase(), padX, cut + 260, `900 120px ${FONT}`, inkC, { sp: '-4px' });
        T(P.sub, padX, bot, `600 15px ${FONT}`, mute, { sp: '4px' }); T('S01', FW - padX, bot, `800 15px ${FONT}`, mute, { al: 'right', sp: '4px' });
      } else if (st === 3) {                                                // AURA: near black, a soft blurred glow in the edition's colours, grain
        fill(light ? '#eef0f4' : '#060607', 'rgb(0,45,40)'); seals();
        c.save(); c.filter = 'blur(70px)';
        [[.3, .36, .55, Dz.c2], [.75, .52, .5, Dz.c3], [.45, .7, .45, Dz.c2]].forEach(([x, y, r, k]) => { const gr = c.createRadialGradient(FW * x, FH * y, 0, FW * x, FH * y, FW * r); gr.addColorStop(0, k); gr.addColorStop(1, light ? 'rgba(238,240,244,0)' : 'rgba(6,6,7,0)'); c.globalAlpha = light ? .55 : .85; c.fillStyle = gr; c.fillRect(0, 0, FW, FH); });
        c.restore();
        for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(Math.random() * FW, Math.random() * FH, 1.2, 1.2); }   // grain
        if (!front) { back(inkC); return done(); }
        tear(inkC);
        T('VAL FX  —  PROJECT PACK', FW / 2, top + 14, `600 15px ${FONT}`, mute, { al: 'center', sp: '8px' });
        emblem(FW / 2, FH * .46, FW * .36, { shadow: .5 });
        T(name.toUpperCase(), FW / 2, bot - 46, `700 46px ${FONT}`, inkC, { al: 'center', sp: '6px' }); T(Dz.edition, FW / 2, bot - 10, `500 14px ${FONT}`, mute, { al: 'center', sp: '6px' });
      } else if (st === 4) {                                                // EDITORIAL: matte black, a giant tone-on-tone name in gloss, a thin colour line
        // soft-touch matte: a fine grain in the colour, and in the relief a fine diagonal weave (premium board)
        // the ground: soft black chrome (a dark mirror, smooth), or soft-touch matte black (?vbFinish=matte); a whisper of grain
        if (FINISH === 'matte') { const gg = c.createLinearGradient(0, 0, 0, FH); gg.addColorStop(0, '#18181b'); gg.addColorStop(1, '#0e0e10'); fill(gg, 'rgb(0,235,0)'); }
        else { const gg = c.createLinearGradient(0, 0, FW, FH); [[0, '#3a3b40'], [.45, '#141417'], [.75, '#2a2b2f'], [1, '#18181b']].forEach(([o, k]) => gg.addColorStop(o, k)); fill(gg, 'rgb(0,45,255)'); }
        seals();
        for (let i = 0; i < 40000; i++) { const x = Math.random() * FW, y = Math.random() * FH, v = Math.random() < .5; b.fillStyle = v ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)'; b.fillRect(x, y, 2, 2); }
        all(g => g.fillRect(padX - 30, CRP + 10, 8, FH - 2 * CRP - 20), Dz.c2, 'rgb(0,40,0)', '#b8b8b8');
        // the giant name in mirror chrome, raised, running up the pack and cut by its edges
        const word = (P.big || N1[N1.length - 1]).toUpperCase(); let big = FW * .52;
        const chromeTxt = (g, fillSt) => { g.save(); g.translate(FW * .62, FH - CRP - 175); g.rotate(-Math.PI / 2); g.font = `900 ${big}px ${FONT}`; spacing(g, '-12px'); g.fillStyle = fillSt; g.fillText(word, 0, 0); g.restore(); };
        const chr = c.createLinearGradient(0, FH * .1, FW, FH * .9); [[0, '#f4f5f7'], [.18, '#8e9097'], [.36, '#fbfbfc'], [.52, '#5d5f66'], [.7, '#e9eaee'], [.86, '#7c7e85'], [1, '#f2f3f5']].forEach(([o, k]) => chr.addColorStop(o, k));
        chromeTxt(c, chr); chromeTxt(m, 'rgb(0,8,255)');
        b.save(); b.filter = 'blur(3px)'; chromeTxt(b, '#d2d2d2'); b.restore(); chromeTxt(b, '#c4c4c4');
        if (!front) { back(inkC); return done(); }
        tear(inkC);
        if (S) all(g => { markPath(g, S, padX + 20, top + 4, 44); g.fill('evenodd'); }, '#e8e9ed', 'rgb(0,8,255)', '#d0d0d0');   // the VAL mark, chrome
        T('VAL FX', padX + 54, top + 14, `900 26px ${FONT}`, inkC, { sp: '1px' }); T(Dz.edition, FW - padX, top + 14, `600 14px ${FONT}`, mute, { al: 'right', sp: '4px' });
        emblem(FW * .7, FH * .72, FW * .26, { shadow: .5, noSecond: true });
        T(name.toUpperCase(), padX, bot - 40, `800 36px ${FONT}`, inkC, { sp: '0px' }); T(P.sub, padX, bot, `600 14px ${FONT}`, mute, { sp: '4px' });
      } else if (st === 5) {                                                // WINDOW: pearl foil, a window of solid colour holding the logo
        const pr = c.createLinearGradient(0, 0, FW, FH); [[0, '#efe9f6'], [.3, '#e3eef6'], [.55, '#f7eef1'], [.8, '#e6f2ec'], [1, '#ece8f5']].forEach(([o, k]) => pr.addColorStop(o, k));
        fill(pr, 'rgb(0,35,255)'); seals();
        const wx = 96, wy = top + 40, ww = FW - 192, wh = FH * .56;
        all(g => { rr(g, wx, wy, ww, wh, 36); g.fill(); }, Dz.c2, 'rgb(0,170,0)', '#7a7a7a');
        if (!front) { back('#121214'); return done(); }
        tear('#121214');
        T('VAL FX', FW / 2, top + 4, `800 20px ${FONT}`, '#121214', { al: 'center', sp: '8px' });
        emblem(FW / 2, wy + wh / 2, ww * .62, { shadow: .3, round: 28 });
        T(name.toUpperCase(), FW / 2, wy + wh + 92, `800 52px ${FONT}`, '#121214', { al: 'center', sp: '-1px' });
        T(Dz.edition, FW / 2, wy + wh + 132, `600 14px ${FONT}`, 'rgba(18,18,20,.55)', { al: 'center', sp: '6px' });
      } else {                                                              // EMBOSSED: tone on tone, the logo pressed into the foil, a fine dot screen
        fill(Dz.c2, 'rgb(0,120,70)'); seals();
        const dots = light ? 'rgba(0,0,0,' : 'rgba(255,255,255,';
        for (let y = CRP + 20; y < FH - CRP - 20; y += 16) for (let x = (y / 16 % 2) * 8 + 10; x < FW; x += 16) { const a = .1 * (1 - (y / FH)); c.fillStyle = dots + a + ')'; c.beginPath(); c.arc(x, y, 1.7, 0, Math.PI * 2); c.fill(); }
        if (!front) { back(inkC); return done(); }
        tear(inkC);
        T('VAL FX', FW / 2, top + 14, `800 20px ${FONT}`, inkC, { al: 'center', sp: '10px', a: .8 });
        emblem(FW / 2, FH * .46, FW * .5, { tone: 'lum', shadow: false, metal: 'rgb(0,25,0)', ring: P.photoImg ? 6 : 0 });
        T(name.toUpperCase(), FW / 2, bot - 44, `800 44px ${FONT}`, inkC, { al: 'center', sp: '8px' }); T(Dz.edition, FW / 2, bot - 8, `600 13px ${FONT}`, mute, { al: 'center', sp: '6px' });
      }
      return done();
      function done() { return { map: tex(cc, true), rm: tex(cm), bump: tex(cb) }; }
    }
    let tinted = null;
    // (phones and tablets) the largest the pack can be on this screen, either way up (packScale below), with a margin
    const PACK_K = (() => {
      if (!LOWMEM) return 1;
      const f = (w, h) => Math.min(.62 * h, .6 * (w / h) * (PH / PW) * h), sw = screen.width || innerWidth, sh = screen.height || innerHeight;
      return Math.min(1, Math.max(.5, 1.25 * Math.min(devicePixelRatio || 1, 1.75) * Math.max(f(sw, sh), f(sh, sw)) / FH));
    })();
    const lean = t => {
      if (LOWMEM) [t.map, t.rm, t.bump].forEach(x => {
        if (!x || !x.image) return;
        if (PACK_K < 1) { const c = x.image, [s, g] = canvas(Math.round(c.width * PACK_K), Math.round(c.height * PACK_K)); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s.width, s.height); drop(c); x.image = s; }
        x.onUpdate = () => drop(x.image);
      });
      return t;
    };
    const foil = t => (t = lean(t), plain(new THREE.MeshPhysicalMaterial({ map: t.map, roughnessMap: t.rm, metalnessMap: t.rm, bumpMap: t.bump, bumpScale: .01, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.4 })));
    const palMats = {};
    const makePal = k => palMats[k] || (palMats[k] = { front: foil(packFace(true, PALS[k])), back: foil(packFace(false, PALS[k])),
      mark: plain(new THREE.MeshPhysicalMaterial({ color: PALS[k].mark, metalness: 1, roughness: .05, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6 })),
      inner: new THREE.MeshStandardMaterial({ color: PALS[k].inner, metalness: 1, roughness: .22, side: THREE.BackSide }) });
    makePal('silver');
    const projMats = {};
    async function makeProj(P) {                                             // (in the background, one after the other)
      if (projMats[P.key]) return projMats[P.key];
      const logos = P.logos ? await Promise.all(P.logos.map(prepLogo)) : null;
      if (P.photo && !P.photoImg) P.photoImg = await loadImg(P.photo);
      const T = P.pal;
      const face = (fr, L) => { const mt = foil(STYLE ? packFace3(fr, P, L, STYLE) : packFace2(fr, P, L)); if (STYLE) { mt.clearcoat = STYLE_COAT[STYLE][0]; mt.clearcoatRoughness = STYLE_COAT[STYLE][1]; } return mt; };
      return projMats[P.key] = { front: face(true, logos), back: face(false, null),
        mark: plain(new THREE.MeshPhysicalMaterial({ color: T.mark, metalness: 1, roughness: .05, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6 })),
        inner: new THREE.MeshStandardMaterial({ color: T.inner, metalness: 1, roughness: .22, side: THREE.BackSide }) };
    }
    const matsFor = P => projMats[P.key] || makePal(P.finish);
    let frontMat = palMats.silver.front, backMat = palMats.silver.back;
    const innerMat = palMats.silver.inner;

    const packRoot = new THREE.Group(), pack = new THREE.Group(), capG = new THREE.Group();
    scene.add(packRoot); packRoot.add(pack); pack.add(capG);
    const mk = (g, mat, parent) => { const m = new THREE.Mesh(g, mat); parent.add(m); return m; };
    const bodyF = sheet(rowsBody, NX, 1), bodyB = sheet(rowsBody, NX, -1), capF = sheet(rowsCap, NX, 1), capB = sheet(rowsCap, NX, -1);
    const packMeshes = [mk(bodyF, frontMat, pack), mk(bodyB, backMat, pack), mk(capF, frontMat, capG), mk(capB, backMat, capG)];
    const innerMeshes = [bodyF, bodyB, capF, capB].map(g => mk(g, innerMat, g === capF || g === capB ? capG : pack));   // the inside of the foil
    function useProj(P) {                                                   // the chosen project on the real pack
      const p = matsFor(P); frontMat = p.front; backMat = p.back;
      packMeshes[0].material = packMeshes[2].material = p.front; packMeshes[1].material = packMeshes[3].material = p.back;
      innerMeshes.forEach(m => (m.material = p.inner)); if (markM) { markM.material = p.mark; markM.visible = !!P.mark; }
    }
    function usePal(k) {                                                    // the chosen finish on the real pack
      const p = makePal(k); frontMat = p.front; backMat = p.back;
      packMeshes[0].material = packMeshes[2].material = p.front; packMeshes[1].material = packMeshes[3].material = p.back;
      innerMeshes.forEach(m => (m.material = p.inner)); if (markM) markM.material = p.mark;
    }

    // the VAL mark, raised in mirror chrome
    const MW = .62, MX = (AX + AW / 2) / FW * PW - PW / 2, MY = PH / 2 - (AY + AH * .3) / FH * PH;
    let markM = null;
    if (S) {
      const k = MW / (MARK.x1 - MARK.x0), mx = (MARK.x0 + MARK.x1) / 2, my = (MARK.y0 + MARK.y1) / 2;
      const polys = S.map(p => p.map(([x, y]) => new THREE.Vector2((x - mx) * k, -(y - my) * k)));
      const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
      const shapesL = [];
      polys.forEach((p, i) => { if (polys.some((q, j) => j !== i && inside(p[0], q))) return; const sh = new THREE.Shape(p); polys.forEach((q, j) => { if (j !== i && inside(q[0], p)) sh.holes.push(new THREE.Path(q)); }); shapesL.push(sh); });
      const geo = new THREE.ExtrudeGeometry(shapesL, { depth: .026, bevelEnabled: true, bevelThickness: .013, bevelSize: .008, bevelSegments: 4, curveSegments: 2 });
      markM = new THREE.Mesh(geo, palMats.silver.mark); markM.position.set(MX, MY, zf(MX, MY) - .014); pack.add(markM); markM.userData.z0 = zf(MX, MY) - .014;
    }

    // a soft shadow under the pack (and the cards later)
    const shadowTex = (() => { const [c, g] = canvas(256, 64); const gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.setTransform(1, 0, 0, .25, 0, 24); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); })();
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .5, visible: false }));   // (on black: no floor shadow)
    packRoot.add(shadow); shadow.position.set(0, -PH / 2 - .2, -.3);

    // the strip peels off along the tear line, following the hand (dir: 1 from the left, -1 from the right)
    let tear = 0, dir = 1;
    function bendCap() {
      [capF, capB].forEach(g => {
        const B = g.userData.base, P = g.attributes.position.array;
        for (let i = 0; i < B.length; i += 3) {
          const x = B[i], y = B[i + 1], z = B[i + 2], along = dir > 0 ? x + PW / 2 : PW / 2 - x;
          const a = smooth(clamp((tear * (PW + .6) - along) / .6)), dy = y - CUT, K = a * 2.8 / (PH / 2 - CUT);
          if (K > 1e-4) { const ph = K * dy, sp = Math.sin(ph), cp = Math.cos(ph); P[i + 1] = CUT + sp / K - z * sp; P[i + 2] = (1 - cp) / K + z * cp + a * .03; }   // it rolls up, towards the viewer
          else { P[i + 1] = y; P[i + 2] = z; }
          P[i] = x - dir * a * .06;
        }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
      });
    }

    // after the tear: tw twists the pack, kk peels its two sides apart (front to the left, back to the right, curling
    // like cloth, crumpling), f makes them fall. Applied to the foil's vertices; the mark follows the front.
    const xf = (side, x, y, z, tw, kk, f, out) => {
      const hw = PW / 2, hh = PH / 2;
      const ky = smooth(clamp(kk * 1.8 - (hh - y) / PH));               // the top lets go first, the bottom follows
      let X = x, Y = y, Z = z + side * ky * (.045 * Math.sin(x * 3.4 + y * 2.1 + side) + .025 * Math.sin(y * 4.6 - x * 1.7));   // big soft folds
      const K = ky * 2 / PW;
      if (K > 1e-4) {                                                       // it bends open from its outer edge, like a peel
        const a = K * (side > 0 ? X + hw : hw - X), sa = Math.sin(a), ca = Math.cos(a);
        if (side > 0) { X = -hw + sa / K - Z * sa; Z = (1 - ca) / K + Z * ca; }
        else { X = hw - sa / K - Z * sa; Z = -(1 - ca) / K + Z * ca; }
      }
      X -= side * ky * .28; Z += side * ky * .12;                           // the halves part
      const rz = side * (ky * .18 + f * .7), cr = Math.cos(rz), sr = Math.sin(rz);
      [X, Y] = [X * cr - Y * sr, X * sr + Y * cr];
      const ph = tw * Y / hh, cp = Math.cos(ph), sp = Math.sin(ph);
      [X, Z] = [X * cp + Z * sp, -X * sp + Z * cp];
      X -= side * (1 - Math.pow(1 - f, 2)) * 1.1; Y -= f * f * 3.6;        // and drop away, gently at first
      out[0] = X; out[1] = Y; out[2] = Z; return out;
    };
    const tmp3 = [0, 0, 0], ma = new THREE.Vector3(), mb = new THREE.Vector3(), mc = new THREE.Vector3(), mm = new THREE.Matrix4();
    function deformPack(tw, kk, f) {
      [[bodyF, 1], [bodyB, -1]].forEach(([g, side]) => {
        const B = g.userData.base, P = g.attributes.position.array;
        for (let i = 0; i < B.length; i += 3) { xf(side, B[i], B[i + 1], B[i + 2], tw, kk, f, tmp3); P[i] = tmp3[0]; P[i + 1] = tmp3[1]; P[i + 2] = tmp3[2]; }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
      });
      if (markM) {                                                         // rides on the front: its place and its axes taken from the foil
        const z0 = markM.userData.z0;
        xf(1, MX, MY, z0, tw, kk, f, tmp3); ma.fromArray(tmp3);
        xf(1, MX + .01, MY, z0, tw, kk, f, tmp3); mb.fromArray(tmp3).sub(ma).normalize();
        xf(1, MX, MY + .01, z0, tw, kk, f, tmp3); mc.fromArray(tmp3).sub(ma).normalize();
        const zAx = new THREE.Vector3().crossVectors(mb, mc).normalize(); mc.crossVectors(zAx, mb);
        mm.makeBasis(mb, mc, zAx); markM.quaternion.setFromRotationMatrix(mm); markM.position.copy(ma);
      }
    }

    // ---- the opening, simulated as cloth in Blender (packsim.py → pack-open.bin): the two sides of the pack, every
    // frame, on a coarser grid; the fine foil follows it (its own small folds kept along the surface) ----
    let SIM = null;
    Promise.all([fetch('/scripts/pack-open.json').then(r => r.json()), fetch('/scripts/pack-open.bin').then(r => r.arrayBuffer())]).then(([m, buf]) => {
      const q = new Uint16Array(buf), n = q.length / 3, pos = new Float32Array(q.length);
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.lo[k] + q[i * 3 + k] / 65535 * m.span[k];
      const cnx = m.nx + 1, cny = m.ny + 1, nv = cnx * cny, per = nv * 2 * 3;
      const cur = new Float32Array(per), nrm = new Float32Array(per), dl = new Float32Array(per), dl2 = new Float32Array(per);
      const P = (side, i, j, o) => side * nv * 3 + (j * cnx + i) * 3;
      // where each fine vertex sits on the coarse grid (4 × 4 neighbours, Catmull-Rom weights: smooth curves, no facets),
      // and how far it stands off the coarse surface at rest
      const cr = t => [(-t * t * t + 2 * t * t - t) / 2, (3 * t * t * t - 5 * t * t + 2) / 2, (-3 * t * t * t + 4 * t * t + t) / 2, (t * t * t - t * t) / 2];
      const bind = [[bodyF, 0, 1], [bodyB, 1, -1]].map(([g, sd, sign]) => {
        const B = g.userData.base, cnt = B.length / 3, idx = new Int32Array(cnt * 16), wt = new Float32Array(cnt * 16), dz = new Float32Array(cnt);
        for (let v = 0; v < cnt; v++) {
          const x = B[v * 3], y = Math.min(B[v * 3 + 1], m.cut), u = clamp((x + PW / 2) / PW) * m.nx, w = clamp((y + PH / 2) / (m.cut + PH / 2)) * m.ny;
          const i0 = Math.min(m.nx - 1, Math.floor(u)), j0 = Math.min(m.ny - 1, Math.floor(w)), wx = cr(u - i0), wy = cr(w - j0);
          let zr = 0;
          for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
            const k = v * 16 + b * 4 + a, o = P(sd, Math.max(0, Math.min(m.nx, i0 - 1 + a)), Math.max(0, Math.min(m.ny, j0 - 1 + b)));
            idx[k] = o; wt[k] = wx[a] * wy[b]; zr += pos[o + 2] * wt[k];
          }
          dz[v] = (B[v * 3 + 2] - zr) * sign;
        }
        return { g, sd, sign, idx, wt, dz };
      });
      SIM = { m, pos, cnx, cny, nv, per, cur, nrm, P, bind, dl, dl2 };
    }).catch(() => {});
    function simPose(t) {
      const { m, pos, cnx, cny, nv, per, cur, nrm, P, bind, dl, dl2 } = SIM;
      const fr = clamp(t * m.fps, 0, m.frames - 1), f0 = Math.min(m.frames - 2, Math.floor(fr)), a = fr - f0, o0 = f0 * per, o1 = o0 + per;
      for (let i = 0; i < per; i++) dl[i] = pos[o0 + i] + (pos[o1 + i] - pos[o0 + i]) * a - pos[i];   // the motion away from rest
      for (let pass = 0; pass < 3; pass++) {                                 // smoothed a little (the simulation's small jitter goes, its folds stay)
        for (let sd = 0; sd < 2; sd++) for (let j = 0; j < cny; j++) for (let i = 0; i < cnx; i++) {
          const o = P(sd, i, j), L = P(sd, Math.max(0, i - 1), j), R = P(sd, Math.min(cnx - 1, i + 1), j), D = P(sd, i, Math.max(0, j - 1)), U = P(sd, i, Math.min(cny - 1, j + 1));
          for (let k = 0; k < 3; k++) dl2[o + k] = dl[o + k] * .5 + (dl[L + k] + dl[R + k] + dl[D + k] + dl[U + k]) * .125;
        }
        dl.set(dl2);
      }
      for (let i = 0; i < per; i++) cur[i] = pos[i] + dl[i];
      for (let sd = 0; sd < 2; sd++) {                                      // the coarse normals (pointing out of the pack)
        const sign = sd ? -1 : 1;
        for (let j = 0; j < cny; j++) for (let i = 0; i < cnx; i++) {
          const L = P(sd, Math.max(0, i - 1), j), R = P(sd, Math.min(cnx - 1, i + 1), j), D = P(sd, i, Math.max(0, j - 1)), U = P(sd, i, Math.min(cny - 1, j + 1));
          const ax = cur[R] - cur[L], ay = cur[R + 1] - cur[L + 1], az = cur[R + 2] - cur[L + 2], bx = cur[U] - cur[D], by = cur[U + 1] - cur[D + 1], bz = cur[U + 2] - cur[D + 2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1;
          const o = P(sd, i, j); nrm[o] = nx / l * sign; nrm[o + 1] = ny / l * sign; nrm[o + 2] = nz / l * sign;
        }
      }
      bind.forEach(({ g, idx, wt, dz }) => {
        const out = g.attributes.position.array, cnt = dz.length;
        for (let v = 0; v < cnt; v++) {
          let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0;
          for (let k = v * 16, e = k + 16; k < e; k++) { const o = idx[k], w = wt[k]; x += cur[o] * w; y += cur[o + 1] * w; z += cur[o + 2] * w; nx += nrm[o] * w; ny += nrm[o + 1] * w; nz += nrm[o + 2] * w; }
          const d = dz[v]; out[v * 3] = x + nx * d; out[v * 3 + 1] = y + ny * d; out[v * 3 + 2] = z + nz * d;
        }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
      });
      if (markM) {                                                          // the mark rides on the front: its place and axes from the foil
        const at = (x, y) => { const u = clamp((x + PW / 2) / PW) * m.nx, w = clamp((y + PH / 2) / (m.cut + PH / 2)) * m.ny, i0 = Math.min(m.nx - 1, Math.floor(u)), j0 = Math.min(m.ny - 1, Math.floor(w)), fx = u - i0, fy = w - j0;
          const a = P(0, i0, j0), b = P(0, i0 + 1, j0), c = P(0, i0, j0 + 1), d = P(0, i0 + 1, j0 + 1), o = new THREE.Vector3();
          for (let k = 0; k < 3; k++) o.setComponent(k, (cur[a + k] * (1 - fx) + cur[b + k] * fx) * (1 - fy) + (cur[c + k] * (1 - fx) + cur[d + k] * fx) * fy); return o; };
        const z0 = markM.userData.z0 - zf(MX, MY);
        const p = at(MX, MY), px = at(MX + .05, MY).sub(p).normalize(), py = at(MX, MY + .05).sub(p).normalize(), pz = new THREE.Vector3().crossVectors(px, py).normalize();
        py.crossVectors(pz, px); mm.makeBasis(px, py, pz); markM.quaternion.setFromRotationMatrix(mm); markM.position.copy(p).addScaledVector(pz, z0);
      }
    }

    // =============== the cards ===============
    const CW = 1.3, CH = 1.82, CRAD = .075;
    const roundShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const faceGeo = (() => { const g = new THREE.ShapeGeometry(roundShape(CW, CH, CRAD), 6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5); return g; })();
    const edgeGeo = new THREE.ExtrudeGeometry(roundShape(CW, CH, CRAD), { depth: .006, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 3, curveSegments: 8 }); edgeGeo.translate(0, 0, -.003);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x9a9ca0, metalness: 1, roughness: .25 });
    const CPW = 720, CPH = 1008;

    // the cards come in the finish of the pack: frame, shade, back, edge
    const CPAL = {
      silver: { frame: [[0, '#fbfbfb'], [.22, '#9a9a9a'], [.42, '#ffffff'], [.58, '#6f6f6f'], [.78, '#e8e8e8'], [1, '#8a8a8a']], shade: '5,5,7', client: '#d6d7db', line: 'rgba(255,255,255,.22)', tint: null, filter: 'none', edge: 0x9a9ca0,
        back: [[0, '#9c9ea3'], [.45, '#5e6065'], [.55, '#a9abb0'], [1, '#6a6c71']], backInk: '#f2f2f2', backMetal: 40 },
      black: { frame: [[0, '#6b6e76'], [.22, '#141416'], [.42, '#9a9da6'], [.58, '#0e0e10'], [.78, '#55585f'], [1, '#1c1d20']], shade: '0,0,0', client: '#b9bcc4', line: 'rgba(255,255,255,.12)', tint: null, filter: 'grayscale(1) contrast(1.12) brightness(.92)', edge: 0x1f2024,
        back: [[0, '#2a2b30'], [.45, '#0d0d0f'], [.55, '#33353b'], [1, '#121315']], backInk: '#c9ccd4', backMetal: 60 },
      gold: { frame: [[0, '#fff1c4'], [.22, '#b8862c'], [.42, '#ffe7a3'], [.58, '#8a6420'], [.78, '#f5d98b'], [1, '#a77a2a']], shade: '14,10,4', client: '#f0d79a', line: 'rgba(255,220,150,.3)', tint: 'rgba(255,190,90,.12)', filter: 'sepia(.25) saturate(1.1)', edge: 0xc49a45,
        back: [[0, '#3a2c12'], [.45, '#0e0b05'], [.55, '#5a4318'], [1, '#120d06']], backInk: '#e2bd72', backMetal: 40 }
    };
    const palGrad = (g, stops) => { const gr = g.createLinearGradient(0, 0, CPW, CPH); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
    const backTexes = {};
    function backFace(k) {                                                 // the back of the cards: the finish, the mark
      if (backTexes[k]) return backTexes[k];
      const P = CPAL[k], [cc, c] = canvas(CPW, CPH), [cm, m] = canvas(CPW, CPH);
      c.fillStyle = palGrad(c, P.back); c.fillRect(0, 0, CPW, CPH); m.fillStyle = `rgb(0,${P.backMetal},255)`; m.fillRect(0, 0, CPW, CPH);
      const ink = draw => [[c, P.backInk], [m, 'rgb(0,150,0)']].forEach(([g, col]) => { g.save(); g.fillStyle = g.strokeStyle = col; draw(g); g.restore(); });
      ink(g => { g.lineWidth = 10; rr(g, 26, 26, CPW - 52, CPH - 52, 30); g.stroke(); g.lineWidth = 2; rr(g, 46, 46, CPW - 92, CPH - 92, 20); g.stroke(); });
      ink(g => { [150, 200, 250].forEach((r, i) => { g.lineWidth = i === 1 ? 6 : 2; g.beginPath(); g.arc(CPW / 2, CPH / 2 - 20, r, 0, Math.PI * 2); g.stroke(); }); });
      if (S) ink(g => { markPath(g, S, CPW / 2, CPH / 2 - 20, 220); g.fill('evenodd'); });
      ink(g => { g.textAlign = 'center'; g.font = `900 46px ${FONT}`; spacing(g, '-1px'); g.fillText('VAL FX', CPW / 2, CPH - 150); g.font = `600 17px ${FONT}`; spacing(g, '6px'); g.fillText('PROJECT CARD  ·  SERIES 01', CPW / 2, CPH - 110); });
      return backTexes[k] = { map: tex(cc, true), rm: tex(cm) };
    }
    const backCardMat = plain(new THREE.MeshPhysicalMaterial({ map: backFace('silver').map, roughnessMap: backFace('silver').rm, metalnessMap: backFace('silver').rm, roughness: 1, metalness: 1, clearcoat: .6, clearcoatRoughness: .15 }));

    // holo foil: a rainbow that slides over the chrome parts of the card as it turns
    const holoTex = (() => { const [c, g] = canvas(512, 64); const gr = g.createLinearGradient(0, 0, 512, 0);
      ['#ff5f6d', '#ffc371', '#f9f871', '#7cffcb', '#5ee7ff', '#8f7bff', '#ff7ad9', '#ff5f6d'].forEach((col, i, a) => gr.addColorStop(i / (a.length - 1), col));
      g.fillStyle = gr; g.fillRect(0, 0, 512, 64); const t = tex(c, true); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();

    // one card's face: the project's visual in a HUD window, the client's logo, the title, chrome frame
    // three ranges of cards, one per pack: ONYX (black: matte, gloss-etched pattern, silver foil), PRISM (silver: full
    // art, prismatic holo, sparkle), COLLECTOR (gold: gold foil rays, glitter, the art in a gold frame)
    // one card design for the three packs, in the pack's colours: silver chrome; gold mixed with black; all black with
    // soft white light. The holo is a soft tinted sheen (no rainbow)
    const RANGE = {
      black: { glow: .14, rarity: 'ONYX EDITION', holo: .34, mode: 1, tint: [1, 1, 1], clear: [.7, .18], edge: [0x111113, .6, .4] },
      silver: { glow: .16, rarity: 'CHROME EDITION', holo: .48, mode: 1, tint: [.82, .86, .95], clear: [1, .05], edge: [0xc9ccd4, 1, .22] },
      gold: { glow: .18, rarity: 'COLLECTOR EDITION', holo: .46, mode: 1, tint: [1, .74, .34], clear: [1, .08], edge: [0x7a5a22, 1, .3] }
    };
    const SILVER = [[0, '#fbfbfb'], [.22, '#9a9a9a'], [.42, '#ffffff'], [.58, '#6f6f6f'], [.78, '#e8e8e8'], [1, '#8a8a8a']];
    const GOLD = [[0, '#f2d58f'], [.2, '#3a2a10'], [.4, '#e0b45c'], [.55, '#1a1206'], [.75, '#c99a45'], [1, '#2b1f0b']];   // gold and black
    const ONYX = [[0, '#55575d'], [.25, '#0a0a0b'], [.45, '#8a8c92'], [.6, '#0b0b0c'], [.8, '#3a3b40'], [1, '#0d0d0e']];
    const CARD = {
      silver: { frame: SILVER, panel: 'rgba(8,9,12,.66)', line: 'rgba(255,255,255,.32)', accent: 'rgba(255,255,255,.75)', soft: 'rgba(255,255,255,.6)', tagFill: 'rgba(255,255,255,.08)', tagLine: 'rgba(255,255,255,.4)', num: '#fff', vignette: null, facets: .22 },
      gold: { frame: GOLD, panel: 'rgba(12,9,4,.74)', line: 'rgba(226,186,110,.45)', accent: '#e2bd72', soft: 'rgba(236,212,160,.7)', tagFill: 'rgba(226,186,110,.1)', tagLine: 'rgba(226,186,110,.5)', num: '#f1d9a0', vignette: 'rgba(30,20,4,.55)', facets: .18 },
      black: { frame: ONYX, panel: 'rgba(0,0,0,.78)', line: 'rgba(255,255,255,.16)', accent: 'rgba(255,255,255,.72)', soft: 'rgba(255,255,255,.5)', tagFill: 'rgba(255,255,255,.05)', tagLine: 'rgba(255,255,255,.25)', num: '#fff', vignette: 'rgba(0,0,0,.6)', facets: .14 }
    };
    const logoCache = {};
    tinted = (src, col) => { const [t, g] = canvas(src.width, src.height); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, t.width, t.height); return t; };
    async function cardFace(p, i, kp = 'silver') {
      const [cc, c] = canvas(CPW, CPH), [cm, m] = canvas(CPW, CPH), [ck, k] = canvas(CPW, CPH);   // colour, rough (G) + metal (B), holo mask
      const n3 = v => String(v).padStart(3, '0'), num = p.num ? p.num : p.all ? 'ALL' : `${String(i + 1).padStart(2, '0')}/${String(numbered).padStart(2, '0')}`;
      const setNo = p.setNo ? p.setNo : (p.proj && p.proj.year) || '';
      const AL = p.proj && p.proj.art ? await prepLogo(p.proj.art.logo) : null;
      const LG = p.logo ? ['/logos/clients/' + p.logo[0], p.logo[0] === 'palmsbet.png' ? 'palms' : 'trim'] : p.proj && p.proj.logos ? [p.proj.logos[0][0], p.proj.logos[0][1] || 'trim'] : null;
      const im = await loadImg(p.bg), logo = LG ? await prepLogo(LG) : null;   // the club's logo in its own colours
      const all3 = (draw, cs, ms, ks) => [[c, cs], [m, ms], [k, ks]].forEach(([g, st]) => { if (st == null) return; g.save(); g.fillStyle = g.strokeStyle = st; draw(g); g.restore(); });
      const art = (x, y, w, h, r, filter, dy = 0) => {
        c.save(); rr(c, x, y, w, h, r); c.clip();
        c.fillStyle = '#121214'; c.fillRect(x, y, w, h);
        if (im) { c.filter = filter || 'none'; const s = Math.max(w / im.width, h / im.height) * 1.03; c.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) * (p.proj && p.proj.bgY != null ? p.proj.bgY : .5) + dy, im.width * s, im.height * s); c.filter = 'none'; }
        else if (AL) { const A = p.proj.art, gr = c.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, A.bg[0]); gr.addColorStop(.55, A.bg[1]); gr.addColorStop(1, A.bg[2]); c.fillStyle = gr; c.fillRect(x, y, w, h);
          const k2 = Math.min(w * .62 / AL.width, h * .42 / AL.height); c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.drawImage(AL, x + (w - AL.width * k2) / 2, y + h * .36 - AL.height * k2 / 2, AL.width * k2, AL.height * k2); c.restore(); }
        else if (S) { c.fillStyle = '#2a2b30'; markPath(c, S, x + w / 2, y + h / 2, Math.min(w, h) * .6); c.fill('evenodd'); }
        c.restore();
      };
      const fit = (g, text, weight, maxW, maxPx) => fitFont(g, text, weight, maxW, maxPx);
      const putLogo = (x, y, maxW, maxH, col) => {
        if (logo) { const L = col ? tinted(logo, col) : logo, s = Math.min(maxW / L.width, maxH * .85 / L.height, Math.sqrt(Math.pow(maxH * .7, 2) / (L.width * L.height))); /* the same weight for every logo: tall crests and wide words take up the same area */ c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.drawImage(L, x, y - L.height * s / 2, L.width * s, L.height * s); c.restore(); }
        // no client (Matchday): no logo up there
      };
      const pill = (x, y, w, h, fill, line, text, col, font) => { c.fillStyle = fill; rr(c, x, y, w, h, h / 2); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 1.5; c.stroke(); } c.fillStyle = col; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x + w / 2, y + h / 2 + 1); };
      const title = p.title.toUpperCase();

      const Q = CARD[kp];
      // the art runs to the edges; a soft sheen over all of it; a glass panel for the words; the pack's colour in the frame
      art(0, 0, CPW, CPH, 40, 'saturate(1.06) contrast(1.04)', -30);
      if (Q.vignette) { const v = c.createRadialGradient(CPW / 2, CPH * .42, CPW * .35, CPW / 2, CPH * .5, CPH * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, Q.vignette); c.fillStyle = v; c.fillRect(0, 0, CPW, CPH); }
      m.fillStyle = 'rgb(0,70,40)'; m.fillRect(0, 0, CPW, CPH);
      k.fillStyle = '#000'; k.fillRect(0, 0, CPW, CPH);
      for (let j = 0; j < 150; j++) {                                      // facets of different strength for the sheen
        const x = Math.random() * CPW, y = Math.random() * CPH, r0 = 30 + Math.random() * 90, a0 = Math.random() * 6.3;
        k.fillStyle = `rgba(255,255,255,${.05 + Math.random() * Q.facets})`; k.beginPath();
        for (let q = 0; q < 3; q++) { const a = a0 + q * 2.1 + Math.random() * .5; k[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r0, y + Math.sin(a) * r0); }
        k.fill();
      }
      const top = c.createLinearGradient(0, 0, 0, 260); top.addColorStop(0, 'rgba(0,0,0,.72)'); top.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = top; c.fillRect(0, 0, CPW, 260);
      putLogo(40, 116, 280, 130);
      pill(CPW - 148, 40, 104, 44, 'rgba(0,0,0,.5)', Q.line, num, Q.num, `800 21px ${FONT}`);
            // the glass panel
      const PY = CPH - 268, PH2 = 236;
      c.fillStyle = Q.panel; rr(c, 30, PY, CPW - 60, PH2, 24); c.fill(); c.strokeStyle = Q.line; c.lineWidth = 1.5; c.stroke();
      k.fillStyle = 'rgba(0,0,0,.85)'; rr(k, 30, PY, CPW - 60, PH2, 24); k.fill(); k.strokeStyle = 'rgba(255,255,255,.6)'; k.lineWidth = 2; rr(k, 30, PY, CPW - 60, PH2, 24); k.stroke();
      c.font = `700 13px ${FONT}`; spacing(c, '4px'); const tag = (window.VFXT ? window.VFXT(p.type) : p.type).toUpperCase(), tw = c.measureText(tag).width + 34;
      pill(56, PY + 26, tw, 32, Q.tagFill, Q.tagLine, tag, '#fff', `700 13px ${FONT}`);
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; spacing(c, '-1px'); fit(c, p.client.toUpperCase(), 900, CPW - 112, 44); c.fillText(p.client.toUpperCase(), 56, PY + 118);
      c.fillStyle = Q.soft; c.font = `500 17px ${FONT}`; spacing(c, '0px'); { const TT = window.VFXT || (x => x); c.fillText(p.line ? TT(p.line) : `${TT(p.type)} — ${TT('designed by VAL FX')}`, 56, PY + 152); }
      c.fillStyle = Q.line; c.fillRect(56, PY + 176, CPW - 112, 1.5);
      c.fillStyle = Q.accent; c.font = `700 13px ${FONT}`; spacing(c, '3px'); c.fillText(setNo, 56, PY + 208);
      // the frame, in the pack's metal
      all3(g => { g.lineWidth = 12; rr(g, 6, 6, CPW - 12, CPH - 12, 36); g.stroke(); }, palGrad(c, Q.frame), 'rgb(0,20,255)', '#fff');
      return { map: tex(cc, true), rm: tex(cm), mask: tex(ck) };
    }

    // the holo: a light that moves over the card with its angle, rainbow (prism) or tinted (foil), with sparkle
    const holoShader = () => new THREE.ShaderMaterial({
      uniforms: { mask: { value: null }, uTilt: { value: new THREE.Vector2() }, uTime: { value: 0 }, uStrength: { value: .5 }, uMode: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D mask; uniform vec2 uTilt; uniform float uTime, uStrength, uMode; uniform vec3 uTint; varying vec2 vUv;
        vec3 spec(float x){ return .5 + .5 * cos(6.28318 * (x + vec3(0., .33, .67))); }
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          float m = texture2D(mask, vUv).r;
          float band = (vUv.x * 1.1 + vUv.y * 1.7) * 1.25 + uTilt.x * 2.4 - uTilt.y * 1.6;
          vec3 col = mix(spec(band), uTint * (.55 + .45 * spec(band * .6).g), uMode);
          float glare = exp(-pow((vUv.x * .7 + vUv.y - .85 + uTilt.x * 1.7 - uTilt.y * 1.1) * 4.5, 2.));
          vec2 cell = floor(vUv * vec2(160., 224.)); float r = h(cell); float tw = step(.972, r) * (.5 + .5 * sin(uTime * 4. + r * 60.)) * (.4 + glare);
          vec3 c = col * m * uStrength * (.3 + .7 * glare) + vec3(tw) * m * uStrength + vec3(glare) * .1 * uStrength;
          gl_FragColor = vec4(c, 1.);
        }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });

    const cards = items.map((p, i) => {
      const g = new THREE.Group(); g.visible = false; scene.add(g);
      const front = new THREE.Mesh(faceGeo, plain(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 1, metalness: 1, clearcoat: .8, clearcoatRoughness: .12, emissive: 0xffffff, emissiveIntensity: 0 })));
      front.position.z = .0072; g.add(front);
      const holo = new THREE.Mesh(faceGeo, holoShader()); holo.position.z = .0082; g.add(holo);
      const back = new THREE.Mesh(faceGeo, backCardMat); back.rotation.y = Math.PI; back.position.z = -.0072; g.add(back);
      const edge = new THREE.Mesh(edgeGeo, edgeMat); g.add(edge);
      const c = { p, i, g, front, holo, tex: {}, ho: 0 };
      [front, back, edge].forEach(m => (m.userData.card = c));
      return c;
    });
    let cardPal = null;
    function applyCardPal(k) {                                             // the cards in the finish of the pack chosen
      cardPal = k; const Rg = RANGE[k];
      edgeMat.color.set(Rg.edge[0]); edgeMat.metalness = Rg.edge[1]; edgeMat.roughness = Rg.edge[2];
      cards.forEach(c => { const mt = c.front.material; mt.clearcoat = Rg.clear[0]; mt.clearcoatRoughness = Rg.clear[1]; const u = c.holo.material.uniforms; u.uMode.value = Rg.mode; u.uTint.value.setRGB(...Rg.tint); });
      const bf = backFace(k); backCardMat.map = bf.map; backCardMat.roughnessMap = backCardMat.metalnessMap = bf.rm; backCardMat.needsUpdate = true;
      cards.forEach(c => {
        const put = t => { if (cardPal !== k) return; const mat = c.front.material; mat.map = mat.emissiveMap = t.map; mat.emissiveIntensity = RANGE[k].glow; mat.roughnessMap = t.rm; mat.metalnessMap = t.rm; mat.needsUpdate = true; c.holo.material.uniforms.mask.value = t.mask; };
        if (c.tex[k]) put(c.tex[k]); else cardFace(c.p, c.i, k).then(t => { c.tex[k] = t; put(t); });
      });
    }
    applyCardPal('silver');
    const cardMeshes = cards.flatMap(c => [c.front, c.g.children[2], c.g.children[3]]);

    // foil bits that fly at the tear
    const bitMat = new THREE.MeshStandardMaterial({ color: 0xcfd1d6, metalness: 1, roughness: .2, side: THREE.DoubleSide });
    const bits = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(.02 + Math.random() * .03, 3), bitMat); m.visible = false; scene.add(m); return { m, v: new THREE.Vector3(), r: new THREE.Vector3(), life: 0 }; });


    // sparks of light: a burst when the pack bursts open, and when each card appears
    const SPN = 220, spPos = new Float32Array(SPN * 3).fill(999), spVel = new Float32Array(SPN * 3), spLife = new Float32Array(SPN);
    const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spTex = (() => { const [c, g] = canvas(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c); })();
    const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: .09, map: spTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sparks.frustumCulled = false; scene.add(sparks);
    let spNext = 0;
    function burst(c, n, speed) {
      for (let i = 0; i < n; i++) {
        const k = spNext++ % SPN, th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1), v = speed * (.35 + Math.random() * .9);
        spPos[k * 3] = c.x; spPos[k * 3 + 1] = c.y; spPos[k * 3 + 2] = c.z;
        spVel[k * 3] = Math.sin(ph) * Math.cos(th) * v; spVel[k * 3 + 1] = Math.sin(ph) * Math.sin(th) * v; spVel[k * 3 + 2] = Math.cos(ph) * v * .5;
        spLife[k] = .7 + Math.random() * .6;
      }
    }
    function stepSparks(dt) {
      for (let k = 0; k < SPN; k++) {
        if (spLife[k] <= 0) continue;
        spLife[k] -= dt; const dmp = Math.exp(-dt * 2.2);
        for (let a = 0; a < 3; a++) { spVel[k * 3 + a] *= dmp; spPos[k * 3 + a] += spVel[k * 3 + a] * dt; }
        spVel[k * 3 + 1] -= dt * .6;
        if (spLife[k] <= 0) spPos[k * 3 + 1] = 999;
      }
      spGeo.attributes.position.needsUpdate = true;
    }
    // the soft white light behind a card (CSS), placed on the card on screen
    const glowAt = (p, hWorld, op) => {
      glowEl.style.opacity = (op * .75).toFixed(3); if (op <= .001) return;
      const c0 = v3.copy(p).project(cam), dist = CAMZ - p.z, hpx = hWorld / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * dist) * H, d = hpx * 1.75;
      glowEl.style.width = glowEl.style.height = d.toFixed(0) + 'px'; glowEl.style.transform = `translate(${((c0.x + 1) / 2 * W - d / 2).toFixed(1)}px,${((1 - c0.y) / 2 * H - d / 2).toFixed(1)}px)`;
    };

    // =============== layout ===============
    let W = 1, H = 1, visH = 1, visW = 1;
    function size() {
      W = Math.max(1, host.clientWidth); H = Math.max(1, host.clientHeight);
      renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
      visH = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMZ; visW = visH * cam.aspect;
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(host);
    const narrow = () => cam.aspect < .9;
    const packScale = () => Math.min(visH * .62 / PH, visW * .6 / PW);
    // the three packs to choose from: they turn together in the middle, like a carousel
    const chooseScale = () => Math.min(visH * .46 / PH, visW * (narrow() ? .36 : .22) / PW);
    let carA = 0, carV = 0, pickA0 = 0, pickA1 = 0, carGoal = null, carHold = 0, charge = 0, keyHold = false, flashKick = 0, camShake = 0;
    const TAU = Math.PI * 2;
    function carPose(i, a0) {
      const cs = chooseScale(), R = PW * cs * (narrow() ? .62 : .9), a = a0 + i * TAU / 3, ca = Math.cos(a), front = (ca + 1) / 2;
      return { a, front, x: Math.sin(a) * R, z: (ca - 1) * R * 1.2, s: cs * (.8 + .2 * front) };
    }
    // the first card, out of the pack, in close-up
    const heroPose = () => { const z = 1.6, vh = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (CAMZ - z); return { x: 0, y: vh * .06, z, rx: 0, ry: 0, rz: 0, s: Math.min(vh * .66 / CH, vh * cam.aspect * .8 / CW) }; };
    // the cards held in a hand: fanned out around a point below the screen, the hand turning a little towards the
    // card being looked at, which comes up out of the hand, larger, almost straight
    const fanScale = () => Math.min(visH * .5 / CH, visW * (narrow() ? .56 : .22) / CW);
    function fanPose(i) {
      const s = fanScale(), o = i - selF, ao = Math.abs(o), gap = CW * s * (narrow() ? 1.08 : 1.12);
      const x = Math.sign(o) * (ao <= 1 ? ao * gap : gap + (ao - 1) * gap * .9);
      return { x, y: visH * .03 - ao * ao * .04 * s, z: -Math.pow(ao, 1.15) * .55, rx: 0, ry: -Math.max(-1, Math.min(1, o)) * .32 - (o - Math.max(-1, Math.min(1, o))) * .1, rz: -o * .035, s: s * (1 - Math.min(.16, ao * .08)) };
    }
    const POSE = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's'];
    const mix = (A, B, t) => { const o = {}; POSE.forEach(k => (o[k] = lerp(A[k], B[k], t))); return o; };

    // =============== state ===============
    // idle → choose (three packs: black, silver, gold) → picking → sealed (the chosen one, waiting to be torn)
    // → opening (the pack bursts open, the first card comes out, the others fan out behind it) → hand → leaving
    let state = 'idle', t0 = 0, tLeave = 0, arriveT = 0, pickT = 0, grow = 0, active = true, onScreen = true, selected = null, anchor = null, picked = null, curPal = 'silver';
    let sel = 0, selF = 0, exploded = false, heroBurst = false;
    const mouse = new THREE.Vector2(9, 9), look = { x: 0, y: 0, tx: 0, ty: 0 }, ray = new THREE.Raycaster();
    let yaw = 0, yawV = 0, capFly = null, tearTarget = 0;
    const io = new IntersectionObserver(es => es.forEach(e => (onScreen = e.isIntersecting)), { rootMargin: '100px' }); io.observe(host);
    const pad = n => String(n).padStart(2, '0');

    // ---------- the three packs to choose from: copies of the pack, each in its own finish ----------
    const KEYS = ['black', 'silver', 'gold'];
    const shows = KEYS.map((k, i) => {
      const root = new THREE.Group(), g = pack.clone(true); root.add(g); scene.add(root); root.visible = false;
      const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); });
      const sh = { k, i, root, g, meshes, hover: 0 };
      meshes.forEach(m => (m.userData.show = sh));
      return sh;
    });
    function dressShow(sh, P) {                                          // its finish (made in the background, the first time)
      const p = P || palMats[sh.k]; if (!p) return false;
      sh.meshes.forEach(m => { if (m.material === palMats.silver.front || m.userData.role === 'front') { m.material = p.front; m.userData.role = 'front'; } else if (m.material === palMats.silver.back || m.userData.role === 'back') { m.material = p.back; m.userData.role = 'back'; } else if (m.material === palMats.silver.inner || m.userData.role === 'inner') { m.material = p.inner; m.userData.role = 'inner'; } else if (m.material === palMats.silver.mark || m.userData.role === 'mark') { m.material = p.mark; m.userData.role = 'mark'; } });
      sh.dressed = true; return true;
    }
    const showMeshes = shows.flatMap(sh => sh.meshes);
    // ---------- the ring: the boosters stand round a circle on a mirror floor and turn; the one at the front is the one you take ----------
    const swarm = [], dressSwarm = () => {}; let swarmT = 0, swarmLive = false;
    const DN = PROJ.length, STEP = Math.PI * 2 / DN, deckRoot = new THREE.Group(), mirrorRoot = new THREE.Group(); scene.add(deckRoot, mirrorRoot); deckRoot.visible = mirrorRoot.visible = false;
    mirrorRoot.scale.y = -1;                                                 // (the reflection: the same ring, upside down under the floor)
    const deck = Array.from({ length: DN }, (_, j) => {
      const holder = new THREE.Group(), g = pack.clone(true); holder.add(g); deckRoot.add(holder);
      const mh = new THREE.Group(), mg = pack.clone(true); mh.add(mg); mirrorRoot.add(mh);
      const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); }); mg.traverse(o => { if (o.isMesh) meshes.push(o); });
      const d = { j, proj: PROJ[j], k: PROJ[j].finish, i: j % 3, holder, g, mh, meshes, hover: 0, dressed: false, p: 0 };
      meshes.forEach(m => (m.userData.deck = d));
      return d;
    });
    const lowBody = rowsBody.filter((_, r) => r % 3 === 0 || r === NB), LOW = new Map([[bodyF, sheet(lowBody, 44, 1)], [bodyB, sheet(lowBody, 44, -1)], [capF, sheet(rowsCap, 44, 1)], [capB, sheet(rowsCap, 44, -1)]]);
    deck.forEach(d => [d.g, d.mh].forEach(o => o.traverse(m => { if (!m.isMesh) return; if (m.material === innerMat) m.visible = false; const L = LOW.get(m.geometry); if (L) m.geometry = L; })));
    const CAND = deck, deckMeshes = deck.flatMap(d => d.meshes.slice(0, d.meshes.length / 2));
    // the floor: black glass, the reflection fading into the dark
    const DPF = { floor: .78 }; const floorTex = (() => { const [c, g] = canvas(256, 256), gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#9a9a9a'); gr.addColorStop(.55, '#c8c8c8'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); })();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: DPF.floor, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = 2; floor.visible = false; scene.add(floor);
    const DP = { T: 1.9, spin: 1.35, y: -.035, sc: .5, msc: .3, gap: 1.3, rw: .3, my: .02, post: 0, packsPerScreen: 4 };
    let ringA = 0, ringGoal = 0, ringV = 0, deckAway = 0, deckBack = 0, scrollP = null, scrollT = 0;
    const ringScale = () => (narrow() ? Math.min(visW * .5 / PW, visH * DP.msc / PH) : visH * DP.sc / PH);
    const frontOf = a => ((Math.round(-a / STEP) % DN) + DN) % DN;
    function poseDeck(tau) {
      const sc = ringScale(), R = Math.max(PW * sc * DP.gap / (2 * Math.sin(STEP / 2)), narrow() ? 0 : visW * DP.rw), e = clamp(tau / DP.T), ar = 1 - Math.pow(1 - e, 3);
      const y0 = (narrow() ? DP.my : DP.y) * visH - visH * .9 * Math.pow(1 - e, 2.2) - deckBack * .35;   // it rises in from below
      const A = ringA + DP.spin * Math.PI * 2 * Math.pow(1 - e, 3) + deckAway;                           // turning fast as it comes, slowing to a stop
      const floorY = y0 - PH * sc / 2 + .02 * sc - (state === 'picking' ? ease(span((performance.now() - pickT) / 1000, 0, .5)) * visH * 1.5 : 0);
      deckRoot.visible = mirrorRoot.visible = floor.visible = true;
      deckRoot.position.set(0, 0, -R - deckBack); mirrorRoot.position.set(0, 2 * floorY, -R - deckBack);
      floor.position.set(0, floorY, -R - deckBack); floor.scale.set(R * 40, R * 40, 1); const fl = clamp((grow - .8) / .17); floor.visible = fl > .01; floor.material.opacity = fl * (state === 'picking' ? lerp(DPF.floor, 1, ease(span((performance.now() - pickT) / 1000, .2, 1))) : DPF.floor);   // (leaving the section: the floor goes first, so it never shows as a band over the page)   // (the reflections go out too)
      deck.forEach(d => {
        const a = A + d.j * STEP, front = (Math.cos(a) + 1) / 2, h = d.holder;
        const lift = d.hover * .1 * PH * sc + Math.sin(performance.now() / 1000 * 1.2 + d.j) * .012 * PH * sc * ar;
        let rr = R, yy = y0 + lift, ss = sc * (.7 + .3 * ar), spin = 0;
        if (state === 'picking' && d !== picked2) {                        // one after the other, nearest first: outwards, down, turning, gone
          const k = Math.min((d.j - picked2.j + DN) % DN, (picked2.j - d.j + DN) % DN), tp = (performance.now() - pickT) / 1000;
          const u = ease(span(tp, .02 + k * .07, .62 + k * .07));
          rr = R * (1 + 1.6 * u); yy -= u * u * visH * .45; ss *= 1 - u; spin = u * 2.4 * (((d.j - picked2.j + DN) % DN) < DN / 2 ? 1 : -1);
        }
        h.position.set(Math.sin(a) * rr, yy, Math.cos(a) * rr - (rr - R) * 0 + d.hover * .15 * sc);
        h.rotation.set(0, a + spin, 0); h.scale.setScalar(Math.max(.0001, ss));
        h.visible = ss > .002;
        d.mh.position.copy(h.position);                                     // (mirrorRoot flips it under the floor)
        d.mh.rotation.copy(h.rotation); d.mh.scale.copy(h.scale); d.mh.visible = h.visible && !DBG.nomir && !window.VFX_LITE && grow > .97 && !(picked2 === d && d.g.parent !== h);
        d.p = front;
        if (d.dressed !== 2) dressDeck(d);
      });
    }
    function dressDeck(d) {                                                 // the project's print (the finish alone until it is made)
      dressShow(d, matsFor(d.proj)); d.dressed = projMats[d.proj.key] ? 2 : 1;
      d.meshes.forEach(m => { if (m.userData.role === 'mark') m.visible = !!d.proj.mark; });
    }
    const labels = wrap.querySelector('.vb-packs');
    labels.innerHTML = `<div class="vb-choose"><button class="vb-cl" aria-label="Previous pack">←</button><div class="vb-cmid"><small></small><b></b><span></span><i class="vb-dots">${KEYS.map(() => '<em></em>').join('')}</i></div><button class="vb-cr" aria-label="Next pack">→</button></div>`;
    const cSmall = labels.querySelector('.vb-cmid small'), cName = labels.querySelector('.vb-cmid b'), cSub = labels.querySelector('.vb-cmid span'), cDots = [...labels.querySelectorAll('.vb-dots em')];
    let shownPack = null;
    function showPack(sh) {                                               // the pack in front: its name, huge behind, and below
      if (!sh || shownPack === sh) return; shownPack = sh;
      const P = PALS[sh.k];
      cSmall.textContent = `Pack 0${sh.i + 1} / 03`; cName.textContent = P.name; cSub.textContent = `${P.sub}  ·  ${numbered} project cards`;
      cDots.forEach((d, i) => d.classList.toggle('on', i === sh.i));
    }
    const turnTo = step => { carGoal = (carGoal != null ? carGoal : carA) + step * TAU / 3; carHold = performance.now() + 2600; };
    let keyHov = 0;                                                       // (arrows: the cursor stops steering until it moves again)
    const turnRing = n => { ringGoal = Math.round(ringGoal / STEP) * STEP - n * STEP; };
    labels.querySelector('.vb-cl').addEventListener('click', e => { e.stopPropagation(); if (state === 'choose') turnRing(-1); });
    labels.querySelector('.vb-cr').addEventListener('click', e => { e.stopPropagation(); if (state === 'choose') turnRing(1); });

    // ---------- the focus view: the card turns once and comes forward; the rest goes soft behind it ----------
    let focusC = null, focusDir = 0, fprog = 0, snapState = 0;            // snapState: 0 none, 1 to take, 2 taken
    const fLogo = focusEl.querySelector('.vf-head img'), fId = focusEl.querySelector('.vf-head small'), fTitle = focusEl.querySelector('.vf-title'), fClient = focusEl.querySelector('.vf-client'), fDesc = focusEl.querySelector('.vf-desc'), fStats = focusEl.querySelector('.vf-stats');
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#·';
    function decode(el, text, ms = 520, delay = 0) {                      // the words come in scrambled, then settle
      const id = (el._dec = (el._dec || 0) + 1); el.textContent = '';
      setTimeout(() => { const t0d = performance.now(); (function step() {
        if (el._dec !== id) return;
        const u = clamp((performance.now() - t0d) / ms), n = Math.floor(u * text.length);
        el.textContent = text.slice(0, n) + [...text.slice(n)].map(ch => ch === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('').slice(0, Math.max(0, Math.min(text.length - n, 14)));
        if (u < 1) requestAnimationFrame(step); else el.textContent = text;
      })(); }, delay);
    }
    function fillFocus(c) {
      const p = c.p, n3 = v => String(v).padStart(3, '0');
      fLogo.style.visibility = 'hidden';
      (p.logo ? (logoCache[p.logo[0]] || (logoCache[p.logo[0]] = whiteLogo(p.logo[0], p.logo[1]))) : Promise.resolve(null)).then(cv => { if (focusC !== c) return; fLogo.src = cv ? cv.toDataURL() : '/scripts/val-logo.png'; fLogo.style.visibility = ''; });
      fId.textContent = (p.proj && p.proj.year) || '';
      decode(fTitle, (window.VFXT ? window.VFXT(p.title) : p.title).toUpperCase(), 620, 480); fClient.textContent = p.client;
      fDesc.textContent = p.desc || '';
      fStats.innerHTML = [['Type', p.type], ['Edition', PALS[cardPal || 'silver'].name], ['Card', p.all ? 'All' : `${pad(c.i + 1)} / ${pad(numbered)}`]].map(([a, b]) => `<li><em>${a}</em><span>${b}</span></li>`).join('');
    }
    function focusCard(c) {
      if (!c || state !== 'hand') return;
      state = 'focus'; focusC = c; focusDir = 1; fprog = 0; sel = c.i; snapState = 1; drag = null;
      c.fFrom = null; fillFocus(c);
      nav.classList.remove('on'); cap.classList.remove('on'); cap.dataset.k = ''; hint.style.opacity = '0'; wrap.style.cursor = '';
      requestAnimationFrame(() => requestAnimationFrame(() => focusC === c && focusDir > 0 && focusEl.classList.add('on')));
    }
    function unfocus() {
      if (state !== 'focus' || focusDir < 0) return;
      focusDir = -1; focusEl.classList.remove('on'); snap.classList.remove('blur');
    }
    function endFocus(hard) {                                            // back in the hand (or everything put away)
      focusEl.classList.remove('on'); snap.classList.remove('on', 'blur'); snapState = 0; focusDir = 0; fprog = 0;
      if (focusC) focusC.fFrom = null; focusC = null;
      if (!hard) { state = 'hand'; cards.forEach(o => (o.g.visible = true)); nav.classList.add('on'); }
    }
    focusEl.querySelector('.vf-go').addEventListener('click', e => { e.stopPropagation(); if (state === 'focus' && focusDir > 0) openProject(focusC); });
    focusEl.querySelector('.vf-back').addEventListener('click', e => { e.stopPropagation(); unfocus(); });
    // where the focused card stands: on the left, the words on the right (on a phone: up top, the words below)
    function focusPose() {
      const z = 2.2, vh = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (CAMZ - z), vw = vh * cam.aspect, nar = narrow() || W < 760;
      if (nar) { const sc = Math.min(vh * .4 / CH, vw * .58 / CW); return { x: 0, y: cam.position.y + vh * .5 - vh * .07 - CH * sc / 2, z, rx: 0, ry: 0, rz: 0, s: sc }; }
      const sc = Math.min(vh * .66 / CH, vw * .3 / CW); return { x: cam.position.x - vw * .2, y: cam.position.y, z, rx: 0, ry: 0, rz: 0, s: sc };
    }

    function setCaption(c) {
      if (!c || !['hand', 'leaving', 'opening'].includes(state)) { cap.classList.remove('on'); cap.dataset.k = ''; return; }
      if (cap.dataset.k === c.p.href) return; cap.dataset.k = c.p.href;
      const spell = s => { let n = 0; return s.split(/\s+/).map(w => `<span class="wd">${[...w].map(ch => `<span class="c" style="--i:${n++}">${ch}</span>`).join('')}</span>`).join(' '); };
      cap.classList.remove('on');
      cap.innerHTML = `<small>${c.p.all ? 'Every project' : `(${pad(c.i + 1)}) ${c.p.client}`}</small><b>${spell(c.p.title)}</b>`;
      requestAnimationFrame(() => requestAnimationFrame(() => cap.classList.add('on')));
      count.textContent = c.p.all ? `All / ${pad(numbered)}` : `${pad(c.i + 1)} / ${pad(numbered)}`;
    }

    let hovIdx = 0, picked2 = null, pickFrom = null, overD = null;
    const deckUnder = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(deckMeshes, false)[0]; return h ? h.object.userData.deck : null; };
    const bringRound = d => { const cur = ringGoal, want = -d.j * STEP; let dd = ((want - cur) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; ringGoal = cur + dd; };   // the short way round
    function showDeckPack(d) {
      if (!d || shownPack === d) return; shownPack = d;
      const P = PALS[d.k];
      cSmall.textContent = 'Choose your pack'; cName.textContent = P.name; cSub.textContent = `${P.sub}  ·  ${numbered} project cards`;
      cDots.forEach((e, i) => e.classList.toggle('on', i === d.i));
    }
    let heroC = null, soonReady = false;
    // ---- back after a pack is taken: the Back button, Escape, or the browser's back arrow put the packs back ----
    const backBtn = document.createElement('button'); backBtn.type = 'button'; backBtn.className = 'vb-back'; backBtn.innerHTML = '<span aria-hidden="true">←</span><b style="font-weight:inherit">Back to the packs</b>'; wrap.appendChild(backBtn);
    let packEntry = false, leaveTo = null, quietPop = false;
    const ownEntry = () => packEntry && history.state && history.state.vfxPack;
    const markPack = () => { if (packEntry) return; try { history.pushState(Object.assign({}, history.state, { vfxPack: 1 }), ''); packEntry = true; } catch (e) {} };
    const dropEntry = () => { if (ownEntry()) { quietPop = true; history.back(); } packEntry = false; };   // put away some other way: its history step goes too, so the back arrow never does nothing
    const backable = () => state === 'picking' || state === 'sealed' || state === 'opening' || state === 'hand';
    const goBack = () => { if (backable()) reset(); };
    const leave = h => { if (ownEntry()) { leaveTo = h; packEntry = false; history.back(); setTimeout(() => { if (leaveTo) { const x = leaveTo; leaveTo = null; go(x); } }, 450); } else go(h); };   // to a project: the pack's history step is replaced by the project
    backBtn.addEventListener('click', e => { e.stopPropagation(); goBack(); });
    function pickDeck(d) {
      if (state !== 'choose' || !d) return;
      state = 'picking'; picked2 = d; pickT = performance.now(); hint.style.opacity = '0'; markPack();
      d.g.updateMatrixWorld(true);
      pickFrom = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }; d.g.matrixWorld.decompose(pickFrom.p, pickFrom.q, pickFrom.s);
      scene.attach(d.g);
      useProj(d.proj); applyCardPal(d.proj.finish); heroC = cards[d.j];
      heroC.g.children[2].material = whiteBack; heroC.wDone = false;
      if (d.proj.page) pagePrep(d.proj); else if (d.proj.soon) soonBack(heroC);
    }
    function pickPack(sh) {
      if (state !== 'choose') return;
      picked = sh; state = 'picking'; pickT = performance.now();
      // the carousel brings the chosen pack round to the front (the short way)
      pickA0 = carA; let d = -(carA + sh.i * TAU / 3); d = ((d % TAU) + TAU + Math.PI) % TAU - Math.PI; pickA1 = carA + d;
      usePal(sh.k); applyCardPal(sh.k); hint.style.opacity = '0';
    }
    function open() {
      if (state !== 'sealed') return;
      state = 'opening'; t0 = performance.now(); tear = 1; bendCap();
      pack.updateMatrixWorld(true);
      anchor = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scale: new THREE.Vector3() };
      pack.matrixWorld.decompose(anchor.pos, anchor.quat, anchor.scale);
      anchor.root = packRoot.position.clone();
      scene.attach(capG);                                                   // the strip flies away
      capFly = { v: new THREE.Vector3(-dir * 1.4, 2.4, 1.2), w: new THREE.Vector3(-1.2, dir * 2.2, -dir * 2.6) };
      const at = new THREE.Vector3(dir * PW / 2, CUT, .1); pack.localToWorld(at);
      flash.position.copy(at).add(new THREE.Vector3(0, 0, .8)); flash.intensity = 40;
      bits.forEach(b => { b.m.position.copy(at).add(new THREE.Vector3((Math.random() - .5) * PW * anchor.scale.x, 0, 0)); b.v.set((Math.random() - .5) * 3, 1 + Math.random() * 2.4, Math.random() * 2); b.r.set(Math.random() * 9, Math.random() * 9, Math.random() * 9); b.life = 1; b.m.visible = true; });
      cards.forEach(c => { c.g.visible = c === heroC; c.fall = null; });
      hint.style.opacity = '0'; dot.style.opacity = '0';
    }
    function lens(fov, z) { if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.position.z = z; }
    function reset() {
      dropEntry(); pageDrop(); soonReady = false; heroC = null; if (markM) markM.visible = true;
      lens(FOV, CAMZ);
      state = 'idle'; swarmLive = false; swarm.forEach(w => (w.g.visible = false)); shows.forEach(sh => { sh.landed = false; sh.pulse = 0; }); swarm.forEach(w => (w.landed = false)); flashKick = 0; endFocus(true); flipA = flipTarget = Math.PI; flipDone = false; tear = tearTarget = 0; dir = 1; selected = null; capFly = null; drag = null; picked = null; sel = selF = 0; exploded = heroBurst = false;
      pack.add(capG); capG.position.set(0, 0, 0); capG.rotation.set(0, 0, 0); capG.scale.set(1, 1, 1); capG.visible = true; bendCap(); deformPack(0, 0, 0);
      if (markM) { markM.quaternion.identity(); markM.position.set(MX, MY, markM.userData.z0); }
      glowEl.style.opacity = '0'; flashEl.style.opacity = '0'; dot.style.opacity = '0'; hint.style.opacity = '0'; cards.forEach(c => { const mt = c.front.material; if (!mt.emissiveMap && mt.map) { mt.emissiveMap = mt.map; mt.needsUpdate = true; } mt.emissiveIntensity = cardPal ? RANGE[cardPal].glow : 0; }); frontMat.bumpScale = backMat.bumpScale = .01;
      spLife.fill(0); spPos.fill(999); spGeo.attributes.position.needsUpdate = true;
      cards.forEach(c => { c.g.visible = false; c.fall = null; });
      bits.forEach(b => { b.m.visible = false; b.life = 0; });
      packRoot.visible = false; shows.forEach(sh => (sh.root.visible = false)); labels.style.opacity = '0'; shownPack = null;
      if (picked2 && picked2.g.parent !== picked2.holder) { picked2.holder.add(picked2.g); picked2.g.position.set(0, 0, 0); picked2.g.quaternion.identity(); picked2.g.scale.set(1, 1, 1); }
      picked2 = null; deckRoot.visible = mirrorRoot.visible = floor.visible = false; deckAway = deckBack = 0;
      setCaption(null); nav.classList.remove('on');
    }

    // ---------- the hand of cards ----------
    const goTo = i => { if (state !== 'hand') return; sel = Math.max(0, Math.min(cards.length - 1, i)); };
    nav.querySelector('.vb-next').addEventListener('click', e => { e.stopPropagation(); goTo(sel + 1); });
    nav.querySelector('.vb-prev').addEventListener('click', e => { e.stopPropagation(); goTo(sel - 1); });

    // ---------- input ----------
    let drag = null, touchy = false;
    const coarse = matchMedia('(pointer:coarse)').matches;
    const local = new THREE.Vector3(), plane = new THREE.Plane(), nrm = new THREE.Vector3(), hitP = new THREE.Vector3();
    const setMouse = e => { touchy = e.pointerType !== 'mouse'; const r = wrap.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); look.tx = mouse.x; look.ty = mouse.y; };
    const packHit = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(packMeshes, false)[0]; if (!h) return null; local.copy(h.point); pack.worldToLocal(local); return local.clone(); };
    const pickCard = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(cardMeshes, false)[0]; return h ? h.object.userData.card : null; };
    let hoverUV = null;
    const pickCardUV = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(cardMeshes, false)[0]; hoverUV = h && h.uv && h.object === h.object.userData.card.front ? h.uv.clone() : null; return h ? h.object.userData.card : null; };
    const pickShow = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(showMeshes, false)[0]; return h ? h.object.userData.show : null; };
    const tearZone = l => l && Math.abs(l.y - CUT) < .3;
    const along = () => {                                                 // where the hand is along the pack (0..1 from the side it started)
      ray.setFromCamera(mouse, cam); nrm.set(0, 0, 1).applyQuaternion(pack.getWorldQuaternion(new THREE.Quaternion()));
      plane.setFromNormalAndCoplanarPoint(nrm, pack.getWorldPosition(new THREE.Vector3()));
      if (!ray.ray.intersectPlane(plane, hitP)) return null;
      pack.worldToLocal(hitP); return dir > 0 ? (hitP.x + PW / 2) / PW : (PW / 2 - hitP.x) / PW;
    };
    const now0 = () => performance.now();
    const capture = e => { try { wrap.setPointerCapture(e.pointerId); } catch (x) {} };
    const onDown = e => {
      if (!active || e.target.closest('button') || e.target.closest('.vb-choose') || e.target.closest('.vb-focus')) return;
      setMouse(e);
      if (state === 'opening' && soonReady) { reset(); return; }
      if (state === 'swarm') { state = 'choose'; arriveT = performance.now(); }   // no waiting for the arrival to end: it can be turned at once
      if (state === 'choose') { drag = { kind: 'deck', x0: e.clientX, a0: ringGoal, lx: e.clientX, lt: performance.now(), v: 0, moved: 0, at: deckUnder() }; capture(e); return; }
      if (state === 'focus') { if (focusDir > 0 && fprog > .6 && pickCard() !== focusC) unfocus(); return; }   // a click beside the card: back to the hand
      if (state === 'sealed') {
        drag = { kind: 'tear', x0: e.clientX, t0: tearTarget, moved: 0, started: tear > .02 };
        capture(e);
      } else if (state === 'hand') {
        drag = { kind: 'hand', x0: e.clientX, y0: e.clientY, sel0: selF, moved: 0, c: pickCard() };
        capture(e);
      }
    };
    const onMove = e => {
      setMouse(e);
      if (!drag) return;
      if (drag.kind === 'tear') {
        const dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.abs(dx));
        if (!drag.started && Math.abs(dx) > 6) { drag.started = true; dir = dx > 0 ? 1 : -1; }
        const packPx = PW * packScale() / visW * W;                       // the pack's width on screen
        if (drag.started) tearTarget = Math.max(tearTarget, clamp(drag.t0 + Math.max(0, dx * dir) / (packPx * .9)));
      } else if (drag.kind === 'flip') {
        const dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.abs(dx));
        if (drag.moved > 6) { flipSign = dx > 0 ? 1 : -1; flipA = clamp(drag.a0 - Math.abs(dx) / (W * (narrow() ? .45 : .22)) * Math.PI, 0, Math.PI); }
      } else if (drag.kind === 'turn') {
        const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); yawV = dx * .012; yaw += dx * .012;
      } else if (drag.kind === 'deck') {
        const dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.abs(dx));
        if (drag.moved > 4) { const k2 = (narrow() ? 7 : 6) / W, t = performance.now(); ringGoal = ringA = drag.a0 + dx * k2; drag.v = (e.clientX - drag.lx) * k2 / Math.max(.008, (t - drag.lt) / 1000); drag.lx = e.clientX; drag.lt = t; }   // the ring turns under the finger
      } else if (drag.kind === 'car') {
        const dx = e.clientX - drag.x0, t = performance.now(); drag.moved = Math.max(drag.moved, Math.abs(dx));
        carA = drag.a0 + dx * (narrow() ? .012 : .006); carV = (e.clientX - drag.lx) * (narrow() ? .012 : .006) / Math.max(.008, (t - drag.lt) / 1000); drag.lx = e.clientX; drag.lt = t;
      } else if (drag.kind === 'hand') {
        const dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.hypot(dx, e.clientY - drag.y0));
        if (drag.moved > 8) sel = Math.max(-.4, Math.min(cards.length - .6, drag.sel0 - dx / (W * (narrow() ? .4 : .16))));   // the hand turns with the finger
      }
    };
    const onUp = () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.kind === 'tear' && d.moved < 6) { hint.classList.remove('nudge'); void hint.offsetWidth; hint.classList.add('nudge'); }   // a click on the pack: show how to open it
      if (d.kind === 'deck') {
        if (d.moved < 10) { if (d.at && d.at.j === hovIdx) pickDeck(d.at); else if (d.at) bringRound(d.at); }   // a click: the one in front is taken; another one comes round to the front
        else ringGoal = Math.round((ringGoal + Math.max(-1.6, Math.min(1.6, d.v * .25))) / STEP) * STEP;   // a flick carries on, at most a pack and a half                                          // let go: it carries on a little and settles on a pack
      }
      if (d.kind === 'flip') flipTarget = d.moved < 8 || flipA < Math.PI * .6 ? 0 : Math.PI;   // a click turns it; a drag past the middle too
      if (d.kind === 'tear' && tearTarget < .4) tearTarget = Math.min(tearTarget, tear);          // let go early: it settles back (see frame)
      if (d.kind === 'hand') {
        if (d.moved < 8 && d.c) return focusCard(d.c);                   // a card: it turns, comes forward, and tells its story
        sel = Math.max(0, Math.min(cards.length - 1, Math.round(sel)));
      }
    };
    wrap.addEventListener('pointerdown', onDown); wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp); wrap.addEventListener('pointercancel', () => { drag = null; sel = Math.max(0, Math.min(cards.length - 1, Math.round(sel))); });
    wrap.addEventListener('pointerleave', () => { if (!drag) { mouse.set(9, 9); look.tx = look.ty = 0; } });
    const onKeyUp = () => {};
    const onKey = e => {
      if (!active || !onScreen) return;
      if (state === 'focus' && e.key === 'Escape') { e.preventDefault(); unfocus(); return; }
      if (e.key === 'Escape' && backable()) { e.preventDefault(); goBack(); return; }
      if (state === 'choose' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); turnRing(e.key === 'ArrowRight' ? 1 : -1); return; }
      if (state === 'hand' && e.key === 'ArrowRight') { e.preventDefault(); goTo(sel + 1); }
      else if (state === 'hand' && e.key === 'ArrowLeft') { e.preventDefault(); goTo(sel - 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === wrap) { e.preventDefault(); if (state === 'choose') pickDeck(deck[hovIdx]); else if (state === 'sealed') { dir = 1; tearTarget = 1; } else if (state === 'hand') focusCard(cards[Math.round(selF)]); else if (state === 'focus') openProject(focusC); }
    };
    wrap.tabIndex = 0; wrap.setAttribute('aria-label', 'Project pack: choose a pack, then drag along its top to open it'); addEventListener('keydown', onKey);

    // ---------- opening a project: the card turns white and comes at the screen, the page comes in under white ----------
    // ---- the page on the back of the card: the real page, loaded while the pack is opened, set on the card in perspective ----
    let PL = null;
    function squareToQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {     // corners: top-left, top-right, bottom-right, bottom-left
      const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
      let g = 0, h = 0;
      if (sx || sy) { const den = dx1 * dy2 - dx2 * dy1; g = (sx * dy2 - dx2 * sy) / den; h = (dx1 * sy - sx * dy1) / den; }
      return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
    }
    function pagePrep(P) {
      if (PL) return;
      const box = document.createElement('div'), fr = document.createElement('iframe');
      box.style.cssText = 'position:fixed;left:0;top:0;overflow:hidden;transform-origin:0 0;z-index:2147483000;visibility:hidden;pointer-events:none;background:#000;contain:strict';
      fr.src = P.page; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true'); fr.title = P.client || P.strip;
      fr.style.cssText = `position:absolute;top:0;left:0;border:0;display:block;background:#000;width:${innerWidth}px;height:${innerHeight}px`;
      box.appendChild(fr); document.body.appendChild(box);
      PL = { box, fr, to: P.page, taken: false };
      fr.addEventListener('load', () => { if (PL) PL.loaded = true; try { const doc = fr.contentDocument, b = doc.createElement('base'); b.target = '_top'; doc.head.prepend(b); } catch (e) {} });   // its links lead the whole window
    }
    function whiteThrough(c) {
      if (c.wDone) return; c.wDone = true;
      const P = c.p.proj, to = (() => { try { return new URL(c.p.href, location.href).pathname.replace(/\/$/, '') || '/'; } catch (e) { return c.p.href; } })();
      const w = whiteVeil(to); w.style.transition = 'none'; w.style.opacity = '1';
      c.g.visible = false; glowEl.style.opacity = '0';
      if (P.page && PL) {                                                  // the page is already here, loaded: it shows, and the white lifts off it
        let lifted = false;
        const lift = () => { if (lifted) return; lifted = true; pageTakeover(); setTimeout(() => { w.style.transition = 'opacity .45s cubic-bezier(.4,0,.2,1)'; w.style.opacity = '0'; setTimeout(() => w.remove(), 500); }, 40); };
        if (PL.loaded) lift(); else { PL.fr.addEventListener('load', () => setTimeout(lift, 80), { once: true }); setTimeout(lift, 2500); }   // never kept waiting in the black
      } else if (c.p.href) {                                               // a page to load: it loads under the white, which lifts once it is there
        try { sessionStorage.setItem('vfx-white', JSON.stringify({ t: Date.now(), to })); } catch (e) {}
        leave(c.p.href); whiteOut();
      } else { w.style.transition = 'opacity .45s'; w.style.opacity = '0'; setTimeout(() => w.remove(), 500); }   // nowhere to go: no black screen left behind
    }
    function pageDrop() { if (PL && !PL.taken) { PL.box.remove(); PL = null; } }
    const cornerV = new THREE.Vector3();
    function pageOnCard(g, ez) {                                           // ez: 0 on the card ... 1 filling the window
      if (!PL) return false;
      g.updateMatrixWorld(true);
      v3.set(0, 0, 1).applyQuaternion(g.quaternion); pv.copy(cam.position).sub(g.position);
      if (v3.dot(pv) >= 0 && ez <= 0) { PL.box.style.visibility = 'hidden'; return false; }   // the face still turned to us
      const R = wrap.getBoundingClientRect(), hw = CW / 2, hh = CH / 2, Wv = innerWidth, Hv = innerHeight;
      const card = [[hw, hh], [-hw, hh], [-hw, -hh], [hw, -hh]].map(([x, y]) => { cornerV.set(x, y, -.008).applyMatrix4(g.matrixWorld).project(cam); return [R.left + (cornerV.x + 1) / 2 * R.width, R.top + (1 - cornerV.y) / 2 * R.height]; });
      const win = [[0, 0], [Wv, 0], [Wv, Hv], [0, Hv]], q = card.map((p, i) => [lerp(p[0], win[i][0], ez), lerp(p[1], win[i][1], ez)]);
      // the part of the page the card shows: as tall as the window (a wide window), or as wide (a phone, upright)
      const cw = Hv * CW / CH, bw0 = cw <= Wv ? cw : Wv, bh0 = cw <= Wv ? Hv : Wv * CH / CW;
      const bw = lerp(bw0, Wv, ez), bh = lerp(bh0, Hv, ez), rad = lerp(CRAD / CW * bw0, 0, ez);
      const B = PL.box.style; B.width = bw + 'px'; B.height = bh + 'px'; B.borderRadius = rad + 'px';
      PL.fr.style.left = -(Wv - bw) / 2 + 'px'; PL.fr.style.top = -(Hv - bh) / 2 + 'px'; PL.fr.style.width = Wv + 'px'; PL.fr.style.height = Hv + 'px';
      const [a, b, cc, d, e, f, gg, h] = squareToQuad(q);
      B.transform = `matrix3d(${a / bw},${d / bw},0,${gg / bw},${b / bh},${e / bh},0,${h / bh},0,0,1,0,${cc},${f},0,1)`;
      B.visibility = 'visible';
      return true;
    }
    function pageTakeover() {                                              // the card has become the window: it is the page from here
      if (!PL || PL.taken) return;
      PL.taken = true; state = 'page';
      const B = PL.box.style; B.visibility = 'visible'; B.transform = 'none'; B.width = '100vw'; B.height = '100vh'; B.borderRadius = '0'; B.pointerEvents = 'auto'; B.contain = '';
      const F = PL.fr.style; F.left = '0'; F.top = '0'; F.width = '100%'; F.height = '100%'; PL.fr.removeAttribute('tabindex'); PL.fr.removeAttribute('aria-hidden');
      PL.prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
      try { window.VFXLenis && window.VFXLenis.stop && window.VFXLenis.stop(); } catch (e) {}
      PL.prevTitle = document.title; try { document.title = PL.fr.contentDocument.title || document.title; } catch (e) {}
      window.VFX_CARD_PAGE = true; window.VFX_CARD_T = performance.now();   // (the other scripts: the address is the project's, but this is still the home page)
      PL.prevUrl = location.href; { const st = Object.assign({}, history.state, { vfxCard: 1 }); delete st.vfxPack; if (ownEntry()) history.replaceState(st, '', PL.to); else history.pushState(st, '', PL.to); } packEntry = false;
      try { PL.fr.contentWindow.focus(); } catch (e) {}
    }
    function pageClose() {                                                 // back (the browser's back button): the boosters again
      if (!PL || !PL.taken) return;
      document.documentElement.style.overflow = PL.prevOverflow || ''; document.title = PL.prevTitle || document.title;
      try { window.VFXLenis && window.VFXLenis.start && window.VFXLenis.start(); } catch (e) {}
      PL.box.remove(); PL = null; window.VFX_CARD_PAGE = false; window.VFX_CARD_T = performance.now(); reset();
    }
    const onPop = () => {
      if (quietPop) { quietPop = false; return; }
      if (leaveTo) { const x = leaveTo; leaveTo = null; go(x); return; }
      const mine = packEntry; packEntry = false;
      if (PL && PL.taken) {
        pageClose();
        try { quietPop = true; history.pushState(history.state, '', location.href); history.back(); } catch (e) { quietPop = false; }   // the project's step ahead is dropped: the forward arrow can't lead back into a page that is gone
        return;
      }
      if (mine && backable()) reset();
    };
    addEventListener('popstate', onPop);
    const onShow = e => { if (!e.persisted) return; const w = document.getElementById('vfx-white'); if (w) w.remove(); if (state !== 'idle' && state !== 'choose' && state !== 'swarm' && state !== 'page') { selected = null; reset(); } };   // back from a project, the page kept by the browser as it was: the boosters again, no white left over
    addEventListener('pageshow', onShow);
    // ---- the back of a card whose project is still to come ----
    const whiteBack = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });   // the back of the cards: black, like the project pages it opens onto
    function soonBack(c) {
      const P = c.p.proj, [cc, g] = canvas(CPW, CPH);
      g.fillStyle = '#fff'; g.fillRect(0, 0, CPW, CPH);
      const mat = new THREE.MeshBasicMaterial({ map: tex(cc, true), toneMapped: false });
      c.g.children[2].material = mat;
      Promise.all((P.logos || []).map(prepLogo)).then(L => {
        const two = L.length > 1; L.forEach((im, i) => { if (!im) return; if (P.logos[i][1] === 'michou') im = tinted(im, '#0c0c0f'); const bw = two ? CPW * .36 : CPW * .56, bh = CPH * .2, k = Math.min(bw / im.width, bh / im.height), w = im.width * k, h = im.height * k, x = (two ? (i ? CPW * .73 : CPW * .27) : CPW / 2) - w / 2, y = CPH * .36 - h / 2; g.drawImage(im, x, y, w, h); });
        if (!L.length && S) { g.fillStyle = '#111'; markPath(g, S, CPW / 2, CPH * .36, CPW * .4); g.fill('evenodd'); }
        g.fillStyle = '#0c0c0e'; g.textAlign = 'center'; spacing(g, '-1px'); fitFont(g, P.title || P.strip, 900, CPW - 120, 64); g.fillText((P.title || P.strip).toUpperCase(), CPW / 2, CPH * .62);
        g.font = `700 22px ${FONT}`; spacing(g, '8px'); g.fillText(window.VFXT ? window.VFXT('COMING SOON') : 'COMING SOON', CPW / 2, CPH * .62 + 62);
        g.font = `500 18px ${FONT}`; spacing(g, '2px'); g.globalAlpha = .7; g.fillText('VAL FX  ·  PROJECT CARD', CPW / 2, CPH - 80); g.globalAlpha = 1;
        mat.map.needsUpdate = true;
      });
    }
    function openProject(c) {
      if (!c || (state !== 'hand' && state !== 'focus' && state !== 'opening')) return;
      const fromFocus = state === 'focus'; focusEl.classList.remove('on');
      state = 'leaving'; selected = c; tLeave = performance.now(); nav.classList.remove('on'); cap.classList.remove('on'); cap.dataset.k = '';
      c.from = { p: c.g.position.clone(), q: c.g.quaternion.clone(), s: c.g.scale.x };
      if (!fromFocus) cards.forEach(o => { if (o !== c) o.fall = { p: o.g.position.clone(), v: new THREE.Vector3((Math.random() - .5) * 1.5, -1, -1), r: (Math.random() - .5) * 3 }; });
      const to = (() => { try { return new URL(c.p.href, location.href).pathname.replace(/\/$/, '') || '/'; } catch (e) { return c.p.href; } })();
      setTimeout(() => { if (selected === c) whiteVeil(to); }, 720);
      setTimeout(() => { if (selected !== c) return; try { sessionStorage.setItem('vfx-white', JSON.stringify({ t: Date.now(), to })); } catch (e) {} leave(c.p.href); whiteOut(); }, 1000);
      setTimeout(() => { if (selected === c && wrap.isConnected && (location.pathname.replace(/\/$/, '') || '/') !== to) { selected = null; endFocus(false); { const mt = c.front.material; mt.emissiveMap = mt.map; mt.emissiveIntensity = RANGE[cardPal].glow; mt.needsUpdate = true; } cards.forEach(o => { o.g.visible = true; o.fall = null; }); const w = document.getElementById('vfx-white'); if (w) w.remove(); } }, 4500);   // still here: back to the hand
    }

    // ---------- frame ----------
    const qb = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), pv = new THREE.Vector3();
    const poseQ = P => qb.setFromEuler(e3.set(P.rx, P.ry, P.rz));
    const place = (g, P) => { g.position.set(P.x, P.y, P.z); g.quaternion.copy(poseQ(P)); g.scale.setScalar(P.s); };
    const toScreen = p => { const c0 = v3.copy(p).project(cam); return [(c0.x + 1) / 2 * W, (1 - c0.y) / 2 * H]; };
    const DBG = {}, dbgApi = !/[?&]vbDebug/.test(location.search) ? null : { freeze: v => (DBG.freeze = v), dp: DP, g: () => grow, post: v => (DBG.nopost = !v), pr: v => { renderer.setPixelRatio(v); size(); }, mir: v => { DBG.nomir = !v; }, hov: i => bringRound(deck[i]), open: () => { if (state === 'choose') pickDeck(CAND[hovIdx]); else if (state === 'sealed') open(); return state; }, state: () => state, pick: () => pickDeck(deck[hovIdx]), summon: () => {}, focus: i => focusCard(cards[i]), unfocus: () => unfocus(), swarm: t => { DBG.sw = t; } };
    let flipA = Math.PI, flipTarget = Math.PI, flipDone = false, flipT = 0, flipSign = 1;
    const REV = { spin0: .55, spin1: 1.75, spinSoon: 2.3, turns: 3, turnsSoon: 3, zoom0: 1.1, zoom1: 1.8 };   // (quicker: less time on the black back)   // the reveal: when the card turns, when its page comes at us
    const TH = 1.75;                                                        // when the first card comes out (the wrapper has fallen away)
    // ---- the lens: frames are rendered several times along the motion and averaged; then focused like a camera ----
    const GL2 = renderer.capabilities.isWebGL2;
    const rtCol = GL2 ? new THREE.WebGLMultisampleRenderTarget(1, 1) : new THREE.WebGLRenderTarget(1, 1); rtCol.texture.encoding = THREE.sRGBEncoding;
    const rtAcc = new THREE.WebGLRenderTarget(1, 1), rtDep = new THREE.WebGLRenderTarget(1, 1);
    const rtColLo = new THREE.WebGLRenderTarget(1, 1), rtAccLo = new THREE.WebGLRenderTarget(1, 1); rtColLo.texture.encoding = THREE.sRGBEncoding;   // (while it moves fast: lighter frames, they are blurred anyway)
    const qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qScene.add(quad);
    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const accMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, w: { value: 1 } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv) * w; }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
    const dofMat = new THREE.ShaderMaterial({ uniforms: { tCol: { value: rtAcc.texture }, tDep: { value: rtDep.texture }, res: { value: new THREE.Vector2(1, 1) }, focus: { value: 9 }, aper: { value: 1 }, maxB: { value: 12 }, near: { value: .1 }, far: { value: 60 } }, vertexShader: VS, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      fragmentShader: `#include <packing>
        uniform sampler2D tCol, tDep; uniform vec2 res; uniform float focus, aper, maxB, near, far; varying vec2 vUv;
        float vz(vec2 uv){ float d = unpackRGBAToDepth(texture2D(tDep, uv)); return -perspectiveDepthToViewZ(d, near, far); }
        float coc(float z){ return clamp(abs(z - focus) / z * aper, 0., 1.) * maxB; }
        void main(){
          float z0 = vz(vUv), c0 = coc(z0);
          vec4 acc = texture2D(tCol, vUv) * .5; float ws = .5;
          for (int i = 0; i < 28; i++) {
            float fi = float(i) + .5, r = sqrt(fi / 28.) * maxB, a = fi * 2.39996;
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r / res;
            float zs = vz(uv), cs = coc(zs);
            float reach = zs < z0 ? cs : min(cs, c0);                       // what is in front blurs over; behind only if this point is soft too
            float w = smoothstep(r - 1.5, r + .5, reach);
            acc += texture2D(tCol, uv) * w; ws += w;
          }
          gl_FragColor = acc / ws;
        }` });
    const depMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), depScene = new THREE.Scene(); depScene.overrideMaterial = depMat;
    let rtW = 0, rtH = 0, deckWarm = false;
    function renderPost(now) {
      const pr = Math.min(renderer.getPixelRatio(), coarse ? 1.25 : 1.5), w = Math.round(W * pr), h = Math.round(H * pr);
      if (w !== rtW || h !== rtH) { rtW = w; rtH = h; rtCol.setSize(w, h); rtAcc.setSize(w, h); rtDep.setSize(Math.round(w / 2), Math.round(h / 2)); rtColLo.setSize(Math.round(w / 2), Math.round(h / 2)); rtAccLo.setSize(Math.round(w / 2), Math.round(h / 2)); }
      const tau = state === 'swarm' ? (DBG.sw != null ? DBG.sw : (now - swarmT) / 1000) : DP.T;
      const v = state === 'swarm' ? 3 * DP.D / DP.T * Math.pow(1 - clamp(tau / DP.T), 2) : 0;   // packs per second going past
      const K = v > 6 ? (coarse ? 4 : 7) : v > 1.2 ? (coarse ? 3 : 4) : 1;
      const ac = renderer.autoClear, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
      renderer.autoClear = false; renderer.setClearColor(0x000000, 0);
      const lo = K > 2, C = lo ? rtColLo : rtCol, A = lo ? rtAccLo : rtAcc;
      renderer.setRenderTarget(A); renderer.clear();
      for (let i = 0; i < K; i++) {
        if (K > 1) poseDeck(tau - DP.shutter * i / (K - 1));
        renderer.setRenderTarget(C); renderer.clear(); renderer.render(scene, cam);
        accMat.uniforms.t.value = C.texture; accMat.uniforms.w.value = 1 / K; quad.material = accMat;
        renderer.setRenderTarget(A); renderer.render(qScene, qCam);
      }
      dofMat.uniforms.tCol.value = A.texture;
      if (K > 1) poseDeck(tau);
      // the depth of the packs, for the focus
      const moved = [deckRoot]; if (picked2 && picked2.g.parent === scene) moved.push(picked2.g);
      moved.forEach(o => depScene.add(o));
      renderer.setRenderTarget(rtDep); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(depScene, cam);
      moved.forEach(o => scene.add(o));
      // focused on the pack being looked at (in the middle of the deck; the one being taken)
      const fd = state === 'picking' ? picked2.g : (CAND[hovIdx] || CAND[2]).holder;
      const fz = cam.position.distanceTo(fd.getWorldPosition(pv));
      const U = dofMat.uniforms; U.focus.value += (fz - U.focus.value) * (state === 'swarm' ? 1 : .15);
      U.aper.value = DP.aper * (state === 'picking' ? 1 - ease(span((now - pickT) / 1000, .4, 1.3)) : 1);
      U.maxB.value = DP.blur * pr * (coarse ? .7 : 1); U.res.value.set(lo ? w / 2 : w, lo ? h / 2 : h); if (lo) U.maxB.value *= .5; U.near.value = cam.near; U.far.value = cam.far;
      quad.material = dofMat; renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(qScene, qCam);
      renderer.autoClear = ac; renderer.setClearColor(cc, ca);
    }
    let last = performance.now(), live = true, lastCo = -1;
    function frame(now) {
      if (!live) return;
      requestAnimationFrame(frame);
      if (window.VFX_LITE && now - last < 30 && !drag) return;               // (light mode: 30 pictures a second are enough for the ring; every one of them while it is held)
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!onScreen || grow <= .001 || state === 'page') return;
      if (dbgApi) window.__vb = dbgApi;                                    // (preview tool: the pack on screen)
      const s = now / 1000, k = 1 - Math.exp(-dt * 6);
      look.x += (look.tx - look.x) * k; look.y += (look.ty - look.y) * k;
      if (state === 'idle') {
        packRoot.visible = false;
        if (DP.post && !deckWarm && grow > .05) { deckWarm = true; const st = state, sw0 = swarmT; poseDeck(0); renderPost(now); state = "swarm"; swarmT = now; renderPost(now); state = st; swarmT = sw0; deckRoot.visible = false; }   // (shaders ready before the deck arrives)
        if (grow > .6) {
          state = 'swarm'; swarmT = now; swarmLive = true; camShake = 0; drag = null; glowEl.style.opacity = '0'; hint.style.opacity = '0'; labels.style.opacity = '0';
          shows.forEach(sh => (sh.root.visible = false)); deckAway = deckBack = 0; ringA = ringGoal = 0; hovIdx = 0; shownPack = null; deck.forEach(d => (d.hover = 0));
        }
      }
      if (state === 'swarm') wrap.style.cursor = 'grab';
      { const bOn = backable() && grow > .85; if (bOn !== backBtn.classList.contains('on')) backBtn.classList.toggle('on', bOn); }
      if (flashKick) flashEl.style.opacity = (.45 * (1 - clamp((now - flashKick) / 600))).toFixed(3);
      const ps = packScale();
      const ringOn = state === 'swarm' || state === 'choose' || state === 'picking';
      bg.style.opacity = clamp(grow * 1.4).toFixed(3); wrap.classList.toggle('ring', ringOn);
      { const want = Math.min(devicePixelRatio, ringOn || state === "idle" ? (window.VFX_LITE ? 1 : 1.3) : window.VFX_LITE ? 1.3 : 1.75); if (Math.abs(renderer.getPixelRatio() - want) > .01) { renderer.setPixelRatio(want); size(); } }   // (the ring: a little lighter on the GPU, the close-up: full sharpness)
      { const co = clamp((grow - .28) / .32); if (co !== lastCo) { renderer.domElement.style.opacity = co < 1 ? co.toFixed(3) : ''; lastCo = co; } }
      cam.position.y = (1 - smooth(clamp(grow * 1.1))) * visH * .5;        // it all rises in with the scroll, and sinks back out

      // ---- the deck rushes in and stops; the visitor runs along the middle of it and takes one ----
      if (state === 'swarm' || state === 'choose' || state === 'picking') {
        const tau = state === 'swarm' ? (DBG.sw != null ? DBG.sw : (now - swarmT) / 1000) : DP.T;
        if (state === 'swarm' && DBG.sw == null && tau >= DP.T) { state = 'choose'; arriveT = now; }
        if (state === 'choose') {
          if (!drag && scrollT && now - scrollT > 220) { ringGoal = Math.round(ringGoal / STEP) * STEP; scrollT = 0; }   // scrolling stopped: settle on a pack
          if (!drag) ringA += (ringGoal - ringA) * (1 - Math.exp(-dt * (scrollT ? 9 : 5)));
          hovIdx = frontOf(ringA); overD = mouse.x < 5 && !touchy && !drag ? deckUnder() : null;
          const ta = (now - arriveT) / 1000, hd = deck[hovIdx];
          deck.forEach(d => (d.hover += ((d === hd ? 1 : d === overD ? .5 : 0) - d.hover) * (1 - Math.exp(-dt * 9))));
          showDeckPack(hd);
          labels.style.opacity = (clamp(ta * 2) * clamp((grow - .65) / .3)).toFixed(3); labels.style.pointerEvents = '';
          hint.style.opacity = '0';
          const say = '';
          if (hint.firstChild.textContent !== say) hint.firstChild.textContent = say;
          wrap.style.cursor = drag && drag.moved > 6 ? 'grabbing' : overD ? 'pointer' : 'grab';
        } else { labels.style.opacity = '0'; labels.style.pointerEvents = 'none'; }
        if (state === 'picking') {
          const tp = (now - pickT) / 1000, u = ease(span(tp, .05, 1.25)), lift = Math.sin(Math.PI * u);
          deckAway = deckBack = 0;
          const g = picked2.g, ps2 = packScale();
          const uy = ease(span(tp, 0, .45));                                  // first it lifts out of the ring...
          g.position.copy(pickFrom.p).lerp(v3.set(0, 0, 0), u); g.position.y += (1 - u) * uy * .55 * pickFrom.s.x * PH; g.position.z += lift * .9;
          g.quaternion.copy(pickFrom.q).slerp(qb.setFromEuler(e3.set(.04, 0, 0)), u);
          g.quaternion.multiply(qb.setFromAxisAngle(v3.set(0, 1, 0), Math.PI * 2 * ease(span(tp, .15, 1.2))));   // ...and turns round once on its way to you
          g.scale.setScalar(lerp(pickFrom.s.x, ps2, u));
          const lu = span(tp, .45, 1.3); flash.position.set(lerp(-3, 3, lu), 1.2, 2.6); flash.intensity = Math.max(flash.intensity, 30 * Math.sin(Math.PI * lu));
          if (tp >= 1.35) {                                                  // the real pack takes over from here
            state = 'sealed'; arriveT = now - 99999; deckRoot.visible = mirrorRoot.visible = floor.visible = false; lens(FOV, CAMZ); picked2.holder.add(g); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1);
            packRoot.visible = true; yaw = 0; tear = tearTarget = 0; deckAway = deckBack = 0;
          }
        }
        if (state !== 'sealed') poseDeck(tau);
        if (state === 'swarm') wrap.style.cursor = 'grab';
      }

      // ---- the chosen pack: floats, leans towards the mouse, a light runs round it; torn open by hand ----
      if (state === 'sealed') {
        const tearing = drag && drag.kind === 'tear';
        if (!drag || drag.kind !== 'turn') { yawV *= Math.exp(-dt * 3); yaw += yawV; yaw += (0 - yaw) * (1 - Math.exp(-dt * 1.6)); }
        // the tear follows the hand smoothly; past half way it finishes by itself
        if (!tearing && tearTarget < .4) tearTarget = Math.max(0, tearTarget - dt * .8);
        if (tearTarget >= .4 && !tearing) tearTarget = 1;
        if (tearTarget > .92) tearTarget = 1;
        const prevTear = tear;
        tear += (tearTarget - tear) * (1 - Math.exp(-dt * (tearTarget > tear ? 9 : 5)));
        if (Math.abs(tear - prevTear) > 1e-4) {
          bendCap();
          if (tear - prevTear > .004 && Math.random() < .5) { const f = new THREE.Vector3(dir * (tear * PW - PW / 2), CUT, .1); pack.localToWorld(f); burst(f, 2, .9); }   // little bits at the tear front
        }
        if (tear > .985) { open(); }
        else {
          packRoot.scale.setScalar(ps);
          packRoot.position.set(0, Math.sin(s * 1.2) * .05 * ps, 0);
          const calm = tearing || tear > .02 ? .35 : 1, tug = tear * (1 - tear) * 4;                  // the pack gives a little as it is pulled
          pack.rotation.set(-look.y * .18 * calm + .04 - tug * .04, yaw + (look.x * .38 + Math.sin(s * .6) * .1) * calm + dir * tug * .08, Math.sin(s * .8) * .02 * calm + dir * tug * .05);
          wrap.style.cursor = drag ? 'grabbing' : 'grab';
          const p0 = new THREE.Vector3(tear > .02 ? dir * (tear * PW - PW / 2) : -PW / 2 + .06, CUT, zf(0, CUT) + .01);
          pack.localToWorld(p0); p0.project(cam);
          dot.style.transform = `translate(${((p0.x + 1) / 2 * W).toFixed(1)}px,${((1 - p0.y) / 2 * H).toFixed(1)}px)`;
          dot.style.opacity = active ? '1' : '0'; hint.style.opacity = active ? '1' : '0';
          const say = tear > .02 ? 'Keep going, all the way across' : coarse ? 'Swipe across the pack to tear it open' : 'Drag across the pack to tear it open';
          { const t = window.VFXT ? window.VFXT(say) : say; if (hint.firstChild.textContent !== t) hint.firstChild.textContent = t; }
        }
      }

      if (state === 'opening' || state === 'hand' || state === 'leaving' || state === 'focus') {
        const t = ((DBG.freeze != null ? t0 + DBG.freeze * 1000 : now) - t0) / 1000, ap = anchor.pos, aq = anchor.quat, as = anchor.scale.x;
        // the pack: its two sides peel apart and fall (the cloth simulation)
        if (packRoot.visible) {
          if (SIM) simPose(t);
          else deformPack(ease(span(t, 0, 1.1)) * .4, ease(span(t, .15, 1.55)), span(t, .95, 2.25));
          const pop = Math.sin(Math.PI * span(t, 0, .45)) * .03;
          packRoot.position.copy(anchor.root); packRoot.scale.setScalar(anchor.scale.x * (1 + pop)); pack.rotation.x = .04; pack.rotation.z = 0;
          frontMat.bumpScale = backMat.bumpScale = lerp(.01, .003, clamp(t / .6));
          if (t > (SIM ? SIM.m.frames / SIM.m.fps : 2.3)) packRoot.visible = false;
        }
        if (capFly && capG.parent === scene) {                                // the strip in the air
          capFly.v.y -= dt * 7; capG.position.addScaledVector(capFly.v, dt);
          capG.rotation.x += capFly.w.x * dt; capG.rotation.y += capFly.w.y * dt; capG.rotation.z += capFly.w.z * dt;
          if (capG.position.y < -visH) { capG.visible = false; capFly = null; }
        }
        if (state === 'opening') {
          // a soft light from inside the pack as it opens, then the burst when the first card comes out
          const inside = span(t, .25, .9) * (1 - span(t, TH, TH + .3));
          const ru = t - TH, hp = heroPose(), flipping = drag && drag.kind === 'flip';
          // the card comes out face up and bursts into light as it clears the pack
          if (!flipDone && ru >= .25) {
            flipDone = true; flipT = now - ru * 1000; flashKick = now; flash.position.set(0, 0, 2.2); flash.intensity = 80;
            burst(pv.set(hp.x, hp.y, hp.z - .2).clone(), 170, 3.6);
          }
          const tf = flipDone ? (now - flipT) / 1000 : -1;
          if (ru < 0) glowAt(pv.set(0, anchor.root.y, 0), PH * as * .7, inside * .8);
          else glowAt(pv.set(hp.x, hp.y, hp.z - .2), CH * hp.s, (flipDone ? .95 * (1 - span(tf, .6, 1.8)) : .6 * clamp(ru / .25)));
          if (!soonReady) hint.style.opacity = '0'; wrap.style.cursor = soonReady ? 'pointer' : '';
          if (false) { state = 'hand'; sel = selF = 0; glowEl.style.opacity = '0'; setCaption(cards[0]); nav.classList.add('on'); nav.querySelector('small').textContent = coarse ? 'Swipe to turn the cards · Tap one to see it' : 'Drag or use the arrows · Click a card to see it'; }
        }
        if (state === 'focus') {
          fprog = clamp(fprog + dt * focusDir / (focusDir > 0 ? 1.05 : .7));
          if (focusDir < 0 && fprog <= 0) endFocus(false);
        }
        if (state === 'hand' || state === 'focus') selF += (sel - selF) * (1 - Math.exp(-dt * (drag ? 18 : 7)));
        let hovered = state === 'hand' && !drag && mouse.x < 5 && !touchy ? pickCardUV() : null;

        cards.forEach((c, i) => {
          const g = c.g;
          if (state === 'leaving') {
            const tl = (now - tLeave) / 1000;
            if (c === selected) {                                          // turns white and comes at the screen until it fills it
              const u = ease(clamp(tl / .95)), tn = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
              const fillD = Math.min(CH * c.from.s / tn, CW * c.from.s / (tn * cam.aspect)) * .8;
              g.position.copy(c.from.p).lerp(v3.set(0, 0, CAMZ - fillD), u);
              qb.setFromEuler(e3.set(0, Math.sin(Math.PI * u) * .35, 0)); g.quaternion.copy(c.from.q).slerp(qb, u);
              const mt = c.front.material; if (mt.emissiveMap) { mt.emissiveMap = null; mt.needsUpdate = true; } mt.emissiveIntensity = 7 * ease(span(tl, .1, .65));
              glowAt(g.position, CH * c.from.s, ease(span(tl, .05, .5)));
              c.ho = .4 * (1 - u);
            } else if (c.fall) {                                           // the others drop away
              c.fall.v.y -= dt * 9; c.fall.p.addScaledVector(c.fall.v, dt); g.position.copy(c.fall.p); g.rotateZ(c.fall.r * dt);
              if (c.fall.p.y < -visH) g.visible = false;
            }
            return;
          }
          if (state === 'focus') {
            if (c !== focusC) { if (snapState === 2) { g.visible = false; return; } }   // the rest: frozen into the blurred picture behind
            else {
              if (snapState === 1) { g.visible = false; return; }             // (left out of that picture)
              g.visible = true;
              const e = focusDir > 0 ? ease(fprog) : ease(fprog), F = focusPose(), Hp = fanPose(i);
              const P = mix(Hp, F, e);
              P.ry += TAU * (focusDir > 0 ? outCubic(fprog) : ease(fprog));   // one full turn on the way in (and back on the way out)
              P.z += Math.sin(Math.PI * e) * .8; P.y += Math.sin(Math.PI * e) * .15;
              if (fprog >= 1) { P.ry += look.x * .22; P.rx += -look.y * .16; P.y += Math.sin(s * 1.1) * .015 * P.s; }
              place(g, P);
              c.ho = .1 + .45 * Math.sin(Math.PI * clamp(fprog * 1.4)) + .2 * e;
              glowAt(g.position, CH * P.s, .55 * Math.sin(Math.PI * clamp(fprog * 1.2)));
              return;
            }
          }
          if (state === 'opening') {
            const ru = t - TH, hp = heroPose(), fp = fanPose(i);
            if (c === heroC) {
              if (ru < 0) {                                                // inside the pack while it opens
                g.visible = true; g.position.copy(v3.set(0, -.1, -.03).multiplyScalar(as).applyQuaternion(aq).add(ap)); g.quaternion.copy(aq); g.scale.setScalar(as);
                c.ho = .05; return;
              }
              // out it comes: forward to the close-up with a little overshoot, turning to face, a sheen running over it
              const e1 = clamp(ru / .9), ob = 1 + 2.2 * Math.pow(e1 - 1, 3) + 1.2 * Math.pow(e1 - 1, 2);
              const start = { x: ap.x, y: ap.y - .1 * as, z: ap.z - .03 * as, rx: 0, ry: 0, rz: 0, s: as };
              let P = mix(start, hp, ob);
              P.ry += Math.sin(ru * 2.6) * .22 * (1 - e1) + look.x * .1; P.rx += -look.y * .06; P.y += Math.sin(ru * 1.8) * .02;
              const tf = flipDone ? (now - flipT) / 1000 : -1, PJ = c.p.proj;
              // it spins round on itself, several turns, fast then slower, and stops on its white back
              const sp = flipDone ? span(tf, REV.spin0, PJ.soon ? REV.spinSoon : REV.spin1) : 0, es = 1 - Math.pow(1 - sp, 3);
              const turns = PJ.soon ? REV.turnsSoon : REV.turns;                // (odd half-turns: it ends on the back)
              P.ry += Math.PI * turns * es; P.rx += Math.sin(Math.PI * es) * .12; P.rz += Math.sin(Math.PI * 2 * es) * .05;
              P.z += Math.sin(Math.PI * Math.min(1, es * 1.3)) * .35;
              // while it slows, it comes at us until its white back fills the window
              const ez = !PJ.soon && flipDone ? ease(span(tf, REV.zoom0, REV.zoom1)) : 0;
              if (ez > 0) { const tn = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)), fz = CAMZ - Math.min(CH * P.s / tn, CW * P.s / (tn * cam.aspect)) * .72;
                P.x = lerp(P.x, 0, ez); P.y = lerp(P.y, cam.position.y, ez); P.z = lerp(P.z, fz, ez); P.rx *= 1 - ez; P.rz *= 1 - ez; }
              place(g, P);
              c.ho = flipDone ? .08 + .5 * Math.sin(Math.PI * span(tf, 0, 1.2)) * (1 - es) : .05;
              if (flipDone && !PJ.soon) glowAt(g.position, CH * P.s, .5 * Math.sin(Math.PI * clamp(es)) + .4 * ez);
              if (!PJ.soon && ez >= 1) whiteThrough(c);                      // all white: the project comes up out of it
              else if (PJ.soon && sp >= 1 && !soonReady) { soonReady = true; hint.firstChild.textContent = coarse ? 'Coming soon · Tap to go back to the packs' : 'Coming soon · Click to go back to the packs'; }
              if (PJ.soon) hint.style.opacity = soonReady ? '1' : '0';
            } else if (c !== heroC) { g.visible = false; return; } else {                                                        // (unused)
              const tf = flipDone ? (now - flipT) / 1000 : -1, u = flipDone ? outCubic(span(tf, 1.5 + i * .14, 2.7 + i * .14)) : 0;
              g.visible = u > 0;
              const sd = i % 2 ? 1 : -1, from = { x: sd * visW * .8, y: ((i * 37) % 3 - 1) * visH * .32, z: CAMZ - 2.6, rx: 2.2 * sd, ry: -4.2 * sd, rz: 2.6 * sd, s: fp.s };
              const P = mix(from, fp, u); P.y += Math.sin(Math.PI * u) * .5;   // they fly in from the sides of the screen, tumbling, and settle
              place(g, P);
              c.ho = .05;
            }
            return;
          }
          // ---- the hand: turns with the selection; the card in front lifts and leans to the mouse ----
          const o = i - selF, P = fanPose(i), front = Math.abs(o) < .5;
          c.hov = (c.hov || 0) + ((hovered === c ? 1 : 0) - (c.hov || 0)) * (1 - Math.exp(-dt * 10));
          // under the cursor: it comes up and tilts towards the point the cursor is on, like a card held to the light
          if (hovered === c && hoverUV) { c.tx = (c.tx || 0) + ((hoverUV.x - .5) - (c.tx || 0)) * .2; c.ty = (c.ty || 0) + ((hoverUV.y - .5) - (c.ty || 0)) * .2; } else { c.tx = (c.tx || 0) * .9; c.ty = (c.ty || 0) * .9; }
          P.y += c.hov * .04; P.z += c.hov * .08; P.s *= 1 + .02 * c.hov;
          P.ry += c.tx * .7 * c.hov; P.rx += -c.ty * .55 * c.hov; P.rz *= 1 - .5 * c.hov;
          if (front && !c.hov) { P.rx += -look.y * .08; P.ry += look.x * .1; }
          P.y += Math.sin(s * 1.1 + i) * .012 * P.s;
          place(g, P);
          const fr = 1 - Math.min(1, Math.abs(o));
          c.ho = .05 + .25 * fr;
        });
        cards.forEach(c => {
          if (!c.g.visible) return;
          const u = c.holo.material.uniforms; v3.set(0, 0, 1).applyQuaternion(c.g.quaternion); pv.copy(c.g.position).sub(cam.position).normalize();
          u.uTilt.value.set(v3.x - pv.x * .7 + look.x * .12, v3.y - pv.y * .7 + look.y * .08); u.uTime.value = s;
          u.uStrength.value = RANGE[cardPal].holo * clamp(.3 + 1.4 * c.ho);
        });
        if (state === 'hand') {
          const iF = Math.round(selF); setCaption(cards[Math.max(0, Math.min(cards.length - 1, iF))]);
          wrap.style.cursor = drag && drag.moved > 8 ? 'grabbing' : hovered ? 'pointer' : 'grab';
        }
        bits.forEach(b => {
          if (b.life <= 0) return;
          b.life -= dt / 1.2; b.v.y -= dt * 5; b.m.position.addScaledVector(b.v, dt);
          b.m.rotation.x += b.r.x * dt; b.m.rotation.y += b.r.y * dt; b.m.scale.setScalar(Math.max(.001, b.life) * ps);
          if (b.life <= 0) b.m.visible = false;
        });
      }
      stepSparks(dt);
      flash.intensity *= Math.exp(-dt * 5);
      cam.position.x = camShake;
      if (lastCo === 0) {} else if (DP.post && !DBG.nopost && (state === 'swarm' || state === 'choose' || state === 'picking')) renderPost(now); else renderer.render(scene, cam);   // (nothing to draw while the view is dissolved away)
      if (state === 'focus' && snapState === 1) {
        const cv = renderer.domElement; snap.width = cv.width; snap.height = cv.height;
        try { snap.getContext('2d').drawImage(cv, 0, 0); } catch (x) {}
        snapState = 2; snap.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => state === 'focus' && focusDir > 0 && snap.classList.add('blur')));
      }
    }
    requestAnimationFrame(frame);
    bendCap(); packRoot.visible = false;
    renderer.compile(scene, cam);
    // the other two finishes are made in the background, one after the other
    const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1500 });
    // ...then the ring is dressed and drawn once off screen, so its textures and shaders are on the GPU before it is ever seen
    const warmRT = new THREE.WebGLRenderTarget(8, 8);
    const projQueue = PROJ.slice();
    const nextProj = () => { const P = projQueue.shift(); if (!P) return; (window.VFXQuiet ? window.VFXQuiet(1500) : Promise.resolve()).then(() => idle(() => makeProj(P).then(() => nextProj()))); };
    idle(() => { makePal('black'); nextProj(); idle(() => { idle(() => {
      if (!live || state !== 'idle') return;
      deck.forEach(d => dressDeck(d)); poseDeck(DP.T);
      renderer.setRenderTarget(warmRT); renderer.render(scene, cam); renderer.setRenderTarget(null);
      deckRoot.visible = mirrorRoot.visible = floor.visible = false;
    }); }); });

    return {
      // the face of every project's card (as it comes out of its booster), for the collection
      // any card drawn the same way (the About page's service cards): returns the face as a JPEG data URL
      face(p, kp = 'silver') { return cardFace(Object.assign({ proj: {}, title: '', client: '', type: '' }, p), 0, kp).then(t => t.map.image.toDataURL('image/jpeg', .92)); },
      faces() {
        return Promise.all(cards.map(c => { const k = c.p.proj.finish; return (c.tex[k] ? Promise.resolve(c.tex[k]) : cardFace(c.p, c.i, k).then(t => (c.tex[k] = t)))
          .then(t => ({ key: c.p.proj.key, title: c.p.title, client: c.p.client, type: c.p.type, href: c.p.href, soon: !!c.p.proj.soon, edition: c.p.proj.design.edition, img: t.map.image.toDataURL('image/jpeg', .92) })); }));
      },
      set(o) {
        if (o.scroll != null) { if (scrollP != null && state === 'choose' && !drag) { const dp = o.scroll - scrollP; if (Math.abs(dp) > 1e-5) { ringGoal -= dp * DP.packsPerScreen * STEP; scrollT = performance.now(); } } scrollP = o.scroll; }   // the page scrolling through the section turns the ring
        if (o.grow != null) { grow = o.grow; if (grow < .02 && state !== 'idle' && state !== 'leaving') reset(); } if (o.active != null && o.active !== active) { active = o.active; wrap.style.pointerEvents = active ? '' : 'none'; if (!active) { drag = null; mouse.set(9, 9); } } },
      reset() { if (state !== 'idle') reset(); },
      state: () => state,
      destroy() {
        live = false; ro.disconnect(); io.disconnect(); removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); removeEventListener('popstate', onPop); removeEventListener('pageshow', onShow); pageDrop();
        renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} wrap.remove();
      }
    };
  }

  // into a project under white (the card's white back has filled the window): the page loads under it, the white lifts
  function enterWhite(href, go) {
    const to = (() => { try { return new URL(href, location.href).pathname.replace(/\/$/, '') || '/'; } catch (e) { return href; } })();
    const w = whiteVeil(to); w.style.transition = 'none'; w.style.opacity = '1';
    try { sessionStorage.setItem('vfx-white', JSON.stringify({ t: Date.now(), to })); } catch (e) {}
    (go || (h => (location.href = h)))(href); whiteOut();
  }
  window.VFXBooster = { need, mount, enterWhite, PROJ };
})();
