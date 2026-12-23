/* ==========================================================================
   Thèmes de saison — La Bonne Aventure
   Le site, le livret et l'admin passent tout seuls en mode Noël, Nouvel An,
   Saint-Valentin, Pâques, été ou Halloween, puis reviennent comme avant.

   ► Pour changer les dates : modifier le tableau SAISONS ci-dessous
     (format "MM-JJ", dates incluses, heure de Paris).
   ► Pour tester une saison n'importe quand : ajouter ?saison=noel à l'adresse
     (noel, nouvel-an, saint-valentin, paques, ete, halloween, aucune).
     ?saison=auto remet le calendrier normal.
   ========================================================================== */
(function () {
  'use strict';

  var SAISONS = [
    { id: 'nouvel-an',      debut: '12-30', fin: '01-31' },  // bonne année jusqu'à fin janvier
    { id: 'saint-valentin', debut: '02-01', fin: '02-15' },
    { id: 'paques',         paques: [-14, 1] },              // des deux semaines d'avant au lundi de Pâques
    { id: 'ete',            debut: '06-21', fin: '08-31' },
    { id: 'halloween',      debut: '10-15', fin: '11-01' },
    { id: 'noel',           debut: '12-01', fin: '12-29' }   // enlevé le 30 décembre
  ];

  var MOTS = {
    'ete':            { fr: 'Bel été', en: 'Happy summer', es: 'Feliz verano', de: 'Schönen Sommer', pt: 'Bom verão', ru: 'Хорошего лета', zh: '夏日愉快', ar: 'صيف سعيد', hi: 'गर्मियों की शुभकामनाएँ', bn: 'শুভ গ্রীষ্ম', ur: 'موسمِ گرما مبارک' },
    'noel':           { fr: 'Joyeux Noël', en: 'Merry Christmas', es: 'Feliz Navidad', de: 'Frohe Weihnachten', pt: 'Feliz Natal', ru: 'С Рождеством', zh: '圣诞快乐', ar: 'عيد ميلاد مجيد', hi: 'मेरी क्रिसमस', bn: 'শুভ বড়দিন', ur: 'کرسمس مبارک' },
    'nouvel-an':      { fr: 'Bonne année {Y}', en: 'Happy New Year {Y}', es: 'Feliz año {Y}', de: 'Frohes neues Jahr {Y}', pt: 'Feliz Ano Novo {Y}', ru: 'С Новым {Y} годом', zh: '{Y} 新年快乐', ar: 'سنة سعيدة {Y}', hi: 'नया साल {Y} मुबारक', bn: 'শুভ নববর্ষ {Y}', ur: 'نیا سال {Y} مبارک' },
    'saint-valentin': { fr: 'Joyeuse Saint-Valentin', en: "Happy Valentine's Day", es: 'Feliz San Valentín', de: 'Schönen Valentinstag', pt: 'Feliz Dia dos Namorados', ru: 'С Днём святого Валентина', zh: '情人节快乐', ar: 'عيد حب سعيد', hi: 'हैप्पी वैलेंटाइन डे', bn: 'ভালোবাসা দিবসের শুভেচ্ছা', ur: 'ویلنٹائن ڈے مبارک' },
    'paques':         { fr: 'Joyeuses Pâques', en: 'Happy Easter', es: 'Felices Pascuas', de: 'Frohe Ostern', pt: 'Feliz Páscoa', ru: 'Светлой Пасхи', zh: '复活节快乐', ar: 'فصح مجيد', hi: 'हैप्पी ईस्टर', bn: 'শুভ ইস্টার', ur: 'ایسٹر مبارک' },
    'halloween':      { fr: 'Joyeux Halloween', en: 'Happy Halloween', es: 'Feliz Halloween', de: 'Fröhliches Halloween', pt: 'Feliz Halloween', ru: 'Счастливого Хэллоуина', zh: '万圣节快乐', ar: 'هالوين سعيد', hi: 'हैप्पी हैलोवीन', bn: 'শুভ হ্যালোইন', ur: 'ہیلووین مبارک' }
  };

  var IDS = SAISONS.map(function (s) { return s.id; });
  var root = '/assets/saisons/';
  var script = document.currentScript;
  var fxOn = !(script && script.getAttribute('data-fx') === 'off');

  /* ---------- Date du jour à Paris ---------- */
  function parisToday() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { y: +o.year, m: +o.month, d: +o.day };
    } catch (e) {
      var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
    }
  }
  function easter(y) { // algorithme de Meeus/Jones/Butcher
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
        f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
        i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
        month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(y, month - 1, day);
  }
  function md(s) { var x = s.split('-'); return +x[0] * 100 + +x[1]; }

  function saisonDuJour(t) {
    var today = t.m * 100 + t.d, todayUTC = Date.UTC(t.y, t.m - 1, t.d), DAY = 864e5;
    for (var i = 0; i < SAISONS.length; i++) {
      var s = SAISONS[i];
      if (s.paques) {
        var e = easter(t.y);
        if (todayUTC >= e + s.paques[0] * DAY && todayUTC <= e + s.paques[1] * DAY) return s.id;
      } else {
        var a = md(s.debut), b = md(s.fin);
        if (a <= b ? (today >= a && today <= b) : (today >= a || today <= b)) return s.id;
      }
    }
    return '';
  }

  /* ---------- Saison choisie (calendrier ou test ?saison=) ---------- */
  var today = parisToday();
  var forced = null;
  try {
    var q = new URLSearchParams(location.search).get('saison');
    if (q === 'auto') sessionStorage.removeItem('lba_saison');
    else if (q && (IDS.indexOf(q) > -1 || q === 'aucune')) sessionStorage.setItem('lba_saison', q);
    forced = sessionStorage.getItem('lba_saison');
  } catch (e) {}
  var saison = forced ? (forced === 'aucune' ? '' : forced) : saisonDuJour(today);
  if (!saison) return;

  var html = document.documentElement;
  html.setAttribute('data-saison', saison);

  /* ---------- Logos, photo, favicon, message ---------- */
  var LOGOS = [
    [/logo-navy\.svg/, 'mark-navy-'],
    [/logo-white\.svg/, 'mark-white-'],
    [/logo-white\.png/, 'logo-white-'],
    [/logo-black\.png/, 'logo-black-'],
    [/logo-navy\.png/, 'logo-navy-']
  ];
  function swapLogos() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i], src = img.getAttribute('src') || '';
      if (img.hasAttribute('data-saison-done')) continue;
      for (var j = 0; j < LOGOS.length; j++) {
        if (LOGOS[j][0].test(src)) {
          img.setAttribute('data-saison-done', '');
          img.style.objectFit = 'contain';
          img.setAttribute('src', root + LOGOS[j][1] + saison + '.png?v=2');
          break;
        }
      }
      var alt = img.getAttribute('data-saison-' + saison);
      if (alt) { img.setAttribute('data-saison-done', ''); img.removeAttribute('srcset'); img.setAttribute('src', alt); }
    }
  }
  // Le rond dessiné de l'accueil et du livret : même logo, avec le chapeau de la fête
  function swapSceau() {
    var els = document.querySelectorAll('[data-sceau]');
    if (!els.length || !window.fetch) return;
    fetch(root + 'sceau-' + saison + '.svg?v=1').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (t.slice(0, 4) !== '<svg') return;
      for (var i = 0; i < els.length; i++) els[i].innerHTML = t;
    }).catch(function () {});
  }
  function swapFavicon() {
    var links = document.querySelectorAll('link[rel="icon"]');
    for (var i = 0; i < links.length; i++) links[i].setAttribute('href', root + 'favicon-' + saison + '.png?v=2');
  }
  function lang() {
    var l = (html.getAttribute('lang') || 'fr').slice(0, 2).toLowerCase();
    return MOTS[saison][l] ? l : (l === 'fr' ? 'fr' : 'en');
  }
  function hello() {
    var txt = MOTS[saison][lang()].replace('{Y}', today.m === 12 ? today.y + 1 : today.y);
    var els = document.querySelectorAll('[data-saison-hello]');
    for (var i = 0; i < els.length; i++) { els[i].textContent = txt; els[i].hidden = false; }
  }

  /* ---------- Petites animations (neige, cœurs, confettis…) ---------- */
  var SHAPES = {
    'noel': ['<svg viewBox="0 0 20 20"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'],
    'nouvel-an': ['<svg viewBox="0 0 12 6"><rect width="12" height="6" rx="1" fill="currentColor"/></svg>'],
    'saint-valentin': ['<svg viewBox="0 0 24 22"><path d="M12 21C3 15 0 10 0 6.5 0 3 2.6 0.5 6 0.5c2.4 0 4.6 1.4 6 3.5 1.4-2.1 3.6-3.5 6-3.5 3.4 0 6 2.5 6 6 0 3.5-3 8.5-12 14.5z" fill="currentColor"/></svg>'],
    'halloween': ['<svg viewBox="0 0 24 24"><path d="M12 2C7 6 4 10 5 15c1 4 4 6 7 7 3-1 6-3 7-7 1-5-2-9-7-13zm0 4v15" fill="currentColor" stroke="rgba(0,0,0,.18)" stroke-width="1"/></svg>'],
    'paques': ['<svg viewBox="0 0 20 24"><path d="M10 1C15 1 19 9 19 14.5 19 20 15 23 10 23S1 20 1 14.5C1 9 5 1 10 1z" fill="currentColor"/></svg>']
  };
  var COLORS = {
    'noel': ['#9DB3CF', '#B7C8DC', '#8FA6C3'],
    'nouvel-an': ['#D9971A', '#C8102E', '#3A7BD5', '#E0B762'],
    'saint-valentin': ['#E0507F', '#F28AAA', '#C8285A'],
    'halloween': ['#E8700F', '#C2530A', '#9C6B12', '#D9971A'],
    'paques': ['#F4A6C0', '#F2C14E', '#9AD0A0', '#A9C7F0']
  };
  function fx() {
    if (!fxOn || !document.body || !SHAPES[saison]) return;
    var hote = document.querySelector('[data-saison-fx]') || document.body; // les pages récentes : seulement dans l'en-tête
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    var n = window.innerWidth < 700 ? 9 : 16;
    var box = document.createElement('div');
    box.className = 'saison-fx saison-fx--' + saison;
    box.setAttribute('aria-hidden', 'true');
    var shapes = SHAPES[saison], cols = COLORS[saison];
    for (var i = 0; i < n; i++) {
      var el = document.createElement('span');
      var size = saison === 'noel' ? 8 + Math.random() * 9 : 9 + Math.random() * 9;
      el.style.cssText = '--x:' + (Math.random() * 100).toFixed(1) + '%;--s:' + size.toFixed(1) + 'px;--d:' +
        (9 + Math.random() * 9).toFixed(1) + 's;--w:' + (-Math.random() * 18).toFixed(1) + 's;--r:' +
        (Math.random() * 360 | 0) + 'deg;--sw:' + (10 + Math.random() * 30 | 0) + 'px;color:' + cols[i % cols.length];
      el.innerHTML = '<i>' + shapes[i % shapes.length] + '</i>';
      box.appendChild(el);
    }
    hote.appendChild(box);
    // On s'arrête au bout d'une minute pour ne pas gêner la lecture
    setTimeout(function () { box.classList.add('saison-fx--fin'); setTimeout(function () { box.remove(); }, 3000); }, 60000);
  }

  function ready() {
    swapLogos(); swapSceau(); swapFavicon(); hello(); fx();
    try { new MutationObserver(hello).observe(html, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
