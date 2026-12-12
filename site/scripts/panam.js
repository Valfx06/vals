/* The Panam All Starz project page (panam.html): a complete visual identity, shown as one system.
   Dark like the club's posters (near-black to deep red, with grain). Everything here is driven by one loop: the smooth
   scroll, the pinned scenes (the wall of posters, the player treatment, the Mac on Twitch, the phones). */
(() => {
  const FR = window.VFX_LANG === 'fr';
  const T = (en, fr) => (FR ? fr : en);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const IMG = n => '/assets/panam/' + n + '.jpg';

  // ---------- the page is written in French; in English the texts kept in data-en replace them ----------
  if (!FR) $$('[data-en]').forEach(el => { el.innerHTML = el.dataset.en; });
  else {
    $$('[data-fr-suf]').forEach(el => { el.dataset.suf = el.dataset.frSuf; });
    document.documentElement.lang = 'fr';
  }
  // the rest of the pages may not be at the top when this one opens
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // ---------- the grain of the posters, drawn once, laid over the whole page ----------
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
  })();

  // no right-click "save image" and no dragging visuals out of the page
  document.addEventListener('contextmenu', e => { if (e.target.closest('img, video, canvas, .tr-frame, .phone')) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.closest('img, video, canvas')) e.preventDefault(); });

  // ---------- the whole season: it starts on one poster, the scroll zooms out to the mosaic of every visual ----------
  const POSTS = ['matchday-1-p', 'nzaba-p', 'vs-wolf-pack-p', '2-p', 'sakkouh-p', 'vs-karasu-p', 'mvp-2-p', 'matchday-3-p', 'squad-2-p', '9-p', 'andre-p',
    'vs-dragon-blanc-p', 'legende-vs-gen-7-p', 'matchday-5-p', 'roster2-p', 'sofiane-p', 'transfert-p', 'vs-gen-7-p', 'do-ro-die-p', 'matchday-2-p', 'yazid-p', '3-p',
    'quart-de-finale-p', 'vs-fc-silmi-p', 'jordy-gaspar-p', 'matchday-6-p', 'romao-p', 'post-1-p', 'vsunit3d-p', 'daniel-p', 'vs-dragon-1-p',
    'it-s-time-3-post-p', 'squad-3-p', 'roster1-p', 'jeu-concours-onair-p', 'vs-wolf-pack-3-p', 'post-2-p', 'v3/bp-elijah', 'v3/bp-buy-kante', 'v3/mvp-mvp-walid',
    'v3/scJ4-1-1', 'v3/bp-hamza-chai', 'v3/scJ5-debut-de-macth', 'v3/bp-rachid-bouhenna', 'v3/mvp-mohamed-sakouh-mvp', 'v3/scJ1-1-2', 'v3/bp-flo-sinama-pongolle', 'v3/scJ4-'];
  const wall = $('#wall'), mz = $('#mz'), MC = innerWidth < 810 ? 5 : 9, MR = innerWidth < 810 ? 7 : 5, MID = Math.floor(MR / 2) * MC + Math.floor(MC / 2);
  mz.innerHTML = Array.from({ length: MC * MR }, (_, i) => `<img src="${IMG(i === MID ? 'champion-p' : POSTS[(i * 7) % POSTS.length])}" alt="" loading="lazy" draggable="false"${i === MID ? ' class="c"' : ''}>`).join('');
  const mzOthers = $$('img:not(.c)', mz); let mzO = -1;
  function wallFrame(H) {
    const r = wall.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
    const W = innerWidth, TH = H * .78, T = TH / 1.25, g = T * .05;          // tiles at full size: the zoom out only shrinks them, never blows them up
    if (mz._w !== W || mz._h !== H) { mz._w = W; mz._h = H; mz.style.gridTemplateColumns = `repeat(${MC},${T.toFixed(2)}px)`; mz.style.gap = g.toFixed(2) + 'px'; }
    const GW = MC * T + (MC - 1) * g, GH = MR * TH + (MR - 1) * g;
    const s0 = 1, s1 = Math.min(W * .94 / GW, H * .9 / GH);
    const p = clamp(-r.top / Math.max(1, r.height - H)), q = smooth(clamp((p - .1) / .75));
    const sc = s0 * Math.pow(s1 / s0, q), fx = GW / 2, fy = GH / 2;
    mz.style.transform = `translate3d(${(W / 2 - fx * sc).toFixed(1)}px,${(H / 2 - fy * sc).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
    const o = Math.round((.25 + .75 * clamp(q * 1.6)) * 20) / 20;
    if (o !== mzO) { mzO = o; mzOthers.forEach(i => (i.style.opacity = o)); }
  }

  // marquee: repeat the set until it is wider than the screen, then double it for a seamless loop
  $$('.marquee .track').forEach(t => {
    const base = t.innerHTML, h = parseFloat(getComputedStyle(t.parentElement).getPropertyValue('--h')) || 400, est = t.querySelectorAll('img').length * h * .8;
    for (let n = 1; est * n < innerWidth * 1.2 && n < 6; n++) t.innerHTML += base;
    t.innerHTML += t.innerHTML;
  });
  $$('.row img').forEach(i => { i.loading = 'lazy'; i.decoding = 'async'; });
  // each image row stays within the screen height
  $$('.row').forEach(r => { const sum = [...r.children].reduce((s, c) => s + parseFloat(c.style.getPropertyValue('--ar')), 0); r.style.maxWidth = `calc(84vh * ${sum} + ${(r.children.length - 1) * 12}px)`; r.style.marginInline = 'auto'; });
  $$('.row.reveal').forEach(r => [...r.children].forEach((d, i) => d.style.setProperty('--k', i)));

  // words light up as you scroll (bold runs and the blackletter words kept)
  const splits = $$('.split');
  splits.forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) f.append(p); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); } });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'SMALL') walk(n);
    });
    walk(el); el._w = $$('.w', el);
  });

  // videos only load and play while on screen
  const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .25 });
  // fade / slide in, and the parts that build themselves when seen
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal, #pal, #mix').forEach(el => io.observe(el));

  // ---------- smooth scroll, one loop for everything ----------
  const sheet = $('#sheet'), hero = $('#hero');
  const lenis = window.VFX_LITE ? window.VFXLenis : window.Lenis ? new Lenis({ lerp: .085, smoothWheel: true }) : null;
  if (lenis) window.VFXLenis = lenis;
  const frames = [];
  (function loop(t) {
    if (lenis) lenis.raf(t);
    const H = innerHeight;
    const k = clamp(1 - sheet.getBoundingClientRect().top / H);
    sheet.style.setProperty('--k', k.toFixed(3)); hero.style.opacity = (1 - k * .9).toFixed(3);
    splits.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return;
      const p = clamp((H * .9 - r.top) / (H * .45 + r.height * .5)), n = Math.round(p * el._w.length);
      el._w.forEach((w, i) => w.classList.toggle('on', i < n));
    });
    wallFrame(H);
    frames.forEach(f => f(t, H));
    requestAnimationFrame(loop);
  })(performance.now());
  (() => { const gr = $('#grain'), pal = $('#pal'); if (pal) frames.push((t, H) => { const r = pal.getBoundingClientRect(); gr.classList.toggle('off', r.top < H * .9 && r.bottom > H * .1); }); })();
  const go = y => (lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' }));

  // ================= the opening: the name behind, a hand of posters in front that follows the cursor =================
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
      const t = (now - t0) / 1000, e = clamp(scrollY / (H * .9)), cw = cards[0].offsetWidth;
      fan.style.transform = `translate3d(0,${(narrow ? 2 : -2) + e * -6}vh,0) rotateX(${(-my * 12).toFixed(2)}deg) rotateY(${(mx * 20).toFixed(2)}deg)`;
      word.style.transform = `translate3d(${(-mx * 40).toFixed(1)}px, calc(-52% + ${(-my * 24 - e * H * .12).toFixed(1)}px),0)`;
      cards.forEach((c, i) => {
        const k = i - mid, a = ease((t - .35 - i * .09) / 1.1), sp = (narrow ? .62 : .78) * (1 + e * 1.3);
        let x = k * cw * sp, y = Math.abs(k) * cw * .1 - e * H * (.25 + Math.abs(k) * .12), z = 60 - Math.abs(k) * 110, rz = k * (6 + e * 10), rx = 0, sc = k === 0 ? 1.14 : 1;
        y += Math.sin(t * .9 + i * 1.3) * 7;
        c.lift += ((hov === i ? 1 : 0) - c.lift) * .14;
        z += c.lift * 170; rz *= 1 - c.lift * .8; y -= c.lift * 18; sc += c.lift * .06;
        y += (1 - a) * H * .8; rx += (1 - a) * 55; rz += (1 - a) * k * 14;
        c.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - cw * .625).toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        c.style.opacity = Math.min(1, a * 1.4) * (1 - e * .5); c.style.zIndex = String(10 + Math.round(z));
        c.firstElementChild.style.setProperty('--sh', (60 + (mx + k * .15) * 140).toFixed(1) + '%');
      });
    });
    // the index at the foot and the rail: jump to a chapter
    const goTo = id => { const el = document.getElementById(id); if (el) go(el.getBoundingClientRect().top + scrollY - innerHeight * .22); };
    $$('[data-go]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.go)));
    const rail = $('#rail'), rb = $$('button', rail), chs = ['ch2', 'ch3', 'ch4', 'ch5'].map(id => document.getElementById(id));
    frames.push((t, H) => {
      rail.classList.toggle('on', sheet.getBoundingClientRect().top < H * .4 && $('#next').getBoundingClientRect().top > H * .5);
      let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < H * .55) cur = i; });
      rb.forEach((b, i) => b.classList.toggle('on', i === cur));
    });
  })();

  // ================= the variations: one template per moment, all its versions, played like a flipbook =================
  (() => {
    const cats = $('#dcCats'), stage = $('#dcStage'), info = $('#dcInfo'), th = $('#dcTh'); if (!stage) return;
    const V = n => 'v3/' + n;
    const BUT = ['andre', 'buy-kante', 'daniel', 'elijah', 'flo-sinama-pongolle', 'hamza-chai', 'jordy-gaspar', 'nzaba', 'rachid-bouhenna', 'sakkouh', 'sofiane', 'walid-betterki', 'yazid'];
    const one = l => l.map(x => [V(x)]);
    const C = [
      ['Next Game', T('Only the player and the opponent change.', 'Seuls le joueur et l’adversaire changent.'), one(['ng-vs-karasu', 'ng-vs-dragon-blanc', 'ng-vs-gen-7', 'ng-vs-wolf-pack', 'ng-vs-fc-silmi', 'ng-vs-unit3d'])],
      ['Squad', T('The line-up of each match: the players and the list change.', 'La compo de chaque match : les joueurs et la liste changent.'), one(['sq-vs-fc-silmi-2', 'sq-squad-2', 'sq-vs-dragon-1', 'sq-squad-3', 'sq-vs-wolf-pack-3'])],
      [T('Goal', 'But'), T('One per scorer, as a post and as a story.', 'Un par buteur, en post et en story.'), BUT.map(x => [V('bp-' + x), V('bs-' + (x === 'walid-betterki' ? 'betterki' : x))])],
      ['MVP', T('The player of the match, every match.', 'Le joueur du match, à chaque match.'), one(['mvp-mvp-2', 'mvp-romao', 'mvp-mvp-walid', 'mvp-mohamed-sakouh-mvp'])],
      ['Score', T('Kick-off, half-time, full-time: only the photo and the score change.', 'Coup d’envoi, mi-temps, fin du match : seuls la photo et le score changent.'),
        one(['scJ1-1-2', 'scJ2-it-s-time-2-post', 'sc-it-s-time-3-post', 'scJ4-it-s-time-5', 'scJ5-debut-de-macth', 'sc-2', 'scJ4-1-1', 'scJ5-mi1', 'sc-3', 'sc-9', 'scJ4-', 'scJ5-2-matchs-2-finales'])],
      ['Roster', T('The squad announcement: the players, then the staff.', 'L’annonce de l’effectif : les joueurs, puis le staff.'), one(['ro-roster1', 'ro-roster2', 'ro-staff'])],
      [T('Waiting screen', 'Écran d’attente'), T('The Twitch waiting screen, for every opponent.', 'L’écran d’attente Twitch, pour chaque adversaire.'), one(['ws-waiting-screen-twitch-karasu', 'ws-fc-silmi', 'ws-gen-7', 'ws-wolf-pack', 'ws-quart-de-finale'])]];
    const AR = n => /ws-/.test(n) ? 1100 / 618 : /ro-staff/.test(n) ? 1.6 : /\/(bs-|scJ1-1$|scJ1-2-2|scJ1-3-1|scJ2-it-s-time-2$|story)/.test(n) ? .5625 : .8;
    let c = 0, k = 0, fms = [], btns = [], hold = false, seen = false, last = 0;
    const bc = C.map(([n, , v], i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${n}<sup>${v.length}</sup>`; b.addEventListener('click', () => cat(i)); cats.appendChild(b); return b; });
    function show(i) {
      k = (i + C[c][2].length) % C[c][2].length; const it = C[c][2][k];
      it.forEach((n, j) => { const f = fms[j], a = AR(n); f.style.setProperty('--ar', a); f.classList.toggle('land', a > 1 && it.length === 1); f.firstChild.src = IMG(n); });
      btns.forEach((b, j) => b.classList.toggle('on', j === k));
    }
    function cat(i) {
      c = i; const [n, d, v] = C[i];
      bc.forEach((b, j) => b.classList.toggle('on', j === i));
      v.flat().forEach(x => { const im = new Image(); im.src = IMG(x); });
      const w = v[0].length; stage.classList.toggle('pair', w > 1);
      stage.innerHTML = Array.from({ length: w }, () => '<div class="fm"><img alt="" draggable="false"></div>').join(''); fms = $$('.fm', stage);
      info.innerHTML = `<b>${n}</b><span>${v.length} versions · ${d}</span>`;
      const land = AR(v[0][0]) > 1; th.classList.toggle('land', land);
      th.innerHTML = v.map(x => `<button type="button" style="--ar:${AR(x[0])}"><img src="${IMG(x[0])}" alt="" loading="lazy" draggable="false"></button>`).join('');
      btns = $$('button', th);
      btns.forEach((b, j) => {
        b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; show(j); } });
        b.addEventListener('pointerleave', () => { hold = false; last = performance.now(); });
        b.addEventListener('click', () => { show(j); last = performance.now() + 2500; });
      });
      show(0); last = performance.now();
    }
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
    stage.addEventListener('pointerleave', () => { hold = false; last = performance.now(); });
    stage.addEventListener('click', e => { const im = e.target.closest('.fm img'); if (im && window.VFXView) window.VFXView(im.getAttribute('src')); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .3 }).observe(stage);
    // the versions go by on their own, a hard cut each time: only what changes moves
    (function loop(now) { requestAnimationFrame(loop); if (!seen || hold || document.hidden) return; if (now - last > 1100) { last = now; show(k + 1); } })(0);
    cat(0);
  })();

  // ================= every visual opens full screen =================
  (() => {
    const lb = $('#lb'), im = $('img', lb), ct = $('.ct', lb), pics = [];
    const ok = i => i.getAttribute('src') && !i.closest('.phone, .lb, .tr, .wall, .ig, .ph3, .dc') && !/logos\//.test(i.getAttribute('src'));
    const add = s => { if (s && !pics.includes(s)) pics.push(s); return s; };
    $$('.h-card').forEach(c => add(c.dataset.src));
    $$('.sheet img, .hz img').forEach(i => { if (ok(i)) { add(i.getAttribute('src')); i.classList.add('zoomable'); } });
    let k = 0;
    const show = () => { im.style.opacity = 0; const src = pics[k], n = new Image(); n.onload = () => { im.src = src; im.style.opacity = 1; }; n.src = src; ct.textContent = `${String(k + 1).padStart(2, '0')} / ${String(pics.length).padStart(2, '0')}`; };
    const open = src => { add(src); k = Math.max(0, pics.indexOf(src)); show(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); };
    const close = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
    const step = d => { k = (k + d + pics.length) % pics.length; show(); };
    window.VFXView = open;
    document.addEventListener('click', e => {
      const i = e.target.closest('.sheet img, .hz img'); if (!i || !ok(i) || window.__dragged) return;
      open(i.getAttribute('src'));
    });
    $('.x', lb).addEventListener('click', close);
    $('.pv', lb).addEventListener('click', e => { e.stopPropagation(); step(-1); });
    $('.nx', lb).addEventListener('click', e => { e.stopPropagation(); step(1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    let sx = null; lb.addEventListener('pointerdown', e => { sx = e.clientX; }); lb.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) step(e.clientX < sx ? 1 : -1); sx = null; });
  })();

  // ================= bands: drift, grab, throw =================
  window.__dragged = false;
  $$('.marquee').forEach(m => {
    const t = $('.track', m), dur = parseFloat(m.style.getPropertyValue('--dur')) || 60, dir = m.classList.contains('rev') ? 1 : -1;
    let x = 0, v = 0, drag = null, hover = false, seen = false, last = performance.now();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(m);
    m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    m.addEventListener('pointerleave', () => { hover = false; });
    m.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: performance.now(), moved: 0 }; v = 0; m.classList.add('drag'); try { m.setPointerCapture(e.pointerId); } catch (x) {} });
    m.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, now = performance.now(); x += dx; drag.moved += Math.abs(dx); v = dx / Math.max(8, now - drag.t) * 16; drag.x = e.clientX; drag.t = now; });
    const up = () => { if (!drag) return; window.__dragged = drag.moved > 6; setTimeout(() => (window.__dragged = false), 60); drag = null; m.classList.remove('drag'); };
    m.addEventListener('pointerup', up); m.addEventListener('pointercancel', up);
    (function loop(now) {
      requestAnimationFrame(loop); const dt = Math.min(50, now - last); last = now; if (!seen) return;
      const half = t.scrollWidth / 2; if (!half) return;
      if (!drag) { x += v + dir * half / dur / 1000 * dt * (hover ? .25 : 1); v *= .94; }
      x = ((x % half) - half) % half; t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    })(last);
  });

  // ================= the matchday ritual: tabs that go on by themselves =================
  $$('.road').forEach(road => {
    const tabs = $$('.road-tabs button', road), ps = $$('.road-p', road);
    let cur = 0, seen = false, t0 = performance.now(), held = false;
    let vt = 0;
    const vids = () => ps.forEach((p, j) => {
      const v = $('video', p); if (!v) return;
      if (j === cur && seen) { clearTimeout(vt); vt = setTimeout(() => v.play().catch(() => {}), 1100); }
      else { clearTimeout(vt); v.pause(); if (j !== cur) { v.currentTime = 0; v.parentElement.classList.remove('playing'); } }
    });
    const pick = i => { if (i === cur) return; ps[cur].classList.remove('on'); ps[cur].classList.add('out'); const old = ps[cur]; setTimeout(() => old.classList.remove('out'), 950); cur = i; ps[i].classList.add('on'); tabs.forEach((b, j) => b.classList.toggle('on', j === i)); t0 = performance.now(); vids(); };
    tabs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    // the moment's visuals always fit the width: on a narrow screen the stage gets lower until the widest moment fits side by side
    const stg = $('.road-stage', road);
    const fitStage = () => {
      stg.style.height = ''; stg.style.aspectRatio = ''; const W = stg.clientWidth, H0 = stg.clientHeight; if (!W || !H0) return;
      let need = Infinity; ps.forEach(p => { const fs = $$('figure', p), gap = parseFloat(getComputedStyle(p).columnGap) || 0; const ar = fs.reduce((s, f) => s + (parseFloat(f.style.getPropertyValue('--ar')) || .8), 0); need = Math.min(need, (W - 6 - gap * (fs.length - 1)) / ar); });
      if (isFinite(need) && need + 30 < H0) { stg.style.aspectRatio = 'auto'; stg.style.height = Math.floor(need + 30) + 'px'; }
    };
    fitStage(); addEventListener('resize', fitStage);
    road.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; }); road.addEventListener('pointerleave', () => { held = false; t0 = performance.now(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { t0 = performance.now(); const v0 = $('video', ps[cur]); if (v0) { v0.currentTime = 0; v0.parentElement.classList.remove('playing'); } } seen = e.isIntersecting; vids(); }, { threshold: .35 }).observe(road);
    // the motion plays to its end before the next moment
    const mv = $('video', ps[0]); let mvDur = 0;
    if (mv) { mv.addEventListener('loadedmetadata', () => (mvDur = mv.duration * 1000 + 1100)); mv.addEventListener('timeupdate', () => { if (mv.currentTime > .05) mv.parentElement.classList.add('playing'); }); }
    (function loop(now) {
      requestAnimationFrame(loop);
      const D = cur === 0 && mvDur ? Math.max(4000, mvDur) : 4000;
      tabs.forEach((b, j) => { b.lastElementChild.style.width = j === cur ? (held ? 100 : Math.min(100, (now - t0) / D * 100)) + '%' : '0'; });
      if (!seen || held) { if (held) t0 = now - D * .999; return; }
      if (now - t0 > D) pick((cur + 1) % ps.length);
    })(t0);
  });

  // ================= numbers that count up =================
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, suf = el.dataset.suf || '', t0 = performance.now();
    (function step(now) { const p = Math.min(1, (now - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: .6 });
  $$('.cnt').forEach(e => cio.observe(e));

  // ================= 03 · the treatment: before / after on black, the steps as layers you pick =================
  (() => {
    const fr = $('#trFrame'), lis = $$('#trSteps li'); if (!fr) return;
    const af = $('img.af', fr), bf = $('.bf img', fr), tL = $('#trBf'), tR = $('#trAf');
    const SRC = i => `/assets/panam/t${i + 1}.png`;
    for (let i = 0; i < 7; i++) { const im = new Image(); im.src = SRC(i); }
    const NM = [T('Original', 'Originale'), 'Camera Raw', T('Gradient map', 'Courbe de dégradé'), T('Shadows', 'Ombres'), T('Lights', 'Lumières'), T('Colour grade', 'Colorimétrie'), 'Grain'];
    let x = .5, tx = .5, drag = false, touched = false, seen = false;
    const pick = k => {
      const b = k === 0 ? 0 : k - 1, a = k === 0 ? 6 : k;
      bf.src = SRC(b); af.src = SRC(a);
      tL.textContent = `${T('Before', 'Avant')} · 0${b + 1} ${NM[b]}`; tR.textContent = `${T('After', 'Après')} · 0${a + 1} ${NM[a]}`;
      lis.forEach(li => li.classList.toggle('on', +li.dataset.k === k));
      x = .96; tx = .5;                     // the new step wipes in from the right
    };
    lis.forEach(li => li.addEventListener('click', () => { touched = true; pick(+li.dataset.k); }));
    const at = e => { const r = fr.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, .02, .98); };
    fr.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || drag) { touched = true; tx = at(e); } });
    fr.addEventListener('pointerdown', e => { drag = true; touched = true; tx = at(e); });
    addEventListener('pointerup', () => { drag = false; });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(fr);
    pick(0);
    frames.push((now, H) => {
      const r = fr.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      if (seen && !touched) tx = .5 + Math.sin(now / 900) * .2;   // until touched, the line sweeps a little to show it moves
      x += (tx - x) * .16; fr.style.setProperty('--x', (x * 100).toFixed(2) + '%');
    });
  })();

  // ================= 06 · the MacBook Pro on Twitch (/models/macbook-pro.glb, lid on a hinge pivot): arrives, opens, the live plays =================
  (() => {
    const sec = $('#live'), pin = $('.pin', sec); if (!window.THREE) return;
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1;
    R.domElement.className = 'mac'; pin.prepend(R.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
    if (THREE.RoomEnvironment) scene.environment = new THREE.PMREMGenerator(R).fromScene(new THREE.RoomEnvironment(), .04).texture;
    scene.add(new THREE.HemisphereLight(0xdadade, 0x220508, .3));
    const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 5, 4); scene.add(key);
    const rim = new THREE.PointLight(0xc00428, 4.5, 14); rim.position.set(2.8, 1.6, -3); scene.add(rim);
    const rim2 = new THREE.PointLight(0xff2a3c, .9, 10); rim2.position.set(-3, -.3, 1.8); scene.add(rim2);

    // the screen: a Twitch page drawn on a canvas, refreshed every frame
    const SW = 1560, SH = 1000, sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const g = sc.getContext('2d');
    const tex = new THREE.CanvasTexture(sc); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8; tex.flipY = false;   // glTF uvs
    const mac = new THREE.Group(); scene.add(mac);
    let lid = null, lidY = 0; const LID_SHUT = 1.91;
    const glow = new THREE.PointLight(0xff3344, 0, 4);
    // the floor shadow
    const sh = document.createElement('canvas'); sh.width = sh.height = 128; const sx = sh.getContext('2d'), grd = sx.createRadialGradient(64, 64, 4, 64, 64, 64); grd.addColorStop(0, 'rgba(0,0,0,.8)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = grd; sx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.03; mac.add(shadow);
    if (THREE.GLTFLoader) new THREE.GLTFLoader().load('/models/macbook-pro.glb', gl => {
      const root = gl.scene; root.scale.setScalar(10);
      root.traverse(o => {
        if (!o.isMesh) return;
        const n = o.material.name;
        if (n === 'OLED') o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide });
        else if (n === 'Display glass nanotexture') o.visible = false;                       // its frosted layer greys the live out
        else if (n === 'Display glass') Object.assign(o.material, { opacity: .12, envMapIntensity: .35, depthWrite: false });
        else if (/Anodized aluminum/.test(n)) { o.material.color.setHex(0x2b2c30).convertSRGBToLinear(); Object.assign(o.material, { roughness: .38, envMapIntensity: .7 }); }   // space black
        else o.material.envMapIntensity = .8;
      });
      root.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(root), c = bb.getCenter(new THREE.Vector3());
      root.position.set(-c.x * 1, -bb.min.y, -c.z);
      lid = root.getObjectByName('LidPivot'); if (lid) lidY = lid.position.y;
      mac.add(root); mac.add(glow); glow.position.set(0, 1.2, .3);
    });

    // what plays: the waiting screen, then the trailer (its sound only if asked for)
    const PF = new Image(); PF.src = IMG('pfut-avatar'); const W1 = new Image(), W2 = new Image(); W1.src = IMG('waiting-screen-twitch-karasu-l'); W2.src = IMG('waiting-screen-twitchdragon-blanc-l');
    const vid = document.createElement('video'); vid.src = '/videos/panam/trailer-540.mp4'; vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.crossOrigin = 'anonymous';
    let mode = 'wait', modeAt = performance.now(), round = 0, user = false;
    const ctl = $('#ctl'), snd = $('#snd'), seqEls = $$('#seq span');
    const setMode = m => {
      mode = m; modeAt = performance.now();
      if (m === 'trailer') { vid.currentTime = 0; vid.play().catch(() => {}); } else { vid.pause(); round++; }
      $$('button[data-m]', ctl).forEach(b => b.classList.toggle('on', b.dataset.m === m));
      seqEls.forEach((s, i) => s.classList.toggle('on', i === ['wait', 'trailer'].indexOf(m)));
    };
    $$('button[data-m]', ctl).forEach(b => b.addEventListener('click', () => { user = true; setMode(b.dataset.m); }));
    const sndLabel = () => { snd.classList.toggle('on', !vid.muted); $('span', snd).textContent = vid.muted ? T('Sound on', 'Activer le son') : T('Sound off', 'Couper le son'); };
    snd.addEventListener('click', () => { vid.muted = !vid.muted; sndLabel(); if (!vid.muted && mode === 'wait') setMode('trailer'); if (mode === 'trailer') vid.play().catch(() => {}); });
    vid.addEventListener('ended', () => setMode('wait'));

    const CHAT = [['kylian_93', '#ff4d4d', 'ALLEZ PANAM 🔴⚫'], ['sarahfoot', '#9b7bff', 'le waiting screen est trop propre'], ['nono.kl', '#3fd2a0', 'on est là !!'], ['madjid', '#ffb347', 'PANAM PANAM PANAM'],
      ['lucasss', '#5ab0ff', 'ça commence quand ?'], ['ines_92', '#ff7ab6', 'la DA de cette saison 🔥'], ['paris4ever', '#ff4d4d', 'victoire ce soir'], ['theo.kl', '#c6ff5a', 'GG d’avance'],
      ['yanis', '#9b7bff', 'le trailer va être lourd'], ['bakary', '#3fd2a0', '🔴⚫🔴⚫🔴⚫'], ['emma.p', '#ffb347', 'Jordy titulaire ?'], ['kevin_l', '#5ab0ff', 'ALLEZZZ']];
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const F = (w, s, f) => `${w} ${s}px ${f || 'Inter, "Helvetica Neue", Arial, sans-serif'}`;
    function drawScreen(now) {
      const t = (now - modeAt) / 1000;
      if (mode === 'wait' && !user && t > 7) setMode('trailer');
      g.fillStyle = '#0e0e10'; g.fillRect(0, 0, SW, SH);
      // top bar (with room for the camera notch in the middle)
      g.fillStyle = '#18181b'; g.fillRect(0, 0, SW, 58); g.fillStyle = '#9146ff'; rr(18, 14, 30, 30, 5); g.fill();
      g.fillStyle = '#fff'; g.font = F('700', 19); g.fillText(T('Following', 'Suivis'), 72, 36); g.fillStyle = '#adadb8'; g.fillText(T('Browse', 'Parcourir'), 176, 36);
      g.fillStyle = '#2b2b30'; rr(320, 13, 330, 32, 6); g.fill(); g.fillStyle = '#7a7a85'; g.font = F('400', 16); g.fillText(T('Search', 'Rechercher'), 336, 35);
      g.fillStyle = '#9146ff'; rr(SW - 120, 13, 100, 32, 6); g.fill(); g.fillStyle = '#fff'; g.font = F('700', 15); g.fillText(T('Sign up', "S'inscrire"), SW - 103, 35);
      // left column: followed channels
      g.fillStyle = '#1f1f23'; g.fillRect(0, 58, 64, SH - 58);
      ['#5ab0ff', '#ffb347', '#3fd2a0', '#9b7bff', '#ff7ab6', '#888'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(32, 96 + i * 58, 18, 0, 7); g.fill(); });
      // the player
      const px = 64, py = 58, pw = 1116, ph = 628;
      g.fillStyle = '#000'; g.fillRect(px, py, pw, ph);
      const W = round % 2 ? W2 : W1;
      if (mode === 'trailer' && vid.readyState >= 2) g.drawImage(vid, px, py, pw, ph);
      else if (W.complete && W.naturalWidth) { const z = 1 + t * .004; g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); g.drawImage(W, px - pw * (z - 1) / 2, py - ph * (z - 1) / 2, pw * z, ph * z); g.restore(); }
      g.fillStyle = '#e91916'; rr(px + 18, py + 18, 64, 28, 5); g.fill(); g.fillStyle = '#fff'; g.font = F('800', 16); g.fillText('LIVE', px + 31, py + 38);
      if (mode === 'trailer') { const d = vid.duration || 80, p = vid.currentTime / d; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(px, py + ph - 5, pw, 5); g.fillStyle = '#9146ff'; g.fillRect(px, py + ph - 5, pw * p, 5); }
      // under the player: the channel, with PFUT's Twitch picture
      const iy = py + ph + 26;
      g.save(); g.beginPath(); g.arc(px + 50, iy + 40, 38, 0, 7); g.fillStyle = '#26262c'; g.fill(); g.clip(); if (PF.complete && PF.naturalWidth) g.drawImage(PF, px + 12, iy + 2, 76, 76); g.restore();
      g.strokeStyle = '#e91916'; g.lineWidth = 4; g.beginPath(); g.arc(px + 50, iy + 40, 40, 0, 7); g.stroke();
      g.fillStyle = '#fff'; g.font = F('800', 26); g.fillText('PFUT', px + 104, iy + 28);
      g.fillStyle = '#efeff1'; g.font = F('600', 19); g.fillText(T('KINGS LEAGUE · PANAM ALL STARZ vs KARASU · Matchday 1', 'KINGS LEAGUE · PANAM ALL STARZ vs KARASU · Journée 1'), px + 104, iy + 58);
      g.fillStyle = '#bf94ff'; g.font = F('500', 17); g.fillText(T('Sports', 'Sport'), px + 104, iy + 86);
      g.fillStyle = '#2f2f35'; rr(px + 190, iy + 70, 96, 24, 12); g.fill(); g.fillStyle = '#dedee3'; g.font = F('600', 14); g.fillText('Kings League', px + 200, iy + 87);
      g.fillStyle = '#9146ff'; rr(px + pw - 150, iy + 6, 130, 40, 6); g.fill(); g.fillStyle = '#fff'; g.font = F('700', 17); g.fillText(T('♥ Follow', '♥ Suivre'), px + pw - 128, iy + 33);
      // the chat
      const cx = px + pw; g.fillStyle = '#18181b'; g.fillRect(cx, 58, SW - cx, SH - 58);
      g.fillStyle = '#efeff1'; g.font = F('700', 15); g.textAlign = 'center'; g.fillText(T('STREAM CHAT', 'CHAT DU STREAM'), cx + (SW - cx) / 2, 92); g.textAlign = 'left';
      g.fillStyle = '#2f2f35'; g.fillRect(cx, 110, SW - cx, 1);
      const step = 44, sh0 = (now / 1000 * 1.1) % CHAT.length, top = 130;
      g.save(); g.beginPath(); g.rect(cx, 112, SW - cx, SH - 200); g.clip();
      for (let i = 0; i < 18; i++) {
        const k = Math.floor(sh0) + i, m = CHAT[k % CHAT.length], y = top + i * step - (sh0 % 1) * step;
        g.font = F('700', 16); g.fillStyle = m[1]; g.fillText(m[0] + ':', cx + 16, y + 20); const w = g.measureText(m[0] + ': ').width;
        g.font = F('400', 16); g.fillStyle = '#efeff1'; g.fillText(m[2], cx + 16 + w, y + 20);
      }
      g.restore();
      g.fillStyle = '#2f2f35'; rr(cx + 14, SH - 74, SW - cx - 28, 40, 6); g.fill(); g.fillStyle = '#7a7a85'; g.font = F('400', 15); g.fillText(T('Send a message', 'Envoyer un message'), cx + 28, SH - 49);
      tex.needsUpdate = true;
    }

    const size = () => { const w = pin.clientWidth, h = pin.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let mx = 0, my = 0, tx = 0, ty = 0, playing = false;
    sec.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    frames.push((now, H) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) { if (playing) { vid.pause(); playing = false; } return; }
      const p = clamp(-r.top / Math.max(1, r.height - H)), e = clamp((H * 1.35 - r.top) / H);   // e: arriving, already on the way in
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      const a = smooth(clamp(e)), open = smooth(clamp((p - .02) / .26)), zoom = smooth(clamp((p - .3) / .4)), narrow = cam.aspect < 1;
      mac.position.set(0, -2.6 * (1 - a) - .25 * (1 - zoom), .1);
      mac.rotation.set(0, -.75 * (1 - a) + mx * .25 + .3 * (1 - zoom) * Math.sin(now / 2600), 0);
      if (lid) { lid.rotation.x = LID_SHUT * (1 - open); lid.position.y = lidY + .0152 * (1 - open); }   // shut on top of the keyboard, then open as modelled
      const dist = (narrow ? 15 : 7.8) - zoom * (narrow ? 2.2 : 1.7);
      cam.position.set(mx * .6, 2.9 - zoom * 1.5 - my * .4, dist); cam.lookAt(0, .6 + zoom * .45, -.7);
      glow.intensity = open * .5;
         // the red light fades out before the next part
      sec.classList.toggle('ready', open > .9);
      $('.cap h3', sec).style.opacity = (1 - zoom * .85).toFixed(3);
      const live = open > .6;
      if (live) { if (!playing) { playing = true; if (!user) setMode('wait'); else if (mode === 'trailer') vid.play().catch(() => {}); } drawScreen(now); }
      else if (playing) { playing = false; vid.pause(); }
      else if (!tex._drawn) { drawScreen(now); tex._drawn = true; }
      R.render(scene, cam);
    });
    sndLabel();
  })();

  // ================= 05 · the phones, in 3D: the feed is picked up and fills in, the stories phone swings in, they swap; grab to turn, click to bring forward =================
  (() => {
    const PH = ['rc-j1-1', '2-p', 'rc-j2-1', '9-p', 'rc-j3-1', '3-p', 'rc-j4-1', 'post-1-p', 'rc-j5-1-1', 'it-s-time-3-post-p', 'rc-j7-1', 'post-2-p'];
    const PO = ['matchday-1-p', 'nzaba-p', 'vs-karasu-p', 'matchday-2-p', 'sakkouh-p', 'vs-dragon-blanc-p', 'matchday-3-p', 'mvp-2-p', 'vs-wolf-pack-p', 'matchday-5-p', 'andre-p', 'vs-gen-7-p'];
    const feed = $('#feed'), ig = $('#ig'); let a = 0, b = 0, html = '';
    for (let i = 0; i < 24; i++) { const ph = (Math.floor(i / 3) + i % 3) % 2 === 0; html += `<div class="${ph ? 'ph' : 'po'}"><img src="${IMG(ph ? PH[a++ % PH.length] : PO[b++ % PO.length])}" alt="" loading="lazy" draggable="false"></div>`; }
    feed.innerHTML = html;
    const igin = document.createElement('div'); igin.style.willChange = 'transform'; while (ig.firstChild) igin.appendChild(ig.firstChild); ig.appendChild(igin);   // the whole profile scrolls, as in the app
    $$('#lg button').forEach(btn => {
      const on = () => { ig.classList.remove('f-photo', 'f-post'); ig.classList.add('f-' + btn.dataset.f); $$('#lg button').forEach(x => x.classList.toggle('on', x === btn)); };
      const off = () => { ig.classList.remove('f-photo', 'f-post'); $$('#lg button').forEach(x => x.classList.remove('on')); };
      btn.addEventListener('pointerenter', on); btn.addEventListener('pointerleave', off); btn.addEventListener('click', () => (btn.classList.contains('on') ? off() : on()));
    });
    // the stories
    const STO = ['story-vs-karasu-s', 'vs-karasu-story-s', 'md-karasu-s', '2-2-s', 'andre-s', '3-1-s', 'jordy-gaspar-s', 'legende-story-s', 'vs-fc-silmi-story-s', 'it-s-time-3-story-s', 'stroy-depart-s'];
    const st = $('#stories'), bars = $('.bars', st), when = $('.who em', st);
    STO.forEach(n => { const d = document.createElement('div'); d.className = 'sl'; d.innerHTML = `<img src="${IMG(n)}" alt="" loading="lazy" draggable="false">`; st.insertBefore(d, bars); });
    bars.innerHTML = STO.map(() => '<i><b></b></i>').join('');
    const sls = $$('.sl', st), bs = $$('.bars b', st); let si = 0, sAt = performance.now();
    const showS = i => { si = (i + sls.length) % sls.length; sAt = performance.now(); sls.forEach((s, k) => s.classList.toggle('on', k === si)); bs.forEach((x, k) => (x.style.width = k < si ? '100%' : '0')); when.textContent = (si % 3 + 1) + ' h'; };
    showS(0);

    const sec = $('#phones'), stage = $('#stage3'), A = $('#phoneA'), B = $('#phoneB'), PHS = [A, B];
    // a real body: the screen sits on a face, with layers of titanium behind it for the thickness
    PHS.forEach(ph => {
      const face = document.createElement('div'); face.className = 'face'; face.appendChild($('.scr', ph)); ph.insertBefore(face, $('.shine', ph));
      for (let k = 9; k >= 1; k--) { const l = document.createElement('div'); l.className = 'ly'; l.style.transform = `translateZ(${-k * 1.4}px)`; if (k > 1 && k < 9) l.style.filter = `brightness(${.55 + k * .05})`; ph.insertBefore(l, face); }
      $('.shine', ph).style.transform = 'translateZ(.6px)';
    });
    const tiles = $$('div', feed); let ys = 0;

    let mx = 0, my = 0, tx = 0, ty = 0, seen = false, f = 0, userF = null, rotV = 0, rot = 0, drag = null, moved = 0;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0 }).observe(sec);
    sec.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } });
    sec.addEventListener('pointerleave', () => { tx = ty = 0; });
    // grab and turn
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.lg')) return; drag = { x: e.clientX, t: performance.now() }; moved = 0; rotV = 0; stage.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, now = performance.now(); rot += dx * .25; moved += Math.abs(dx); rotV = dx * .25 / Math.max(8, now - drag.t) * 16; drag.x = e.clientX; drag.t = now; });
    addEventListener('pointerup', () => { if (!drag) return; drag = null; stage.classList.remove('drag'); });
    // a click on the phone at the back brings it forward; on the one in front, it works as usual (story taps)
    PHS.forEach((ph, i) => ph.addEventListener('click', e => {
      if (moved > 6) { e.stopPropagation(); return; }
      const front = Math.round(f) === i ? true : false;
      if (!front) { e.stopPropagation(); userF = i; }
    }, true));
    $('.tap.l', st).addEventListener('click', () => showS(si - 1)); $('.tap.r', st).addEventListener('click', () => showS(si + 1));

    const mixv = (u, v, k) => u.map((x, i) => x + (v[i] - x) * k);
    frames.push((now, H) => {
      if (!seen) return;
      const W = innerWidth, narrow = W < 810, t = now / 1000;
      const r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - H)), e = smooth(clamp((H - r.top) / H));
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      if (!drag) { rot += rotV; rotV *= .92; rot *= .95; }             // a throw, then it settles back
      rot = Math.max(-70, Math.min(70, rot));
      // 1 · the feed phone is picked up, alone in the middle, and its checkerboard fills in tile by tile
      const build = clamp((p + .1) / .34), nOn = Math.round(build * 15);
      tiles.forEach((d, i) => d.classList.toggle('b0', i < 15 && i >= nOn));
      // 2 · the stories phone swings in from the right   3 · it comes forward (unless one was picked)
      const bIn = smooth(smooth(clamp((p - .22) / .4)));
      const fT = userF !== null ? userF : (p > .72 ? 1 : 0);
      f += (fT - f) * .035;
      const pw = A.offsetWidth, phh = A.offsetHeight, k = narrow ? .55 : 1;
      // [x, y, z, rotateY, rotateZ]
      const SOLO = [0, 0, 70, 9, -1];
      const AF = [-.1 * W * k, 0, 90, 14, -2], AB = [-.17 * W * k, -.03 * H, -190, 24, -4];
      const BF = [.1 * W * k, 0, 90, -14, 2], BB = [.17 * W * k, .04 * H, -190, -24, 4];
      const BOFF = [.42 * W, .06 * H, -420, -55, 6];
      const pa = mixv(SOLO, mixv(AF, AB, f), bIn), pb = mixv(BOFF, mixv(BB, BF, f), bIn);
      const arc = Math.sin(Math.PI * clamp(f)) * 70 * bIn;                 // the swap goes around, not through
      pa[2] += f < .5 ? -arc : arc * .3; pb[2] += arc;
      pa[1] += (1 - e) * .6 * H; pa[3] += (1 - e) * -50; pa[4] += (1 - e) * 12;   // picked up from below
      [[A, pa, 0], [B, pb, 1.7]].forEach(([el, q, ph]) => {
        const fy = Math.sin(t * .8 + ph) * 7;
        el.style.transform = `translate3d(${(q[0] - pw / 2).toFixed(1)}px,${(q[1] - phh / 2 + fy).toFixed(1)}px,${q[2].toFixed(1)}px) rotateY(${q[3].toFixed(2)}deg) rotateZ(${q[4].toFixed(2)}deg)`;
        $('.shine', el).style.setProperty('--ps', (50 + (q[3] + rot) * 2.2 + mx * 60).toFixed(1) + '%');
      });
      B.style.opacity = Math.min(1, bIn * 1.6).toFixed(3); B.style.pointerEvents = bIn > .5 ? '' : 'none';
      stage.style.transform = `rotateX(${(-my * 8 + (1 - e) * 10).toFixed(2)}deg) rotateY(${(mx * 14 + rot).toFixed(2)}deg)`;
      const fh = igin.scrollHeight - ig.clientHeight + 44, q = (Math.sin(now / 8000 - Math.PI / 2) + 1) / 2;
      ys += ((build >= 1 && bIn > .9 ? Math.max(0, fh) * q : 0) - ys) * .04;      // the profile scrolls once the feed is full
      igin.style.transform = `translate3d(0,${(-ys).toFixed(1)}px,0)`;
      const sp = (now - sAt) / 3200; bs[si].style.width = Math.min(100, sp * 100) + '%'; if (sp >= 1) showS(si + 1);
    });
  })();

  // ================= the other projects, as the collection's cards =================
  (() => {
    const grid = $('#nxGrid'), sec = $('#next'), HERE = 'panam';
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

  // ================= the visuals lean towards the cursor (mouse only) =================
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.row > div').forEach(d => {
      if (!d.querySelector(':scope > img')) return;
      d.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      d.addEventListener('pointermove', e => { const r = d.getBoundingClientRect(), u = (e.clientX - r.left) / r.width - .5, v = (e.clientY - r.top) / r.height - .5; d.style.transform = `perspective(1200px) rotateY(${(u * 7).toFixed(2)}deg) rotateX(${(-v * 7).toFixed(2)}deg)`; });
      d.addEventListener('pointerleave', () => { d.style.transform = ''; });
    });
  }
})();
