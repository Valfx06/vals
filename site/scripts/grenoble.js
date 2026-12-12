/* The Grenoble Foot 38 page (grenoble.html), built like the other project pages (Michou × LEGO, Palms Bet):
   the name behind three visuals, then the page on white. (01) the jersey flies to its title, then the special flocking
   on a 3D jersey (pick a player), and the flocking on the pitch. (02) the GTA VI matchday, on black.
   (03) the 26/27 season, home and third. One loop drives everything (smooth scroll + scenes). */
(() => {
  const FR = window.VFX_LANG === 'fr';
  const T = (en, fr) => (FR ? fr : en);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const pad2 = n => String(n).padStart(2, '0');
  const A = '/assets/grenoble/';

  if (!FR) $$('[data-en]').forEach(el => { el.innerHTML = el.dataset.en; });   // the page is written in French; data-en holds the English
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.addEventListener('contextmenu', e => { if (e.target.closest('img, canvas, video')) e.preventDefault(); });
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

  // ---------- slow zone: over `l` px of scroll the content moves at `f` of the speed ----------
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

  // videos play only while seen (no sound)
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); }), { threshold: .25 });

  // ================= the opening: the name behind, the three visuals in front, following the cursor =================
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
    const goTo = id => { const el = document.getElementById(id); if (el) go(el.getBoundingClientRect().top + scrollY - innerHeight * .22); };
    $$('[data-go]').forEach(b => b.addEventListener('click', () => goTo(b.dataset.go)));
    const rail = $('#rail'), rb = $$('button', rail), chs = ['ch1', 'ch2', 'ch3'].map(id => document.getElementById(id));
    frames.push((t, H) => {
      rail.classList.toggle('on', sheet.getBoundingClientRect().top < H * .4 && $('#next').getBoundingClientRect().top > H * .5);
      let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < H * .55) cur = i; });
      rb.forEach((b, i) => b.classList.toggle('on', i === cur));
    });
  })();

  // ================= the jersey: the 3D model (from the CLO garment), its print drawn here, clean =================
  // The atlas follows the projection baked in the model's UVs: the front on the left half, the back on the right half,
  // both in the coordinates of the kit's product photos (916 × 1100). Everything is drawn as shapes, at 2×.
  const FLOC = [[1, 'Olliero'], [5, 'Vidal'], [6, 'Magnin'], [9, 'Lallias'], [10, 'Mouazan'], [11, 'Bangré'], [12, 'Bonnet'], [14, 'Corboz'], [19, 'Zahui'], [27, 'Xantippe'], [37, 'Bechikh'], [47, 'Fofana'], [48, 'Niakaté'], [92, 'Akpa Akpro'], [97, 'Maçon']]
    .map(([n, name]) => ({ n, name, src: `${A}floc/${n}-${name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-')}.svg` }));
  const PW = 916, PH = 1100, S = 2;
  const FL = { cx: 454.5, top: 206, w: 478 };                          // the flocking files (all on the same 683.61 × 841.89 page, same scale for every player): centre on the spine, top, width (texture pixels)
  const ROYAL = '#1a42c0', NAVY = '#141a3e';
  const RF = 1225 / 1430, RB = 1214 / 1588;                           // height / width of a texture pixel on the model, front and back: drawn shapes are squeezed by this so they keep their real proportions
  const load = src => new Promise((ok, ko) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  // the visible part of a picture (its alpha), to place logos by their real outline
  const bbox = (im, th = 8, k = 1) => {                                // k: measured k× larger (SVGs are small), returned in the picture's own units
    const c = document.createElement('canvas'), w = c.width = im.naturalWidth * k, h = c.height = im.naturalHeight * k, x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let i = 0; i < w; i += 2) if (d[(y * w + i) * 4 + 3] > th) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return { x: x0 / k, y: y0 / k, w: (x1 - x0 + 1) / k, h: (y1 - y0 + 1) / k };
  };
  const SWOOSH = new Path2D('M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.094 1.764-.28L24 7.8z');

  const JERSEY = (() => {
    if (!window.THREE || !THREE.GLTFLoader) return null;
    const atlas = document.createElement('canvas'); atlas.width = PW * 2 * S; atlas.height = PH * S;
    const ax = atlas.getContext('2d');
    const tex = new THREE.CanvasTexture(atlas); tex.flipY = false; tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
    const base = document.createElement('canvas'); base.width = atlas.width; base.height = atlas.height;   // the kit without the flocking
    const knit = (() => {                                                // a fine knit (normal map)
      const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
      const t = document.createElement('canvas'); t.width = t.height = 4; const tx = t.getContext('2d'), d = tx.createImageData(4, 4);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const a = (i + .5) / 4 * Math.PI * 2, b = (j + .5) / 4 * Math.PI * 2, nx = -Math.cos(a) * Math.sin(b) * .35, ny = -Math.sin(a) * Math.cos(b) * .35, l = Math.hypot(nx, ny, 1), o = (j * 4 + i) * 4;
        d.data[o] = (nx / l * .5 + .5) * 255; d.data[o + 1] = (ny / l * .5 + .5) * 255; d.data[o + 2] = (1 / l * .5 + .5) * 255; d.data[o + 3] = 255;
      }
      tx.putImageData(d, 0, 0); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, c.width, c.height);
      const k = new THREE.CanvasTexture(c); k.flipY = false; return k;
    })();

    const drawKit = (crest, flag, spon) => {
      const g = base.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0);
      const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
      // ---------- the front: royal on the left, navy on the right ----------
      g.fillStyle = NAVY; g.fillRect(0, 0, PW, PH); g.fillStyle = ROYAL; g.fillRect(0, 0, 461, PH);
      // the mountains, measured on the kit photo: one zigzag (a tall peak on the seam, a smaller one each side), drawn three
      // times one under the other: a thin line, a wide band, a thin line, darker than the cloth, mirrored left / right
      const ZZ = [[150, 878], [318, 425], [366, 502], [461, 330], [556, 502], [604, 425], [772, 878]];
      g.save(); g.beginPath(); g.rect(236, 0, 450, PH); g.clip(); g.lineJoin = 'miter'; g.miterLimit = 10;
      g.translate(0, 640); g.scale(1, RF); g.translate(0, -640);
      [[0, 10.5, .42, .5], [88, 37, .66, .66], [166, 10.5, .42, .5]].forEach(([dy, w, al, ar]) => {
        [[0, 461, al], [461, 916, ar]].forEach(([x0, x1, a]) => {
          g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, PH); g.clip();
          g.beginPath(); ZZ.forEach(([x, y], k) => (k ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)));
          g.lineWidth = w; g.strokeStyle = `rgba(4,8,34,${a})`; g.stroke(); g.restore();
        });
      });
      g.restore();
      // the swoosh (right chest of the wearer)
      g.save(); const ss = 98 / 24; g.translate(360 - 12 * ss, 326 - 10.9 * ss * RF); g.scale(ss, ss * RF);
      g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#141a3e'; g.stroke(SWOOSH);
      const sg = g.createLinearGradient(0, 8, 24, 14); sg.addColorStop(0, '#8d929c'); sg.addColorStop(.35, '#f4f5f7'); sg.addColorStop(.6, '#c3c7cf'); sg.addColorStop(1, '#ffffff');
      g.fillStyle = sg; g.fill(SWOOSH); g.restore();
      // the crest (official vector file), on the left chest
      if (crest) { const b = crest._b, w = 98 * b.w / b.h, h = 98 * RF; g.drawImage(crest, b.x, b.y, b.w, b.h, 566 - w / 2, 336 - h / 2, w, h); }
      // the sponsor: the official Carrefour file, as printed on the kit
      if (spon) { const w = 330, h = w * 90.41 / 513.1 * RF; g.drawImage(spon, 465 - w / 2, 525 - h / 2, w, h); }
      // ---------- the back: navy, the royal quarter low on the right, the right sleeve royal, the Dauphiné flag ----------
      g.save(); g.translate(PW, 0);
      g.fillStyle = NAVY; g.fillRect(0, 0, PW, PH);
      g.fillStyle = ROYAL; g.beginPath(); g.moveTo(454.5, 1100); g.lineTo(454.5, 700); g.lineTo(688, 700); g.quadraticCurveTo(709, 700, 709, 678);
      g.lineTo(709, 519); g.bezierCurveTo(712, 440, 716, 400, 724, 373); g.bezierCurveTo(740, 300, 760, 240, 772, 203); g.lineTo(800, 0); g.lineTo(916, 0); g.lineTo(916, 1100); g.closePath(); g.fill();
      if (flag) { const b = flag._b, w = 44, h = w * b.h / b.w * RB; g.drawImage(flag, b.x, b.y, b.w, b.h, 454.5 - w / 2, 176, w, h); }
      g.restore();
    };

    const flocImg = []; let cur = 4, nxt = -1, wipe = 0, wipeT0 = 0;          // Mouazan (10) first
    const listeners = [];
    const flocH = i => (flocImg[i] ? FL.w * 841.89 / 683.61 * RB : 0);
    const drawFloc = (i, g) => { const im = flocImg[i]; if (!im) return; g.drawImage(im, PW * S + (FL.cx - FL.w / 2) * S, FL.top * S, FL.w * S, flocH(i) * S); };
    const paint = () => {
      ax.drawImage(base, 0, 0); drawFloc(cur, ax);
      if (nxt >= 0 && wipe > 0) {                                           // the next flocking is pressed on, from the top
        const h = Math.max(flocH(cur), flocH(nxt)) * S, y0 = (FL.top + 40) * S, yy = y0 + (h * .8 + 12 * S) * wipe;
        ax.save(); ax.beginPath(); ax.rect(PW * S, 0, PW * S, yy); ax.clip();
        ax.drawImage(base, PW * S, 0, PW * S, PH * S, PW * S, 0, PW * S, PH * S); drawFloc(nxt, ax); ax.restore();
      }
      tex.needsUpdate = true;
    };
    let crest = null, flag = null, spon = null;
    const ready = Promise.all([
      load(A + 'kit/crest.png').then(i => { i._b = bbox(i); crest = i; }).catch(() => {}),
      load(A + 'kit/flag.png').then(i => { i._b = bbox(i); flag = i; }).catch(() => {}),
      load(A + 'kit/carrefour-maillot.svg').then(i => { spon = i; }).catch(() => {}),
      new Promise((ok, ko) => new THREE.GLTFLoader().load(A + 'gf38-jersey.glb', ok, undefined, ko)),
      ...FLOC.map((f, i) => load(f.src).then(im => { flocImg[i] = im; }).catch(() => {}))
    ]).then(r => { drawKit(crest, flag, spon); paint(); return r[3]; });

    const pick = i => {
      if (i === (nxt >= 0 ? nxt : cur)) return;
      if (nxt >= 0) cur = nxt;
      nxt = i; wipeT0 = performance.now(); listeners.forEach(f => f(i));
    };
    const tick = now => { if (nxt < 0) return; wipe = smooth(clamp((now - wipeT0) / 700)); if (wipe >= 1) { cur = nxt; nxt = -1; wipe = 0; } paint(); };

    const JM = { d: 0 };
    const stage = (el, opt = {}) => {
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, window.VFX_LITE ? 1.1 : 2));
      renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opt.exposure || .92; renderer.physicallyCorrectLights = true;
      if (opt.size) renderer.setSize(opt.size, opt.size); else el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      if (THREE.RoomEnvironment) scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), .04).texture;
      const cam = new THREE.PerspectiveCamera(opt.fov || 24, 1, .1, 50); cam.position.set(0, 0, 6.2);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x8a93a8, .8));
      const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-2.5, 3, 4); scene.add(key);
      const fill = new THREE.DirectionalLight(0xffffff, .8); fill.position.set(3, 1, 3); scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(0, 2, -4); scene.add(rim);
      const pivot = new THREE.Group(), tilt = new THREE.Group(); tilt.add(pivot); scene.add(tilt);
      const fabric = new THREE.MeshPhysicalMaterial({ map: tex, normalMap: knit, normalScale: new THREE.Vector2(.12, .12), roughness: .62, metalness: 0, sheen: new THREE.Color(0x1c2550), envMapIntensity: .55 });
      const inside = new THREE.MeshStandardMaterial({ color: 0x131a3a, roughness: .95, side: THREE.BackSide });
      const rib = new THREE.MeshStandardMaterial({ color: 0xf5f6f8, emissive: 0x6b6e75, roughness: .85, side: THREE.DoubleSide, envMapIntensity: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1500 });   // ~1 cm of depth: the collar and cuffs win over the cloth they overlap, never over the far side of the jersey
      let ok = false;
      ready.then(gltf => {
        const meshes = []; gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
        // the collar and the cuffs overlap the cloth: they are pushed out a hair (along their normals) so they always sit on top, with clean edges
        meshes.filter(m => /rib/i.test(m.material && m.material.name || '') && !m.geometry._puff).forEach(m => {
          const g = m.geometry, P = g.attributes.position, N = g.attributes.normal; if (!N) return;
          for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * JM.d, P.getY(i) + N.getY(i) * JM.d, P.getZ(i) + N.getZ(i) * JM.d);
          P.needsUpdate = true; g._puff = true;
        });
        const b3 = new THREE.Box3(); meshes.forEach(m => b3.expandByObject(m));
        const c = b3.getCenter(new THREE.Vector3()), sz = b3.getSize(new THREE.Vector3()), s = (opt.fitH || 1.9) / sz.y;
        meshes.forEach(m => {
          const g = m.geometry, isRib = /rib/i.test(m.material && m.material.name || '');
          const add = mat => { const mm = new THREE.Mesh(g, mat); mm.position.copy(c).multiplyScalar(-s); mm.scale.setScalar(s); pivot.add(mm); };
          if (isRib) add(rib); else { add(fabric); add(inside); }
        });
        ok = true; if (opt.onReady) opt.onReady();
      });
      const fit = () => { if (opt.size) { cam.aspect = 1; cam.updateProjectionMatrix(); return; } const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      if (!opt.size) new ResizeObserver(fit).observe(el); fit();
      return {
        canvas: renderer.domElement,
        resize(n) { renderer.setSize(n, n); },
        render(st) { if (!ok) return; pivot.rotation.y = st.ry || 0; tilt.rotation.x = st.rx || 0; tilt.rotation.z = st.rz || 0; tilt.position.set(st.x || 0, st.y || 0, 0); tilt.scale.setScalar(st.s || 1); renderer.render(scene, cam); },
        get ready() { return ok; }
      };
    };
    return { stage, pick, tick, get cur() { return nxt >= 0 ? nxt : cur; }, on: f => listeners.push(f) };
  })();
  if (JERSEY) frames.push(t => JERSEY.tick(t));

  // ================= 01 · the flocking: pick a player, the jersey shows it on its back =================
  (() => {
    const list = $('#flList'), box = $('#fl3d'), ghost = $('#flGhost');
    list.innerHTML = FLOC.map((f, i) => `<button type="button" data-i="${i}"><b>${f.n}</b><span>${f.name}</span></button>`).join('');
    const bts = $$('button', list);
    let shown = -1;
    // the vector file of the picked player, opened under its row (a full-width line of the two-column list)
    const prev = document.createElement('div'); prev.className = 'fl-prev';
    prev.innerHTML = `<div><div class="row"><div class="art"><img alt="" draggable="false"></div><div class="meta"><b></b><span>${T('Vector file · SVG', 'Fichier vectoriel · SVG')}</span></div></div></div>`;
    const pImg = $('img', prev), pName = $('.meta b', prev);
    const show = i => {
      bts.forEach((b, k) => b.classList.toggle('on', k === i));
      if (i === shown) return; const first = shown < 0; shown = i;
      const cols = getComputedStyle(list).gridTemplateColumns.split(' ').length, after = bts[Math.min(bts.length - 1, (Math.floor(i / cols) + 1) * cols - 1)];
      const place = () => { pImg.src = FLOC[i].src; pName.textContent = `${FLOC[i].n} · ${FLOC[i].name}`; after.after(prev); requestAnimationFrame(() => requestAnimationFrame(() => prev.classList.add('open'))); };
      if (first || !prev.classList.contains('open')) place(); else { prev.classList.remove('open'); setTimeout(place, 320); }
      if (ghost && !first) { ghost.classList.add('out'); setTimeout(() => { ghost.textContent = FLOC[i].n; requestAnimationFrame(() => ghost.classList.remove('out')); }, 300); }
    };
    show(4);
    if (!JERSEY) return;
    let side = 1, turn = Math.PI, seen = false, kick = 0;                        // 1: the back
    const setSide = s => { side = s; };
    bts.forEach((b, i) => b.addEventListener('click', () => { JERSEY.pick(i); show(i); setSide(1); kick = 1; }));
    const st = JERSEY.stage(box, { fitH: 1.85, onReady: () => { const l = $('.ld', box); if (l) l.style.opacity = 0; } });
    // drag to turn, with a little inertia; it comes back to the chosen side
    const d = { off: 0, v: 0, down: false }; let lx = 0;
    box.addEventListener('pointerdown', e => { d.down = true; lx = e.clientX; d.v = 0; box.classList.add('drag'); box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (!d.down) return; const dx = e.clientX - lx; lx = e.clientX; d.off += dx * .009; d.v = dx * .009; });
    const up = () => { d.down = false; box.classList.remove('drag'); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .05 }).observe(box);
    // the jersey starts in the middle of the opening, among the visuals, and comes down with the scroll to land right
    // here, turning to show its back: one jersey, from the top of the page to the flocking
    const slot = $('.h-card.jz'), fly = JERSEY.stage(null, { size: 400, fitH: 1.85 }), fc = fly.canvas;
    fc.className = 'flyer'; fc.style.opacity = 0; document.body.appendChild(fc);
    let fs = 0; const fit = () => { const n = Math.round(box.clientHeight); if (n && n !== fs) { fs = n; fly.resize(n); } };
    addEventListener('resize', fit);
    const bez = (a, b, c, e, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let flying = false;
    frames.push((t, H) => {
      const tt = t / 1000, wob = Math.sin(tt * .5) * .06, bob = Math.sin(tt * .8) * .02;
      const br = box.getBoundingClientRect(), end = br.top + scrollY - H * .08, raw = slot ? clamp(scrollY / Math.max(1, end)) : 1;
      flying = raw < 1 && br.bottom > 0;
      st.canvas.style.opacity = flying ? 0 : 1;
      if (flying) fit();
      if (flying && fs) {
        const W = innerWidth, p = ease(raw), sr = slot.getBoundingClientRect();
        const ax = sr.left + sr.width / 2, ay = sr.top + sr.height / 2, ah = sr.height * 1.5;
        const cx = br.left + br.width / 2, cy = br.top + br.height / 2;
        const x = bez(ax, W * .92, W * .9, cx, p), y = bez(ay, ay + H * .15, H * .55, cy, p), h = (ah + (fs - ah) * p) * (1 - .3 * Math.sin(p * Math.PI));
        fc.style.opacity = raw < .02 ? (+slot.style.opacity || 0) : 1;
        fc.style.transform = `translate(${(x - fs / 2).toFixed(1)}px, ${(y - fs / 2).toFixed(1)}px) scale(${(h / fs).toFixed(4)})`;
        fly.render({ ry: Math.sin(tt * .6) * .3 * (1 - p) + wob * p + p * Math.PI * 3, rx: .03 + Math.sin(p * Math.PI) * .12, rz: -Math.sin(p * Math.PI) * .25, y: bob });
      } else fc.style.opacity = 0;
      if (!seen || flying) return;
      if (!d.down) { d.off += d.v; d.v *= .93; d.off *= .985; }
      turn += ((side ? Math.PI : 0) - turn) * .08; kick *= .93;
      st.render({ ry: turn + d.off + wob + Math.sin(tt * 9) * kick * .04, rx: .03, y: bob });
    });
  })();

  // ================= the panels that open under the cursor =================
  const wireEv = ev => {
    const its = $$('.ev-it', ev), open = it => its.forEach(x => x.classList.toggle('on', x === it));
    its.forEach(it => {
      it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(it); });
      it.addEventListener('click', () => { if (!it.classList.contains('on') && innerWidth > 809) return open(it); window.VFXView && window.VFXView(it.dataset.src); });
    });
  };
  $$('.ev').forEach(wireEv);

  // ================= the bands: they drift on their own (as on the RB Leipzig page), slow down under the mouse, can be thrown =================
  const drift = (m, pxs = 60) => {
    const t = $('.track', m); let x = 0, v = 0, drag = null, hover = false, seen = false, last = performance.now();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(m);
    m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    m.addEventListener('pointerleave', () => { hover = false; });
    m.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: performance.now(), moved: 0 }; v = 0; m.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, now = performance.now(); x += dx; drag.moved += Math.abs(dx); v = dx / Math.max(8, now - drag.t) * 16; drag.x = e.clientX; drag.t = now; });
    addEventListener('pointerup', () => { if (!drag) return; m._dragged = drag.moved > 6; setTimeout(() => (m._dragged = false), 60); drag = null; m.classList.remove('drag'); });
    m.addEventListener('click', e => { if (m._dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    frames.push(now => {
      const dt = Math.min(50, now - last); last = now; if (!seen) return;
      const half = t.scrollWidth / 2; if (!half) return;
      if (!drag) { x += v - pxs * dt / 1000 * (hover ? .25 : 1); v *= .94; }
      x = ((x % half) - half) % half;
      t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    });
  };
  // repeat a set until it is wider than the screen, then double it, for a seamless loop
  const fillBand = (m, html) => { const t = $('.track', m); let h = html; for (let n = 1; n < 4 && (h.match(/<figure/g) || []).length * 260 < innerWidth * 1.3; n++) h += html; t.innerHTML = h + h; };

  // ================= 02 · GTA VI: one matchday, every format (posters and the line-up videos) =================
  (() => {
    const box = $('#fmBox'), frame = $('#fmFrame'), els = [...frame.children].filter(x => x.matches('img, video')), dim = $('#fmDim'), bts = $$('#fmList button');
    let k = 0, auto = true, seen = false, last = performance.now();
    const fit = () => { const b = bts[k], R = b.dataset.w / b.dataset.h, bw = box.clientWidth, bh = box.clientHeight; const w = Math.min(bw, bh * R), h = w / R; frame.style.width = w.toFixed(1) + 'px'; frame.style.height = h.toFixed(1) + 'px'; };
    // the line-up video plays with its sound (the browser may refuse before a first click: it then plays muted, the button turns it on)
    const sb = $('#fmSnd'); let snd = true;
    const vplay = m => { m.muted = !snd; const p = m.play(); if (p && p.catch) p.catch(() => { m.muted = true; snd = false; sb.classList.remove('on'); m.play().catch(() => {}); }); sb.classList.toggle('on', snd); };
    sb.addEventListener('click', e => { e.stopPropagation(); snd = !snd; const m = els[k]; if (m.tagName === 'VIDEO') { m.muted = !snd; if (m.paused) vplay(m); } sb.classList.toggle('on', snd); });
    const pick = (n, user) => {
      if (user) auto = false;
      if (user && els[n].tagName === 'VIDEO') snd = true;
      k = n; bts.forEach((b, i) => b.classList.toggle('on', i === k));
      els.forEach((m, i) => { m.classList.toggle('on', i === k); if (m.tagName === 'VIDEO') { if (i === k && seen) { m.currentTime = 0; vplay(m); } else { m.pause(); m.muted = true; } } });
      frame.classList.toggle('vid', els[k].tagName === 'VIDEO');
      dim.textContent = bts[k].dataset.label || `${bts[k].dataset.w} × ${bts[k].dataset.h}`; fit(); last = performance.now();
    };
    bts.forEach((b, i) => { b.addEventListener('click', () => pick(i, true)); });
    frame.addEventListener('click', () => { const m = els[k]; if (m.tagName === 'IMG') window.VFXView && window.VFXView(m.getAttribute('src')); });
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); pick(k); } else if (!seen) els.forEach(m => m.tagName === 'VIDEO' && m.pause()); }, { threshold: .4 }).observe(box);
    addEventListener('resize', fit); fit();
    frames.push(now => {
      const m = els[k], dur = m.tagName === 'VIDEO' && m.duration ? (snd ? m.duration * 1000 : Math.min(m.duration * 1000, 9000)) : 3200;
      const f = auto && seen ? clamp((now - last) / dur) : (auto ? 0 : 1);
      bts.forEach((b, i) => b.style.setProperty('--f', i === k ? f.toFixed(3) : 0));
      if (auto && seen && f >= 1) pick((k + 1) % bts.length);
    });
  })();

  // ================= the season, per kit: a match week in tabs that go on by themselves; the motions play to their end =================
  $$('.road').forEach(road => {
    const tabs = $$('.road-tabs button', road), ps = $$('.road-p', road);
    let cur = 0, seen = false, t0 = performance.now(), held = false;
    const vids = () => ps.forEach((p, j) => $$('video', p).forEach(v => { if (j === cur && seen) { if (v.preload !== 'auto') v.preload = 'auto'; v.play().catch(() => {}); } else { v.pause(); if (j !== cur) v.currentTime = 0; } }));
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
    $$('.fr', road).forEach(f => f.addEventListener('click', () => window.VFXView && window.VFXView(f.dataset.src, $$('.fr', road).map(x => x.dataset.src))));
    road.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; }); road.addEventListener('pointerleave', () => { held = false; t0 = performance.now(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) t0 = performance.now(); seen = e.isIntersecting; vids(); }, { threshold: .35 }).observe(road);
    frames.push(now => {
      const v = $('video', ps[cur]), D = v && v.duration ? Math.max(4500, Math.min(v.duration * 1000, 12000)) : 4500;
      tabs.forEach((b, j) => { b.lastElementChild.style.width = j === cur ? (held ? 100 : Math.min(100, (now - t0) / D * 100)) + '%' : '0'; });
      if (!seen || held) { if (held) t0 = now - D * .999; return; }
      if (now - t0 > D) pick((cur + 1) % ps.length);
    });
  });

  // the third: the page goes black as it comes in (and back to white as it leaves), a scroll-driven fade rather than a hard edge
  (() => {
    const th = $('#kitThird'); if (!th) return;
    const mix = (a, b, e) => a.map((x, i) => Math.round(x + (b[i] - x) * e));
    const W = [255, 255, 255], K = [15, 15, 16], INK = [20, 26, 62], WH = [255, 255, 255];
    let last = -1;
    frames.push((t, H) => {
      const r = th.getBoundingClientRect(); if (r.bottom < -H || r.top > H * 2) return;
      const e = smooth(clamp((H * .85 - r.top) / (H * .55))) * smooth(clamp((r.bottom - H * .15) / (H * .55)));
      const q = Math.round(e * 200) / 200; if (q === last) return; last = q;
      const bg = `rgb(${mix(W, K, q)})`, fg = `rgb(${mix(INK, WH, q)})`; th.style.background = bg; th.style.color = fg; [th.previousElementSibling, th.nextElementSibling].forEach(n => { if (!n) return; n.style.background = q ? bg : ''; if (n.classList.contains('kitw')) n.style.color = q ? fg : ''; });
    });
  })();

  // GTA: the sky turns to sunset as you come in, the palms rise from the sides and sway, it all goes back to white after
  (() => {
    const g = $('#gta'), glow = g && $('.gl', g); if (!glow) return;
    const P = $$('img', glow).map((el, i) => ({ el, k: [.7, .6, 1, .9][i], m: i % 2 ? -1 : 1, ph: i * 1.7 }));
    frames.push((t, H) => {
      const r = g.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) return;
      const inn = smooth(clamp((H - r.top) / (H * 1.1))), out = smooth(clamp(r.bottom / (H * .9))), e = inn * out;
      glow.style.setProperty('--e', e.toFixed(3));
      const tt = t / 1000;
      P.forEach(p => { p.el.style.transform = `translateY(${((1 - e) * 55 * p.k).toFixed(2)}%) scaleX(${p.m}) rotate(${(Math.sin(tt * .6 + p.ph) * 1.4 * p.m).toFixed(2)}deg)`; });
    });
  })();

  // ================= visuals from the manifest =================
  const pretty = s => s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const CAT = {
    matchday: T('Matchday', 'Jour de match'), 'coup-d-envoi': T('Kick-off', 'Coup d’envoi'), 'mi-temps': T('Half time', 'Mi-temps'), 'seconde-mi-temps': T('Second half', 'Seconde mi-temps'),
    resultats: T('Full time', 'Résultat'), score: T('Score', 'Score'), compo: T('Line-up', 'Compo'), 'prochain-match': T('Next match', 'Prochain match'), calendrier: T('Fixtures', 'Calendrier'),
    groupe: T('Squad', 'Groupe'), buts: T('Goals', 'Buts'), screens: T('Big screen', 'Écran géant')
  };
  const sm = f => A + f.replace(/([^/]+)$/, 'sm/$1');
  const fig = (e, cap = '') => e.v
    ? `<figure data-src="${A + e.f}"><video src="${A + e.f}" muted loop playsinline preload="none" poster="${A + e.f.replace(/\.mp4$/, '.jpg')}"></video>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`
    : `<figure data-src="${A + e.f}"><img src="${sm(e.f)}" alt="${cap}" loading="lazy" draggable="false" width="${e.w || ''}" height="${e.h || ''}">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

  fetch(A + 'manifest.json').then(r => r.json()).then(M => {
    const list = (g, c) => (M[g] && M[g][c]) || [];

    // ---- GTA: the goals, big, drifting on their own ----
    (() => {
      const gs = $('#gsP'); if (!gs) return;
      const arr = list('gta', 'buts-post'); if (!arr.length) { gs.closest('.gb').style.display = 'none'; return; }
      $('#gbN').textContent = arr.length;
      fillBand(gs, arr.map(e => fig(e, pretty(e.f.split('/').pop().replace(/\.\w+$/, '').replace(/-post$/, '')))).join(''));
      drift(gs, 55);
    })();

    // ---- the 26/27 season (as on the Panam page): the wall of every poster, then the two phones ----
    const posts = k => ['matchday', 'compo', 'coup-d-envoi', 'buts-post', 'mi-temps', 'seconde-mi-temps', 'score', 'resultats', 'prochain-match', 'calendrier']
      .map(c => ((M[k] || {})[c] || []).filter(e => !e.v && e.w && e.h && Math.abs(e.w / e.h - .8) < .02).slice(0, c === 'buts-post' ? 5 : 99));
    const mixIn = qs => { const o = []; for (let i = 0; qs.some(q => q[i]); i++) qs.forEach(q => q[i] && o.push(q[i])); return o; };
    const DOM = mixIn(posts('dom')), THIRD = mixIn(posts('third'));
    // the phones: the club's profile (home and third, in a checkerboard), and the goal stories
    (() => {
      if (!$('#phones')) return;
      const feed = $('#feed'), ig = $('#ig'); let a = 0, b = 0, html = '';
      for (let i = 0; i < 24; i++) { const d = (Math.floor(i / 3) + i % 3) % 2 === 0, e = d ? DOM[a++ % DOM.length] : THIRD[b++ % THIRD.length]; html += `<div class="${d ? 'dom' : 'third'}"><img src="${sm(e.f)}" alt="" loading="lazy" draggable="false"></div>`; }
      feed.innerHTML = html;
      const HL = [['dom', 'matchday', 'Matchday'], ['dom', 'buts-post', T('Goals', 'Buts')], ['third', 'compo', 'Compo'], ['third', 'score', 'Score'], ['dom', 'calendrier', T('Fixtures', 'Calendrier')]];
      $('#hl').innerHTML = HL.map(([k, c, l]) => { const e = ((M[k] || {})[c] || []).find(x => !x.v); return e ? `<div><i><img src="${sm(e.f)}" alt=""></i>${l}</div>` : ''; }).join('');
      const igin = document.createElement('div'); igin.style.willChange = 'transform'; while (ig.firstChild) igin.appendChild(ig.firstChild); ig.appendChild(igin);
      $$('#lg button').forEach(btn => {
        const on = () => { ig.classList.remove('f-dom', 'f-third'); ig.classList.add('f-' + btn.dataset.f); $$('#lg button').forEach(x => x.classList.toggle('on', x === btn)); };
        const off = () => { ig.classList.remove('f-dom', 'f-third'); $$('#lg button').forEach(x => x.classList.remove('on')); };
        btn.addEventListener('pointerenter', on); btn.addEventListener('pointerleave', off); btn.addEventListener('click', () => (btn.classList.contains('on') ? off() : on()));
      });
      const STO = mixIn([(M.dom['buts-story'] || []), (M.third['buts-story'] || []).filter(e => !e.v), (M.third['coup-d-envoi'] || []).filter(e => /story/.test(e.f))]).filter(e => !e.v).slice(0, 14);
      const st = $('#stories'), bars = $('.bars', st), when = $('.who em', st);
      STO.forEach(e => { const d = document.createElement('div'); d.className = 'sl'; d.innerHTML = `<img src="${A + e.f}" alt="" loading="lazy" draggable="false">`; st.insertBefore(d, bars); });
      bars.innerHTML = STO.map(() => '<i><b></b></i>').join('');
      const sls = $$('.sl', st), bs = $$('.bars b', st); let si = 0, sAt = performance.now();
      const showS = i => { si = (i + sls.length) % sls.length; sAt = performance.now(); sls.forEach((x, k) => x.classList.toggle('on', k === si)); bs.forEach((x, k) => (x.style.width = k < si ? '100%' : '0')); when.textContent = (si % 3 + 1) + ' h'; };
      showS(0);
    const sec = $('#phones'), stage = $('#stage3'), PA = $('#phoneA'), PB = $('#phoneB'), PHS = [PA, PB];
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
      const pw = PA.offsetWidth, phh = PA.offsetHeight, k = narrow ? .55 : 1;
      // [x, y, z, rotateY, rotateZ]
      const SOLO = [0, 0, 70, 9, -1];
      const AF = [-.1 * W * k, 0, 90, 14, -2], AB = [-.17 * W * k, -.03 * H, -190, 24, -4];
      const BF = [.1 * W * k, 0, 90, -14, 2], BB = [.17 * W * k, .04 * H, -190, -24, 4];
      const BOFF = [.42 * W, .06 * H, -420, -55, 6];
      const pa = mixv(SOLO, mixv(AF, AB, f), bIn), pb = mixv(BOFF, mixv(BB, BF, f), bIn);
      const arc = Math.sin(Math.PI * clamp(f)) * 70 * bIn;                 // the swap goes around, not through
      pa[2] += f < .5 ? -arc : arc * .3; pb[2] += arc;
      pa[1] += (1 - e) * .6 * H; pa[3] += (1 - e) * -50; pa[4] += (1 - e) * 12;   // picked up from below
      [[PA, pa, 0], [PB, pb, 1.7]].forEach(([el, q, ph]) => {
        const fy = Math.sin(t * .8 + ph) * 7;
        el.style.transform = `translate3d(${(q[0] - pw / 2).toFixed(1)}px,${(q[1] - phh / 2 + fy).toFixed(1)}px,${q[2].toFixed(1)}px) rotateY(${q[3].toFixed(2)}deg) rotateZ(${q[4].toFixed(2)}deg)`;
        $('.shine', el).style.setProperty('--ps', (50 + (q[3] + rot) * 2.2 + mx * 60).toFixed(1) + '%');
      });
      PB.style.opacity = Math.min(1, bIn * 1.6).toFixed(3); PB.style.pointerEvents = bIn > .5 ? '' : 'none';
      stage.style.transform = `rotateX(${(-my * 8 + (1 - e) * 10).toFixed(2)}deg) rotateY(${(mx * 14 + rot).toFixed(2)}deg)`;
      const fh = igin.scrollHeight - ig.clientHeight + 44, q = (Math.sin(now / 8000 - Math.PI / 2) + 1) / 2;
      ys += ((build >= 1 && bIn > .9 ? Math.max(0, fh) * q : 0) - ys) * .04;      // the profile scrolls once the feed is full
      igin.style.transform = `translate3d(0,${(-ys).toFixed(1)}px,0)`;
      const sp = (now - sAt) / 3200; bs[si].style.width = Math.min(100, sp * 100) + '%'; if (sp >= 1) showS(si + 1);
    });
    })();
  }).catch(e => console.warn('manifest', e));

  // ================= every visual opens full screen =================
  (() => {
    const lb = $('#lb'), im = $('img', lb), ct = $('.ct', lb), pics = [];
    const add = s => { if (s && !/\.mp4$/.test(s) && !pics.includes(s)) pics.push(s); return s; };
    let k = 0;
    const collect = () => { pics.length = 0; $$('.h-card, .ev-it, figure[data-src], #fmFrame img').forEach(x => add(x.dataset.src || x.getAttribute('src'))); };
    const show = () => { im.style.opacity = 0; const src = pics[k], n = new Image(); n.onload = () => { im.src = src; im.style.opacity = 1; }; n.src = src; ct.textContent = `${pad2(k + 1)} / ${pad2(pics.length)}`; };
    const open = (src, list) => { if (!src || /\.mp4$/.test(src)) return; if (list && list.length) { pics.length = 0; list.forEach(add); } else collect(); add(src); k = Math.max(0, pics.indexOf(src)); show(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); };
    const close = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
    const step = d => { k = (k + d + pics.length) % pics.length; show(); };
    window.VFXView = open;
    document.addEventListener('click', e => { const f = e.target.closest('figure[data-src]'); if (f && !f.classList.contains('h-card')) open(f.dataset.src); });
    $$('.ev-it, .fm-frame').forEach(x => x.classList.add('zoomable'));
    $('.x', lb).addEventListener('click', close);
    $('.pv', lb).addEventListener('click', e => { e.stopPropagation(); step(-1); });
    $('.nx', lb).addEventListener('click', e => { e.stopPropagation(); step(1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    let sx = null; lb.addEventListener('pointerdown', e => { sx = e.clientX; }); lb.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) step(e.clientX < sx ? 1 : -1); sx = null; });
  })();

  // ================= the other projects, as the collection's cards =================
  (() => {
    const grid = $('#nxGrid'), sec = $('#next'), HERE = 'grenoble';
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
