/* VAL FX FAQ, one per page, at the bottom of every page, just before the footer (prototype).
   "Any questions?", the questions, and under them my interview (preview + link; it plays in a window over the page).
   Replaces the site's own FAQ block wherever it appears. Re-applied after every page change. */
(() => {
  const INTERVIEW = { url: 'https://youtu.be/7QeLB8heX9k', id: '7QeLB8heX9k', thumb: '/medias/images/qErodGPsrpHO6DZ7zHaTXYkip8.png?scale-down-to=1024', title: 'Leipzig · Kings League · Designer sportif' };
  // TO CONFIRM: the original answers are not in the published page
  const FAQ = [
    ['Do you only work in football?', 'Football is my core, but I work across sports and creators too: tennis, Kings League, YouTube.'],
    ['Are you available at all times, being based in France?', 'I work remotely with clubs and brands across Europe and beyond. Time zones and matchday deadlines are part of the job.'],
    ['How fast can you deliver a project?', 'It depends on the scope: a matchday visual moves fast, a full identity takes a few weeks. You get a clear timeline before we start.'],
    ['Can you manage a full campaign from concept to delivery?', 'Yes: concept, art direction, visuals for every format and delivery files.'],
    ['How can I contact you?', 'Through the contact page or by email at valfxmail@icloud.com.']];
  window.VFXFAQ = FAQ;
  const SHOW = false;                                                    // the block "Any questions?" + interview: off on every page

  function css(font) {
    if (document.getElementById('vq-css')) return;
    const s = document.createElement('style'); s.id = 'vq-css';
    s.textContent = `
      #vq{position:relative;z-index:2;width:100%;align-self:stretch;flex:none;background:#fff;color:#000;font-family:${font};letter-spacing:-.03em;display:grid;grid-template-columns:1fr 1.25fr;gap:4vw;padding:16vh 2.4vw 30vh;box-sizing:border-box}
      #vq.flat{padding-top:4vh}
      #vq h2{margin:0;font-weight:1000;text-transform:uppercase;font-size:clamp(48px,7.5vw,140px);line-height:.86;letter-spacing:-.055em;position:sticky;top:110px;align-self:start}
      #vq .q{border-top:1px solid #e6e6e6;cursor:pointer}
      #vq .q:last-of-type{border-bottom:1px solid #e6e6e6}
      #vq .q h4{margin:0;display:flex;justify-content:space-between;gap:20px;align-items:center;padding:2.6vh 0;font-size:clamp(17px,1.6vw,26px);font-weight:500;letter-spacing:-.03em;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
      #vq .q:hover h4{transform:translateX(8px)}
      #vq .q h4 i{flex:none;width:28px;height:28px;border-radius:50%;border:1px solid #000;position:relative;transition:background .3s ease,transform .5s cubic-bezier(.2,.8,.2,1)}
      #vq .q h4 i:before,#vq .q h4 i:after{content:"";position:absolute;left:50%;top:50%;width:11px;height:1.5px;background:currentColor;transform:translate(-50%,-50%)}
      #vq .q h4 i:after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .4s ease}
      #vq .q.on h4 i{background:#000;color:#fff;transform:rotate(180deg)} #vq .q.on h4 i:after{transform:translate(-50%,-50%) rotate(0)}
      #vq .a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.2,.8,.2,1)}
      #vq .q.on .a{grid-template-rows:1fr}
      #vq .a p{overflow:hidden;margin:0;color:#6a6a6a;font-size:clamp(15px,1.15vw,19px);line-height:1.3;max-width:52ch}
      #vq .q.on .a p{padding-bottom:2.6vh}
      #vq .itw{margin-top:6vh;display:grid;grid-template-columns:minmax(200px,340px) 1fr;gap:20px;align-items:end;cursor:pointer;color:#000;text-decoration:none}
      #vq .itw .th{position:relative;aspect-ratio:16/9.6;border-radius:10px;overflow:hidden;background:#111}
      #vq .itw .th img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
      #vq .itw:hover .th img{transform:scale(1.05)}
      #vq .itw .pl{position:absolute;left:50%;top:50%;width:62px;height:62px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 10px 30px rgba(0,0,0,.35)}
      #vq .itw:hover .pl{transform:translate(-50%,-50%) scale(1.12)}
      #vq .itw .pl:before{content:"";border-left:14px solid #000;border-top:9px solid transparent;border-bottom:9px solid transparent;margin-left:4px}
      #vq .itw b{display:block;font-size:12px;font-weight:500;color:#9a9a9a;margin-bottom:6px}
      #vq .itw span{font-size:clamp(16px,1.4vw,22px);font-weight:500;letter-spacing:-.03em;line-height:1.15}
      #vq .itw em{display:inline-block;margin-top:10px;font-style:normal;font-size:13px;border-bottom:1px solid #000}
      #vq-box{position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .4s ease}
      #vq-box.on{opacity:1;pointer-events:auto}
      #vq-box .fr{width:min(1100px,92vw);aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;transform:scale(.94);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      #vq-box.on .fr{transform:none}
      #vq-box iframe{width:100%;height:100%;border:0;display:block}
      #vq-box button{all:unset;position:absolute;right:24px;top:22px;color:#fff;font:500 14px "BDO Grotesk Variable",Inter,sans-serif;cursor:pointer}
      @media (max-width:820px){ #vq{grid-template-columns:1fr;padding:16vh 4vw 24vh} #vq h2{position:static} #vq .itw{grid-template-columns:1fr} #vq .itw .th{max-width:460px} }`;
    document.head.appendChild(s);
  }

  function make() {
    const q = document.createElement('section'); q.id = 'vq'; q.className = 'edge';
    q.innerHTML = `<h2>Any<br>questions?</h2><div>${FAQ.map(([a, b]) => `<div class="q"><h4>${a}<i></i></h4><div class="a"><p>${b}</p></div></div>`).join('')}
      <a class="itw" href="${INTERVIEW.url}" target="_blank" rel="noopener"><div class="th"><img src="${INTERVIEW.thumb}" alt="Interview" draggable="false"><i class="pl"></i></div>
        <div><b>(Interview) · YouTube</b><span>${INTERVIEW.title}</span><br><em>Watch the interview ↗</em></div></a></div>`;
    q.querySelectorAll('.q').forEach(el => el.addEventListener('click', () => { const on = !el.classList.contains('on'); q.querySelectorAll('.q').forEach(o => o.classList.remove('on')); el.classList.toggle('on', on); }));
    q.querySelector('.itw').addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); play(); });
    return q;
  }
  function play() {
    let box = document.getElementById('vq-box');
    if (!box) {
      box = document.createElement('div'); box.id = 'vq-box'; box.setAttribute('data-lenis-prevent', '');
      box.innerHTML = '<button type="button">Close ✕</button><div class="fr"></div>';
      box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'BUTTON') { box.classList.remove('on'); setTimeout(() => (box.querySelector('.fr').innerHTML = ''), 400); if (window.VFXSound && !window.VFXSound.muted) window.VFXSound.on(); } });
      document.body.appendChild(box);
    }
    box.querySelector('.fr').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${INTERVIEW.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Interview"></iframe>`;
    if (window.VFXSound && window.VFXSound.running()) window.VFXSound.ctx.suspend();   // the music pauses while the video plays
    requestAnimationFrame(() => box.classList.add('on'));
  }

  let mine = null;
  function apply() {
    if (window.VFX_INTRO_PENDING) return;                                  // after the intro (it films a copy of the page)
    const foot = document.getElementById('vf-foot');
    if (!foot) return;
    // their FAQ blocks, wherever they are (found by their title, hidden with their section)
    const main = document.getElementById('main');
    if (main) {
      const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: n => (/Frequently Asked Questions/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
      for (let n = tw.nextNode(); n; n = tw.nextNode()) { const sec = n.parentElement.closest('section'); if (sec && !sec.contains(foot) && !sec.closest('#vq') && sec.style.display !== 'none') sec.style.display = 'none'; }
    }
    if (!SHOW) { if (mine) { mine.remove(); mine = null; } return; }   // the questions and the interview are off for now (to move to About)
    if (!mine || !mine.isConnected || mine.nextElementSibling !== foot) {
      const font = getComputedStyle(document.querySelector('#main h1,#main h2,#main p') || document.body).fontFamily;
      css(font); if (mine) mine.remove(); mine = make(); foot.before(mine);
    }
    if (mine.style.display === 'none') mine.style.display = '';
    // the site's wrapper around the end of the page sits one level below our sections: lift it so the slanted cut shows
    for (let a = mine.parentElement; a && a.id !== 'main'; a = a.parentElement) { const c = getComputedStyle(a); if (c.position !== 'static' && c.zIndex !== 'auto' && +c.zIndex < 3) a.style.zIndex = '3'; }
    // white after white (About, Contact): no cut, and closer to what comes before
    const before = [...document.querySelectorAll('.vt, .va, .vp, #vc, #vfx-story')].filter(e => e.offsetHeight > 0 && (e.compareDocumentPosition(mine) & Node.DOCUMENT_POSITION_FOLLOWING)).pop();
    const flat = !!before && /255, 255, 255/.test(getComputedStyle(before).backgroundColor);
    if (flat !== mine.classList.contains('flat')) {
      mine.classList.toggle('flat', flat); mine.classList.toggle('edge', !flat);
      if (flat) { const e = mine.querySelector(':scope > .vx-edge'); if (e) e.remove(); mine.style.clipPath = ''; }
    }            // the page scripts hide the sections they replace: never this one
  }
  const start = () => { apply(); setInterval(apply, 700); };
  if (document.readyState === 'complete') setTimeout(start, 700); else addEventListener('load', () => setTimeout(start, 700), { once: true });
})();
