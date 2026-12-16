/* Sticker editor · Ankommen und Weggehen (Robert 05.12.2026, umgebaut 06.12.2026 über den Oberchat «Übergänge»).
   Der Wechsel zwischen den Werkzeugen gehört jetzt der gemeinsamen Schicht am Tor (/tide-werkbank/werkzeuge/_schicht/wechsel.js): Klicks auf andere Werkzeuge, Vorladen,
   Seitenübergang und Gold der Seitenleiste. Hier bleibt nur:
   - Ankommen: die Seite ist unsichtbar (html.sk-kommt), bis die Ansicht fertig ist und die Bilder im ersten Bild geladen sind; dann steht alles in einem Bild,
     ohne Einblenden. Die Auftritte spielen beim Ankommen nicht (feder.js, auftritt.js fragen SKUebergang.ruhig()).
   - gehe(url): Weg in ein anderes Werkzeug aus dem Skript (Tasten 1–8, Speicher-Frage, Zurück-Knopf), mit ?von=sticker für den Rückweg dort. */
(function () {
  'use strict';
  const H = document.documentElement;
  let ruhigBis = 0;
  /* Rückweg über alle Werkzeuge (Oberchat 05.12.2026): ?von=sticker an die Zieladresse, online zusätzlich sessionStorage «catgun-von» */
  function mitVon(url) {
    try { const u = new URL(url, location.href); if (/\/_werkzeuge\/(?!sticker\/)[^/]+\//.test(u.pathname) || /\/website\//.test(u.pathname)) { u.searchParams.set('von', 'sticker'); try { (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem('catgun-von', 'sticker'); } catch (e) { } return u.pathname + u.search + u.hash; } } catch (e) { }
    return url;
  }
  function gehe(url) { location.href = mitVon(url); }
  function da() { if (!H.classList.contains('sk-kommt')) return; ruhigBis = performance.now() + 400; H.classList.add('sk-da'); H.classList.remove('sk-kommt'); }
  function bilderImBild() {
    const l = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    return Promise.all(l.map(i => (i.complete && i.naturalWidth) ? 1 : new Promise(ok => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); setTimeout(ok, 2500); })));
  }
  function ankommen() { return new Promise(ok => requestAnimationFrame(ok)).then(bilderImBild).then(da); }
  /* beim Ankommen und in den ersten 400 ms danach steht alles still an seinem Platz (kein Einblenden des Titels beim Ankommen) */
  function ruhig() { return H.classList.contains('sk-kommt') || performance.now() < ruhigBis; }
  setTimeout(da, 6000);   // Rückfall: nie länger als 6 s ohne Inhalt
  window.SKUebergang = { gehe, ankommen, ruhig };
})();
