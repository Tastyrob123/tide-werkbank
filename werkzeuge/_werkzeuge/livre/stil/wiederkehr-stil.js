/* Style guide: die Auftritte des Markenbuchs spielen bei jedem Eintritt beim Scrollen wieder, nach unten und nach oben (Robert 06.12.2026: «Ich will, dass es
   in beide Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter scrolle. auf allen seiten.»; TEMPO.md «Wiederkehr beim Scrollen»).
   Das Buch spielt seine Auftritte über Klassen (da, st-da, ko-da) und gibt Stücke nach dem ersten Mal frei. Dieses Stück setzt die Klassen mit der gemeinsamen
   Vorlage wiederkehr.js bei jedem Eintritt und nimmt sie ohne Übergang weg, sobald das Stück 160 px jenseits des Rands liegt (Klasse wk-zu in tempo.css).
   Richtung des Scrollens in --wk-dir (tempo.css rechnet die Wege damit). Zahlen zählen beim Wiederkommen neu hoch. Von stil_bau.py nach marke.js eingefügt. */
(function () {
  'use strict';
  if (!window.Wiederkehr || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Zahlen wie im Buch: [data-zahl] 1,6 s nach 350 ms (marke.js zaehle), Lesbarkeit [data-ko-zahl] im Takt ihres Farbfelds (catgun.js, 1,4 s, Staffel 110 ms).
     __lief ist der Merker des Buchs: steht er, zählt das Buch nicht ein zweites Mal mit. */
  var zaehle = function (z, ziel, dauer, warte, schreib, kurve) {
    z.__lief = true; var t0 = 0, nr = (z.__wkNr || 0) + 1; z.__wkNr = nr; schreib(0);
    var schritt = function (t) {
      if (z.__wkNr !== nr) return;
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dauer); schreib(ziel * kurve(p));
      if (p < 1) requestAnimationFrame(schritt);
    };
    setTimeout(function () { requestAnimationFrame(schritt); }, warte);
  };
  var aus3 = function (p) { return 1 - Math.pow(1 - p, 3); };
  var inout3 = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  function zahlen(el) {
    $$('[data-zahl]', el).concat(el.matches('[data-zahl]') ? [el] : []).forEach(function (z) {
      var ziel = parseFloat(z.getAttribute('data-zahl')), komma = z.hasAttribute('data-komma');
      zaehle(z, ziel, 1600, 350, function (v) { z.textContent = komma ? v.toFixed(1).replace('.', ',') : String(Math.round(v)); }, aus3);
    });
    if (el.classList.contains('ko')) {
      var z = el.querySelector('[data-ko-zahl]'); if (!z) return;
      var i = parseInt(getComputedStyle(el).getPropertyValue('--i'), 10) || 0;
      zaehle(z, parseFloat(z.getAttribute('data-ko-zahl')), 1400, Math.min(i, 7) * 110, function (v) { z.textContent = v.toFixed(1).replace('.', ','); }, inout3);
    }
  }
  var klasse = function (el) { return el.classList.contains('her__st') ? 'st-da' : el.classList.contains('ko') ? 'ko-da' : 'da'; };
  var stuecke = function (el) { return el.hasAttribute('data-g') ? [el].concat($$('[data-r]', el)) : [el]; };

  var wk = Wiederkehr({
    an: function (el, dir) {
      el.style.setProperty('--wk-dir', dir);
      var k = klasse(el);
      if (el.classList.contains(k)) return;   /* das Buch hat das erste Mal schon gespielt */
      el.classList.remove('wk-zu');
      stuecke(el).forEach(function (x) { x.classList.add(k); });
      zahlen(el);
    },
    aus: function (el) {
      var k = klasse(el);
      el.classList.add('wk-zu');
      stuecke(el).forEach(function (x) { x.classList.remove(k); });
      $$('[data-zahl],[data-ko-zahl]', el).forEach(function (z) { z.__wkNr = (z.__wkNr || 0) + 1; });
    }
  });
  $$('[data-g]').concat($$('[data-r]').filter(function (el) { return !el.closest('[data-g]'); }), $$('.her__st'), $$('.ko'), $$('.fenster__t')).forEach(function (el) { wk.beobachte(el); });
})();

/* Unschärfe der Buchstaben nur nahe am Bild (Oberchat 06.12.2026 nach Robert, «hakelig geladen»): erstkontakt.js schreibt Farbnamen und Titel Buchstabe für
   Buchstabe (.bu, 680 Stück), jeder trug ständig filter: blur(5px), auch weit ausserhalb des Bilds. Jetzt trägt ein Buchstabe die Unschärfe erst, wenn sein Titel
   anderthalb Bildschirme vor dem Bild steht (Klasse bu-nah, tempo.css), und gibt sie wieder ab, wenn er weit weg ist. Der Auftritt selbst bleibt gleich: unscharf,
   von unten, Buchstabe für Buchstabe. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var titel = Array.from(new Set([].slice.call(document.querySelectorAll('.bw')).map(function (w) { return w.parentElement; })));
  if (!titel.length) return;
  var H = innerHeight;
  titel.forEach(function (t) { var r = t.getBoundingClientRect(); if (r.bottom > -1.5 * H && r.top < 2.5 * H) t.classList.add('bu-nah'); });
  if (!('IntersectionObserver' in window)) { titel.forEach(function (t) { t.classList.add('bu-nah'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('bu-nah', e.isIntersecting); }); }, { rootMargin: '150% 0px 150% 0px' });
  titel.forEach(function (t) { io.observe(t); });
})();

/* Kapitel-Links weich (Nachtrag 08.12.2026): html scroll-behavior steht in tempo.css auf auto, damit Skripte sofort springen (Leerraum-Prüfung Punkt 18).
   Ein Klick auf einen Link innerhalb der Seite (#farben, #zeichen …) gleitet wie bisher zum Kapitel, Abstand oben aus scroll-padding-top. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1); if (!id) return;
    var ziel = document.getElementById(id); if (!ziel) return;
    e.preventDefault();
    ziel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  });
})();
