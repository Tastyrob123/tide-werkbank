/* Bearbeiten · Führung von oben, Pipette aus Fotos, Schriften aus Google Fonts (Robert 05.12.2026)
   «wenn ich bis nach ganz unten gescrollt bin und dann auf Bearbeiten klicke, dass ich nochmal quasi oben anfange und durchgeführt werde …
   Farben anpassen, ändern, mit einem Pinsel … aus dem Foto … nehmen … Anmerkungen schreiben. Es geht nicht darum, dass ich jetzt die ganzen
   Überschriften und so ändere … bei Schriftarten kann er dann auch gerne irgendwie mit Google Fonts verbunden sein»
   Texte lassen sich nicht mehr ändern. Dieselbe Datei liegt in KINILAW und TIDE; Marke, Speicher und Wort für das Zeichen kommen vom Skript-Tag.
   Läuft nach erstkontakt.js (Farbwähler .ek, Anmerkungen .notiz, Ihre Auswahl). Speicher nur über TS_SICHER. */
(function () {
  'use strict';
  var TAG = document.currentScript || {};
  var att = function (n, d) { return (TAG.getAttribute && TAG.getAttribute(n)) || d; };
  var MARKE = att('data-marke', 'Marke'), PRE = att('data-key', 'markenbuch:'), ZEICHEN = att('data-zeichen', 'Schriftzug');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var W = document.documentElement;
  var LS = window.TS_SICHER ? TS_SICHER.speicher(PRE) : { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };
  var KEY = PRE + 'atelier';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var M;
  try { M = JSON.parse(LS.getItem(KEY) || 'null'); } catch (e) { M = null; }
  if (!M || typeof M !== 'object') M = {};
  M.schriften = M.schriften && typeof M.schriften === 'object' ? M.schriften : {};
  M.proben = Array.isArray(M.proben) ? M.proben.filter(function (p) { return p && typeof p.url === 'string'; }) : [];
  var merke = function () { try { LS.setItem(KEY, JSON.stringify(M)); } catch (e) {} document.dispatchEvent(new Event('atelier-geaendert')); };
  var an = function () { return W.classList.contains('bearbeiten'); };
  var leisteH = function () { var l = $('.leiste'); return l ? l.getBoundingClientRect().height : 72; };
  var hex2 = function (n) { return ('0' + n.toString(16)).slice(-2); };
  var hell = function (h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
  var KREUZ = '<button class="ek__zu" type="button" data-zu aria-label="Schliessen"></button>';

  /* =========================================================================================
     Führung: sieben Halte von oben nach unten, unten eine Leiste mit Zurück, Weiter und Anmerkung
     ========================================================================================= */
  var logoSec = ($('[data-wahl="logo"]') || {}).closest ? $('[data-wahl="logo"]').closest('section[id]') : null;
  var HALTE = [
    { id: 'ablauf', t: 'Diese Seite', s: 'Wir gehen die Seite von oben nach unten durch: ' + ZEICHEN + ', Farben, Farben aus Fotos, Schrift, Bilder und zum Schluss Ihre Auswahl.' },
    { id: logoSec ? logoSec.id : 'zeichen', t: ZEICHEN, s: 'Bestätigen Sie den ' + ZEICHEN + ' oder legen Sie eine andere Datei dazu.', ziel: '[data-wahl="logo"]' },
    { id: 'farben', t: 'Farben', s: 'Ein Klick auf eine Farbe öffnet den Farbwähler. Dort ändern Sie den Ton, nehmen ihn mit der Pipette aus einem Foto oder schreiben eine Anmerkung.', ziel: '.fz[data-farbe]' },
    { id: 'herkunft', t: 'Farben aus Fotos', s: 'Klicken Sie in ein Foto, um einen Ton aufzunehmen, und wählen Sie, für welche Farbe er gilt. Eigene Fotos laden Sie über «Eigenes Foto» hoch.', ziel: '.her__b' },
    { id: 'schrift', t: 'Schrift', s: 'Für jede der drei Rollen lässt sich eine andere Schrift aus Google Fonts wählen. Die ganze Seite zeigt die Wahl sofort.', ziel: '.sch__wechsel' },
    { id: 'bilder', t: 'Bilder', s: 'Bilder, die nicht passen, wählen Sie ab. Eigene Fotos legen Sie unten dazu.', ziel: '.bi__aus' },
    { id: 'auswahl', t: 'Ihre Auswahl', s: 'Hier stehen alle Änderungen und Anmerkungen. Hier speichern Sie Ihre Auswahl in diesem Browser.' }
  ].filter(function (h) { return document.getElementById(h.id); });

  var fu = document.createElement('div');
  fu.className = 'fu papier'; fu.setAttribute('role', 'region'); fu.setAttribute('aria-label', 'Führung durch das Markenbuch');
  fu.innerHTML =
    '<ol class="fu__p">' + HALTE.map(function (h, i) { return '<li><button type="button" data-fu-geh="' + i + '" aria-label="' + esc(h.t) + '"><span>' + esc(h.t) + '</span></button></li>'; }).join('') + '</ol>' +
    '<div class="fu__in">' +
      '<div class="fu__text"><p class="fu__n">Schritt <b data-fu-nr>1</b> von ' + HALTE.length + '</p><h3 class="fu__t" data-fu-t></h3><p class="fu__s" data-fu-s></p></div>' +
      '<div class="fu__knr">' +
        '<button class="fu__an" type="button" data-fu-an><i aria-hidden="true"></i>Anmerkung</button>' +
        '<button class="fu__zurueck" type="button" data-fu-zurueck aria-label="Zurück"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button>' +
        '<button class="kn" type="button" data-fu-weiter>Weiter<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></i></button>' +
      '</div>' +
    '</div>' +
    '<button class="fu__klein" type="button" data-fu-klein aria-label="Führung einklappen"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>';
  var pille = document.createElement('button');
  pille.type = 'button'; pille.className = 'fu-pille'; pille.innerHTML = '<i aria-hidden="true"></i>Führung · <span data-fu-pille>Schritt 1</span>';
  document.body.appendChild(fu); document.body.appendChild(pille);
  var F = function (s) { return fu.querySelector('[data-fu-' + s + ']'); };
  var jetzt = -1, klein = false;
  try { klein = sessionStorage.getItem(PRE + 'fu-klein') === '1'; } catch (e) {}

  var zeigeHalt = function (i) {
    if (i === jetzt) return;
    jetzt = i; var h = HALTE[i];
    F('nr').textContent = i + 1; F('t').textContent = h.t; F('s').textContent = h.s;
    $('[data-fu-pille]', pille).textContent = 'Schritt ' + (i + 1) + ' von ' + HALTE.length;
    $$('[data-fu-geh]', fu).forEach(function (b, k) { b.parentNode.classList.toggle('war', k < i); b.parentNode.classList.toggle('ist', k === i); });
    F('zurueck').disabled = i === 0;
    F('weiter').hidden = i === HALTE.length - 1;
    var sec = document.getElementById(h.id);
    F('an').hidden = !(sec && $('.notiz', sec));
    fu.classList.remove('neu'); void fu.offsetWidth; fu.classList.add('neu');
  };
  var obenVon = function (el) { return el.getBoundingClientRect().top + window.scrollY - leisteH() + 1; };
  var hinweis = function (h) {
    if (!h.ziel) return;
    var sec = document.getElementById(h.id);
    $$(h.ziel, sec).slice(0, 12).forEach(function (el, k) {
      el.style.setProperty('--fk', k);
      el.classList.remove('fu-hin'); void el.offsetWidth; el.classList.add('fu-hin');
      setTimeout(function () { el.classList.remove('fu-hin'); }, 2600 + k * 90);
    });
  };
  var gehe = function (i, sanft) {
    i = Math.max(0, Math.min(HALTE.length - 1, i));
    var sec = document.getElementById(HALTE[i].id); if (!sec) return;
    zeigeHalt(i); folgen = false;
    window.scrollTo({ top: obenVon(sec), behavior: sanft === false ? 'instant' : 'smooth' });
    /* die Leiste folgt dem Scrollen erst wieder, wenn die Seite angekommen ist (sonst springt sie unterwegs durch die Schritte) */
    clearTimeout(gehe.u);
    var last = -1, ruhe = 0, n = 0;
    (function warte() {
      n++; var y = window.scrollY; ruhe = Math.abs(y - last) < 1 ? ruhe + 1 : 0; last = y;
      if (ruhe >= 3 || n > 75) { folgen = true; hinweis(HALTE[i]); } else gehe.u = setTimeout(warte, 80);
    })();
  };
  /* beim eigenen Scrollen folgt die Leiste dem Kapitel, das gerade oben steht */
  var folgen = true, rafS = 0;
  var lage = function () {
    rafS = 0; if (!an() || !folgen) return;
    var y = window.innerHeight * 0.42, i = 0;
    HALTE.forEach(function (h, k) { var s = document.getElementById(h.id); if (s && s.getBoundingClientRect().top <= y) i = k; });
    zeigeHalt(i);
  };
  addEventListener('scroll', function () { if (!rafS) rafS = requestAnimationFrame(lage); }, { passive: true });
  F('weiter').addEventListener('click', function () { gehe(jetzt + 1); });
  F('zurueck').addEventListener('click', function () { gehe(jetzt - 1); });
  $$('[data-fu-geh]', fu).forEach(function (b) { b.addEventListener('click', function () { gehe(+b.getAttribute('data-fu-geh')); }); });
  F('an').addEventListener('click', function () {
    var sec = document.getElementById(HALTE[jetzt].id), n = sec && $('.notiz', sec); if (!n) return;
    if (!n.classList.contains('auf')) $('.notiz__k', n).click();
    folgen = false;
    window.scrollTo({ top: n.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3, behavior: 'smooth' });
    setTimeout(function () { var t = $('textarea', n); if (t) t.focus({ preventScroll: true }); folgen = true; }, 700);
  });
  var setzeKlein = function (k) {
    klein = k; fu.classList.toggle('zu', k); pille.classList.toggle('auf', k);
    try { sessionStorage.setItem(PRE + 'fu-klein', k ? '1' : ''); } catch (e) {}
  };
  F('klein').addEventListener('click', function () { setzeKlein(true); });
  pille.addEventListener('click', function () { setzeKlein(false); });

  /* =========================================================================================
     Ansehen und Bearbeiten: «Bearbeiten» fängt immer oben an (Diese Seite), «Ansehen» bleibt, wo man ist
     ========================================================================================= */
  var knoepfe = $$('[data-modus]');
  var anker = function () {
    var s = $$('main > section, main > .fenster');
    for (var i = 0; i < s.length; i++) {
      if (getComputedStyle(s[i]).display === 'none') continue;
      var r = s[i].getBoundingClientRect(); if (r.bottom > 90) return { el: s[i], top: r.top };
    }
    return null;
  };
  var beschrifte = function (ja) {
    knoepfe.forEach(function (b) {
      b.setAttribute('aria-pressed', String(ja));
      var sp = $('span', b);
      var ziel = sp || [].slice.call(b.childNodes).filter(function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
      if (ziel) ziel.textContent = ja ? 'Ansehen' : 'Bearbeiten';
    });
  };
  var setze = function (ja, vonKnopf) {
    if (ja && vonKnopf) {
      /* kurz abblenden, oben bei «Diese Seite» wieder aufblenden, Führung bei Schritt 1 */
      W.classList.add('mb-blende');
      setTimeout(function () {
        W.classList.add('bearbeiten'); beschrifte(true); dispatchEvent(new Event('resize'));
        jetzt = -1; gehe(0, false); setzeKlein(false);
        requestAnimationFrame(function () { W.classList.remove('mb-blende'); });
      }, 280);
    } else {
      var a = anker();
      W.classList.toggle('bearbeiten', ja); beschrifte(ja);
      if (a) { var d = a.el.getBoundingClientRect().top - a.top; if (Math.abs(d) > 1) window.scrollTo({ top: window.scrollY + d, behavior: 'instant' }); }
      dispatchEvent(new Event('resize'));
      if (ja) { setzeKlein(klein); lage(); }
    }
    try { sessionStorage.setItem(PRE + 'modus', ja ? '1' : ''); } catch (e) {}
  };
  knoepfe.forEach(function (b) { b.addEventListener('click', function () { setze(!an(), true); }); });
  var war = false; try { war = sessionStorage.getItem(PRE + 'modus') === '1'; } catch (e) {}
  setze(war, false);

  /* Beim Ansehen: ein Klick auf eine Farbe kopiert ihren Wert, der Farbwähler bleibt zu */
  document.addEventListener('click', function (e) {
    if (an()) return;
    var f = e.target.closest && e.target.closest('.fz[data-wert]'); if (!f) return;
    e.stopPropagation(); e.preventDefault();
    var v = f.getAttribute('data-wert').toUpperCase();
    if (navigator.clipboard) navigator.clipboard.writeText(v).catch(function () {});
    f.classList.add('kopiert'); clearTimeout(f.__uhr); f.__uhr = setTimeout(function () { f.classList.remove('kopiert'); }, 1400);
  }, true);

  /* =========================================================================================
     Pipette: ein Foto gross, darüber eine Lupe; ein Klick nimmt den Ton (Mittel aus 5 × 5 Bildpunkten)
     ========================================================================================= */
  var verkleinere = function (datei, max, fertig) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try { fertig(c.toDataURL('image/jpeg', .84)); } catch (e) { fertig(null); }
      };
      im.onerror = function () { fertig(null); };
      im.src = r.result;
    };
    r.readAsDataURL(datei);
  };
  var buchFotos = function () {
    var seen = {}, out = [];
    $$('.her__b img, .collage .bi img').forEach(function (im) {
      var u = im.getAttribute('src'); if (!u || seen[u]) return; seen[u] = 1;
      out.push({ url: u, name: im.alt || '' });
    });
    return out;
  };
  var pi = document.createElement('div');
  pi.className = 'pi'; pi.setAttribute('role', 'dialog'); pi.setAttribute('aria-modal', 'true'); pi.setAttribute('aria-label', 'Farbe aus einem Foto nehmen');
  pi.innerHTML =
    '<div class="pi__hg" data-zu></div><div class="pi__t papier">' + KREUZ +
    '<p class="mk__kap"><b>Pipette</b><i></i><span data-pi-hilfe>Klicken Sie in das Foto</span></p>' +
    '<div class="pi__g">' +
      '<div class="pi__bild" data-pi-bild><canvas data-pi-c></canvas><span class="pi__punkt" data-pi-punkt></span><div class="pi__lupe" data-pi-lupe><canvas width="132" height="132"></canvas><span></span></div></div>' +
      '<div class="pi__seite">' +
        '<div class="pi__ton" data-pi-ton><i></i><div><small>Aufgenommen</small><b data-pi-hex>Noch kein Ton</b></div></div>' +
        '<div class="pi__ziel" data-pi-zielfeld><p class="pi__l">Verwenden für</p><div class="pi__chips" data-pi-chips></div></div>' +
        '<button class="kn" type="button" data-pi-ok disabled>Übernehmen</button>' +
      '</div>' +
    '</div>' +
    '<div class="pi__fotos"><p class="pi__l">Fotos</p><div class="pi__reihe" data-pi-fotos></div></div>' +
    '<input type="file" accept="image/*" data-pi-datei hidden>' +
    '</div>';
  document.body.appendChild(pi);
  var P = function (s) { return pi.querySelector('[data-pi-' + s + ']'); };
  var cv = P('c'), cx = cv.getContext('2d', { willReadFrequently: true }), lupe = P('lupe'), lc = $('canvas', lupe), lx = lc.getContext('2d');
  var piModus = null, piTon = null, piZiel = null, piBild = null, piVorher = null;

  var zeichneFotos = function () {
    var alle = buchFotos().concat(M.proben.map(function (p, i) { return { url: p.url, name: p.name, eigen: i }; }));
    P('fotos').innerHTML = '<button class="pi__neu" type="button" data-pi-neu><i aria-hidden="true"></i>Eigenes Foto</button>' + alle.map(function (f) {
      return '<span class="pi__f' + (f.url === piBild ? ' ist' : '') + '"><button type="button" data-pi-foto="' + esc(f.url) + '" aria-label="' + esc(f.name || 'Foto') + '"><img src="' + esc(f.url) + '" alt=""></button>' +
        (f.eigen != null ? '<button class="pi__weg" type="button" data-pi-weg="' + f.eigen + '" aria-label="Foto entfernen">×</button>' : '') + '</span>';
    }).join('');
    $$('[data-pi-foto]', pi).forEach(function (b) { b.addEventListener('click', function () { ladeBild(b.getAttribute('data-pi-foto')); }); });
    $$('[data-pi-weg]', pi).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-pi-weg'), u = M.proben[i] && M.proben[i].url;
        M.proben.splice(i, 1); merke();
        if (u === piBild) ladeBild((buchFotos()[0] || {}).url); else zeichneFotos();
      });
    });
    P('neu').addEventListener('click', function () { P('datei').click(); });
  };
  P('datei').addEventListener('change', function () {
    var d = (this.files || [])[0]; this.value = ''; if (!d) return;
    P('hilfe').textContent = 'Foto wird geladen';
    verkleinere(d, 1400, function (url) {
      if (!url) { P('hilfe').textContent = 'Dieses Foto lässt sich nicht öffnen'; return; }
      M.proben.unshift({ url: url, name: d.name }); M.proben = M.proben.slice(0, 8); merke();
      ladeBild(url);
    });
  });
  var ladeBild = function (url) {
    if (!url) return;
    piBild = url; zeichneFotos();
    var im = new Image();
    im.onload = function () {
      if (piBild !== url || !pi.classList.contains('auf')) return;
      var box = P('bild'), bw = box.clientWidth || 640, bh = Math.min(window.innerHeight * 0.56, 560);
      var s = Math.min(bw / im.width, bh / im.height), w = Math.max(1, Math.round(im.width * s)), h = Math.max(1, Math.round(im.height * s)), d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cx.drawImage(im, 0, 0, cv.width, cv.height);
      P('punkt').classList.remove('da');
      P('hilfe').textContent = 'Klicken Sie in das Foto';
    };
    im.onerror = function () { P('hilfe').textContent = 'Dieses Foto lässt sich nicht öffnen'; };
    im.src = url;
  };
  var probe = function (x, y) {
    var d = cv.width / cv.clientWidth, px = Math.round(x * d), py = Math.round(y * d), r = 2, sr = 0, sg = 0, sb = 0, n = 0;
    try {
      var data = cx.getImageData(Math.max(0, px - r), Math.max(0, py - r), r * 2 + 1, r * 2 + 1).data;
      for (var i = 0; i < data.length; i += 4) { if (data[i + 3] < 10) continue; sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; n++; }
    } catch (e) { return null; }
    if (!n) return null;
    return '#' + hex2(Math.round(sr / n)) + hex2(Math.round(sg / n)) + hex2(Math.round(sb / n));
  };
  var zeigeLupe = function (x, y) {
    var d = cv.width / cv.clientWidth, z = 8, q = lc.width / z;
    lx.imageSmoothingEnabled = false;
    lx.clearRect(0, 0, lc.width, lc.height);
    lx.drawImage(cv, x * d - q * d / 2, y * d - q * d / 2, q * d, q * d, 0, 0, lc.width, lc.height);
    var h = probe(x, y) || '';
    $('span', lupe).textContent = h.toUpperCase();
    lupe.style.setProperty('--c', h || 'transparent');
    lupe.style.transform = 'translate3d(' + (cv.offsetLeft + x - 66) + 'px,' + (cv.offsetTop + y - 150) + 'px,0)';
    lupe.classList.add('da');
  };
  var setzeTon = function (h) {
    piTon = h; var t = P('ton');
    t.style.setProperty('--c', h); P('hex').textContent = h.toUpperCase(); t.classList.add('da');
    P('ok').disabled = piModus === 'frei' && !piZiel;
    P('hilfe').textContent = piModus === 'frei' ? (piZiel ? 'Mit «Übernehmen» geht der Ton an die gewählte Farbe' : 'Wählen Sie rechts, für welche Farbe der Ton gilt') : 'Mit «Übernehmen» geht der Ton in den Farbwähler';
  };
  var lageIn = function (e) { var r = cv.getBoundingClientRect(); return { x: Math.max(0, Math.min(r.width - 1, e.clientX - r.left)), y: Math.max(0, Math.min(r.height - 1, e.clientY - r.top)), r: r }; };
  var halten = false;
  cv.addEventListener('pointermove', function (e) { var p = lageIn(e); zeigeLupe(p.x, p.y); if (halten) { var h = probe(p.x, p.y); if (h) setzeTon(h); } });
  cv.addEventListener('pointerleave', function () { lupe.classList.remove('da'); halten = false; });
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); halten = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    var p = lageIn(e), h = probe(p.x, p.y); zeigeLupe(p.x, p.y);
    if (h) setzeTon(h);
  });
  cv.addEventListener('pointerup', function (e) {
    halten = false; var p = lageIn(e), pk = P('punkt');
    pk.style.left = (cv.offsetLeft + p.x) + 'px'; pk.style.top = (cv.offsetTop + p.y) + 'px'; pk.style.setProperty('--c', piTon || 'transparent'); pk.classList.add('da');
    if (e.pointerType !== 'mouse') lupe.classList.remove('da');
  });
  var zeichneChips = function () {
    var fz = $$('.fz[data-farbe]');
    P('chips').innerHTML = fz.map(function (f) {
      return '<button type="button" data-pi-fuer="' + esc(f.getAttribute('data-farbe')) + '" aria-pressed="false"><i style="background:' + esc((f.style.getPropertyValue('--neu') || f.getAttribute('data-wert')).match(/#[0-9a-f]{6}/i) || '#ccc') + '"></i>' + esc(f.getAttribute('data-name')) + '</button>';
    }).join('') + '<button type="button" data-pi-fuer="+" aria-pressed="false"><i class="pi__plus"></i>Neue Farbe</button>';
    $$('[data-pi-fuer]', pi).forEach(function (b) {
      b.addEventListener('click', function () {
        piZiel = b.getAttribute('data-pi-fuer');
        $$('[data-pi-fuer]', pi).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (piTon) setzeTon(piTon);
      });
    });
  };
  var oeffnePi = function (modus, url) {
    piModus = modus; piTon = null; piZiel = null; piVorher = document.activeElement;
    P('ton').classList.remove('da'); P('hex').textContent = 'Noch kein Ton'; P('ok').disabled = true;
    P('zielfeld').hidden = modus !== 'frei';
    if (modus === 'frei') zeichneChips();
    pi.classList.add('auf'); W.style.overflow = 'hidden';
    requestAnimationFrame(function () { ladeBild(url || piBild || (M.proben[0] || buchFotos()[0] || {}).url); });
  };
  var schliessePi = function () {
    pi.classList.remove('auf'); lupe.classList.remove('da');
    if (!$('.ek.auf')) W.style.overflow = '';
    if (piVorher && piVorher.focus) piVorher.focus({ preventScroll: true });
  };
  $$('[data-zu]', pi).forEach(function (b) { b.addEventListener('click', schliessePi); });
  /* Ton in den offenen Farbwähler geben (erstkontakt.js hört auf «input») */
  var inFarbwaehler = function (h) {
    var f = $('.ek [data-ek-farbe]'); if (!f) return;
    f.value = h; f.dispatchEvent(new Event('input', { bubbles: true }));
  };
  P('ok').addEventListener('click', function () {
    if (!piTon) return;
    var h = piTon, z = piZiel, m = piModus;
    schliessePi();
    if (m === 'ek') { inFarbwaehler(h); return; }
    if (!z) return;
    var ziel = z === '+' ? $('[data-eigene-neu]') : $('.fz[data-farbe="' + z + '"]');
    if (!ziel) return;
    ziel.click();
    setTimeout(function () { inFarbwaehler(h); }, 40);
  });

  /* Im Farbwähler: Knopf «Aus einem Foto nehmen» */
  var ekW = $('.ek .ek__w');
  if (ekW) {
    var pk = document.createElement('button');
    pk.type = 'button'; pk.className = 'ek__pipette';
    pk.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.6 2.6a2.1 2.1 0 0 1 3 3l-1.9 1.9 1 1-1.4 1.4-1-1-6.8 6.8H4v-2.5l6.8-6.8-1-1 1.4-1.4 1 1z"/></svg>Aus einem Foto nehmen';
    ekW.insertAdjacentElement('afterend', pk);
    pk.addEventListener('click', function () { oeffnePi('ek'); });
  }

  /* Herkunft im Bearbeiten: jedes Foto ist eine Pipette, dazu ein Knopf für eigene Fotos */
  $$('#herkunft .her__b').forEach(function (b) {
    var im = $('img', b); if (!im) return;
    var z = document.createElement('button');
    z.type = 'button'; z.className = 'her__pi';
    z.setAttribute('aria-label', 'Ton aus diesem Foto nehmen: ' + (im.alt || ''));
    z.innerHTML = '<span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.6 2.6a2.1 2.1 0 0 1 3 3l-1.9 1.9 1 1-1.4 1.4-1-1-6.8 6.8H4v-2.5l6.8-6.8-1-1 1.4-1.4 1 1z"/></svg>Ton aufnehmen</span>';
    b.appendChild(z);
    z.addEventListener('click', function () { oeffnePi('frei', im.getAttribute('src')); });
  });
  var herN = $('#herkunft .notiz');
  if (herN) {
    var leiste = document.createElement('div');
    leiste.className = 'her-pi';
    leiste.innerHTML = '<p><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.6 2.6a2.1 2.1 0 0 1 3 3l-1.9 1.9 1 1-1.4 1.4-1-1-6.8 6.8H4v-2.5l6.8-6.8-1-1 1.4-1.4 1 1z"/></svg>Pipette: Klicken Sie in ein Foto, um einen Ton für eine Farbe von ' + esc(MARKE) + ' aufzunehmen.</p><button class="kn kn--linie" type="button">Eigenes Foto</button>';
    herN.insertAdjacentElement('afterend', leiste);
    $('button', leiste).addEventListener('click', function () { oeffnePi('frei'); setTimeout(function () { P('datei').click(); }, 60); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (pi.classList.contains('auf')) { e.stopImmediatePropagation(); schliessePi(); } else if (fw.classList.contains('auf')) { e.stopImmediatePropagation(); schliesseFw(false); } } }, true);
  addEventListener('resize', function () { if (pi.classList.contains('auf') && piBild) ladeBild(piBild); });

  /* =========================================================================================
     Schriften: für jede Rolle eine Schrift aus Google Fonts, die ganze Seite zeigt sie sofort
     ========================================================================================= */
  var LISTE = {
    'Mit Serifen': ['Playfair Display', 'Cormorant Garamond', 'Cormorant', 'EB Garamond', 'Libre Baskerville', 'Lora', 'Merriweather', 'Crimson Pro', 'Spectral', 'Fraunces', 'DM Serif Display', 'Marcellus', 'Cinzel', 'Bodoni Moda', 'Prata', 'Gilda Display', 'Italiana', 'Young Serif', 'Instrument Serif', 'Newsreader', 'Source Serif 4', 'Literata', 'Libre Caslon Text', 'Abril Fatface', 'Rozha One', 'Castoro'],
    'Serifenlos': ['Inter', 'Instrument Sans', 'Jost', 'DM Sans', 'Manrope', 'Work Sans', 'Outfit', 'Plus Jakarta Sans', 'Sora', 'Space Grotesk', 'Archivo', 'Archivo Narrow', 'Barlow', 'Barlow Condensed', 'Montserrat', 'Poppins', 'Raleway', 'Lato', 'Open Sans', 'Nunito Sans', 'Figtree', 'Urbanist', 'Syne', 'Epilogue', 'Lexend', 'Red Hat Display', 'Hanken Grotesk', 'Schibsted Grotesk', 'Bricolage Grotesque', 'Familjen Grotesk', 'Onest', 'Albert Sans', 'Karla', 'Mulish', 'Josefin Sans', 'Tenor Sans', 'Questrial', 'Unbounded'],
    'Titelschriften': ['Bebas Neue', 'Anton', 'Oswald', 'Archivo Black', 'Alfa Slab One', 'Righteous', 'Fjalla One', 'Staatliches', 'Bungee', 'Rubik Mono One', 'Dela Gothic One', 'Shrikhand', 'Ultra', 'Big Shoulders Display', 'Chivo', 'Bowlby One'],
    'Handschrift': ['Caveat', 'Dancing Script', 'Kalam', 'Homemade Apple', 'Pinyon Script', 'Great Vibes', 'Allura', 'Satisfy', 'Sacramento', 'Parisienne', 'La Belle Aurore', 'Permanent Marker', 'Nothing You Could Do', 'Reenie Beanie'],
    'Feste Zeichenbreite': ['IBM Plex Mono', 'JetBrains Mono', 'Space Mono', 'Fira Code', 'Roboto Mono', 'Source Code Pro', 'Courier Prime', 'Martian Mono', 'Azeret Mono', 'Red Hat Mono', 'Spline Sans Mono', 'Xanh Mono']
  };
  var ARTEN = Object.keys(LISTE);
  var ALLE = []; ARTEN.forEach(function (a) { LISTE[a].forEach(function (n) { ALLE.push({ n: n, a: a }); }); });
  var VARS = { a: ['--serif', '--caps'], s: ['--sans'], m: ['--mono'] };
  var rs = getComputedStyle(W);
  var STAPEL = { a: rs.getPropertyValue('--serif').trim(), s: rs.getPropertyValue('--sans').trim(), m: rs.getPropertyValue('--mono').trim() };
  var geladen = {};
  var gfUrl = function (n, w) { return 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(n).replace(/%20/g, '+') + (w ? ':wght@' + w : '') + '&display=swap'; };
  var lade = function (n, voll, fertig) {
    var k = n + (voll ? '|v' : '');
    if (geladen[k] === true) { fertig && fertig(true); return; }
    if (geladen[k] === false) { fertig && fertig(false); return; }
    if (geladen[k]) { geladen[k].push(fertig); return; }
    geladen[k] = [fertig];
    var wege = voll ? ['400;800', '400;700', ''] : [''], i = 0;
    var fertigAlle = function (ok) { var cbs = geladen[k]; geladen[k] = ok; cbs.forEach(function (c) { c && c(ok); }); };
    var versuche = function () {
      if (i >= wege.length) { fertigAlle(false); return; }
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = gfUrl(n, wege[i++]);
      l.onload = function () {
        if (!document.fonts || !document.fonts.load) { fertigAlle(true); return; }
        Promise.race([document.fonts.load((voll ? '800 ' : '400 ') + '24px "' + n + '"'), new Promise(function (r) { setTimeout(r, 2500); })])
          .then(function () { fertigAlle(true); }, function () { fertigAlle(true); });
      };
      l.onerror = function () { l.remove(); versuche(); };
      document.head.appendChild(l);
    };
    versuche();
  };
  var wende = function (rolle, name) {
    VARS[rolle].forEach(function (v) {
      if (name) W.style.setProperty(v, "'" + name.replace(/'/g, '') + "'," + STAPEL[rolle]); else W.style.removeProperty(v);
    });
    var art = $$('#schrift .sch').filter(function (a) { return a.__rolle === rolle; })[0];
    if (art) {
      var nm = $('.sch__n', art); if (nm) nm.textContent = name || art.__orig;
      var hin = $('.sch__neu', art);
      if (hin) { hin.hidden = !name || name === art.__orig; hin.innerHTML = 'Ihre Wahl <b>' + esc(name || '') + '</b> · Vorschlag ' + esc(art.__orig); }
    }
    dispatchEvent(new Event('resize'));
  };
  /* Knopf «Schrift ändern» an jeder der drei Schriften */
  $$('#schrift .sch').forEach(function (art) {
    var nm = $('.sch__n', art); if (!nm) return;
    art.__rolle = nm.classList.contains('f-s') ? 's' : nm.classList.contains('f-m') ? 'm' : 'a';
    art.__orig = nm.textContent.trim();
    art.__wofuer = (($('.mk__kap b', art) || {}).textContent || '').trim();
    var k = $('.sch__k', art) || art;
    var hin = document.createElement('p'); hin.className = 'sch__neu'; hin.hidden = true; k.appendChild(hin);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sch__wechsel';
    b.innerHTML = '<i aria-hidden="true">Aa</i>Schrift ändern';
    k.appendChild(b);
    b.addEventListener('click', function () { oeffneFw(art); });
  });
  /* gewählte Schriften beim Laden wieder anlegen */
  Object.keys(M.schriften).forEach(function (r) {
    var s = M.schriften[r]; if (!Object.hasOwn(VARS, r) || !s || typeof s.name !== 'string' || !s.name) return;
    lade(s.name, true, function (ok) { if (ok) wende(r, s.name); });
  });

  var fw = document.createElement('div');
  fw.className = 'fw'; fw.setAttribute('role', 'dialog'); fw.setAttribute('aria-modal', 'true'); fw.setAttribute('aria-label', 'Schrift ändern');
  fw.innerHTML =
    '<div class="fw__hg" data-zu></div><div class="fw__t papier">' + KREUZ +
    '<p class="mk__kap"><b>Schrift ändern</b><i></i><span data-fw-wofuer></span></p>' +
    '<div class="fw__vor" data-fw-vor><p class="fw__gross" data-fw-gross></p><p class="fw__abc" data-fw-abc>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz · 0123456789</p>' +
      '<p class="fw__name"><span data-fw-name></span><small data-fw-stand></small></p></div>' +
    '<div class="fw__such"><label class="fw__feld"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4.5 4.5"/></svg><input type="search" data-fw-q placeholder="Schrift suchen oder Namen aus Google Fonts eingeben" spellcheck="false" autocomplete="off"></label>' +
      '<div class="fw__arten" data-fw-arten><button type="button" data-art="" aria-pressed="true">Alle</button>' + ARTEN.map(function (a) { return '<button type="button" data-art="' + a + '" aria-pressed="false">' + a + '</button>'; }).join('') + '</div></div>' +
    '<ul class="fw__l" data-fw-l></ul>' +
    '<div class="fw__fuss"><a class="fw__gf" href="https://fonts.google.com/" target="_blank" rel="noopener">Alle Schriften auf fonts.google.com</a>' +
      '<div class="knr"><button class="kn kn--linie" type="button" data-fw-vorschlag>Vorschlag behalten</button><button class="kn" type="button" data-fw-ok>Übernehmen</button></div></div>' +
    '</div>';
  document.body.appendChild(fw);
  var G = function (s) { return fw.querySelector('[data-fw-' + s + ']'); };
  var fwLauf = 0, fwArt = null, fwWahl = null, fwVorher = null, fwFilter = '', fwFokus = null;
  var BEISPIEL = { a: MARKE, s: 'Zwölf Boxkämpfer jagen Viktor quer über den Sylter Deich', m: 'K01 · S02 · 0123456789' };
  var sichtbar = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var li = e.target, n = li.getAttribute('data-n'); sichtbar.unobserve(li);
      lade(n, false, function (ok) { li.classList.add(ok ? 'da' : 'fehlt'); });
    });
  }, { root: null, rootMargin: '120px' }) : null;
  var zeigeVor = function (name) {
    var r = fwArt.__rolle, fam = name ? "'" + name + "'," + STAPEL[r] : STAPEL[r];
    G('gross').style.fontFamily = fam; G('abc').style.fontFamily = fam;
    G('gross').classList.toggle('versal', r === 'a');
    G('name').textContent = name || fwArt.__orig;
    G('stand').textContent = (!name || name === fwArt.__orig) ? 'Vorschlag im Markenbuch' : 'Vorschlag ' + fwArt.__orig;
  };
  var zeichneListe = function () {
    var q = G('q').value.trim(), ql = q.toLowerCase();
    var treffer = ALLE.filter(function (f) { return (!fwFilter || f.a === fwFilter) && (!ql || f.n.toLowerCase().indexOf(ql) >= 0); });
    var genau = ALLE.some(function (f) { return f.n.toLowerCase() === ql; });
    var html = '';
    if (q && !genau && /^[a-z0-9 ]{2,40}$/i.test(q)) html += '<li class="fw__frei" data-frei="' + esc(q) + '"><button type="button"><span>«' + esc(q) + '» bei Google Fonts laden</span><small>Name genau wie auf fonts.google.com</small></button></li>';
    html += treffer.map(function (f) {
      var ist = f.n === (fwWahl || fwArt.__orig);
      return '<li data-n="' + esc(f.n) + '"' + (ist ? ' class="ist"' : '') + '><button type="button" aria-pressed="' + ist + '"><span style="font-family:\'' + esc(f.n) + '\',' + esc(STAPEL[fwArt.__rolle]) + '">' + esc(f.n) + '</span><small>' + f.a + '</small></button></li>';
    }).join('');
    if (!treffer.length && !html) html = '<li class="fw__leer">Keine Schrift in dieser Liste. Geben Sie den genauen Namen aus Google Fonts ein.</li>';
    G('l').innerHTML = html;
    $$('li[data-n]', G('l')).forEach(function (li) {
      if (sichtbar) sichtbar.observe(li); else lade(li.getAttribute('data-n'), false, function () { li.classList.add('da'); });
      $('button', li).addEventListener('click', function () { waehle(li.getAttribute('data-n'), li); });
    });
    var fr = $('.fw__frei', G('l'));
    if (fr) $('button', fr).addEventListener('click', function () {
      var n = fr.getAttribute('data-frei').replace(/\s+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      var lauf = ++fwLauf;
      $('small', fr).textContent = 'Wird geladen …';
      lade(n, true, function (ok) {
        if (lauf !== fwLauf || !fr.isConnected || !fw.classList.contains('auf')) return;
        if (!ok) { $('small', fr).textContent = 'Bei Google Fonts nicht gefunden. Bitte den Namen prüfen.'; fr.classList.add('fehlt'); return; }
        ALLE.unshift({ n: n, a: 'Google Fonts' }); G('q').value = n; waehle(n); zeichneListe();
      });
    });
  };
  var waehle = function (n, li) {
    if (li) li.classList.add('laedt');
    var lauf = ++fwLauf;
    lade(n, true, function (ok) {
      if (li) li.classList.remove('laedt');
      if (lauf !== fwLauf || !fw.classList.contains('auf')) return;
      if (!ok) { if (li) li.classList.add('fehlt'); return; }
      fwWahl = n === fwArt.__orig ? null : n;
      zeigeVor(n); wende(fwArt.__rolle, n);
      $$('li[data-n]', G('l')).forEach(function (x) { var ist = x.getAttribute('data-n') === n; x.classList.toggle('ist', ist); $('button', x).setAttribute('aria-pressed', String(ist)); });
    });
  };
  var oeffneFw = function (art) {
    fwArt = art; fwFokus = document.activeElement;
    var s = M.schriften[art.__rolle]; fwVorher = s ? s.name : null; fwWahl = fwVorher;
    G('wofuer').textContent = art.__wofuer;
    G('gross').textContent = BEISPIEL[art.__rolle];
    G('q').value = ''; fwFilter = '';
    $$('[data-art]', fw).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-art') === '')); });
    zeigeVor(fwWahl); zeichneListe();
    fw.classList.add('auf'); W.style.overflow = 'hidden';
    setTimeout(function () { if (fw.classList.contains('auf')) G('q').focus({ preventScroll: true }); }, 80);
  };
  var schliesseFw = function (behalten) {
    fwLauf++;
    if (!behalten && fwArt) wende(fwArt.__rolle, fwVorher);
    fw.classList.remove('auf'); W.style.overflow = '';
    if (fwFokus && fwFokus.focus) fwFokus.focus({ preventScroll: true });
  };
  G('q').addEventListener('input', zeichneListe);
  G('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = $('li button', G('l')); if (b) b.click(); } });
  $$('[data-art]', fw).forEach(function (b) {
    b.addEventListener('click', function () {
      fwFilter = b.getAttribute('data-art');
      $$('[data-art]', fw).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      zeichneListe();
    });
  });
  G('ok').addEventListener('click', function () {
    var r = fwArt.__rolle;
    if (fwWahl && fwWahl !== fwArt.__orig) M.schriften[r] = { name: fwWahl, alt: fwArt.__orig, wofuer: fwArt.__wofuer };
    else delete M.schriften[r];
    merke(); schliesseFw(true);
  });
  G('vorschlag').addEventListener('click', function () {
    delete M.schriften[fwArt.__rolle]; fwVorher = null; wende(fwArt.__rolle, null); merke(); schliesseFw(true);
  });
  $$('[data-zu]', fw).forEach(function (b) { b.addEventListener('click', function () { schliesseFw(false); }); });

  /* =========================================================================================
     Ihre Auswahl: gewählte Schriften stehen mit in der Liste und im Zähler
     ========================================================================================= */
  var ul = $('[data-liste]'), z = $('[data-zaehl]'), beob = null;
  function liste() {
    if (!ul) return;
    if (beob) beob.disconnect();
    $$('.kt', ul).forEach(function (li) { li.remove(); });
    var ks = Object.keys(M.schriften).filter(function (r) { return M.schriften[r] && M.schriften[r].name; });
    if (ks.length) { var leer = $('.ue__nichts', ul); if (leer) leer.remove(); }
    ks.forEach(function (r) {
      var s = M.schriften[r], li = document.createElement('li'); li.className = 'kt';
      li.innerHTML = '<span class="ue__wo">Schrift</span><span class="ue__was">' + esc(s.wofuer || 'Schrift') + '<small>' + esc(s.name) + ' · Vorschlag ' + esc(s.alt) + '</small></span><a class="ue__hin" href="#schrift">Ansehen</a>';
      ul.appendChild(li);
    });
    if (z) { var basis = parseInt(z.getAttribute('data-basis') || '0', 10) || 0, n = basis + ks.length; z.textContent = n; z.hidden = !n; }
    if (beob) beob.observe(ul, { childList: true });
  }
  if (ul && 'MutationObserver' in window) {
    beob = new MutationObserver(function () {
      if (z) z.setAttribute('data-basis', z.hidden ? '0' : (parseInt(z.textContent, 10) || 0));
      liste();
    });
    if (z) z.setAttribute('data-basis', z.hidden ? '0' : (parseInt(z.textContent, 10) || 0));
    liste();
  }
  /* geänderte Texte aus der früheren Fassung zählen nicht mehr */
  try { LS.removeItem(PRE + 'texte'); } catch (e) {}
})();
