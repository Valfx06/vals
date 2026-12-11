/* VAL FX: a client's logo turned black on a transparent background, trimmed to the logo itself (used on the map's card
   of the About page). The same function as in site3d.js (home page), which defines it there for the home page and the
   Projects page; when those pages are rewritten, they can load this file instead.
   VFXBlackLogo(src, mode) → Promise of a picture (data URL), or null. mode: 'dark' (dark logo on light), 'light' (light
   logo on dark), 'key' (white logo on a coloured background). */
(() => {
  if (window.VFXBlackLogo) return;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  function blackLogo(src, mode) {
    return new Promise(res => {
      const im = new Image(); im.onload = () => {
        const w = im.naturalWidth || 600, h = im.naturalHeight || 600, k = Math.min(1, 900 / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
        const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
        let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
        for (let i = 0; i < px.length; i += 4) {
          const r = px[i], gg = px[i + 1], b = px[i + 2], a = px[i + 3] / 255, lum = (.2126 * r + .7152 * gg + .0722 * b) / 255, sat = (Math.max(r, gg, b) - Math.min(r, gg, b)) / 255;
          const al = mode === 'light' ? a * clamp((lum - .25) / .5) : mode === 'key' ? clamp((lum - .8) / .12) * clamp((.25 - sat) / .15) : a * clamp((.93 - lum) / .45);
          px[i] = px[i + 1] = px[i + 2] = 0; px[i + 3] = Math.round(al * 255);
          if (al > .08) { const j = i / 4, x = j % c.width, y = (j / c.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        g.putImageData(d, 0, 0);
        if (x1 <= x0) return res(null);
        const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;   // trimmed to the logo itself
        o.getContext('2d').drawImage(c, -x0, -y0); res(o.toDataURL());
      };
      im.onerror = () => res(null); im.src = src;
    });
  }

  window.VFXBlackLogo = blackLogo;
})();
