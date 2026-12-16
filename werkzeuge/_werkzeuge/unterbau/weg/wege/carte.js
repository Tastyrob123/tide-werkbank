  /* Karten & Preise (carte) im Browser: keine eigenen Regeln (TIDE, 13.12.2026).
     Online beantwortet das Modul im Worker (worker/src/wege/carte.js) jeden Weg von carte/serve.py und carte/carte.py: Karten kinilaw, marisma, arve,
     Website-Seite restaurants.html (gebaut mit carte/web-bau.js wie web.py). weg.js schickt Lesewege ohne Regel und alle Schreibwege an den Worker.
     Die frühere Regel der Vorlage (Menüseite menu.html aus _haus/demo/carte-daten.json) gehörte zu einem anderen Haus und ist entfernt;
     die Links des Werkzeugs (api/pdf/datei, api/webseite/vorschau, api/export/datei) gingen schon vorher direkt an den Worker. */
