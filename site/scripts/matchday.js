/* The Matchday Visuals page (matchday.html): matchday posters made for players, in story format.
   The stories play in a phone as on Instagram (a tray of players, tap left / right, hold to pause), then all of them
   go by on a wall of columns moving with the scroll. One loop drives everything (smooth scroll + scenes). */
(() => {
  const FR = window.VFX_LANG === 'fr';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const pad2 = n => String(n).padStart(2, '0');

  // ---------- French: the texts written for it in the page (data-fr) replace the English ones ----------
  if (!FR) $$('[data-en]').forEach(el => { el.innerHTML = el.dataset.en; });   // the page is written in French; data-en holds the English
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // ---------- the grain, drawn once ----------
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
  })();
  document.addEventListener('contextmenu', e => { if (e.target.closest('img, canvas, .st-sc, .wall-it')) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.closest('img, canvas')) e.preventDefault(); });

  // words light up as you scroll
  const splits = $$('.split');
  splits.forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(p); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); } });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el); el._w = $$('.w', el);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  // ---------- slow zone: over `l` px of scroll the content moves at `f` of the speed (eased in and out) ----------
  const slows = $$('.slow').map(el => ({ el, inner: el.firstElementChild, l: +el.dataset.l, f: +el.dataset.f, s: +el.dataset.start, d: 0 }));
  const layoutSlows = () => slows.forEach(z => { z.el.style.paddingBottom = `${z.l * (1 - z.f) / 2}px`; });
  const runSlows = () => slows.forEach(z => {
    const top = z.el.getBoundingClientRect().top; z.d = Math.min(z.l, Math.max(0, innerHeight * z.s - top));
    const t = z.d / z.l; z.inner.style.transform = `translateY(${(1 - z.f) * z.l * (t / 2 - Math.sin(2 * Math.PI * t) / (4 * Math.PI))}px)`;
  });
  layoutSlows(); addEventListener('resize', layoutSlows);

  // ---------- smooth scroll, one loop for everything ----------
  const sheet = $('#sheet'), hero = $('#hero');
  const lenis = window.VFX_LITE ? window.VFXLenis : window.Lenis ? new Lenis({ lerp: .085, smoothWheel: true }) : null;
  if (lenis) window.VFXLenis = lenis;
  const frames = [];
  (function loop(t) {
    if (lenis) lenis.raf(t);
    runSlows();
    const H = innerHeight;
    const k = clamp(1 - sheet.getBoundingClientRect().top / H);
    sheet.style.setProperty('--k', k.toFixed(3)); hero.style.opacity = (1 - k * .9).toFixed(3);
    splits.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return;
      const p = clamp((H * .9 - r.top) / (H * .45 + r.height * .5)), n = Math.round(p * el._w.length);
      el._w.forEach((w, i) => w.classList.toggle('on', i < n));
    });
    frames.forEach(f => f(t, H));
    requestAnimationFrame(loop);
  })(performance.now());
  const go = y => (lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' }));

  // ================= the opening: the name behind, the three posters in front, following the cursor =================
  (() => {
    const word = $('#hWord'), fan = $('#fan'), cards = $$('.h-card', fan), N = cards.length, mid = (N - 1) / 2;
    [...word.childNodes].forEach(n => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); [...n.textContent].forEach((c, i) => { const sp = document.createElement('span'); sp.className = 'ch'; sp.textContent = c; sp.style.transitionDelay = (.15 + i * .06) + 's'; f.append(sp); }); n.replaceWith(f); } });
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('in')));
    const t0 = performance.now(); let mx = 0, my = 0, tx = 0, ty = 0, hov = -1;
    hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; });
    cards.forEach((c, i) => {
      c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hov = i; c.classList.add('on'); fan.classList.add('hovering'); } });
      c.addEventListener('pointerleave', () => { if (hov === i) hov = -1; c.classList.remove('on'); if (hov < 0) fan.classList.remove('hovering'); });
      c.addEventListener('click', () => window.VFXView && window.VFXView(c.dataset.src));
      c.lift = 0;
    });
    const ease = t => 1 - Math.pow(1 - clamp(t), 3);
    frames.push(now => {
      const H = innerHeight, narrow = innerWidth < 810, away = scrollY > H * 1.6;
      hero.style.visibility = away ? 'hidden' : ''; if (away) return;
      mx += (tx - mx) * .07; my += (ty - my) * .07;
      const t = (now - t0) / 1000, e = clamp(scrollY / (H * .9)), cw = cards[0].offsetWidth, ch = cards[0].offsetHeight;
      fan.style.transform = `translate3d(0,${(narrow ? 2 : -1) + e * -6}vh,0) rotateX(${(-my * 12).toFixed(2)}deg) rotateY(${(mx * 20).toFixed(2)}deg)`;
      word.style.transform = `translate3d(${(-mx * 40).toFixed(1)}px, calc(-52% + ${(-my * 24 - e * H * .12).toFixed(1)}px),0)`;
      cards.forEach((c, i) => {
        const k = i - mid, a = ease((t - .35 - i * .1) / 1.1), sp = (narrow ? .7 : .86) * (1 + e * 1.3);
        let x = k * cw * sp * .92, y = Math.abs(k) * cw * .16 - e * H * (.25 + Math.abs(k) * .12), z = 60 - Math.abs(k) * 120, rz = k * (7 + e * 10), rx = 0, sc = k === 0 ? 1.18 : 1;
        y += Math.sin(t * .9 + i * 1.3) * 7;
        c.lift += ((hov === i ? 1 : 0) - c.lift) * .14;
        z += c.lift * 170; rz *= 1 - c.lift * .8; y -= c.lift * 18; sc += c.lift * .06;
        y += (1 - a) * H * .8; rx += (1 - a) * 55; rz += (1 - a) * k * 14;
        c.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        c.style.opacity = Math.min(1, a * 1.4) * (1 - e * .5); c.style.zIndex = String(10 + Math.round(z));
        c.firstElementChild.style.setProperty('--sh', (60 + (mx + k * .15) * 140).toFixed(1) + '%');
      });
    });
    // the index at the foot and the rail: jump to a chapter
    const goTo = id => { const el = document.getElementById(id); if (el) go(el.getBoundingClientRect().top + scrollY - innerHeight * .22); };
    $$('[data-go]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.go)));
    const rail = $('#rail'), rb = $$('button', rail), chs = ['ch1'].map(id => document.getElementById(id));
    frames.push((t, H) => {
      rail.classList.toggle('on', sheet.getBoundingClientRect().top < H * .4 && $('#next').getBoundingClientRect().top > H * .5);
      let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < H * .55) cur = i; });
      rb.forEach((b, i) => b.classList.toggle('on', i === cur));
    });
  })();

  // ================= the series: who, which match, which competition =================
  const IMG = n => `/assets/matchday/m${pad2(n)}.jpg`, SM = n => `/assets/matchday/sm/m${pad2(n)}.jpg`;
  const INFO = {
    1: ['Bayer Leverkusen · Game day', 'Bundesliga'], 2: ['Leverkusen – Hoffenheim', 'Bundesliga'],
    3: ['Paços de Ferreira – FC Porto', 'Liga Portugal'], 4: ['Everton – Leeds United', 'Premier League'],
    5: ['Großaspach – Leverkusen', FR ? 'Coupe d’Allemagne' : 'DFB-Pokal'], 6: ['Southampton · Derby day', FR ? 'Derby' : 'Derby'],
    7: ['FC Porto – Marítimo', 'Liga Portugal'], 8: ['Hoffenheim – Heidenheim', 'Bundesliga'],
    9: ['Eintracht Trier – RB Leipzig', FR ? 'Coupe d’Allemagne' : 'DFB-Pokal'], 10: ['Leverkusen – Hoffenheim', 'Bundesliga'],
    11: [FR ? 'Côte d’Ivoire' : 'Ivory Coast', FR ? 'Coupe d’Afrique des nations' : 'Africa Cup of Nations'], 12: [FR ? 'Côte d’Ivoire' : 'Ivory Coast', FR ? 'Coupe d’Afrique des nations' : 'Africa Cup of Nations'],
    13: ['PSG – Bayern Munich', FR ? 'Ligue des champions' : 'Champions League'], 14: ['Mainz – Leverkusen', 'Bundesliga'],
    15: ['Rune – Tsitsipas', FR ? 'Indian Wells · Tennis' : 'Indian Wells · Tennis'],
  };
  // one bubble per player (or team): its stories, and where its face sits in the first one
  const G = [
    { h: 'pierohincapie', n: 'Piero Hincapié', s: [1, 2], f: [.58, .45] },
    { h: 'kidrob08', n: 'Robert Andrich', s: [5, 10, 14], a: 14, f: [.43, .23] },
    { h: 'leonardo.vnc', n: 'FC Porto', s: [3, 7], f: [.74, .2] },
    { h: 'beto_norberto_14', n: 'Beto', s: [4], f: [.31, .28] },
    { h: '', n: 'Achraf Hakimi', s: [13], f: [.5, .21] },
    { h: 'cameronarcher9', n: 'Cameron Archer', s: [6], f: [.38, .41], z: 2.3 },
    { h: 'holgerrune', n: 'Holger Rune', s: [15], f: [.28, .27] },
    { h: '', n: 'Yan Diomande', s: [11, 12], f: [.53, .2] },
    { h: '', n: 'Samba Konaté', s: [9], f: [.49, .29] },
    { h: '', n: 'Hoffenheim', s: [8], f: [.45, .33] },
  ];
  // the bubble shows the story at AV × its width, centred on the face (f: where the face is, as a fraction of the story)
  const AV = 1.45, avPos = ([fx, fy], z = AV) => { const w = z, h = z * 16 / 9; return `background-size:${w * 100}% auto;background-position:${(clamp((.5 - fx * w) / (1 - w)) * 100).toFixed(1)}% ${(clamp((.5 - fy * h) / (1 - h)) * 100).toFixed(1)}%`; };
  const ORDER = G.flatMap((g, gi) => g.s.map(n => ({ n, gi })));

  // ================= 01 · the stories, in a phone =================
  (() => {
    const tray = $('#stTray'), sc = $('#stSc'), bars = $('#stBars'), ix = $('#stIx'), name = $('#stName'), match = $('#stMatch'), comp = $('#stComp'), num = $('#stNum');
    tray.innerHTML = G.map((g, i) => `<button type="button" class="st-b" data-g="${i}"><span class="ring"><span class="av" style="background-image:url(${SM(g.a || g.s[0])});${avPos(g.f, g.z)}"></span></span><b>${g.n}</b></button>`).join('');
    const bubbles = $$('.st-b', tray);
    ORDER.forEach(o => { const im = new Image(); im.alt = G[o.gi].n; im.draggable = false; im.decoding = 'async'; im.dataset.n = o.n; sc.insertBefore(im, sc.firstChild); o.im = im; });
    const DUR = 5200; let k = 0, t0 = performance.now(), paused = false, pauseAt = 0, seen = false, loaded = new Set();
    const load = i => { const o = ORDER[(i + ORDER.length) % ORDER.length]; if (!loaded.has(o.n)) { o.im.src = IMG(o.n); loaded.add(o.n); } };
    const show = i => {
      k = (i + ORDER.length) % ORDER.length; t0 = performance.now(); paused = false;
      const o = ORDER[k], g = G[o.gi]; load(k); load(k + 1);
      ORDER.forEach((x, j) => x.im.classList.toggle('on', j === k));
      bubbles.forEach((b, j) => { b.classList.toggle('on', j === o.gi); if (j === o.gi) b.classList.add('seen'); });
      bars.innerHTML = g.s.map(() => '<i></i>').join('');
      ix.innerHTML = `<b>${pad2(k + 1)}</b> / ${pad2(ORDER.length)}${g.h ? " · @" + g.h : ""}`;
      name.textContent = g.n; match.textContent = INFO[o.n][0]; comp.textContent = INFO[o.n][1];
      num.innerHTML = `${pad2(k + 1)}<small>/${pad2(ORDER.length)}</small>`;
    };
    bubbles.forEach((b, i) => b.addEventListener('click', () => show(ORDER.findIndex(o => o.gi === i))));
    $('.st-tap.l', sc).addEventListener('click', () => show(k - 1)); $('.st-tap.r', sc).addEventListener('click', () => show(k + 1));
    $('#stPrev').addEventListener('click', () => show(k - 1)); $('#stNext').addEventListener('click', () => show(k + 1));
    $('#stMid').addEventListener('click', () => window.VFXView && window.VFXView(IMG(ORDER[k].n)));
    // hold to pause (as on Instagram)
    const hold = on => { if (on && !paused) { paused = true; pauseAt = performance.now(); } else if (!on && paused) { paused = false; t0 += performance.now() - pauseAt; } };
    sc.addEventListener('pointerdown', () => hold(true)); addEventListener('pointerup', () => hold(false)); sc.addEventListener('pointerleave', () => hold(false));
    addEventListener('keydown', e => { if (!seen || $('#lb').classList.contains('on')) return; if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) t0 = performance.now() - (performance.now() - t0) * 0; }, { threshold: .45 }).observe($('#stPh'));
    show(0);
    frames.push(now => {
      if (!seen || paused) return;
      const f = clamp((now - t0) / DUR), o = ORDER[k], g = G[o.gi], at = g.s.indexOf(o.n);
      $$('i', bars).forEach((b, j) => b.style.setProperty('--f', j < at ? 1 : j === at ? f.toFixed(3) : 0));
      if (f >= 1) show(k + 1);
    });
  })();

  // ================= 02 · the wall: five columns, each going its own way with the scroll =================
  (() => {
    const wall = $('#wall'), inn = $('#wallIn'), C = 5, SPD = [-.32, .22, -.42, .16, -.26];
    const seq = [13, 1, 15, 4, 9, 5, 11, 3, 6, 14, 8, 2, 12, 7, 10];
    const cols = Array.from({ length: C }, (_, c) => { const list = []; for (let r = 0; r < 6; r++) list.push(seq[(c + r * C) % seq.length]); return list; });
    inn.innerHTML = cols.map(l => `<div class="wall-col">${l.map(n => `<div class="wall-it" data-n="${n}"><img src="${SM(n)}" alt="" draggable="false"><span>${INFO[n][0]}</span></div>`).join('')}</div>`).join('');
    const cs = $$('.wall-col', inn);
    $$('.wall-it', inn).forEach(it => it.addEventListener('click', () => window.VFXView && window.VFXView(IMG(+it.dataset.n))));
    frames.push((t, H) => {
      const r = wall.getBoundingClientRect(); if (r.bottom < -100 || r.top > H + 100) return;
      const p = (H - r.top) / (H + r.height);                                          // 0 → 1 while it crosses the screen
      cs.forEach((c, i) => { const room = Math.max(0, c.offsetHeight - r.height); c.style.transform = `translate3d(0,${(-room * (.5 + (p - .5) * SPD[i] * 2.4) ).toFixed(1)}px,0)`; });
    });
  })();

  // ================= every visual opens full screen =================
  (() => {
    const lb = $('#lb'), im = $('img', lb), ct = $('.ct', lb), pics = [];
    const add = s => { if (s && !pics.includes(s)) pics.push(s); return s; };
    $$('.h-card').forEach(c => add(c.dataset.src));
    ORDER.forEach(o => add(IMG(o.n)));
    $$('#fmFrame img').forEach(i => add(i.getAttribute('src')));
    $$('.wall-it').forEach(x => x.classList.add('zoomable'));
    let k = 0;
    const show = () => { im.style.opacity = 0; const src = pics[k], n = new Image(); n.onload = () => { im.src = src; im.style.opacity = 1; }; n.src = src; ct.textContent = `${pad2(k + 1)} / ${pad2(pics.length)}`; };
    const open = src => { add(src); k = Math.max(0, pics.indexOf(src)); show(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); };
    const close = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
    const step = d => { k = (k + d + pics.length) % pics.length; show(); };
    window.VFXView = open;
    $('.x', lb).addEventListener('click', close);
    $('.pv', lb).addEventListener('click', e => { e.stopPropagation(); step(-1); });
    $('.nx', lb).addEventListener('click', e => { e.stopPropagation(); step(1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    let sx = null; lb.addEventListener('pointerdown', e => { sx = e.clientX; }); lb.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) step(e.clientX < sx ? 1 : -1); sx = null; });
  })();

  // ================= the other projects, as the collection's cards =================
  (() => {
    const grid = $('#nxGrid'), sec = $('#next'), HERE = 'matchday';
    new IntersectionObserver(([e]) => { if (e.isIntersecting) sec.classList.add('in'); }, { threshold: .15 }).observe(sec);
    fetch('/scripts/cards/cards.json').then(r => r.json()).then(list => {
      const TT = window.VFXT || (x => x), items = list.filter(c => c.key !== HERE && !c.soon && c.href);
      grid.innerHTML = `<div class="nx-stage">${items.map((c, i) => `<div class="nx-it" data-i="${i}" role="button" tabindex="0" aria-label="${c.client}"><div class="nx-c"><img src="/scripts/cards/${c.key}.jpg" alt="${c.client}" draggable="false"><i class="g"></i><i class="h"></i></div><div class="nx-meta"><b>${c.client}</b><span>${TT(c.title)}</span></div></div>`).join('')}</div>`;
      const stage = grid.firstElementChild, its = [...stage.children], N = its.length, mid = (N - 1) / 2;
      let hov = -1, mx = 0, my = 0, tx = 0, ty = 0, seenAt = 0;
      new IntersectionObserver(([e]) => { if (e.isIntersecting && !seenAt) seenAt = performance.now(); }, { threshold: .3 }).observe(grid);
      sec.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = sec.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
      sec.addEventListener('pointerleave', () => { tx = ty = 0; });
      its.forEach((it, i) => {
        const c = $('.nx-c', it), d = items[i]; it.lift = 0;
        it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hov = i; it.classList.add('on'); grid.classList.add('hovering'); } });
        it.addEventListener('pointerleave', () => { if (hov === i) hov = -1; it.classList.remove('on'); if (hov < 0) grid.classList.remove('hovering'); c.style.transform = ''; });
        it.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
          c.style.transform = `rotateY(${((u - .5) * 16).toFixed(2)}deg) rotateX(${((.5 - v) * 12).toFixed(2)}deg)`;
          c.style.setProperty('--gx', u * 100 + '%'); c.style.setProperty('--gy', v * 100 + '%'); c.style.setProperty('--hx', (100 - u * 100) + '%'); c.style.setProperty('--hy', (100 - v * 100) + '%'); });
        it.addEventListener('click', () => open(it, d)); it.addEventListener('keydown', e => { if (e.key === 'Enter') open(it, d); });
      });
      const ease = t => 1 - Math.pow(1 - clamp(t), 3);
      frames.push(now => {
        const r = grid.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
        mx += (tx - mx) * .07; my += (ty - my) * .07;
        stage.style.transform = `rotateX(${(-my * 10).toFixed(2)}deg) rotateY(${(mx * 16).toFixed(2)}deg)`;
        const t = seenAt ? (now - seenAt) / 1000 : 0, cw = its[0].offsetWidth, narrow = innerWidth < 810;
        its.forEach((it, i) => {
          const k = i - mid, a = seenAt ? ease((t - i * .12) / 1) : 0;
          it.lift += ((hov === i ? 1 : 0) - it.lift) * .14;
          let x = k * cw * (narrow ? .72 : 1.02), y = Math.abs(k) * cw * .1 + Math.sin(now / 1000 * .9 + i * 1.4) * 6, z = -Math.abs(k) * 90 + it.lift * 150, rz = k * 7 * (1 - it.lift * .8);
          y -= it.lift * 16; y += (1 - a) * 420;
          it.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - cw * .7).toFixed(1)}px,${z.toFixed(1)}px) rotateX(${((1 - a) * 50).toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${(k === 0 ? 1.08 : 1) + it.lift * .05})`;
          it.style.opacity = Math.min(1, a * 1.5);
        });
      });
    });
    let busy = false;
    function open(it, d) {
      if (busy) return; busy = true;
      const c = $('.nx-c', it), r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const fly = document.createElement('div'); fly.className = 'nx-fly';
      fly.innerHTML = `<div class="f"><img src="/scripts/cards/${d.key}.jpg" alt=""></div><div class="b"></div>`;
      fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      document.body.appendChild(fly); c.style.visibility = 'hidden';
      const big = Math.min(W * .34, H * .62 / 1.4), cover = Math.max(W, H) * 1.5, t0 = performance.now(), D = 1150;
      const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      (function step(now) {
        const t = Math.min(1, (now - t0) / D), e = ease(t);
        const sz = t < .7 ? r.width + (big - r.width) * ease(t / .7) : big + (cover - big) * ease((t - .7) / .3);
        const cx = r.left + r.width / 2 + (W / 2 - r.left - r.width / 2) * ease(Math.min(1, t / .6)), cy = r.top + r.height / 2 + (H / 2 - r.top - r.height / 2) * ease(Math.min(1, t / .6));
        fly.style.left = (cx - sz / 2) + 'px'; fly.style.top = (cy - sz * 1.4 / 2) + 'px'; fly.style.width = sz + 'px'; fly.style.height = sz * 1.4 + 'px';
        fly.style.transform = `perspective(1600px) rotateY(${(e * 540).toFixed(1)}deg)`;
        if (t < 1) return requestAnimationFrame(step);
        try { sessionStorage.setItem('vfx-white', JSON.stringify({ t: Date.now(), to: d.href })); } catch (x) {}
        const w = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#000'; document.body.appendChild(w);
        location.href = d.href;
      })(t0);
    }
  })();
})();
