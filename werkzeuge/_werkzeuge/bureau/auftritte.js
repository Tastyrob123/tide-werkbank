/* Edit website · KINILAW: Kopie von _werkzeuge/carte/auftritte.js des Schlössli (23.11.2026, Effekte-Standard). Einzige Ergänzung: data-auch="<Auswahl>" nimmt ganze Karten oder Zeilen
   als ein Stück (ihr Inhalt kommt mit ihnen, nichts darin bewegt sich gegen den Rest), damit beim Einflug nie Schrift über einem Knopf oder anderer Schrift liegt. */
/* Auftritte für alles, was stillstand, und der Takt des Gasterntal für die Auftritte des Kits (gebaut von _werkbank/gt_auftritte.py, nicht von Hand ändern) */
(function () {
  'use strict';
  var doc = document.documentElement;
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}   /* jede Seite öffnet oben (Robert 18.10.2026 18:30) */
  if (!('IntersectionObserver' in window) || !window.Wiederkehr || matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]nomotion/.test(location.search)) return;
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  doc.classList.add('wb-takt');

  var KIT = '[data-a],.odo,.zt,.roll';

  /* 1. Was ohne Auftritt dastand */
  var NICHT_OHNE_KIT = '[data-drift],[data-zug],[data-lauf],nav,dialog,[hidden],.wb-nach,.odo,.zt,.roll,video,canvas,iframe,form,.fen__k,.kino,.feed,.geraet,.laptop,[aria-hidden="true"]';
  var fest = function (el) { for (var i = 0, k = el; k && k !== document.body && i < 8; i++, k = k.parentElement) { var p = getComputedStyle(k).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  /* Robert 06.12.2026 (Wiederkehr): jedes Stück spielt bei jedem Eintritt ins Bild (15 %), nach unten und nach oben, und geht ganz aus dem Bild (160 px jenseits
     des Rands) ohne Übergang auf den Anfang zurück. Wann und aus welcher Richtung sagt die Vorlage wiederkehr.js; Staffel in Scrollrichtung, 70 ms, höchstens 7. */
  var nach = Wiederkehr({
    an: function (el, dir, i) {
      el.style.setProperty('--wk-dir', dir); el.style.setProperty('--wi', i);
      if (el.classList.contains('wb-weg')) { var im0 = el.querySelector('img'); el.style.transition = 'none'; if (im0) im0.style.transition = 'none'; el.classList.remove('wb-weg'); void el.offsetWidth; el.style.transition = ''; if (im0) im0.style.transition = ''; }   /* Startlage ohne Übergang, dann spielen */
      el.classList.add('wb-da');
    },
    aus: function (el) {
      var im = el.querySelector('img');
      el.style.transition = 'none'; if (im) im.style.transition = 'none';
      el.classList.remove('wb-da'); el.classList.add('wb-weg'); void el.offsetWidth;
      el.style.transition = ''; if (im) im.style.transition = '';
    }
  });
  /* mit data-alles (Anleitungen, Prüfseiten der Werkzeuge): jede Überschrift, jeder Satz, jedes Bild der Seite */
  var alles = document.currentScript && document.currentScript.hasAttribute('data-alles');
  var AUCH = document.currentScript && document.currentScript.getAttribute('data-auch');
  var WAS = alles ? 'h1,h2,h3,h4,p,li,figure,img,blockquote,table,dl,pre,.kn,details' : 'body > article,main h2,main h3,main h4,main p,main li,main figure,main blockquote,main table,main dl,main .kn,section h2,section h3,section p,section li,section figure,footer p,footer li';
  $$(WAS + (AUCH ? ',' + AUCH : '')).forEach(function (el) {
    if (el.closest('.wb-nach')) return;
    if (AUCH && el.parentElement && el.parentElement.closest(AUCH)) return;   /* Teil einer Karte aus data-auch: kommt mit ihr */
    if (el.closest(NICHT_OHNE_KIT) || !el.getClientRects().length || fest(el)) return;
    /* in einem bewegten Stück des Kits: nur wenn das Stück höher als das Fenster ist (Brief, Rechnung), sonst kommt der Teil mit ihm */
    var k = el.closest(KIT); if (k && (k === el || k.getBoundingClientRect().height < window.innerHeight * 1.1)) return;
    if (el.querySelector(KIT)) return;   /* trägt selbst bewegte Teile: die kommen schon */
    el.classList.add('wb-nach'); if (el.tagName === 'FIGURE' || el.querySelector('img')) el.classList.add('wb-bild');
    nach.beobachte(el);
  });
  /* am Seitenende: was im Bild ist, aber nie zu einem Fünftel hineinkommt, kommt trotzdem */
  var ende = function () { if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4) return;
    $$('.wb-nach:not(.wb-da)').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) { el.style.setProperty('--wk-dir', 1); el.classList.add('wb-da'); } }); };
  var endeRf = 0; window.addEventListener('scroll', function () { if (!endeRf) endeRf = requestAnimationFrame(function () { endeRf = 0; ende(); }); }, { passive: true });   /* einmal je Bild, nicht bei jedem Ereignis (Oberchat 18.12.2026) */
})();
