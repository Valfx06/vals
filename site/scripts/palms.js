/* The Palms Bet project page (palmsbet.html): event posters for a Bulgarian sports betting site.
   Short and interactive: the Australian Open poster builds itself layer by layer as you scroll, the same poster
   changes format at a click, the other events open as panels. One loop drives everything (smooth scroll + scenes). */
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
  document.addEventListener('contextmenu', e => { if (e.target.closest('img, canvas, .bd-poster, .fm-frame')) e.preventDefault(); });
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
      const t = (now - t0) / 1000, e = clamp(scrollY / (H * .9)), cw = cards[0].offsetWidth;
      fan.style.transform = `translate3d(0,${(narrow ? 2 : -1) + e * -6}vh,0) rotateX(${(-my * 12).toFixed(2)}deg) rotateY(${(mx * 20).toFixed(2)}deg)`;
      word.style.transform = `translate3d(${(-mx * 40).toFixed(1)}px, calc(-52% + ${(-my * 24 - e * H * .12).toFixed(1)}px),0)`;
      cards.forEach((c, i) => {
        const k = i - mid, a = ease((t - .35 - i * .1) / 1.1), sp = (narrow ? .7 : .86) * (1 + e * 1.3);
        let x = k * cw * sp, y = Math.abs(k) * cw * .12 - e * H * (.25 + Math.abs(k) * .12), z = 60 - Math.abs(k) * 120, rz = k * (7 + e * 10), rx = 0, sc = k === 0 ? 1.18 : 1;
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
    const rail = $('#rail'), rb = $$('button', rail), chs = ['ch1', 'ch2', 'ch3'].map(id => document.getElementById(id));
    frames.push((t, H) => {
      rail.classList.toggle('on', sheet.getBoundingClientRect().top < H * .4 && $('#next').getBoundingClientRect().top > H * .5);
      let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < H * .55) cur = i; });
      rb.forEach((b, i) => b.classList.toggle('on', i === cur));
    });
  })();

  // ================= the tennis ball (models/tennis-ball.glb), with the Australian Open print, flies to its title =================
  (() => {
    if (!window.THREE || !THREE.GLTFLoader) return;
    const slot = $('#ballSlot'), zone = slows[0], anchor = $('.stage .intro');
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
    const SIZE = 420, FILL = .9;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 2)); renderer.setSize(SIZE, SIZE);
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.physicallyCorrectLights = true;
    const el = renderer.domElement; el.className = 'flyer'; el.style.opacity = 0; document.body.appendChild(el);
    const scene = new THREE.Scene();
    if (THREE.RoomEnvironment) scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), .04).texture;
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.z = 4.1;
    const holder = new THREE.Group(); scene.add(holder);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3a66, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-2, 2.5, 3); scene.add(key);
    const rim = new THREE.DirectionalLight(0x3fa9ff, 2.4); rim.position.set(2.5, -1, -2); scene.add(rim);   // a touch of the posters' blue on the edge
    new THREE.GLTFLoader().load('/models/tennis-ball.glb', gltf => {
      const m = gltf.scene;
      m.traverse(o => {
        if (!o.isMesh) return;
        const mt = o.material; mt.roughness = 1; mt.metalness = 0;
        // the Australian Open mark printed on one felt panel
        const img = mt.map && mt.map.image; if (!img) return;
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const W = c.width, cx = W * .152, cy = W * .58, h = W * .085;
        g.save(); g.translate(cx, cy); g.rotate(Math.PI / 2); g.fillStyle = 'rgba(12,14,10,.92)'; g.lineJoin = 'miter';
        const lw = h * .2;                                                   // a "Λ" and an "O", in the felt
        g.beginPath(); g.moveTo(-h * .95, h * .5); g.lineTo(-h * .55, -h * .5); g.lineTo(-h * .15, h * .5); g.lineWidth = lw; g.strokeStyle = g.fillStyle; g.stroke();
        g.beginPath(); g.arc(h * .48, 0, h * .4, 0, Math.PI * 2); g.stroke();
        g.restore();
        const tx = new THREE.CanvasTexture(c); tx.flipY = mt.map.flipY; tx.encoding = THREE.sRGBEncoding; tx.wrapS = mt.map.wrapS; tx.wrapT = mt.map.wrapT; tx.anisotropy = 8;
        mt.map = tx; mt.needsUpdate = true;
      });
      const box = new THREE.Box3().setFromObject(m), size = new THREE.Vector3(), c = new THREE.Vector3(); box.getSize(size); box.getCenter(c); m.position.sub(c);
      const g = new THREE.Group(); g.add(m); g.scale.setScalar(2 / Math.max(size.x, size.y, size.z)); holder.add(g);
    });
    let spin = 0, last = 0, blur = 0;
    frames.push((t, H) => {
      const W = innerWidth, ar = anchor.getBoundingClientRect(), sr = slot.getBoundingClientRect();
      if (ar.top > H * 2 || sr.bottom < -H) { el.style.opacity = 0; return; }
      const raw = Math.min(1, zone.d / (zone.l * .8)), p = ease(raw), D = Math.max(sr.width, sr.height);
      const big = 1 + 2.6 * (1 - p), sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
      const x = bez(-D * big, W * .4, sx, sx, p), y = bez(ar.top + ar.height * .5, ar.top + ar.height * .05, sy - H * .22, sy, p);
      const v = Math.abs(p - last); last = p; blur += (Math.min(9, v * 900) - blur) * .25;
      el.style.opacity = raw > 0 ? 1 : 0;
      el.style.filter = `blur(${blur.toFixed(2)}px) drop-shadow(0 18px 24px rgba(0,0,0,.5))`;
      el.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) scale(${D * big / (SIZE * FILL)})`;
      spin += .006; holder.rotation.set(.25, spin + p * Math.PI * 3, -p * Math.PI * 4);   // it rolls in, then keeps turning
      renderer.render(scene, cam);
    });
  })();

  // ================= 01 · the Australian Open poster, built step by step as you scroll =================
  // the setting; the cut-out players rise into it (in depth, they lean with the cursor); then the light, the details
  // and the final pass fade in over it. Each step can be picked; the poster opens full screen at its current step
  (() => {
    const sec = $('#build'), poster = $('#bdPoster'), ly = $$('.ly', poster), steps = $$('#bdSteps li'), num = $('#bdNum'), pin = $('.pin', sec);
    const SRC = ['/assets/palms/ao-1.jpg', '/assets/palms/ao-2.jpg', '/assets/palms/ao-3.jpg', '/assets/palms/ao-4.jpg', '/assets/palms/ao-5.jpg'];
    const N = 5; let cur = -1, mx = 0, my = 0, tx = 0, ty = 0;
    const range = () => sec.offsetHeight - innerHeight;
    sec.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = poster.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width, -.3, 1.3) - .5; ty = clamp((e.clientY - r.top) / r.height, -.3, 1.3) - .5; });
    sec.addEventListener('pointerleave', () => { tx = ty = 0; });
    steps.forEach((li, k) => li.addEventListener('click', () => go(sec.getBoundingClientRect().top + scrollY + range() * ((k + .55) / N))));
    poster.addEventListener('click', () => window.VFXView && window.VFXView(SRC[Math.max(0, cur)]));
    frames.push((t, H) => {
      const r = sec.getBoundingClientRect(); if (r.bottom < -100 || r.top > H + 100) return;
      const p = clamp(-r.top / Math.max(1, range())), s = p * N;                      // 0 → 5 over the section
      mx += (tx - mx) * .08; my += (ty - my) * .08;
      const fade = k => smooth(clamp((s - (k - .4)) / .55));                             // each step fades in over the last, nothing moves
      poster.style.transform = `rotateY(${(mx * 9).toFixed(2)}deg) rotateX(${(-my * 7).toFixed(2)}deg)`;
      ly[0].style.opacity = fade(1).toFixed(3);
      [2, 3, 4].forEach(k => { ly[k - 1].style.opacity = fade(k).toFixed(3); });
      pin.style.setProperty('--glow', fade(2).toFixed(3));
      const st = Math.min(N - 1, Math.max(0, Math.floor(s + .4)));
      if (st !== cur) { cur = st; steps.forEach((li, i) => li.classList.toggle('on', i === st)); num.innerHTML = `${pad2(st + 1)}<small>/${pad2(N)}</small>`; }
      steps.forEach((li, i) => li.style.setProperty('--f', clamp(s + .4 - i).toFixed(3)));
    });
  })();

  // ================= 02 · one poster, every format: the frame reshapes itself =================
  (() => {
    const box = $('#fmBox'), frame = $('#fmFrame'), imgs = $$('img', frame), dim = $('#fmDim'), bts = $$('#fmList button');
    let k = 0, auto = true, seen = false, last = performance.now();
    const fit = () => {
      const b = bts[k], R = b.dataset.w / b.dataset.h, bw = box.clientWidth, bh = box.clientHeight;
      let w = Math.min(bw, bh * R), h = w / R; frame.style.width = w.toFixed(1) + 'px'; frame.style.height = h.toFixed(1) + 'px';
    };
    const pick = (n, user) => {
      if (user) auto = false;
      k = n; bts.forEach((b, i) => b.classList.toggle('on', i === k)); imgs.forEach((im, i) => im.classList.toggle('on', i === k));
      dim.textContent = `${bts[k].dataset.w} × ${bts[k].dataset.h}`; fit(); last = performance.now();
    };
    bts.forEach((b, i) => { b.addEventListener('click', () => pick(i, true)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(i, true); }); });
    frame.addEventListener('click', () => window.VFXView && window.VFXView(imgs[k].getAttribute('src')));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) last = performance.now(); }, { threshold: .4 }).observe(box);
    addEventListener('resize', fit); fit();
    const DUR = 2600;
    frames.push(now => {                                                                    // goes round by itself while seen, until a format is picked
      const f = auto && seen ? clamp((now - last) / DUR) : (auto ? 0 : 1);
      bts.forEach((b, i) => b.style.setProperty('--f', i === k ? f.toFixed(3) : 0));
      if (auto && seen && f >= 1) pick((k + 1) % bts.length);
    });
  })();

  // ================= 03 · the events: the panel under the cursor opens =================
  (() => {
    const ev = $('#ev'), its = $$('.ev-it', ev);
    const open = it => its.forEach(x => x.classList.toggle('on', x === it));
    its.forEach(it => {
      it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(it); });
      it.addEventListener('click', () => { if (!it.classList.contains('on') && innerWidth > 809) return open(it); window.VFXView && window.VFXView(it.dataset.src); });
    });
  })();

  // ================= 03 · the other events: one screen each, stacked =================
  (() => {
    const ps = $$('.evp');
    const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in-view'); }), { threshold: .35 });
    ps.forEach(p => vio.observe(p));
    frames.push((t, H) => {
      ps.forEach((p, i) => {
        const n = ps[i + 1]; if (!n) return;
        const k = clamp(1 - n.getBoundingClientRect().top / H);                       // how far the next one has come over it
        $('.sh', p).style.opacity = (k * .75).toFixed(3);
        p.firstElementChild.style.transform = `translateY(${(-k * 6).toFixed(2)}vh) scale(${(1 - k * .06).toFixed(4)})`;
        p.children[1].style.transform = `translateY(${(-k * 6).toFixed(2)}vh) scale(${(1 - k * .08).toFixed(4)})`;
      });
    });
    // the poster leans towards the cursor, with a soft light on it
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.evp .pv').forEach(pv => {
      const cd = $('.cd', pv);
      pv.addEventListener('pointermove', e => { const r = pv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
        cd.style.transform = `rotateY(${((u - .5) * 12).toFixed(2)}deg) rotateX(${((.5 - v) * 9).toFixed(2)}deg)`; cd.style.setProperty('--gx', u * 100 + '%'); cd.style.setProperty('--gy', v * 100 + '%'); });
      pv.addEventListener('pointerleave', () => { cd.style.transform = ''; });
    });
    $$('.evp .pv, .evp .ex').forEach(x => x.addEventListener('click', () => window.VFXView && window.VFXView(x.dataset.src)));
  })();

  // ================= every visual opens full screen =================
  (() => {
    const lb = $('#lb'), im = $('img', lb), ct = $('.ct', lb), pics = [];
    const add = s => { if (s && !pics.includes(s)) pics.push(s); return s; };
    $$('.h-card').forEach(c => add(c.dataset.src));
    ['ao-1', 'ao-2', 'ao-3', 'ao-4', 'ao-5'].forEach(n => add(`/assets/palms/${n}.jpg`));
    $$('#fmFrame img').forEach(i => add(i.getAttribute('src')));
    $$('.ev-it').forEach(i => add(i.dataset.src));
    $$('.ev-it, .fm-frame').forEach(x => x.classList.add('zoomable'));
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
    const grid = $('#nxGrid'), sec = $('#next'), HERE = 'palms';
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
