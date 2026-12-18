/* TIDE · Auftritte ohne Weichzeichner (Oberchat 16.12.2026 nach Robert: «alle Werkzeuge ruckeln beim Scrollen», Stilguide flackert; Regel 55: im Konflikt
   fällt die Wirkung, nie die Flüssigkeit). Jeder Auftritt behält Deckkraft und Lage, die Unschärfe (filter: blur) entfällt: aus allen Keyframes und aus den
   Startlagen der Auftritte (.bu Buchstaben, .dx-tritt/.tritt, .wb-nach). Ruhende Unschärfen (Schatten unter Stücken, Grund hinter einem offenen Fenster)
   bleiben. Läuft einmal über alle Stilblätter, danach über jedes nachgeladene. Fehler halten das Werkzeug nie an.
   Dazu (Messung 17.12.2026): Regeln, die einen Klassennamen nach seinem Anfang prüfen und darunter weitergehen ([class^="wo-"] *, :where([class*="dk-"]) h1 …),
   lassen den Browser bei JEDER Klassen-Änderung den ganzen Bereich darunter neu berechnen (Sticker: 2480 Teile, 28 bis 76 ms bei vierfach gedrosselt, bei jedem
   Ein- und Ausblenden der Leisten). Solche Prüfungen werden durch ein Kennzeichen ersetzt (data-rk0, data-rk1 …), das dieses Stück einmal an genau die Teile
   setzt, auf die die Prüfung passt, und bei neuen Teilen nachträgt. Gleiches Aussehen, keine Neuberechnung der ganzen Seite mehr. */
(function () {
  if (window.__tideRuhig) return; window.__tideRuhig = 1;
  var AUF = /\.(bu|dx-tritt|tritt|wb-nach)(?![\w-])/;
  var RK = /\[class[\^*$|~]?=("[^"]*"|'[^']*')\](?=\)?(\s+|\s*[>+~]\s*)[^,)\s>+~])/g, MARKEN = {}, MZ = 0;
  function marke(attr) { if (!MARKEN[attr]) { MARKEN[attr] = 'data-rk' + (MZ++); markiere(document, attr); } return '[' + MARKEN[attr] + ']'; }
  function markiere(wurzel, attr) {
    try { var n = MARKEN[attr]; if (wurzel.nodeType === 1 && wurzel.matches(attr)) wurzel.setAttribute(n, '');
      var l = wurzel.querySelectorAll(attr); for (var i = 0; i < l.length; i++) if (!l[i].hasAttribute(n)) l[i].setAttribute(n, ''); } catch (x) {}
  }
  function ohne(s) {
    var f = s.getPropertyValue('filter'); if (!/blur\(/.test(f)) return;
    var n = f.replace(/blur\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (n && n !== 'none') s.setProperty('filter', n, s.getPropertyPriority('filter')); else s.removeProperty('filter');
  }
  function regeln(l) {
    for (var i = 0; i < l.length; i++) {
      var r = l[i];
      try {
        if (typeof CSSKeyframesRule !== 'undefined' && r instanceof CSSKeyframesRule) { for (var j = 0; j < r.cssRules.length; j++) ohne(r.cssRules[j].style); continue; }
        if (r.style && r.selectorText && AUF.test(r.selectorText)) ohne(r.style);
        if (r.selectorText && r.selectorText.indexOf('[class') >= 0) { RK.lastIndex = 0; if (RK.test(r.selectorText)) { RK.lastIndex = 0; r.selectorText = r.selectorText.replace(RK, function (m) { return marke(m); }); } RK.lastIndex = 0; }
        if (r.cssRules && r.cssRules.length) regeln(r.cssRules);
      } catch (x) {}
    }
  }
  var fertig = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function alle() {
    var ss = document.styleSheets;
    for (var i = 0; i < ss.length; i++) { var s = ss[i]; if (fertig && fertig.has(s)) continue; try { regeln(s.cssRules); if (fertig) fertig.add(s); } catch (x) {} }
  }
  alle();
  document.addEventListener('DOMContentLoaded', alle);
  addEventListener('load', alle);
  /* neue Teile: Stilblätter einlesen, Kennzeichen nachtragen; geänderte Klassen: Kennzeichen setzen oder nehmen (nur bei Teilen, die eine solche Prüfung haben könnten) */
  try { new MutationObserver(function (rs) {
    var a, k, i, j, n, el, cls;
    for (i = 0; i < rs.length; i++) {
      if (rs[i].type === 'attributes') {
        if (!MZ) continue; el = rs[i].target;
        for (a in MARKEN) { k = MARKEN[a]; try { if (el.matches(a)) { if (!el.hasAttribute(k)) el.setAttribute(k, ''); } else if (el.hasAttribute(k)) el.removeAttribute(k); } catch (x) {} }
        continue;
      }
      for (j = 0; j < rs[i].addedNodes.length; j++) { n = rs[i].addedNodes[j]; if (n.nodeType !== 1) continue;
        if (n.tagName === 'STYLE' || n.tagName === 'LINK') { if (n.tagName === 'LINK') n.addEventListener('load', alle); setTimeout(alle, 0); }
        for (a in MARKEN) markiere(n, a); }
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (x) {}
})();


/* Einmal (Oberchat 18.12.2026): Stücke der Sticker-Übersicht, die erst beim Hereinscrollen gezeichnet werden (content-visibility), spielten ihren Auftritt jedes
   Mal neu. Nach dem ersten Ende trägt das Stück data-ein-mal und steht (sticker/tide.css). */
['animationend', 'animationcancel'].forEach(function (art) { document.addEventListener(art, function (e) {
  var t = e.target; if (t && t.nodeType === 1 && !t.hasAttribute('data-ein-mal') && t.closest && t.closest('#startWahl, #startVorlagen, .vb__block')) t.setAttribute('data-ein-mal', '');
}, true); });   /* auch abgebrochen (Suche blendet aus): läuft nicht noch einmal */
