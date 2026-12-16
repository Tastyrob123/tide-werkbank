  /* Online (nur weg.js, nicht in der Demo): diese Wege beantwortet der Worker, obwohl die Vorlage oben eine Regel für den Browser hat.
     Fehlermelder (gehen in den Speicher des Hauses, «fehler:<werkzeug>»), Visitors (Cloudflare Web Analytics; ohne Zugang 503 EINRICHTUNG,
     dann öffnet Visitors mit seinen Testdaten wie in der Demo). */
  D.durchlassen('POST', /^\/studio\/api\/fehler$/);
  D.durchlassen('POST', /^\/_werkzeuge\/[a-z-]+\/api\/fehler$/);
  D.durchlassen('POST', /^\/api\/fehler$/);
  D.durchlassen('GET', /^\/api\/registre$/);
  D.durchlassen('POST', /^\/api\/registre$/);
  /* Brand book editor: alle Wege beantwortet das Worker-Modul (worker/src/wege/markenbuch-editor.js), nie die Regel im Browser
     (dort entstand in WebKit ein PNG unter der Endung .webp). Für die übrigen Werkzeuge mit Modul gilt der Vorrang in kern.js (X-Weg-Modul). */
  D.durchlassen('*', /^\/_werkzeuge\/markenbuch-editor\/api\//);
  /* Fundus (stand.json, entwurf.json, dateien/…): schreibt das Modul in den Speicher des Hauses, darum liefert sie der Worker frisch aus
     (die Regel im Browser kannte ein eben hochgeladenes Foto erst nach dem Neuladen und antwortete 404). */
  D.durchlassen('GET', /^\/_werkzeuge\/fundus\//);
