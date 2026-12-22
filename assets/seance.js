/* « La séance » — titre projeté sur le mur, pièces qui s'allument, entrée dans l'écran.
   Aucune dépendance. Sans ce fichier, tout le contenu reste visible. */
(function () {
  'use strict';
  var html = document.documentElement;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Coins de l'écran dans la photo de la chambre (fractions de la largeur / hauteur)
  var ECRAN = [[.1036, .2646], [.5728, .3125], [.5703, .4755], [.1317, .4930]];
  var $ = function (s) { return document.querySelector(s); };

  /* ---- petites maths de perspective (matrices 3×3, ligne par ligne) ---- */
  function carre(q) { // carré unité -> quadrilatère
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
    var d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
    return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
  }
  function mul(a, b) {
    var o = [];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    return o;
  }
  function inv(m) {
    var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8];
    return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
  }
  function dep(x, y) { return [1, 0, x, 0, 1, y, 0, 0, 1]; }
  function ech(w, h) { return [1 / w, 0, 0, 0, 1 / h, 0, 0, 0, 1]; }
  function css(m) {
    var k = m[8]; m = m.map(function (v) { return v / k; });
    return 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].map(function (v) { return +v.toFixed(9); }).join(',') + ')';
  }

  /* ---- 1. Le titre projeté ---- */
  var ch1 = $('.accueil .chambre'), projo = $('.projo');
  var PW = 840, PH = 470;
  function projeter() {
    if (!ch1 || !projo) return;
    var w = ch1.offsetWidth, h = ch1.offsetHeight;
    projo.classList.add('cale');
    projo.style.fontSize = '';
    var t = 90, h1 = projo.querySelector('h1');
    do { projo.style.fontSize = t + 'px'; t -= 4; } // le titre s'adapte à chaque langue
    while (t > 34 && (projo.scrollHeight > PH || h1.offsetHeight + projo.querySelector('p').offsetHeight > PH * .78 || h1.scrollWidth > PW - 118));
    projo.style.transform = css(mul(carre(ECRAN.map(function (p) { return [p[0] * w, p[1] * h]; })), ech(PW, PH)));
  }

  /* ---- 2. On entre dans l'écran ---- */
  var sec = $('.seance'), salle = sec && sec.querySelector('.salle'), ch2 = $('.chambre-2'), lac = $('.s-lac');
  var g = null, vu = false, prevu = false;
  function mesurer() {
    if (!sec) return;
    ch2.style.transform = ''; lac.style.transform = '';
    if (calme.matches) { html.classList.remove('anime'); lac.style.cssText = ''; g = null; return; }
    html.classList.add('anime');
    var W = salle.clientWidth, H = salle.clientHeight, L = Math.max(W, H * 1.6), l = L / 1.6;
    var x = Math.min(0, Math.max(W - L, W / 2 - .63 * L)), y = (H - l) / 2; // l'abbaye reste dans le cadre
    var cw = ch2.offsetWidth, chh = ch2.offsetHeight, cx = ch2.offsetLeft, cy = ch2.offsetTop;
    lac.style.width = L + 'px'; lac.style.height = l + 'px';
    var q = ECRAN.map(function (p) { return [cx + p[0] * cw, cy + p[1] * chh]; });
    g = { q: q, r: [[x, y], [x + L, y], [x + L, y + l], [x, y + l]], e: ech(L, l), i: inv(carre(q)), cx: cx, cy: cy, z: L / (q[1][0] - q[0][0]) };
    dessiner();
  }
  function entre(v, a, b) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function dessiner() {
    prevu = false;
    if (!g) return;
    var b = sec.getBoundingClientRect(), H = salle.clientHeight, p = -b.top / (b.height - H);
    var e = entre(p, .16, .8), k = (Math.pow(g.z, e) - 1) / (g.z - 1); // vitesse d'avancée régulière
    var c = carre(g.q.map(function (a, n) { return [a[0] + (g.r[n][0] - a[0]) * k, a[1] + (g.r[n][1] - a[1]) * k]; }));
    lac.style.transform = css(mul(c, g.e));
    lac.style.opacity = entre(-b.top / H, -.35, .02);
    lac.style.setProperty('--voile', (.3 * (1 - e)).toFixed(3));
    ch2.style.transform = css(mul(dep(-g.cx, -g.cy), mul(mul(c, g.i), dep(g.cx, g.cy))));
    ch2.style.visibility = e >= 1 ? 'hidden' : '';
    salle.style.setProperty('--ici', (1 - entre(p, .14, .32)).toFixed(3));
    salle.style.setProperty('--fin', entre(p, .7, .88).toFixed(3));
  }
  function demander() { if (vu && !prevu) { prevu = true; requestAnimationFrame(dessiner); } }

  /* ---- 3. Pièces qui s'allument, barre du haut, bouton Réserver ---- */
  function observer() {
    var photos = document.querySelectorAll('.vis-ph');
    var barre = $('.ls-bar'), colle = $('.ls-colle'), cta = $('.accueil .ls-btn'), resa = $('#booking');
    if (!('IntersectionObserver' in window)) { photos.forEach(function (p) { p.classList.add('on'); }); if (colle) colle.classList.remove('cache'); vu = true; return; }
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: .3 });
    photos.forEach(function (p) { io.observe(p); });
    var vus = { cta: true, resa: false };
    new IntersectionObserver(function (l) {
      l.forEach(function (e) { vus[e.target === cta ? 'cta' : 'resa'] = e.isIntersecting; });
      if (colle) colle.classList.toggle('cache', vus.cta || vus.resa);
      if (barre) barre.classList.toggle('pleine', !vus.cta);
    }).observe(cta);
    if (resa) new IntersectionObserver(function (l) {
      vus.resa = l[0].isIntersecting; if (colle) colle.classList.toggle('cache', vus.cta || vus.resa);
    }).observe(resa);
    if (sec) new IntersectionObserver(function (l) { vu = l[0].isIntersecting; demander(); }, { rootMargin: '40% 0px' }).observe(sec);
  }
  function menu() {
    var barre = $('.ls-bar'), b = $('.ls-menu');
    if (!b) return;
    function ouvrir(o) { barre.classList.toggle('ouvert', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    b.addEventListener('click', function () { ouvrir(!barre.classList.contains('ouvert')); });
    barre.querySelector('.ls-nav').addEventListener('click', function (e) { if (e.target.closest('a')) ouvrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && barre.classList.contains('ouvert')) { ouvrir(false); b.focus(); } });
  }

  /* ---- 4. La ville : la photo suit le lieu choisi ---- */
  function ville() {
    var l = Array.prototype.slice.call(document.querySelectorAll('.lieu'));
    function choisir(li) {
      if (li.classList.contains('on')) return;
      l.forEach(function (x) { x.classList.toggle('avant', x.classList.contains('on')); x.classList.remove('on'); x.firstElementChild.removeAttribute('aria-current'); });
      li.classList.add('on'); li.firstElementChild.setAttribute('aria-current', 'true');
    }
    l.forEach(function (li) {
      var b = li.firstElementChild, t;
      if (li.classList.contains('on')) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { choisir(li); });
      b.addEventListener('focus', function () { choisir(li); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') t = setTimeout(function () { choisir(li); }, 90); });
      b.addEventListener('pointerleave', function () { clearTimeout(t); });
    });
  }

  /* ---- 5. Comparaison Airbnb / direct : le prix d'ici est redemandé au site ---- */
  function comparer() {
    var c = $('.cmp'); if (!c) return;
    var du = c.getAttribute('data-du'), airbnb = +c.getAttribute('data-airbnb'), ici = 23400;
    if (new Date().toISOString().slice(0, 10) >= c.getAttribute('data-fin')) { c.hidden = true; return; } // les prix Airbnb changent le 30/12 : l'exemple s'efface
    function euros(v) { return Math.round(v / 100) + ' €'; }
    function ecrire() {
      var i18n = window.LBA_I18N;
      c.querySelector('.cmp-prix').textContent = euros(ici);
      c.querySelector('.ici i').style.setProperty('--p', Math.round(ici / airbnb * 100) + '%');
      if (i18n) c.querySelector('.cmp-e').textContent = i18n.t('ls.cmp.save', { amount: euros(Math.round(airbnb / 100) * 100 - Math.round(ici / 100) * 100) });
    }
    ecrire(); document.addEventListener('lba:lang', ecrire);
    function demanderPrix() {
      fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ checkin: du, checkout: c.getAttribute('data-au'), guests: 2, dog: false, promo: '' }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok) return; ici = j.totalCents; if (ici >= airbnb) c.hidden = true; else ecrire(); })
        .catch(function () {});
    }
    if (!('IntersectionObserver' in window)) return demanderPrix();
    var o = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { o.disconnect(); demanderPrix(); } }, { rootMargin: '600px' });
    o.observe(c);
  }

  projeter(); mesurer(); observer(); menu(); ville(); comparer();
  window.addEventListener('scroll', demander, { passive: true });
  var larg = innerWidth, haut = innerHeight, t;
  window.addEventListener('resize', function () {
    // la barre d'adresse du téléphone change la hauteur : on ne recalcule que si c'est utile
    if (innerWidth === larg && Math.abs(innerHeight - haut) < 120) return;
    larg = innerWidth; haut = innerHeight; clearTimeout(t); t = setTimeout(function () { projeter(); mesurer(); }, 80);
  });
  document.addEventListener('lba:lang', projeter);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(projeter);
  if (calme.addEventListener) calme.addEventListener('change', mesurer);
})();
