/* Anleitung zum Besucherbuch: Bild gross mit Klick, Esc schliesst. Die Welle kommt aus dem Kleid des Hauses. */
(function () {
  var g = document.getElementById('gross'), im = g.querySelector('img'), seite = document.querySelector('.anl-lay'), knopf;
  function zu() {
    g.hidden = true;
    seite.inert = false;
    knopf.focus({ preventScroll: true });
    knopf = null;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.bild');
    if (!b) return;
    knopf = b;
    var bild = b.querySelector('img');
    im.src = bild.src;
    im.alt = bild.alt;
    g.hidden = false;
    seite.inert = true;
    g.focus({ preventScroll: true });
  });
  g.addEventListener('click', zu);
  g.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') e.preventDefault();
    else if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      zu();
    }
  });
  fetch('../../_werkzeuge/registre/_ob/kleid/catgun-zeichen.svg').then(function (r) { return r.text(); }).then(function (t) { var m = t.match(/<svg[^>]*>([\s\S]*)<\/svg>/); if (m) document.getElementById('zeichen').innerHTML = m[1]; }).catch(function () {});
})();
