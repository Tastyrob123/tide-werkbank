  /* «Druck & Instagram» (imprimerie): speichert Entwürfe und eigene Fotos schon selbst im Browser (localStorage «ds-<haus>-…», IndexedDB «ds-<haus>-fotos»).
     Einziger Server-Weg ist api/vorschau (Vorschaubilder der Galerie ablegen). Keine Regel im Browser: Lesen und Ablegen gehen an den Worker,
     dort beantwortet sie das Modul worker/src/wege/imprimerie.js (09.12.2026; vorher antwortete hier eine Regel immer 404). */
