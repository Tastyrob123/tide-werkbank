  /* Besucherbuch (registre): keine Regel im Browser. Seit 06.12.2026 zählt der Worker die Website selbst (src/zaehlung.js) und beantwortet
     GET /tide-werkbank/werkzeuge/api/registre mit den gezählten Besuchen; die frühere Regel (immer 503 EINRICHTUNG) hielt diese Zahlen vom Besucherbuch und von der
     Zentrale fern (maison-F20, 09.12.2026). Testdaten liest das Besucherbuch weiter aus beispiel/<tage>.json, solange _haus/haus.json «beispiel» sagt. */
