/* Fassungsrunde Restaurants (Präfix wr-): Auftritte im Blick (.wr-an) und die Karten zum Antippen. Nur unter .wr. */
(function () {
  'use strict';
  var d = document;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = ('IntersectionObserver' in window) && !still ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return; io.unobserve(x.target);
      /* Auftritt erst, wenn das Bild geladen ist: sonst blitzt es in Safari mitten im Auftritt auf */
      var el = x.target, im = el.querySelector('img');
      function setzen() { requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('wr-an'); }); }); }
      function an() { if (im && im.decode) im.decode().then(setzen, setzen); else setzen(); }
      if (!im || im.complete) an();
      else { im.addEventListener('load', an, { once: true }); im.addEventListener('error', setzen, { once: true }); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }) : null;

  function beobachte(wurzel, neu) {
    wurzel.querySelectorAll('.wr [data-wr], .wr[data-wr]').forEach(function (el) {
      if (!io) { el.classList.add('wr-an'); return; }
      if (neu) { el.classList.remove('wr-an'); void el.offsetWidth; }
      io.observe(el);
    });
  }

  /* Karten zum Antippen: Name oder Wort zeigt sein Bild, es zieht von unten über das vorige */
  function karten(wurzel) {
    wurzel.querySelectorAll('.wr [data-wr-karte]').forEach(function (k) {
      if (k.dataset.wrFertig) return; k.dataset.wrFertig = '1';
      var knoepfe = k.querySelectorAll('[data-wr-zeig]'), bilder = k.querySelectorAll('.wr-st'), z = 2, uhr = null;
      function zeig(i) {
        var b = bilder[i]; if (!b || b.classList.contains('an') && b.style.zIndex == z) return;
        knoepfe.forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.wrZeig === i ? 'true' : 'false'); });
        b.classList.remove('an'); void b.offsetWidth;
        b.style.zIndex = ++z; b.classList.add('an');
        clearTimeout(uhr);
        uhr = setTimeout(function () { bilder.forEach(function (x) { if (x !== b) x.classList.remove('an'); }); }, 1150);
      }
      knoepfe.forEach(function (x) {
        var i = +x.dataset.wrZeig;
        x.addEventListener('click', function () { zeig(i); });
        x.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) zeig(i); });
        x.addEventListener('focus', function () { zeig(i); });
      });
    });
  }

  function los() { beobachte(d, false); karten(d); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', los); else los();
  d.addEventListener('tide:neu', function (ev) { var v = ev.detail; if (v && v.querySelector('.wr')) { beobachte(v, true); karten(v); } });
})();
