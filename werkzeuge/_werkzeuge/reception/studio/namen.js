/* Werkzeug-Namen nur aus der einen Stelle (Chef-Chat Kuchler 20.10.2026): _werkzeuge/oberflaeche/kleid/schloessli.js → WO_HAUS.namen, gelesen über WO.name().
   Füllt jedes [data-wo-name="<schlüssel>"] und den Seitentitel aus <html data-wo-titel="… {name} …">. Nach oberflaeche.js laden. */
(function () {
  /* reception-F19 (Robert 08.12.2026): innerhalb von Guests heisst das Werkzeug überall «Guests», auch in Kennzeile, Titeln, Guide und Short tour.
     Das gemeinsame Kleid nennt es noch anders; hier gilt der Name nur für die Seiten von Guests. */
  if (window.WO_HAUS) { WO_HAUS.namen = WO_HAUS.namen || {}; WO_HAUS.namen.gaeste = 'Guests'; }
  function los() {
    if (!window.WO) return;
    document.querySelectorAll('[data-wo-name]').forEach(function (e) { e.textContent = WO.name(e.getAttribute('data-wo-name')); });
    var t = document.documentElement.getAttribute('data-wo-titel'); if (t) document.title = t.replace('{name}', WO.name('gaeste'));
    /* TIDE 13.12.2026: am Tor (deutsche Sprachschicht) heisst das Werkzeug «Anfragen-Postfach» wie in der Zentrale. Der Titel steht darum gleich deutsch;
       die gemeinsame Sprachdatei machte aus «Guests · TIDE» sonst «Anfragen & Chat · TIDE» (Wunsch in OFFEN-TIDE.md). */
    if (t && window.HAUS_SPRACHE_FEHLT) document.title = t.replace('{name}', 'Anfragen-Postfach').replace(/^Check · /, 'Prüfung · ').replace(/^Guide · /, 'Anleitung · ');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  window.WO_NAMEN_SETZEN = los;
})();
