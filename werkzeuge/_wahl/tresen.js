/* Fassungen «Am Tresen.» (wt-): setzt .wt-an, sobald ein Stück im Blick ist (Kamerafahrt, Teakleiste, Namen, Masken, Tide-Linie). */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alle = /[?&]wtalle\b/.test(location.search);   /* nur für Aufnahmen: alles im Endstand */
  var els = d.querySelectorAll('.wt .wt-x');
  if (still || alle || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('wt-an'); });
    if (alle) d.querySelectorAll('.wt .sw,.wt .bild,.wt .zt').forEach(function (e) { e.classList.add('da'); });
    return;
  }
  /* beobachtet wird der Vorfahr: ein ganz maskiertes Stück (clip-path) meldet Chrome sonst nie als sichtbar */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { (x.target._wt || []).forEach(function (e) { e.classList.add('wt-an'); }); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  els.forEach(function (e) { var p = e.parentElement; (p._wt = p._wt || []).push(e); io.observe(p); });
})();
