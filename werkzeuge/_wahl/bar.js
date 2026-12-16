/* Fassungen «Bar am Steg» (wb-): setzt .wb-an, sobald ein Stück im Blick ist (Laternen, Glaswand, Masken, Abendlicht). Fassung 12: Zeiten antippen. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alle = /[?&]wballe\b/.test(location.search);   /* nur für Aufnahmen: alles im Endstand */
  var els = d.querySelectorAll('.wb .wb-x');
  if (still || alle || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('wb-an'); });
    if (alle) { d.querySelectorAll('.wb .sw,.wb .bild,.wb .zt').forEach(function (e) { e.classList.add('da'); }); var m = /bar\.(\d+)/.exec(location.search); if (m) d.querySelectorAll('#w-bar .wv[data-n="' + m[1] + '"] img').forEach(function (i) { i.loading = 'eager'; }); }
  } else {
    /* beobachtet wird der Vorfahr: ein ganz maskiertes Stück (clip-path) meldet Chrome sonst nie als sichtbar */
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { (x.target._wb || []).forEach(function (e) { e.classList.add('wb-an'); }); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    els.forEach(function (e) { var p = e.parentElement; (p._wb = p._wb || []).push(e); io.observe(p); });
  }

  d.querySelectorAll('.wb [data-wbabend]').forEach(function (g) {
    var zs = g.querySelectorAll('.wb12-z'), bs = g.querySelectorAll('.wb12-b');
    function zeig(i) {
      zs.forEach(function (z, j) { z.classList.toggle('an', i === j); z.querySelector('button').setAttribute('aria-pressed', i === j ? 'true' : 'false'); });
      bs.forEach(function (b, j) { b.classList.toggle('an', i === j); });
    }
    zs.forEach(function (z, i) {
      var k = z.querySelector('button');
      k.addEventListener('click', function () { zeig(i); });
      k.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) zeig(i); });
    });
  });
})();
