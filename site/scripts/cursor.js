/* VAL FX cursor, on every page (mouse only): a small white dot that follows the pointer. Over a link or a button it
   becomes a thin ring; over something to look at, drag or open it grows a little and says so ("View", "Drag", "Open").
   Pages can mark an element with data-cursor="View|Drag|Open". */
(() => {
  if (window.VFXCursor || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  window.VFXCursor = true;
  const css = document.createElement('style');
  css.textContent = `
    .vfx-cur{position:fixed;left:0;top:0;z-index:2147483640;pointer-events:none;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;mix-blend-mode:difference;opacity:0;
      display:grid;place-items:center;transition:width .3s cubic-bezier(.2,.8,.2,1),height .3s cubic-bezier(.2,.8,.2,1),margin .3s cubic-bezier(.2,.8,.2,1),background .25s,border-color .25s,opacity .25s;border:1px solid transparent;box-sizing:border-box}
    .vfx-cur span{font:600 9px "BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#000;opacity:0;transition:opacity .2s;white-space:nowrap}
    .vfx-cur.link{width:26px;height:26px;margin:-13px 0 0 -13px;background:transparent;border-color:#fff}
    .vfx-cur.tag{width:46px;height:46px;margin:-23px 0 0 -23px;mix-blend-mode:normal;background:#fff;border-color:rgba(0,0,0,.08)} .vfx-cur.tag span{opacity:1}
    .vfx-cur.down{transform:scale(.8)}`;
  (document.head || document.documentElement).appendChild(css);
  const el = document.createElement('div'); el.className = 'vfx-cur'; el.innerHTML = '<span></span>';
  const label = el.firstElementChild;
  const add = () => document.body ? document.body.appendChild(el) : setTimeout(add, 50); add();
  // what each kind of thing says (the site's own parts, without touching them)
  const RULES = [
    ['[data-cursor]', null],
    ['.vb canvas, .marquee, .ba', 'Drag'],
    ['.cl-it, .nx-it, .nx-card', 'Open'],
    ['.h-card, .zoomable, .vs-player, .road-p img, .fmt-frame', 'View']];
  let x = -100, y = -100, cx = -100, cy = -100;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    // a project page opened inside this one (an iframe) has its own cursor: this one hides over it, or two would show
    if (e.target && e.target.tagName === 'IFRAME') { el.style.opacity = 0; return; }
    el.style.opacity = 1;
    const t = e.target.closest ? e.target : null;
    let tag = null;
    for (const [sel, word] of RULES) { const m = t && t.closest(sel); if (m) { tag = word || m.dataset.cursor; break; } }
    const link = !tag && t && t.closest('a, button, [role="button"], summary, input, textarea, label');
    el.classList.toggle('tag', !!tag); el.classList.toggle('link', !!link);
    if (tag) label.textContent = (window.VFXT ? window.VFXT(tag) : tag);
  }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('down')); addEventListener('pointerup', () => el.classList.remove('down'));
  document.addEventListener('pointerleave', () => { el.style.opacity = 0; });
  addEventListener('blur', () => { el.style.opacity = 0; });                 // the pointer went into another page (or out of the window)
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) el.style.opacity = 0; });
  // only one cursor at a time on screen: when a page is shown inside an iframe that covers everything, this one stays hidden
  setInterval(() => { const f = [...document.querySelectorAll('iframe')].find(i => { const r = i.getBoundingClientRect(); return r.width >= innerWidth * .9 && r.height >= innerHeight * .9 && getComputedStyle(i).visibility !== 'hidden' && +getComputedStyle(i).opacity > .5; }); if (f) el.style.opacity = 0; }, 300);
  (function loop() { requestAnimationFrame(loop); cx += (x - cx) * .3; cy += (y - cy) * .3; el.style.left = cx.toFixed(1) + 'px'; el.style.top = cy.toFixed(1) + 'px'; })();
})();
