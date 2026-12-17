/* TIDE · Tafeln behalten ihr Oliv auf dem Grund «Gezeiten» (Robert 16.12.2026: «die Kacheln … sollen alle in der Farbe bleiben»).
   Die Tafeln sind durchscheinendes Glas; jede äusserste durchscheinende Tafel bekommt das Kennzeichen data-gw-tafel, gezeiten.css gibt ihr
   den olivfarbenen Boden von vorher. Einmal beim Laden über die ganze Seite, danach nur über neu eingefügte Teile. Bilder, Felder und Fenster
   bleiben unberührt. Fehler halten das Werkzeug nie an. */
(function () {
  if (window.__tideGrund) return; window.__tideGrund = 1;
  var NIE = /^(IMG|CANVAS|SVG|VIDEO|INPUT|TEXTAREA|SELECT|IFRAME|PICTURE)$/;
  function durch(c) { var m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return !!m && +m[1] < .92; }   /* ganz durchsichtige runde Flächen bekommen in TIDE bewusst auch das Oliv: so hat Robert die Tafeln gesehen und abgenommen (16.12.2026) */
  function pruefe(e) {
    if (e.nodeType !== 1 || NIE.test(e.tagName.toUpperCase()) || e.hasAttribute('data-gw-tafel')) return;
    if (e.closest('#grundWahl,[role="dialog"],dialog,[aria-modal="true"]')) return;
    var c = getComputedStyle(e);
    if (parseFloat(c.borderTopLeftRadius) < 10 || c.position === 'fixed') return;
    var R = e.getBoundingClientRect(); if (R.width < 100 || R.height < 50) return;
    if (!(durch(c.backgroundColor) || (c.backgroundImage !== 'none' && durch(c.backgroundImage)) || ((c.backdropFilter || c.webkitBackdropFilter || 'none') !== 'none'))) return;
    if (e.parentElement && e.parentElement.closest('[data-gw-tafel]')) return;
    e.setAttribute('data-gw-tafel', '');
    /* Robert 17.12.2026 («im Hero … ist die Farbe immer erst rot und dann wird die so braun»): kein Überblenden zur Tafelfarbe */
    try { e.getAnimations().forEach(function (a) { if (a.transitionProperty && /^background/.test(a.transitionProperty)) a.finish(); }); } catch (x) {}
  }
  function ueber(wurzel) { try { pruefe(wurzel); var l = wurzel.querySelectorAll ? wurzel.querySelectorAll('*') : []; for (var i = 0; i < l.length; i++) pruefe(l[i]); } catch (x) {} }
  var offen = [], warte = 0;
  function bald() { clearTimeout(warte); warte = setTimeout(function () { var l = offen; offen = []; for (var i = 0; i < l.length; i++) if (l[i].isConnected) ueber(l[i]); }, 250); }
  function los() {
    ueber(document.body);
    addEventListener('load', function () { offen.push(document.body); bald(); });
    /* Robert 17.12.2026: neue Teile (Wechsel der Kategorie) bekommen ihre Tafelfarbe sofort, noch bevor sie zum ersten Mal zu sehen sind; vorher 250 ms später */
    try { new MutationObserver(function (rs) { for (var i = 0; i < rs.length; i++) for (var j = 0; j < rs[i].addedNodes.length; j++) { var n = rs[i].addedNodes[j]; if (n.nodeType === 1 && n.isConnected) { ueber(n); offen.push(n); } } if (offen.length) bald(); }).observe(document.body, { childList: true, subtree: true }); } catch (x) {}
  }
  if (document.body) los(); else addEventListener('DOMContentLoaded', los);
})();
/* Robert 17.12.2026 («die Bilder laden alle richtig krackelig» beim Runterscrollen): nach dem Laden werden alle Bilder der Seite der Reihe nach
   vorab entschlüsselt, eins nach dem anderen in ruhigen Momenten; Bilder mit loading="lazy" werden dabei gleich mitgeladen. Beim Scrollen
   ist dann jedes Bild schon fertig, statt erst im Moment des Hereinscrollens aufzutauchen. Fehler halten nichts an. */
(function () {
  if (window.__vorabBilder) return; window.__vorabBilder = 1;
  var ruhig = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
  var ruht = 0;
  function los() {
    var l = [].slice.call(document.images).filter(function (b) { return !b.__vorab; }), i = 0; ruht = 0;
    (function weiter() {
      if (i >= l.length) { l = [].slice.call(document.images).filter(function (b) { return !b.__vorab; }); i = 0; if (!l.length) { ruht = 1; return; } }
      var b = l[i++]; if (!b || b.__vorab || !b.isConnected) return weiter(); b.__vorab = 1;
      try { if (b.loading === 'lazy') b.loading = 'eager'; } catch (x) {}
      var einmal = 0, fertig = function () { if (einmal++) return; ruhig(weiter); };   /* Safari löst decode() nicht immer auf: nach 1,5 s geht es trotzdem weiter */
      setTimeout(fertig, 1500);
      try { if (b.decode) b.decode().then(fertig, fertig); else fertig(); } catch (x) { fertig(); }
    })();
  }
  if (document.readyState === 'complete') setTimeout(los, 800); else addEventListener('load', function () { setTimeout(los, 800); });
  /* Bilder, die später dazukommen (Wechsel der Kategorie), werden auch vorab fertig gemacht */
  try { new MutationObserver(function (rs) { if (!ruht) return; for (var i = 0; i < rs.length; i++) for (var j = 0; j < rs[i].addedNodes.length; j++) { var n = rs[i].addedNodes[j]; if (n.nodeType === 1 && (n.tagName === 'IMG' || (n.querySelector && n.querySelector('img')))) { ruht = 0; ruhig(los); return; } } }).observe(document.documentElement, { childList: true, subtree: true }); } catch (x) {}
})();
