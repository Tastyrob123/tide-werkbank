/* Fassungsrunde Licht (Präfix wli-): setzt wli-an, sobald ein Licht-Abschnitt im Blick ist; beim Umschalten (tide:neu) läuft der Auftritt neu.
   Fassungen 1, 4, 9: Tageszeit antippen, das Bild wechselt an derselben Stelle. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = (!still && 'IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('wli-an'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -18% 0px', threshold: 0 }) : null;

  function an(s) {
    if (!io) { s.classList.add('wli-an'); return; }
    io.unobserve(s); s.classList.remove('wli-an'); void s.offsetWidth; io.observe(s);
  }
  d.querySelectorAll('section.wli').forEach(an);
  d.addEventListener('tide:neu', function (e) {
    var v = e.detail; if (!v || !v.querySelectorAll) return;
    v.querySelectorAll('section.wli').forEach(an);
  });

  d.querySelectorAll('.wli-wahl').forEach(function (s) {
    var fs = s.querySelectorAll('.wli-f'), ks = s.querySelectorAll('.wli-k'), jetzt = 0;
    function zeig(i) {
      if (i === jetzt || !fs[i]) return;
      fs.forEach(function (f, j) { f.classList.remove('vor', 'neu'); if (j === jetzt) { f.classList.remove('an'); f.classList.add('vor'); } });
      var f = fs[i]; void f.offsetWidth; f.classList.add('an'); if (!still) f.classList.add('neu');
      ks.forEach(function (k) { var j = +k.dataset.k; k.classList.toggle('an', j === i); k.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      jetzt = i;
    }
    ks.forEach(function (k) {
      var i = +k.dataset.k;
      k.addEventListener('click', function () { zeig(i); });
      k.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) zeig(i); });
    });
  });
})();
