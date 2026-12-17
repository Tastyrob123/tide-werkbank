/* Markenbuch TIDE · von Hand, abgeleitet aus kinilaw.js des Markenbuchs KINILAW (03.12.2026)
   Robert 03.12.2026: «Den Streifen oben braucht man nicht, wenn man den Streifen unten sehen kann.»
   Die Kapitel-Links in der Leiste oben sind ausgeblendet, solange die Kapitelleiste unten im Titel zu sehen ist. */
(function () {
  'use strict';
  var index = document.querySelector('.titel .index'), wurzel = document.documentElement;
  if (!index || !('IntersectionObserver' in window)) { wurzel.classList.remove('index-da'); return; }
  new IntersectionObserver(function (es) { wurzel.classList.toggle('index-da', es[0].isIntersecting); }, { rootMargin: '-72px 0px 0px 0px' }).observe(index);
})();

/* Die Kapitel-Links in Marcellus sind breiter als in der Vorlage: passen sie nicht neben «Ihre Auswahl», bleiben sie weg,
   damit der Knopf oben rechts immer zu sehen ist. */
(function () {
  'use strict';
  var leiste = document.querySelector('.leiste'), k = document.querySelector('.leiste__k'), wurzel = document.documentElement;
  if (!leiste || !k) return;
  var pruefe = function () {
    wurzel.classList.remove('leiste-eng');
    if (getComputedStyle(k).display === 'none') return;
    var m = leiste.querySelector('.leiste__m').getBoundingClientRect(), g = leiste.querySelector('.leiste__r').getBoundingClientRect();
    var platz = g.left - m.right - 48;
    wurzel.classList.toggle('leiste-eng', k.scrollWidth > platz || g.right > innerWidth);
  };
  pruefe();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pruefe);
  addEventListener('resize', pruefe, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(pruefe).observe(leiste.querySelector('.leiste__r'));
})();

/* Ansehen und Bearbeiten, Führung, Pipette und Schriften stehen seit 05.12.2026 in bearbeiten.js (Texte lassen sich nicht mehr ändern). */

/* ---------- Erster Blick: die Seite zeigt sich, sobald die Bilder im Titel geladen sind (höchstens 1,5 s) ---------- */
(function () {
  'use strict';
  var W = document.documentElement, bilder = [].slice.call(document.querySelectorAll('.titel img'));
  var fertig = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { W.classList.remove('warte'); }); }); };
  var offen = bilder.filter(function (im) { return !im.complete; });
  if (!offen.length) return fertig();
  var n = offen.length;
  offen.forEach(function (im) { var f = function () { if (--n <= 0) fertig(); }; im.addEventListener('load', f); im.addEventListener('error', f); });
  setTimeout(fertig, 1500);
})();

/* ---------- Titel: Ebenen ziehen beim Scrollen gegeneinander (Karte langsam hoch, Bilder schneller hoch, Sticker nach unten) ---------- */
(function () {
  'use strict';
  var t = document.querySelector('.titel'); if (!t || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  return;   /* Titel-Ebenen stehen (Oberchat 16.12.2026, Regel 55) */
  var uhr = 0, sichtbar = true;
  var setze = function () { uhr = 0; if (sichtbar) t.style.setProperty('--sy', Math.min(window.scrollY, t.offsetHeight)); };
  addEventListener('scroll', function () { if (!uhr) uhr = requestAnimationFrame(setze); }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { sichtbar = es[0].isIntersecting; }).observe(t);
  setze();
})();

/* ---------- Herkunft: Streifen einzeln, sobald sie ins Bild kommen ---------- */
(function () {
  'use strict';
  var st = [].slice.call(document.querySelectorAll('.her__st'));
  if (!('IntersectionObserver' in window)) { st.forEach(function (s) { s.classList.add('st-da'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('st-da'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -14% 0px' });
  st.forEach(function (s) { io.observe(s); });
})();

/* ---------- Abschluss: Ebenen ziehen beim Scrollen gegeneinander, Schweben nur, solange er zu sehen ist ---------- */
(function () {
  'use strict';
  var e = document.querySelector('.ende'); if (!e) return;
  var b = e.querySelector('.ende__buehne'); if (!b) return;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { e.classList.toggle('laeuft', es[0].isIntersecting); if (es[0].isIntersecting && typeof setze === 'function') setze(); }).observe(b);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var uhr = 0;
  var setze = function () { uhr = 0; if ('IntersectionObserver' in window && !e.classList.contains('laeuft')) return; var r = e.getBoundingClientRect(), d = r.top + r.height / 2 - innerHeight / 2; b.style.setProperty('--ey', Math.round(Math.max(-innerHeight, Math.min(innerHeight, d)))); };   /* höchstens eine Bildschirmhöhe, sonst rutschen die Ebenen weit weg */
  addEventListener('scroll', function () { if (!uhr) uhr = requestAnimationFrame(setze); }, { passive: true });
  setze();
})();

/* ---------- Lesbarkeit: jede Karte füllt sich von links nach rechts, sobald sie ins Bild kommt; die Zahl zählt im selben Takt hoch (Robert 05.12.2026) ---------- */
(function () {
  'use strict';
  var ko = [].slice.call(document.querySelectorAll('.ko'));
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var schreib = function (z, v) { z.textContent = v.toFixed(1).replace('.', ','); };
  var los = function (k) {
    if (k.classList.contains('ko-da')) return;
    k.classList.add('ko-da');
    var z = k.querySelector('[data-ko-zahl]'); if (!z) return;
    var ziel = parseFloat(z.getAttribute('data-ko-zahl'));
    if (ruhig) return schreib(z, ziel);
    var i = parseInt(getComputedStyle(k).getPropertyValue('--i'), 10) || 0, dauer = 1400, t0 = 0;
    var schritt = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dauer), w = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      schreib(z, ziel * w);
      if (p < 1) requestAnimationFrame(schritt);
    };
    setTimeout(function () { requestAnimationFrame(schritt); }, i * 110);
  };
  if (ruhig || !('IntersectionObserver' in window)) { ko.forEach(los); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { los(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -14% 0px' });
  ko.forEach(function (k) { io.observe(k); });
})();

/* ---------- Fenster: sobald die Zeilen oben sind, gibt die Zeilen-Maske den Schatten frei (Robert 05.12.2026) ---------- */
(function () {
  'use strict';
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('.fenster__t'), function (t) {
    if (ruhig || !('MutationObserver' in window)) { t.classList.add('frei'); return; }
    var los = function () { setTimeout(function () { t.classList.add('frei'); }, 1900); };
    if (t.classList.contains('da')) return los();
    var mo = new MutationObserver(function () { if (t.classList.contains('da')) { mo.disconnect(); los(); } });
    mo.observe(t, { attributes: true, attributeFilter: ['class'] });
  });
})();

/* ---------- Herkunft: Farbe im Streifen und Code darunter heben sich gegenseitig hervor (Robert 05.12.2026) ---------- */
(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('.her'), function (her) {
    var teile = [].slice.call(her.querySelectorAll('.her__st i[data-ton], .her__c li[data-ton]'));
    if (!teile.length) return;
    var zeige = function (j) {
      her.classList.toggle('zeigt', j !== null);
      teile.forEach(function (t) { t.classList.toggle('an', j !== null && t.getAttribute('data-ton') === j); });
    };
    teile.forEach(function (t) {
      t.addEventListener('mouseenter', function () { zeige(t.getAttribute('data-ton')); });
      t.addEventListener('click', function () { zeige(t.classList.contains('an') ? null : t.getAttribute('data-ton')); });   /* am Handy: Tippen */
    });
    her.querySelector('.her__st').addEventListener('mouseleave', function () { zeige(null); });
    her.querySelector('.her__c').addEventListener('mouseleave', function () { zeige(null); });
  });
})();

/* ---------- Auftritte in beide Richtungen, immer wieder (Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert.
   Egal wie oft ich hoch oder runter scrolle»): war ein Stück ganz weg und kommt von oben oder unten zurück, verliert es
   kurz davor seinen Auftritt (da, st-da, ko-da, frei), die Zahlen stehen auf null, und im Bild läuft alles noch einmal. Der erste Auftritt bleibt bei
   marke.js, erstkontakt.js und den Teilen oben. ---------- */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  return;   /* einmal, dann steht er (Oberchat 16.12.2026) */
  var KL = ['da', 'st-da', 'ko-da', 'frei'];
  var els = $$('main [data-r], main [data-g], .her__st, .ko, .fenster__t').filter(function (el) { return !el.closest('.titel'); });
  var zahlen = function (el) { return $$('[data-zahl], [data-ko-zahl]', el).concat(el.matches('[data-zahl], [data-ko-zahl]') ? [el] : []); };
  var schreib = function (z, v) {
    var ko = z.hasAttribute('data-ko-zahl');
    z.textContent = (ko || z.hasAttribute('data-komma')) ? v.toFixed(1).replace('.', ',') : String(Math.round(v));
  };
  var zaehle = function (z) {
    var ziel = parseFloat(z.getAttribute('data-ko-zahl') || z.getAttribute('data-zahl')), t0 = 0, dauer = 1500, lauf = z.__lauf = {};
    var k = z.closest('.ko'), i = k ? (parseInt(getComputedStyle(k).getPropertyValue('--i'), 10) || 0) : 0;
    var schritt = function (t) {
      if (z.__lauf !== lauf) return;   /* Stück ist inzwischen wieder weg */
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dauer), w = 1 - Math.pow(1 - p, 3);
      schreib(z, ziel * w);
      if (p < 1) requestAnimationFrame(schritt);
    };
    setTimeout(function () { requestAnimationFrame(schritt); }, k ? i * 180 : 350);
  };
  var zeigen = function (el) {
    var kl = el.__wieder; if (!kl) return; el.__wieder = null;
    void el.offsetWidth;   /* Ausgangslage festhalten, damit der Übergang von vorn läuft */
    kl.filter(function (c) { return c !== 'frei'; }).forEach(function (c) { el.classList.add(c); });
    if (kl.indexOf('frei') > -1) setTimeout(function () { if (el.classList.contains('da')) el.classList.add('frei'); }, 1900);
    zahlen(el).forEach(zaehle);
  };
  /* Zurücksetzen erst kurz bevor ein Stück wieder ins Bild kommt (40 px davor): was weit weg ist, bleibt fertig stehen.
     Das Zurücksetzen springt ohne Übergang auf den Anfang, sonst läuft der Auftritt nicht von vorn */
  var css = document.createElement('style');
  css.textContent = '.auf-null,.auf-null *,.auf-null::before,.auf-null::after,.auf-null *::before,.auf-null *::after{transition:none!important;animation:none!important}';
  document.head.appendChild(css);
  /* Robert 06.12.2026: «Die Bilder flackern richtig krass beim Reinfliegen». Die Stücke starten verschoben oder verkleinert; ein Beobachter
     auf dem Stück selbst sah es dadurch abwechselnd drin und draussen. Deshalb zählt die feste Lage auf der Seite (ohne die Verschiebung
     des Auftritts), einmal gemessen und beim Scrollen nur verglichen. */
  var lage = [], RAND = 200;   /* ein Mausrad-Schritt springt 60–120 px: zurückgesetzt wird erst, was mindestens 200 px weg ist */
  var verschub = function (el) {   /* senkrechte Verschiebung durch transform am Stück und an seinen Eltern */
    var dy = 0;
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var tr = getComputedStyle(n).transform;
      if (tr && tr !== 'none') { try { dy += new DOMMatrix(tr).m42; } catch (_) {} }
    }
    return dy;
  };
  var messen = function () {
    var y = scrollY;
    lage = els.map(function (el) {
      var alt = el.__lage || { el: el, weg: null };
      var hafte = el.closest('.fenster__t, .gr__k, .kontrast__k, .rang__k');   /* klebende Teile: ganzer Bereich des Elternteils */
      if (!hafte && !(el instanceof SVGElement) && typeof el.offsetTop === 'number') {
        /* Lage im Seitenfluss ohne jede Verschiebung (auch scale, das die Oberkante versetzt) */
        if (el.offsetParent === null) { alt.t = alt.b = -1e9; }   /* versteckt: zählt nie */
        else { var top = 0; for (var n = el; n; n = n.offsetParent) top += n.offsetTop; alt.t = top; alt.b = top + el.offsetHeight; }
      } else {
        var r = hafte ? hafte.parentElement.getBoundingClientRect() : el.getBoundingClientRect();
        var dy = hafte ? 0 : verschub(el);
        alt.t = r.top + y - dy; alt.b = r.bottom + y - dy;
      }
      return (el.__lage = alt);
    });
  };
  var fertig = function (el) {   /* zurückgesetzt, aber nie gezeigt: ohne Bewegung auf den Endstand */
    var kl = el.__wieder; el.__wieder = null;
    el.classList.add('auf-null');
    kl.forEach(function (c) { el.classList.add(c); });
    zahlen(el).forEach(function (z) { z.__lauf = null; schreib(z, parseFloat(z.getAttribute('data-ko-zahl') || z.getAttribute('data-zahl'))); });
    void el.offsetWidth; el.classList.remove('auf-null');
  };
  var lauf = function () {
    var H = innerHeight, y = scrollY, neu = [];
    lage.forEach(function (o) {
      var el = o.el, oben = o.t - y, unten = o.b - y;
      if (!(unten > -RAND && oben < H + RAND)) { if (o.weg !== true) { o.weg = true; if (el.__wieder) fertig(el); } return; }
      if (o.weg !== true) { o.weg = false; return; }
      o.weg = false;
      var hatte = KL.filter(function (c) { return el.classList.contains(c); });
      if (!hatte.length) return;
      el.__wieder = hatte;
      el.classList.add('auf-null');
      hatte.forEach(function (c) { el.classList.remove(c); });
      zahlen(el).forEach(function (z) { z.__lauf = null; schreib(z, 0); });
      neu.push(el);
    });
    if (neu.length) { void document.body.offsetWidth; neu.forEach(function (el) { el.classList.remove('auf-null'); }); }
    lage.forEach(function (o) { if (o.el.__wieder && o.t - y < H * .92 && o.b - y > 0) zeigen(o.el); });
  };
  var bald = 0;
  var tick = function () { if (bald) return; bald = requestAnimationFrame(function () { bald = 0; lauf(); }); };
  var neuMessen = 0;
  var spaeter = function () { clearTimeout(neuMessen); neuMessen = setTimeout(function () { messen(); tick(); }, 150); };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', spaeter);
  addEventListener('load', spaeter);
  if ('ResizeObserver' in window) new ResizeObserver(spaeter).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(spaeter);
  messen(); lauf();
})();
