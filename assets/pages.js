/* Pages du site : dessins qui se tracent et grand mot ajusté à la largeur, dans chaque langue. */
(function () {
  'use strict';
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  /* Fêtes : saisons.js a posé data-saison selon la date ; l'en-tête change de dessin et reçoit sa guirlande */
  var fete = document.documentElement.getAttribute('data-saison'), tete = document.querySelector('[data-fete]');
  var FANIONS = { 'noel': ['#EDB04A', '#A9CFCD', '#FBF3E4', '#D0643F'], 'nouvel-an': ['#EDB04A', '#FBF3E4', '#A9CFCD'], 'saint-valentin': ['#A8452A', '#FBF3E4', '#D0643F'], 'paques': ['#EDB04A', '#FBF3E4', '#E7A6A0', '#3F7F7C'], 'ete': ['#A8452A', '#FBF3E4', '#3F7F7C'], 'halloween': ['#E0812B', '#FBF3E4', '#8A5A9E'] };
  function guirlande() {
    var g = tete.querySelector('.guirlande'), W = tete.offsetWidth, n = Math.max(3, Math.round(W / 190)), L = W / n, c = FANIONS[fete], s = '', k = 0, i, t;
    if (!g) { g = document.createElement('div'); g.className = 'guirlande'; g.setAttribute('aria-hidden', 'true'); tete.appendChild(g); }
    if (g.__w === W) return; g.__w = W;
    var fil = 'M-4 6'; for (i = 0; i < n; i++) fil += 'Q' + (i * L + L / 2).toFixed(1) + ' 42 ' + ((i + 1) * L + (i === n - 1 ? 4 : 0)).toFixed(1) + ' 6';
    for (i = 0; i < n; i++) for (t = .14; t < 1; t += .18) {
      var x = i * L + t * L, y = 6 + 72 * t * (1 - t), a = (Math.atan2(72 * (1 - 2 * t), L) * 57.3 + (k % 2 ? 5 : -5)).toFixed(0), f = c[k++ % c.length];
      s += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a + ')" style="--n:' + (k % 5) + '">' + (fete === 'noel'
        ? '<path d="M-3 0L3 0L3 5L-3 5Z" fill="currentColor"/><path class="amp" d="M-3 5C-9 10 -7 20 0 23C7 20 9 10 3 5Z" fill="' + f + '"/>'
        : fete === 'saint-valentin' ? '<path class="fan" d="M0 23C-13 14 -13 3 -6 1C-3 0 -1 2 0 5C1 2 3 0 6 1C13 3 13 14 0 23Z" fill="' + f + '"/>'
        : '<path class="fan" d="M-10 0L10 0L0 23Z" fill="' + f + '"/>') + '</g>';
    }
    g.innerHTML = '<svg width="' + W + '" height="60" viewBox="0 0 ' + W + ' 60"><path d="' + fil + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' + s + '</svg>';
  }
  if (fete && tete && FANIONS[fete]) {
    var dd = tete.querySelector('.ds'); if (dd && (window.LBA_DESSINS || {})['fete-' + fete]) dd.setAttribute('data-d', 'fete-' + fete);
    guirlande(); addEventListener('resize', guirlande);
  }
  $$('.ds').forEach(function (d) {
    var x = (window.LBA_DESSINS || {})[d.getAttribute('data-d')]; if (!x) return;
    d.innerHTML = '<svg viewBox="' + x[0] + '" focusable="false">' + x[1] + '</svg>';
    $$('.trait', d).forEach(function (t, i) { t.style.setProperty('--n', i); });
  });
  if (!('IntersectionObserver' in window)) $$('.ds').forEach(function (d) { d.classList.add('on'); });
  else { var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .3 }); $$('.ds').forEach(function (d) { io.observe(d); }); }
  var rg = document.createRange();
  function ajuster() { $$('.geant').forEach(function (e) { rg.selectNodeContents(e); var l = rg.getBoundingClientRect().width / parseFloat(getComputedStyle(e).fontSize); if (l) e.style.setProperty('--k', Math.max(3.4, l + .04).toFixed(2)); }); }
  ajuster(); addEventListener('load', ajuster); addEventListener('resize', ajuster);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
  document.addEventListener('lba:lang', function () { setTimeout(ajuster, 0); });
})();
