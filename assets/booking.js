/* La Bonne Aventure — widget de réservation directe (vanilla JS, sans dépendance) */
(function () {
  'use strict';

  var MOUNT = document.getElementById('booking-widget');
  if (!MOUNT) return;

  var API = (MOUNT.getAttribute('data-api') || '').replace(/\/$/, ''); // même origine par défaut
  function T(key, vars){
    try{ if(window.LBA_I18N && window.LBA_I18N.t) return window.LBA_I18N.t(key, vars); }catch(e){}
    return key;
  }
  function months(){
    var raw = T('bw.months');
    if(raw && raw.indexOf(',')>0) return raw.split(',');
    return ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  }
  function dow(){
    var raw = T('bw.dow');
    if(raw && raw.indexOf(',')>0) return raw.split(',');
    return ['L','M','M','J','V','S','D'];
  }
  var MONTHS = months();
  var DOW = dow();

  // ---- utilitaires de dates (UTC, chaînes 'YYYY-MM-DD') ----
  function pad(n){ return (n<10?'0':'')+n; }
  function ymd(d){ return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()); }
  function parse(s){ var p=s.split('-'); return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])); }
  function addDays(d,n){ var x=new Date(d.getTime()); x.setUTCDate(x.getUTCDate()+n); return x; }
  function todayStr(){ return new Date().toISOString().slice(0,10); }
  function nights(a,b){ return Math.round((parse(b)-parse(a))/86400000); }
  function fmtLong(s){ var d=parse(s); return d.getUTCDate()+' '+MONTHS[d.getUTCMonth()].slice(0,4)+'.'; }
  function euros(cents,cur){ try{ return new Intl.NumberFormat('fr-FR',{style:'currency',currency:(cur||'eur')}).format((cents||0)/100);}catch(e){ return ((cents||0)/100).toFixed(2)+' €'; } }

  // ---- état ----
  var state = {
    cfg: null,
    blockedNights: new Set(),   // 'YYYY-MM-DD' de chaque nuit occupée
    view: null,                 // Date (1er du mois affiché)
    checkin: null,
    checkout: null,
    quote: null,
    promo: '',
    dog: false,
    want: { early:false, late:false, weekly:false }, // cases cochées
    opts: null,                 // options possibles à ces dates (prix du serveur)
    payErr: '',
    promoError: '',
    form: { name: '', email: '', phone: '' },
    submitting: false,
    pending: false,             // total en cours de confirmation par le serveur
  };

  function buildBlockedSet(ranges){
    var set = new Set();
    (ranges||[]).forEach(function(r){
      if(!r.from || !r.to) return;
      var d = parse(r.from), end = parse(r.to), guard=0;
      while(d < end && guard < 800){ set.add(ymd(d)); d = addDays(d,1); guard++; }
    });
    return set;
  }

  // Une nuit est-elle réservable ? (ni passée, ni occupée)
  function isFreeNight(s){ return s >= todayStr() && !state.blockedNights.has(s); }


  // Toutes les nuits de [a,b) sont-elles libres ?
  function rangeFree(a,b){
    var d = parse(a), end = parse(b), guard=0;
    while(d < end && guard < 800){ if(state.blockedNights.has(ymd(d))) return false; d=addDays(d,1); guard++; }
    return true;
  }

  // ---- rendu ----
  function el(html){ var t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstChild; }

  function skeleton(msg){
    var cases=''; for(var i=0;i<35;i++) cases+='<i></i>';
    MOUNT.innerHTML = '<div class="bw"><div class="bw-attente" role="status"><span>'+(msg||T('bw.loading'))+'</span><div class="bw-cases" aria-hidden="true">'+cases+'</div></div></div>';
  }

  function banner(){
    var q = new URLSearchParams(location.search).get('reservation');
    if(q==='confirmee') return '<div class="bw-banner ok">'+icon('check')+T('bw.confirmed')+'</div>';
    if(q==='annulee') return '<div class="bw-banner warn">'+icon('info')+T('bw.cancelled')+'</div>';
    return '';
  }

  function icon(name){
    var p = {
      prev:'<path d="M15 18l-6-6 6-6"/>', next:'<path d="M9 6l6 6-6 6"/>',
      check:'<path d="M20 6L9 17l-5-5"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
      lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
      arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(p[name]||'')+'</svg>';
  }

  function render(){
    if(!state.view) return;
    // garder le clavier au même endroit entre deux affichages
    var act = document.activeElement, repere = null;
    if(act && MOUNT.contains(act)) repere = act.id ? '#'+act.id : act.getAttribute('data-day') ? '[data-day="'+act.getAttribute('data-day')+'"]' : act.getAttribute('data-nav') ? '[data-nav="'+act.getAttribute('data-nav')+'"]' : null;
    MONTHS = months(); DOW = dow();
    var wrap = document.createElement('div');
    wrap.className = 'bw';
    wrap.innerHTML = banner();

    // calendrier
    var v = state.view;
    var y = v.getUTCFullYear(), m = v.getUTCMonth();
    var firstStr = todayStr().slice(0,8)+'01';
    var atMinMonth = (y+'-'+pad(m+1)) <= firstStr.slice(0,7);

    var head = el('<div class="bw-cal-head"><div class="bw-cal-title">'+MONTHS[m]+' '+y+'</div>'+
      '<div class="bw-nav"><button data-nav="-1" '+(atMinMonth?'disabled':'')+' aria-label="'+T('bw.prevMonth')+'">'+icon('prev')+'</button>'+
      '<button data-nav="1" aria-label="'+T('bw.nextMonth')+'">'+icon('next')+'</button></div></div>');
    wrap.appendChild(head);

    var dowHtml = '<div class="bw-dow">'; DOW.forEach(function(d){ dowHtml+='<span>'+d+'</span>'; }); dowHtml+='</div>';
    wrap.appendChild(el(dowHtml));

    var grid = document.createElement('div'); grid.className='bw-grid';
    var first = new Date(Date.UTC(y,m,1));
    var lead = (first.getUTCDay()+6)%7; // lundi = 0
    for(var i=0;i<lead;i++){ grid.appendChild(el('<div class="bw-cell empty"></div>')); }
    var daysInMonth = new Date(Date.UTC(y,m+1,0)).getUTCDate();
    for(var day=1; day<=daysInMonth; day++){
      var ds = y+'-'+pad(m+1)+'-'+pad(day);
      grid.appendChild(dayCell(ds, day));
    }
    wrap.appendChild(grid);

    wrap.appendChild(el('<div class="bw-legend">'+
      '<span><i class="free"></i>'+T('bw.free')+'</span><span><i class="busy"></i>'+T('bw.busy')+'</span></div>'));

    // récapitulatif + formulaire
    wrap.appendChild(summaryNode());

    MOUNT.innerHTML = '';
    MOUNT.appendChild(wrap);
    bind();
    if(repere){ var suite = MOUNT.querySelector(repere); if(suite) suite.focus({preventScroll:true}); }
  }

  function dayCell(ds, day){
    var past = ds < todayStr();
    var blockedNight = state.blockedNights.has(ds);
    var choosingArrival = (!state.checkin || state.checkout); // phase 1 si rien / si séjour déjà complet
    var cls = 'bw-cell';
    var selectable = false;

    if(past){
      cls += ' past';
    } else if(choosingArrival){
      // phase 1 : choisir l'arrivée → toute nuit libre
      selectable = !blockedNight;
    } else {
      // phase 2 : arrivée posée, on choisit le départ (ou on recommence)
      if(ds === state.checkin) selectable = true;                          // recliquer
      else if(ds > state.checkin && rangeFree(state.checkin, ds)) selectable = true; // départ valide
      else if(ds < state.checkin && !blockedNight) selectable = true;      // nouvelle arrivée plus tôt
    }

    if(blockedNight) cls += ' blocked';
    if(selectable && !blockedNight) cls += ' selectable';

    // surlignage de la sélection
    if(state.checkin && state.checkout){
      if(ds === state.checkin || ds === state.checkout){ cls += ' end-start ' + (ds === state.checkin ? 'start' : 'end'); }
      else if(ds > state.checkin && ds < state.checkout){ cls += ' in-range'; }
    } else if(state.checkin && ds === state.checkin){
      cls += ' end-start single';
    }

    if(!past && !blockedNight && !selectable) cls += ' off';
    var p = parse(ds), choisi = ds === state.checkin || ds === state.checkout;
    var dit = p.getUTCDate()+' '+MONTHS[p.getUTCMonth()]+' '+p.getUTCFullYear()+(blockedNight ? ', '+T('bw.busy') : '')+
      (ds === state.checkin ? ', '+T('bw.arrival') : ds === state.checkout ? ', '+T('bw.departure') : '');
    return el('<button type="button" class="'+cls+'" data-day="'+ds+'" aria-label="'+esc(dit)+'" aria-pressed="'+choisi+'"'+(selectable ? '' : ' disabled')+'><span class="bw-daynum">'+day+'</span></button>');
  }

  function summaryNode(){
    var s = document.createElement('div');
    var ci = state.checkin, co = state.checkout;
    var q = state.quote;
    var box = '<div class="bw-summary"><div class="bw-dates">'+
      '<div class="bw-date-box"><div class="lab">'+T('bw.arrival')+'</div><div class="val'+(ci?'':' empty')+'">'+(ci?fmtLong(ci):'—')+'</div></div>'+
      '<div class="bw-arrow">'+icon('arrow')+'</div>'+
      '<div class="bw-date-box"><div class="lab">'+T('bw.departure')+'</div><div class="val'+(co?'':' empty')+'">'+(co?fmtLong(co):'—')+'</div></div></div>';

    if(q && q.ok && state.opts) box += optsHtml();

    if(q && q.ok && state.pending){
      // le serveur confirme le total (taxe, événements, remises) : pas de prix qui saute
      box += '<div class="bw-calcul" role="status">'+T('bw.calc')+'<i></i><i></i></div>';
    } else if(q && q.ok && q.lines){
      q.lines.forEach(function(l){
        var neg = l.cents < 0;
        box += '<div class="bw-line'+(neg?' discount':'')+'"><span>'+(l.key ? T(l.key) : l.label)+'</span><b>'+(neg?'−':'')+euros(Math.abs(l.cents),q.currency)+'</b></div>';
      });
      box += '<div class="bw-total"><span class="t">'+T('bw.total')+'</span><span class="v">'+euros(q.totalCents,q.currency)+'</span></div>';
      if(q.cautionCents && q.cautionCents > 0){
        box += '<div class="bw-caution">'+icon('lock')+'<span>'+T('bw.caution',{amount:euros(q.cautionCents,q.currency)})+'</span></div>';
      }
    } else {
      var hint = T(ci && !co ? 'bw.pickOut' : 'bw.pick');
      if(q && !q.ok) hint = q.message || hint;
      box += '<p class="bw-aide'+(q && !q.ok ? ' alerte' : '')+'" role="status">'+hint+'</p>';
    }

    // code promo + formulaire (visibles quand un devis valide existe)
    if(q && q.ok){
      box += '<div class="bw-promo"><input id="bwPromo" type="text" aria-label="'+T('bw.promo')+'" placeholder="'+T('bw.promo')+'" value="'+(state.promo||'')+'"><button type="button" id="bwPromoBtn">'+T('bw.apply')+'</button></div>';
      if(state.promoError) box += '<div class="bw-promo-err">'+state.promoError+'</div>';

      var f = state.form || {};
      var maxG = state.cfg ? state.cfg.maxGuests : 2;
      var opts=''; for(var g=1; g<=maxG; g++){ opts += '<option value="'+g+'"'+(g===q.guests?' selected':'')+'>'+g+'</option>'; }
      box += '<div class="bw-form">'+
        '<div class="bw-field"><label for="bwName">'+T('bw.name')+'</label><input id="bwName" type="text" value="'+esc(f.name)+'" placeholder="Camille Dupont" autocomplete="name"></div>'+
        '<div class="bw-row2">'+
          '<div class="bw-field"><label for="bwEmail">'+T('bw.email')+'</label><input id="bwEmail" type="email" value="'+esc(f.email)+'" placeholder="vous@email.com" autocomplete="email"></div>'+
          '<div class="bw-field"><label for="bwPhone">'+T('bw.phone')+'</label><input id="bwPhone" type="tel" value="'+esc(f.phone)+'" placeholder="06 12 34 56 78" autocomplete="tel"></div>'+
        '</div>'+
        '<div class="bw-row2">'+
          '<div class="bw-field"><label for="bwGuests">'+T('bw.guests')+'</label><select id="bwGuests">'+opts+'</select></div>'+
          '<div class="bw-field"><label for="bwDog">'+dogTxt('label')+'</label><select id="bwDog"><option value="0"'+(state.dog?'':' selected')+'>'+dogTxt('no')+'</option><option value="1"'+(state.dog?' selected':'')+'>'+dogTxt('yes')+'</option></select></div>'+
        '</div>'+
        '<button class="bw-pay" id="bwPay"'+(state.submitting||state.pending?' disabled':'')+'>'+icon('card')+(state.submitting?T('bw.redirect'):(T('bw.pay')+(state.pending?'':' '+euros(q.totalCents,q.currency))))+'</button>'+
        '<div class="bw-err" id="bwErr" role="alert">'+esc(state.payErr)+'</div>'+
        '<div class="bw-secure">'+icon('lock')+T('bw.secure')+'</div>'+
      '</div>';
    }

    box += '</div>';
    s.appendChild(el(box));
    return s.firstChild;
  }

  // Horaires et ménage hebdo : à cocher, avec le prix à côté (montants et disponibilité du serveur).
  function optsHtml(){
    function prix(c){ return '+ '+euros(c, state.quote.currency).replace(/[.,]00(?=\D*$)/,''); }
    function ligne(k, sous){
      var o = state.opts[k];
      if(!o) return '';
      return '<label class="bw-opt'+(o.available?'':' non')+'"><input type="checkbox" id="bwOpt-'+k+'" data-opt="'+k+'"'+(state.want[k]?' checked':'')+(o.available?'':' disabled')+'>'+
        '<span>'+T('bw.opt.'+k)+'<small>'+(o.available ? sous : T('bw.opt.no'))+'</small></span>'+(o.available ? '<b>'+prix(o.cents)+'</b>' : '')+'</label>';
    }
    var w = state.opts.weekly;
    var h = ligne('early', T('bw.opt.earlyS')) + ligne('late', T('bw.opt.lateS')) +
      ligne('weekly', w ? w.weeks+' × '+euros(w.unit_cents, state.quote.currency).replace(/[.,]00(?=\D*$)/,'') : '');
    return h ? '<fieldset class="bw-opts"><legend>'+T('bw.opt.title')+'</legend>'+h+'</fieldset>' : '';
  }

  // Chien : 1 maximum, forfait par séjour (montant calculé par le serveur).
  function dogTxt(k){
    var L = (document.documentElement.lang || 'fr').slice(0,2);
    var d = { fr:{label:'Chien', no:'Non', yes:'Oui (+20 € / séjour)'}, en:{label:'Dog', no:'No', yes:'Yes (+€20 / stay)'},
      es:{label:'Perro', no:'No', yes:'Sí (+20 € / estancia)'}, de:{label:'Hund', no:'Nein', yes:'Ja (+20 € / Aufenthalt)'} };
    return (d[L] || d.en)[k];
  }
  function esc(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  // ---- interactions ----
  function bind(){
    MOUNT.querySelectorAll('[data-nav]').forEach(function(b){
      b.addEventListener('click', function(){ shiftMonth(parseInt(b.getAttribute('data-nav'),10)); });
    });
    MOUNT.querySelectorAll('.bw-cell.selectable').forEach(function(c){
      c.addEventListener('click', function(){ pickDay(c.getAttribute('data-day')); });
    });
    var guests = document.getElementById('bwGuests');
    if(guests) guests.addEventListener('change', function(){ refreshQuote(); });
    var dogSel = document.getElementById('bwDog');
    if(dogSel) dogSel.addEventListener('change', function(){ state.dog = dogSel.value === '1'; refreshQuote(); });
    MOUNT.querySelectorAll('[data-opt]').forEach(function(c){
      c.addEventListener('change', function(){ state.want[c.getAttribute('data-opt')] = c.checked; refreshQuote(); });
    });
    var pay = document.getElementById('bwPay');
    if(pay) pay.addEventListener('click', pay_);

    var promoBtn = document.getElementById('bwPromoBtn');
    if(promoBtn) promoBtn.addEventListener('click', function(){
      var inp = document.getElementById('bwPromo');
      state.promo = (inp ? inp.value : '').trim();
      state.promoError = '';
      refreshQuote();
    });
    // conserver la saisie du formulaire entre deux rendus
    [['bwName','name'],['bwEmail','email'],['bwPhone','phone']].forEach(function(p){
      var e = document.getElementById(p[0]);
      if(e) e.addEventListener('input', function(){ state.form[p[1]] = e.value; });
    });
    var promoInp = document.getElementById('bwPromo');
    if(promoInp) promoInp.addEventListener('keydown', function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); if(promoBtn) promoBtn.click(); } });
  }

  function shiftMonth(delta){
    var v = state.view;
    state.view = new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth()+delta, 1));
    render();
  }

  function pickDay(ds){
    if(!state.checkin || state.checkout){
      // (re)commencer : arrivée
      state.checkin = ds; state.checkout = null; state.quote = null; state.opts = null; state.payErr = ''; state.pending = false; tour++;
      render();
    } else {
      if(ds <= state.checkin){ state.checkin = ds; state.checkout = null; state.quote=null; state.opts = null; state.payErr = ''; state.pending = false; tour++; render(); return; }
      if(!rangeFree(state.checkin, ds)){ return; }
      state.checkout = ds;
      refreshQuote();
    }
  }

  var tour = 0; // seule la dernière demande de prix compte
  function refreshQuote(){
    if(!state.checkin || !state.checkout){ state.pending = false; render(); return; }
    var moi = ++tour;
    var guestsSel = document.getElementById('bwGuests');
    var guests = guestsSel ? parseInt(guestsSel.value,10) : ((state.quote && state.quote.guests) || 1);
    var cfg = state.cfg;

    // estimation locale immédiate (tarif par durée, sans remises ni taxe — corrigée par le serveur)
    var n = nights(state.checkin, state.checkout);
    if(cfg.minNights > 1 && n < cfg.minNights){
      state.quote = { ok:false, message:'Séjour minimum de '+cfg.minNights+' nuits.' };
    } else {
      var rate = cfg.nightlyCents, tag = null, lines = [], lodging = 0, clean = 0;
      if(cfg.monthlyMinNights && n >= cfg.monthlyMinNights && cfg.cureTotalCents){ rate = cfg.cureTotalCents/cfg.monthlyMinNights; tag = 'tarif cure'; }
      else if(cfg.weeklyMinNights && n >= cfg.weeklyMinNights && cfg.weekTotalCents){ rate = cfg.weekTotalCents/cfg.weeklyMinNights; tag = 'tarif semaine'; }
      if(tag){ lodging = tag==='tarif cure' ? Math.round(cfg.cureTotalCents + Math.max(0, n-Math.max(21,cfg.monthlyMinNights))*rate) : Math.round(n*rate); lines.push({label:n+' nuits · '+tag, cents:lodging}); }
      else {
        // prix du site = prix Airbnb du jour −15,5 % (+ 50 € de ménage)
        var groups = {}, d0 = new Date(state.checkin+'T00:00:00Z');
        for(var i=0;i<n;i++){ var ds=new Date(d0.getTime()+i*86400000).toISOString().slice(0,10); var p=(cfg.prices&&cfg.prices[ds])||cfg.nightlyCents; groups[p]=(groups[p]||0)+1; lodging+=p; }
        Object.keys(groups).sort(function(a,b){return a-b;}).forEach(function(p){ var k=groups[p]; lines.push({label:Math.round(p/100)+' € × '+k+' nuit'+(k>1?'s':''), cents:p*k}); });
        clean = (cfg.cleaningShortCents && n <= cfg.cleaningShortMaxNights) ? cfg.cleaningShortCents : (cfg.cleaningCents || 0);
        if(clean){ lines.push({label:'Ménage (par séjour)', cents:clean}); }
      }
      if(state.dog){ lines.push({label:'Chien (forfait séjour)', cents:2000}); }
      state.quote = { ok:true, guests:guests, currency:cfg.currency, totalCents:lodging + clean + (state.dog?2000:0), lines:lines };
    }
    state.pending = !!state.quote.ok;
    render();

    // devis serveur : remises, taxe de séjour, code promo, disponibilité
    fetch(API+'/api/quote', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ checkin:state.checkin, checkout:state.checkout, guests:guests, dog:!!state.dog, promo:state.promo||'',
        early:state.want.early, late:state.want.late, weekly:state.want.weekly }) })
      .then(function(r){ return r.json(); })
      .then(function(j){
        if(moi !== tour) return;
        state.pending = false;
        if(j && j.ok){ state.promoError=''; state.quote=j; state.opts=j.options||null; state.want={ early:!!j.early, late:!!j.late, weekly:!!j.weekly }; render(); }
        else if(j && j.error==='promo'){ state.promoError=j.message||'Code promo invalide.'; state.promo=''; render(); refreshQuote(); }
        else if(j){ state.quote=j; render(); }
      }).catch(function(){ if(moi === tour){ state.pending = false; render(); } /* on garde l'estimation locale */ });
  }

  function pay_(){
    var name = (document.getElementById('bwName')||{}).value || '';
    var email = (document.getElementById('bwEmail')||{}).value || '';
    var phone = (document.getElementById('bwPhone')||{}).value || '';
    var guests = parseInt((document.getElementById('bwGuests')||{}).value,10) || 1;
    var err = document.getElementById('bwErr');
    err.textContent = '';

    function fautif(id, msg){ var c = document.getElementById(id); err.textContent = msg; c.setAttribute('aria-invalid','true'); c.setAttribute('aria-describedby','bwErr'); c.focus(); }
    ['bwName','bwEmail'].forEach(function(id){ document.getElementById(id).removeAttribute('aria-invalid'); });
    if(!name.trim()){ fautif('bwName', T('bw.err.name')); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){ fautif('bwEmail', T('bw.err.email')); return; }

    state.form = { name:name.trim(), email:email.trim(), phone:phone.trim() };
    state.submitting = true; state.payErr = ''; render();

    fetch(API+'/api/checkout', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ checkin:state.checkin, checkout:state.checkout, guests:guests, dog:!!state.dog,
        name:name.trim(), email:email.trim(), phone:phone.trim(), promo:state.promo||'',
        early:state.want.early, late:state.want.late, weekly:state.want.weekly }) })
      .then(function(r){ return r.json(); })
      .then(function(j){
        if(j && j.ok && j.url){ window.location.href = j.url; return; }
        state.submitting = false;
        state.payErr = (j && j.error==='options') ? T('bw.opt.gone') : ((j && j.message) || 'Une erreur est survenue. Réessayez.');
        if(j && j.error==='options') refreshQuote(); else render(); // options : on réaffiche le total à jour
      })
      .catch(function(){
        state.submitting = false; render();
        var e2 = document.getElementById('bwErr'); if(e2) e2.textContent=T('bw.netErr');
      });
  }

  function normalizeCfg(raw){
    if(!raw || typeof raw !== 'object') return null;
    return {
      blocked: Array.isArray(raw.blocked) ? raw.blocked : [],
      minNights: raw.minNights != null ? raw.minNights : 2,
      maxGuests: raw.maxGuests != null ? raw.maxGuests : 2,
      nightlyCents: raw.nightlyCents,
      prices: raw.prices || {},
      cleaningCents: raw.cleaningCents || 0,
      cleaningShortCents: raw.cleaningShortCents || 0,
      cleaningShortMaxNights: raw.cleaningShortMaxNights || 0,
      currency: raw.currency || 'eur',
      weekTotalCents: raw.weekTotalCents,
      cureTotalCents: raw.cureTotalCents,
      weeklyMinNights: raw.weeklyMinNights,
      monthlyMinNights: raw.monthlyMinNights,
    };
  }

  function showLoadError(){
    MOUNT.innerHTML = '<div class="bw"><div class="bw-skeleton bw-error">'
      + T('bw.unavailable') + '<br><small>' + T('bw.unavailableHint') + '</small>'
      + '<button type="button" class="bw-retry" id="bwRetry">' + T('bw.retry') + '</button></div></div>';
    var btn = document.getElementById('bwRetry');
    if(btn) btn.addEventListener('click', function(){
      skeleton(T('bw.loading'));
      loadAvailability(0);
    });
  }

  function loadAvailability(retryCount){
    retryCount = retryCount || 0;
    return fetch(API + '/api/availability', { cache: 'no-store' })
      .then(function(r){
        if(!r.ok) throw new Error('http_' + r.status);
        return r.json();
      })
      .then(function(raw){
        var cfg = normalizeCfg(raw);
        if(!cfg) throw new Error('bad_payload');
        state.cfg = cfg;
        if(cfg.cureTotalCents) document.querySelectorAll('[data-cure-prix]').forEach(function(e){ e.textContent = Math.round(cfg.cureTotalCents/100); });
        state.blockedNights = buildBlockedSet(cfg.blocked);
        if(!state.view){
          state.view = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
        }
        try { render(); }
        catch(e){ throw new Error('render'); }
        if(new URLSearchParams(location.search).get('reservation')==='confirmee'){
          try{ MOUNT.scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){}
        }
      })
      .catch(function(){
        if(retryCount < 1){
          setTimeout(function(){ loadAvailability(retryCount + 1); }, 1200);
          return;
        }
        showLoadError();
      });
  }

  function showThankYou(b){
    // livret (horaires) et page extras : ne plus proposer ce qui est déjà pris
    try{ localStorage.setItem('lba_flex_hours', JSON.stringify({ early:!!b.early, late:!!b.late, weekly:!!b.weekly, nights:b.nights, until:b.checkout })); }catch(e){}
    var first = (b.guest_name || '').trim().split(' ')[0] || '';
    var html = '<div class="bw-modal" id="bwModal"><div class="bw-modal-card">'
      + '<button class="bw-modal-x" aria-label="Fermer">&times;</button>'
      + '<div class="bw-modal-check">'+icon('check')+'</div>'
      + '<h3>Merci'+(first ? ', '+esc(first) : '')+'&nbsp;!</h3>'
      + '<p class="bw-modal-sub">Votre réservation est confirmée 🌴</p>'
      + '<div class="bw-modal-recap">'
      +   '<div><span>Arrivée</span><b>'+fmtLong(b.checkin)+(b.early ? ' dès 12 h' : ' dès 16 h')+'</b></div>'
      +   '<div><span>Départ</span><b>'+fmtLong(b.checkout)+(b.late ? ' jusqu’à 14 h' : ' avant 10 h')+'</b></div>'
      +   (b.weekly ? '<div><span>Ménage + linge</span><b>chaque samedi</b></div>' : '')
      +   '<div><span>Nuits</span><b>'+b.nights+'</b></div>'
      +   '<div><span>Total réglé</span><b>'+euros(b.amount_total_cents, b.currency)+'</b></div>'
      + '</div>'
      + '<p class="bw-modal-msg">Un email de confirmation vient de vous être envoyé'+(b.email ? ' à <b>'+esc(b.email)+'</b>' : '')+'. Je vous transmets le code de la boîte à clés la veille de votre arrivée. À très vite&nbsp;!</p>'
      + '<button class="bw-modal-close">Parfait, merci&nbsp;!</button>'
      + '</div></div>';
    var node = el(html);
    document.body.appendChild(node);
    function close(){
      try{ node.remove(); }catch(e){}
      try{ history.replaceState({}, '', location.pathname); }catch(e){}
    }
    node.querySelector('.bw-modal-x').addEventListener('click', close);
    node.querySelector('.bw-modal-close').addEventListener('click', close);
    node.addEventListener('click', function(e){ if(e.target === node) close(); });
  }

  // ---- démarrage ----
  function start(){
    skeleton();
    // Retour de paiement : on confirme la réservation (filet si le webhook n'a pas marché)
    // et on affiche un écran de remerciement.
    var sid = new URLSearchParams(location.search).get('session_id');
    if(sid){
      fetch(API+'/api/confirm?session_id='+encodeURIComponent(sid))
        .then(function(r){ return r.json(); })
        .catch(function(){ return null; })
        .then(function(j){
          loadAvailability();
          if(j && j.ok && j.booking){ showThankYou(j.booking); }
        });
    } else {
      loadAvailability();
    }
  }

  start();

  document.addEventListener('lba:lang', function () {
    try { render(); } catch (e) {}
  });
})();
