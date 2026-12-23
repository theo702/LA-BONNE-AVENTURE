/* Pages du site : dessins qui se tracent et grand mot ajusté à la largeur, dans chaque langue. */
(function () {
  'use strict';
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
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
