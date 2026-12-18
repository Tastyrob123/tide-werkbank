if (!window.Wiederkehr) { window.MAISON_FEHLER = window.MAISON_FEHLER || 'The file wiederkehr.js could not be loaded.';
  window.Wiederkehr = function (o) { o = o || {}; var an = o.an || function (el) { el.classList.add('wk-da'); }; return { beobachte: function (el) { if (el && el.nodeType === 1) an(el, 1, 0); }, lass: function () {} }; }; }
window.dxZurueck = function (el, klassen) {
  el.classList.add('dx-wk-sofort'); klassen.forEach(function (c) { el.classList.remove(c); });
  requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('dx-wk-sofort'); }); });
};
window.dxSpaeter = (function () { var q = [], an = false; function lauf() { var f = q.shift(); if (f) try { f(); } catch (e) { setTimeout(function () { throw e; }); } if (q.length) setTimeout(lauf, 0); else an = false; } return function (f) { q.push(f); if (!an) { an = true; setTimeout(lauf, 0); } }; })();
(function () {
  'use strict';
  var k = document.querySelector('.dx-kulisse'); if (!k) return;
  var root = document.querySelector('.dx-root'), oben = document.querySelector('.m-oben'), html = document.documentElement;
  var reihe = [].slice.call(k.querySelectorAll('.m-f5__reihe li'));
  var mq = matchMedia('(min-width:861px) and (prefers-reduced-motion:no-preference)');
  var zustand = 'held', sperre = 0, uhr = 0;
  var DAUER = function () { return (Math.max(0, reihe.length - 1) * 70 + 900); };
  reihe.forEach(function (li, i) { li.style.setProperty('--ri', i); });
  var kopf = function () { if (oben) oben.classList.toggle('dx-aus', zustand !== 'held' && scrollY < 140); };
  function zuAnleitungen() {
    if (location.hash !== '#akademie') return;
    var ziel = document.getElementById('akademie');
    if (ziel) ziel.scrollIntoView({ block: 'start' });
  }
  var runter = function () {
    if (zustand !== 'held') return;
    zustand = 'zieht'; sperre = Date.now() + DAUER() + 500;
    scrollTo(0, 0);
    k.classList.add('dx-hoch'); kopf();
    requestAnimationFrame(function () { if (root) root.classList.add('dx-los'); requestAnimationFrame(function () { document.dispatchEvent(new Event('dx-vorhang-auf')); }); });
    clearTimeout(uhr);
    uhr = setTimeout(function () {
      k.classList.add('dx-weg'); zustand = 'unten'; kopf(); binde();
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (zustand === 'unten') { html.classList.remove('dx-zu'); zuAnleitungen(); } }); });
    }, DAUER());
  };
  var hoch = function () {
    if (zustand !== 'unten' || scrollY > 2) return;
    zustand = 'zieht'; sperre = Date.now() + DAUER() + 500;
    k.classList.remove('dx-weg');
    requestAnimationFrame(function () { if (zustand !== 'zieht') return; html.classList.add('dx-zu'); requestAnimationFrame(function () { if (zustand === 'zieht') k.classList.remove('dx-hoch'); }); });
    clearTimeout(uhr);
    uhr = setTimeout(function () { zustand = 'held'; kopf(); binde(); document.dispatchEvent(new Event('dx-vorhang-zu')); }, DAUER());
  };
  var an = function () { return mq.matches && k.classList.contains('dx-zieht'); };
  var rundgang = function () { return !!document.querySelector('.rdg-karte'); };
  var gebunden = null;
  var rad = function (e) {
    if (!an()) return;
    if (rundgang()) { e.preventDefault(); return; }
    if (zustand === 'held' || zustand === 'zieht' || Date.now() < sperre) { if (zustand !== 'unten' || scrollY <= 2) e.preventDefault(); }
    if (Date.now() < sperre) return;
    if (zustand === 'held' && e.deltaY > 4) runter();
    else if (zustand === 'unten' && scrollY <= 2 && e.deltaY < -4) { e.preventDefault(); hoch(); }
  };
  var ty = null;
  addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
  var wisch = function (e) {
    if (!an() || ty == null) return;
    if (rundgang()) { e.preventDefault(); return; }
    var d = ty - e.touches[0].clientY;
    if (zustand === 'held') { e.preventDefault(); if (d > 24 && Date.now() >= sperre) runter(); }
    else if (zustand === 'unten' && scrollY <= 2 && d < -24 && Date.now() >= sperre) { e.preventDefault(); hoch(); }
  };
  var binde = function () {
    var soll = an() && (zustand !== 'unten' || scrollY <= 2 || rundgang());
    var ziel = soll ? (zustand === 'unten' ? 'u' : 'k') : null, wo = { u: [root || window, oben], k: [k, oben] };
    if (ziel === gebunden) return;
    if (gebunden) wo[gebunden].forEach(function (x) { if (x) { x.removeEventListener('wheel', rad, { passive: false }); x.removeEventListener('touchmove', wisch, { passive: false }); } });
    gebunden = ziel;
    if (ziel) wo[ziel].forEach(function (x) { if (x) { x.addEventListener('wheel', rad, { passive: false }); x.addEventListener('touchmove', wisch, { passive: false }); } });
  };
  addEventListener('keydown', function (e) {
    if (!an() || rundgang() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var r = ['ArrowDown', 'PageDown', ' ', 'End'].indexOf(e.key) >= 0, h = ['ArrowUp', 'PageUp', 'Home'].indexOf(e.key) >= 0;
    if (zustand === 'held' && r) { e.preventDefault(); runter(); }
    else if (zustand === 'unten' && scrollY <= 2 && h) { e.preventDefault(); hoch(); }
  });
  var kt = 0;
  addEventListener('scroll', function () { if (!kt) kt = requestAnimationFrame(function () { kt = 0; kopf(); binde(); }); }, { passive: true });
  var richte = function () {
    var ein = mq.matches;
    k.classList.toggle('dx-zieht', ein);
    if (!ein) { html.classList.remove('dx-zu'); k.classList.remove('dx-hoch', 'dx-weg'); zustand = 'held'; if (oben) oben.classList.remove('dx-aus'); binde(); return; }
    if (zustand === 'held') { html.classList.add('dx-zu'); scrollTo(0, 0); }
    binde();
  };
  richte();
  if (location.hash && location.hash !== '#oben' && mq.matches) { zustand = 'held'; runter(); }
  else zuAnleitungen();
  addEventListener('hashchange', function () {
    if (location.hash !== '#akademie') return;
    if (an() && zustand !== 'unten') runter();
    else zuAnleitungen();
  });
  if (mq.addEventListener) mq.addEventListener('change', richte);
  var zumHero = function () {
    if (!an() || !rundgang()) return;
    if (zustand === 'unten') { scrollTo(0, 0); hoch(); binde(); }
    else if (zustand === 'zieht') setTimeout(zumHero, 300);
  };
  if ('MutationObserver' in window) new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.classList && n.classList.contains('rdg-karte')) { zumHero(); binde(); } }); [].forEach.call(m.removedNodes, function (n) { if (n.classList && n.classList.contains('rdg-karte')) binde(); }); });
  }).observe(document.body, { childList: true });
  window.DX_DASH = { runter: runter, hoch: hoch, zustand: function () { return zustand; } };
})();
(function () {
  'use strict';
  var r = document.querySelector('.dx-root'); if (!r || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  r.classList.add('dx-flug');
  var teile = [].slice.call(r.querySelectorAll('.dx-unterband > .dx-sek'));
  teile.forEach(function (s) { [].slice.call(s.querySelectorAll('.dx-sinhalt .dx-p')).forEach(function (p, i) { p.style.setProperty('--fd', (Math.min(i, 6) * 0.05).toFixed(2) + 's'); }); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dx-da'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  teile.forEach(function (s) { io.observe(s); });
})();
window.dxWach = function (weiter) { var w = function () { if (document.hidden) return; document.removeEventListener('visibilitychange', w); weiter(); }; document.addEventListener('visibilitychange', w); };
dxSpaeter(function () {
  'use strict';
  var lx = document.querySelector('.dx-lx'); if (!lx) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s) { return [].slice.call(lx.querySelectorAll(s)); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var bilder = $$('.dx-lx-seite'), tabs = bilder.length ? $$('.dx-lx-tab') : [], strich = lx.querySelector('.dx-lx-strich'), jetzt = 0, uhr = 0, sicht = false, halt = false;
  var zeige = function (i) {
    jetzt = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, j) { t.classList.toggle('dx-an', j === jetzt); t.setAttribute('aria-selected', j === jetzt ? 'true' : 'false'); });
    bilder.forEach(function (b, j) { if (j === jetzt && b.loading === 'lazy') b.loading = 'eager'; b.classList.toggle('dx-an', j === jetzt); });
    if (strich && window.goldTropfen) { strich.classList.add('nl-knopf'); window.goldTropfen(strich.parentNode, '.dx-lx-tab.dx-an', 'maison-web-tabs'); }
  };
  var weiter = function () { clearTimeout(uhr); if (ruhig) return; uhr = setTimeout(function () { if (document.hidden) { window.dxWach(weiter); return; } if (sicht && !halt) zeige(jetzt + 1); weiter(); }, 3600); };
  tabs.forEach(function (t, i) { t.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); zeige(i); weiter(); }); });
  var web = lx.querySelector('.dx-lx-web');
  if (web) { web.addEventListener('pointerenter', function () { halt = true; }); web.addEventListener('pointerleave', function () { halt = false; }); }
  if (tabs.length) { zeige(0); addEventListener('resize', function () { zeige(jetzt); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { zeige(jetzt); }); }
  var datumBalken = function () {
    var sg = window.SIARGAO ? window.SIARGAO() : null, d0 = sg ? new Date(Date.UTC(sg.j, sg.m, sg.t - 13)) : new Date(Date.now() - 13 * 864e5);
    $$('.dx-lx-t0').forEach(function (t0) { t0.textContent = d0.getUTCDate() + ' ' + MON[d0.getUTCMonth()]; });
  };
  datumBalken();
  var balken = function () { $$('.dx-lx-b').forEach(function (b) { var s = b.querySelector('span'); if (s) s.textContent = b.getAttribute('data-v') + (b.getAttribute('data-v') === '1' ? ' visit' : ' visits'); });    };
  balken();
  var summen = $$('.dx-lx-summe');
  var breite = function (el) { var z = +el.getAttribute('data-ziel') || 0; if (el._z === z) return; var t = el.textContent; el.style.minWidth = ''; el.textContent = z.toLocaleString('de-CH').replace(/'/g, '’'); el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px'; el.textContent = t; el._z = z; };
  summen.forEach(breite);
  var zaehle = function () {
    summen.forEach(function (summe) {
      var ziel = +summe.getAttribute('data-ziel') || 0;
      if (ruhig) { summe.textContent = ziel.toLocaleString('de-CH').replace(/'/g, '’'); return; }
      breite(summe);
      cancelAnimationFrame(summe._zaehler);
      var a = performance.now(), D = 1600, alt = '';
      (function s(t) { var x = Math.min(1, (t - a) / D), v = Math.round(ziel * (1 - Math.pow(1 - x, 4))).toLocaleString('de-CH').replace(/'/g, '’'); if (v !== alt) { summe.textContent = v; alt = v; } if (x < 1) summe._zaehler = requestAnimationFrame(s); })(a);
    });
  };
  var liste = function (x) { return (Array.isArray(x) ? x : []).filter(function (e) { return e && Number(e.n) > 0; }).sort(function (a, b) { return b.n - a.n; }); };
  var leerstand = function (el, leer, text) {
    if (!el) return;
    el.hidden = leer;
    var satz = el.nextElementSibling;
    if (!satz || !satz.classList.contains('dx-lx-cleer')) {
      if (!leer) return;
      satz = document.createElement('p'); satz.className = 'dx-lx-cleer'; satz.textContent = 'Nothing counted yet';
      el.after(satz);
    }
    if (leer) satz.textContent = text || 'Nothing counted yet';
    satz.hidden = !leer;
  };
  var zq = $$('.dx-lx-q'), zeichen = Object.create(null), neutral = lx.querySelector('.dx-lx-quellenzeichen');
  zq.forEach(function (r) { var s = r.querySelector('svg'), nm = r.querySelector('.dx-lx-qn2'); if (s && nm) zeichen[nm.textContent] = s.outerHTML; });
  var rangBox = lx.querySelector('.dx-lx-rang'), fotos = Object.create(null);
  try { if (rangBox) Object.assign(fotos, JSON.parse(rangBox.getAttribute('data-fotos') || '{}')); } catch (e) {}
  var fuelle = function (m, bsp) {
    datumBalken();
    var z14 = Number(m.tage) === 14 || !(m.herkunft || m.geraete || m.seiten || m.stunden), z14satz = z14 ? '' : 'The 14-day figures cannot be read right now.';
    var t14 = m.je_tag.slice(-14), tage = t14.map(function (x) { return Math.max(0, Number(x && x.besuche) || 0); });
    var sum = tage.reduce(function (a, b) { return a + b; }, 0);
    while (tage.length < 14) tage.unshift(0);
    var mx = Math.max.apply(null, tage) || 1;
    $$('.dx-lx-b').forEach(function (b, i) { b.style.setProperty('--h', (100 * tage[i] / mx).toFixed(1) + '%'); b.setAttribute('data-v', tage[i]); });
    balken(); summen.forEach(function (x) { x.setAttribute('data-ziel', sum); });
    var hk = z14 ? liste(m.herkunft) : [], hg = Math.max(hk.reduce(function (a, x) { return a + Number(x.n); }, 0), Number(m.summe && m.summe.besuche) || 0);
    leerstand(lx.querySelector('.dx-lx-qs'), !hk.length, z14satz);
    zq.forEach(function (r, i) {
      var x = hk[i]; r.hidden = !x; if (!x) return;
      var p = Math.round(100 * x.n / hg), s = r.querySelector('svg'), nm = r.querySelector('.dx-lx-qn2'), b = r.querySelector('b');
      if (s && (zeichen[x.k] || neutral)) s.outerHTML = zeichen[x.k] || neutral.innerHTML;
      if (nm) nm.textContent = x.k; if (b) b.innerHTML = p + '<small> %</small>';
      r.style.setProperty('--w', Math.round(100 * x.n / hk[0].n) + '%');
      r.setAttribute('data-marke', x.k);
    });
    var ge = {}, gg = 0; (z14 && Array.isArray(m.geraete) ? m.geraete : []).forEach(function (x) { if (x && Number(x.n) > 0) { ge[x.k] = Number(x.n); gg += Number(x.n); } });
    var teil = $$('.dx-lx-split i'), leg = $$('.dx-lx-gl b'), gt = lx.querySelector('.dx-lx-split');
    if (gt) gt.hidden = !gg;
    leerstand(lx.querySelector('.dx-lx-gls'), !gg, z14satz);
    if (gg) ['handy', 'rechner', 'tablet'].forEach(function (k, i) {
      var p = Math.round(100 * (ge[k] || 0) / gg);
      if (teil[i]) teil[i].style.setProperty('--w', p + '%'); if (leg[i]) leg[i].innerHTML = p + '<small>%</small>';
    });
    var namen = Object.create(null); $$('.dx-lx-tab').forEach(function (t) { namen[t.getAttribute('data-s')] = t.textContent; });
    var st = z14 ? liste(m.seiten) : [], sg = st.reduce(function (a, x) { return a + Number(x.n); }, 0), rang = $$('.dx-lx-rang li');
    leerstand(rangBox, !st.length, z14satz);
    rang.forEach(function (li, i) {
      var x = st[i]; li.hidden = !x; if (!x) return;
      var b = li.querySelector('b'), rp = li.querySelector('.dx-lx-rp');
      var sk = String(x.s || '').replace(/^\//, '').replace(/\.html$/, '') || 'index';
      if (b) b.textContent = namen[sk] || sk; if (rp) rp.textContent = Math.round(100 * x.n / sg) + ' %';
      li.style.setProperty('--w', Math.round(100 * x.n / st[0].n) + '%');
      var rb = li.querySelector('.dx-lx-rb'); if (rb) { rb.hidden = !fotos[sk]; if (fotos[sk]) rb.src = fotos[sk]; }
    });
    var std = Array.from({ length: 24 }, function (_, i) { return Math.max(0, Number(z14 && m.stunden && m.stunden[i]) || 0); });
    var add = function (a, b) { return a + b; }, sg2 = std.reduce(add, 0), nacht = std.slice(0, 6).reduce(add, 0), uz = $$('.dx-lx-uhr > div');
    var ant = uz.map(function (_, j) { var anfang = 6 + 3 * j; return std.slice(anfang, anfang + 3).reduce(add, 0) + (j === 5 ? nacht : 0); });
    var mxa = Math.max.apply(null, ant) || 1;
    leerstand(lx.querySelector('.dx-lx-uhr'), !z14, z14satz);   /* Codex-Gegenprüfung 17.12.2026: andere Zeitspanne als 14 Tage: Satz statt sechs Striche */
    uz.forEach(function (u, j) {
      u.querySelector('i').style.setProperty('--h', Math.round(100 * ant[j] / mxa) + '%');
      u.querySelector('b').textContent = sg2 ? Math.round(100 * ant[j] / sg2) + ' %' : '–';
      if (j === 5) u.querySelector('small').textContent = nacht ? '21–6' : '21–24';
    });
    var kt = lx.querySelector('[data-k="schnitt"]'), km = lx.querySelector('[data-k="max"]'), kd = lx.querySelector('[data-k="maxtag"]');
    if (kt) kt.textContent = sum ? Math.round(sum / 14) : '0';
    if (km) {
      var bi = -1, bv = -1; t14.forEach(function (x, j) { var v = Number(x && x.besuche) || 0; if (v > bv) { bv = v; bi = j; } }); km.textContent = bv > 0 ? bv : '0';
      if (kd) { var dt = bi >= 0 && t14[bi] && t14[bi].tag ? new Date(t14[bi].tag + 'T12:00:00') : null; kd.textContent = 'on the busiest day' + (bv > 0 && dt && !isNaN(dt) ? ', ' + dt.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dt.getMonth()] : ''); }
    }
    var mk = lx.querySelector('.dx-lx-bsp'); if (mk) mk.hidden = !bsp;
    var vor = m.je_tag.length >= 28 ? m.je_tag.slice(-28, -14).reduce(function (a, x) { return a + (Number(x && x.besuche) || 0); }, 0) : Number(m.vorher && m.vorher.besuche) || 0;
    var tr = lx.querySelector('.dx-lx-trend');
    if (tr) tr.textContent = bsp ? (vor ? (sum >= vor ? '+' : '−') + Math.abs(Math.round(100 * (sum - vor) / vor)) + ' % on the 14 days before' : '') : sum ? 'counted by Visitors, without cookies' : 'No visits counted yet';
    if (lx.classList.contains('dx-an')) zaehle();
  };
  var regAbruf = 0;
  document.addEventListener('dx-reg', function (e) {
    var m = e.detail || {}, abruf = ++regAbruf;
    if (m.zahlen === 'beispiel') { fuelle(Array.isArray(m.je_tag) ? m : { je_tag: [] }, true); return; }
    if (m.beispiel || !Array.isArray(m.je_tag)) { fuelle({ je_tag: [] }); return; }
    if (!m.je_tag.slice(-14).some(function (x) { return Number(x && x.besuche) > 0; })) { fuelle({ je_tag: m.je_tag.slice(-14) }); return; }
    if (Number(m.tage) === 14) { fuelle(m); return; }
    var weg = ''; try { weg = [].concat((JSON.parse(document.getElementById('maison-wege').textContent) || {}).registre || []).filter(Boolean)[0] || ''; } catch (f) {}
    var w14 = /tage=\d+/.test(weg) ? weg.replace(/tage=\d+/, 'tage=14') : '';
    if (!w14) { fuelle(m); return; }
    fetch(w14, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok && r.status !== 204 ? r.json() : Promise.reject(r.status); })
      .then(function (d) { if (abruf === regAbruf) fuelle(d && !d.beispiel && Array.isArray(d.je_tag) ? d : m); })
      .catch(function () { if (abruf === regAbruf) fuelle(m); });
  });
  if (window.DX_REG) document.dispatchEvent(new CustomEvent('dx-reg', { detail: window.DX_REG }));
  var fertigUhr = 0;
  var los = function () { if (lx.classList.contains('dx-an')) return; lx.classList.add('dx-an'); zaehle(); clearTimeout(fertigUhr); fertigUhr = setTimeout(function () { lx.classList.add('dx-fertig'); }, ruhig ? 0 : 2000); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { sicht = e.isIntersecting; }); }, { threshold: [0, 0.15, 0.4] }).observe(lx);
    Wiederkehr({
      an: function (el, dir) { el.style.setProperty('--wk-dir', dir); los(); },
      aus: function (el) { clearTimeout(fertigUhr); window.dxZurueck(el, ['dx-an', 'dx-fertig']); }
    }).beobachte(lx);
  } else { sicht = true; los(); }
  if (tabs.length) weiter();
});
(function () {
  'use strict';
  var lx = document.querySelector('.dx-lx'); if (!lx) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bes = lx.querySelector('.dx-lx-bes'), seg = lx.querySelector('.dx-lx-seg');
  if (bes && seg) {
    var knoepfe = [].slice.call(seg.querySelectorAll('.dx-lx-sb')), ans = [].slice.call(bes.querySelectorAll('.dx-lx-ans')), a = 0, uhr = 0, halt = false, sicht = false;
    var zeige = function (i) {
      a = (i + ans.length) % ans.length;
      seg.style.setProperty('--s', a);
      knoepfe.forEach(function (k, j) { k.classList.toggle('dx-an', j === a); k.setAttribute('aria-selected', j === a ? 'true' : 'false'); });
      ans.forEach(function (v, j) { v.classList.toggle('dx-an', j === a); });
    };
    var weiter = function () { clearTimeout(uhr); if (ruhig) return; uhr = setTimeout(function () { if (document.hidden) { window.dxWach(weiter); return; } if (sicht && !halt && lx.classList.contains('dx-an')) zeige(a + 1); weiter(); }, 6500); };
    knoepfe.forEach(function (k, i) { k.addEventListener('click', function (e) { e.preventDefault(); zeige(i); weiter(); }); });
    bes.addEventListener('pointerenter', function () { halt = true; }); bes.addEventListener('pointerleave', function () { halt = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { sicht = es[0].isIntersecting; }).observe(bes); else sicht = true;
    zeige(0); weiter();
  }
})();
(function () {
  'use strict';
  var r = document.querySelector('.dx-root'); if (!r) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var teile = [].slice.call(r.querySelectorAll('.dx-onl, .dx-unterband > .dx-sek > .dx-skopf, .dx-f5k, .dx-q18k, .dx-lx-menus, .dx-lx-menus2, .dx-lx-bt, .dx-lx-breit, .dx-lx-fenster, .dx-lx-themen2, .dx-lx-cb, .dx-nu, .dx-make, .dx-brand2, .dx-acad'));
  var zoombar = '.dx-f5bogen img, .dx-q18k > img, .dx-onlb img, .dx-lx-mlb, .dx-lx-mkb, .dx-ptb img';
  var auftakt = !ruhig && 'IntersectionObserver' in window;
  if (auftakt) teile = teile.filter(function (t) { return !t.closest('.dx-lspalte') && !t.closest('.dx-ospalte > .dx-sek:first-child'); });
  teile.forEach(function (t) {
    t.classList.add('dx-tritt');
    [].slice.call(t.querySelectorAll(zoombar)).forEach(function (z) { z.classList.add('dx-zoom'); });
    var g = [].slice.call(t.parentNode.children).filter(function (x) { return teile.indexOf(x) >= 0; });
    if (t.classList.contains('dx-q18k')) t._gruppe = g;
  });
  if (ruhig || !('IntersectionObserver' in window)) { r.classList.add('dx-los'); teile.forEach(function (t) { t.classList.add('dx-da'); }); return; }
  function reihen() {
    var z = teile.filter(function (t) { return t._gruppe; }).map(function (t) { var o = t.offsetTop; return [t, t._gruppe.filter(function (x) { return x.offsetTop === o; })]; });
    z.forEach(function (p) { p[0]._reihe = Math.min(p[1].indexOf(p[0]), 7); delete p[0]._gruppe; });
  }
  var wk = Wiederkehr({
    an: function (el, dir, i) { if (el._gruppe) reihen(); var td = el.classList.contains('dx-skopf') ? 0 : (el._reihe != null ? el._reihe : i) * 0.11;
      el.style.setProperty('--wk-dir', dir); el.style.setProperty('--td', td.toFixed(2) + 's');
      el.style.willChange = 'transform, opacity, filter'; clearTimeout(el._wc); el._wc = setTimeout(function () { el.style.willChange = ''; }, Math.round(td * 1000) + 1500);
      el.classList.add('dx-da'); },
    aus: function (el) { clearTimeout(el._wc); el.style.willChange = ''; if (el.classList.contains('dx-q18k')) el.classList.add('dx-gesehen'); window.dxZurueck(el, ['dx-da']); }
  });
  teile.forEach(function (t) { wk.beobachte(t); });
  var vor = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; vor.unobserve(e.target);
    [].slice.call(e.target.querySelectorAll('img')).forEach(function (i) { if (i.loading === 'lazy') i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); }); }, { rootMargin: '0px 0px 900px 0px' });
  teile.forEach(function (t) { vor.observe(t); });
  var k = document.querySelector('.dx-kulisse');
  if (!k || !k.classList.contains('dx-zieht')) r.classList.add('dx-los');
})();
(function () {
  'use strict';
  var els = [].slice.call(document.querySelectorAll('.dx-root [data-ein]')); if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(function (e) { e.classList.add('dx-ein'); }); return; }
  var wk = Wiederkehr({
    an: function (el, dir) { el.style.setProperty('--wk-dir', dir); el.classList.add('dx-ein'); },
    aus: function (el) { window.dxZurueck(el, ['dx-ein']); }
  });
  els.forEach(function (e) { wk.beobachte(e); });
})();
dxSpaeter(function () {
  'use strict';
  var box = document.querySelector('.dx-lx-echt'); if (!box) return;
  var web = box.closest('.dx-lx-web'), tabs = [].slice.call(web.querySelectorAll('.dx-lx-tab')), strich = web.querySelector('.dx-lx-strich');
  var ifs = [].slice.call(box.querySelectorAll('.dx-lx-if')), poster = box.querySelector('.dx-lx-poster');
  var deckel = document.createElement('div'); deckel.className = 'dx-lx-deckel'; deckel.setAttribute('aria-hidden', 'true'); box.appendChild(deckel);
  var hinweis = document.createElement('span'); hinweis.className = 'dx-lx-hinweis'; hinweis.setAttribute('role', 'status'); hinweis.textContent = 'Click to scroll'; box.appendChild(hinweis);
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var jetzt = -1, vorn = -1, sicht = false, halt = false, uhr = 0, zuletzt = 0, innen = 0;
  var masse = function () {
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    var breit = matchMedia('(max-width:760px)').matches ? Math.max(w, 390) : 1440;
    var sk = w / breit;
    ifs.forEach(function (f) { f.style.setProperty('--sk', sk.toFixed(4)); f.style.width = breit + 'px'; f.style.height = Math.ceil(h / sk) + 'px'; });
  };
  var strichZu = function () { if (strich && window.goldTropfen) { strich.classList.add('nl-knopf'); window.goldTropfen(strich.parentNode, '.dx-lx-tab.dx-an', 'maison-web-tabs'); } };
  var portNotiz = document.getElementById('maison-ports');
  var WEBGRUND = new URL(portNotiz && portNotiz.dataset.hauswurzel || '../../', location.href).href;
  var seite = function (s) {
    if (!window.fetch || !('srcdoc' in document.createElement('iframe'))) return Promise.resolve('');
    var abbruch = new AbortController(), frist = setTimeout(function () { abbruch.abort(); }, 6000);
    return fetch(WEBGRUND + s + '.html', { cache: 'no-cache', signal: abbruch.signal }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
      if (!h || h.indexOf('<head>') < 0 || !/<main\b/i.test(h)) return '';
      h = h.replace(/<script[^>]*src="(?:(?:assets\/)?(?:besuch|ruecksprung)|\/_unterbau\/messung)\.js[^"]*"[^>]*>\s*<\/script>/g, '');
      h = h.replace(/(\s(?:src|href|poster)=")\/?((?:assets|_wahl|_seiten|_werkzeuge)\/)/g, '$1' + WEBGRUND + '$2');
      h = h.replace(/(\s(?:image)?srcset=")([^"]+)"/g, function (_, anfang, quellen) {
        return anfang + quellen.replace(/(^|,\s*)(assets\/)/g, '$1' + WEBGRUND + '$2') + '"';
      });
      h = h.replace(/<script>document\.documentElement\.classList\.add\('js'\)<\/script>/g, '').replace(/<html([^>]*?)\sclass="([^"]*)"/, '<html$1 class="$2 js"');
      h = h.replace(/<script>(?:(?!<\/script>)[\s\S])*<\/script>/g, '').replace(/(<html[^>]*?class="[^"]*?)\bwarte\b/, '$1');
      h = h.replace('<head>', '<head><base href="' + WEBGRUND + '">');
      h = h.replace(/(<iframe\b[^>]*?)\s+loading="lazy"/g, '$1');
      h = h.replace('</head>', '<style>@media(min-width:801px){.auftakt{min-height:900px!important;--H:max(520px,calc(900px - 148px - var(--ecke)))!important}.at-marke{width:min(100%,523px)!important}}</style></head>');
      return h;
    }).catch(function () { return ''; }).finally(function () { clearTimeout(frist); });
  };
  var vorlage = ifs[0];
  var letzt = null;
  ifs = tabs.map(function (t, i) { var f = ifs[i]; if (!f) { f = vorlage.cloneNode(false); box.insertBefore(f, letzt.nextSibling); } f.removeAttribute('src'); letzt = f; return f; });
  ifs.forEach(function (f) { f.style.visibility = 'hidden'; f.classList.add('dx-park'); });
  masse();
  var bereit = tabs.map(function () { return false; }), gestartet = tabs.map(function () { return false; }), warten = tabs.map(function () { return []; });
  var zug = 0;
  var lade = function (i, fertig) {
    if (bereit[i]) { if (fertig) fertig(true); return; }
    if (fertig) warten[i].push(fertig);
    if (gestartet[i]) return;
    gestartet[i] = true;
    var f = ifs[i];
    f.title = 'Die Website, Seite ' + tabs[i].textContent;
    var name = tabs[i].getAttribute('data-s');
    var frist = 0;
    var ende = function (ok) {
      clearTimeout(frist); f.onload = null; bereit[i] = ok; gestartet[i] = ok;
      if (i !== jetzt) { f.style.visibility = 'hidden'; f.classList.add('dx-park'); }
      var w = warten[i]; warten[i] = []; w.forEach(function (c) { c(ok); });
      if (ok) naechste();
    };
    var laden = function (h) {
      var fehler = function () { if (h) laden(''); else ende(false); };
      clearTimeout(frist); frist = setTimeout(fehler, 8000);
      f.onload = function () {
        var d = f.contentDocument;
        if (d && d.URL === 'about:blank') return;
        if (!d || !d.querySelector('main h1')) { fehler(); return; }
        f.onload = null; clearTimeout(frist);
        setTimeout(function () { ende(true); }, 900);
      };
      if (h) f.srcdoc = h;
      else { f.src = 'ansicht/' + name + '.html'; f.removeAttribute('srcdoc'); }
    };
    seite(name).then(laden);
  };
  var idle = window.requestIdleCallback || function (c) { return setTimeout(c, 1); };
  var schmal = matchMedia('(max-width:800px)');
  var naechste = function () {
    var still = Date.now() - zuletzt; if (still < 2200) { setTimeout(naechste, 2220 - still); return; }
    if (!sicht) { setTimeout(naechste, 1500); return; }
    if (schmal.matches) return;
    idle(function () {
      if (Date.now() - zuletzt < 2200) { naechste(); return; }
      var k = naechsteSeite(); if (k >= 0 && !gestartet[k]) lade(k);
    }, { timeout: 3000 });
  };
  var gespielt = tabs.map(function () { return true; });
  var fdoc = function (f) { try { return f.contentDocument && f.contentDocument.documentElement && f.contentDocument.readyState === 'complete' ? f.contentDocument : null; } catch (e) { return null; } };
  var flush = function (el) { try { return (el.ownerDocument.defaultView || window).getComputedStyle(el).opacity; } catch (e) { return void el.offsetWidth; } };
  var anfang = function (i) {
    var f = ifs[i], d = fdoc(f); if (!d) return false; if (!gespielt[i]) return true;
    var st = f._st; if (!st || st.ownerDocument !== d) { st = f._st = d.createElement('style'); st.textContent = '*,*::before,*::after{transition:none!important}'; (d.head || d.documentElement).appendChild(st); }
    st.disabled = false;
    if (f._mx) { f._mx.forEach(function (o) { o.disconnect(); }); f._mx = null; }
    d.documentElement.classList.remove('offen');
    [].forEach.call(d.querySelectorAll('.auftakt.da,[data-r].da,[data-schlitz].da'), function (e) { e.classList.remove('da'); });
    [].forEach.call(d.querySelectorAll('.fen.los'), function (e) { e.classList.remove('los'); });
    try { f.contentWindow.scrollTo(0, 0); } catch (e) {}
    flush(d.documentElement); st.disabled = true; gespielt[i] = false; return true;
  };
  var spiele = function (i) {
    var f = ifs[i], d = fdoc(f), w = f.contentWindow; if (!d || gespielt[i]) return; gespielt[i] = true;
    d.documentElement.classList.add('offen');
    requestAnimationFrame(function () { if (!gespielt[i]) return; var at = d.querySelector('.auftakt'); if (at) at.classList.add('da');
    requestAnimationFrame(function () { if (!gespielt[i]) return; weiter2(); }); });
    var weiter2 = function () {
    if (!w.IntersectionObserver) { [].forEach.call(d.querySelectorAll('[data-r],[data-schlitz]'), function (e) { e.classList.add('da'); }); return; }
    var mk = function (rand, sel, kl) {
      var o = new w.IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && e.boundingClientRect.bottom >= 0) return; o.unobserve(e.target); e.target.classList.add(kl); }); }, { rootMargin: rand, threshold: 0 });
      [].forEach.call(d.querySelectorAll(sel), function (e) { if (!e.classList.contains(kl)) o.observe(e); }); return o;
    };
    f._mx = [mk('0px 0px 0px 0px', '[data-r="b"]', 'da'), mk('0px 0px -7% 0px', '[data-r="t"],[data-schlitz]', 'da'), mk('0px 0px -40% 0px', '.fen', 'los')];
    };
  };
  var naechsteSeite = function () { return jetzt < 0 ? -1 : (jetzt + 1) % tabs.length; };
  var vorzeichnen = function (k) { ifs.forEach(function (f, j) { if (j === jetzt || j === vorn || f.classList.contains('dx-hinter')) return;
    if (j !== k || !bereit[j]) { f.style.visibility = 'hidden'; f.classList.add('dx-park'); return; }
    if (f.style.visibility === 'visible') return;
    f.classList.remove('dx-park');
    var dann = function (fn) { requestAnimationFrame(function () { requestAnimationFrame(function () { if (!f.classList.contains('dx-park') && !f.classList.contains('dx-an')) fn(); }); }); };
    dann(function () { anfang(j); dann(function () { f.style.visibility = 'visible'; }); }); }); };
  tabs.forEach(function (t, k) { var v = function () { if (k !== jetzt && bereit[k]) vorzeichnen(k); }; t.addEventListener('pointerenter', v); t.addEventListener('focus', v); });
  var ruheUhr = 0;
  var inRuhe = function () { clearTimeout(ruheUhr); ruheUhr = setTimeout(function schritt() {
    if (Date.now() - zuletzt < 1500) { ruheUhr = setTimeout(schritt, 600); return; }
    for (var k = 0; k < ifs.length; k++) if (k !== jetzt && bereit[k] && gespielt[k]) { idle(function () { if (k !== jetzt) anfang(k); ruheUhr = setTimeout(schritt, 120); }, { timeout: 2000 }); return; }
  }, 1800); };
  var markiere = function (i) {
    tabs.forEach(function (t, j) { t.classList.toggle('dx-an', j === i); t.setAttribute('aria-selected', String(j === i)); });
    strichZu(i);
  };
  var zeige = function (i) {
    i = (i + tabs.length) % tabs.length;
    if (i === jetzt && (bereit[i] || gestartet[i])) return;
    var mein = ++zug;
    jetzt = i;
    hinweis.textContent = 'Click to scroll';
    var vorher = tabs.filter(function (t) { return t.classList.contains('dx-an'); })[0];
    if (vorher && vorher !== tabs[i]) { var t = tabs[i]; t.classList.add('dx-mk-spaet'); setTimeout(function () { t.classList.remove('dx-mk-spaet'); }, 520); }
    markiere(i);
    var war = bereit[i];
    lade(i, function (ok) {
      if (mein !== zug) return;
      if (!ok) {
        jetzt = vorn >= 0 ? vorn : 0;
        markiere(jetzt);
        hinweis.textContent = 'Vorschau konnte nicht geladen werden.';
        return;
      }
      if (vorn === i) return;
      var neu = ifs[i], alt = ifs[vorn];
      if (war) anfang(i);
      if (alt) { alt.classList.remove('dx-an'); alt.classList.add('dx-hinter'); alt.setAttribute('aria-hidden', 'true'); }
      neu.classList.remove('dx-hinter', 'dx-park');
      neu.style.visibility = 'visible';
      neu.classList.add('dx-an');
      neu.removeAttribute('aria-hidden');
      vorn = i;
      if (war) spiele(i);
      setTimeout(function () {
        if (alt && alt !== ifs[vorn]) {
          alt.classList.remove('dx-hinter');
          alt.style.visibility = 'hidden';
          alt.classList.add('dx-park');
        }
        if (poster) poster.style.visibility = 'hidden';
      }, 400);
      inRuhe();
    });
  };
  var weiter = function () {
    clearTimeout(uhr); if (ruhig) return;
    uhr = setTimeout(function () {
      if (document.hidden) { window.dxWach(weiter); return; }
      if (sicht && !halt && !web.contains(document.activeElement) && Date.now() - zuletzt > 900 && Date.now() - innen > 15000) {
        var n = naechsteSeite(), f = ifs[n];
        if (f && bereit[n] && f.style.visibility !== 'visible') { vorzeichnen(n); setTimeout(function () { if (sicht && !halt && Date.now() - zuletzt > 900 && naechsteSeite() === n) zeige(n); }, 400); }
        else zeige(jetzt + 1);
      }
      weiter();
    }, 7000);
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); zeige(i); weiter(); });
    t.addEventListener('keydown', function (e) {
      var richtung = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      var ziel = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : richtung ? (i + richtung + tabs.length) % tabs.length : -1;
      if (ziel < 0) return;
      e.preventDefault();
      tabs[ziel].focus();
      zeige(ziel);
      weiter();
    });
  });
  web.addEventListener('pointerenter', function () { halt = true; }); web.addEventListener('pointerleave', function () { halt = false; });
  addEventListener('scroll', function () { zuletzt = Date.now(); }, { passive: true });
  addEventListener('resize', function () { masse(); strichZu(Math.max(0, jetzt)); });
  var knopf = web.querySelector('.dx-knopf'), ziel = knopf && knopf.getAttribute('href');
  var doc = function () { var f = ifs[vorn]; try { return f && f.contentWindow && f.contentDocument ? f : null; } catch (e) { return null; } };
  var rolle = function (dy) {
    var f = doc(); if (!f) return false;
    var w = f.contentWindow, d = f.contentDocument.scrollingElement || f.contentDocument.documentElement;
    var max = d.scrollHeight - w.innerHeight, y = w.scrollY;
    if ((dy > 0 && y >= max - 1) || (dy < 0 && y <= 0)) return false;
    var sk = parseFloat(f.style.getPropertyValue('--sk')) || 0.5;
    w.scrollTo({ top: Math.max(0, Math.min(max, y + dy / sk)), behavior: 'instant' });
    innen = Date.now(); return true;
  };
  var aktiv = false, fy = null;
  var rad = function (e) {
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.clientHeight : 1);
    if (dy && rolle(dy)) e.preventDefault();
  };
  var fstart = function (e) { fy = e.touches.length === 1 ? e.touches[0].clientY : null; };
  var fzug = function (e) {
    if (fy == null) return;
    var y = e.touches[0].clientY, dy = fy - y;
    if (Math.abs(dy) < 2) return;
    if (rolle(dy)) { e.preventDefault(); fy = y; } else fy = null;
  };
  var ruhe = function () {
    aktiv = false; box.removeEventListener('wheel', rad, { passive: false }); box.removeEventListener('touchstart', fstart, { passive: true }); box.removeEventListener('touchmove', fzug, { passive: false });
    box.classList.remove('dx-lx-aktiv'); box.classList.add('dx-lx-klick');
  };
  ruhe();
  box.addEventListener('click', function () {
    if (aktiv || vorn < 0) return; aktiv = true;
    box.addEventListener('wheel', rad, { passive: false }); box.addEventListener('touchstart', fstart, { passive: true }); box.addEventListener('touchmove', fzug, { passive: false });
    box.classList.add('dx-lx-aktiv'); box.classList.remove('dx-lx-klick');
  });
  box.addEventListener('pointerleave', function (e) { if (aktiv && e.pointerType !== 'touch') ruhe(); });
  document.addEventListener('pointerdown', function (e) { if (aktiv && !box.contains(e.target)) ruhe(); }, true);
  document.addEventListener('keydown', function (e) { if (aktiv && e.key === 'Escape') ruhe(); });
  masse(); strichZu(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { strichZu(Math.max(0, jetzt)); });
  var nahe = false, vorhang = function () { return document.documentElement.classList.contains('dx-zu'); };
  var start = function () { if (jetzt < 0 && nahe && !vorhang()) { masse(); zeige(0); weiter(); } };
  var warte = function () { if (vorhang()) setTimeout(warte, 300); else start(); };
  document.addEventListener('dx-vorhang-auf', function () { setTimeout(warte, 300); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { nahe = e.isIntersecting; if (nahe) start(); }); }, { rootMargin: '0px 0px 700px 0px' }).observe(box);
    new IntersectionObserver(function (es) { sicht = es[0].isIntersecting; }).observe(box);
  } else { sicht = true; nahe = true; start(); }
});
(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('.dx-lx-cb'), function (cb) {
  var buehne = cb.querySelector('.dx-lx-cbb'), punkte = cb.querySelector('.dx-lx-cbp'), themen = cb.querySelector('.dx-lx-cbt'), bsp = cb.querySelector('.dx-lx-cbsp');
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WEGE = {}; try { WEGE = JSON.parse(document.getElementById('maison-wege').textContent) || {}; } catch (e) {}
  var ueb = [].concat(WEGE.reception || []).filter(Boolean)[0];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MONK = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
  var wann = function (t) { var d = new Date(t); if (isNaN(d)) return ''; var tg = d.getDate(), mo = d.getMonth(), h = d.getHours(), m = d.getMinutes();
    try { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', hourCycle: 'h23', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      if (+p.day && +p.month) { tg = +p.day; mo = +p.month - 1; h = +p.hour % 24; m = +p.minute; } } catch (e) {}
    return tg + '. ' + MONK[mo] + ', ' + h + ':' + (m < 10 ? '0' : '') + m; };
  var ANDERE = window.HAUS_T ? window.HAUS_T('Other questions') : 'Other questions';
  var zahl = function (k, v) { var el = cb.querySelector('[data-c="' + k + '"]'); if (el) el.textContent = v == null ? '–' : String(v); };
  var leer = function (el, t) { if (el) el.innerHTML = '<p class="dx-lx-cleer">' + esc(t) + '</p>'; };
  if (!ueb) { leer(buehne, 'The questions show here once the chat is online.'); leer(themen, 'The topics show here once the chat is online.'); return; }
  var holen = window.MAISON_JSON || function (u) { return fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }); };
  var liste = [], a = -1, sicht = false;
  var foto = cb.querySelector('.dx-lx-cbfoto'), grundfoto = foto && foto.getAttribute('src'), fotos = Object.create(null);
  try { if (foto) Object.assign(fotos, JSON.parse(foto.getAttribute('data-themen') || '{}')); } catch (e) {}
  var setze = function (i) {
    if (!liste.length) return;
    a = (i + liste.length) % liste.length;
    var x = liste[a], k = 0;
    if (bsp) bsp.hidden = !x.beispiel;
    var worte = String(x.frage || '').split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) ? w : '<span class="dx-w" data-sprache-nicht style="--k:' + (k++) + '">' + esc(w) + '</span>'; }).join('');
    var lz = worte.lastIndexOf('</span>'); if (lz >= 0) worte = worte.slice(0, lz) + '<i class="dx-qz">»</i>' + worte.slice(lz);
    var alt = buehne.querySelector('.dx-lx-cbf:not(.dx-geht)');
    if (alt) { alt.classList.add('dx-geht'); setTimeout(function () { if (alt.parentNode) alt.parentNode.removeChild(alt); }, ruhig ? 0 : 900); }
    var thema = x.thema || x.gruppe || ANDERE, neuF = fotos[thema] || grundfoto, zeit = x.zeit && wann(x.zeit);
    if (foto && foto.getAttribute('src') !== neuF) foto.setAttribute('src', neuF);
    var f = document.createElement('figure'); f.className = 'dx-lx-cbf';
    f.innerHTML = '<q>' + worte + '</q><small><span class="dx-t" data-sprache-nicht>' + esc(thema) + '</span>' + (zeit ? '<span>· ' + esc(zeit) + '</span>' : '') + '<em>· no answer yet</em></small>';
    var leerT = buehne.querySelector('.dx-lx-cleer'); if (leerT) leerT.parentNode.removeChild(leerT);
    buehne.appendChild(f);
    f.getBoundingClientRect();
    requestAnimationFrame(function () { f.classList.add('dx-da'); });
    [].slice.call(punkte.children).forEach(function (p, j) { p.classList.remove('dx-jetzt'); p.classList.toggle('dx-war', j < a); p.setAttribute('aria-pressed', String(j === a)); });
    var p = punkte.children[a]; if (p) { p.getBoundingClientRect(); p.classList.add('dx-jetzt'); }
  };
  var pause = function () { cb.classList.toggle('dx-halt', !sicht || cb.matches(':hover')); };
  cb.addEventListener('pointerenter', function () { cb.classList.add('dx-halt'); });
  cb.addEventListener('pointerleave', pause);
  punkte.addEventListener('animationend', function () { if (!ruhig) setze(a + 1); });
  punkte.addEventListener('click', function (e) { var j = [].indexOf.call(punkte.children, e.target); if (j >= 0) setze(j); });
  var los = function () { if (sicht && a < 0) setze(0); };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { sicht = es[0].isIntersecting; pause(); los(); }, { threshold: 0.2 }).observe(cb);
  else sicht = true;
  var zurueck = function () {
    liste = []; a = -1; punkte.textContent = '';
    if (bsp) bsp.hidden = true;
    if (foto) foto.setAttribute('src', grundfoto);
  };
  var abruf = 0, letzterStand = null;
  var auffrischen = function () {
    var mein = ++abruf;
    holen(ueb).then(function (u) {
      if (mein !== abruf) return;
      zahl('antworten', u && u.antworten); zahl('offen', u && u.anfragen_offen); zahl('ohne', u && u.ohne_antwort);
    }).catch(function () { if (mein === abruf) ['antworten', 'offen', 'ohne'].forEach(function (k) { zahl(k, null); }); });
    holen(ueb.replace(/api\/ueberblick.*$/, 'api/fragen')).then(function (d) {
    if (mein !== abruf) return;
    if (!d || !Array.isArray(d.fragen)) throw new Error('ohne Fragen');
    var f = d.fragen.filter(function (x) { return x && typeof x.frage === 'string' && x.frage.trim() && !x.erledigt && !x.belegt; });
    f.sort(function (x, y) { var a = Date.parse(x.zeit), b = Date.parse(y.zeit); return isNaN(a) || isNaN(b) ? String(y.zeit).localeCompare(String(x.zeit)) : b - a; });
    var stand = JSON.stringify(f.map(function (x) { return [x.frage, x.thema, x.gruppe, x.zeit, x.beispiel]; }));
    if (stand === letzterStand) return;
    letzterStand = stand;
    var alt = liste[a], fokussiert = punkte.contains(document.activeElement);
    if (!f.length) { zurueck(); leer(buehne, 'Keine offenen Fragen.'); leer(themen, 'Nothing open.'); return; }
    liste = f.slice(0, 6);
    punkte.innerHTML = liste.map(function (x, j) { return '<button type="button" aria-label="Frage ' + (j + 1) + '" aria-pressed="false"></button>'; }).join('');
    var g = Object.create(null); f.forEach(function (x) { var t = x.thema || x.gruppe || ANDERE; g[t] = (g[t] || 0) + 1; });
    var t = Object.keys(g).map(function (k) { return { k: k, n: g[k] }; }).sort(function (x, y) { return y.n - x.n; }).slice(0, 5), mx = t[0].n;
    themen.innerHTML = t.map(function (x, i) { return '<div class="dx-lx-cbth" style="--i:' + i + ';--w:' + Math.round(100 * x.n / mx) + '%"><span data-sprache-nicht>' + esc(x.k) + '</span><b>' + x.n + '</b><i><em></em></i></div>'; }).join('');
    a = -1;
    if (alt) setze(Math.max(0, liste.findIndex(function (x) { return x.frage === alt.frage && x.zeit === alt.zeit; })));
    else los();
    if (fokussiert && a >= 0) punkte.children[a].focus({ preventScroll: true });
    }).catch(function () {
      if (mein !== abruf) return;
      letzterStand = null; zurueck();
      leer(buehne, 'The questions cannot be read right now.'); leer(themen, 'The topics cannot be read right now.');
    });
  };
  document.addEventListener('dx-stand', auffrischen);
  auffrischen();
  });
})();
(function () {
  'use strict';
  var b = document.querySelector('.dx-fsb'); if (!b) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st = [].slice.call(b.querySelectorAll('.dx-fs')), F = { 1: -0.07, 2: 0.05, 3: 0.13 }, an = false, tk = 0;
  var lage = null, miss = function () { var y = 0; for (var x = b; x; x = x.offsetParent) y += x.offsetTop; lage = { top: y, h: b.offsetHeight }; };
  if ('ResizeObserver' in window) new ResizeObserver(function () { lage = null; }).observe(document.getElementById('dashboard') || document.body);
  addEventListener('resize', function () { lage = null; });
  var treib = function () {
    tk = 0;
    if (innerWidth < 900 || ruhig) { st.forEach(function (el) { el.style.translate = ''; }); return; }
    if (!lage) miss();
    var r = { top: lage.top - scrollY, height: lage.h }, d = Math.max(-innerHeight * 0.6, Math.min(innerHeight * 0.6, r.top + r.height / 2 - innerHeight / 2));
    st.forEach(function (el) { el.style.translate = '0 ' + (d * (F[el.getAttribute('data-ebene')] || 0)).toFixed(1) + 'px'; });
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { an = es[0].isIntersecting; if (an) treib(); }, { rootMargin: '200px 0px' }).observe(b);
  else an = true;
  addEventListener('scroll', function () { if (an && !tk) tk = requestAnimationFrame(treib); }, { passive: true });
  addEventListener('resize', treib); if (!('IntersectionObserver' in window)) treib();
})();
(function () {
  'use strict';
  var rail = document.querySelector('.dx-lspalte .dx-rail'); if (!rail) return;
  var SPEICHER = 'cg-leiste' , R = document.documentElement, zu = false, uhr = 0;
  var start = !rail.querySelector('[data-dx-klapp]');
  try { zu = localStorage.getItem(SPEICHER) === 'zu'; } catch (e) {}
  try {
    var Q = new URLSearchParams(location.search);
    if (Q.get('leiste') === 'zu') {
      zu = true; if (!start) try { localStorage.setItem(SPEICHER, 'zu'); } catch (e) {}
      Q.delete('leiste'); var q = Q.toString();
      history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    }
  } catch (e) {}
  if (!start) {
    R.classList.toggle('dx-leiste-zu', zu); R.classList.toggle('dx-leiste-schmal', zu);
    requestAnimationFrame(function () { requestAnimationFrame(function () { R.classList.add('dx-leiste-weich'); }); });
  }
  var wege = function () {
    [].forEach.call(document.querySelectorAll('.dx-rail [data-dx-weg], .hz-z a[data-taste]'), function (a) {
      if (!a.hasAttribute('data-dx-href')) a.setAttribute('data-dx-href', a.getAttribute('href') || '');
      var h = a.getAttribute('data-dx-href'); if (!h || h.charAt(0) === '#') return;
      a.setAttribute('href', h + (zu ? (h.indexOf('?') < 0 ? '?' : '&') + 'leiste=zu' : ''));
    });
    [].forEach.call(document.querySelectorAll('[data-dx-klapp]'), function (b) {
      b.textContent = zu ? '›' : '‹';
      b.setAttribute('aria-expanded', String(!zu));
      b.setAttribute('aria-label', zu ? 'Open the sidebar' : 'Collapse the sidebar');
      b.title = zu ? 'Open the sidebar' : 'Collapse the sidebar';
    });
  };
  wege();
  if (start) return;
  var klappe = function () {
    zu = !zu;
    try { localStorage.setItem(SPEICHER, zu ? 'zu' : 'auf'); } catch (e) {}
    clearTimeout(uhr);
    R.classList.toggle('dx-leiste-zu', zu);
    if (zu) R.classList.add('dx-leiste-schmal');
    uhr = setTimeout(function () {
      if (!zu) R.classList.remove('dx-leiste-schmal');
      dispatchEvent(new Event('resize'));
    }, 260);
    wege();
  };
  [].forEach.call(document.querySelectorAll('[data-dx-klapp]'), function (b) { b.addEventListener('click', klappe); });
  addEventListener('keydown', function (e) {
    if (e.key !== '[' || e.metaKey || e.ctrlKey || innerWidth < 1200) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable) || document.querySelector('.rdg-karte')) return;
    e.preventDefault(); klappe();
  });
})();
(function () {
  var knoepfe = [].slice.call(document.querySelectorAll('.dx-rail .dx-r-ur[data-bereich]'));
  if (!knoepfe.length) return;
  var ziel = function (b) {
    var t = b.textContent.trim();
    return [].filter.call(document.querySelectorAll('#dashboard .dx-skopf h3'), function (h) { return h.textContent.trim() === t; }).map(function (h) { return h.closest('.dx-sek'); })[0];
  };
  var fahr = function (el) {
    if (!el) return;
    var kopf = document.querySelector('.m-oben');
    var abstand = (kopf ? kopf.offsetHeight : 0) + 16;
    scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - abstand), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  var markiere = function (b) { knoepfe.forEach(function (k) { var an = k === b; k.classList.toggle('dx-an', an); if (an) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); }); };
  knoepfe.forEach(function (b) { b.addEventListener('click', function () { markiere(b); gewaehlt = b; fahr(ziel(b)); }); });
  var oben = document.querySelector('.dx-rail [data-bereich-oben]'), lade = document.getElementById('dx-bereiche');
  if (oben && lade) oben.addEventListener('click', function (e) {
    e.preventDefault();
    var auf = !lade.classList.contains('dx-lade-offen'), voll = lade.scrollHeight;
    lade.style.height = (auf ? 0 : voll) + 'px'; getComputedStyle(lade).opacity;
    lade.classList.toggle('dx-lade-offen', auf); lade.style.height = (auf ? voll : 0) + 'px';
    clearTimeout(lade._u); lade._u = setTimeout(function () { if (auf) lade.style.height = ''; }, 480);
    oben.setAttribute('aria-expanded', auf ? 'true' : 'false');
    knoepfe.forEach(function (k) { k.tabIndex = auf ? 0 : -1; });
  });
  var still = 0;
  var ziele = knoepfe.map(ziel), lagen = null, gewaehlt;
  var messe = function () { lagen = ziele.map(function (s) { if (!s) return null; var y = 0; for (var x = s; x; x = x.offsetParent) y += x.offsetTop; return y; }); };
  if ('ResizeObserver' in window) new ResizeObserver(function () { lagen = null; }).observe(document.getElementById('dashboard') || document.body);
  addEventListener('resize', function () { lagen = null; });
  var folge = function () {
    still = 0;
    if (!lagen) messe();
    var mitte = scrollY + innerHeight * 0.35, wahl = null;
    knoepfe.forEach(function (b, i) { if (lagen[i] != null && lagen[i] <= mitte) wahl = b; });
    wahl = wahl || knoepfe[0]; if (wahl !== gewaehlt) { gewaehlt = wahl; markiere(wahl); }
  };
  addEventListener('scroll', function () { if (!still) still = requestAnimationFrame(folge); }, { passive: true });
  folge();
})();
(function () {
  'use strict';
  var pt = [].slice.call(document.querySelectorAll('.dx-lx-pt')); if (!pt.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('dx-ruht', !e.isIntersecting); }); });
  pt.forEach(function (p) { p.classList.add('dx-ruht'); io.observe(p); });
})();
(function () {
  'use strict';
  var r = document.querySelector('.dx-root'), o = document.querySelector('.dx-oben2'); if (!r || !o) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !window.Wiederkehr) return;
  var rail = o.querySelector('.dx-rail');
  if (rail) {
    [].slice.call(rail.querySelectorAll('nav a, .dx-rhaus span, .dx-rfuss > a, .dx-rfuss > .dx-r-hoch')).forEach(function (a, i) { a.style.setProperty('--ar', i); });
    [].slice.call(rail.querySelectorAll('.dx-ico path, .dx-ico circle, .dx-ico rect')).forEach(function (e) { e.setAttribute('pathLength', '1'); });
  }
  [].slice.call(o.querySelectorAll('.dx-f5k')).forEach(function (k, i) { k.style.setProperty('--ak', i); });
  r.classList.add('dx-auf');
  var sicht = false, frei = r.classList.contains('dx-los');
  /* einmal (Oberchat 18.12.2026: «Jedes Stück bewegt sich einmal»): nach dem ersten Auftakt bleibt alles stehen, auch wenn der Vorhang wieder zu- und aufgeht */
  var gespielt = false;
  var spiel = function () { if (sicht && frei && !gespielt) { gespielt = true; o.classList.add('dx-auf-an'); } };
  var zurueck = function () { if (!gespielt) window.dxZurueck(o, ['dx-auf-an']); };
  document.addEventListener('dx-vorhang-auf', function () { frei = true; if (o.classList.contains('dx-auf-an')) zurueck(); requestAnimationFrame(spiel); });
  document.addEventListener('dx-vorhang-zu', function () { frei = false; zurueck(); });
  Wiederkehr({ an: function () { sicht = true; if (!frei) frei = r.classList.contains('dx-los'); spiel(); }, aus: function () { sicht = false; zurueck(); } }).beobachte(o);
  requestAnimationFrame(function () { if (!frei && r.classList.contains('dx-los')) { frei = true; spiel(); } });
})();
window.DASH_BEREIT = true;
(function () {
  var o = document.querySelector('.dx-oben2'), k = o && o.querySelector('.dx-onl'); if (!k || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var drin = false;
  new IntersectionObserver(function (es) { drin = es[0].isIntersecting; if (drin) k.classList.remove('dx-onl-warte'); }, { threshold: 0 }).observe(k);
  var war = false;
  new MutationObserver(function () { var an = o.classList.contains('dx-auf-an'); if (an && !war && !drin) k.classList.add('dx-onl-warte'); if (!an) k.classList.remove('dx-onl-warte'); war = an; }).observe(o, { attributes: true, attributeFilter: ['class'] });
})();
