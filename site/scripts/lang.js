/* VAL FX: French / English (prototype).
   The site opens in French by default (what Google reads); English only when chosen. In French, every text of the page that has a translation below is swapped as it
   appears (the site's own texts and ours), and our scripts ask VFXT(text) for the sentences they cut into words or
   letters. The choice is kept in the browser (localStorage). An "EN / FR" switch sits in the top bar and on the intro.
   During the intro the page switches in place; once in the site, switching reloads the page in the other language. */
// ---------- the light mode: Android phones with a modest graphics chip (Redmi Note 11 Pro and the like) ----------
// Same site, same content, without what such a chip cannot redraw at each frame: full-screen filters and blurs, the
// "negative" menu bar, sharp 3D. Known from the name of the chip, or measured by the intro (intro.js) when it is not fluid.
// Kept in the browser. ?lite=1 / ?lite=0 to try it anywhere. iPhones, iPads and computers never get it.
// window.VFX_LITE + the class vfx-lite on <html> + the event "vfx-lite" when it comes on late.
(() => {
  if ('VFX_LITE' in window) return;
  window.VFX_LITE = false;
  const html = document.documentElement, asked = (/[?&]lite=([01])/.exec(location.search) || [])[1], store = v => { try { localStorage.setItem('vfx-lite', v); } catch (e) {} };
  // the phone's own scrolling, which follows the finger even when the page is busy; same calls as the smooth scrolling (Lenis)
  const native = { lite: true, stop() { html.style.overflow = 'hidden'; }, start() { html.style.overflow = ''; }, resize() {}, on() {}, raf() {}, destroy() {},
    scrollTo(to, o = {}) { const el = typeof to === 'string' ? document.querySelector(to) : to; const y = typeof to === 'number' ? to : el && el.getBoundingClientRect ? el.getBoundingClientRect().top + scrollY + (o.offset || 0) : 0; scrollTo({ top: y, behavior: o.immediate ? 'auto' : 'smooth' }); } };
  window.VFXLite = () => {
    if (window.VFX_LITE) return; window.VFX_LITE = true; html.classList.add('vfx-lite'); store('1');
    const old = window.VFXLenis; if (old && old.destroy) try { old.destroy(); } catch (e) {}
    window.VFXLenis = native; dispatchEvent(new Event('vfx-lite'));
  };
  const s = document.createElement('style');
  s.textContent = `html.vfx-lite *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
    html.vfx-lite #vn{mix-blend-mode:normal} html.vfx-lite #vn .logo.dk img{filter:invert(1)} html.vfx-lite #vn .burger.dk i{background:#000}
    html.vfx-lite .h-gap,html.vfx-lite .h-plus i{mix-blend-mode:normal!important}
    html.vfx-lite #vfx-story .vs-player{filter:none!important} html.vfx-lite #vt-reviews .glare,html.vfx-lite #vt-services .sv-c .h,html.vfx-lite .cl-c .h{display:none}`;
  (document.head || html).appendChild(s);
  // the heavy parts are built when the visitor is not scrolling (at the latest after `max` ms); elsewhere at once
  let touched = -1e9; ['touchstart', 'touchmove', 'scroll'].forEach(ev => addEventListener(ev, () => { touched = performance.now(); }, { passive: true, capture: true }));
  window.VFXQuiet = (max = 3000) => !window.VFX_LITE ? Promise.resolve() : new Promise(ok => { const t0 = performance.now(); (function look() { const n = performance.now(); if (n - t0 > max || n - touched > 350) return ok(); setTimeout(look, 80); })(); });
  if (asked === '0') { try { localStorage.removeItem('vfx-lite'); } catch (e) {} return; }
  if (asked === '1') return window.VFXLite();
  if (!/Android/.test(navigator.userAgent)) return;
  let kept = null; try { kept = localStorage.getItem('vfx-lite'); } catch (e) {}
  if (kept === '1') return window.VFXLite();
  if (kept === '0') return;                                                // (a good chip, seen before; the intro can still change that)
  let gpu = ''; try { const g = document.createElement('canvas').getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) {}
  const weak = /Mali-(4\d\d|T\d+|G3\d|G5\d|G7[126]\b)|Adreno \(TM\) ([1-5]\d\d|6[01]\d)\b|PowerVR|SwiftShader/i.test(gpu) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  if (weak) window.VFXLite(); else store('0');
})();
(() => {
  if (window.VFXT) return;
  const KEY = 'vfx-lang';
  let lang = 'fr';
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'fr'; } catch (e) {}
  window.VFX_LANG = lang;
  document.documentElement.lang = lang;

  const norm = s => String(s).replace(/\s+/g, ' ').trim();

  // ---------- the translations (English → French) ----------
  const D = {
    // top bar, menu, footer
    'Home': 'Accueil', 'Projects': 'Projets', 'About': 'À propos', 'Contact': 'Contact', 'Portfolio': 'Portfolio',
    'Connect': 'Réseaux', 'View': 'Voir', 'Drag': 'Glisser', 'Open': 'Ouvrir', 'Get in touch': 'Me contacter', 'Shop': 'Boutique', 'Sports templates': 'Templates sportifs',
    'Visit the shop ↗': 'Voir la boutique ↗', 'Let’s work together': 'Travaillons ensemble', 'Contact Now': 'Me contacter',
    // home: first screen
    'Crafting the Future of Sports': 'Graphiste sportif', 'Design.': '', 'Explore Now': 'Découvrir',
    '(About Us)': '(À propos)', '(Process)': '(Parcours)',
    // the big line under the first screen (the site shows it in several cuts, line by line)
    '3+ years™ in the game, sports visual creation, discipline, and creative ambition®.': '+3 ans sur le terrain, création de visuels sportifs, discipline et ambition créative®.',
    '3+ years™ in the game, sports visual': '+3 ans sur le terrain, création', 'creation, discipline, and creative': 'de visuels sportifs, discipline et ambition',
    '3+ years™ in the game,': '+3 ans sur le terrain,', 'sports visual creation,': 'création de visuels sportifs,', 'discipline, and creative': 'discipline et ambition',
    'ambition®.': 'créative®.',
    '(04) projects': '(04) projets', '(06) projects': '(06) projets', '(05) projects': '(05) projets', '(07) projects': '(07) projets', '(08) projects': '(08) projets', '© 2026 VAL FX. All rights reserved': '© 2026 VAL FX. Tous droits réservés', '© 2027 VAL FX. All rights reserved': '© 2027 VAL FX. Tous droits réservés',
    'Scroll to continue': 'Faites défiler',
    // boosters
    'Drag along the top to tear the pack open': 'Glissez le long du haut pour ouvrir le booster',
    'Pick a project': 'Choisissez un projet', 'Scroll to discover what comes next': 'Scrollez pour découvrir la suite',
    'Enter the project': 'Voir le projet', 'Back': 'Retour', 'Back to the packs': 'Retour aux boosters', 'Kings League Season': 'Saison Kings League', 'Matchday Design': 'Design jour de match', 'Sports Campaign': 'Campagne sportive', 'Season campaign': 'Campagne de saison', 'Campaign': 'Campagne', 'Athletes': 'Athlètes', 'Event': 'Événement', 'Matchday posters in story format': 'Affiches jour de match en format story', 'designed by VAL FX': 'conçu par VAL FX', 'Each card opens one project.': 'Chaque carte ouvre un projet.', 'Tear along the top line to open.': 'Déchirez le long de la ligne du haut pour ouvrir.', 'TEAR TO OPEN': 'DÉCHIRER POUR OUVRIR', 'Keep going, all the way across': 'Continuez, jusqu’au bout', 'Swipe across the pack to tear it open': 'Glissez sur le booster pour l’ouvrir', 'Drag across the pack to tear it open': 'Glissez sur le booster pour l’ouvrir', 'Choose your pack': 'Choisissez votre booster',
    'Coming soon · Tap to go back to the packs': 'Bientôt · Touchez pour revenir aux boosters',
    'Coming soon · Click to go back to the packs': 'Bientôt · Cliquez pour revenir aux boosters',
    'Swipe to turn the cards · Tap one to see it': 'Glissez pour tourner les cartes · Touchez-en une pour la voir',
    'Drag or use the arrows · Click a card to see it': 'Glissez ou utilisez les flèches · Cliquez sur une carte pour la voir',
    'Matchday posters, player announcements and milestone visuals for RB Leipzig, across the Bundesliga and the Champions League.': 'Affiches de match, annonces de joueurs et visuels de records pour le RB Leipzig, en Bundesliga et en Ligue des champions.',
    'The season identity of Panam All Starz in the Kings League: matchdays, line-ups, results and the club\'s big moments.': 'L’identité de la saison des Panam All Starz en Kings League : matchs, compositions, résultats et grands moments du club.',
    'Campaign visuals for Palms Bet around football fixtures and athletes, made for social media.': 'Visuels de campagne pour Palms Bet autour des matchs de football et des athlètes, pensés pour les réseaux sociaux.',
    'A personal series for players: transfers, milestones and the big games, in a matchday style.': 'Une série personnelle pour des joueurs : transferts, records et grands matchs, dans un style matchday.',
    'Every project, in one place.': 'Tous les projets, au même endroit.',
    // home: reviews
    'Reviews': 'Avis', 'Testimonial© — Reviews — Testimonial© — Reviews —': 'Témoignages© — Avis — Témoignages© — Avis —',
    'Hover ↻': 'Survolez ↻', 'View project ↗': 'Voir le projet ↗', 'Sports betting': 'Paris sportifs',
    'We really love the visuals, they look wonderful. Strong, polished and perfectly executed, with nothing to correct.': 'Nous adorons les visuels, ils sont superbes. Forts, soignés et parfaitement exécutés, sans rien à corriger.',
    'An incredible creative direction. A level of quality usually seen at the highest level, with a real impact on the club’s image.': 'Une direction créative incroyable. Un niveau de qualité qu’on voit d’habitude au plus haut niveau, avec un vrai impact sur l’image du club.',
    'Absolutely marvellous. A fresh, original approach that truly elevated our brand.': 'Absolument merveilleux. Une approche fraîche et originale qui a vraiment fait grandir notre marque.',
    // home: 360
    '(Worked for)': '(A travaillé pour)', 'Spain': 'Espagne', 'Germany': 'Allemagne', 'England': 'Angleterre', 'Saudi Arabia': 'Arabie saoudite',
    'Bulgaria': 'Bulgarie', 'Switzerland': 'Suisse', 'Turkey': 'Turquie', 'Australia': 'Australie', 'Austria': 'Autriche',
    'Greece': 'Grèce', 'Brazil': 'Brésil', 'Italy': 'Italie', 'Poland': 'Pologne', 'Argentina': 'Argentine', 'United States': 'États-Unis', 'United Arab Emirates': 'Émirats arabes unis', 'Ivory Coast': 'Côte d’Ivoire', 'Norway': 'Norvège', 'Netherlands': 'Pays-Bas',
    'We Are Faster, Better And Cheaper"': 'Plus rapide, meilleur et moins cher"',
    // projects page
    'Latest': 'Récents', 'A curated collection of structured visuals and modern digital systems': 'Une sélection de visuels structurés et de systèmes digitaux modernes',
    '(Projects)': '(Projets)', 'Sports Graphic Designer': 'Graphiste sportif', 'We Are Here': 'Nous sommes là',
    'Social media rebrands, matchday visuals and campaigns for clubs, leagues and athletes,': 'Refontes réseaux sociaux, visuels de match et campagnes pour clubs, ligues et athlètes,',
    'built on sports industry know-how and tailored to every brief.': 'fondés sur la connaissance du sport et adaptés à chaque brief.',
    'Over four years of experience in the sports industry, now at the service of your projects.': 'Plus de quatre ans d’expérience dans le sport, au service de vos projets.',
    'Matchday after matchday': 'Match après match', 'Open the pack': 'Ouvrez le booster', 'Series 01': 'Série 01',
    'Every project, a card': 'Chaque projet, une carte', 'Coming soon': 'Bientôt',
    'BUNDESLIGA EDITION': 'ÉDITION BUNDESLIGA', 'KINGS LEAGUE EDITION': 'ÉDITION KINGS LEAGUE', 'CLUB EDITION': 'ÉDITION CLUB',
    'CREATOR EDITION': 'ÉDITION CRÉATEUR', 'CAMPAIGN EDITION': 'ÉDITION CAMPAGNE', 'PLAYERS EDITION': 'ÉDITION JOUEURS',
    'Matchday Design · Social media': 'Design matchday · Réseaux sociaux', 'Kings League Season · Season campaign': 'Saison Kings League · Campagne de saison',
    'Grenoble Foot 38 · Club': 'Grenoble Foot 38 · Club', 'Michou × Lego · Event': 'Michou × Lego · Événement',
    'Sports Campaign · Campaign': 'Campagne sportive · Campagne', 'Matchday Visuals · Athletes': 'Visuels matchday · Athlètes', 'Players': 'Joueurs',
    // about
    'From Angoulême to Grenoble · scroll, or click a point': 'D’Angoulême à Grenoble · faites défiler, ou cliquez sur un point',
    'Where it all started: bac in hand, and the first visuals made on a phone turning into first clients.': 'Là où tout a commencé : le bac en poche, et les premiers visuels faits sur téléphone qui deviennent les premiers clients.',
    'LISAA Bordeaux · Bachelor in Graphic Design': 'LISAA Bordeaux · Bachelor Design graphique',
    'Art school: typography, layout and art direction, the fundamentals behind every sports visual.': 'École d’art : typographie, mise en page et direction artistique, les bases de chaque visuel sportif.',
    '2026 · 1 month': '2026 · 1 mois', 'Internship · Kings League · Panam All Starz (PFUT)': 'Stage · Kings League · Panam All Starz (PFUT)',
    'Matchday content in the heat of the Kings League: fast turnarounds, huge audiences.': 'Du contenu matchday au cœur de la Kings League : délais courts, audiences énormes.',
    'Since August 2026': 'Depuis août 2026', 'Work-study · Grenoble Foot 38': 'Alternance · Grenoble Foot 38',
    'Designing for a pro club week in, week out: matchdays, signings, partners.': 'Créer pour un club pro semaine après semaine : matchs, recrues, partenaires.',
    // services
    'Services': 'Services', 'Digital content': 'Contenu digital', 'Social media': 'Réseaux sociaux', 'Ads': 'Publicité',
    'Identity & branding': 'Identité & branding', 'Art direction': 'Direction artistique', 'Custom projects': 'Projets sur mesure',
    'Freelance support': 'Renfort freelance',
    'Matchday posters, campaign visuals and social media posts.': 'Affiches de match, visuels de campagne et posts pour les réseaux sociaux.',
    'Logos, colour systems and templates: one visual language on every platform.': 'Logos, systèmes de couleurs et templates : un seul langage visuel sur toutes les plateformes.',
    'Print, merch, programs, and creative support for clubs and agencies.': 'Print, merch, programmes et renfort créatif pour les clubs et les agences.',
    // contact
    'Matchday visuals': 'Visuels matchday', 'Social media campaign': 'Campagne réseaux sociaux', 'Something else': 'Autre chose',
    'Hi Val, I’m': 'Salut Val, je suis', 'first name': 'prénom', 'last name': 'nom', 'from': 'de', 'club, brand, team': 'club, marque, équipe',
    'I need': 'J’ai besoin de', 'Reach me at': 'Mon e-mail :', 'you@email.com': 'vous@email.com',
    'A few words about the project (optional)': 'Quelques mots sur le projet (facultatif)', 'Send': 'Envoyer',
    'Thanks, I’ll get back to you soon.': 'Merci, je vous réponds très vite.', 'Copied ✓': 'Copié ✓', 'Sending…': 'Envoi…', 'The message did not go through. Write to me at valfxmail@icloud.com.': 'Le message n’est pas parti. Écrivez-moi à valfxmail@icloud.com.',
    'Your first name, please.': 'Votre prénom, s’il vous plaît.', 'An e-mail address I can reply to.': 'Une adresse e-mail où vous répondre.',
    // intro
    'Skip intro': 'Passer l’intro', 'Etsy store ↗': 'Boutique Etsy ↗', 'Enter the site': 'Entrer sur le site', 'Socials': 'Réseaux',
    '& contact': '& contact', 'Sound on': 'Son activé', 'Sound off': 'Son coupé',
    'Swipe to move · Tap a screen to enter': 'Glissez pour bouger · Touchez un écran pour entrer',
    'Move with ← →, drag or scroll · Click a screen to enter': 'Bougez avec ← →, glissez ou faites défiler · Cliquez sur un écran pour entrer'
  };
  // texts our scripts pass whole (with their line breaks), cut into words or letters afterwards
  const RAW = {
    'What I bring\nto the game': 'Ce que\nj’apporte',
    '360° of': '360°', 'Impact': 'd’impact',
    'The road<br>so far': 'Mon<br>parcours', 'They<br>trusted me': 'Ils m’ont<br>fait confiance',
    'Clubs, brands &amp; creators': 'Clubs, marques &amp; créateurs',
    'Let’s<br>talk.': 'Parlons<br>projet.', 'Message<br>sent ✓': 'Message<br>envoyé ✓',
    'Valentin Michaut — sports graphic designer for four years, creating visuals for clubs, leagues and athletes.': 'Valentin Michaut — graphiste sportif depuis quatre ans : je crée des visuels pour des clubs, des ligues et des athlètes.',
    'The emotion of the pitch, turned into visuals that clubs, brands and athletes trust. From matchday posters to full campaigns.': 'L’émotion du terrain, transformée en visuels qui inspirent confiance aux clubs, aux marques et aux athlètes. De l’affiche de match à la campagne complète.',
    'Project cards': 'cartes projet', 'cards': 'cartes', 'COMING SOON': 'BIENTÔT', 'The': 'La', 'Collection': 'Collection',
    'Each pack holds one project. Here is the whole series, laid out like a binder: click a card to open its project.': 'Chaque booster contient un projet. Voici toute la série, rangée comme dans un classeur : cliquez sur une carte pour ouvrir son projet.',
    'Each pack holds one project. Here is the whole series, laid out like a binder: tap a card to open its project.': 'Chaque booster contient un projet. Voici toute la série, rangée comme dans un classeur : touchez une carte pour ouvrir son projet.'
  };
  // texts the site cuts into one element per word: matched on the whole sentence, the words handed out again
  const PHRASES = {
    '3+ years™ in the game, sports visual creation, discipline, and creative ambition®.': '+3 ans sur le terrain, création de visuels sportifs, discipline et ambition créative®.'
  };
  // words that only mean something where they stand: [where, English, French]
  const SCOPED = [
    ['section[data-framer-name="Hero"] [data-framer-name="Services"]', 'Sport', 'Graphiste'],
    ['section[data-framer-name="Hero"] [data-framer-name="Services"]', 'Graphic', 'du'],
    ['section[data-framer-name="Hero"] [data-framer-name="Services"]', 'Designer', 'sport']];
  const DN = {}; Object.keys(D).forEach(k => { DN[norm(k)] = D[k]; });
  Object.keys(RAW).forEach(k => { if (k.length > 12 && !/<br>|\n/.test(k)) DN[norm(k)] = RAW[k]; });   // whole sentences also appear as they are
  const PN = {}; Object.keys(PHRASES).forEach(k => { PN[norm(k)] = PHRASES[k]; });

  // ---------- the texts changed by hand (edit mode below): { en: {shown text: new text}, fr: {...} }, in scripts/texts.json ----------
  let OV = { en: {}, fr: {} };
  try { const x = new XMLHttpRequest(); x.open('GET', '/scripts/texts.json?t=' + Date.now(), false); x.send(); if (x.status === 200) { const j = JSON.parse(x.responseText); OV = { en: j.en || {}, fr: j.fr || {} }; } } catch (e) {}
  const ov = t => { const o = OV[lang]; if (!o) return t; const k = norm(t); return o[k] != null ? o[k] : t; };
  const hasOV = () => Object.keys(OV[lang] || {}).length > 0;
  const active = () => lang === 'fr' || hasOV() || editing;
  let editing = false;

  window.VFXT = s => {
    if (s == null) return s;
    let r = s;
    if (lang === 'fr') { if (RAW[s] != null) r = RAW[s]; else { const k = norm(s); if (DN[k] != null) r = DN[k]; } }
    return ov(r);
  };

  // ---------- swapping the page's texts ----------
  const orig = new Map();                                                   // node → its English text (to switch back in place)
  const SKIP = 'script,style,noscript,textarea,#__framer-badge-container,#__framer-editorbar-container';
  // the site's own page (#main) is built by React from the same texts: touching them before React has taken the page over
  // makes it throw the page away and build it again (flicker, slow start). So the site's texts change once it is ready
  let ready = false;
  const early = n => !ready && n.parentElement && n.parentElement.closest('#main');
  function frText(n) {
    if (early(n)) return;
    const v = n.nodeValue; if (!v || !/[A-Za-zÀ-ÿ0-9]/.test(v)) return;
    if (n.parentElement && n.parentElement.isContentEditable) return;       // being typed in
    const k = norm(v); let fr = lang === 'fr' ? DN[k] : null;
    if (fr == null && lang === 'fr') { const p = n.parentElement; const sc = p && SCOPED.find(([sel, en]) => en === k && p.closest(sel)); if (sc) fr = sc[2]; }
    fr = ov(fr == null ? k : fr);                                           // then what was written by hand, if anything
    if (fr === k) return;
    const pe = n.parentElement; if (pe && pe.closest(SKIP)) return;
    if (!orig.has(n)) orig.set(n, v);
    n.nodeValue = v.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + fr + b);
  }
  function frAttr(el) {
    if (lang !== 'fr' || (!ready && el.closest && el.closest('#main'))) return;
    ['placeholder', 'aria-label'].forEach(a => { const v = el.getAttribute && el.getAttribute(a); if (!v) return; const fr = DN[norm(v)]; if (fr != null && fr !== v) { if (!orig.has(el)) orig.set(el, { attr: a, v }); el.setAttribute(a, fr); } });
  }
  function frPhrase(el) {                                                   // a sentence cut into words by the site
    if (lang !== 'fr' || (!ready && el.closest('#main'))) return;
    const k = norm(el.textContent || ''); const fr = PN[k]; if (fr == null) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = []; let n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    if (nodes.length < 2) return;
    const words = fr.split(' '), per = Math.max(1, Math.ceil(words.length / nodes.length));
    nodes.forEach((t, i) => { if (!orig.has(t)) orig.set(t, t.nodeValue); const part = words.slice(i * per, i === nodes.length - 1 ? undefined : (i + 1) * per).join(' '); t.nodeValue = part ? part + ' ' : ''; });
  }
  function apply(root) {
    if (!active() || !root) return;
    if (root.nodeType === 3) return frText(root);
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP)) return;
    frAttr(root);
    root.querySelectorAll && root.querySelectorAll('[placeholder],[aria-label]').forEach(frAttr);
    // whole sentences first (the site cuts some into words or lines), then single texts
    if (root.matches && root.matches('p,h1,h2,h3,h4,.vx-ttl')) frPhrase(root);
    root.querySelectorAll && root.querySelectorAll('p,h1,h2,h3,h4,.vx-ttl').forEach(frPhrase);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(frText);
  }
  let busy = false;
  const mo = new MutationObserver(ms => {
    if (!active() || busy) return;
    busy = true;
    try {
      ms.forEach(m => {
        if (m.type === 'characterData') frText(m.target);
        else if (m.type === 'attributes') frAttr(m.target);
        else m.addedNodes.forEach(apply);
        if (m.type === 'childList' && m.target.closest && m.target.closest('p,h1,h2,h3,h4,.vx-ttl')) frPhrase(m.target.closest('p,h1,h2,h3,h4,.vx-ttl'));
      });
    } finally { busy = false; }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label'] });
  if (active()) apply(document.documentElement);
  const go = () => setTimeout(() => { ready = true; if (active()) apply(document.documentElement); requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('vfx-top-in'))); }, 700);   // (then the hero's small text may show: site.js)   // React is done with the page shortly after load
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });

  // ---------- edit mode (on this computer only): click any text, type, click elsewhere; saved to scripts/texts.json ----------
  const local = false;                                                     // (edit mode switched off: the texts were written; set back to the hostname test to use it again)
  function textAt(x, y) {                                                  // the text under the pointer (even where clicks pass through)
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, best = null, bestA = 1e12; const r = document.createRange();
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      const pe = n.parentElement; if (!pe || pe.closest(SKIP + ',.vfx-edit-ui,.vfx-lang')) continue;
      r.selectNodeContents(n);
      for (const b of r.getClientRects()) if (x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2) {
        const cs = getComputedStyle(pe); if (cs.visibility === 'hidden' || +cs.opacity === 0) break;
        const a = b.width * b.height; if (a < bestA) { bestA = a; best = n; } break;
      }
    }
    return best;
  }
  function save() {
    const tag = document.querySelector('.vfx-edit-ui .st');
    if (tag) tag.textContent = 'Enregistrement…';
    fetch('/__texts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(OV) })
      .then(r => { if (tag) tag.textContent = r.ok ? 'Enregistré ✓' : 'Pas enregistré ✗'; }).catch(() => { if (tag) tag.textContent = 'Pas enregistré ✗'; });
  }
  function startEdit(n, x, y) {
    const el = n.parentElement; if (el.isContentEditable) return;
    const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) nodes.push([t, t.nodeValue]);
    el.setAttribute('contenteditable', 'plaintext-only'); el.dataset.vfxEdit = '1';
    el.focus();
    { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }   // all selected: typing replaces it (a second click places the cursor)
    const key = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } if (e.key === 'Escape') { nodes.forEach(([t, v]) => { if (t.isConnected) t.nodeValue = v; }); el.blur(); } e.stopPropagation(); };
    const done = () => {
      el.removeEventListener('keydown', key, true); el.removeEventListener('blur', done);
      el.removeAttribute('contenteditable'); delete el.dataset.vfxEdit;
      let changed = false; const o = OV[lang] || (OV[lang] = {});
      nodes.forEach(([t, v]) => {
        if (!t.isConnected || t.nodeValue === v) return;
        const before = norm(v), after = norm(t.nodeValue);
        // keyed on the text as first shown (if it was already changed by hand, on its original wording)
        const src = Object.keys(o).find(k => o[k] === before) || before;
        if (after === src) delete o[src]; else o[src] = after;
        changed = true;
      });
      if (!nodes.some(([t]) => t.isConnected)) {                          // the browser rebuilt the text: keep it whole
        const before = norm(nodes.map(([, v]) => v).join('')), after = norm(el.textContent);
        if (before !== after) { o[Object.keys(o).find(k => o[k] === before) || before] = after; changed = true; }
      }
      if (changed) save();
    };
    el.addEventListener('keydown', key, true); el.addEventListener('blur', done);
  }
  function editMode(on) {
    editing = on; document.documentElement.classList.toggle('vfx-editing', on);
    const b = document.querySelector('.vfx-edit-ui');
    if (b) { b.querySelector('.go').textContent = on ? 'Terminer' : '✎ Modifier les textes'; b.querySelector('.hint').style.display = on ? '' : 'none'; }
    if (on && window.VFXLenis) window.VFXLenis.stop(); else if (window.VFXLenis) window.VFXLenis.start();
  }
  const stopIfEditing = e => {
    if (!editing || (e.target.closest && e.target.closest('.vfx-edit-ui'))) return;
    if (e.target.isContentEditable) return;
    e.stopPropagation();
    if (e.type === 'click') {
      e.preventDefault();
      const n = textAt(e.clientX, e.clientY); if (n) startEdit(n, e.clientX, e.clientY);
    }
  };
  if (local) {
    ['click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(ev => addEventListener(ev, stopIfEditing, true));
    const ui = () => {
      if (!document.body || document.querySelector('.vfx-edit-ui')) return;
      const b = document.createElement('div'); b.className = 'vfx-edit-ui';
      b.innerHTML = '<button type="button" class="go">✎ Modifier les textes</button><span class="hint" style="display:none">Clique sur un texte, écris, puis Entrée · Échap annule · <b class="st"></b></span>';
      b.querySelector('.go').addEventListener('click', () => editMode(!editing));
      document.body.appendChild(b);
    };
    if (document.body) ui(); else addEventListener('DOMContentLoaded', ui);
    setInterval(ui, 1000);
  }

  // ---------- switching ----------
  // live (during the intro): the page's texts change in place; otherwise the page reloads in the other language
  function set(l, live) {
    if (l === lang) return;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    if (!live) { try { sessionStorage.setItem('vfx-intro-seen', '1'); } catch (e) {} location.reload(); return; }
    lang = l; window.VFX_LANG = l; document.documentElement.lang = l;
    // texts written in French in the page itself, their English in data-en
    busy = true;
    document.querySelectorAll('[data-en]').forEach(el => { if (el._fr == null && l === 'en') el._fr = el.innerHTML; const h = l === 'en' ? el.dataset.en : el._fr; if (h != null) el.innerHTML = h; });
    busy = false;
    if (l === 'fr') apply(document.documentElement);
    else { busy = true; orig.forEach((v, n) => { if (typeof v === 'string') n.nodeValue = v; else n.setAttribute(v.attr, v.v); }); orig.clear(); busy = false; }
    document.querySelectorAll('.vfx-lang').forEach(paint);
  }
  const paint = el => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  window.VFXLangUI = (opts = {}) => {
    const el = document.createElement('div'); el.className = 'vfx-lang' + (opts.cls ? ' ' + opts.cls : '');
    el.innerHTML = '<button type="button" data-l="en" aria-label="English">EN</button><i>/</i><button type="button" data-l="fr" aria-label="Français">FR</button>';
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); set(b.dataset.l, typeof opts.live === 'function' ? opts.live() : !!opts.live); }));
    paint(el); return el;
  };
  window.VFXLangSet = set;

  const css = document.createElement('style');
  css.textContent = `
    .vfx-lang{display:inline-flex;align-items:center;gap:6px;font:500 13px "BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;letter-spacing:-.02em;color:#fff;pointer-events:auto}
    .vfx-lang button{all:unset;cursor:pointer;opacity:.45;transition:opacity .3s ease;padding:4px 2px}
    .vfx-lang button.on,.vfx-lang button:hover{opacity:1}
    .vfx-lang i{font-style:normal;opacity:.3}
    #vn nav .vfx-lang{align-self:center}
    .vfx-edit-ui{position:fixed;left:16px;bottom:16px;z-index:2147483600;display:flex;align-items:center;gap:12px;font:500 13px "BDO Grotesk Variable","BDO Grotesk",Inter,sans-serif;letter-spacing:-.02em;color:#fff;background:rgba(20,20,22,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 8px 6px 6px}
    .vfx-edit-ui .go{all:unset;cursor:pointer;background:#fff;color:#000;border-radius:999px;padding:7px 14px;font-weight:600}
    .vfx-edit-ui .hint{padding-right:8px;opacity:.85} .vfx-edit-ui .st{font-weight:600}
    html.vfx-editing [data-vfx-edit]{outline:2px dashed #ff3b3b!important;outline-offset:4px;cursor:text!important;-webkit-user-select:text!important;user-select:text!important}
    html.vfx-editing body{cursor:text}
    #vn-menu .vfx-lang{font-size:18px;margin-top:4vh}
    @media (max-width:700px){ #vn .vfx-lang{display:none} }`;
  (document.head || document.documentElement).appendChild(css);
  // the switch in the top bar and in the phone menu (they are built by nav.js)
  (function addToBar() {
    const vn = document.getElementById('vn'), mn = document.getElementById('vn-menu');
    if (vn && !vn.querySelector('.vfx-lang')) (vn.querySelector('nav') || vn).appendChild(window.VFXLangUI());
    if (mn && !mn.querySelector('.vfx-lang')) mn.appendChild(window.VFXLangUI());
    if (!vn || !mn) setTimeout(addToBar, 200);
  })();
})();
