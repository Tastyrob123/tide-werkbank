(function () {
  'use strict';
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  (function () { var sp = document.getElementById('dx-spaet'), los = false, gesetzt = false;
    var skript = function () { var js = document.getElementById('dx-js'); if (los || !js) return; los = true; var s = document.createElement('script'); s.src = js.getAttribute('href'); document.body.appendChild(s); };
    var an = function () { if (gesetzt) return; gesetzt = true;
      if (!sp) { skript(); return; }
      var bald = function () { requestAnimationFrame(function () { setTimeout(skript, 0); }); };
      sp.addEventListener('load', bald); sp.addEventListener('error', bald);
      sp.rel = 'stylesheet'; sp.removeAttribute('as');
      if (sp.sheet) bald(); setTimeout(skript, 800); };
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(an, 0); }); }); setTimeout(an, 1500); })();
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ganz = function (x) { var n = parseInt(x, 10); return isFinite(n) && n > 0 ? n : 0; };
  var n = function (x) { return Number(x || 0).toLocaleString('en-GB'); };
  var setze = function (key, html) { $$('[data-stand="' + key + '"]').forEach(function (el) { if (/-kurz$/.test(key) && el.closest('aside, nav, .dx-rail, .wo-rand') && !el.closest('.m-f5__reihe')) return;       el.innerHTML = html; }); };
  var zahl = function (key, wert) { $$('[data-zahl="' + key + '"]').forEach(function (el) { el.textContent = wert; }); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var siargao = function () {
    var d = new Date();
    try {
      var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' })
        .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      var j = +p.year, m = +p.month - 1, t = +p.day, st = +p.hour % 24;
      if (j && t && isFinite(st)) return { j: j, m: m, t: t, h: st, wt: new Date(Date.UTC(j, m, t)).getUTCDay() };
    } catch (e) {}
    return { j: d.getFullYear(), m: d.getMonth(), t: d.getDate(), h: d.getHours(), wt: d.getDay() };
  };
  window.SIARGAO = siargao;
  var sh0 = siargao(), h = sh0.h;
  var fest = { morgen: 8, tag: 13, abend: 20 }[(/[?&]gruss=(morgen|tag|abend)/.exec(location.search) || [])[1]]; if (fest) h = fest;
  var wer = ($('#gruss').getAttribute('data-wer') || '').trim();
  $('#gruss').textContent = (h >= 5 && h < 11 ? 'Good morning' : h >= 11 && h < 18 ? 'Good afternoon' : 'Good evening') + (wer ? ', ' + wer : '') + '.';
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  $('#datum').textContent = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][sh0.wt] + ', ' + sh0.t + '. ' + MONATE[sh0.m] + ' ' + sh0.j;
  $$('.rl').forEach(function (el) {
    el.innerHTML = el.textContent.split('').map(function (z, i) { return '<b style="--n:' + i + '">' + esc(z) + '</b>'; }).join('');
  });
  var passt = function () {
    var o = $('.m-oben'), i = $('.m-insel'), w = $('.m-insel__wege'), r = $$('.m-oben__ecke'); if (!o || !i || !w) return;
    o.classList.remove('eng'); o.classList.add('weit');
    var rechts = r.length ? r[r.length - 1].getBoundingClientRect().left : innerWidth;
    var links = r.length > 1 && getComputedStyle(r[0]).display !== 'none' ? r[0].getBoundingClientRect().right : 0;
    var b = i.getBoundingClientRect();
    if (i.scrollWidth > i.clientWidth + 1 || b.right > rechts - 12 || b.left < links + 12) { o.classList.add('eng'); o.classList.remove('weit'); }
    o.classList.remove('zk'); var t = i.querySelector('.m-ecke__t b');
    if (o.classList.contains('mit-zurueck') && (i.scrollWidth > i.clientWidth + 1 || (t && t.getBoundingClientRect().right > i.getBoundingClientRect().right + 1) || r[r.length - 1].getBoundingClientRect().right > innerWidth)) o.classList.add('zk');
  };
  var passtBald = 0, passtImBild = function () { if (!passtBald) passtBald = requestAnimationFrame(function () { passtBald = 0; passt(); }); };
  passtImBild(); addEventListener('resize', passt); addEventListener('m-kopf-passt', passtImBild); if (document.fonts && document.fonts.ready) document.fonts.ready.then(passt);
  var rahmen = $('.hz-rahmen'), empfang = $('.m-empfang');
  (function () {
    if (!empfang) return;
    var los = function () { empfang.classList.add('bereit'); };
    var uhr = setTimeout(los, 1400), r = $$('.hz-bild--ruhe, .m-f5__k img');
    Promise.all(r.map(function (i) { return (i.decode ? i.decode() : Promise.resolve()).catch(function () {}); })).then(function () { clearTimeout(uhr); requestAnimationFrame(los); });
  })();
  $$('.m-f5__k img').forEach(function (i) { var da = function () { i.classList.add('da'); }; if (i.complete && i.naturalWidth) da(); else { i.addEventListener('load', da, { once: true }); i.addEventListener('error', da, { once: true }); } });
  var Z = $$('.hz-z a'), B = $$('[data-vorschau]'), U = $$('.hz-unter span'), jetzt = 'ruhe', will = 'ruhe';
  var stueck = function (i) { return B.filter(function (b) { return b.getAttribute('data-vorschau') === String(i); })[0]; };
  var zeige = function (i) {
    will = i; if (i === jetzt) return;
    var el = stueck(i); if (!el) { el = stueck('ruhe'); i = 'ruhe'; }
    if (!el) { Z.forEach(function (z, j) { z.classList.toggle('an', j === will); }); jetzt = will; return; }
    if (el.tagName === 'IMG' && el.loading === 'lazy') el.loading = 'eager';
    var fertig = function () {
      if (will !== i && !(i === 'ruhe' && will === 'ruhe')) return;
      B.forEach(function (b) { b.classList.toggle('an', b === el); });
      U.forEach(function (u) { u.classList.toggle('an', u.getAttribute('data-vorschau') === String(i)); });
      Z.forEach(function (z, j) { z.classList.toggle('an', j === i); });
      jetzt = i;
    };
    (el.tagName === 'IMG' && el.decode ? el.decode() : Promise.resolve()).then(fertig, fertig);
  };
  var tafel = $('.hz-tafel');
  if (tafel) tafel.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') zeige('ruhe'); });
  Z.forEach(function (z, i) {
    z.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') zeige(i); });
    if (tafel && !tafel.contains(z)) z.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') zeige('ruhe'); });
    z.addEventListener('focus', function () { zeige(i); });
    z.addEventListener('blur', function () { setTimeout(function () { if (!tafel.contains(document.activeElement)) zeige('ruhe'); }, 0); });
  });
  setTimeout(function () { B.forEach(function (b) { if (b.tagName === 'IMG' && b.loading === 'lazy') { b.loading = 'eager'; b.addEventListener('load', function () { if (b.decode) b.decode().catch(function () {}); }, { once: true }); } }); }, 400);
  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.rdg-karte')) return;
    var z = Z.filter(function (a) { return a.getAttribute('data-taste') === e.key; })[0]; if (z) { e.preventDefault(); zeige(Z.indexOf(z)); z.classList.add('gedrueckt'); (window.TS_WEG || function (u) { location.href = u; })(z.href); }
  });
  var zeilen = function (el) {
    var h0 = el.offsetHeight; if (!h0) return;
    var w0 = Math.max(el.scrollWidth, el.clientWidth), roh = el.innerHTML, tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, ts = [];
    while ((t = tw.nextNode())) if (/\S/.test(t.data) && !t.parentNode.closest('svg')) ts.push(t);
    ts.forEach(function (t) {
      var f = document.createDocumentFragment();
      t.data.split(/(\s+)/).forEach(function (s) {
        if (!s) return;
        if (/^\s+$/.test(s)) { f.appendChild(document.createTextNode(s)); return; }
        var w = document.createElement('span'); w.className = 'wo-w'; w.textContent = s; f.appendChild(w);
      });
      t.parentNode.replaceChild(f, t);
    });
    if (el.offsetHeight !== h0 || el.scrollWidth > w0 + 1) { el.innerHTML = roh; return; }
    var z = -1, oben = -1e9, halb = parseFloat(getComputedStyle(el).fontSize) * 0.5;
    $$('.wo-w', el).forEach(function (w) { var y = w.getBoundingClientRect().top; if (y > oben + halb) { z++; oben = y; } if (z) w.style.setProperty('--z', z); });
    el.classList.add('wo-zl');
  };
  if (!ruhig) $$('.m-f5__titel, .m-saal__titel').forEach(zeilen);
  var ZAHL = /^\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,7})\s*$/;
  var zaehle = function (el) {
    var roh = el.textContent, m = ZAHL.exec(roh); if (!m) return;
    var ziel = parseInt(m[1].replace(/[.,]/g, ''), 10); if (!(ziel >= 4)) return;
    var hut = document.createElement('span'), zw = document.createElement('span'), z = document.createElement('span');
    hut.className = 'wo-zl-z'; zw.setAttribute('aria-hidden', 'true'); zw.textContent = roh; z.textContent = '0';
    hut.appendChild(zw); hut.appendChild(z); el.textContent = ''; el.appendChild(hut);
    var t0 = performance.now(), D = 1400;
    (function schritt(jetzt) {
      if (!z.isConnected) return;
      var x = Math.min(1, Math.max(0, (jetzt - t0) / D));
      if (x < 1) { z.textContent = n(Math.round(ziel * (1 - Math.pow(1 - x, 4)))); requestAnimationFrame(schritt); }
      else el.textContent = roh;
    })(t0);
  };
  if (!ruhig && 'IntersectionObserver' in window && 'MutationObserver' in window) {
    var zio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { zio.unobserve(e.target); zaehle(e.target); } }); }, { threshold: 0.6 });
    var zmo = new MutationObserver(function (ms) {
      ms.forEach(function (m) { var el = m.target; if (!el.hasAttribute('data-gezaehlt') && ZAHL.test(el.textContent)) { el.setAttribute('data-gezaehlt', ''); zio.observe(el); } });
    });
    $$('[data-zahl], [data-wg="besuche"], [data-wg="fenster"], [data-wg="weiter"], [data-stand="registre-heute"], [data-stand="registre-seiten"]').forEach(function (el) { zmo.observe(el, { childList: true }); });
  }
  var wecke = function (el) { (el.tagName === 'IMG' ? [el] : $$('img[loading="lazy"]', el)).forEach(function (i) { if (!i.complete || !i.naturalWidth) i.loading = 'eager'; }); };
  var fuenftel = function (e) { return e.isIntersecting && (e.intersectionRatio >= 0.2 || e.intersectionRect.height >= innerHeight * 0.2); };
  var alle = $$('[data-r]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (fuenftel(e)) { e.target.classList.add('da'); wecke(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '100000px 0px 0px 0px', threshold: [0, 0.05, 0.1, 0.15, 0.2] });
    alle.forEach(function (el) { io.observe(el); });
    var band = $('[data-laufband]');
    if (band) new IntersectionObserver(function (es) { band.classList.toggle('laeuft', es[0].isIntersecting && !ruhig); }).observe(band);
    var punkte = {};
    $$('.m-insel__p').forEach(function (a) { punkte[a.getAttribute('href').slice(1)] = a; });
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var a = punkte[e.target.id]; if (a) a.classList.toggle('an', e.isIntersecting); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(punkte).forEach(function (id) { var s = document.getElementById(id); if (s) sio.observe(s); });
  } else {
    alle.forEach(function (el) { el.classList.add('da'); });
  }
  var portNotiz = $('#maison-ports');
  var AM_TOR = !portNotiz || location.port !== portNotiz.getAttribute('data-local-port'), torWeg = function (u) { return AM_TOR && typeof u === 'string' ? u.replace(/^\/_weiter\/[^/]+(?=\/)/, '') : u; };
  var WEGE = {}; try { WEGE = JSON.parse($('#maison-wege').textContent) || {}; } catch (e) {}
  if (AM_TOR) try { Object.keys(WEGE).forEach(function (k) { WEGE[k] = Array.isArray(WEGE[k]) ? WEGE[k].map(torWeg) : torWeg(WEGE[k]); }); $('#maison-wege').textContent = JSON.stringify(WEGE); } catch (e) {}
  var JCACHE = {};
  var json = window.MAISON_JSON = function (u) {
    u = torWeg(u);
    var jetzt = Date.now(), c = JCACHE[u];
    if (c && jetzt - c.t < 5000) return c.p;
    var p = fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok && r.status !== 204 ? r.json() : Promise.reject(new Error(r.status)); });
    JCACHE[u] = { t: jetzt, p: p }; p.catch(function () { if (JCACHE[u] && JCACHE[u].p === p) delete JCACHE[u]; });
    return p;
  };
  var hole = function (k) {
    var w = [].concat(WEGE[k] || []).filter(Boolean);
    var weiter = function (i) {
      return i >= w.length ? Promise.reject(new Error('kein Weg')) : json(w[i])
        .then(function (d) { return d && typeof d === 'object' ? d : Promise.reject(new Error('leer')); })
        .catch(function () { return weiter(i + 1); });
    };
    return weiter(0);
  };
  var ISO = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?$/;
  var tag = function (s) {
    var t = String(s == null ? '' : s).trim(), m = ISO.exec(t); if (!m) return '';
    var datum = new Date(m[1] + 'T00:00:00Z');
    if (isNaN(datum) || datum.toISOString().slice(0, 10) !== m[1]) return '';
    var d = m[2] ? new Date(m[1] + 'T' + m[2] + (m[3] || 'Z')) : datum;
    if (isNaN(d)) return '';
    var tg = d.getUTCDate(), mo = d.getUTCMonth(), jr = d.getUTCFullYear();
    if (m[3]) {
      var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      tg = +p.day; mo = +p.month - 1; jr = +p.year;
    }
    return tg + '. ' + MONATE[mo] + ' ' + jr;
  };
  var stamm = function (d) { return d && ('kennung_live' in d || 'kennung_entwurf' in d) ? d : null; };
  var PKT = '\u00a0· ';
  var ohne = function (k) { return ![].concat(WEGE[k] || []).filter(Boolean).length; };
  var DA = { da: [], rolle: {} }; try { DA = JSON.parse($('#maison-da').textContent) || DA; } catch (e) {}
  var da = function (k) { return (DA.da || []).indexOf(k) >= 0; };
  var bauen = function (k, lang) { setze(k + '-kurz', da(k) ? esc((DA.rolle || {})[k] || '') : 'In progress'); if (lang) setze(lang, '&nbsp;'); };
  var plural = function (z, eins, viele) { return z + ' ' + (z === 1 ? eins : viele); };
  var WORT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  var wort = function (z) { return WORT[z] || String(z); };
  var dtitel = function (key, z, text) { $$('[data-stand="' + key + '"]').forEach(function (el) { el.innerHTML = z ? text : esc(el.getAttribute('data-ohne') || ''); }); };
  var dmarke = function (key, z) { $$('[data-stand="' + key + '"]').forEach(function (el) { if (el.hasAttribute('data-null')) { el.textContent = String(z || 0); return; } el.textContent = z ? String(z) : ''; el.hidden = !z; }); };
  var kartenBilder = $$('.dx-lx-mks .dx-lx-mk');
  var standHolen = function () {
  if (ohne('bureau')) bauen('bureau', 'bureau');
  else hole('bureau').then(function (u) {
    var s = stamm(u);
    if (!s && !Number.isFinite(u.aenderungen)) throw new Error('ohne Änderungsstand');
    var a = s ? (s.offen ? ganz(s.offen) || 1 : 0) : ganz(u.aenderungen), zul = !s && u.zuletzt && u.zuletzt.zeit ? tag(u.zuletzt.zeit) : '';
    if (!s && Array.isArray(u.bereiche) && u.bereiche.length) zahl('bereiche', u.bereiche.length);
    if (!s && ganz(u.seiten)) zahl('seiten', ganz(u.seiten));
    setze('bureau-kurz', a ? '<b>' + a + ' in the draft</b>' : (zul ? 'Published ' + esc(zul) : 'All published'));
    setze('bureau', (a ? '<b>' + plural(a, 'change', 'changes') + ' in the draft.</b> ' : 'Nothing open in the draft. ') + (zul ? 'Last published on ' + esc(zul) + '.' : ''));
  }).catch(function () { setze('bureau-kurz', 'Texts, photos, opening hours'); setze('bureau', 'The status cannot be read right now.'); });
  if (ohne('carte')) bauen('carte');
  else hole('carte').then(function (d) {
    var s = stamm(d);
    if (s) { var o = ganz(s.offen); setze('carte-kurz', o || s.offen === true ? '<b>A draft is waiting</b>' : 'All menus published'); return; }
    if (!Array.isArray(d.karten)) throw new Error('ohne Karten');
    var k = d.karten.filter(function (x) { return x && typeof x.name === 'string' && x.name.trim(); });
    var e = k.filter(function (x) { return x.entwurf; }).length;
    zahl('karten', k.length); zahl('entwurf', e);
    var mks = $('.dx-lx-mks'), alle = mks ? $$('.dx-lx-mk', mks) : [], neuV = $('#dx-mk-neu');
    if (mks) {
      kartenBilder.forEach(function (el) { if (!el.parentNode) alle.push(el); });
      var dran = [];
      k.forEach(function (x) {
        var t = alle.filter(function (el) { return dran.indexOf(el) < 0 && x.ziel && el.getAttribute('data-ziel') === String(x.ziel); })[0]
          || alle.filter(function (el) { return dran.indexOf(el) < 0 && el.getAttribute('data-name') === String(x.name); })[0];
        if (!t && neuV && neuV.content && neuV.content.firstElementChild) { t = neuV.content.firstElementChild.cloneNode(true); alle.push(t); }
        if (!t) return;
        t.setAttribute('data-ziel', String(x.ziel || '')); t.setAttribute('data-name', String(x.name));
        var b = t.querySelector('.dx-lx-mkt b');
        if (b) { b.setAttribute('data-sprache-nicht', ''); b.title = x.name; if (b.textContent !== x.name) b.textContent = x.name; }
        var el = t.querySelector('[data-karte]');
        if (el) {
          var st = x.entwurf ? 'Draft' : (x.live || x.pdf_zeit) ? 'Published' : 'Not published yet', ck = el.querySelector('svg'), sp = el.querySelector('span');
          el.setAttribute('data-karte', String(x.name)); el.dataset.lage = st === 'Published' ? 'live' : ''; if (sp) sp.textContent = st; if (ck) ck.style.display = st === 'Published' ? '' : 'none'; el.hidden = false;
        }
        dran.push(t); mks.appendChild(t);
      });
      alle.forEach(function (el) { if (dran.indexOf(el) < 0 && el.parentNode) el.parentNode.removeChild(el); });
      var nk = dran.length, SP = { 6: 3, 7: 4, 8: 4, 9: 3 };
      var sp = nk <= 5 ? Math.max(1, nk) : SP[nk] || (nk % 5 === 0 ? 5 : nk % 4 === 0 ? 4 : nk % 3 === 0 ? 3 : 4);
      var kurz = Math.ceil(nk / sp) * sp - nk, raster = kurz ? sp * (sp - 1) : sp;
      mks.hidden = !nk;
      mks.style.setProperty('--mk-sp', raster);
      dran.forEach(function (t, i) { t.style.setProperty('--mk-breite', kurz && i >= nk - kurz * (sp - 1) ? sp : raster / sp); });
    }
    if (!k.length) { setze('carte-kurz', 'Keine Karten vorhanden'); return; }
    var p = k.filter(function (x) { return x && (x.live || x.pdf_zeit); }).length, vm = k.length === 1 ? '1 menu' : k.length + ' menus';
    if (!e && p < k.length) { setze('carte-kurz', p ? p + ' of ' + vm + ' published' : vm + ', not published yet'); return; }
    setze('carte-kurz', e ?'<b>' + e + ' in the draft</b>' : (k.length === 1 ? '1 menu, published' : k.length + ' menus, all published'));
  }).catch(function () { setze('carte-kurz', 'Food and drinks with prices'); });
  if (ohne('imprimerie')) bauen('imprimerie', 'imprimerie');
  else hole('imprimerie').then(function (l) {
    var liste = Array.isArray(l) ? l : Array.isArray(l.vorlagen) ? l.vorlagen : null; if (!liste || !liste.length) throw new Error('leer');
    var z = 0, arten = {}; liste.forEach(function (x) { z += ganz(x && x.zahl) || 1; var g = x && (x.gruppe || x.art); if (g) arten[String(g)] = 1; });
    var a = Object.keys(arten).length;
    var t = plural(z, 'template', 'templates') + (a ? ' in ' + plural(a, 'kind', 'kinds') : '');
    setze('imprimerie-kurz', t); setze('imprimerie', t + '.');
  }).catch(function () { setze('imprimerie-kurz', 'Templates, ready to print'); setze('imprimerie', '&nbsp;'); });
  if (ohne('reception')) bauen('reception', 'reception');
  else hole('reception').then(function (r) {
    if (!Number.isFinite(r.anfragen_offen) || !Number.isFinite(r.ohne_antwort)) throw new Error('ohne Anfragenstand');
    var u = {}; ['anfragen_neu', 'anfragen_offen', 'ohne_antwort', 'fragen_gesamt'].forEach(function (k) { u[k] = ganz(r[k]); });
    var t = [];
    if (u.anfragen_neu) t.push('<b>' + plural(u.anfragen_neu, 'new inquiry', 'new inquiries') + '</b>');
    else if (u.anfragen_offen) t.push(plural(u.anfragen_offen, 'inquiry open', 'inquiries open'));
    var k2 = t.slice();
    if (u.ohne_antwort) { t.push('<b>' + plural(u.ohne_antwort, 'question without answer', 'questions without answer') + '</b>'); k2.push('<b>' + plural(u.ohne_antwort, 'open question', 'open questions') + '</b>'); }
    setze('reception-kurz', k2.length ? k2.join(PKT) : 'Nothing open');
    var gw = u.anfragen_offen;
    dtitel('d-anf', gw, wort(gw) + (gw === 1 ? ' guest waits' : ' guests wait') + ' for a reply');
    dtitel('d-fragen', u.ohne_antwort, wort(u.ohne_antwort) + (u.ohne_antwort === 1 ? ' question' : ' questions') + ' the chat could not answer');
    dmarke('d-reception-n', gw); dmarke('d-fragen-n', u.ohne_antwort);
    var wf = [].concat(WEGE.reception || []).filter(Boolean)[0];
    if (wf) json(wf.replace(/api\/ueberblick.*$/, 'api/fragen'))
      .then(function (d) {
        var f = (d && d.fragen || []).filter(function (x) { return x && !x.erledigt && !x.belegt; }), an = f.filter(function (x) { return x.anfrage; });
        var bsp = function (l) { return l.length > 0 && l.every(function (x) { return x.beispiel; }); };
        [['d-anf', gw && bsp(an)], ['d-fragen', u.ohne_antwort && bsp(f)]].forEach(function (p) {
          $$('[data-stand="' + p[0] + '"]').forEach(function (el) {
            var k = el.closest('.dx-q18k'); if (!k) return;
            var alt = k.querySelector('.dx-nqbsp');
            if (alt && !p[1]) alt.remove();
            if (!p[1] || alt) return;
            var m = document.createElement('span'); m.className = 'dx-lx-bsp dx-nqbsp'; m.textContent = 'Example'; k.appendChild(m);
          });
        });
      }).catch(function () {});
    setze('reception', t.length ? t.join(PKT) : 'Nothing open' + PKT + plural(u.fragen_gesamt, 'question', 'questions') + ' so far');
  }).catch(function () { setze('reception-kurz', 'Chat on the website'); setze('reception', '&nbsp;'); });
  if (ohne('livre')) bauen('livre', 'livre');
  else hole('livre').then(function (d) {
    var s = d.stand || {}, f = ganz(s.fotos), da = ganz(s.dateien);
    if (!f && !da) throw new Error('leer');
    setze('livre-kurz', plural(f, 'photo', 'photos') + PKT + plural(da, 'file', 'files'));
    setze('livre', plural(f, 'photo', 'photos') + ' in ready sizes. ' + plural(da, 'file', 'files') + ' for printers and designers.');
  }).catch(function () { setze('livre-kurz', 'Logo, colours, fonts, photos'); setze('livre', '&nbsp;'); });
  ['markenbuch-editor', 'sticker'].forEach(function (k) {
    if (ohne(k)) { bauen(k, k); return; }
    hole(k).then(function (d) {
      if (k === 'sticker' && !('offen' in d) && !d.live) throw new Error('ohne Stickerstand');
      if (k !== 'sticker' && ![d.farben, d.schriften, d.fotos, d.wartet].some(Number.isFinite)) throw new Error('ohne Markenstand');
      var z = d.offen === true ? 1 : ganz(d.offen) || ganz(d.wartet) || ganz(typeof d.entwurf === 'number' ? d.entwurf : 0);
      var st = d.live && Array.isArray(d.live.sticker) ? d.live.sticker.length : 0, f = ganz(d.farben), sc = ganz(d.schriften), fo = ganz(d.fotos);
      if (k === 'sticker') {
        dtitel('d-sticker', z, 'A sticker draft is waiting'); dmarke('d-sticker-n', z ? 1 : 0);
        setze(k + '-kurz', z ? '<b>A draft is waiting</b>' : st ? plural(st, 'sticker', 'stickers') + PKT + 'all saved' : 'All saved');
        setze(k, (z ? '<b>A draft is waiting.</b> ' : 'Nothing open in the draft. ') + (st ? plural(st, 'sticker', 'stickers') + ' published.' : ''));
        return;
      }
      setze(k + '-kurz', z ? '<b>' + z + ' in the draft</b>' : f || fo ? plural(f, 'colour', 'colours') + PKT + plural(fo, 'photo', 'photos') : 'All saved');
      setze(k, (z ? '<b>' + plural(z, 'change', 'changes') + ' in the draft.</b> ' : 'Nothing open in the draft. ') + (f || sc || fo ? plural(f, 'colour', 'colours') + ', ' + plural(sc, 'font', 'fonts') + ', ' + plural(fo, 'photo', 'photos') + '.' : ''));
    }).catch(function () { setze(k + '-kurz', k === 'sticker' ? 'Stickers with the logo' : 'Keeping the brand book up to date'); setze(k, '&nbsp;'); });
  });
  };
  var regLeer = function (kurz, satz) { setze('registre-kurz', kurz); setze('besuche', satz); setze('registre-heute', '–'); setze('registre-seiten', '–');
    $$('.m-f5__bsp').forEach(function (el) { el.remove(); });
    $$('[data-wg$="-satz"]').forEach(function (el) { if (el.getAttribute('data-wg') !== 'besuche-satz') el.textContent = 'Nothing counted yet'; }); };
  var regMeld = function (m) { try { window.DX_REG = m; document.dispatchEvent(new CustomEvent('dx-reg', { detail: m })); } catch (e) {} };
  var werkzeuge = (portNotiz && portNotiz.dataset.hauswurzel || '../../') + '_werkzeuge/';
  var ZAHLEN = fetch(werkzeuge + '_haus/haus.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (h) { return h && h.zahlen === 'beispiel' ? 'beispiel' : 'echt'; }).catch(function () { return 'echt'; });
  var schiebe = function (d) {
    var sg = siargao(), bis = /^\d{4}-\d{2}-\d{2}$/.test(d && d.bis) ? Date.parse(d.bis + 'T12:00:00Z') : NaN, um = isNaN(bis) ? 0 : Math.round((Date.UTC(sg.j, sg.m, sg.t, 12) - bis) / 864e5);
    if (um && Array.isArray(d.je_tag)) d.je_tag.forEach(function (t) { if (t && /^\d{4}-\d{2}-\d{2}$/.test(t.tag)) t.tag = new Date(Date.parse(t.tag + 'T12:00:00Z') + um * 864e5).toISOString().slice(0, 10); });
  };
  var holeBsp = function (tage) {
    var datei = function () {
      return fetch(werkzeuge + 'registre/beispiel/' + tage + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error(r.status)); })
        .then(function (d) { if (!d || !Array.isArray(d.je_tag)) throw new Error('ohne Tage'); d.beispiel = true; schiebe(d); return d; });
    };
    var w = [].concat(WEGE.registre || []).filter(Boolean).map(function (u) { return (/tage=\d+/.test(u) ? u.replace(/tage=\d+/, 'tage=' + tage) : u + (u.indexOf('?') < 0 ? '?' : '&') + 'tage=' + tage) + '&beispiel=1'; });
    var weiter = function (i) {
      if (i < w.length) return fetch(w[i], { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error(r.status)); })
        .then(function (d) { return d && d.beispiel && Array.isArray(d.je_tag) ? d : Promise.reject(new Error('leer')); }).catch(function () { return weiter(i + 1); });
      return Promise.reject(new Error('ohne Beispiel'));
    };
    return datei().catch(function () { return weiter(0); });
  };
  window.DX_BSP = holeBsp;
  var zeileDa = function () { $$('.m-f5__zeile').forEach(function (z) { z.classList.add('da'); }); };
  setTimeout(zeileDa, 2500);
  var regAbruf = 0;
  var regHolen = function () { var abruf = ++regAbruf; ZAHLEN.then(function (zahlen) {
  if (abruf !== regAbruf) return;
  if (zahlen !== 'beispiel' && ohne('registre')) { regMeld({ leer: true, fehlt: true, je_tag: [] }); regLeer(da('registre') ? esc((DA.rolle || {}).registre || '') : 'In progress', '&nbsp;'); zeileDa(); }
  else (zahlen === 'beispiel' ? holeBsp(14) : hole('registre')).then(function (m) {
    if (abruf !== regAbruf) return;
    if (!m.summe || !Array.isArray(m.je_tag)) throw new Error('ohne Besucherstand');
    if (zahlen === 'beispiel') m.zahlen = 'beispiel';
    $$('.m-f5__zeile').forEach(function (z) {
      var b = z.querySelector('.m-f5__bsp');
      if (zahlen === 'beispiel' && !b) { b = document.createElement('span'); b.className = 'm-f5__bsp'; b.textContent = 'Example'; z.insertBefore(b, z.children[1] || null); }
      else if (zahlen !== 'beispiel' && b) b.parentNode.removeChild(b);
    });
    regMeld(m);
    if (m.beispiel && zahlen !== 'beispiel') { regLeer('No visits counted yet', 'No visits counted yet.'); zeileDa(); return; }
    var u = m.summe || {}, bs = ganz(u.besuche), jt = Array.isArray(m.je_tag) && m.je_tag.length ? m.je_tag[m.je_tag.length - 1] : null;
    var heute = jt && isFinite(Number(jt.besuche)) ? Number(jt.besuche) : (isFinite(Number(u.heute)) ? Number(u.heute) : null);
    var sh = jt && isFinite(Number(jt.seiten)) ? Number(jt.seiten) : null;
    setze('registre-heute', heute == null ? '–' : n(heute));
    var hw = document.querySelector('[data-wort="besuche"]'); if (hw) hw.textContent = heute === 1 ? 'visit' : 'visits';
    setze('registre-seiten', sh == null ? '–' : n(sh));
    var regKurz = m.leer || !bs ? 'No visits counted yet' : bs.toLocaleString('de-CH').replace(/'/g, '’') + (bs === 1 ? ' visit' : ' visits') + ' in ' + n(ganz(m.tage)) + ' days';
    setze('registre-kurz', zahlen === 'beispiel' && bs ? '<span>' + regKurz + '</span>' + PKT + '<span>Example</span>' : regKurz);
    zahl('reg-besuche', bs ? n(bs) : '–'); zahl('reg-seiten', ganz(u.seiten) ? n(u.seiten) : '–'); zahl('reg-laender', ganz(u.laender) ? n(u.laender) : '–');
    setze('besuche', m.leer ? 'No visits counted yet.' : 'last ' + n(ganz(m.tage)) + ' days');
    zeileDa();
  }).catch(function () { if (abruf !== regAbruf) return; regMeld({ leer: true, fehlt: true, je_tag: [] }); regLeer('Visits without names', 'The count cannot be read right now.'); zeileDa(); });
  }); };
  var zuletztGeholt = Date.now();
  var auffrischen = function () { zuletztGeholt = Date.now(); standHolen(); regHolen(); document.dispatchEvent(new Event('dx-stand')); };
  standHolen(); regHolen();
  setInterval(function () { if (!document.hidden && Date.now() - zuletztGeholt >= 55000) auffrischen(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - zuletztGeholt > 30000) auffrischen(); });
  $$('[data-seit]').forEach(function (el) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(el.getAttribute('data-seit') || ''); if (!m) return;
    var sg = siargao(), tage = Math.round((Date.UTC(sg.j, sg.m, sg.t) - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 864e5);
    if (tage > 0) el.textContent += ' · ' + (tage === 1 ? '1 day ago' : tage + ' days ago');
  });
  window.MAISON_BEREIT = true;
})();
(function () {
  'use strict';
  var h = document.documentElement;
  var da = function () { h.classList.add('ts-da'); };
  var bilder = [].slice.call(document.querySelectorAll('.m-f5__k img, .dx-kulisse img')).filter(function (i) { var r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; });
  var offen = bilder.filter(function (i) { return !i.complete; });
  if (!offen.length) da();
  else { var rest = offen.length, eins = function () { if (--rest <= 0) da(); };
    offen.forEach(function (i) { i.addEventListener('load', eins, { once: true }); i.addEventListener('error', eins, { once: true }); }); setTimeout(da, 1400); }
  var PORTS = []; try { PORTS = (JSON.parse(document.getElementById('maison-ports').textContent) || []).map(String); } catch (e) {}
  var portNotiz = document.getElementById('maison-ports');
  var TOR = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) && PORTS.length > 0 && PORTS.indexOf(location.port) < 0
    && (!portNotiz || location.port !== portNotiz.getAttribute('data-local-port'));
  var FEST = /^https?:\/\/(127\.0\.0\.1|localhost):(\d+)(\/_werkzeuge\/.*)$/;
  var tor = function (url) { if (!TOR) return url; var m = String(url).match(FEST); return m && PORTS.indexOf(m[2]) >= 0 ? m[3] : url; };
  if (TOR) [].forEach.call(document.querySelectorAll('a[href]'), function (a) { var u = tor(a.getAttribute('href')); if (u !== a.getAttribute('href')) a.setAttribute('href', u); });
  window.TS_TOR = tor;
  var ziel = function (a) {
    if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return null;
    var u; try { u = new URL(a.href, location.href); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    if (u.origin === location.origin && u.pathname === location.pathname && u.search === location.search) return null;
    return u.href;
  };
  var mitVon = function (url) {
    try { var u = new URL(url, location.href), k = (u.pathname.match(/\/_werkzeuge\/([^\/]+)\//) || [])[1];
      if (!k || k === 'maison') return url; u.searchParams.set('von', 'maison'); return u.href; } catch (e) { return url; }
  };
  window.TS_WEG = function (url) { location.href = mitVon(new URL(tor(url), location.href).href); };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'), u = ziel(a); if (!u) return;
    e.preventDefault(); window.TS_WEG(a.href);
  });
})();
(function () {
  'use strict';
  var P = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var von = '', l = null;
  var links = [].slice.call(document.querySelectorAll('.dx-rail nav a[data-tipp]'));
  var nachK = function (k) { return links.filter(function (a) { return a.href.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/' + k + '/') >= 0; })[0] || null; };
  try { var q = new URLSearchParams(location.search); von = q.get('von') || '';
    if (von) { q.delete('von'); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
  } catch (e) {}
  if (von && von !== 'maison' && /^[a-z-]{3,24}$/.test(von)) l = nachK(von);
  if (!l && document.referrer) {
    try { var r = new URL(document.referrer), rk = (r.pathname.match(/\/_werkzeuge\/([^\/]+)\//) || [])[1];
      if (rk && rk !== 'maison') l = nachK(rk);
      else if (!rk && r.origin !== location.origin) l = links.filter(function (a) { try { return new URL(a.href).origin === r.origin; } catch (x) { return false; } })[0] || null;
    } catch (e) {}
  }
  {
    if (l) {
      var name = l.getAttribute('data-tipp'), b = document.createElement('a');
      b.className = 'knopf knopf--klein m-oben__ecke ts-zurueck'; b.href = l.getAttribute('data-dx-href') || l.href; b.setAttribute('aria-label', 'Back to ' + name);
      b.innerHTML = '<i>' + P + '</i><span class="knopf__t">Back to ' + name.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
      var ob = document.querySelector('.m-oben'), rg = ob && ob.querySelector('.m-oben__rechts');
      if (rg) { rg.insertBefore(b, rg.firstChild); ob.classList.add('mit-zurueck'); dispatchEvent(new Event('m-kopf-passt')); }
      else document.body.appendChild(b);
    }
  }
  var re = document.querySelector('.m-oben__rechts'), k = null;
  if (re) { k = document.createElement('button'); k.type = 'button'; k.className = 'knopf knopf--klein m-oben__ecke ts-hoch ts-aus'; k.setAttribute('data-hoch', ''); k.setAttribute('aria-label', 'To the top');
    k.innerHTML = '<span class="knopf__t">To the top</span><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg></i>';
    re.insertBefore(k, re.firstChild); }
  var kl = document.querySelector('.m-oben'), alt = scrollY, weg = false, tick = 0;
  var pruef = function () {
    tick = 0; var y = scrollY, d = y - alt, soll = weg;
    var unten = y + innerHeight >= document.documentElement.scrollHeight - 4;
    if (y < 120 || unten) { soll = false; alt = y; }
    else if (d > 8) { soll = true; alt = y; }
    else if (d < -8) { soll = false; alt = y; }
    if (k) { var aus = y < 400; if (k.classList.contains('ts-aus') !== aus) k.classList.toggle('ts-aus', aus); }
    if (kl && soll !== weg) { weg = soll; kl.classList.toggle('weg', weg); }
    if (kl) { var deck = y >= 120; if (kl.classList.contains('deck') !== deck) kl.classList.toggle('deck', deck); }
  };
  addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(pruef); }, { passive: true }); pruef();
  if (kl) kl.addEventListener('focusin', function () { if (weg) { weg = false; kl.classList.remove('weg'); } });
  document.addEventListener('click', function (e) { var h = e.target.closest && e.target.closest('[data-hoch]'); if (!h) return; e.preventDefault();
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
})();
(function () {
  'use strict';
  addEventListener('pagereveal', function (e) {
    var vt = e.viewTransition; if (!vt) return;
    var h = document.documentElement; if (!h.classList.contains('nl-ankunft')) return;
    var st = [['.m-oben', 'ts-kopf']].map(function (p) { var el = document.querySelector(p[0]); if (el) el.style.setProperty('view-transition-name', p[1]); return el; });
    vt.finished.finally(function () { st.forEach(function (el) { if (el) el.style.removeProperty('view-transition-name'); }); });
  });
})();
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-rundgang]'); if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation();
  var kn = document.querySelector('.sch-schub-kn[aria-expanded="true"]');
  if (kn) { kn.click(); setTimeout(function () { if (window.rundgang) window.rundgang(null, kn); }, 360); return; }
  if (window.rundgang) window.rundgang(null, t);
}, true);
window.MAISON_ENDE = true;
