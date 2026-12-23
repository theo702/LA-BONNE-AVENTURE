/* Accueil — film d'ouverture, lettres géantes, dessins qui se tracent, écran qui s'allume.
   Aucune dépendance. Le défilement reste celui du téléphone : on lit la position, on ne la force jamais. */
(function () {
  'use strict';
  var html = document.documentElement, calme = matchMedia('(prefers-reduced-motion: reduce)');
  var petit = matchMedia('(max-width: 899px)'), eco = navigator.connection && navigator.connection.saveData;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function entre(v, a, b) { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }

  /* ---- Dessins ---- */
  function poser(d) {
    var x = (window.LBA_DESSINS || {})[d.getAttribute('data-d')]; if (!x) return;
    d.innerHTML = '<svg viewBox="' + x[0] + '" focusable="false">' + x[1] + '</svg>';
    $$('.trait', d).forEach(function (t, i) { t.style.setProperty('--n', i); });
  }
  $$('.ds').forEach(poser);

  /* ---- Phrase : chaque mot s'encre au passage ---- */
  var mots = [], P = $('.mots');
  function decouper() {
    if (!P || calme.matches) return;
    Array.prototype.slice.call(P.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) { mots.push(n); return; }
      var f = document.createDocumentFragment();
      n.nodeValue.split(/( +)/).forEach(function (m) {
        if (!m.trim()) { f.appendChild(document.createTextNode(m)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = m; f.appendChild(s); mots.push(s);
      });
      P.replaceChild(f, n);
    });
  }
  decouper();
  // autre langue : la phrase est réécrite avec ses dessins, puis redécoupée
  var langue = 'fr';
  function traduire() {
    var I = window.LBA_I18N; if (!P || !I || I.lang === langue) return; langue = I.lang;
    var v = {}; ['lit', 'lampe', 'cafe', 'bateau'].forEach(function (d) { v[d] = '<span class="ds" data-d="' + d + '" aria-hidden="true"></span>'; });
    P.innerHTML = I.t('av.phrase', v); mots = []; $$('.ds', P).forEach(poser); decouper();
    if (calme.matches) $$('.ds', P).forEach(function (d) { d.classList.add('on'); });
  }
  function dire(k, fr) { var I = window.LBA_I18N; return I ? I.t(k) : fr; }

  /* ---- Mesures (hors défilement, pour ne jamais faire ramer) ---- */
  var ouv = $('.ouv'), fixe = $('.ouv-fixe'), cine = $('.cine'), cf = $('.cine-fixe'), bal = $('.balade'), ch = $('.chemin'), trace = $('.chemin path');
  var gl = $$('[data-glisse]'), ph = $$('.ph1 img'), salles = $$('.salle'), tons = $$('[data-ton]'), M = {}, W, H;
  // hors français, la taille des mots géants se cale sur leur largeur réelle
  var rg = document.createRange();
  function em(e) { rg.selectNodeContents(e); return rg.getBoundingClientRect().width / parseFloat(getComputedStyle(e).fontSize); }
  function ajuster() { $$('.salle .geant').forEach(function (e) { e.style.setProperty('--k', Math.max(3.4, em(e) + .03).toFixed(2)); }); var f = $('.fin .geant'); f.style.setProperty('--k', Math.max(3.6, em(f) + .04).toFixed(2)); }
  function haut(e) { var y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }
  function mesurer() {
    W = innerWidth; H = fixe ? fixe.offsetHeight : innerHeight;
    salles.forEach(function (s) { s.style.position = 'relative'; s.style.top = '0'; });
    if (window.LBA_I18N && LBA_I18N.lang !== 'fr') ajuster();
    M.ouv = [haut(ouv), ouv.offsetHeight]; M.cine = [haut(cine), cine.offsetHeight]; M.bal = [haut(bal), bal.offsetHeight]; var rs = $('#booking'); M.resa = rs && [haut(rs), rs.offsetHeight];
    M.gl = gl.map(function (e) { return [haut(e), e.offsetHeight, petit.matches || e.closest('.autour') ? e.offsetWidth : 0]; });
    M.ph = ph.map(function (e) { return [haut(e.parentNode), e.parentNode.offsetHeight]; });
    M.ton = tons.map(function (e) { return [haut(e), e.getAttribute('data-ton')]; });
    M.p = P ? [haut(P), P.offsetHeight] : [0, 1];
    var hs = salles.map(function (s) { return s.offsetHeight; });
    salles.forEach(function (s, i) { s.style.position = ''; s.style.top = Math.min(0, innerHeight - hs[i]) + 'px'; });
    // rayon du rond : de « tout l'écran » à la taille du logo géant
    M.r0 = Math.hypot(W / 2, H * .55) + 4; M.r1 = petit.matches ? Math.min(W * .43, H * .27) : Math.min(W * .27, H * .39);
    M.rt = Math.hypot(W / 2 - 30, H * (petit.matches ? .55 : .5) - 100); // en dessous, le texte du bas est sorti du film
    fixe.style.setProperty('--cy', petit.matches ? '45%' : '50%');
    // le chemin passe par chaque lieu
    var b = bal.getBoundingClientRect(), pts = $$('li', bal).map(function (li) { var c = ($('.lune', li) || $('.ds', li)).getBoundingClientRect(); return [c.left - b.left + c.width / 2, c.top - b.top + c.height / 2]; });
    var d = 'M' + (b.width * .5) + ' -40', q = [b.width * .5, -40];
    pts.concat([[b.width * .5, b.height + 70]]).forEach(function (p) { var m = (p[1] - q[1]) * .5; d += 'C' + q[0] + ' ' + (q[1] + m) + ' ' + p[0] + ' ' + (p[1] - m) + ' ' + p[0] + ' ' + p[1]; q = p; });
    ch.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height); trace.setAttribute('d', d);
  }

  /* ---- Une seule boucle, avec un peu d'inertie ---- */
  var y = scrollY, tourne = false, dernier = {};
  function mettre(e, k, v) { var c = k + (e.__id = e.__id || Math.random()); if (dernier[c] !== v) { dernier[c] = v; e.style.setProperty(k, v); } }
  function dessiner() {
    var i, m, p, bas = y + H;
    if (y < M.ouv[0] + M.ouv[1]) {
      p = borne((y - M.ouv[0]) / (M.ouv[1] - H), 0, 1);
      var e = entre(p, .02, .82), r = M.r0 * Math.pow(M.r1 / M.r0, e);
      mettre(fixe, '--p', e.toFixed(4)); mettre(fixe, '--rayon', r.toFixed(1) + 'px');
      ouv.classList.toggle('ferme', r < M.rt);
    }
    for (i = 0; i < gl.length; i++) { m = M.gl[i]; if (m[0] < bas + 300 && m[0] + m[1] > y - H) {
      var s = +gl[i].getAttribute('data-glisse'), t = borne((bas - m[0]) / (H * 1.15), 0, 1), long = Math.max(0, m[2] - W), a = long + W * .1;
      // le mot tient dans l'écran : il glisse puis se pose ; plus large que l'écran : il défile en entier
      mettre(gl[i], '--x', (m[2] <= W * 1.02 ? -s * W * .22 * (1 - entre(t, .1, .8)) : s < 0 ? W * .16 - t * a : -a + t * (a + W * .02)).toFixed(1) + 'px'); } }
    for (i = 0; i < ph.length; i++) { m = M.ph[i]; if (m[0] < bas && m[0] + m[1] > y) mettre(ph[i], '--y', (-10.5 * borne((bas - m[0]) / (H + m[1]), 0, 1)).toFixed(2) + '%'); }
    if (P && M.p[0] < bas && M.p[0] + M.p[1] > y - 200) {
      p = (y + H * .8 - M.p[0]) / (M.p[1] + H * .12);
      for (i = 0; i < mots.length; i++) { var o = borne(p * (mots.length + 3) - i, 0, 1); if (mots[i].classList.contains('ds')) { if (o > .5) mots[i].classList.add('on'); } else mettre(mots[i], '--o', o.toFixed(2)); }
    }
    if (M.cine[0] < bas && M.cine[0] + M.cine[1] > y) {
      p = borne((y - M.cine[0]) / (M.cine[1] - H), 0, 1);
      // l'image hésite une fois, puis s'installe, comme un vrai projecteur
      var on = p < .12 ? 0 : p < .16 ? .55 : p < .19 ? .2 : entre(p, .19, .34) * .8 + .2;
      mettre(cf, '--on', on.toFixed(3)); mettre(cf, '--t', entre(p, .4, .55).toFixed(3)); mettre(cf, '--x', ((.5 - p) * W * (petit.matches ? .34 : .12)).toFixed(1) + 'px');
    }
    if (M.bal[0] < bas && M.bal[0] + M.bal[1] > y) mettre(ch, '--d', borne((y + H * .72 - M.bal[0]) / M.bal[1], 0, 1).toFixed(4));
    var ton = 'sombre'; for (i = 0; i < tons.length; i++) if (M.ton[i][0] <= y + 40) ton = M.ton[i][1];
    if (y < M.ouv[0] + M.ouv[1] - H * .5 && ouv.classList.contains('ferme')) ton = 'clair';
    html.classList.toggle('chez', M.resa && y > M.resa[0] - H * .35 && y < M.resa[0] + M.resa[1] - H * .5); // le bouton Réserver s'efface devant le calendrier
    html.classList.toggle('loin', y > M.ouv[0] + M.ouv[1] - H * .9);
    if (html.getAttribute('data-ton') !== ton) html.setAttribute('data-ton', ton);
  }
  function pas() {
    var v = scrollY, d = v - y; y = Math.abs(d) < .4 || calme.matches ? v : y + d * .16;
    dessiner(); if (y !== v) requestAnimationFrame(pas); else tourne = false;
  }
  function demander() { if (!tourne) { tourne = true; requestAnimationFrame(pas); } }

  /* ---- Films : ils ne tournent que s'ils sont à l'écran ---- */
  var pause = $('.pause'), arret = false;
  function films() {
    var v = $$('video'); if (calme.matches || eco || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) {
        var f = e.target; f.__vu = e.isIntersecting;
        if (!e.isIntersecting) { f.pause(); return; }
        if (!f.src) { f.src = f.getAttribute(petit.matches && innerHeight > innerWidth ? 'data-m' : 'data-d'); f.addEventListener('playing', function () { f.classList.add('joue'); if (f.closest('.film')) pause.hidden = false; }); }
        if (!arret) { var p = f.play(); if (p && p.catch) p.catch(function () {}); }
      });
    }, { rootMargin: '25% 0px' });
    v.forEach(function (f) { io.observe(f); });
    pause.addEventListener('click', function () {
      arret = !arret; pause.classList.toggle('arret', arret); pause.setAttribute('aria-label', arret ? dire('av.play', 'Lancer le film') : dire('av.pause', 'Mettre le film en pause'));
      v.forEach(function (f) { if (!f.src) return; if (arret) f.pause(); else if (f.__vu) f.play().catch(function () {}); });
    });
  }

  function apparaitre() {
    var l = $$('.ds').filter(function (d) { return !d.closest('.mots') && !d.closest('.menu'); }).concat($$('.cmp'));
    if (!('IntersectionObserver' in window)) { l.forEach(function (e) { e.classList.add('on'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); if (e.target.classList.contains('cmp')) compter(); io.unobserve(e.target); } }); }, { threshold: .35 });
    l.forEach(function (e) { io.observe(e); });
  }

  function menu() {
    var b = $('.barre-menu'), n = $('#menu');
    function ouvrir(o) { html.classList.toggle('menu-ouvert', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); var d = $('.ds', n); if (d) d.classList.toggle('on', o); if (o) setTimeout(function () { $('a', n).focus({ preventScroll: true }); }, 120); }
    b.addEventListener('click', function () { ouvrir(!html.classList.contains('menu-ouvert')); });
    n.addEventListener('click', function (e) { if (e.target.closest('a')) ouvrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('menu-ouvert')) { ouvrir(false); b.focus(); } });
  }
  // liens internes : les panneaux qui se recouvrent faussent la position, on la calcule
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'), c = a && document.getElementById(a.getAttribute('href').slice(1)); if (!c) return;
    e.preventDefault(); scrollTo({ top: haut(c) + (c.id === 'logement' ? 0 : 10), behavior: calme.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href'));
    var t = $('h2', c); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });

  /* ---- Comparaison Airbnb / direct : le prix d'ici est redemandé au site ---- */
  var c = $('.cmp'), airbnb = c ? +c.getAttribute('data-airbnb') : 0, ici = 23400, vu = false;
  function euros(v) { return Math.round(v / 100) + ' €'; }
  function ecart() { return Math.round(airbnb / 100) - Math.round(ici / 100); }
  function ecrire() { $('.cmp-prix').textContent = euros(ici); $('.ici i').style.setProperty('--p', Math.round(ici / airbnb * 100) + '%'); if (vu) $('.cmp-n').textContent = ecart(); }
  function compter() {
    var n = $('.cmp-n'), t0 = 0; vu = true; if (calme.matches) { n.textContent = ecart(); return; }
    requestAnimationFrame(function f(t) { t0 = t0 || t; var k = borne((t - t0) / 1300, 0, 1); n.textContent = Math.round(ecart() * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(f); });
  }
  function comparer() {
    if (!c) return;
    if (new Date().toISOString().slice(0, 10) >= c.getAttribute('data-fin')) { c.hidden = true; return; } // les prix Airbnb changent le 30/12 : l'exemple s'efface
    ecrire();
    var o = new IntersectionObserver(function (l) { if (!l[0].isIntersecting) return; o.disconnect();
      fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ checkin: c.getAttribute('data-du'), checkout: c.getAttribute('data-au'), guests: 2, dog: false, promo: '' }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) return; ici = j.totalCents; if (ici >= airbnb) c.hidden = true; else ecrire(); }).catch(function () {});
    }, { rootMargin: '900px' }); o.observe(c);
  }

  mesurer(); dessiner(); films(); apparaitre(); menu(); comparer();
  addEventListener('scroll', demander, { passive: true });
  var lw = innerWidth, lh = innerHeight, t;
  function refaire() { clearTimeout(t); t = setTimeout(function () { mesurer(); dessiner(); }, 90); }
  addEventListener('resize', function () { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130) return; lw = innerWidth; lh = innerHeight; refaire(); });
  addEventListener('load', refaire); if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaire);
  document.addEventListener('lba:lang', function () { traduire(); pause.setAttribute('aria-label', dire(arret ? 'av.play' : 'av.pause', 'Mettre le film en pause')); refaire(); });
  if (window.ResizeObserver) { var hb = 0; new ResizeObserver(function () { var h = document.body.offsetHeight; if (Math.abs(h - hb) > 4) { hb = h; refaire(); } }).observe($('#main-scroll')); }
  if (calme.addEventListener) calme.addEventListener('change', function () { location.reload(); });
})();
