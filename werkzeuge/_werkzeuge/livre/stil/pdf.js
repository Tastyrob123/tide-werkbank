/* Style guide als PDF (Robert 08.12.2026, fragen.md Karte 3: «Ja, PDF bauen»; livre-F22, livre-007). Kommt mit stil_bau.py als stil/pdf.js in den Style guide.
   Knopf «Save as PDF» oben in der Leiste öffnet den Druck des Browsers (dort «Save as PDF» bzw. «Als PDF sichern» wählen). Vor dem Druck:
   - alle Auftritte stehen (Klasse da), Bewegung aus (html.druck, Regeln in stil-tempo.css unter @media print);
   - jedes Foto wird für den Druck kleiner gerechnet (höchstens doppelt so gross wie gedruckt, mindestens 400 px, JPEG; Bilder mit Durchsicht als PNG). Die
     Browser legen WebP sonst ungepackt ins PDF (32 MB); die Originale im Ordner und im Brand book bleiben unberührt, nach dem Druck stehen wieder die alten Bilder.
   Druck über das Menü des Browsers (Cmd+P) bereitet die Seite ebenso vor, soweit die Zeit reicht (beforeprint); die kleinen Bilder kommen nur über den Knopf sicher. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, ALT = [], LAEUFT = false;
  var AUF = '[data-r],[data-g],.wo,.z,.her__st,.fz,.mk__kap,.ende';

  function auftritte() {
    H.classList.add('druck');
    [].forEach.call(D.querySelectorAll(AUF), function (e) { e.classList.add('da'); e.classList.remove('wk-zu'); });
    [].forEach.call(D.querySelectorAll('.her__st'), function (e) { e.classList.add('st-da'); });
    [].forEach.call(D.querySelectorAll('.gr .fz'), function (e) { e.classList.add('voll'); });   /* Farbkarten gefüllt */
    [].forEach.call(D.querySelectorAll('[data-zahl]'), function (e) { e.textContent = e.getAttribute('data-zahl'); });   /* Zähler am Ziel */
    [].forEach.call(D.querySelectorAll('[data-ko-zahl]'), function (e) {
      e.textContent = Number(e.getAttribute('data-ko-zahl')).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    });
  }
  function durchsicht(c, w, h) {
    try {
      var d = c.getContext('2d').getImageData(0, 0, w, h).data, schritt = Math.max(4, Math.floor(d.length / 4 / 4000)) * 4;
      for (var i = 3; i < d.length; i += schritt) if (d[i] < 250) return true;
    } catch (e) { return true; }
    return false;
  }
  function kleinEins(img) {
    return new Promise(function (fertig) {
      var src = img.currentSrc || img.src;
      if (!src || /^data:|\.svg(\?|$)/i.test(src) || !img.naturalWidth) return fertig();
      var w0 = img.naturalWidth, h0 = img.naturalHeight, breite = Math.max(img.getBoundingClientRect().width, img.offsetWidth || 0);
      /* gedruckt wird auf A4 (794 px Breite); doppelte Grösse reicht, mindestens 400 px, höchstens 1200 px */
      var ziel = Math.min(w0, 1200, Math.max(400, Math.round(Math.min(breite || 600, 794) * 2)));
      var k = ziel / w0, w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
      var c = D.createElement('canvas'); c.width = w; c.height = h;
      try { c.getContext('2d').drawImage(img, 0, 0, w, h); } catch (e) { return fertig(); }
      var u; try { u = durchsicht(c, w, h) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.78); } catch (e) { return fertig(); }
      ALT.push([img, img.getAttribute('src'), img.getAttribute('srcset'), img.getAttribute('loading')]);
      img.removeAttribute('srcset'); img.removeAttribute('loading'); img.src = u;
      (img.decode ? img.decode() : Promise.resolve()).then(fertig, fertig);
    });
  }
  function bilderKlein() {
    var imgs = [].slice.call(D.querySelectorAll('img'));
    return Promise.all(imgs.map(function (i) {
      if (i.complete && i.naturalWidth) return kleinEins(i);
      if (i.complete) return Promise.resolve();
      return new Promise(function (r) {
        var uhr, fertig = function () {
          clearTimeout(uhr); i.removeEventListener('load', geladen); i.removeEventListener('error', fertig);
          r();
        };
        var geladen = function () { fertig(); };
        i.addEventListener('load', geladen); i.addEventListener('error', fertig);
        uhr = setTimeout(fertig, 4000);
        i.loading = 'eager';
      }).then(function () { if (i.complete && i.naturalWidth) return kleinEins(i); });
    }));
  }
  function zurueck() {
    H.classList.remove('druck');
    ALT.forEach(function (a) { var i = a[0]; if (a[2] !== null) i.setAttribute('srcset', a[2]); if (a[3] !== null) i.setAttribute('loading', a[3]); if (a[1] !== null) i.setAttribute('src', a[1]); else i.removeAttribute('src'); });
    ALT = []; LAEUFT = false;
  }
  function vorbereiten() { auftritte(); return bilderKlein(); }

  addEventListener('beforeprint', function () { if (!LAEUFT) auftritte(); });
  addEventListener('afterprint', zurueck);

  function los(kn) {
    if (LAEUFT) return; LAEUFT = true;
    if (kn) kn.setAttribute('aria-busy', 'true');
    vorbereiten().then(function () {
      requestAnimationFrame(function () { requestAnimationFrame(function () { window.print(); }); });
    }, zurueck).finally(function () { if (kn) kn.removeAttribute('aria-busy'); });
  }
  D.addEventListener('click', function (e) { var kn = e.target.closest && e.target.closest('[data-pdf]'); if (kn) { e.preventDefault(); los(kn); } });
  window.STIL_PDF = { vorbereiten: vorbereiten, zurueck: zurueck };
})();
