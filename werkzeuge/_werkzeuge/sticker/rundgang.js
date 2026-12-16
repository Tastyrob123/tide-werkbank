/* Sticker editor · Rundgang (Werkzeug-Master R18, Vorlage fuehrung.js ohne Kurzfilme): beim ersten Öffnen ein Lichtkegel auf echte Stücke,
   fünf Schritte, erklärt was und wozu, nie die Bedienung.
   Robert 06.12.2026: «gar keine anleitung man kann ganz unten den button doch auswählen links !» Der Rundgang öffnet sich NUR über den Eintrag «Short tour»
   unten links in der Seitenleiste: nie von selbst (erster Besuch, gemerkter Stand), nie über ?rundgang, nie über einen anderen Knopf. */
(function () {
  'use strict';
  const LS = 'catgun-sticker-rundgang', $ = s => document.querySelector(s);
  /* Abnahme 28.11.2026 (G2, wie die Vorlage in Guests): ?rundgang gilt einmal und wird gleich aus der Adresse genommen.
     Sonst startet der Rundgang bei jedem Neuladen wieder. */
  const ERZWINGEN = /[?&]rundgang/.test(location.search);
  if (ERZWINGEN) { try { const q = new URLSearchParams(location.search); q.delete('rundgang'); const r = q.toString(); history.replaceState(history.state, '', location.pathname + (r ? '?' + r : '') + location.hash); } catch (e) { } }
  function merk() { SK_SPEICHER.schreib(LS, '1'); }
  const SCHRITTE = [
    { ziel: '#startBereiche', vor: () => SKStart.zeige('start'), t: 'Areas', s: 'Hier finden Sie die Siegel und Sticker aus dem Markenbuch. Eigene Sticker können Sie in Bereichen zusammenfassen.' },
    { ziel: '#msNav [data-ansicht="galerie"]', vor: () => SKStart.zeige('start'), t: 'All stickers', s: 'The gallery with every sticker. Favourites stand in front, less important ones at the back.' },
    { ziel: '#wirt', vor: () => { SKStart.zu(); }, t: 'The sticker', s: 'Words, colours and each part of the sticker on its own. Colours come from the brand book, so they stay the colours of the house.' },
    { ziel: '#leiste', vor: () => { }, t: 'Save and publish', s: 'Save keeps your work for the house. Publish makes the print files that Print & feed takes.' },
    { ziel: '.ausgabe', vor: () => { }, t: 'Print file', s: 'Every sticker as a PDF for the printer: 3 mm bleed, the cut line and the fonts inside.' }
  ];
  let i = 0, el = null, uhr = 0;
  function zeige() {
    const sc = SCHRITTE[i]; sc.vor();
    clearTimeout(uhr);
    uhr = setTimeout(() => {
      uhr = 0;
      const z = $(sc.ziel); if (!z) return weiter();
      z.scrollIntoView({ block: 'nearest' });
      const r = z.getBoundingClientRect(), pad = 8;
      if (!el) { el = document.createElement('div'); el.className = 'sk-rundgang'; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target.closest('[data-rg="weiter"]')) weiter(); if (e.target.closest('[data-rg="zu"]')) zu(); }); }
      const unten = r.bottom + 200 < innerHeight, links = Math.max(16, Math.min(innerWidth - 336, r.left));
      el.innerHTML = `<div class="sk-rundgang__kegel" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + 2 * pad}px;height:${r.height + 2 * pad}px"></div>
        <div class="sk-rundgang__karte" role="dialog" aria-label="Guide" style="left:${links}px;${unten ? `top:${Math.min(innerHeight - 190, r.bottom + 16)}px` : `top:${Math.max(16, r.top - 196)}px`}">
        <small>${i + 1} of ${SCHRITTE.length}</small><b>${sc.t}</b><p>${sc.s}</p><div><button data-rg="zu">Close</button><button data-rg="weiter" class="an">${i + 1 < SCHRITTE.length ? 'Next' : 'Done'}</button></div></div>`;
      el.querySelector('[data-rg="weiter"]').focus({ preventScroll: true });
    }, 450);
  }
  function weiter() { if (uhr) return; i++; if (i >= SCHRITTE.length) return zu(); zeige(); }
  function zu() { clearTimeout(uhr); uhr = 0; if (el) el.remove(); el = null; merk(); }
  function start() { i = 0; merk(); zeige(); }   /* gilt als gesehen, sobald er läuft: kommt nach Neuladen, Wegklicken oder Ende nicht von selbst wieder */
  function los() {
    /* Früher startete er beim ersten Besuch von selbst (je Adresse: localhost und 127.0.0.1 haben getrennte Speicher, so kam die Karte «1 of 5 · Areas» bei
       Robert in Chrome ohne Klick) sowie über ?rundgang und die Knöpfe «Guide». Das entfällt. Gestartet wird nur aus neu.js beim Klick auf «Short tour». */
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && (el || uhr)) { e.stopImmediatePropagation(); e.preventDefault(); zu(); }
    }, true);
  }
  window.SKRundgang = { start };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
