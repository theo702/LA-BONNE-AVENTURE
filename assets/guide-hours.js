/* Horaires du livret : 16h / 10h par défaut, 12h / 14h si extras flex payés. */
(function () {
  'use strict';
  var KEY = 'lba_flex_hours';
  var arriveEl = document.getElementById('guide-arrive-time');
  var departEl = document.getElementById('guide-depart-time');
  var arriveHint = document.getElementById('guide-arrive-hint');
  var departHint = document.getElementById('guide-depart-hint');
  var noteEl = document.getElementById('guide-hours-note');
  var box = document.getElementById('guide-hours');
  if (!arriveEl || !departEl) return;

  function apply(h) {
    if (!h) return;
    var early = !!h.early;
    var late = !!h.late;
    // sans option, on ne touche à rien : la page affiche déjà 16:00 / 10:00, dans la langue du voyageur
    if (early) { arriveEl.textContent = '12:00'; if (arriveHint) arriveHint.textContent = 'dès (option)'; }
    if (late) { departEl.textContent = '14:00'; if (departHint) departHint.textContent = 'jusqu’à (option)'; }
    if (box) {
      box.classList.toggle('hours-early', early);
      box.classList.toggle('hours-late', late);
    }
    if (noteEl) {
      var bits = [];
      if (early) bits.push('arrivée anticipée dès 12h');
      if (late) bits.push('départ tardif jusqu’à 14h');
      if (bits.length) {
        noteEl.hidden = false;
        noteEl.textContent = 'Horaires adaptés : ' + bits.join(' · ') + '.';
      } else {
        noteEl.hidden = true;
        noteEl.textContent = '';
      }
    }
  }

  function fromStorage() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var h = JSON.parse(raw);
      if (h && h.until && h.until < new Date().toISOString().slice(0, 10)) { localStorage.removeItem(KEY); return null; }
      return h;
    } catch (e) { return null; }
  }

  apply(fromStorage());

  fetch('/api/guide-hours', { credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j) return;
      if (j.early || j.late) {
        try { var g = fromStorage() || {}; g.early = !!j.early; g.late = !!j.late; localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) {}
      }
      // Fusionne API + localStorage (le plus permissif gagne).
      var s = fromStorage() || {};
      apply({ early: !!(j.early || s.early), late: !!(j.late || s.late) });
    })
    .catch(function () {});
})();
