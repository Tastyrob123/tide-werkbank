/* Brand book · Hausdatei von TIDE (livre-F64, livre-F65, 09.12.2026; KINILAW 11.12.2026; TIDE 13.12.2026, bei TIDE heisst das Werkzeug «Logo & Farben»). Alles, was nur zu diesem Haus gehört und weder in der gemeinsamen
   Hausdatei (_werkzeuge/_haus/haus.json), im Kleid (kleid/catgun.js, WO_HAUS) noch im Markenfundus steht. Für ein zweites Haus wird diese Datei
   geändert, nicht livre.js. Name und Ort kommen aus WO_HAUS, Öffnungszeit und Telefon aus der Website (Website bearbeiten), Farben und Zeichen aus dem Fundus. */
window.LI_HAUS = {
  datei: 'tide',   // Vorsilbe der Dateinamen beim Herunterladen
  guides: { adresse: '', zahl: '' },   // TIDE: keine Schulungsseite belegt (OFFEN-TIDE.md)
  fotos: {
    // TIDE 13.12.2026: Fotos des Hotels vorne (Haus, Steg, Zimmer, Spa), die drei Restaurants dazwischen; in einer Ansicht kein Foto doppelt
    buehne: { start: 'b24', bilder: 'b09', farben: 'b29', dateien: 'b19', pruefung: 'b10' }, buehneSonst: 'b08',   // Kopffoto je Ansicht
    held: ['b24', 'b08', 'b09', 'b25', 'b27', 'b05'],                                  // Collage im Kopf der Übersicht
    vier: ['b04', 'b31', 'b36', 'b18'],                                                // vier kleine Bilder der Kachel Fotos
    pruefung: 'b34',                                                                   // Kachel Farbprüfung
    mosaik: [['b29', 1], ['b01'], ['b02'], ['b19', 1], ['b14'], ['b30'], ['b03'], ['b12', 1], ['b22'], ['b06'], ['b35'], ['b10'], ['b26'], ['b17'], ['b28']]
  },
  suche: ['Steg', 'Elbe', 'MARISMA'],                                                  // Suchvorschläge bei den Fotos (Wörter aus den Fotobeschreibungen des Fundus)
  // Zeichen des Fundus: Dateiname, Block der Vorlage; «klein» = das Zeichen für wenig Platz (bei The Cat & Gun das Ampersand, bei KINILAW das K, bei TIDE das D mit der Welle)
  // TIDE: Logo = TIDE mit Unterzeile (tide-haupt), Schriftzug = TIDE ohne Unterzeile (tide-wort), Welle = das D mit der Welle (tide-welle), App-Symbol; so im Markenbuch TIDE
  zeichen: { dateinamen: { wortmarke: 'logo', schriftzug: 'schriftzug', 'zeichen-welle': 'welle', 'app-logo': 'app-symbol', schwarz: 'kiefer', weiss: 'kalk' },
             block: { wortmarke: 'logo', 'zeichen-welle': 'wortmarke' }, klein: 'zeichen-welle' },
  farben: { schwarz: 'kiefer', weiss: 'kalk' },                                         // dunkle und helle Fassung der Zeichen (Markenbuch TIDE: Kiefer auf Kalk, Kalk auf Kiefer)
  trenn: { 'Markenbuch': 'Marken\u00adbuch' },                                          // weiche Trennstelle für die grossen Titel (deutsch)
  // Muster: die Tapete des Markenbuchs TIDE (Fundus tapete-dunkel/-hell, 180 × 180, mit eigenem Grund), gezeigt in 180 px wie im Markenbuch (tide.css), PNG 1440 px (8 × 8 Kacheln)
  tapete: { dunkel: '#25210f', hell: '#f7eee0', kachel: 180, png: 1440, pngKachel: 180,
            wege: { dunkel: '/tide-werkbank/werkzeuge/_werkzeuge/fundus/elemente/tapete-dunkel.svg', hell: '/tide-werkbank/werkzeuge/_werkzeuge/fundus/elemente/tapete-hell.svg' } }
};
