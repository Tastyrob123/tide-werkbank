/* Menus & price lists · KINILAW · Auftritte (Oberchat 05.12.2026, Robert: «Texten hochfliegen, erscheinen, reinzoomen und Co. … ob das wirklich jetzt bei allen Seiten ist»).
   Kopie von auftritt.js aus dem Sticker editor (dd83e989), nur die Auswahl auf die Teile von Menus gestellt und das «schon gespielt» je Ansicht (#uebersicht, #drinks …):
   - Titel der Kopfkarte und Zwischentitel der Overview: Wörter rollen einzeln aus einer Maske hoch, gestaffelt 70 ms.
   - Kopfkarte: Zeile über dem Titel, Satz und Knöpfe steigen gestaffelt herauf, das Foto zoomt von 1,08 auf 1.
   - Kacheln und Tafeln der Overview, Vorschau und Liste einer Karte: schweben mit der Feder (2,7 s) herein, sobald sie am unteren Rand auftauchen.
   Jede Ansicht spielt das einmal, beim ersten Zeigen. Was sie danach neu zeichnet (gespeichert, Zeichen geändert), steht sofort still.
   Seitenleiste, Reiterleisten, Knopfreihen und Goldknopf bewegen sich nie. prefers-reduced-motion: nichts bewegt sich. Gestaltung in auftritt.css. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var ARTEN = [
    ['t', '#kopf .wki > h2, #ueber .stitel h3'],
    ['a', '#kopf .wki > .mono, #kopf .wki > p, #kopf .wki > .wkst'],
    ['z', '#kopf .wkb'],
    ['k', '#ueber .stitel .snr, #ueber .wof > *, #ueber .mkarten > *, #ueber .ug3 > *, #ueber > .ugz, #ueber .rr > .p, #arbeit > section']
  ];
  /* Ansicht = Adresse (#uebersicht, #drinks …); die Overview zählt als eine Ansicht. Erstes Spielen je Ansicht gemerkt; was in den ersten 1,5 s neu gezeichnet
     wird (Daten kamen nach), spielt mit, alles Spätere steht still. */
  var GESPIELT = {};
  var ansicht = function (el) { return el.closest('#ueber') ? 'ueber' : (location.hash || '#') + (el.closest('#arbeit') ? ':arbeit' : ''); };
  var io = new IntersectionObserver(function (es) {
    /* übersprungen (schnell nach unten gesprungen): steht gleich an seinem Platz, nie verschoben über dem Rand */
    es.forEach(function (e) { if (!e.isIntersecting && e.rootBounds && e.boundingClientRect.bottom < e.rootBounds.top) { io.unobserve(e.target); e.target.classList.add('da', 'gespielt'); } });
    var neu = es.filter(function (e) { return e.isIntersecting; }).sort(function (a, b) { return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left); });
    neu.forEach(function (e, n) {
      var el = e.target; io.unobserve(el);
      el.style.setProperty('--i', Math.min(n, 6));
      el.classList.add('da');
      setTimeout(function () { el.classList.add('gespielt'); }, 1600 + Math.min(n, 6) * 60);
    });
  }, { rootMargin: '0px 0px 8% 0px' });

  /* Wörter eines Titels in Masken legen; Zeichen (svg) und andere Kinder bleiben, wie sie sind */
  function woerter(el) {
    var w = 0, gehe = function (k) {
      [].slice.call(k.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { if (!/^(svg|i|img)$/i.test(n.tagName)) gehe(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        (window.HAUS_T ? HAUS_T(n.nodeValue) : n.nodeValue).split(/(\s+)/).forEach(function (s) {   /* KINILAW: erst übersetzen, dann teilen */
          if (!s) return;
          if (/^\s+$/.test(s)) { f.appendChild(document.createTextNode(s)); return; }
          var m = document.createElement('span'), i = document.createElement('span');
          m.className = 'fd-w'; m.setAttribute('data-sprache-nicht', ''); i.textContent = s; i.style.setProperty('--w', Math.min(w++, 10)); m.appendChild(i); f.appendChild(m);
        });
        n.parentNode.replaceChild(f, n);
      });
    };
    gehe(el);
  }

  function markiere() {
    var H = document.documentElement; if (H.classList.contains('auftakt') && !H.classList.contains('auftakt-da')) return;   /* erst nach dem Ladebild */
    ARTEN.forEach(function (p) {
      document.querySelectorAll(p[1]).forEach(function (el) {
        if (el.hasAttribute('data-fd-' + p[0]) || el.closest('[data-fd]')) return;
        el.setAttribute('data-fd-' + p[0], '');
        /* die allgemeine Bewegung der Oberfläche (oberflaeche/bewegung.js, Wörter steigen ohne Maske) hier nicht doppelt: ihre Wörter zurück in Text */
        if (el.hasAttribute('data-wo-bw-art')) {
          el.querySelectorAll('.wo-w').forEach(function (w) { w.replaceWith(document.createTextNode(w.textContent)); }); el.normalize();
          el.removeAttribute('data-wo-bw'); el.removeAttribute('data-wo-bw-art'); el.classList.remove('wo-zl', 'wo-bw-da');
        }
        el.setAttribute('data-wo-bw-nie', '');
        /* neu gezeichnet in einer Ansicht, die schon gespielt hat: steht still */
        var v = ansicht(el), schon = GESPIELT[v]; if (schon && Date.now() - schon > 1300) { el.classList.add('da', 'gespielt'); return; }
        if (!schon && el.getClientRects().length) GESPIELT[v] = Date.now();
        if (p[0] === 't') woerter(el);
        io.observe(el);
      });
    });
  }
  var plan = 0;
  function los() {
    var w = document.getElementById('haupt') || document.body, neu = function () { if (!plan) plan = requestAnimationFrame(function () { plan = 0; markiere(); }); };
    new MutationObserver(neu).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(neu).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    markiere();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
