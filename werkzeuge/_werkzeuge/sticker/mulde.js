/* Sticker editor · Reiterleisten als Mulden (Robert 05.12.2026 über den Oberchat: «… wie beim neuen Backoffice die Buttons sind … in so einer richtigen
   3D-Strukturmulde», «Ja, überall ohne Kasten»). Jeder Reiter eine kleine eingeprägte Mulde (mulde.css), der gewählte trägt den erhabenen Goldknopf.
   Bewegung des Goldknopfs: goldtropfen.js, die Goldmasse aus Visitors (0e8d9771), 640 ms (Robert 05.12.2026: «Da war zwischendurch so eine Zwischenstufe
   mit dem Schleim, mit diesem Goldschleim. Die war so ein bisschen schneller, die war gut.», dann: «… noch ein kleines bisschen schneller, bitte.»). Eingebaut nach EINBAU.md, an der Datei nichts geändert.
   Mulden: Übersicht (#msNav), Editor (Quick · Design · More tools), Leiste links im Editor (Quick · Templates · Elements · Photos). */
(function () {
  'use strict';
  const MULDEN = [['#msNav', 'button.an:not([hidden])', 'sticker-uebersicht'], ['.nl-reiter3', 'button.an[data-nl-seite]:not([data-nl-seite="mehr"])', 'sticker-editor'], ['.links .reiter', 'button.an', 'sticker-links']];
  function mulden() {
    if (!window.goldTropfen) return;
    MULDEN.forEach(([sel, an, name]) => {
      const c = document.querySelector(sel); if (!c) return;
      if (!c.classList.contains('nl-mulde')) c.classList.add('nl-mulde'); schriftHoch(c);
      if (!c.__skGold) {
        c.__skGold = 1;
        goldTropfen(c, an, name);
        /* bewegung.js ist geladen: der Knopf schwebt nie von unten herein (EINBAU.md Punkt 4) */
        const k = c.querySelector(':scope > .nl-knopf'); if (k) k.setAttribute('data-wo-bw-nie', '');
      }
    });
  }
  /* Umschalter im Editor (.segment: Schrift, Ausrichtung, Form …) bekommen denselben Goldknopf (Oberchat 05.12.2026: «JEDE Knopfreihe … Umschalter, Reihen in
     Fenstern»). Die rechte Platte wird bei jeder Auswahl neu gezeichnet: fester Name je Umschalter (Gruppe, Art, Platz), damit der neue den Flug des alten weiterführt. */
  /* Schrift ohne eigenes Element (z. B. «Quick» links im Editor) in ein span legen, damit sie über dem Gold stehen kann (mulde.css) */
  function schriftHoch(c) { c.querySelectorAll(':scope > button').forEach(b => { [...b.childNodes].forEach(n => { if (n.nodeType === 3 && n.nodeValue.trim()) { const s = document.createElement('span'); s.className = 'nl-tx'; n.replaceWith(s); s.appendChild(n); } }); }); }
  function umschalter() {
    if (!window.goldTropfen) return;
    const zahl = {};
    document.querySelectorAll('.segment').forEach(s => {
      const g = s.closest('.gruppe'), t = g ? ((g.querySelector('h3,h4,label,.gruppe__t,b') || {}).textContent || '').trim().slice(0, 24) : '';
      const art = [...s.classList].filter(k => k !== 'nl-mulde').sort().join('.'), k = t + '|' + art; zahl[k] = (zahl[k] || 0) + 1;
      if (s.__skGold) return; s.__skGold = 1; s.classList.add('nl-mulde', 'sk-umschalter'); schriftHoch(s);
      goldTropfen(s, ':scope > button.an, :scope > button[aria-pressed="true"]', 'sticker-seg-' + k.replace(/[^A-Za-z0-9.|-]+/g, '-') + '-' + zahl[k]);
      const kn = s.querySelector(':scope > .nl-knopf'); if (kn) kn.setAttribute('data-wo-bw-nie', '');
    });
  }
  let plan = 0;
  /* sticker-F63 (Prüfung 07.12.2026): Änderungen nur im Blatt (#wirt, beim Ziehen bei jedem Bild) und in der Seitenleiste wecken die Mulden nicht */
  const mo = new MutationObserver(ms => { if (plan || ms.every(m => m.target.closest && m.target.closest('#wirt'))) return; plan = requestAnimationFrame(() => { plan = 0; mulden(); umschalter(); }); });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('load', () => { mulden(); umschalter(); }); setTimeout(() => { mulden(); umschalter(); }, 0);
})();
