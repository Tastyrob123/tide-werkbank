/* Wege des Werkzeugs «registre» («Besucherbuch») im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von registre.

   Das Besucherbuch hat keine Wege unter /tide-werkbank/werkzeuge/_werkzeuge/registre/api/. Der Python-Server des Werkzeugs (registre/server.py, anschluss.py) bietet nur:
     GET  /tide-werkbank/werkzeuge/api/registre?tage=          Stand der Zählung          → online: zaehlung.js auswerten (index.js, angemeldet)
     GET  /tide-werkbank/werkzeuge/api/registre?export=1       alle Besuche für «Save as table» → ebenso
     POST /tide-werkbank/werkzeuge/api/registre                Zählzeile der Website      → online: zaehlung.js annehmen (index.js, öffentlich)
     POST /tide-werkbank/werkzeuge/api/registre?fehler=1       früherer Fehlermelder; heute meldet fehler.js über ts-sicher.js an den Fehler-Kanal
   Diese Wege beantwortet der Unterbau vor den Modulen, mit derselben Form wie registre.py stand()/ausfuhr() (zeichengleich geprüft).
   Testdaten liest das Werkzeug als feste Dateien (beispiel/<tage>.json, beispiel/alle.json), der Zahlen-Schalter steht in _werkzeuge/_haus/haus.json.
   Das Besucherbuch speichert nichts und veröffentlicht nichts. Darum ist das Modul für jeden Weg nicht zuständig (null): GET/HEAD liefert die gebaute Datei,
   jede andere Methode antwortet wie in LIES.md beschrieben (501). Lokal geprüft mit wrangler dev auf 9807 (09.12.2026). */

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/registre/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  return null;
}

/* Ohne Anmeldung: /tide-werkbank/werkzeuge/_werkzeuge/registre/api/<rest> (ein Gast der Website braucht vom Besucherbuch nichts; die Zählung läuft über POST /tide-werkbank/werkzeuge/api/registre) */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}
