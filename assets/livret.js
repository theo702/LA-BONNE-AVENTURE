/* Livret — dessins qui se tracent, onglet qui s'ouvre en rond, film du soir, lettres à la bonne taille.
   Ne touche ni aux textes, ni à l'assistant, ni aux horaires. */
(function () {
  'use strict';
  var html = document.documentElement, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var eco = navigator.connection && navigator.connection.saveData, sc = document.getElementById('scroll');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v, a, b) { return Math.min(b, Math.max(a, v)); }

  $$('.ds').forEach(function (d) {
    var x = (window.LBA_DESSINS || {})[d.getAttribute('data-d')]; if (!x) return;
    d.innerHTML = '<svg viewBox="' + x[0] + '" focusable="false">' + x[1] + '</svg>';
    $$('.trait', d).forEach(function (t, i) { t.style.setProperty('--n', i); });
  });

  /* Les mots géants prennent la largeur de l'écran, dans chaque langue */
  var rg = document.createRange();
  function ajuster() {
    $$('.page.active .tete .geant, .page.active .ouv .geant').forEach(function (e) {
      rg.selectNodeContents(e); var l = rg.getBoundingClientRect().width / parseFloat(getComputedStyle(e).fontSize);
      if (l) e.style.setProperty('--k', Math.max(2.4, l + .03).toFixed(2));
    });
  }

  /* Le fil qui relie les étapes */
  var fils = [];
  function tracer() {
    fils = $$('.page.active .pas-w').map(function (w) {
      var b = w.getBoundingClientRect(), s = $('.fil', w), P = $$('.num', w).map(function (n) { var c = n.getBoundingClientRect(); return [c.left - b.left + c.width / 2, c.top - b.top + c.height / 2]; });
      var d = 'M' + P[0][0] + ' ' + P[0][1];
      for (var i = 1; i < P.length; i++) { var a = P[i - 1], c = P[i], h = c[1] - a[1], k = i % 2 ? 30 : -30; d += 'C' + (a[0] + k) + ' ' + (a[1] + h * .4) + ' ' + (c[0] - k) + ' ' + (c[1] - h * .4) + ' ' + c[0] + ' ' + c[1]; }
      s.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height); $('path', s).setAttribute('d', d);
      return [w, s];
    });
  }

  /* Défilement : le film de l'accueil se referme en rond, le fil avance */
  var ouv = $('.ouv'), rond = $('.rond'), att = 0;
  function dessiner() {
    att = 0; var y = sc.scrollTop, H = innerHeight;
    if (ouv.offsetHeight && y < ouv.offsetHeight) {
      var W = ouv.offsetWidth, h = ouv.offsetHeight, r0 = Math.hypot(W / 2, h * .56) + 4, r1 = Math.min(W * .42, h * .36), p = calme ? 0 : borne((y - 10) / (h * .72), 0, 1);
      var r = r0 * Math.pow(r1 / r0, p * p * (3 - 2 * p));
      rond.style.setProperty('--rayon', r.toFixed(1) + 'px'); ouv.classList.toggle('ferme', r < Math.hypot(W / 2 - 30, h * .56 - 90));
    }
    fils.forEach(function (f) { var b = f[0].getBoundingClientRect(); f[1].style.setProperty('--d', calme ? 1 : borne((H * .72 - b.top) / b.height, 0, 1).toFixed(3)); });
  }
  function demander() { if (!att) att = requestAnimationFrame(dessiner); }

  /* Ce qui entre à l'écran : dessins et films */
  function voir(l, f, o) { if (!('IntersectionObserver' in window)) { l.forEach(function (e) { f(e, true); }); return; } var io = new IntersectionObserver(function (es) { es.forEach(function (e) { f(e.target, e.isIntersecting, io); }); }, o); l.forEach(function (e) { io.observe(e); }); }
  voir($$('.ds'), function (d, vu, io) { if (vu) { d.classList.add('on'); if (io) io.unobserve(d); } }, { threshold: .3 });
  if (!calme && !eco) voir($$('video'), function (v, vu) {
    if (!vu) { v.pause(); return; }
    if (!v.src) { v.src = v.getAttribute(matchMedia('(max-width: 899px)').matches ? 'data-m' : 'data-d'); v.addEventListener('playing', function () { v.classList.add('joue'); }); }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }, { rootMargin: '10% 0px' });

  function refaire() { ajuster(); tracer(); dessiner(); }

  /* Changement d'onglet : la nouvelle page s'ouvre en rond depuis le bouton touché */
  var fond = { 'p-home': '#EDB04A', 'p-info': '#10263F', 'p-rules': '#EDB04A', 'p-spots': '#A9CFCD', 'p-sos': '#A8452A' }, dep = null;
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('.nav button, .ronds button'); dep = b ? b.getBoundingClientRect() : null; }, true);
  var avant = window.go;
  window.go = function (btn) {
    var vieux = $('.page.active').id, r = dep || btn.getBoundingClientRect(), p = document.getElementById(btn.getAttribute('data-p')); dep = null;
    avant(btn);
    $$('.nav button').forEach(function (b) { if (b === btn) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (p.id !== vieux && !calme) {
      sc.style.background = fond[vieux];
      p.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); p.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
      p.classList.remove('entre'); void p.offsetWidth; p.classList.add('entre');
      setTimeout(function () { p.classList.remove('entre'); }, 1400);
    }
    refaire();
  };

  sc.addEventListener('scroll', demander, { passive: true });
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(refaire, 100); });
  document.addEventListener('lba:lang', function () { setTimeout(refaire, 0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaire);
  addEventListener('load', refaire); refaire();
})();
