/* Edit website · KINILAW: Kopie von auftritt.js aus dem Sticker editor (dd83e989, Robert 05.12.2026 «Texten hochfliegen, erscheinen, reinzoomen und Co.»).
   Geändert nur die Auswahl auf die Teile von Edit website (Kopfkarte .dx-wkopf, Zwischentitel .dx-stitel, Liste «Recently» .dx-ue__k), die Wurzel #ws-mitte statt #start
   und: eine Ansicht spielt nur beim ersten Zeigen (#ws-mitte data-ws-erst, gesetzt von website.js › zeichne). Das Kopffoto ist ein Hintergrund: es zoomt in einer
   Ebene darin (.fd-zb). Kacheln und Tafeln bewegt weiter schweben.js. Leisten, Reiter und Goldknopf stehen still.
   Vorlage: Sticker editor · Auftritte im neuen Look (Robert 05.12.2026: «… mir fehlt da dieser luxuriöse Effekt, dass die Sachen hochgeschwebt kommen, die Texte
   hochrollen, die Dinger rein … auf der ganzen Seite überall»).
   feder.js bewegt die Stücke der alten Ansichten (Kacheln, Sticker, Listen). Hier kommt dazu, was der neue Look gebracht hat:
   - Titel (gross in der Kopfkarte, Zwischentitel der Abschnitte): die Wörter rollen einzeln von unten aus einer Maske hoch, gestaffelt 70 ms.
   - Kopfkarte: Zeile über dem Titel, Satz und Knöpfe steigen gestaffelt herauf, das Foto zoomt von 1,08 auf 1.
   - Tafeln, Ateliers, «Make your own sticker»: schweben mit derselben Feder wie feder.js (2,7 s) herein, sobald sie am unteren Rand auftauchen.
   Jede Ansicht spielt das einmal, beim ersten Zeigen. Was eine Ansicht danach neu zeichnet (Bereich gewählt, gespeichert), steht sofort still.
   prefers-reduced-motion: nichts bewegt sich. Nur translate und scale, Gestaltung in auftritt.css. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || !window.Wiederkehr || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  /* Anleitung und Prüfseite: Auswahl am Skript (data-t, data-a, data-z, data-k; Wurzel data-wurzel). Dort stehen die Seiten ohne Startschleier gleich da. */
  var ME = document.currentScript, MD = ME ? ME.dataset : {}, WURZEL = MD.wurzel || '#ws-mitte', WERKZEUG = WURZEL === '#ws-mitte';
  var ARTEN = !WERKZEUG ? [['t', MD.t || ''], ['a', MD.a || ''], ['z', MD.z || ''], ['k', MD.k || '']].filter(function (x) { return x[1]; }) : [
    ['t', '#ws-mitte .dx-wkopf .dx-h, #ws-mitte .dx-stitel h3'],
    ['a', '#ws-mitte .dx-wkopf .dx-wki > :not(h1), #ws-mitte .dx-stitel .dx-mono'],
    ['z', '#ws-mitte .dx-wkopf .dx-wkb'],
    ['k', '#ws-mitte .dx-ue__k, #ws-mitte .dx-stitel .dx-snr'],
    ['b', '#ws-mitte .ws-tag__auf, #ws-mitte .ws-vl']   /* Balken und Zeitleiste füllen sich bei jedem Eintritt neu (Klasse da, dash-eigen.css) */
  ];
  /* Robert 06.12.2026 (Wiederkehr): jedes Stück spielt bei jedem Eintritt ins Bild, nach unten und nach oben, und geht ganz aus dem Bild (160 px jenseits
     des Rands) ohne Übergang auf den Anfang zurück. Wann und aus welcher Richtung sagt die Vorlage wiederkehr.js; hier nur, was an und aus mit den eigenen Klassen tun.
     Staffel Reihe für Reihe (Stücke auf gleicher Höhe teilen eine Nummer, 70 ms je Reihe, höchstens 7). Unschärfe höchstens an zwölf Stücken, die zugleich kommen.
     Nach einem Ansichtswechsel (website.js setzt __wsWechsel) kommt alles von unten, auch wenn das Fenster dabei nach oben gerollt ist. */
  document.documentElement.classList.add('fd-wk');   /* Balken warten leer, bis sie ins Bild kommen (dash-eigen.css) */
  var stapel = [], plan2 = 0;
  /* LEISTUNG.md Regel 12 (Oberchat 06.12.2026, flüssig machen): Unschärfe als Auftritt nur auf kleinen Karten, nie auf grossen Fotos oder ganzen Tafeln
     (Fläche über 60 000 px², z. B. die Seitenkarten unter «Pages»), höchstens 8 zugleich. Die übrigen kommen mit demselben Weg ohne Unschärfe. */
  function unscharf(el) {
    if (el && el.offsetWidth * el.offsetHeight > 60000) return false;
    if (!window.__wsUnTakt) { window.__wsUnTakt = 1; window.__wsUnscharf = 0; requestAnimationFrame(function () { window.__wsUnTakt = 0; }); }
    return (window.__wsUnscharf = (window.__wsUnscharf || 0) + 1) <= 8;
  }
  /* FLUESSIG.md (Robert 06.12.2026, 60 Bilder pro Sekunde): erst alle Lagen lesen, dann schreiben (kein Wechsel von Lesen und Schreiben je Stück,
     der die Seite jedes Mal neu setzen liess), und höchstens 8 Stücke beginnen im selben Bild, der Rest im nächsten. */
  function spiele() {
    plan2 = 0;
    var reihe = -1, oben = null, b = stapel; stapel = [];
    var plan = b.map(function (x) {
      var t = x.el.getBoundingClientRect().top;
      if (oben === null || Math.abs(t - oben) > 8) { reihe++; oben = t; }
      return { el: x.el, dir: x.dir, n: Math.min(reihe, 7), scharf: !unscharf(x.el) };
    });
    (function schreibe(ab) {
      plan.slice(ab, ab + 8).forEach(function (x) {
        var el = x.el, n = x.n;
        el.style.setProperty('--i', n); el.style.setProperty('--wk-dir', x.dir);
        el.classList.toggle('fd-scharf', x.scharf);
        el.classList.remove('gespielt', 'wk-weg'); el.classList.add('da');
        clearTimeout(el._fdUhr);
        el._fdUhr = setTimeout(function () { el.classList.add('gespielt'); }, 3000 + n * 110 + 400);   // längster Auftritt (Tempo 06.12.2026): Foto 1,8 s, Titel 1,4 s + Zeilen 110 ms + Wörter
      });
      if (ab + 8 < plan.length) requestAnimationFrame(function () { schreibe(ab + 8); });
    })(0);
  }
  /* Zeile, Satz und Knöpfe der Kopfkarte liegen in einem Textblock, der sie während des Auftritts abschneidet (.dx-wki, auftritt.css). Ein Beobachter sähe sie
     in der Startlage (48 px über oder unter ihrem Platz) dort nicht: beobachtet wird darum der stillstehende Textblock, er spielt seine Stücke gestaffelt. */
  function kinder(el) { return el._fdKinder ? el._fdKinder.filter(function (k) { return k.isConnected; }) : [el]; }
  var wk = Wiederkehr({
    an: function (el, dir, i) {
      if (performance.now() - (window.__wsWechsel || -1e9) < 1500) dir = 1;
      kinder(el).forEach(function (k) {
        if (k._fdRuhe && performance.now() - k._fdRuhe < 600) { k._fdRuhe = 0; return; }   /* gerade neu gezeichnet in einer Ansicht, die schon gespielt hat: steht still */
        k._fdRuhe = 0;
        stapel.push({ el: k, dir: dir });
      });
      if (stapel.length && !plan2) { plan2 = 1; Promise.resolve().then(spiele); }
    },
    aus: function (el) { kinder(el).forEach(function (k) { clearTimeout(k._fdUhr); k.classList.remove('da', 'gespielt', 'fd-scharf'); k.classList.add('wk-weg'); }); }
  });
  var beob = [];
  function beobachte(el) {
    beob = beob.filter(function (x) { if (x.isConnected) return true; wk.lass(x); return false; });   /* entfernte Stücke nicht weiter beobachten */
    beob.push(el); wk.beobachte(el);
  }

  /* Wörter eines Titels in Masken legen; Zeichen (svg) und andere Kinder bleiben, wie sie sind */
  function woerter(el) {
    var w = 0, gehe = function (k) {
      [].slice.call(k.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { if (!/^(svg|i|img)$/i.test(n.tagName)) gehe(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        var text = window.HAUS_T && !k.closest('[data-sprache-nicht]') ? window.HAUS_T(n.nodeValue) : n.nodeValue;
        text.split(/(\s+)/).forEach(function (s) {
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

  /* Zeilennummer je Wort (--z) und Platz in der Zeile (--w): 80 ms je Zeile, 45 ms je Wort (TEMPO.md, LADEN.md Regel 3) */
  function zeilen(el) {
    var z = -1, oben = -1e9, k = 0;
    [].slice.call(el.querySelectorAll('.fd-w')).forEach(function (w) {
      var t = w.offsetTop; if (t - oben > 4) { z++; oben = t; k = 0; }
      w.firstChild.style.setProperty('--z', Math.min(z, 6)); w.firstChild.style.setProperty('--w', Math.min(k++, 8));
    });
  }

  function markiere() {
    var m = document.querySelector(WURZEL); if (!m || (WERKZEUG && !document.body.classList.contains('ws-bereit'))) return;   // im Werkzeug erst, wenn die Seite in einem Zug dasteht (start.js)
    var still = m.getAttribute('data-ws-erst') === '0';   // Ansicht schon einmal gezeigt: alles steht
    ARTEN.forEach(function (p) {
      document.querySelectorAll(p[1]).forEach(function (el) {
        if (el.hasAttribute('data-fd-' + p[0]) || el.closest('[data-fd]')) return;
        el.setAttribute('data-fd-' + p[0], '');
        /* die allgemeine Bewegung der Oberfläche (oberflaeche/bewegung.js, Wörter steigen ohne Maske) hier nicht doppelt: ihre Wörter zurück in Text */
        if (el.classList.contains('wb-nach')) el.classList.remove('wb-nach', 'wb-da', 'wb-bild');   /* Anleitung, Prüfseite: auftritte.js hob den Titel als Ganzes, hier rollen seine Wörter */
        if (el.hasAttribute('data-wo-bw-art')) {
          el.querySelectorAll('.wo-w').forEach(function (w) { w.replaceWith(document.createTextNode(w.textContent)); }); el.normalize();
          el.removeAttribute('data-wo-bw'); el.removeAttribute('data-wo-bw-art'); el.classList.remove('wo-zl', 'wo-bw-da');
        }
        el.setAttribute('data-wo-bw-nie', '');
        /* neu gezeichnet in einer Ansicht, die schon gespielt hat: steht still */
        var schon = el.parentElement && +el.parentElement.getAttribute('data-fd-schon'), ruhe = still || (schon && Date.now() - schon > 800);
        if (p[0] === 't') { woerter(el); zeilen(el); }
        if (p[0] === 'b') { if (ruhe) { el.classList.add('da'); el._fdRuhe = performance.now(); } beobachte(el); return; }
        if (ruhe) { el.classList.add('da', 'gespielt'); el._fdRuhe = performance.now(); }
        else if (el.parentElement && !el.parentElement.hasAttribute('data-fd-schon')) el.parentElement.setAttribute('data-fd-schon', Date.now());
        if (p[0] === 'z' && !el.querySelector(':scope > .fd-zb')) { var zb = document.createElement('i'); zb.className = 'fd-zb'; zb.setAttribute('aria-hidden', 'true'); zb.style.backgroundImage = el.style.backgroundImage || getComputedStyle(el).backgroundImage; el.prepend(zb); }
        var blk = p[0] === 'a' && el.parentElement && el.parentElement.classList.contains('dx-wki') ? el.parentElement : null;
        if (blk) { (blk._fdKinder = blk._fdKinder || []).push(el); if (!blk._fdBeob) { blk._fdBeob = 1; beobachte(blk); } return; }
        beobachte(el);
      });
    });
  }
  var plan = 0;
  function los() {
    /* Robert 06.12.2026 (Bild blitzt): neu eingesetzte Stücke werden markiert, bevor der Browser sie zum ersten Mal zeichnet (sonst stehen sie ein Bild lang
       ganz da und verschwinden dann für ihren Auftritt). Reine Klassenwechsel bleiben im nächsten Bild. */
    var w = document.querySelector(WURZEL) || document.body, mo = function (liste) {
      if (liste && liste.some(function (r) { return r.type === 'childList' && r.addedNodes.length; })) { if (plan) { cancelAnimationFrame(plan); plan = 0; } markiere(); return; }
      if (!plan) plan = requestAnimationFrame(function () { plan = 0; markiere(); }); };
    new MutationObserver(mo).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-ws-erst'] });
    new MutationObserver(mo).observe(document.body, { attributes: true, attributeFilter: ['class'] });   // ws-bereit
    markiere();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
