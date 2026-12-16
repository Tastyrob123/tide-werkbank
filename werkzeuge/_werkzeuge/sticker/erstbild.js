/* Erstes Bild (Robert 05.12.2026, 06.12.2026): vor allem anderen im Kopf. Die Seite bleibt unsichtbar (index.html, html.sk-kommt), bis die fertige Ansicht
   mit Titel, Text und Bildern steht (uebergang.js da()); dann ist sie in einem Bild da. sk-ruhig: die Auftritte spielen beim Ankommen nicht (start.js nimmt
   die Klasse beim ersten Wechsel der Ansicht weg). Eigene Datei statt eingebettetem Skript, weil eine Sicherheitsregel online eingebettete Skripte verbieten kann. */
document.documentElement.classList.add('sk-kommt', 'sk-ruhig');
/* Kopffoto der Übersicht und Zeichen schon hier laden (Oberchat 06.12.2026, Auftrag Leerbleiben): neu.js setzt es später ein; liegt es dann schon in der Liste der geladenen
   Bilder dieser Seite, ist es beim Einsetzen sofort fertig statt einige Millisekunden später. */
(window.__skHeldFoto = new Image()).src = 'look/held-sticker.webp';
(window.__skZeichen = new Image()).src = '/tide-werkbank/werkzeuge/_werkzeuge/sticker/_ob/kleid/catgun-zeichen.svg';   // Zeichen im Kopf und in der Werkzeugleiste des Editors (editor.js)
