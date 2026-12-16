/* Probeeinträge zum Anschauen (Robert 05.12.2026: «Generell überall noch mehr Testdaten, dass man es besser versteht … Dann will ich die Probedaten
   rauslöschen und dann kann sie damit arbeiten»).
   Nur Anzeige: nichts davon liegt im Markenfundus, nichts wird gespeichert oder veröffentlicht, Sticker editor und Print & feed sehen es nie.
   Jeder Eintrag trägt «Example». Es sind nur Fotos und Stücke des Hauses, die es im Fundus schon gibt.
   ENTFERNEN: Julie klickt in «Earlier versions» auf «Remove examples» (F11, Prüfung 07.12.2026; gemerkt im Browser). Für alle: diese Datei löschen und in index.html die Zeile
   <script src="beispiele.js?…"></script> streichen. Ohne die Datei zeigt der Editor nur die echten Einträge. */
window.MB_BEISPIELE = {
  /* Earlier versions: so sieht der Verlauf nach ein paar Wochen Arbeit aus */
  verlauf: [
    { art: 'veroeffentlicht', zeit: '2026-11-26T18:30:00', zahl: 3, notiz: 'Fotos vom Steg' },
    { art: 'gespeichert', zeit: '2026-11-26T17:05:00', zahl: 2, notiz: '' },
    { art: 'zurueckgeholt', zeit: '2026-11-24T10:12:00', zahl: 0, notiz: '' },
    { art: 'veroeffentlicht', zeit: '2026-11-21T19:40:00', zahl: 1, notiz: 'Foto aus dem Garten' },
    { art: 'verworfen', zeit: '2026-11-21T19:02:00', zahl: 4, notiz: '' },
    { art: 'gespeichert', zeit: '2026-11-20T09:48:00', zahl: 5, notiz: 'Farbe des Papiers' }
  ]
  /* Photos › Added und Logo & elements › Added here zeigen keine Probeeinträge mehr (Robert 06.12.2026: «Die Sticker, wo dann Example steht. Warum? …
     Ich kann die doch auch schon so bearbeiten … der Matcha ist dann zweimal da drin … Warum gibt es da Doppelung?»). Es waren Kopien echter Stücke,
     nicht anklickbar. Jedes Foto und jedes Stück steht jetzt einmal da und ist überall anklickbar; «Added here» erscheint, sobald Julie etwas hinzufügt. */
};
