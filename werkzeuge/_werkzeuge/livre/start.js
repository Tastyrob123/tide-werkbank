/* Brand book · TIDE («Logo & Farben», vorher KINILAW) · Kopie von start.js der Vorlage (Culinarium Hannover _werkzeuge/livre/start.js) · läuft vor allem anderen (Master R03, R04, R15).
   Fehlermelder: Skriptfehler nach localStorage «cg-livre-fehler» (letzte 20) und an api/fehler; Netzfehler und fehlende Dateien nie, höchstens 20 je Seite,
   ein eigener Fehlschlag schaltet ab (Safari-Schleife 15.10.2026). Ladezeichen erst nach 280 ms. Kommt livre.js nach 12 s nicht hoch: ein Satz statt leerer Fläche. */
'use strict';
/* Übergang zwischen den Werkzeugen (Robert 05.12.2026): Klasse li-js sofort (der Inhalt rechts wartet ausgeblendet, bis die Bilder da sind, index.html <style>),
   gemerkter Zustand der Seitenleiste vor dem ersten Bild, damit sie sofort an ihrer Stelle steht. Hier statt im Seitenkopf, weil die Seite keine eingebetteten Skripte erlaubt. */
/* Prüfung 07.12.2026, livre-F40: <link rel="expect" href="#rand-da" blocking="render"> hält das erste Bild in Chrome zurück, bis alle Skripte gelaufen sind und
   die Seitenleiste steht. Bei einer langsamen Verbindung bliebe der Bildschirm so lange dunkel. Nach 350 ms (gewohnte Ankunft 100–220 ms) gibt das Skript das Bild frei:
   Grund und Foto stehen dann da, die Seitenleiste folgt, sobald livre.js gelaufen ist. Herausnehmen des Elements beendet die Sperre (HTML, «blocking elements»). */
setTimeout(function () { var l = document.querySelector('link[rel="expect"][blocking="render"]'); if (l && !document.getElementById('rand-da') && l.parentNode) l.parentNode.removeChild(l); }, 350);
(function (d) { d.classList.add('li-js'); try { const q = new URLSearchParams(location.search).get('leiste'), z = q ? q === 'zu' : localStorage.getItem('cg-leiste') === 'zu'; if (z && matchMedia('(min-width:1200px)').matches) d.classList.add('leiste-zu'); } catch (e) { /* privat */ } })(document.documentElement);
(function () {
  let n = 0, aus = false;
  const melde = (art, text, wo) => {
    if (aus || n >= 20) return; n++;
    const e = { zeit: new Date().toISOString(), art, text: String(text || '').slice(0, 300), wo: String(wo || '').slice(0, 200), seite: location.pathname + location.hash, browser: navigator.userAgent.slice(0, 160) };
    try { const l = JSON.parse(localStorage.getItem('cg-livre-fehler') || '[]'); l.push(e); localStorage.setItem('cg-livre-fehler', JSON.stringify(l.slice(-20))); } catch (x) { /* privat */ }
    try { fetch('api/fehler', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e), keepalive: true }).then(r => { if (!r.ok) aus = true; }, () => { aus = true; }); } catch (x) { aus = true; }
  };
  /* Prüfung 07.12.2026, livre-F47: online gibt es api/fehler nicht. Darum geht jeder Startfehler auch an den Fehler-Kanal des Hauses über TS_SICHER.melden
     (ts-sicher.js, erstes Skript der Seite, wie in den anderen Werkzeugen); Skriptfehler meldet ts-sicher.js selbst, hier kommen fehlende Dateien, Versprechen
     und die Tür dazu. Jeder Text geht höchstens einmal je Seite hinaus. */
  const kanal = t => { try { if (window.TS_SICHER) TS_SICHER.melden('Brand book · ' + String(t || '').slice(0, 400)); } catch (x) { /* ohne Kanal */ } };
  window.LIVRE_MELDE = melde; window.LIVRE_KANAL = kanal;
  addEventListener('error', ev => {
    const el = ev.target;
    if(el&&el.tagName==='SCRIPT'&&/cloudflareinsights\.com/.test(String(el.getAttribute('src')||'')))return;   /* Robert 10.12.2026: Zählskript, das Cloudflare selbst einfügt */
    if (el && el.tagName === 'SCRIPT') { kanal('The file ' + String(el.getAttribute('src') || '').split('?')[0] + ' could not be loaded.'); return; }
    if (el && el !== window) return; melde('fehler', ev.message, (ev.filename || '').split('/').pop() + ':' + (ev.lineno || 0)); }, true);
  /* gemeinsam-R2-N04: abgelehnte Versprechen meldet ts-sicher.js selbst (ohne AbortError); kein eigener zweiter Hörer */
  /* Ladezeichen erst nach 280 ms (R15): kurze Wege zeigen nie ein Zucken */
  window.LIVRE_LADE = setTimeout(() => { const a = document.getElementById('ansicht'); if (a && !a.firstChild) a.innerHTML = '<div class="lade" role="status" aria-label="Wird geladen" data-sprache-nicht><span class="lade__r"></span></div>'; }, 280);
  /* Startfehler, wenn das Werkzeug gar nicht hochkommt (R04): nach 12 s ein Satz mit Weg zur Anleitung */
  window.LIVRE_TUER = setTimeout(() => {
    if (window.LIVRE_BEREIT) return;
    const a = document.getElementById('ansicht'); if (!a) return; document.body.classList.add('li-bereit'); document.documentElement.classList.add('li-da');   /* Satz sichtbar machen (Inhalt wartet sonst ausgeblendet, 05.12.2026) */
    kanal('Tür beim Start: livre.js nicht durchgelaufen (nach 12 s)');
    a.innerHTML = '<div class="platte li-tuer" role="alert"><h1>Logo &amp; Farben konnte nicht geladen werden.</h1><p class="li-tuer__g">Laden Sie die Seite neu oder öffnen Sie die Anleitung.</p><div class="titel__kn"><a class="kn" href="./">Neu laden<i></i></a><a class="kn kn--linie" href="anleitung.html" target="_blank" rel="noopener">Anleitung<i></i></a></div></div>';
  }, 12000);
})();
