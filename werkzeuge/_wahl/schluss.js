/* Schluss TIDE (Präfix wl-): setzt wl-an, sobald eine Fassung im Blick ist; beim Umschalten (tide:neu) läuft ihre Bewegung neu. */
(function () {
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alle = d.querySelectorAll('section.wl');
  if (!alle.length) return;
  if (still || !('IntersectionObserver' in window)) { alle.forEach(function (s) { s.classList.add('wl-an'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('wl-an'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -28% 0px', threshold: 0 });
  alle.forEach(function (s) { io.observe(s); });
  d.addEventListener('tide:neu', function (e) {
    var v = e.detail, s = v && v.querySelector && v.querySelector('section.wl');
    if (!s) return;
    io.unobserve(s); s.classList.remove('wl-an');
    requestAnimationFrame(function () { requestAnimationFrame(function () { io.observe(s); }); });
  });
})();
/* Runde 3: eigene Formulare (Zimmer oder Tisch) leiten mit ihren Feldern zur Anfrage weiter. */
(function () {
  document.querySelectorAll('form.wl3-form').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = ['art=' + (f.getAttribute('data-art') || 'zimmer')];
      f.querySelectorAll('.feld[data-name]').forEach(function (x) { q.push(x.getAttribute('data-name') + '=' + encodeURIComponent(x.getAttribute('data-wert') || '')); });
      location.href = (f.getAttribute('action') || 'kontakt.html') + '?' + q.join('&');
    });
  });
})();
