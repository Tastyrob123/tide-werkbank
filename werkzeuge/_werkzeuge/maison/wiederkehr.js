(function () {
  'use strict';
  if (window.Wiederkehr) return;
  var RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  window.Wiederkehr = function (o) {
    o = o || {};
    var an = o.an || function (el, dir, i) {
      el.style.setProperty('--wk-dir', dir); el.style.setProperty('--wk-i', i); el.classList.add('wk-da');
    };
    var aus = o.aus || function (el) { el.classList.remove('wk-da'); };
    var stand = new WeakMap();
    var quelle = o.wurzel || window, richtung = 1;
    function lage() { return o.wurzel ? o.wurzel.scrollTop : (window.scrollY || document.documentElement.scrollTop); }
    var zuletzt = 0; requestAnimationFrame(function () { zuletzt = lage(); });
    var rfR = 0; quelle.addEventListener('scroll', function () { if (!rfR) rfR = requestAnimationFrame(function () { rfR = 0; var y = lage(); if (y !== zuletzt) { richtung = y > zuletzt ? 1 : -1; zuletzt = y; } }); }, { passive: true });
    if (RUHIG) return {
      beobachte: function (el) { if (stand.get(el) !== 'an') { stand.set(el, 'an'); an(el, 1, 0); } },
      lass: function () {}
    };
    var gesehen = new WeakSet();
    var platz = 'ResizeObserver' in window ? new ResizeObserver(function (l) { l.forEach(function (x) { var el = x.target;
      if (gesehen.has(el) || stand.get(el) === 'an') { platz.unobserve(el); return; }
      if (x.contentRect.width > 0 || x.contentRect.height > 0 || el.getClientRects().length) { platz.unobserve(el); rein.unobserve(el); rein.observe(el); } }); }) : null;
    function zuEnde(l) { l.forEach(function (el) { try { el.getAnimations({ subtree: true }).forEach(function (a) { try { var t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); } catch (x) {} }); } catch (x) {} }); }
    function erst(es) {
      var rest = [], fe = [], nachher = [];
      es.forEach(function (e) {
        var el = e.target, r = e.boundingClientRect;
        if (!gesehen.has(el) && !(r.width > 0 || r.height > 0) && platz && stand.get(el) !== 'an') platz.observe(el);
        if (!gesehen.has(el) && (r.width > 0 || r.height > 0)) {
          gesehen.add(el);
          if (!e.isIntersecting && stand.get(el) !== 'an') { stand.set(el, 'an'); rein.unobserve(el); an(el, 1, 0, true); fe.push(el); return;    }
          nachher.push(el);
        }
        rest.push(e);
      });
      if (fe.length) zuEnde(fe);
      if (nachher.length) Promise.resolve().then(function () { var l = []; nachher.forEach(function (el) { if (stand.get(el) !== 'an') { stand.set(el, 'an'); rein.unobserve(el); an(el, 1, 0, true); l.push(el); } }); if (l.length) zuEnde(l); });
      return rest;
    }
    var rein = new IntersectionObserver(function (es) {
      es = erst(es);
      var neu = [];
      es.forEach(function (e) {
        if (!e.isIntersecting || stand.get(e.target) === 'an') return;
        var rh = e.rootBounds ? e.rootBounds.height : innerHeight;
        if (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= rh * 0.25) neu.push({ el: e.target, top: e.boundingClientRect.top });
      });
      if (!neu.length) return;
      var dir = richtung;
      neu.sort(function (a, b) { return dir === 1 ? a.top - b.top : b.top - a.top; });
      neu.forEach(function (x, k) { stand.set(x.el, 'an'); rein.unobserve(x.el); an(x.el, dir, Math.min(k, 7)); });
    }, { root: o.wurzel || null, threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.35, 0.5] });
    function ruheDraussen(el) {
      if (!el.isConnected || !el.offsetParent) return true;
      var y = 0, x, a;
      for (x = el; x; x = x.offsetParent) y += x.offsetTop;
      for (a = el.parentNode; a && a.nodeType === 1 && a !== document.body && a !== document.documentElement; a = a.parentNode) y -= a.scrollTop;
      y -= (window.scrollY || document.documentElement.scrollTop);
      var oben = o.wurzel ? o.wurzel.getBoundingClientRect().top : 0;
      var hoehe = o.wurzel ? o.wurzel.clientHeight : innerHeight;
      return y + el.offsetHeight < oben - 160 || y > oben + hoehe + 160;
    }
    var nachsehen = new WeakMap();
    var raus = new IntersectionObserver(function (es) {
      var weg = [], spaeter = [];
      es.forEach(function (e) {
        var el = e.target;
        clearTimeout(nachsehen.get(el)); nachsehen.delete(el);
        if (e.isIntersecting || stand.get(el) !== 'an') return;
        if (ruheDraussen(el)) weg.push(el); else spaeter.push(el);
      });
      weg.forEach(function (el) { stand.set(el, 'aus'); aus(el); });
      spaeter.forEach(function (el) { nachsehen.set(el, setTimeout(function () { nachsehen.delete(el); if (stand.get(el) === 'an') { raus.unobserve(el); raus.observe(el); } }, 200)); });
    }, { root: o.wurzel || null, rootMargin: '160px 0px 160px 0px', threshold: 0 });
    return {
      beobachte: function (el) { if (el && el.nodeType === 1) { rein.observe(el);    } },
      lass: function (el) { rein.unobserve(el); raus.unobserve(el); stand.delete(el); clearTimeout(nachsehen.get(el)); nachsehen.delete(el); }
    };
  };
})();
