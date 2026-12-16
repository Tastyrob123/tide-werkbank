/* Wege des Werkzeugs «livre» («Logo & Farben») im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von livre (09.12.2026).

   Wege des Python-Servers (livre/server.py, livre.py) unter /tide-werkbank/werkzeuge/_werkzeuge/livre/api/ (gleich unter /marke/api/):
     GET  stand                         Zahlen für die Zentrale, Fotos ohne Original
     GET  bild?k=&f=instagram|story|web|druck[&x=][&y=]   Foto in fertiger Grösse als Download
     POST fehler                        Skriptfehler der Seite → beantwortet der Unterbau vor den Modulen (LIES.md 4)
   stand und bild rechnet online der Browser (weg/wege/livre.js, livre-F62): Bildgrössen umrechnen geht im kostenlosen Plan nicht (10 ms, kein PIL),
   die Originale liegen beim Haus hinter der Anmeldung unter /tide-werkbank/werkzeuge/_werkzeuge/livre/originale/ (gebaute Dateien, originale-vorbereiten.mjs).
   «Logo & Farben» speichert nichts im Worker: Fotos, Farben und Schriften kommen aus dem Markenfundus (Werkzeug fundus / «Ihr Markenbuch»).
   Darum ist das Modul nicht zuständig (null). Ein nicht leeres Modul würde weg.js die beiden Wege zuerst an den Worker schicken lassen
   (LIES.md 1, Vorrang), ohne dass er etwas beantworten kann; null hält die Regel im Browser als einzigen Weg. */

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/livre/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  return null;
}

/* Ohne Anmeldung: ein Gast der Website braucht von «Logo & Farben» nichts */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}
