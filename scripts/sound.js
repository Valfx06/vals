/* VAL FX sound, shared by every page: the ambient music (generated live, no audio file), the intro's whooshes and
   the small "♪ Sound on / off" button. Loaded once per page load and kept for the whole visit: moving between pages
   inside the site does not reload it, so the music never stops. A full page load (a refresh) starts it again on the
   first click / tap / key press, because browsers hold sound until the visitor interacts; if the visitor turned the
   sound off, it stays off (remembered in this browser). */
(() => {
  if (window.VFXSound) return;
  let ctx = null, master = null;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = .6; master.connect(ctx.destination); } catch (e) {}
  const pref = () => { try { return localStorage.getItem('vfx-sound'); } catch (e) { return null; } };
  const setPref = v => { try { localStorage.setItem('vfx-sound', v); } catch (e) {} };
  let muted = pref() === 'off';
  const listeners = new Set();
  const notify = () => listeners.forEach(f => f());
  const running = () => !!ctx && ctx.state === 'running';

  // ---------- music: slow pad chords, deep sub, sparse glassy notes through a long echo and reverb ----------
  let tune = null;
  function music() {
    if (tune || !ctx) return tune;
    const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(master);
    const rev = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 4.5), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    rev.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .6; rev.connect(wet).connect(bus);
    const dry = ctx.createGain(); dry.gain.value = .45; dry.connect(bus);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000; lp.Q.value = .4; lp.connect(dry); lp.connect(rev);
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = .05; lfoG.gain.value = 420; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
    const delay = ctx.createDelay(1); delay.delayTime.value = .42;
    const fb = ctx.createGain(); fb.gain.value = .4; delay.connect(fb).connect(delay);
    const echo = ctx.createGain(); echo.gain.value = .35; delay.connect(echo); echo.connect(rev); echo.connect(dry);
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const chords = [[57, 64, 67, 71, 74], [53, 60, 64, 67, 72], [48, 55, 59, 62, 64], [55, 62, 66, 69, 71]];   // Am9 · Fmaj9 · Cmaj9 · G6/9
    const BAR = 6;
    let next = ctx.currentTime + .1, idx = 0;
    function bar(time, notes) {
      notes.forEach(n => [-7, 7].forEach(det => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = mtof(n); o.detune.value = det;
        g.gain.setValueAtTime(0, time); g.gain.linearRampToValueAtTime(.03, time + 2.5);
        g.gain.setValueAtTime(.03, time + BAR - .5); g.gain.linearRampToValueAtTime(0, time + BAR + 2.5);
        o.connect(g).connect(lp); o.start(time); o.stop(time + BAR + 2.6);
      }));
      const sub = ctx.createOscillator(), sg = ctx.createGain();
      sub.type = 'sine'; sub.frequency.value = mtof(notes[0] - 12);
      sg.gain.setValueAtTime(0, time); sg.gain.linearRampToValueAtTime(.11, time + 2); sg.gain.linearRampToValueAtTime(0, time + BAR + 2);
      sub.connect(sg).connect(dry); sub.start(time); sub.stop(time + BAR + 2.1);
      for (let k = 0; k < BAR / .5; k++) if (Math.random() < .33) {
        const t = time + k * .5, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = mtof(notes[Math.floor(Math.random() * notes.length)] + 24);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
        o.connect(g); g.connect(delay); g.connect(rev); o.start(t); o.stop(t + 1.3);
      }
    }
    // scheduled ahead in small steps; when the tab was asleep, it skips what it missed instead of piling it up
    setInterval(() => { if (next < ctx.currentTime) next = ctx.currentTime + .1; while (next < ctx.currentTime + BAR) { bar(next, chords[idx++ % chords.length]); next += BAR; } }, 400);
    bus.gain.setValueAtTime(0, ctx.currentTime); bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 4);
    tune = { level: v => bus.gain.setTargetAtTime(v, ctx.currentTime, .8) };
    return tune;
  }

  // ---------- effects for the intro ----------
  function whoosh(dur, f0, f1, peak, pan = 0) {
    if (!running()) return;
    const t = ctx.currentTime, n = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let out = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.setValueAtTime(pan, t); p.pan.linearRampToValueAtTime(-pan * .3, t + dur); g.connect(p); out = p; }
    src.connect(bp).connect(g); out.connect(master);
    src.start(t); src.stop(t + dur);
  }
  function thump() {
    if (!running()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(38, t + .45);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(g).connect(master); o.start(t); o.stop(t + .55);
  }

  // ---------- on / off ----------
  function on() { if (!ctx) return Promise.resolve(); muted = false; setPref('on'); music(); return ctx.resume().then(notify, notify); }
  function off() { if (!ctx) return Promise.resolve(); muted = true; setPref('off'); return ctx.suspend().then(notify, notify); }
  // start at the first interaction anywhere, unless the visitor turned it off
  const unlock = e => {
    if (!ctx || muted || running()) return;
    if (e && e.target && e.target.closest && e.target.closest('.valfx-sound,[data-vfx-sound]')) return;   // the buttons handle themselves
    music(); ctx.resume().then(notify, notify);
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));
  if (ctx && !muted) { music(); ctx.resume().then(notify, notify); }
  if (ctx) ctx.addEventListener && ctx.addEventListener('statechange', notify);

  // the persistent button (hidden while the intro is playing: it has its own)
  let btn = null;
  function button(show = true) {
    if (!ctx) return;
    if (!btn) {
      btn = document.createElement('button'); btn.className = 'valfx-sound'; btn.type = 'button';
      btn.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147482000;font:11px "BDO Grotesk",Inter,sans-serif;color:#fff;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:7px 12px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)';
      const show = () => { btn.textContent = running() ? '♪ Sound on' : '♪ Sound off'; };
      btn.addEventListener('click', () => (running() ? off() : on()));
      listeners.add(show); show();
      (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => document.body.appendChild(btn));
    }
    btn.style.display = show ? '' : 'none';
  }

  window.VFXSound = { ctx, master, running, on, off, music, whoosh, thump, button, subscribe: f => (listeners.add(f), () => listeners.delete(f)), get muted() { return muted; } };
  // on every page except while the intro runs (the intro calls button(true) when it ends)
  if (!window.VFX_INTRO_PENDING) button(true);
  else setTimeout(() => { window.VFX_INTRO_PENDING = false; button(true); }, 180000);   // safety net if the intro never ends
})();
