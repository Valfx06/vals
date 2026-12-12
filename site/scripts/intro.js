/* VAL FX intro (about 5 s, then the choice of screens): a dark, black & white desk setup lit only by its three screens.
   The camera starts behind the chair (out of focus), rises calmly over it, then settles on the three screens and hands over: the visitor moves from screen to screen
   (arrows, drag, wheel, click) and enters one. Left: my Etsy shop (its newest products, read live), centre: the site
   (landing exactly on the home page, as before), right: my socials and contact (the contact page).
   Plays once per visit (tab), can be skipped, and is skipped when the user prefers reduced motion.
   One script tag is enough: it loads three.js and its helpers itself. */
(() => {
  const BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || '/scripts/';
  const ROOT = BASE.replace(/scripts\/$/, '');
  const qs = location.search;
  if (/[?&]introDebug/.test(qs)) addEventListener('error', e => (window.__introErr = window.__introErr || []).push(String(e.error && e.error.stack).slice(0, 600)));
  const FORCE = /[?&]intro=1/.test(qs);
  const VW = () => document.documentElement.clientWidth || window.innerWidth;   // page width without the scrollbar
  const VH = () => document.documentElement.clientHeight || window.innerHeight;
  if (/[?&]intro=0/.test(qs)) return;
  if (!FORCE && (matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  if (!FORCE) {
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    let fromSite = false; try { fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (fromSite && (!nav || nav.type !== 'reload')) return;
    // once per visit: a reload or a second visit in the same tab goes straight to the site
    try { if (sessionStorage.getItem('vfx-intro-seen')) return; sessionStorage.setItem('vfx-intro-seen', '1'); } catch (e) {}
  }
  window.VFX_INTRO_PENDING = true;                   // sound.js keeps its button hidden until the intro ends

  // timeline (seconds)
  // one simple, calm move (the long flight past each screen was too long and too fast): from behind the chair, up over it,
  // then gently back to the view of the three screens, where the visitor chooses
  const END = 5.2;         // the automatic part, then the visitor chooses
  const CHAIR_OFF = 2.7;   // the chair goes while the camera is above it (it is out of view, under the camera)
  const FADE = 0;          // no fade at all: by then the page on screen is the site itself

  // ---------- overlay (shown at once, so the page never flashes) ----------
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;transition:opacity ' + FADE + 's ease';
  const stage = document.createElement('div');
  stage.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .8s ease';
  const skip = document.createElement('button');
  skip.textContent = 'Skip intro';
  skip.style.cssText = 'position:absolute;right:24px;bottom:24px;z-index:3;font:12px "BDO Grotesk",Inter,sans-serif;letter-spacing:-.3px;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:10px 16px;cursor:pointer;backdrop-filter:blur(6px)';
  overlay.append(stage, skip);                          // "skip" only skips the camera flight: it lands on the choice of screens
  // the language, chosen on the way in (lang.js): the intro and the page under it switch in place
  if (window.VFXLangUI) { const lg = window.VFXLangUI({ live: () => !!overlay.isConnected }); lg.style.cssText = 'position:absolute;left:24px;bottom:30px;z-index:3;font-size:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 14px;backdrop-filter:blur(6px)'; overlay.appendChild(lg); }
  const corner = [...overlay.children].filter(e => e !== stage); corner.forEach(e => { e.style.visibility = 'hidden'; });   // (skip, language: with the 3D, after the preloader)
  document.documentElement.appendChild(overlay);
  // keep the page exactly as it will be after the intro (scrollbar included, so nothing shifts at the end): block scrolling instead
  // the page under the intro must stay at its top (its first screen is what the centre display shows): a reload must not
  // bring back where the visitor had scrolled to
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  scrollTo(0, 0);
  const atTop = () => { if (window.scrollY !== 0) { if (window.VFXLenis) window.VFXLenis.scrollTo(0, { immediate: true, force: true }); scrollTo(0, 0); } };
  const block = e => { if (!e.target.closest || !e.target.closest('button')) e.preventDefault(); };
  const blockKeys = e => { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); };
  addEventListener('wheel', block, { passive: false }); addEventListener('touchmove', block, { passive: false }); addEventListener('keydown', blockKeys);
  const unblock = () => { removeEventListener('wheel', block); removeEventListener('touchmove', block); removeEventListener('keydown', blockKeys); };

  let done = false, raf = 0, cleanup = () => {}, pageRestore = () => {};
  function finish(fade = FADE) {
    if (done) return; done = true;
    overlay.style.transition = 'opacity ' + fade + 's ease';
    overlay.style.opacity = '0';
    setTimeout(() => { cancelAnimationFrame(raf); try { cleanup(); } catch (e) {} overlay.remove(); pageRestore(); unblock();
      window.VFX_INTRO_PENDING = false;                 // even when skipped before the 3D was ready: the site's own blocks mount now
      dispatchEvent(new Event('scroll')); dispatchEvent(new Event('resize')); }, fade * 1000 + 30);
  }
  let onSkip = () => finish();
  skip.addEventListener('click', () => onSkip());

  // ---------- the preloader: VAL [a visual] FX, the visuals follow one another in the middle while the number counts to 100 % ----------
  // The number follows what really loads: the 3D's scripts, the desk (by its bytes), the scene itself, and the page's wall of
  // visuals (site3d.js). PRE.min = it always stays that long, PRE.wall = after that the wall is no longer waited for,
  // PRE.max = the 3D is still not ready, straight to the site, PRE.beat = how long each visual stays.
  // At 100 % the visual closes, VAL and FX part like a curtain and the 3D is behind.
  const PRE = { min: 2500, wall: 5000, max: 8000, beat: 340 };
  const SHOTS = [21, 14, 20, 10, 3, 16, 8, 13, 2, 11];                      // (assets/wall/sm: colours that contrast from one to the next)
  const part = { deps: 0, desk: 0, scene: 0 };                              // (each from 0 to 1)
  const pre = document.createElement('div'); pre.setAttribute('aria-hidden', 'true');
  // the letters of the VAL FX logotype (the same as scripts/cards/valfx-*.png), drawn: sharp at any size, there at once.
  // Everything is measured in --u, the logotype's own unit (its letters are 436 high).
  pre.innerHTML = `<style>
      .vpl{--u:min((100vw - 80px)/2919,.078vh);--g:calc(var(--u)*44);position:absolute;inset:0;z-index:5;background:#000;color:#fff;overflow:hidden;display:grid;place-content:center;
        grid-template-columns:calc(var(--u)*1300) calc(var(--u)*696) calc(var(--u)*835);gap:var(--g);align-items:end;transition:background .7s ease .15s;font-family:"BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif}
      .vpl svg{display:block;width:100%;height:calc(var(--u)*436);overflow:hidden;fill:#fff}
      .vpl .w{transition:transform .95s cubic-bezier(.75,0,.2,1)}
      .vpl path{transform:translateY(470px);transition:transform .9s cubic-bezier(.2,.8,.2,1) var(--d)} .vpl.in path{transform:none}
      .vpl .sh{position:relative;height:calc(var(--u)*870);overflow:hidden;clip-path:inset(100% 0 0 0);transition:clip-path .7s cubic-bezier(.7,0,.2,1)} .vpl.on .sh{clip-path:inset(0)}
      .vpl .sh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}
      .vpl .nb{grid-column:3;grid-row:1;align-self:start;justify-self:end;overflow:hidden;font-weight:1000;font-size:calc(var(--u)*210);line-height:.76;letter-spacing:-.045em;padding:.09em .045em 0 .1em;margin-right:-.02em;white-space:nowrap}
      .vpl .nb b{display:block;font-weight:inherit;transform:translateY(115%);transition:transform .7s cubic-bezier(.2,.8,.2,1) .3s} .vpl.in .nb b{transform:none}
      .vpl .v{grid-column:1;grid-row:1} .vpl .sh{grid-column:2;grid-row:1} .vpl .f{grid-column:3;grid-row:1}
      @media (max-aspect-ratio:1/1){.vpl{--u:min((100vw - 40px)/1300,.0325vh);grid-template-columns:calc(var(--u)*835) calc(var(--u)*421)}
        .vpl .v{grid-column:1/3;grid-row:1} .vpl .sh{grid-column:1/3;grid-row:2;height:calc(var(--u)*1400)} .vpl .f{grid-column:1;grid-row:3} .vpl .nb{grid-column:2;grid-row:3;align-self:end;font-size:calc(var(--u)*168);margin-bottom:-.03em}}
      @supports (height:1svh){@media (max-aspect-ratio:1/1){.vpl{--u:min((100vw - 40px)/1300,.0375svh)}}}
      .vpl.out{background:transparent} .vpl.out .sh{clip-path:inset(0 0 100% 0);transition:clip-path .6s cubic-bezier(.7,0,.2,1)}
      .vpl.out .v{transform:translateX(-100vw)} .vpl.out .f{transform:translateX(100vw)}
      .vpl.out .nb b{transform:translateY(-115%);transition:transform .45s cubic-bezier(.7,0,.3,1)}
    </style>
    <div class="w v"><svg viewBox="0 0 1300 436"><path style="--d:0ms" d="M2 0H143L240.5 313L337 0H473L313 436H165Z"/><path style="--d:60ms" fill-rule="evenodd" d="M603 0H750L912 436H771L751 364H597L577 436H440ZM675 114L723 270H626Z"/><path style="--d:120ms" d="M956 0H1090V328H1300V436H956Z"/></svg></div>
    <div class="sh"></div>
    <div class="w f"><svg viewBox="1565 0 835 436"><path style="--d:180ms" d="M1565 0H1897V94H1700V170H1869V258H1700V436H1565Z"/><path style="--d:240ms" d="M1940 0H2089L2165 134L2240 0H2387L2253 209L2400 436H2247L2162 296L2078 436H1926L2076 209Z"/></svg></div>
    <div class="nb"><b>0%</b></div>`;
  pre.className = 'vpl'; overlay.appendChild(pre);
  const preT = performance.now(); let onLoaded = null;
  requestAnimationFrame(() => requestAnimationFrame(() => pre.classList.add('in')));
  {
    const num = pre.querySelector('.nb b'), box = pre.querySelector('.sh'), shots = [];
    let shown = 0, last = preT, txt = -1, turn = 0, at = -1e9;
    // the visuals come one after the other, so that they never hold back the 3D; each is shown once it is decoded
    SHOTS.reduce((p, k) => p.then(() => { if (done || !pre.isConnected || pre.classList.contains('out')) return; const i = new Image(); i.alt = ''; if (k === SHOTS[0] || k === SHOTS[1]) i.fetchPriority = 'high'; i.src = `/assets/wall/sm/w${String(k).padStart(2, '0')}.webp`; return i.decode().then(() => { shots.push(i); }, () => {}); }), Promise.resolve());
    const next = now => {
      if (now - at < PRE.beat || !shots.length || (shots.length < 2 && turn)) return;
      const i = shots[turn % shots.length]; at = now; box.appendChild(i);     // (on top of the one before)
      if (turn++) i.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.12)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: PRE.beat * .85, easing: 'cubic-bezier(.6,0,.1,1)' });
      else { pre.classList.add('on'); at = now + 260; }                        // (the first one: the time the frame takes to open)
    };
    (function tick(now) {
      if (done || !pre.isConnected) return;
      const age = now - preT, wall = window.VFXWallDone ? window.VFXWallDone() : 0, full = onLoaded && (wall >= 1 || age > PRE.wall);
      const real = full ? 1 : Math.min(.97, Math.max(part.deps * .25 + part.desk * .4 + part.scene * .1 + wall * .25, Math.min(.12, age / 5000)));   // (never quite still at the start, never 100 % before it is true)
      const to = Math.min(real, Math.max(0, age - 250) / (PRE.min - 500));      // (and never faster than its shortest time)
      const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
      shown = Math.max(shown, Math.min(to, shown + Math.max((to - shown) * (1 - Math.exp(-dt * 9)), full ? dt * .5 : 0)));
      const n = Math.round(shown * 100); if (n !== txt) num.textContent = (txt = n) + '%';
      if (!full || shown < .88) next(now);                                     // (the last visual stays for the 100 %)
      if (full && shown >= .999 && age > PRE.min - 180) return void setTimeout(() => {       // a beat on 100 %, then the curtain opens on the 3D
        if (done) return;
        corner.forEach(e => { e.style.visibility = ''; }); pre.classList.add('out'); setTimeout(() => pre.remove(), 1050); onLoaded();
      }, 180);
      requestAnimationFrame(tick);
    })(preT);
  }

  // ---------- load three.js + helpers ----------
  const T = '/vendor/three/';
  const deps = ['build/three.min.js', 'examples/js/loaders/GLTFLoader.js', 'examples/js/shaders/CopyShader.js',
    'examples/js/shaders/LuminosityHighPassShader.js', 'examples/js/shaders/GammaCorrectionShader.js', 'examples/js/postprocessing/EffectComposer.js',
    'examples/js/postprocessing/RenderPass.js', 'examples/js/postprocessing/ShaderPass.js',
    'examples/js/postprocessing/UnrealBloomPass.js', 'examples/js/lights/RectAreaLightUniformsLib.js', 'examples/js/geometries/RoundedBoxGeometry.js', 'examples/js/geometries/DecalGeometry.js'];
  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  const have = d => (d === 'build/three.min.js' && window.THREE) || (d.includes('GLTFLoader') && window.THREE && THREE.GLTFLoader);
  // everything the scene needs is asked for at once and before the page's own
  // pictures (the scripts still run one after the other below), the desk included, so that the scene is ready as soon as possible
  deps.forEach(d => { if (have(d)) return; const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.fetchPriority = 'high'; l.href = T + d; document.head.appendChild(l); });
  let deskData = fetch(ROOT + 'models/desk.glb', { priority: 'high' }).then(r => { if (!r.ok) throw new Error('desk.glb ' + r.status); 
    if (!r.body || !r.body.getReader) return r.arrayBuffer();
    const size = 2600128, rd = r.body.getReader(), bits = []; let got = 0;   // (read piece by piece, for the preloader; the size once unpacked)
    return (function next() { return rd.read().then(({ done: end, value }) => { if (!end) { bits.push(value); got += value.length; part.desk = Math.min(1, got / size); return next(); } const all = new Uint8Array(got); let o = 0; bits.forEach(b => { all.set(b, o); o += b.length; }); return all.buffer; }); })(); })
    .then(b => { part.desk = 1; return b; });
  deskData.catch(() => {}).then(() => dispatchEvent(new Event('vfx-intro-loaded')));   // (site3d.js then starts on the page's first visuals)
  const ready = deps.reduce((p, d) => p.then(() => have(d) ? null : load(T + d)).then(() => { part.deps += 1 / deps.length; }), Promise.resolve());

  // never keep a visitor waiting too long: if the scene is not ready by then, go straight to the site
  const timeout = setTimeout(() => finish(.4), PRE.max);
  ready.then(build).catch(finish);

  function build() {
    if (done) return;
    THREE.RectAreaLightUniformsLib.init();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    cleanup = () => { renderer.dispose(); renderer.forceContextLoss(); };   // if the intro ends before its scene is ready (start() replaces it)
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(VW(), VH(), false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .9;
    renderer.physicallyCorrectLights = true;
    const canvas = renderer.domElement;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    stage.append(canvas);

    const scene = new THREE.Scene();
    const DEBUG = /[?&]introDebug/.test(qs);   // preview tool only
    scene.background = null;                               // empty space stays transparent (the overlay behind is black)
    scene.fog = new THREE.FogExp2(0x000000, .045);
    const cam = new THREE.PerspectiveCamera(38, VW() / VH(), .05, 200);
    if (DEBUG) window.__intro = { scene, cam, manual: false };
    // high-precision buffers so the dark gradients do not band
    const rt = new THREE.WebGLRenderTarget(VW(), VH(), { type: THREE.HalfFloatType });
    const composer = new THREE.EffectComposer(renderer, rt);
    composer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    composer.setSize(VW(), VH());
    composer.addPass(new THREE.RenderPass(scene, cam));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(VW(), VH()), .32, .5, .72);
    // the glow too works in high precision, otherwise it shows rings around the screens
    [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical].forEach(t => { t.texture.type = THREE.HalfFloatType; t.dispose(); });
    composer.addPass(bloom);
    // the glow adds light but must not fill the see-through centre display
    Object.assign(bloom.materialCopy, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // final look, in high precision: black & white, a touch of contrast, vignette, moving film grain (also hides banding), back to sRGB
    const grade = new THREE.ShaderPass({
      uniforms: { tDiffuse: { value: null }, time: { value: 0 }, clean: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float time, clean; varying vec2 vUv;
        float rand(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 7.13) * 43758.5453); }
        void main(){
          vec4 src = texture2D(tDiffuse, vUv); vec3 c = src.rgb;
          float l = dot(c, vec3(.2126, .7152, .0722));
          l = pow(max(l, 0.), 1. / 2.2);                       // linear → sRGB
          l = (l - .5) * mix(1.1, 1., clean) + .5;              // contrast
          float v = smoothstep(1.15, .35, length(vUv - .5) * 1.25);
          l *= mix(mix(.35, 1., v), 1., clean);                // vignette
          l += (rand(vUv * 1000.) - .5) * .06 * (1. - clean);   // grain
          l = clamp(l, 0., 1.);
          vec3 shadowTint = vec3(.86, .98, 1.);              // measured on the home page photo
          vec3 lightTint = vec3(1.03, 1.01, .94);
          vec3 col = l * mix(shadowTint, lightTint, smoothstep(.2, .8, l));
          float a = clamp(src.a, 0., 1.);                // the centre display is a hole: the live page shows through
          gl_FragColor = vec4(col * a, a);
        }`,
    });
    composer.addPass(grade);

    // ---------- screen contents ----------
    const vids = [];
    function video(src, at) {
      const v = document.createElement('video');
      Object.assign(v, { src, muted: true, loop: true, playsInline: true, autoplay: true });
      v.addEventListener('loadedmetadata', () => { v.currentTime = v.duration * at; v.playbackRate = 3; }, { once: true });
      v.play().catch(() => {});
      vids.push(v);
      return v;
    }

    // picture fitted inside a screen: 'cover' crops, 'contain' keeps it whole with black bars
    function fit(tex, imgAspect, screenAspect, mode) {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const r = imgAspect / screenAspect;
      if (mode === 'contain' && r < 1) { tex.repeat.set(1 / r, 1); tex.offset.set((1 - 1 / r) / 2, 0); tex.wrapS = THREE.ClampToEdgeWrapping; }
      else if (r < 1) { tex.repeat.set(1, r); tex.offset.set(0, (1 - r) / 2); }
      else { tex.repeat.set(1 / r, 1); tex.offset.set((1 - 1 / r) / 2, 0); }
      return tex;
    }

    // ---------- desk props, modelled here so they look real and carry the VAL FX branding ----------
    const D = 11.35;                                       // desk top height (1 unit ≈ 20 cm)
    const RB = (w, h, d, r) => new THREE.RoundedBoxGeometry(w, h, d, 3, r);
    const logo = new Image();
    logo.src = BASE + 'val-logo.png';
    function printTex(w, h, draw) {                        // canvas texture redrawn once the logo has loaded
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
      const paint = () => { draw(c.getContext('2d'), w, h); tex.needsUpdate = true; };
      paint(); logo.complete ? paint() : logo.addEventListener('load', paint);
      return tex;
    }

    // ---------- the side screens, drawn here: my Etsy shop (left, its newest products) and my socials (right) ----------
    const FONT = '"BDO Grotesk Variable","BDO Grotesk",Inter,Arial,sans-serif';
    const SHOP = { url: 'https://www.etsy.com/fr/shop/ValfxStudio', items: [] };
    const SOCIALS = [['Instagram', '@_val_fx'], ['LinkedIn', 'Valentin Michaut'], ['YouTube', 'Interview']];   // (links on the contact page)
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const coverImg = (g, im, x, y, w, h) => { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); };
    const wrap = (g, text, maxW) => { const out = []; let line = ''; text.split(/\s+/).forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); if (line) out.push(line); return out; };
    function panel(draw) {                                 // one canvas, one texture per screen it is shown on
      const c = document.createElement('canvas'); c.width = 1600; c.height = 1000;
      const texs = [];
      const pn = { redraw() { const g = c.getContext('2d'); g.save(); draw(g, c.width, c.height); g.restore(); texs.forEach(t => { t.needsUpdate = true; }); },
        tex(aspect) { const t = fit(new THREE.CanvasTexture(c), 1.6, aspect, 'cover'); texs.push(t); return t; } };
      pn.redraw(); logo.complete ? pn.redraw() : logo.addEventListener('load', () => pn.redraw());
      if (document.fonts) document.fonts.ready.then(() => pn.redraw());
      return pn;
    }
    function top(g, w, label) {
      g.fillStyle = '#060606'; g.fillRect(0, 0, w, 1000);
      g.translate(110, 40); g.scale((w - 220) / w, .92);                  // safe area: nothing important near the edges
      if (logo.complete && logo.naturalWidth) g.drawImage(logo, 70, 60, 64, 64 * logo.naturalHeight / logo.naturalWidth);
      g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `600 30px ${FONT}`; g.fillText('VALFX STUDIO', 160, 92);
      g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(label, w - 70, 92); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(70, 160, w - 140, 2);
    }
    const shopImgs = {};
    const shop = panel((g, w) => {
      top(g, w, '(01) SHOP — ETSY');
      const items = SHOP.items.slice(0, 3);
      g.textBaseline = 'alphabetic';
      if (!items.length) {
        g.fillStyle = '#fff'; g.font = `1000 230px ${FONT}`; g.fillText('SHOP', 64, 600);
        g.font = `500 44px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('Templates & sports visuals, on Etsy', 72, 700);
        return;
      }
      if (items.length === 1) {                            // one product: big picture, name, price, the way in
        const it = items[0], im = shopImgs[it.img], [name, ...rest] = it.title.split('|').map(t => t.trim());
        g.save(); rr(g, 70, 210, 760, 720, 20); g.clip(); g.fillStyle = '#141414'; g.fillRect(70, 210, 760, 720); if (im) coverImg(g, im, 70, 210, 760, 720); g.restore();
        const x = 900; let y = 250;
        g.fillStyle = '#fff'; rr(g, x, y, 132, 54, 27); g.fill(); g.fillStyle = '#000'; g.font = `600 26px ${FONT}`; g.textBaseline = 'middle'; g.fillText('NEW', x + 36, y + 28);
        g.textBaseline = 'alphabetic'; y += 150; g.fillStyle = '#fff'; g.font = `1000 76px ${FONT}`;
        wrap(g, name.toUpperCase(), w - x - 70).slice(0, 4).forEach(l => { g.fillText(l, x, y); y += 72; });
        if (rest.length) { g.font = `500 34px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(rest.join(' · '), x, y + 6); y += 50; }
        g.font = `1000 64px ${FONT}`; g.fillStyle = '#fff'; g.fillText(it.price, x, y + 70);
        g.strokeStyle = '#fff'; g.lineWidth = 3; rr(g, x, 820, 420, 84, 42); g.stroke(); g.font = `600 32px ${FONT}`; g.textBaseline = 'middle'; g.fillText('Shop on Etsy  ↗', x + 44, 863);
        return;
      }
      const n = items.length, gap = 30, cw = (w - 140 - gap * (n - 1)) / n;   // a few products side by side
      items.forEach((it, i) => {
        const x = 70 + i * (cw + gap), im = shopImgs[it.img];
        g.save(); rr(g, x, 210, cw, 540, 18); g.clip(); g.fillStyle = '#141414'; g.fillRect(x, 210, cw, 540); if (im) coverImg(g, im, x, 210, cw, 540); g.restore();
        g.fillStyle = '#fff'; g.font = `700 38px ${FONT}`; g.textBaseline = 'alphabetic';
        wrap(g, it.title.split('|')[0].trim().toUpperCase(), cw).slice(0, 2).forEach((l, k) => g.fillText(l, x, 815 + k * 42));
        g.font = `500 34px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.65)'; g.fillText(it.price, x, 930);
        if (i === 0) { g.fillStyle = '#fff'; rr(g, x + 20, 230, 112, 46, 23); g.fill(); g.fillStyle = '#000'; g.font = `600 22px ${FONT}`; g.textBaseline = 'middle'; g.fillText('NEW', x + 50, 254); }
      });
    });
    // the shop's newest products (local relay of its public feed; a new product shows up by itself)
    fetch(ROOT + 'etsy.json').then(r => r.json()).then(d => {
      if (d && d.shop) SHOP.url = d.shop;
      SHOP.items = (d && d.items) || []; shop.redraw();
      if (sides[0]) fillEtsy(sides[0].el);                 // the products arrived after the page was drawn
      SHOP.items.slice(0, 3).forEach(it => { if (!it.img) return; const im = new Image(); im.onload = () => { shopImgs[it.img] = im; shop.redraw(); }; im.src = ROOT + 'etsy-img?u=' + encodeURIComponent(it.img); });
    }).catch(() => {});
    const socials = panel((g, w) => {
      top(g, w, '(03) SOCIALS & CONTACT');
      g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.font = `1000 150px ${FONT}`;
      g.fillText("LET'S", 64, 340); g.fillText('CONNECT', 64, 480);
      let y = 545;
      SOCIALS.forEach(([n, h]) => {
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(70, y, w - 140, 2);
        g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `600 40px ${FONT}`; g.fillText(n, 70, y + 42);
        g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = `500 36px ${FONT}`; g.fillText(h + '   ↗', w - 70, y + 42); g.textAlign = 'left';
        y += 84;
      });
    });

    // mechanical keyboard: aluminium case + sculpted keycaps
    function keyboard() {
      const g = new THREE.Group(), U = .095, GAP = .013;
      const caseMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: .75, roughness: .32, dithering: true });
      const capMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: .6, dithering: true });
      const accent = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: .5, dithering: true });
      const rows = [   // widths in key units, negative = gap
        [1, -.5, 1, 1, 1, 1, -.25, 1, 1, 1, 1, -.25, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
        [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
        [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
        [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
        [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
      ];
      const cache = {};
      const W = 15 * U;
      const base = new THREE.Mesh(RB(W + .09, .075, rows.length * U + .1, .028), caseMat);
      base.position.y = .0375; g.add(base);
      rows.forEach((row, r) => {
        let x = -W / 2;
        const z = (r - (rows.length - 1) / 2) * U;
        row.forEach((w, i) => {
          if (w < 0) { x -= w * U; return; }
          const key = cache[w] || (cache[w] = RB(w * U - GAP, .05, U - GAP, .012));
          const special = (r === 0 && i === 0) || (r === 3 && i === row.length - 1);   // Esc and Enter
          const m = new THREE.Mesh(key, special ? accent : capMat);
          m.position.set(x + w * U / 2, .075 + .025 + (rows.length - 1 - r) * .004, z);
          m.rotation.x = (r - 2.5) * .035;                 // sculpted rows
          g.add(m);
          x += w * U;
        });
      });
      g.position.set(-.55, D, 1.85);
      g.rotation.x = .06;
      return g;
    }

    // mouse: smooth ergonomic shell, flat underside, scroll wheel
    function mouse() {
      const g = new THREE.Group();
      const geo = new THREE.SphereGeometry(1, 72, 48), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const hump = 1 + .35 * Math.max(0, z);             // higher towards the palm (back of the mouse)
        p.setXYZ(i, x * .155 * (1 - .12 * Math.max(0, -z)), Math.max(y * .085 * hump, -.004), z * .245);
      }
      geo.computeVertexNormals();
      const shell = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x0d0d0d, roughness: .38, clearcoat: .7, clearcoatRoughness: .25, dithering: true }));
      shell.position.y = .004; g.add(shell);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .03, 32), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: .6, roughness: .35 }));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(0, .088, -.11); g.add(wheel);
      const split = new THREE.Mesh(new THREE.BoxGeometry(.004, .01, .17), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      split.position.set(0, .09, -.13); split.rotation.x = -.18; g.add(split);
      g.position.set(1.05, D, 1.8);
      g.rotation.y = -.12;
      return g;
    }

    // PC tower: black case, tinted glass side, glowing fans inside
    const fans = [];
    function tower() {
      const g = new THREE.Group(), w = .95, h = 2.15, d = 2.0;
      const metal = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: .6, roughness: .38, dithering: true });
      // open frame: solid panels everywhere except the glass side, so the inside shows
      const T = .045;
      [[T, h, d, -w / 2 + T / 2, h / 2, 0], [w, T, d, 0, h - T / 2, 0], [w, T, d, 0, T / 2, 0], [w, h, T, 0, h / 2, d / 2 - T / 2], [w, h, T, 0, h / 2, -d / 2 + T / 2]]
        .forEach(([a, b, c, x, y, z]) => { const p = new THREE.Mesh(RB(a, b, c, .018), metal); p.position.set(x, y, z); g.add(p); });
      // graphics card + motherboard
      const gpu = new THREE.Mesh(RB(.5, .16, 1.15, .02), new THREE.MeshStandardMaterial({ color: 0x2b2b2b, metalness: .7, roughness: .3 }));
      gpu.position.set(.05, h * .42, -.15); g.add(gpu);
      const board = new THREE.Mesh(new THREE.BoxGeometry(.02, 1.5, 1.4), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .7 }));
      board.position.set(-.38, h * .55, -.2); g.add(board);
      // three intake fans facing the glass + CPU cooler ring
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .5 });
      [[h * .78, .62], [h * .5, .62], [h * .22, .62], [h * .68, -.35]].forEach(([y, z], i) => {
        const fan = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.TorusGeometry(i === 3 ? .17 : .23, .014, 12, 64), ringMat);
        fan.add(ring);
        const blades = new THREE.Group();
        for (let b = 0; b < 7; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(.012, .19, .07), bladeMat);
          blade.position.y = .1; blade.rotation.y = .5;
          const arm = new THREE.Group(); arm.rotation.x = b / 7 * Math.PI * 2; arm.add(blade); blades.add(arm);
        }
        blades.rotation.y = Math.PI / 2; fan.add(blades); fans.push(blades);
        fan.rotation.y = Math.PI / 2;                       // facing the glass side
        fan.position.set(.2, y, z);
        g.add(fan);
      });
      const glow = new THREE.PointLight(0xffffff, 1.6, 2.2, 2); glow.position.set(.1, h * .5, .2); g.add(glow);
      // tinted glass side panel
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(d - .14, h - .14), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: .04, metalness: 0, transparent: true, opacity: .35, clearcoat: 1, clearcoatRoughness: .02 }));
      glass.rotation.y = Math.PI / 2; glass.position.set(w / 2 + .002, h / 2, 0); g.add(glass);
      g.position.set(-7.7, D, 3.6);
      g.rotation.y = -.75;                                 // glass side turned towards the room
      return g;
    }

    // VAL FX insulated bottle: matte black with the logo printed on it, brushed steel cap
    function bottle() {
      const g = new THREE.Group();
      const prof = [[0, 0], [.14, 0], [.165, .025], [.17, .06], [.17, .86], [.162, .93], [.13, .99], [.108, 1.02], [.108, 1.05], [0, 1.05]].map(([x, y]) => new THREE.Vector2(x, y));
      const label = printTex(1024, 1024, (c, w, h) => {
        c.fillStyle = '#0c0c0c'; c.fillRect(0, 0, w, h);
        [.25, .75].forEach(u => {                         // printed on both sides, so it always reads from the camera
          if (logo.complete && logo.naturalWidth) { const lw = 170, lh = lw * logo.naturalHeight / logo.naturalWidth; c.globalAlpha = .92; c.drawImage(logo, w * u - lw / 2, h * .3, lw, lh); c.globalAlpha = 1; }
          c.save(); c.translate(w * u, h * .66); c.rotate(-Math.PI / 2);
          c.fillStyle = 'rgba(235,235,235,.9)'; c.font = '700 120px "BDO Grotesk", Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('VAL FX', -60, 0); c.restore();
        });
      });
      const lathe = new THREE.LatheGeometry(prof, 96), lp = lathe.attributes.position, luv = lathe.attributes.uv;
      for (let i = 0; i < luv.count; i++) luv.setY(i, lp.getY(i) / 1.05);   // print follows the height, not the outline
      const body = new THREE.Mesh(lathe, new THREE.MeshStandardMaterial({ map: label, emissiveMap: label, emissive: 0x6a6a6a, roughness: .72, metalness: .1, dithering: true })   /* print catches the screen light */);
      g.add(body);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.112, .118, .17, 64), new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: .9, roughness: .28 }));
      cap.position.y = 1.135; g.add(cap);
      const loop = new THREE.Mesh(new THREE.TorusGeometry(.06, .014, 12, 32), cap.material);
      loop.position.set(0, 1.23, 0); g.add(loop);
      g.position.set(5.0, D, 2.55);
      g.rotation.y = Math.PI * 1.5 - .5;                    // logo towards the camera
      return g;
    }

    // mouse pad printed with the logo and VAL FX
    const padTex = printTex(2048, 1024, (c, w, h) => {
      c.fillStyle = '#121212'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }   // cloth texture
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.setLineDash([14, 10]); c.strokeRect(18, 18, w - 36, h - 36);  // stitched edge
      c.setLineDash([]);
      c.fillStyle = 'rgba(240,240,240,.85)'; c.font = '800 150px "BDO Grotesk", Inter, Arial, sans-serif'; c.textBaseline = 'alphabetic';
      c.fillText('VAL FX', 90, h - 90);
      if (logo.complete && logo.naturalWidth) { const lw = 230, lh = lw * logo.naturalHeight / logo.naturalWidth; c.globalAlpha = .85; c.drawImage(logo, w - lw - 110, h - lh - 95, lw, lh); c.globalAlpha = 1; }
    });
    // the pad sits exactly on the desk top: draw it slightly in front so the desk never shows through as white streaks
    const padMat = new THREE.MeshStandardMaterial({ map: padTex, roughness: .95, dithering: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });

    let centre = null, leftScreen = null, rightScreen = null, origCentre = null, origLeft = null, origRight = null, sizeCentre = () => {};
    const pickables = [[], [], []];
    const chairParts = [], sideDisplays = [[], [], []];   // the chair (hidden for the choice), the side screens' display surfaces
    let holeMat = null;                      // what the mouse can point at: left screen, centre screen, right screen
    const origSide = [];   // original bezels, side screens and TV: hidden when the side monitors move in
    const screens = [];
    const desk0 = deskData; deskData = null;   // (fetched at the start, with the scripts)
    desk0.then(buf => new THREE.GLTFLoader().parse(buf, ROOT + 'models/', gltf => {
      if (done) return;   // too late: the visitor is already on the site
      const desk = gltf.scene;
      scene.add(desk);
      desk.updateMatrixWorld(true);
      desk.traverse(o => {
        if (!o.isMesh) return;
        const name = o.material.name || '';
        const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3());
        const width = Math.hypot(size.x, size.z), aspect = width / size.y;
        const normal = new THREE.Vector3(0, 0, 1);
        if (o.geometry.attributes.normal) normal.fromBufferAttribute(o.geometry.attributes.normal, 0).transformDirection(o.matrixWorld);
        if (normal.z < 0) normal.negate();
        const info = { box, centre: box.getCenter(new THREE.Vector3()), width, height: size.y, normal };
        if (name === '1PIC-0') {
          o.material = new THREE.MeshBasicMaterial({ color: 0x000000 });   // replaced by a monitor shaped like the window (below)
          origCentre = info; screens.push(info);
        } else if (name === '3PIC-0' || name === '4PIC-0') {
          const tex = (name === '3PIC-0' ? shop : socials).tex(aspect);
          o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(.85, .85, .85), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });   // drawn in front of the bezel: clean edges
          if (name === '3PIC-0') leftScreen = origLeft = info; else rightScreen = origRight = info;
          pickables[name === '3PIC-0' ? 0 : 2].push(o); sideDisplays[name === '3PIC-0' ? 0 : 2].push(o);
          screens.push(info); origSide.push(o);
        } else if (/^(1KB-BASE|1KEYS|2KB|MOUSE|1COMP-CASE|COMP-BACK|COMP-FRONT|COMP-SIDE|ON-OFF|BOTTLE|MYBOTTLE)-0$/.test(name)) {
          o.visible = false;                                // replaced by the props above
        } else if (name === 'MAT-0') {
          o.material = padMat;
        } else if (name === '2PIC-0') {
          o.material = new THREE.MeshBasicMaterial({ color: 0x020202 });   // TV off
          origSide.push(o);
        } else if (name === '1CARPET-0') {
          o.material = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: .95 });                  // dark floor
        } else {
          if (name === 'SCREEN-0') origSide.push(o);
          const m = o.material;                    // everything else: matte, no studio reflections
          m.envMap = null; m.envMapIntensity = 0;
          m.roughness = Math.max(m.roughness ?? .8, .55);
          m.dithering = true;
          if (/CHAIR/.test(name)) { m.color && m.color.setScalar(.16); m.roughness = .7; }   // the chair back: the dark foreground the camera rises over
          if (m.color) m.color.multiplyScalar(.75);
          m.needsUpdate = true;
        }
      });
      const chair = []; desk.traverse(o => { if (o.isMesh && /CHAIR/.test(o.material.name)) chair.push(o); });
      if (chair.length) {
        const b = new THREE.Box3(); chair.forEach(o => b.expandByObject(o));
        const pivot = new THREE.Group(); pivot.position.copy(b.getCenter(new THREE.Vector3())); scene.add(pivot); chairParts.push(pivot);
        chair.forEach(o => pivot.attach(o));
        pivot.rotation.y = Math.PI / 4;                  // seat towards the desk, back towards the camera
        pivot.position.x = .15; pivot.position.z = 6.4;
        pivot.updateMatrixWorld(true);
        // VAL logo embroidered in white on the back of the chair, following its curve
        const hit = new THREE.Raycaster(new THREE.Vector3(.15, 12.75, 16), new THREE.Vector3(0, 0, -1)).intersectObjects(chair, false)[0];
        if (hit) {
          const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
          const aim = new THREE.Object3D(); aim.position.copy(hit.point); aim.lookAt(hit.point.clone().add(n));
          const stitch = printTex(512, 474, (c, w, h) => {
            c.clearRect(0, 0, w, h);
            if (!(logo.complete && logo.naturalWidth)) return;
            c.drawImage(logo, 0, 0, w, h);
            const img = c.getImageData(0, 0, w, h), px = img.data;         // the logo background is almost (not fully) transparent: drop that haze
            for (let i = 0; i < px.length; i += 4) {
              const a = Math.max(0, Math.min(255, (px[i + 3] - 40) * 1.3));
              const y = (i / 4 / w) | 0, x = (i / 4) % w;
              const thread = 232 + 18 * Math.sin((x + y * .6) * .9);   // fine satin-stitch sheen
              px[i] = px[i + 1] = px[i + 2] = thread; px[i + 3] = a;
            }
            c.putImageData(img, 0, 0);
          });
          const geo = new THREE.DecalGeometry(hit.object, hit.point, aim.rotation, new THREE.Vector3(.5, .5 * 474 / 512, .8));
          const emb = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: stitch, transparent: true, alphaTest: .35, depthWrite: false, roughness: .8, emissive: 0xffffff, emissiveMap: stitch, emissiveIntensity: .12, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
          scene.add(emb); chairParts.push(emb);
        }
      }
      scene.add(keyboard(), mouse(), tower(), bottle());
      // centre monitor shaped like the visitor's window, so the whole home page fits on it, uncropped, at any size
      const mon = new THREE.Group(); scene.add(mon);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .05), new THREE.MeshStandardMaterial({ color: 0x0c0c0c, metalness: .5, roughness: .4, dithering: true }));
      // the display punches a transparent hole (still hiding whatever is behind it, and hidden by whatever is in front)
      const display = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }', blending: THREE.NoBlending, toneMapped: false }));
      display.position.z = .027; mon.add(bezel, display); holeMat = display.material;
      const oc = origCentre ? origCentre.centre : new THREE.Vector3(0, 12.53, .22);
      // stands (used when the original side monitors are swapped out) and two side monitors that sit right next to the centre one
      const standMat = new THREE.MeshStandardMaterial({ color: 0x141414, metalness: .6, roughness: .35, dithering: true });
      function stand(g) {
        const neck = new THREE.Mesh(new THREE.BoxGeometry(.14, 1, .07), standMat), foot = new THREE.Mesh(new THREE.BoxGeometry(.95, .035, .5), standMat);
        g.add(neck, foot); return (bottom, y) => { neck.scale.y = Math.max(.01, bottom - D); neck.position.set(0, (bottom + D) / 2 - y, -.07); foot.position.set(0, D + .0175 - y, .02); };
      }
      const centreStand = stand(mon);
      const ANG = .46;                                  // side monitors: shaped like the visitor's window too (see sizeCentre), angled towards the chair
      pickables[1].push(bezel, display);
      const side = [shop, socials].map((pn, i) => {
        const g = new THREE.Group(); g.visible = false; scene.add(g);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .05), bezel.material);
        const disp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: pn.tex(1.6), toneMapped: false, color: new THREE.Color(.85, .85, .85) }));
        disp.position.z = .027; g.add(frame, disp); pickables[i === 0 ? 0 : 2].push(frame, disp); sideDisplays[i === 0 ? 0 : 2].push(disp);
        const l = new THREE.RectAreaLight(0xffffff, 5, 3.2, 2); l.position.z = .05; l.lookAt(0, 0, 5); g.add(l);
        return { g, frame, disp, light: l, place: stand(g), sign: i === 0 ? -1 : 1 };
      });
      sizeCentre = A => {
        let w, h;
        if (A >= 1.3) { w = 3.7; h = w / A; }            // landscape windows: as wide as the old screen
        else { h = 2.5; w = h * A; }                      // portrait windows: a vertical monitor
        const y = Math.max(oc.y, D + h / 2 + .22);       // never sinks into the desk
        mon.position.set(oc.x, y, oc.z + .14);
        bezel.scale.set(w + .07, h + .07, 1);
        display.scale.set(w, h, 1);
        centre = { centre: new THREE.Vector3(oc.x, y, oc.z + .14 + .027), width: w, height: h, mesh: display };
        // the side monitors are ours too (the desk's own ones have a fixed shape), right against the centre one
        const close = true;
        let SW, SH;
        if (A >= 1.3) { SW = 3.2; SH = SW / A; } else { SH = 2.2; SW = SH * A; }   // the page they show fills them, at any window shape
        origSide.forEach(o => { o.visible = !close; });
        centreStand(close ? y - h / 2 : y, y); mon.children.slice(2).forEach(c => { c.visible = close; });
        leftScreen = origLeft; rightScreen = origRight;
        side.forEach(s => {
          s.g.visible = close;
          if (!close) return;
          s.frame.scale.set(SW + .07, SH + .07, 1); s.disp.scale.set(SW, SH, 1); s.light.width = SW; s.light.height = SH;
          const inner = new THREE.Vector3(s.sign * (w / 2 + .035 + .16), 0, oc.z + .1);
          const dir = new THREE.Vector3(s.sign * Math.cos(ANG), 0, Math.sin(ANG));
          const c = inner.addScaledVector(dir, SW / 2 + .035), sy = D + SH / 2 + .35;
          s.g.position.set(c.x, sy, c.z); s.g.rotation.y = -s.sign * ANG;
          s.place(sy - SH / 2, sy);
          const n = new THREE.Vector3(Math.sin(-s.sign * ANG), 0, Math.cos(-s.sign * ANG));
          const info = { centre: new THREE.Vector3(c.x, sy, c.z).addScaledVector(n, .027), width: SW, height: SH, normal: n };   // the display's own surface
          if (s.sign < 0) leftScreen = info; else rightScreen = info;
        });
      };
      sizeCentre(cam.aspect);
      // a faint light from the room behind the camera, just enough to read the chair back as a silhouette
      const back = new THREE.DirectionalLight(0xffffff, .35); back.position.set(0, 15, 20); back.target.position.set(0, 11, 6); scene.add(back, back.target);
      // the screens are the only light in the room: soft panel lights the size of each screen
      screens.forEach((s, i) => {
        const l = new THREE.RectAreaLight(0xffffff, i === 0 ? 7 : 5, s.width, s.height);
        l.position.copy(s.centre).addScaledVector(s.normal, .02);
        l.lookAt(s.centre.clone().addScaledVector(s.normal, 5));
        scene.add(l);
        const spill = new THREE.PointLight(0xffffff, i === 0 ? 3.5 : 2.5, 7, 2);   // a little spill on the desk and keyboard
        spill.position.copy(s.centre).addScaledVector(s.normal, 1.1).add(new THREE.Vector3(0, -.5, 0));
        scene.add(spill);
      });
      clearTimeout(timeout);
      try { if (!/[?&]introAt=/.test(qs)) frame(0); } catch (e) {}          // its first picture is drawn now, behind the preloader: no hitch when it starts
      part.scene = 1; onLoaded = start;
    }, finish)).catch(finish);

    // ---------- camera ----------
    const C = () => centre ? centre.centre : new THREE.Vector3(0, 12.53, .22);
    const L = () => leftScreen ? leftScreen.centre : new THREE.Vector3(-3.62, 12.53, 1.08);
    // where the camera ends: the home page (not the whole ultra-wide screen) fills the window, nothing cut
    function region() {                                    // the page rectangle = the whole centre display (it has the window's shape)
      const w = centre ? centre.width : 3.7, h = centre ? centre.height : 3.7 / cam.aspect;
      return { w, h, sw: w, sh: h };
    }
    const fillDist = () => (region().h / 2) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    function endPos() { return C().clone().add(new THREE.Vector3(0, 0, fillDist())); }
    // Camera keyframes: [time (s), position, look-at, speed factor at that key (1 = natural, < 1 = lingers)].
    // Positions and targets are joined by a time-based Hermite spline, so speed never jumps: no jolts, no cuts.
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    function timeline() {
      const c = C(), l = L(), r = info(2).centre;
      return [
        [0,    V(0, 12.45, 11.6),   c.clone().add(V(0, -.55, 0)), 0],    // behind the chair back, out of focus
        [2.7,  V(0, 14.7, 9.4),     c.clone().add(V(0, -.6, 0)), .6],    // slowly up and over it: the chair passes under the camera
        [END,  overview().p, overview().l, 0],                                          // gently back to the three screens, the chair gone: the visitor's turn
      ];
    }
    function hermite(keys, field, t) {
      let i = 0;
      while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
      const [t0] = keys[i], [t1] = keys[i + 1], h = t1 - t0, s = Math.min(1, Math.max(0, (t - t0) / h));
      const tangent = j => {                                  // velocity at key j (units per second)
        if (j === 0 || j === keys.length - 1) return V(0, 0, 0);
        return keys[j + 1][field].clone().sub(keys[j - 1][field]).divideScalar(keys[j + 1][0] - keys[j - 1][0]).multiplyScalar(keys[j][3]);
      };
      const s2 = s * s, s3 = s2 * s;
      return keys[i][field].clone().multiplyScalar(2 * s3 - 3 * s2 + 1)
        .add(tangent(i).multiplyScalar(h * (s3 - 2 * s2 + s)))
        .add(keys[i + 1][field].clone().multiplyScalar(-2 * s3 + 3 * s2))
        .add(tangent(i + 1).multiplyScalar(h * (s3 - s2)));
    }
    const smooth = t => t * t * (3 - 2 * t);

    let keys = null;
    // the window can change size while the page loads (its scrollbar appears, the browser settles): checked every frame,
    // and the 3D view, the screens and the pages shown in them all follow, so they always have the window's exact shape
    let lastW = 0, lastH = 0;
    function syncSize() {
      const W = VW(), H = VH();
      if (W === lastW && H === lastH) return;
      lastW = W; lastH = H;
      renderer.setSize(W, H, false); composer.setSize(W, H);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      if (holder) { holder.style.width = W + 'px'; holder.style.height = H + 'px'; }
      sides.forEach(sd => {
        if (!sd) return;
        sd.h.style.width = W + 'px'; sd.h.style.height = H + 'px';
        if (sd.el.tagName === 'IFRAME') { sd.el.style.width = W + 'px'; sd.el.style.height = H + 'px'; } else fillEtsy(sd.el);
      });
    }
    const fitAspect = () => { syncSize(); if (!keys || frame.aspect !== cam.aspect) { sizeCentre(cam.aspect); keys = timeline(); frame.aspect = cam.aspect; } };
    function frame(t) {
      if (DEBUG && window.__intro.manual) { composer.render(); return; }
      fitAspect();
      const tt = Math.min(Math.max(t, 0), END);
      cam.position.copy(hermite(keys, 1, tt));
      const look = hermite(keys, 2, tt);
      cam.lookAt(look);
      pose.p.copy(cam.position); pose.l.copy(look); pose.v.set(0, 0, 0); pose.w.set(0, 0, 0);
      draw(t, 0);
    }
    // t: time since the start (for the opening blur), k: 0..1 landing in the centre screen (glow, grain and vignette go)
    function draw(t, k) {
      syncSize(); atTop();
      // out of focus behind the chair, sharpening slowly as the camera rises
      const r = Math.min(1, t / 2.4);
      canvas.style.filter = r < 1 ? `blur(${(12 * Math.pow(1 - r, 1.5)).toFixed(2)}px)` : '';
      if (holder) holder.style.filter = canvas.style.filter;
      grade.uniforms.time.value = performance.now() / 1000 % 100;
      fans.forEach(f => { f.rotation.x += .06; });
      bloom.strength = .32 * (1 - k);
      grade.uniforms.clean.value = k;
      composer.render();
      if (!domOn) pageOn();
      if (copyDirty && performance.now() - lastBuild > 250) buildCopy();
      syncCopy(); placePage(); placeSides();
    }

    // ---------- the choice: pulled back on the three screens, the visitor moves between them and enters one ----------
    const tanV = () => Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), tanH = () => tanV() * cam.aspect;
    const info = i => i === 0 ? (leftScreen && leftScreen.normal ? leftScreen : { centre: L(), width: 3.2, height: 2, normal: V(.44, 0, .9).normalize() })
      : i === 2 ? (rightScreen && rightScreen.normal ? rightScreen : { centre: V(-L().x, L().y, L().z), width: 3.2, height: 2, normal: V(-.44, 0, .9).normalize() })
      : { centre: C(), width: region().w, height: region().h, normal: V(0, 0, 1) };
    function overview() {                                  // far enough to see the three screens (on a phone: as much as fits)
      const l = info(0).centre, r = info(2).centre, c = C();
      const mx = (l.x + r.x) / 2, mz = (l.z + r.z + c.z) / 3;
      const half = Math.abs(r.x - l.x) / 2 + Math.max(info(0).width, info(2).width) * .62;
      const d = Math.min(18, Math.max(half / tanH(), 2.4 / tanV()) * 1.14);
      return { p: V(mx, c.y + .5, mz + d), l: V(mx, c.y - .12, mz) };
    }
    function focusPose(i) {                                // on one screen, the others still in view
      const o = overview(), s = info(i);
      const d = Math.max(s.height / (2 * .5 * tanV()), s.width / (2 * .6 * tanH()));
      const front = s.centre.clone().addScaledVector(s.normal, d);
      return { p: o.p.clone().lerp(front, i === 1 ? .1 : .72), l: o.l.clone().lerp(s.centre, i === 1 ? .5 : .9) };
    }
    function fillPose(i) {                                 // the page shown in the screen fills the window, exactly
      if (i === 1) return { p: endPos(), l: C().clone() };
      if (sides[i] && sides[i].ready) { const q = sideRect(i), d = q.rh / (2 * tanV()); return { p: q.c.clone().addScaledVector(q.s.normal, d), l: q.c.clone() }; }
      const s = info(i), d = Math.min(s.height / (2 * tanV()), s.width / (2 * tanH())) * .985;
      return { p: s.centre.clone().addScaledVector(s.normal, d), l: s.centre.clone() };
    }
    const pose = { p: V(0, 0, 0), l: V(0, 0, 0), v: V(0, 0, 0), w: V(0, 0, 0) };
    let mode = 'auto', focus = 1, hover = -1, chooseT = 0;
    const NAMES = [['01', 'Shop', 'Etsy store ↗'], ['02', 'Portfolio', 'Enter the site'], ['03', 'Socials', '& contact']];
    const touch = matchMedia('(hover: none)').matches;
    const ui = document.createElement('div');
    ui.style.cssText = `position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .9s ease;color:#fff;font-family:${FONT};letter-spacing:-.02em`;
    const labels = NAMES.map(([n, name, sub]) => {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:0;top:0;text-align:center;white-space:nowrap;transition:opacity .45s ease;will-change:transform;text-shadow:0 2px 18px rgba(0,0,0,.8)';
      d.innerHTML = `<div style="font-size:11px;opacity:.6;margin-bottom:6px">(${n})</div><div style="font-weight:1000;text-transform:uppercase;font-size:clamp(22px,2.6vw,40px);line-height:.9;letter-spacing:-.05em">${name}</div><div style="font-size:12px;opacity:.7;margin-top:8px">${sub}</div>`;
      ui.appendChild(d); return d;
    });
    const arrowCss = 'position:absolute;top:50%;width:52px;height:52px;margin-top:-26px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.35);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font:400 22px/50px Inter,sans-serif;text-align:center;cursor:pointer;pointer-events:auto;transition:opacity .3s ease,background .3s ease';
    const prevB = document.createElement('button'), nextB = document.createElement('button');
    prevB.textContent = '←'; nextB.textContent = '→'; prevB.setAttribute('aria-label', 'Previous screen'); nextB.setAttribute('aria-label', 'Next screen');
    prevB.style.cssText = arrowCss + ';left:24px'; nextB.style.cssText = arrowCss + ';right:24px';
    const hint = document.createElement('div');
    hint.style.cssText = 'position:absolute;left:50%;bottom:' + (VW() < 700 ? '96px' : '28px') + ';transform:translateX(-50%);font-size:12px;opacity:.75;white-space:nowrap';
    hint.textContent = touch ? 'Swipe to move · Tap a screen to enter' : 'Move with ← →, drag or scroll · Click a screen to enter';
    ui.append(prevB, nextB, hint);
    overlay.appendChild(ui);
    const setFocus = i => { i = Math.max(0, Math.min(2, i)); if (i === focus || mode !== 'choose') return; whoosh(1.1, 260, 620, .07, (i - focus) * .7); focus = i; };
    prevB.addEventListener('click', e => { e.stopPropagation(); setFocus(focus - 1); });
    nextB.addEventListener('click', e => { e.stopPropagation(); setFocus(focus + 1); });
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(-9, -9);
    function pick() {
      hover = -1;
      if (ndc.x < -2) return;
      ray.setFromCamera(ndc, cam);
      const all = pickables.flatMap((list, i) => list.filter(o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }).map(o => [o, i]));
      const hit = ray.intersectObjects(all.map(a => a[0]), false)[0];
      if (hit) hover = all.find(a => a[0] === hit.object)[1];
    }
    function placeLabels() {
      labels.forEach((d, i) => {
        const s = info(i), q = s.centre.clone().add(V(0, s.height / 2 + .18, 0)).project(cam);
        const x = (q.x + 1) / 2 * VW(), y = (1 - q.y) / 2 * VH(), seen = q.z < 1 && x > -200 && x < VW() + 200;
        d.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${i === focus ? 1 : .82})`;
        d.style.opacity = seen ? (i === focus ? '1' : i === hover ? '.85' : '.4') : '0';
      });
      prevB.style.opacity = focus > 0 ? '1' : '.25'; nextB.style.opacity = focus < 2 ? '1' : '.25';
      overlay.style.cursor = mode === 'choose' ? (hover >= 0 ? 'pointer' : drag ? 'grabbing' : 'grab') : '';
    }
    // moving around: critically damped springs on the camera position and on where it looks (no jolt, ever)
    function spring(x, v, target, k, dt) { const a = target.clone().sub(x).multiplyScalar(k).sub(v.clone().multiplyScalar(2 * Math.sqrt(k))); v.addScaledVector(a, dt); x.addScaledVector(v, dt); }
    let drag = null, wheelAcc = 0, wheelAt = 0;
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    overlay.addEventListener('pointermove', e => { ndc.set(e.clientX / VW() * 2 - 1, -(e.clientY / VH()) * 2 + 1); par.tx = ndc.x; par.ty = ndc.y; });
    overlay.addEventListener('pointerleave', () => { ndc.set(-9, -9); par.tx = par.ty = 0; });
    overlay.addEventListener('pointerdown', e => { if (mode === 'choose' && !e.target.closest('button')) drag = { x: e.clientX, y: e.clientY }; });
    overlay.addEventListener('pointerup', e => {
      if (mode !== 'choose' || !drag) return;
      const dx = e.clientX - drag.x; drag = null;
      if (Math.abs(dx) > 50) return setFocus(focus - Math.sign(dx));            // dragged: the next screen in that direction
      ndc.set(e.clientX / VW() * 2 - 1, -(e.clientY / VH()) * 2 + 1); pick();
      if (hover < 0) return;
      if (hover === focus) enter(hover); else setFocus(hover);                // first click goes to the screen, the next one enters it
    });
    overlay.addEventListener('wheel', e => {
      if (mode !== 'choose') return;
      const now = performance.now(); if (now - wheelAt < 650) return;
      wheelAcc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(wheelAcc) > 60) { setFocus(focus + Math.sign(wheelAcc)); wheelAcc = 0; wheelAt = now; }
    }, { passive: true });
    addEventListener('keydown', e => {
      if (mode !== 'choose') return;
      if (/^(ArrowLeft|a|q)$/i.test(e.key)) setFocus(focus - 1);
      else if (/^(ArrowRight|d)$/i.test(e.key)) setFocus(focus + 1);
      else if (e.key === 'Enter' || e.key === ' ') enter(focus);
    });
    if (DEBUG) Object.assign(window.__intro, { info, overview, focusPose, setFocus: i => setFocus(i), enter: i => enter(i), state: () => ({ mode, focus, hover }) });
    // "skip": straight to the end of the flight (the start point, chair gone), then the visitor chooses
    onSkip = () => {
      if (mode !== 'auto' || done) return;
      cancelAnimationFrame(raf);
      chairParts.forEach(o => { o.visible = false; }); loadSides();
      fitAspect(); frame(END);
      choose();
    };
    function choose() {
      if (done || mode !== 'auto') return;
      mode = 'choose'; focus = 1; chooseT = performance.now();
      ui.style.opacity = '1'; skip.style.display = 'none'; onSkip = () => {};
      let last = performance.now();
      (function loop(now) {
        if (mode !== 'choose' || done) return;
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        fitAspect();
        const tp = focusPose(focus);
        spring(pose.p, pose.v, tp.p, 7, dt); spring(pose.l, pose.w, tp.l, 8, dt);
        par.x += (par.tx - par.x) * (1 - Math.exp(-dt * 3)); par.y += (par.ty - par.y) * (1 - Math.exp(-dt * 3));
        const breathe = Math.sin((now - chooseT) / 1600) * .05;               // never quite still
        cam.position.copy(pose.p).add(V(par.x * .4, par.y * .22 + breathe, 0));
        cam.lookAt(pose.l.clone().add(V(par.x * .12, par.y * .08, 0)));
        pick(); placeLabels(); draw(99, 0);
        raf = requestAnimationFrame(loop);
      })(last);
    }
    function enter(i) {
      if (mode !== 'choose') return;
      mode = 'enter'; onSkip = () => {}; ui.style.opacity = '0'; overlay.style.cursor = '';
      whoosh(2.3, 200, 1500, .2, (i - 1) * .6);
      const from = { p: cam.position.clone(), l: pose.l.clone() }, to = fillPose(i);
      const mid = { p: from.p.clone().lerp(to.p, .55).add(V(0, .12, 0)), l: from.l.clone().lerp(to.l, .85) };
      const DUR = i === 1 ? 1.9 : 1.7;
      const ks = [[0, from.p, from.l, 0], [DUR * .55, mid.p, mid.l, .85], [DUR, to.p, to.l, 0]];
      if (i === 1) buildCopy();                          // a fresh copy of the home page for the landing
      const t0 = performance.now();
      (function loop(now) {
        const t = Math.min(DUR, (now - t0) / 1000);
        cam.position.copy(hermite(ks, 1, t)); cam.lookAt(hermite(ks, 2, t));
        draw(99, i === 1 ? smooth(Math.min(1, Math.max(0, (t - DUR * .3) / (DUR * .6)))) : smooth(Math.min(1, Math.max(0, (t - DUR * .5) / (DUR * .5)))) * .6);
        if (t >= DUR) return arrive(i);
        raf = requestAnimationFrame(loop);
      })(t0);
    }
    function arrive(i) {
      if (i === 1) { thump(); return finish(); }         // inside the centre screen: the real home page, exactly where the copy was
      if (i === 0) { window.location.href = SHOP.url; return; }   // inside the shop screen: the real Etsy page loads over the same picture
      // inside the contact screen: the real contact page is built underneath (the screen showed that very page), then the screen goes
      window.VFX_INTRO_PENDING = false;
      if (window.VFXGo) window.VFXGo('/contact'); else location.href = '/contact';
      const t0 = performance.now();
      (function wait() { if (document.getElementById('vc') || performance.now() - t0 > 2500) return setTimeout(() => finish(.35), 250); setTimeout(wait, 60); })();
    }

    // ---------- the pages in the side screens: shown at the window's size, in perspective on the screen ----------
    // Right: the real contact page (the site itself, in a frame). Left: the Etsy shop page drawn here (Etsy does not let
    // itself be framed), with its banner, its picture and the newest products. Until a page is ready, the drawn panel shows.
    const sides = [null, null, null];
    function sideRect(i) {                                 // the largest window-shaped rectangle inside the screen
      const s = info(i), A = VW() / VH();
      let rw = s.width, rh = rw / A; if (rh > s.height) { rh = s.height; rw = rh * A; }
      return { s, rw, rh, c: s.centre.clone(), right: V(s.normal.z, 0, -s.normal.x).normalize(), up: V(0, 1, 0) };
    }
    function sideHolder(i, el) {
      const h = document.createElement('div');
      h.style.cssText = `position:absolute;left:0;top:0;width:${VW()}px;height:${VH()}px;overflow:hidden;transform-origin:0 0;pointer-events:none;visibility:hidden`;
      h.appendChild(el); stage.insertBefore(h, canvas);
      return sides[i] = { h, el, ready: false };
    }
    function sideReady(i) {                                // the screen becomes a window onto the page
      const sd = sides[i]; if (!sd || sd.ready || done) return;
      sd.ready = true;
      if (holeMat) { const m = holeMat.clone(); Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); sideDisplays[i].forEach(o => { o.material = m; }); }   // still drawn in front of the bezel
    }
    function placeSides() {
      sides.forEach((sd, i) => {
        if (!sd || !sd.ready) return;
        sd.h.style.width = VW() + 'px'; sd.h.style.height = VH() + 'px';
        if (sd.el.tagName === 'IFRAME') { sd.el.style.width = VW() + 'px'; sd.el.style.height = VH() + 'px'; }
        const { rw, rh, c, right, up } = sideRect(i);
        const pts = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => c.clone().addScaledVector(right, a * rw / 2).addScaledVector(up, b * rh / 2));
        if (pts.some(p => p.clone().project(cam).z >= 1)) { sd.h.style.visibility = 'hidden'; return; }   // behind the camera
        const [a, b, cc, d, e, f, g, h] = squareToQuad(pts.map(project)), W = VW(), H = VH();
        sd.h.style.transform = `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${cc},${f},0,1)`;
        sd.h.style.visibility = 'visible'; sd.h.style.filter = canvas.style.filter;
      });
    }
    function loadSides() {
      if (sides[2] || done) return;
      // right: the contact page itself
      const fr = document.createElement('iframe');
      fr.src = ROOT + 'contact?vfxembed=1'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true');
      fr.style.cssText = `border:0;display:block;width:${VW()}px;height:${VH()}px;background:#000`;
      sideHolder(2, fr);
      fr.addEventListener('load', () => {
        const t0 = performance.now();
        (function wait() { let ok = false; try { ok = !!fr.contentDocument.getElementById('vc'); } catch (e) {}
          if (ok || performance.now() - t0 > 6000) return setTimeout(() => sideReady(2), 700); setTimeout(wait, 100); })();
      });
      // left: the Etsy shop page
      const shopEl = etsyPage();
      sideHolder(0, shopEl);
      const pics = [...shopEl.querySelectorAll('img')];
      Promise.all(pics.map(im => im.complete ? 1 : new Promise(ok => { im.onload = im.onerror = ok; }))).then(() => sideReady(0));
    }
    const ETSY = { banner: 'https://i.etsystatic.com/61257109/r/isbl/46e401/89514163/isbl_3360x840.89514163_ds99rooq.jpg',
      avatar: 'https://i.etsystatic.com/61257109/r/isla/72213a/89519099/isla_200x200.89519099_56l3bg4v.jpg',
      // TO UPDATE by hand (the feed does not give them): shown under the shop name
      country: 'Etats-Unis', rating: '4.7', reviews: 3, sales: 35, age: '1 an' };
    const viaUs = u => ROOT + 'etsy-img?u=' + encodeURIComponent(u);
    function etsyPage() { const d = document.createElement('div'); fillEtsy(d); return d; }
    function fillEtsy(d) {                                 // drawn at the window's current size (and again whenever it changes)
      const W = VW(), narrow = W < 900;
      if (d._w === W + 'x' + VH() + 'x' + SHOP.items.length) return; d._w = W + 'x' + VH() + 'x' + SHOP.items.length;
      const items = SHOP.items.slice(0, 8);
      d.style.cssText = `width:${W}px;height:${VH()}px;overflow:hidden;background:#faf8f5;color:#222;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased`;
      const icon = p => `<svg width="24" height="24" viewBox="0 0 24 24" fill="#222" aria-hidden="true">${p}</svg>`;
      d.innerHTML = `
        <div style="height:60px;display:flex;align-items:center;gap:20px;padding:0 24px;border-bottom:${narrow ? '0' : '0'}">
          <span style="font:400 30px/1 Georgia,'Times New Roman',serif;color:#f1641e;letter-spacing:-.5px">Etsy</span>
          ${narrow ? '' : '<span style="font-weight:700;font-size:14px;color:#312b36">☰&nbsp; Catégories</span>'}
          <div style="flex:1;height:44px;border:2px solid #222;border-radius:24px;display:flex;align-items:center;justify-content:space-between;padding:0 4px 0 16px;font-size:14px;color:#595959;background:#fff">Cherchez ce que vous voulez<span style="width:36px;height:36px;border-radius:50%;background:#f1641e;display:inline-block"></span></div>
          ${narrow ? '' : '<span style="font-weight:700;font-size:14px;color:#312b36">Se connecter</span><span style="font-weight:700;font-size:14px;color:#312b36;background:#eae7e2;border-radius:24px;padding:10px 14px">Vendre avec Etsy</span>'}
          ${icon('<path d="M12 21l-1.4-1.3C5.4 15 2 12 2 8.3 2 5.4 4.3 3 7.2 3c1.7 0 3.3.8 4.8 2.1C13.5 3.8 15.1 3 16.8 3 19.7 3 22 5.4 22 8.3c0 3.7-3.4 6.7-8.6 11.4z"/>')}
          ${icon('<path d="M6 7V6a6 6 0 0112 0v1h3l-1 14H4L3 7zm2 0h8V6a4 4 0 00-8 0z"/>')}
        </div>
        ${narrow ? '' : `<div style="height:44px;display:flex;justify-content:center;gap:40px;align-items:center;font-weight:700;font-size:14px;color:#312b36">${['Cadeaux', 'Réceptions et déco d\'automne', 'Articles de déco', 'Articles de mode', 'Vintage', 'Guide de mariage', 'Cartes cadeaux'].map(t => `<span>${t}</span>`).join('')}</div>`}
        <img src="${viaUs(ETSY.banner)}" alt="" style="display:block;width:100%;aspect-ratio:4/1;object-fit:cover">
        <div style="display:flex;align-items:flex-start;gap:12px;padding:12px 24px 0">
          <img src="${viaUs(ETSY.avatar)}" alt="" style="width:76px;height:76px;border-radius:8px;object-fit:cover">
          <div style="flex:1"><div style="font-weight:700;font-size:24px;line-height:32px">ValfxStudio</div>
            <div style="font-size:14px;color:#665e5c;line-height:18px">${ETSY.country}</div>
            <div style="font-size:20px;line-height:24px;margin-top:2px;display:flex;gap:28px"><span>★ <b>${ETSY.rating}</b> (${ETSY.reviews})</span><span><b>${ETSY.sales}</b> ventes</span><span><b>${ETSY.age}</b> sur Etsy</span></div></div>
          ${narrow ? '' : '<div style="display:flex;gap:12px;margin-top:16px"><span style="border:2px solid #222;border-radius:24px;padding:10px 18px;font-weight:700;font-size:16px">Contact</span><span style="border:2px solid #222;border-radius:24px;padding:10px 18px;font-weight:700;font-size:16px">♡ S\'abonner</span></div>'}
        </div>
        <div style="display:flex;gap:40px;padding:22px 24px 0;font-size:16px;border-bottom:1px solid #e1e3df"><span style="padding-bottom:12px;border-bottom:2px solid #222">Articles</span><span>Avis</span><span>A propos</span><span>Conditions générales de vente</span></div>
        <div style="display:flex;gap:24px;padding:24px">
          ${narrow ? '' : `<div style="width:250px;font-size:16px;line-height:44px"><div style="display:flex;justify-content:space-between">Tout<span>${SHOP.items.length}</span></div></div>`}
          <div style="flex:1"><div style="font-weight:700;font-size:24px;margin-bottom:16px">Articles à la une</div>
            <div style="display:grid;grid-template-columns:repeat(${narrow ? 2 : 4},1fr);gap:16px">${items.map(it => `<div><img src="${viaUs(it.img)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;display:block"><div style="font-size:14px;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.title}</div><div style="font-weight:700;font-size:16px">${it.price}</div></div>`).join('')}</div></div>
        </div>`;
    }

    // ---------- sound: the site's shared sound (sound.js): music + whooshes that follow the camera ----------
    const S = window.VFXSound || null, actx = S && S.ctx;
    const soundBtn = document.createElement('button');
    soundBtn.style.cssText = skip.style.cssText; soundBtn.style.right = '138px'; soundBtn.setAttribute('data-vfx-sound', '');
    const showSound = () => { soundBtn.textContent = S && S.running() ? 'Sound on' : 'Sound off'; };
    soundBtn.addEventListener('click', () => { if (S) (S.running() ? S.off() : S.on()); });
    if (S) { S.subscribe(showSound); overlay.appendChild(soundBtn); showSound(); }
    const whoosh = (...a) => S && S.whoosh(...a), thump = () => S && S.thump();
    const tune = S ? S.music() : null;

    const cues = [[.1, () => whoosh(2.9, 180, 700, .16, 0)],               // slow rise over the chair
                  [4.7, () => whoosh(4.4, 700, 260, .16, -.8)],          // wide arc to the left
                  [10.4, () => whoosh(3, 400, 900, .12, .2)],             // across to the right
                  [.5, () => loadSides()],                                  // the pages shown in the side screens load while the camera travels
                  [CHAIR_OFF, () => chairParts.forEach(o => { o.visible = false; })],
                  [14, () => whoosh(2.4, 900, 300, .14, .4)]];            // back to the start
    // the small sound button of the site takes over once the intro is done
    function keepSoundButton() { window.VFX_INTRO_PENDING = false; if (S) { S.button(true); if (tune) tune.level(.7); } }


    // ---------- entering the screen for real ----------
    // During the final approach an exact copy of the home page's first screen (taken from the live page, in its current state)
    // is projected onto the centre screen in perspective. The real page underneath is never touched. At the end the copy
    // fills the window exactly, so removing the intro reveals the identical real page: no fade, no jump.
    const pageEl = document.getElementById('main') || document.body;
    let domOn = false, holder = null;
    const pairs = [];
    function syncCopy() {
      for (const [a, b] of pairs) {
        const st = a.getAttribute('style') || '';            // sizes the site sets live (inline styles), then the animated values
        if (b._st !== st) { b._st = st; b.setAttribute('style', st + ';animation:none;transition:none'); b.style.width = b.style.height = ''; }
        const cs = getComputedStyle(a);
        if (b.style.opacity !== cs.opacity) b.style.opacity = cs.opacity;
        if (b.style.transform !== cs.transform) b.style.transform = cs.transform;
        if (cs.filter !== 'none' || b.style.filter) b.style.filter = cs.filter;
        if (cs.display !== 'inline' && cs.display !== 'contents') {   // exact same box sizes as on the real page (layout can resolve differently in a copy)
          if (b.style.width !== cs.width) b.style.width = cs.width;
          if (b.style.height !== cs.height) b.style.height = cs.height;
        }
      }
    }
    function project(p) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * VW(), (1 - v.y) / 2 * VH()]; }
    function squareToQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {   // corners: top-left, top-right, bottom-right, bottom-left
      const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
      let g = 0, h = 0;
      if (sx || sy) { const den = dx1 * dy2 - dx2 * dy1; g = (sx * dy2 - dx2 * sy) / den; h = (dx1 * sy - sx * dy1) / den; }
      return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
    }
    function placePage() {
      const R = region(), c = C(), W = VW(), H = VH();
      const q = [V(c.x - R.w / 2, c.y + R.h / 2, c.z), V(c.x + R.w / 2, c.y + R.h / 2, c.z), V(c.x + R.w / 2, c.y - R.h / 2, c.z), V(c.x - R.w / 2, c.y - R.h / 2, c.z)].map(project);
      const [a, b, cc, d, e, f, g, h] = squareToQuad(q);
      holder.style.transform = `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${cc},${f},0,1)`;
    }
    function pageOn() {
      domOn = true;
      holder = document.createElement('div');
      holder.style.cssText = `position:absolute;left:0;top:0;width:${VW()}px;height:${VH()}px;overflow:hidden;transform-origin:0 0;pointer-events:none;background:#000`;
      stage.insertBefore(holder, canvas);                  // under the 3D view, seen through the display hole
      // the copy lives outside <body>: give it the same inherited text settings as the body
      const bs = getComputedStyle(document.body);
      ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'webkitFontSmoothing', 'textRendering', 'fontFeatureSettings', 'fontVariationSettings'].forEach(k => { holder.style[k] = bs[k]; });
      buildCopy();
      // the site keeps replacing parts of its page while it loads (menu bar, text rendering): rebuild the copy whenever it does
      new MutationObserver(() => { copyDirty = true; }).observe(pageEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src', 'srcset', 'data-framer-name'] });
    }
    let copyDirty = false, lastBuild = 0, lateBuild = false;
    function buildCopy() {
      lastBuild = performance.now(); copyDirty = false;
      pairs.length = 0;
      const copy = pageEl.cloneNode(true);   // keeps id="main": the site's typography rules hang on it (the real page comes first, so lookups still find the real one)
      // the site animates its texts with the Web Animations API, which a copy does not carry: pair every element of the
      // first screen with its copy, and mirror its live opacity / transform every frame (see syncCopy), so the copy stays identical
      const src = [pageEl, ...pageEl.querySelectorAll('*')], dst = [copy, ...copy.querySelectorAll('*')];
      const hero = pageEl.querySelector('[data-framer-name="Hero"]');
      for (let i = 0; i < src.length && i < dst.length; i++) {
        // the first-screen section and everything in it (also what is still sliding in from outside, like the menu bar)
        if (hero ? !(hero.contains(src[i]) || src[i].contains(hero)) : (() => { const r = src[i].getBoundingClientRect(); return r.top > VH() || r.bottom < 0; })()) continue;
        pairs.push([src[i], dst[i]]);
        if (src[i].tagName === 'IMG' && src[i].currentSrc) {   // same exact image file as on screen (a copy may pick another size from srcset)
          dst[i].removeAttribute('srcset'); dst[i].removeAttribute('sizes'); dst[i].removeAttribute('loading'); dst[i].src = src[i].currentSrc;
        }
      }
      syncCopy();
      // only after pairing (removing nodes first would shift the pairs)
      copy.querySelectorAll('iframe, script').forEach(n => n.remove());
      copy.querySelectorAll('video').forEach(v => { v.removeAttribute('autoplay'); v.muted = true; });
      holder.replaceChildren(copy);
    }
    function refreshCopy(t) {
      if ((copyDirty && performance.now() - lastBuild > 250) || (!lateBuild && t >= END - 2.5)) { if (t >= END - 2.5) lateBuild = true; buildCopy(); }
    }


    function start() {
      if (done) return;
      cleanup = () => { vids.forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} keepSoundButton(); };   // (the GPU memory back at once)
      addEventListener('resize', () => {
        renderer.setSize(VW(), VH(), false); composer.setSize(VW(), VH());
        cam.aspect = VW() / VH(); cam.updateProjectionMatrix();
      });
      stage.style.opacity = '1';
      loadSides();                                       // the side screens show their real pages from the start (they load behind the "click to enter")
      const hold = /[?&]introAt=([\d.]+)/.exec(qs);      // preview tool: freeze on one moment
      if (hold) { stage.style.transition = 'none'; (function still() { frame(+hold[1]); raf = requestAnimationFrame(still); })(); return; }
      if (S) return gate();                              // always: a click starts the intro and the sound together
      run();
    }
    function gate() {
      const g = document.createElement('div');
      g.style.cssText = 'position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;cursor:pointer;color:#fff;font:12px "BDO Grotesk",Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;background:radial-gradient(ellipse at center,rgba(0,0,0,.25),rgba(0,0,0,.75));transition:opacity .6s ease';
      g.innerHTML = `<img src="${BASE}val-logo.png" style="width:58px;opacity:.95" alt="VAL"><span>Click to enter</span><span style="opacity:.5;font-size:10px;letter-spacing:.06em">♪ sound on</span>`;
      overlay.appendChild(g); skip.style.display = soundBtn.style.display = 'none';
      (function idle() { if (!g.isConnected) return; frame(0); raf = requestAnimationFrame(idle); })();
      const go = () => { S.on(); g.style.opacity = '0'; setTimeout(() => g.remove(), 600); skip.style.display = soundBtn.style.display = ''; cancelAnimationFrame(raf); run(); };
      g.addEventListener('pointerdown', go, { once: true });
      addEventListener('keydown', function k() { removeEventListener('keydown', k); if (g.isConnected) go(); });
    }
    function run() {
      const t0 = performance.now();
      let cue = 0;
      (function loop(now) {
        if (mode !== 'auto') return;                       // skipped
        const t = Math.max(0, (now - t0) / 1000);        // the first frame time can be a hair before t0
        cues.forEach(c => { if (!c.done && t >= c[0]) { c.done = true; c[1](); } });
        frame(t);
        if (t >= END) return choose();
        raf = requestAnimationFrame(loop);
      })(t0);
    }
  }
})();
