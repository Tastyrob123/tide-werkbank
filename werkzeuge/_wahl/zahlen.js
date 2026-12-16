/* Fassungen Zahlen (Präfix wz-): das Band bekommt .wz-an, sobald es im Blick ist; grosse Zahlen zählen hoch (3,6 mit Komma, 2.700 mit Punkt).
   Wird eine Fassung neu gezeigt (tide:neu), spielt ihr Auftritt noch einmal. prefers-reduced-motion: alles steht sofort. */
(function () {
  'use strict';
  var D = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var baender = [].slice.call(D.querySelectorAll('.wz'));
  if (!baender.length || still || !('IntersectionObserver' in window)) return;

  function ziel(el) { var s = el.getAttribute('data-wz-z'); return { w: parseFloat(s.replace(',', '.')), st: s.indexOf(',') > -1 ? s.split(',')[1].length : 0 }; }
  function form(v, st) {
    if (st) return v.toFixed(st).replace('.', ',');
    var n = String(Math.round(v)); return n.length > 3 ? n.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : n;
  }
  function null_(b) { b.querySelectorAll('[data-wz-z]').forEach(function (el) { el.textContent = form(0, ziel(el).st); }); }
  function zaehl(b) {
    b.querySelectorAll('[data-wz-z]').forEach(function (el) {
      var z = ziel(el), d = +el.getAttribute('data-wz-d') || 0, dauer = 1700, t0 = null, lauf = el._wz = {};
      el.textContent = form(0, z.st);
      setTimeout(function () {
        function s(t) {
          if (el._wz !== lauf) return;
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dauer), k = 1 - Math.pow(1 - p, 3);
          el.textContent = form(z.w * k, z.st);
          if (p < 1) requestAnimationFrame(s); else el.textContent = el.getAttribute('data-wz-z').replace(/^(\d)(\d{3})$/, '$1.$2');
        }
        requestAnimationFrame(s);
      }, d);
    });
  }
  function an(b) { if (b.classList.contains('wz-an')) return; b.classList.add('wz-an'); zaehl(b); }
  function imBlick(b) { var r = b.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight * 0.85 && r.bottom > innerHeight * 0.1; }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) an(x.target); });
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0 });

  baender.forEach(function (b) { b.classList.add('wz-bereit'); null_(b); io.observe(b); });

  D.addEventListener('tide:neu', function (e) {
    var v = e.detail; if (!v || !v.closest || !v.closest('#w-zahlen')) return;
    var b = v.querySelector('.wz'); if (!b) return;
    b.classList.add('wz-null'); b.classList.remove('wz-an');
    b.querySelectorAll('[data-wz-z]').forEach(function (el) { el._wz = null; });
    null_(b); void b.offsetWidth; b.classList.remove('wz-null');
    setTimeout(function () { if (imBlick(b)) an(b); }, 80);
  });
})();
