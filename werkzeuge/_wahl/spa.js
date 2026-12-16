/* Fassungsrunde Spa (Präfix ws-): setzt ws-an, sobald ein Spa-Abschnitt im Blick ist; beim Umschalten (tide:neu) läuft der Auftritt neu. Fassung 6: Raum antippen, das Bild wechselt. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = (!still && 'IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ws-an'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -18% 0px', threshold: 0 }) : null;

  function an(s) {
    if (!io) { s.classList.add('ws-an'); return; }
    io.unobserve(s); s.classList.remove('ws-an'); void s.offsetWidth; io.observe(s);
  }
  d.querySelectorAll('section.ws').forEach(an);
  d.addEventListener('tide:neu', function (e) {
    var v = e.detail; if (!v || !v.querySelectorAll) return;
    v.querySelectorAll('section.ws').forEach(an);
  });

  /* Fassung 6: Namen unter dem Bild */
  d.querySelectorAll('.ws-6').forEach(function (s) {
    var fs = s.querySelectorAll('.ws-6__f'), ks = s.querySelectorAll('.ws-6__namen button'), jetzt = 0;
    function zeig(i) {
      if (i === jetzt) return;
      fs.forEach(function (f, j) { f.classList.remove('vor', 'neu'); if (j === jetzt) { f.classList.remove('an'); f.classList.add('vor'); } });
      var f = fs[i]; void f.offsetWidth; f.classList.add('an'); if (!still) f.classList.add('neu');
      ks.forEach(function (k, j) { k.classList.toggle('an', j === i); k.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      jetzt = i;
    }
    ks.forEach(function (k, i) {
      k.addEventListener('click', function () { zeig(i); });
      k.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) zeig(i); });
    });
  });
})();
