/* Anreise · Karte: Linien ziehen sich einmal beim Auftritt; Punkt und Ort in der Liste zeigen einander */
(function () {
  var s = document.querySelector('.uk'); if (!s) return;
  var tafel = s.querySelector('.uk__tafel'), svg = s.querySelector('.uk__svg');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window && svg) {
    tafel.classList.add('uk--bereit');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { tafel.classList.add('uk--an'); io.disconnect(); } });
    }, { threshold: 0.3 });
    io.observe(svg);
  }
  // am Handy nur der Ausschnitt mit den Orten, damit Nummern und Linien grösser stehen
  var schmal = matchMedia('(max-width:700px)');
  function box() { if (svg) svg.setAttribute('viewBox', schmal.matches ? '150 40 1200 590' : '0 0 1400 660'); }
  box(); if (schmal.addEventListener) schmal.addEventListener('change', box);
  var punkte = s.querySelectorAll('.uk__p'), orte = s.querySelectorAll('.uk__ort');
  function zeig(id) {
    punkte.forEach(function (p) { p.classList.toggle('an', p.getAttribute('data-ort') === id); });
    orte.forEach(function (o) { o.classList.toggle('an', o.getAttribute('data-ort') === id); });
  }
  orte.forEach(function (o) {
    o.addEventListener('mouseenter', function () { zeig(o.getAttribute('data-ort')); });
    o.addEventListener('mouseleave', function () { zeig(null); });
  });
  punkte.forEach(function (p) {
    var id = p.getAttribute('data-ort');
    p.addEventListener('mouseenter', function () { zeig(id); });
    p.addEventListener('mouseleave', function () { zeig(null); });
    p.addEventListener('click', function () {
      zeig(id);
      var o = s.querySelector('.uk__ort[data-ort="' + id + '"]');
      if (o && matchMedia('(max-width:1100px)').matches) o.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    });
  });
})();
