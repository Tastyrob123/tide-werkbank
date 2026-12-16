/* Namen der Werkzeuge aus der einen Stelle (kleid/catgun.js, WO_HAUS.namen). Dazu der Titel der Seite: «… · KINILAW» mit dem Namen des Werkzeugs vorn. Jedes Element mit data-wo-name="<schlüssel>"
   bekommt den Namen; im HTML steht derselbe Name als Ersatz, falls das Kleid nicht lädt. data-wo-name-klein setzt den Artikel klein, data-wo-name-ohne lässt ihn weg («zum Kartenpult»). */
(function () {
  var N = (window.WO_HAUS && window.WO_HAUS.namen) || {};
  function setze() {
    [].forEach.call(document.querySelectorAll('[data-wo-name]'), function (el) {
      var n = N[el.getAttribute('data-wo-name')]; if (!n) return;
      if (el.hasAttribute('data-wo-name-ohne')) n = n.replace(/^(Das|Die|Der) /, '');
      else if (el.hasAttribute('data-wo-name-klein')) n = n.charAt(0).toLowerCase() + n.slice(1);
      el.textContent = n;
    });
  }
  /* TIDE: der Seitentitel bleibt wie im HTML («Karten & Preise · …», Name der Zentrale). Mit dem englischen Namen davor machte die gemeinsame
     Sprachdatei (zz-tide-gemeinsam.json) daraus «Speisekarten · TIDE». */
  if (N.karten && !/^Karten & Preise ·/.test(document.title)) document.title = document.title.replace(/^[^·]+·/, N.karten + ' ·');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setze); else setze();
})();
