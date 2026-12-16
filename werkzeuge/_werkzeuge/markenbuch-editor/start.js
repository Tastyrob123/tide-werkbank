/* Brand book editor · KINILAW · läuft vor allem anderen (Master R03, R04, R15). Kopie aus Le Livre der Vorlage.
   Fehlermelder: Skriptfehler nach localStorage «cg-mb-fehler» (letzte 20) und an api/fehler; Netzfehler und fehlende Dateien nie, höchstens 20 je Seite,
   ein eigener Fehlschlag schaltet ab (Safari-Schleife 15.10.2026). Ladezeichen erst nach 280 ms. Kommt livre.js nach 12 s nicht hoch: ein Satz statt leerer Fläche. */
'use strict';
/* Werkzeugwechsel ohne dunklen Moment (Robert 05.12.2026, Vorlage Guests): kein eigenes Ausblenden mehr. html.auftakt hält den Seitenübergang an, bis der
   Inhalt da ist (markenbuch.js ankommen()), höchstens 2,5 s; hier statt eingebettet im Kopf, weil die Sicherheitsregel online eingebettete Skripte verbietet */
document.documentElement.classList.add('auftakt');
/* F21 (Prüfung 07.12.2026): ohne Grafikkarte (der Browser zeichnet in Software: SwiftShader, llvmpipe, Microsoft Basic Render) ruckelt jeder Zoom und jede
   Unschärfe. Dann gilt html.mb-leicht (look/bewegung.css): Stücke blenden nur ein, Fotos zoomen nicht, Leisten ohne Unschärfe. Mit Grafikkarte bleibt alles gleich.
   Einmal je Sitzung geprüft (sessionStorage «mb-leicht»). */
(function () {
  var l = null;
  try { l = sessionStorage.getItem('mb-leicht'); } catch (e) { /* privat */ }
  if (l === null) {
    l = '0';
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl', { failIfMajorPerformanceCaveat: false }) || c.getContext('experimental-webgl');
      var x = g && g.getExtension('WEBGL_debug_renderer_info'), r = g ? String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) : '';
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)) l = '1';
      if (g && g.getExtension('WEBGL_lose_context')) g.getExtension('WEBGL_lose_context').loseContext();
    } catch (e) { /* ohne WebGL: wie bisher */ }
    try { sessionStorage.setItem('mb-leicht', l); } catch (e) { /* privat */ }
  }
  if (l === '1') document.documentElement.classList.add('mb-leicht');
})();
/* Messung der Ankunft, nur mit sessionStorage «mb-mess» (Safari-Prüfung 06.12.2026): Bildabstände über 20 ms, Daten, Inhalt, Seitenübergang. Ohne den Merker passiert nichts. */
(function () {
  try { if (!sessionStorage.getItem('mb-mess')) return; } catch (e) { return; }
  var t0 = performance.now(), M = window.__mbMess = { start: Math.round(t0), lang: [], marke: {} }, last = t0;
  function m(k) { if (!(k in M.marke)) M.marke[k] = Math.round(performance.now()); }
  (function g() { var t = performance.now(); if (t - last > 20) M.lang.push([Math.round(last), Math.round(t - last)]); last = t; if (t < 4500) requestAnimationFrame(g); })();
  var of = window.fetch; window.fetch = function (u) { var n = String(u).split('?')[0].split('/').pop(); return of.apply(this, arguments).then(function (r) { m('daten ' + n); return r; }); };
  addEventListener('pagereveal', function (e) { m('pagereveal'); var vt = e.viewTransition; M.vt = !!vt; if (vt) vt.ready.then(function () { m('vt bereit'); var a = document.getAnimations(); M.anis = a.length; M.pseudo = a.filter(function (x) { return x.effect && x.effect.pseudoElement; }).length; }, function () { M.vt = 'abgebrochen'; }); });
  new MutationObserver(function () { if (document.body && document.body.classList.contains('li-bereit')) m('inhalt'); if (!document.documentElement.classList.contains('auftakt')) m('auftakt weg'); }).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['class'] });
})();
/* Die Markendaten kommen schon jetzt, während die übrigen Skripte laden (Ankunft in Safari, Oberchat 06.12.2026); markenbuch.js nimmt sie, sonst fragt es selbst */
window.MB_FRUEH = (async function () {
  var stop = new AbortController(), uhr = setTimeout(function () { stop.abort(); }, 2500);
  try {
    var r = await fetch('api/fundus', { cache: 'no-store', signal: stop.signal });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
  finally { clearTimeout(uhr); }
})();
setTimeout(function () { document.documentElement.classList.remove('auftakt'); }, 2500);
addEventListener('pagereveal', function (e) { if (e.viewTransition) document.documentElement.classList.add('nl-vt'); });
/* Seitenleiste eingeklappt (Robert 03.12.2026): vor dem ersten Bild setzen, damit nichts springt. ?leiste=zu kommt aus einem anderen Werkzeug,
   sonst gilt der gespeicherte Zustand. Der Anhang fällt nach dem Speichern aus der Adresse, damit Neuladen den aktuellen Zustand zeigt. */
(function () {
  let zu = false, gesp = false;
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('leiste') === 'zu') {
      zu = true;
      if (window.MB_LS) { MB_LS.setItem('cg-leiste', 'zu'); gesp = MB_LS.dauerhaft('cg-leiste'); } else { try { localStorage.setItem('cg-leiste', 'zu'); gesp = true; } catch (e) { /* privat */ } }
      if (gesp) { q.delete('leiste'); const r = q.toString(); history.replaceState(null, '', location.pathname + (r ? '?' + r : '') + location.hash); }
    }
  } catch (e) { /* alter Browser */ }
  if (!zu) { try { zu = (window.MB_LS ? MB_LS.getItem('cg-leiste') : localStorage.getItem('cg-leiste')) === 'zu'; } catch (e) { /* privat */ } }
  if (zu) document.documentElement.classList.add('cg-leiste-zu', 'cg-leiste-still');
})();
(function () {
  let n = 0, aus = false;
  const melde = (art, text, wo) => {
    if (aus || n >= 20) return; n++;
    const e = { zeit: new Date().toISOString(), art, text: String(text || '').slice(0, 300), wo: String(wo || '').slice(0, 200), seite: location.pathname + location.hash, browser: navigator.userAgent.slice(0, 160) };
    try { const S_ = window.MB_LS || localStorage; const l = JSON.parse(S_.getItem('cg-mb-fehler') || '[]'); l.push(e); S_.setItem('cg-mb-fehler', JSON.stringify(l.slice(-20))); } catch (x) { /* privat */ }
    /* online ohne Server gibt es api/fehler nicht: Startfehler gehen über ts-sicher an den Fehler-Kanal (Mail an Robert, F24) */
    try { if (window.TS_SICHER && art === 'tuer') TS_SICHER.melden('Brand book editor: ' + e.text); } catch (x) { /* */ }
    try { fetch('api/fehler', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(e), keepalive: true }).then(r => { if (!r.ok) aus = true; }, () => { aus = true; }); } catch (x) { aus = true; }
  };
  window.MB_MELDE = melde;
  addEventListener('error', ev => { if (ev.target && ev.target !== window) return; melde('fehler', ev.message, (ev.filename || '').split('/').pop() + ':' + (ev.lineno || 0)); }, true);
  addEventListener('unhandledrejection', ev => { const r = ev.reason; if (r && /Failed to fetch|NetworkError|Load failed|network|abort/i.test(String(r.message || r))) return; melde('versprechen', r && (r.message || r), r && r.stack && r.stack.split('\n')[1]); });
  /* Ladezeichen erst nach 280 ms (R15): kurze Wege zeigen nie ein Zucken */
  window.MB_LADE = setTimeout(() => { const a = document.getElementById('ansicht'); if (a && !a.firstChild) a.innerHTML = '<div class="lade" role="status" aria-label="Wird geladen"><span class="lade__r"></span></div>'; }, 280);
  /* Startfehler, wenn das Werkzeug gar nicht hochkommt (R04): nach 12 s ein Satz mit Weg zur Anleitung */
  window.MB_TUER = setTimeout(() => {
    if (window.MB_BEREIT) return;
    const a = document.getElementById('ansicht'); if (!a) return;
    melde('tuer', 'does not start after 12 s', 'start.js');
    a.innerHTML = '<div class="platte li-tuer" role="alert"><h1>Ihr Markenbuch konnte nicht starten.</h1><p class="li-tuer__g">Das Programm der Seite konnte nicht geladen werden.</p><p>Wenn erneutes Laden nicht hilft, öffnen Sie die Anleitung.</p><div class="titel__kn"><a class="kn" href="./">Neu laden<i></i></a><a class="kn kn--linie" href="anleitung.html" target="_blank" rel="noopener">Anleitung<i></i></a></div></div>';
  }, 12000);
})();
