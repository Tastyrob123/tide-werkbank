/* Fehlermelder Visitors · KINILAW (Kopie der Besucherliste des Culinarium Hannover, dort der Taverne zum Schäfli, dort des Schlössli, Gasterntal, Doldenhorn und Carlton; Werkzeug-Master R03, gleich nach ts-sicher.js; eigene Datei, weil online eingebettete Skripte ohne Prüfsumme blockiert werden, Fund carlton-maison 16.10.2026): Skriptfehler nach localStorage «catgun-registre-fehler» (letzte 20);
   Netz- und Ladefehler nie melden, höchstens 20 je Seite.
   Prüfung 07.12.2026, registre-F12: an den Fehler-Kanal gehen sie über TS_SICHER.melden (ts-sicher.js, wie in den anderen Werkzeugen; vorher ging die Meldung an
   /tide-werkbank/werkzeuge/api/registre und kam online nie an). Skriptfehler meldet ts-sicher.js selbst, hier kommen fehlende Dateien, Versprechen und die Tür dazu.
   Startfehler-Tür (R04, alle-016): ist registre.js nach 15 s nicht durchgelaufen, sagt die Seite es und bietet «Reload»; läuft es danach doch noch durch
   (langsame Leitung), geht die Tür wieder zu. */
(function () { var n = 0, K = 'catgun-registre-fehler';
  function kanal(t) { try { if (window.TS_SICHER) TS_SICHER.melden('Visitors · ' + t); } catch (e) {} }
  function melde(t, raus) { if (n >= 20) return; n++; t = String(t).slice(0, 300); window.REGISTRE_FEHLER = t;
    try { var l = JSON.parse(localStorage.getItem(K) || '[]'); l.push({ z: new Date().toISOString(), t: t, a: location.hash }); localStorage.setItem(K, JSON.stringify(l.slice(-20))); } catch (e) {}
    if (raus) kanal(t); }
  addEventListener('error', function (e) {
    var el = e.target;
    if(el&&el.tagName==='SCRIPT'&&/cloudflareinsights\.com/.test(String(el.getAttribute('src')||'')))return;   /* Robert 10.12.2026: Zählskript, das Cloudflare selbst einfügt */
    if (el && el.tagName === 'SCRIPT') { var t = 'The file ' + String(el.getAttribute('src') || '').split('?')[0] + ' could not be loaded.'; window.REGISTRE_FEHLER = t; kanal(t); return; }
    if (el && el !== window) return;
    melde((e.message || 'Script error') + ' @ ' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0), false); }, true);
  /* gemeinsam-R2-N04: abgelehnte Versprechen meldet ts-sicher.js selbst (ohne AbortError); kein eigener zweiter Hörer */
  function bereit() { return !!window.BG_REGISTRE; }
  function zu() { var t = document.getElementById('tuer'); if (!t || t.hidden || !t.__start || !bereit()) return; t.hidden = true; var k = t.querySelector('.tuer-start'); if (k) k.remove(); t.__start = false; }
  document.addEventListener('registre-bereit', zu);
  function tuer() {
    if (bereit()) return; var t = document.getElementById('tuer'); if (!t || !t.hidden) return;
    var tt = document.getElementById('tuer-t'); if (tt) tt.textContent = 'Die Seite wurde nicht vollständig geladen. Laden Sie sie neu.';
    if (!t.querySelector('.tuer-start')) { var p = document.createElement('p'); p.className = 'tuer-zu__kn tuer-start'; var b = document.createElement('button'); b.type = 'button'; b.className = 'wk gold'; b.textContent = 'Neu laden'; b.onclick = function () { location.reload(); }; p.appendChild(b); t.appendChild(p); }
    t.hidden = false; t.__start = true; document.documentElement.classList.remove('auftakt');
    kanal('Tür beim Start: ' + (window.REGISTRE_FEHLER || 'registre.js nicht durchgelaufen')); }
  setTimeout(tuer, 15000);
})();
