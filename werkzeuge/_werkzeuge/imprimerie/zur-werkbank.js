/* Print & feed · KINILAW: Rest von zur-werkbank.js der Vorlage.
   imprimerie-F54 (Prüfung 07.12.2026): der Knopf «Zur Werkbank» ist entfernt (Robert 23.11.2026, «Ja, ersetzen»: Werkzeuge eines Kunden führen nie zur Werkbank;
   der Weg zurück ist das Control panel). Bis dahin stand er als toter Code hinter einem return. Geblieben ist nur, was läuft: ein Bild, das beim ersten Versuch
   ausbleibt, wird einmal neu geholt. */
/* Bild noch einmal holen (14.10.2026): Bleibt ein Bild beim ersten Versuch aus (kurzer Aussetzer der Leitung oder des Netzes), holt die Seite es einmal nach 1,5 s mit einem Zusatz an der Adresse neu, damit der Browser nicht die
   gescheiterte Antwort wiederverwendet. Gilt für jedes <img> der Seite, läuft nur einmal je Bild. */
(function () {
  var nochmal = function (u) { try { var x = new URL(u, location.href); if (x.searchParams.get('nochmal')) return null; x.searchParams.set('nochmal', '1'); return x.href; } catch (e) { return null; } };
  var hole = function (img) {
    if (!img || img.tagName !== 'IMG' || img.dataset.nochmal) return;
    var src = img.currentSrc || img.src; if (!src || /^data:|^blob:/.test(src)) return;
    img.dataset.nochmal = '1';
    setTimeout(function () {
      if (img.complete && img.naturalWidth > 0) return;
      if (img.srcset) img.srcset = img.srcset.split(',').map(function (c) { var t = c.trim().split(/\s+/); var n = nochmal(t[0]); return (n || t[0]) + (t[1] ? ' ' + t[1] : ''); }).join(', ');
      var n = nochmal(img.src || src); if (n) img.src = n;
    }, 1500);
  };
  document.addEventListener('error', function (e) { hole(e.target); }, true);
  var nachsehen = function () { for (var i = 0; i < document.images.length; i++) { var im = document.images[i]; if (im.complete && im.naturalWidth === 0 && (im.currentSrc || im.src)) hole(im); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nachsehen); else nachsehen();
  window.addEventListener('load', nachsehen);
})();
