/* VAL FX "Contact" page, rebuilt (prototype).
   A sentence to fill in instead of a form ("Hi Val, I'm … from … I need …"), with choices to tap, the e-mail to copy and
   the live time in Grenoble. Sending fills in the site's own form (kept, hidden) and submits it, so messages still
   arrive the same way. Then the FAQ. Mounted on /contact only. */
(() => {
  const NEEDS = ['Matchday visuals', 'Branding', 'Social media campaign', 'Something else'];
  const MAIL = 'valfxmail@icloud.com';
  const FORM_KEY = 'f233bdc8-01fd-49df-870f-c3614f0bf949';   // Web3Forms (public key: it only says which mailbox gets the messages)

  // my profiles (the right screen of the intro leads here)
  const SOCIALS = [['Instagram', '@_val_fx', 'https://www.instagram.com/_val_fx/'], ['LinkedIn', 'Valentin Michaut', 'https://www.linkedin.com/in/valentin-michaut-0623522bb'], ['YouTube', 'Interview', 'https://youtu.be/7QeLB8heX9k']];
  function css(font) {
    if (document.getElementById('vc-css')) return;
    const s = document.createElement('style'); s.id = 'vc-css';
    s.textContent = `
      #vc{position:relative;width:100%;align-self:stretch;flex:none;background:#000;color:#fff;font-family:${font};letter-spacing:-.03em;display:grid;grid-template-columns:1fr 1.45fr;gap:8vw;padding:24vh 4vw 36vh;min-height:100vh;box-sizing:border-box;align-items:start}
      #vc .l .mail{all:unset;cursor:pointer;display:inline-block;margin-top:7vh;font-size:clamp(18px,1.6vw,26px);font-weight:500;letter-spacing:-.03em;border-bottom:1px solid rgba(255,255,255,.4);padding-bottom:4px;transition:border-color .3s ease}
      #vc .l .mail:hover{border-color:#fff}
      #vc .l .links{display:flex;gap:28px;margin-top:5vh;font-size:14px;font-weight:500}
      #vc .l .links a{color:#fff;text-decoration:none;opacity:.6;transition:opacity .3s ease} #vc .l .links a:hover{opacity:1}
      #vc .l h1{margin:0;font-weight:1000;text-transform:uppercase;font-size:clamp(64px,10.5vw,200px);line-height:.84;letter-spacing:-.06em}
      #vc .l .info{margin-top:6vh;display:flex;flex-direction:column;gap:10px;font-size:14px;font-weight:500}
      #vc .l .info span{display:flex;justify-content:space-between;border-top:1px solid rgba(255,255,255,.18);padding-top:10px;max-width:420px}
      #vc .l .info i{font-style:normal;opacity:.55}
      #vc .l .info button{all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:4px}
      #vc .l .soc{margin-top:7vh;max-width:420px}
      #vc .l .soc b{display:block;font-size:12px;font-weight:500;opacity:.55;margin-bottom:10px}
      #vc .l .soc a{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:12px 0;border-top:1px solid rgba(255,255,255,.18);color:#fff;text-decoration:none;font-weight:1000;text-transform:uppercase;font-size:clamp(22px,2.2vw,36px);letter-spacing:-.05em;line-height:1;transition:padding .45s cubic-bezier(.2,.8,.2,1)}
      #vc .l .soc a:last-child{border-bottom:1px solid rgba(255,255,255,.18)}
      #vc .l .soc a span{font-size:13px;font-weight:500;text-transform:none;letter-spacing:-.02em;opacity:.55;white-space:nowrap}
      #vc .l .soc a:hover{padding-left:12px}
      #vc form{font-size:clamp(22px,2.5vw,44px);line-height:1.75;font-weight:500;letter-spacing:-.04em}
      #vc form .in{display:inline-block;position:relative;vertical-align:baseline}
      #vc form input,#vc form textarea{all:unset;box-sizing:border-box;border-bottom:2px solid rgba(255,255,255,.35);min-width:3ch;padding:0 4px;color:#fff;transition:border-color .3s ease;caret-color:#fff}
      #vc form input::placeholder,#vc form textarea::placeholder{color:rgba(255,255,255,.28)}
      #vc form input:focus,#vc form textarea:focus{border-color:#fff}
      #vc form .chips{display:flex;flex-wrap:wrap;gap:10px;margin:1.6vh 0 2.4vh}
      #vc form .chips button{all:unset;cursor:pointer;font-size:clamp(14px,1.2vw,18px);letter-spacing:-.02em;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:8px 14px;line-height:1;transition:background .3s ease,color .3s ease,transform .4s cubic-bezier(.2,.8,.2,1)}
      #vc form .chips button:hover{transform:translateY(-3px)}
      #vc form .chips button.on{background:#fff;color:#000;border-color:#fff}
      #vc form textarea{display:block;width:100%;min-height:3.2em;margin-top:4vh;font-size:clamp(16px,1.3vw,20px);line-height:1.4;letter-spacing:-.02em;border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:14px;resize:vertical}
      #vc form .send{all:unset;cursor:pointer;margin-top:5vh;display:inline-flex;align-items:center;gap:16px;font-size:clamp(20px,2vw,32px);font-weight:1000;text-transform:uppercase;letter-spacing:-.04em}
      #vc form .send em{font-style:normal;width:64px;height:64px;border-radius:50%;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      #vc form .send:hover em{transform:rotate(-45deg) scale(1.08)}
      #vc form .err{display:block;font-size:13px;letter-spacing:-.01em;color:#ff8a8a;min-height:1.4em;margin-top:8px}
      #vc .done{display:none;font-weight:1000;text-transform:uppercase;font-size:clamp(40px,6vw,110px);line-height:.88;letter-spacing:-.055em}
      #vc.sent form{display:none} #vc.sent .done{display:block}
      .vc-keep{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;pointer-events:none!important}
      @media (max-width:820px){ #vc{grid-template-columns:1fr;padding-top:14vh} }`;
    document.head.appendChild(s);
  }

  // sets a value the way a person typing would, so the site's form notices it
  const setVal = (el, v) => {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  function mount() {
    const hero = [...document.querySelectorAll('#main section')].find(e => e.getAttribute('data-framer-name') === 'Hero' && e.offsetHeight > 0 && e.querySelector('form'));
    if (!hero) return null;
    const form0 = hero.querySelector('form');
    const life = { on: true, offs: [], listen(t, ev, f, o) { t.addEventListener(ev, f, o); this.offs.push(() => t.removeEventListener(ev, f, o)); } };
    const font = getComputedStyle(hero.querySelector('p,h1,h2,h3,label') || hero).fontFamily;
    css(font); if (window.VFXTail) window.VFXTail.css(font);

    const box = document.createElement('section'); box.id = 'vc';
    const T = window.VFXT || (x => x);                                     // French / English (lang.js)
    // fewer things to read: the title, the e-mail (click to copy), the profiles on one line; then the sentence to fill in
    box.innerHTML = `<div class="l"><h1>${T('Let’s<br>talk.')}</h1>
        <button type="button" class="mail cp">${MAIL}</button>
        <div class="links">${SOCIALS.map(([n, h, u]) => `<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join('')}</div></div>
      <div><form novalidate>
        ${T('Hi Val, I’m')} <span class="in"><input name="first" placeholder="${T('first name')}" autocomplete="given-name" size="9"></span> <span class="in"><input name="last" placeholder="${T('last name')}" autocomplete="family-name" size="9"></span>
        ${T('from')} <span class="in"><input name="org" placeholder="${T('club, brand, team')}" size="14"></span>.
        ${T('I need')}<span class="chips" data-k="need">${NEEDS.map(n => `<button type="button" data-v="${n}">${T(n)}</button>`).join('')}</span>
        ${T('Reach me at')} <span class="in"><input name="email" type="email" placeholder="${T('you@email.com')}" autocomplete="email" size="16"></span>.
        <textarea name="more" placeholder="${T('A few words about the project (optional)')}"></textarea>
        <span class="err"></span>
        <button class="send" type="submit"><em>↗</em>${T('Send')}</button>
      <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none"></form><div class="done">${T('Message<br>sent ✓')}<br><small style="font-size:16px;font-weight:500;letter-spacing:-.02em;text-transform:none">${T('Thanks, I’ll get back to you soon.')}</small></div></div>`;
    hero.after(box);                                                       // the FAQ comes from faq.js
    hero.classList.add('vc-keep');                                         // kept in the page: it sends the messages
    const hidden = [];
    [...document.querySelectorAll('#main section')].forEach(e => { if (e === hero || hero.contains(e) || e.closest('footer') || e === box || box.contains(e)) return; e.style.display = 'none'; hidden.push(e); });

    // inputs grow with what is typed
    box.querySelectorAll('form input').forEach(i => { const fit = () => { i.size = Math.max(i.placeholder.length - 2, i.value.length + 1); }; fit(); life.listen(i, 'input', fit); });
    const pick = {};
    box.querySelectorAll('.chips').forEach(c => c.querySelectorAll('button').forEach(b => life.listen(b, 'click', () => { const was = b.classList.contains('on'); c.querySelectorAll('button').forEach(o => o.classList.remove('on')); if (!was) b.classList.add('on'); pick[c.dataset.k] = was ? '' : (b.dataset.v || b.textContent); })));
    const cp = box.querySelector('.cp');
    life.listen(cp, 'click', () => { if (navigator.clipboard) navigator.clipboard.writeText(MAIL).then(() => { cp.textContent = T('Copied ✓'); setTimeout(() => (cp.textContent = MAIL), 1500); }); else location.href = 'mailto:' + MAIL; });

    const form = box.querySelector('form'), err = box.querySelector('.err');
    life.listen(form, 'submit', e => {
      e.preventDefault();
      const v = n => form.elements[n].value.trim();
      if (!v('first')) { err.textContent = T('Your first name, please.'); form.elements.first.focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(v('email'))) { err.textContent = T('An e-mail address I can reply to.'); form.elements.email.focus(); return; }
      err.textContent = '';
      // sent by Web3Forms (to Val's mailbox): the site no longer depends on Framer's form service
      const send = form.querySelector('button[type="submit"]'), label = send && send.innerHTML;
      if (form.dataset.busy) return; form.dataset.busy = '1'; if (send) { send.disabled = true; send.innerHTML = `<em>↗</em>${T('Sending…')}`; }
      const name = [v('first'), v('last')].filter(Boolean).join(' ');
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: FORM_KEY, subject: `Nouveau message de ${name} — site VAL FX`, from_name: 'Site VAL FX', name, email: v('email'), replyto: v('email'),
          organisation: v('org') || '-', besoin: pick.need || '-', message: v('more') || '-', botcheck: form.elements.botcheck ? form.elements.botcheck.checked : false }) })
        .then(r => r.json()).then(j => { if (!j.success) throw new Error(j.message || 'refused'); box.classList.add('sent'); })
        .catch(() => { err.textContent = T('The message did not go through. Write to me at valfxmail@icloud.com.'); })
        .finally(() => { delete form.dataset.busy; if (send) { send.disabled = false; send.innerHTML = label; } });
    });

    const un = () => { life.on = false; life.offs.forEach(f => f()); box.remove(); hero.classList.remove('vc-keep'); hidden.forEach(e => (e.style.display = '')); };
    un.alive = () => box.isConnected && hero.isConnected;
    return un;
  }

  let mounted = null;
  function route() {
    const here = /^\/contact\/?$/.test(location.pathname);
    if (mounted && (!here || !mounted.alive())) { mounted(); mounted = null; }
    if (!mounted && here) { try { mounted = mount(); } catch (e) { console.warn('contact', e); mounted = null; } }
  }
  // once the site's React has taken the page over (changing it earlier makes React rebuild the whole page)
  const go = () => setTimeout(() => { route(); setInterval(route, 150); }, 600);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();
