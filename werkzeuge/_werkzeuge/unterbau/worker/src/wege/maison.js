/* Wege des Werkzeugs «maison» («Zentrale») im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von maison (09.12.2026).

   Die Zentrale hat keine Wege unter /tide-werkbank/werkzeuge/_werkzeuge/maison/api/. Der Python-Server des Werkzeugs (maison/server.py) bietet nur:
     GET  /_weiter/<werkzeug>/<weg>   Zahlen der anderen Werkzeuge (Stand-Wege wie /tide-werkbank/werkzeuge/_werkzeuge/bureau/api/ueberblick, /tide-werkbank/werkzeuge/api/registre?tage=30)
                                      → online fragt die Zentrale diese Wege direkt beim Haus ab, sie beantworten die Module der Werkzeuge
                                        und der Unterbau (WEGE.md); einen Weiterleiter braucht es online nicht
     POST /studio/api/fehler          Fehlermeldung der Seite, angenommen und verworfen → online POST /tide-werkbank/werkzeuge/_werkzeuge/<w>/api/fehler im Unterbau
   Alles andere sind gebaute Dateien (index.html, online/). Die Zentrale speichert nichts und veröffentlicht nichts.
   Darum ist das Modul für jeden Weg nicht zuständig (null): GET/HEAD liefert die gebaute Datei, jede andere Methode antwortet 501 (LIES.md). */

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/maison/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  return null;
}

/* Ohne Anmeldung: ein Gast der Website braucht von der Zentrale nichts */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}
