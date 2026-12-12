/* VAL FX, on every page (prototype):
   1. one top bar, always the same (logo + numbered pages, a full-screen menu on phones); the site's own bar is hidden;
   2. links of the new sections go through the site's own navigation (no page reload), so the music keeps playing;
   3. every change of colour between sections is the site's slanted cut, animated like the hero → white one:
      the new section's edge comes in tilted and straightens as it reaches the top. Any section with the class "edge"
      gets it. */
(() => {
  if (window.VFXGo) return;
  try { history.scrollRestoration = 'manual'; } catch (e) {}       // a reload starts at the top of the page
  // a project page left for another page, then come back to with the browser's arrow: where it was left (a reload still starts at the top)
  if (/^\/work\/portfolio\/[^/]+\/?$/.test(location.pathname)) {
    const key = 'vfx-ret:' + location.pathname.replace(/\/$/, '');
    addEventListener('pagehide', () => { try { sessionStorage.setItem(key, JSON.stringify({ y: scrollY, t: Date.now() })); } catch (e) {} });
    let r = null; try { r = JSON.parse(sessionStorage.getItem(key) || 'null'); sessionStorage.removeItem(key); } catch (e) {}
    const nv = performance.getEntriesByType('navigation')[0];
    if (r && r.y > 50 && Date.now() - r.t < 36e5 && nv && nv.type === 'back_forward') {
      const t0 = performance.now();
      const jump = () => {
        const max = document.documentElement.scrollHeight - innerHeight, y = Math.min(r.y, max);
        if (window.VFXLenis) window.VFXLenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
        if ((max < r.y || Math.abs(scrollY - r.y) > 4) && performance.now() - t0 < 2500) setTimeout(jump, 120);
      };
      addEventListener('load', () => setTimeout(jump, 60), { once: true });
    }
  }
  const PAGES = [['Home', '/', '01'], ['Projects', '/work/portfolio', '02'], ['About', '/about', '03'], ['Contact', '/contact', '04']];
  const OURS = '#vn, #vn-menu, #vfx-story, .vt, .va, .vp, #vc, #vf-foot, #vq';
  const norm = h => { try { const u = new URL(h, location.href); return u.origin === location.origin ? u.pathname.replace(/\/$/, '') || '/' : null; } catch (e) { return null; } };

  // go to a page of the site the way the site does it (one of its own links), or load it if there is none
  window.VFXGo = href => {
    const path = norm(href); if (!path) { location.href = href; return; }
    if (path === (location.pathname.replace(/\/$/, '') || '/')) { if (window.VFXLenis) window.VFXLenis.scrollTo(0, { duration: 1.6 }); else scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const theirs = [...document.querySelectorAll('#main a[href]')].find(a => !a.closest(OURS) && norm(a.getAttribute('href')) === path);
    if (!theirs) { location.href = path; return; }
    theirs.click();
    // the site's own link may do nothing (on phones its menu is closed): then the page is simply loaded
    const late = setTimeout(() => { if ((location.pathname.replace(/\/$/, '') || '/') !== path) location.href = path; }, 450);
    addEventListener('pagehide', () => clearTimeout(late), { once: true });   // the page was left: kept in the browser's back cache, the wait must not go off when it comes back (the back arrow led straight back to the page)
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !a.closest(OURS) || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (/^(mailto|tel):/.test(href) || !norm(href)) return;
    e.preventDefault(); menu(false); window.VFXGo(href);
  });

  const css = document.createElement('style');
  css.textContent = `
    #main header{visibility:hidden!important}
    #vn{position:fixed;left:0;right:0;top:0;z-index:2147481000;display:flex;justify-content:space-between;align-items:center;padding:24px 2.4vw 0;pointer-events:none;mix-blend-mode:difference;color:#fff;
      font:500 17px "BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;letter-spacing:-.03em}
    #vn a,#vn button{pointer-events:auto;color:#fff;text-decoration:none}
    #vn .logo img{height:47px;width:auto;display:block}
    #vn nav{display:flex;gap:clamp(22px,4.5vw,84px)}
    #vn nav a{display:inline-flex;align-items:flex-start;gap:6px;transition:opacity .3s ease}
    #vn nav a sup{font-size:11px;opacity:.55;line-height:1}
    #vn nav a span{position:relative}
    #vn nav a span:after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:1px;background:#fff;transform:scaleX(0);transform-origin:right;transition:transform .45s cubic-bezier(.7,0,.2,1)}
    #vn nav a:hover span:after,#vn nav a.cur span:after{transform:scaleX(1);transform-origin:left}
    #vn .burger{all:unset;display:none;cursor:pointer;width:40px;height:40px;position:relative;pointer-events:auto}
    #vn .burger i{position:absolute;left:8px;right:8px;height:1.5px;background:#fff;transition:transform .4s ease,top .4s ease}
    #vn .burger i:first-child{top:15px} #vn .burger i:last-child{top:24px}
    #vn-menu{position:fixed;inset:0;z-index:2147480999;background:#000;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:2vh;padding:0 6vw;clip-path:inset(0 0 100% 0);transition:clip-path .7s cubic-bezier(.7,0,.2,1);font-family:"BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif}
    #vn-menu.on{clip-path:inset(0 0 0 0)}
    #vn-menu a{color:#fff;text-decoration:none;font-weight:1000;text-transform:uppercase;font-size:13vw;line-height:.9;letter-spacing:-.06em;display:flex;align-items:flex-start;gap:10px}
    #vn-menu a sup{font-size:13px;font-weight:500;letter-spacing:0;opacity:.5;margin-top:1.2em}
    @media (max-width:700px){ #vn nav{display:none} #vn .burger{display:block} #vn .logo img{height:38px} #vn{padding-top:18px} }
    /* the title under the "(01)" bar after each hero: in the type of the other titles (heavy, capitals, tight) */
    .vx-ttl{margin:0;width:100%;font-family:"BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;font-weight:1000;text-transform:uppercase;font-size:clamp(34px,5.4vw,104px);line-height:.88;letter-spacing:-.055em;color:#000;text-align:left}
    .vx-ttl .w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.06em;margin-right:.2em}
    .vx-ttl .w>span{display:inline-block;transform:translateY(105%) rotate(4deg);transform-origin:0 100%;transition:transform 1s cubic-bezier(.2,.8,.2,1)}
    .vx-ttl.on .w>span{transform:none}
    /* the slanted cut, animated by the script below */
    html.lenis,html.lenis body{height:auto} .lenis.lenis-smooth{scroll-behavior:auto!important} .lenis.lenis-stopped{overflow:hidden}
    .vx-edge{position:absolute;left:-12%;width:124%;top:0;height:139vh;z-index:-1;pointer-events:none;transform-origin:50% 50%;will-change:transform}`;
  const bar = document.createElement('div'); bar.id = 'vn';
  bar.innerHTML = `<a class="logo" href="/" aria-label="Home"><img src="/scripts/val-logo.png" alt="VAL FX"></a><nav>${PAGES.map(([n, h, i]) => `<a href="${h}"><span>${n}</span><sup>${i}</sup></a>`).join('')}</nav><button class="burger" type="button" aria-label="Menu"><i></i><i></i></button>`;
  const mn = document.createElement('div'); mn.id = 'vn-menu';
  mn.innerHTML = PAGES.map(([n, h, i]) => `<a href="${h}">${n}<sup>${i}</sup></a>`).join('');
  function menu(on) { mn.classList.toggle('on', on); const b = bar.querySelector('.burger'); b.children[0].style.cssText = on ? 'top:19px;transform:rotate(45deg)' : ''; b.children[1].style.cssText = on ? 'top:19px;transform:rotate(-45deg)' : ''; }
  bar.querySelector('.burger').addEventListener('click', () => menu(!mn.classList.contains('on')));
  const add = () => { document.head.appendChild(css); document.body.append(mn, bar); };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);

  // the title under the "(01)" bar after each hero: drawn again in the type of the other titles (theirs is a component
  // that forces a light weight and cuts its lines for that weight), words rising in when it comes into view
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target); } }), { threshold: .3 });
  setInterval(() => {
    document.querySelectorAll('#main section[data-framer-name="About"]>[data-framer-name="Top"]>:nth-child(2):not([data-vx])').forEach(c => {
      if (c.style.display === 'none' || !c.textContent.trim()) return;
      c.dataset.vx = '1';
      const text = (c.querySelector('[aria-hidden="true"]') || c.querySelector('p') || c).textContent.trim();   // the component holds it twice
      const h = document.createElement('h2'); h.className = 'vx-ttl';
      h.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${i * 45}ms">${w}</span></span>`).join('');
      c.style.display = 'none'; c.after(h); seen.observe(h);
    });
  }, 300);
  setInterval(() => {
    const here = location.pathname.replace(/\/$/, '') || '/';
    const early = document.getElementById('vfx-early');                   // the early hiding only holds for the page it was made for
    if (early && early.dataset.p !== here) early.remove();
    [...bar.querySelectorAll('nav a'), ...mn.querySelectorAll('a')].forEach(a => a.classList.toggle('cur', norm(a.getAttribute('href')) === here || (here.startsWith('/work/') && a.getAttribute('href') === '/work/portfolio')));
  }, 300);

  // light mode (lang.js): the bar is not a "negative" of the page any more, so its colour is chosen: black over light, white over dark
  (function tone() {
    const logo = bar.querySelector('.logo'), burger = bar.querySelector('.burger');
    const lum = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[,/ ]+/).filter(Boolean).map(Number); return a < .5 ? null : (r * .3 + g * .59 + b * .11) / 255; };
    const light = x => {
      const y = 38, inside = e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y && r.left <= x && r.right > x; };
      if (mn.classList.contains('on')) return false;
      const vb = document.querySelector('#vfx-story .vb-bg'); if (vb && inside(vb) && +vb.style.opacity > .5 && getComputedStyle(vb).visibility !== 'hidden') return false;
      const media = document.querySelector('#vfx-story .vs-media');       // the wall of visuals (it lets the pointer through, so it is looked up by its frame)
      if (media && media.style.visibility !== 'hidden' && inside(media)) { const m = /inset\(([\d.-]+)px ([\d.-]+)px ([\d.-]+)px ([\d.-]+)px/.exec(media.style.clipPath), r = media.getBoundingClientRect(); if (m && y > r.top + +m[1] && y < r.bottom - m[3] && x > r.left + +m[4] && x < r.right - m[2]) return false; }
      let c = null;                                                        // the slanted top of a section, over the one before
      document.querySelectorAll('.vx-edge').forEach(e => { if (e.parentElement.getBoundingClientRect().top > y && inside(e)) { const r = e.getBoundingClientRect(), w = innerWidth, at = r.top + (r.width > w ? (1 - x / w) * Math.tan(7 * Math.PI / 180) * w * Math.min(1, (innerHeight - e.parentElement.getBoundingClientRect().top) / (innerHeight * 1.38)) : 0); if (y > at) c = lum(e.style.background || getComputedStyle(e).backgroundColor); } });
      if (c !== null) return c > .5;
      for (const e of document.elementsFromPoint(x, y)) {
        if (bar.contains(e) || mn.contains(e)) continue;
        if (/^(IMG|VIDEO|CANVAS)$/.test(e.tagName)) return false;
        const s = getComputedStyle(e), l = +s.opacity < .5 ? null : lum(s.backgroundColor); if (l !== null) return l > .5;
      }
      return false;
    };
    setInterval(() => { if (!window.VFX_LITE || window.VFX_INTRO_PENDING || document.hidden) return; logo.classList.toggle('dk', light(34)); burger.classList.toggle('dk', light(innerWidth - 34)); }, 120);
  })();

  // smooth scrolling (the wheel glides instead of jumping: every scroll-linked animation gets fluid). Touch keeps the
  // phone's own scrolling. Pages changing in place keep it.
  // stops on the way: a page registers a point (the boosters: the heart of the portfolio) where a fast scroll halts for a
  // moment, in either direction; scrolling on afterwards goes past it. VFXHold(getY) returns a function that removes it.
  const holds = new Set();
  window.VFXHold = getY => { const h = { getY, armed: true }; holds.add(h); return () => holds.delete(h); };
  (function smoothScroll() {
    if (window.VFXLenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const go = () => {
      const lenis = new window.Lenis({ lerp: .085, wheelMultiplier: 1, smoothWheel: true });
      window.VFXLenis = lenis;
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      // the stops: the wheel (and touch) is held for a moment once the point is reached; the page does not move meanwhile
      let prev = null, prevT = 0, until = 0, since = 0, userAt = -1e9, autoUntil = 0;
      // only the visitor's own scrolling stops there, not the page moving by itself (back to the top, a link…)
      ['wheel', 'touchmove', 'keydown'].forEach(ev => addEventListener(ev, () => { userAt = performance.now(); }, { capture: true, passive: true }));
      const scrollTo0 = lenis.scrollTo.bind(lenis);
      lenis.scrollTo = (t, o = {}) => { if (!o.__hold) autoUntil = performance.now() + (o.immediate ? 150 : ((o.duration || 1.2) * 1000 + 200)); return scrollTo0(t, o); };
      // held at least 0.75 s, and as long as the wheel's momentum keeps coming (up to 2.2 s): a new scroll then goes on
      const swallow = e => { const now = performance.now(); if (now < until) { e.preventDefault(); e.stopPropagation(); until = Math.max(until, Math.min(since + 2200, now + 220)); } };
      ['wheel', 'touchmove'].forEach(ev => addEventListener(ev, swallow, { capture: true, passive: false }));
      addEventListener('vfx-lite', () => { ['wheel', 'touchmove'].forEach(ev => removeEventListener(ev, swallow, { capture: true })); holds.clear(); });   // (light mode: nothing between the finger and the page)
      addEventListener('keydown', e => { if (performance.now() < until && [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); } }, true);
      lenis.on('scroll', l => {
        const y = l.animatedScroll, H = document.documentElement.clientHeight, now = performance.now();
        const speed = prev === null ? 0 : Math.abs(y - prev) / Math.max(1, now - prevT);   // px per ms, whatever the frame rate
        const byUser = now - userAt < 1300 && now > autoUntil;
        if (prev !== null && now >= until && byUser) for (const h of holds) {
          let T; try { T = h.getY(); } catch (e) { T = null; }
          if (T == null || !isFinite(T)) continue;
          if (!h.armed) { if (Math.abs(y - T) > H * .45) h.armed = true; continue; }
          if (((prev < T && y >= T) || (prev > T && y <= T)) && speed > .3) {
            h.armed = false; since = now; until = since + 750;
            lenis.scrollTo(T, { immediate: true, force: true, __hold: true });
            prev = T; prevT = now; return;
          }
        }
        prev = y; prevT = now;
      });
      // when the site changes page it jumps to the top: follow it at once instead of gliding there
      let last = location.pathname;
      setInterval(() => { if (location.pathname !== last) { last = location.pathname; if (!(window.VFX_CARD_PAGE || performance.now() - (window.VFX_CARD_T || -1e9) < 900)) lenis.scrollTo(0, { immediate: true, force: true }); } }, 100);   // (not for a project opened through its card on the home page: back there, the boosters are where they were)
    };
    if (window.Lenis) return go();
    const sc = document.createElement('script'); sc.src = '/vendor/lenis.min.js'; sc.onload = go;
    (document.head || document.documentElement).appendChild(sc);
  })();

  // slanted cuts, measured on the site's own one (hero → white): a panel of the section's colour, 1.39 screens tall,
  // turning around its centre; flat when the section appears at the bottom, then it rises (up to 0.367 screen) and tilts
  // (up to -7°) at the same pace as the scroll, over 1.38 screens
  (function edges() {
    requestAnimationFrame(edges);
    const H = document.documentElement.clientHeight;
    document.querySelectorAll('.edge').forEach(s => {
      let e = s.querySelector(':scope > .vx-edge');
      if (!e) { e = document.createElement('div'); e.className = 'vx-edge'; s.prepend(e); }
      if (!e.style.background) e.style.background = getComputedStyle(s).backgroundColor;
      const b = s.getBoundingClientRect(), top = b.top;
      if (top > H * 1.2 || top < -H * 1.6) return;
      // a short section: the panel stays shorter than it, so it never runs over the next one (it hid the FAQ title on About)
      const h = Math.round(Math.max(H * .5, Math.min(H * 1.39, b.height - document.documentElement.clientWidth * .1)));
      if (e._h !== h) { e._h = h; e.style.height = h + 'px'; }
      const u = Math.min(1, Math.max(0, (H - top) / (H * 1.38)));
      e.style.transform = `translateY(${(-.367 * H * u).toFixed(1)}px) skewY(${(-7 * u).toFixed(3)}deg)`;
    });
  })();
})();
