/* probe.js · Musterseite des Markenfundus: liest über fundus.js, zeichnet Farben, Schriften, Elemente und Sätze, zeichnet neu bei jeder Änderung im Editor. */
'use strict';
(function () {
  var ENTWURF = /[?&]entwurf\b/.test(location.search);
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function zeichne(d) {
    $('#art').textContent = ENTWURF ? 'Entwurf (gespeichert, noch nicht veröffentlicht)' : 'Veröffentlichter Stand';
    $('#kennung').textContent = 'Fassung ' + (d.kennung || 'wie gebaut');
    document.body.setAttribute('data-kennung', d.kennung || '');
    $('#welten').innerHTML = Fundus.welten().map(function (w) {
      return '<div class="welt" data-welt="' + esc(w.id) + '"><h3>' + esc(w.name) + '</h3><ul>' + Fundus.farben({ welt: w.id }).map(function (f) {
        return '<li data-farbe="' + esc(f.id) + '" data-wert="' + esc(f.wert) + '"><i style="background:' + esc(f.wert) + '"></i><b>' + esc(f.name) + '</b><span>' + esc(f.wert.toUpperCase()) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    Fundus.schriftenLaden();
    $('#schriften').innerHTML = (d.rollen || []).map(function (r) {
      var s = Fundus.rolle(r.id); if (!s) return '';
      return '<div class="schrift" data-rolle="' + esc(r.id) + '" data-schrift="' + esc(s.id) + '"><span class="mono">' + esc(r.name) + ' · ' + esc(s.name) + '</span><p style="font-family:\'' + esc(String(s.familie || s.name).replace(/['"\\<>]/g, '')) + '\'">' + esc(s.probe || d.haus) + '</p></div>';
    }).join('');
    var el = $('#elemente'); el.innerHTML = '';
    Fundus.elemente().forEach(function (e) {
      var f = document.createElement('figure'); f.setAttribute('data-element', e.id);
      f.innerHTML = '<div class="bild"></div><figcaption>' + esc(e.name) + '</figcaption>'; el.appendChild(f);
      Fundus.element(e.id).then(function (svg) { f.querySelector('.bild').innerHTML = svg.replace(/ width="[^"]*" height="[^"]*"/, ''); }, function () { f.querySelector('.bild').textContent = e.name; });
    });
    $('#texte').innerHTML = Fundus.texte().map(function (x) { return '<div data-text="' + esc(x.id) + '"><dt>' + esc(x.titel) + '</dt><dd>' + esc(x.text) + '</dd></div>'; }).join('');
    reihen(); auftritte();
  }
  /* volle Reihen wie im Brand book editor: so viele Spalten, wie Karten Platz haben, Reihen gleichmässig gefüllt, jede über die ganze Breite */
  function reihen() {
    [].forEach.call(document.querySelectorAll('.welt ul, .elemente'), function (c) {
      var kids = [].slice.call(c.children), w = c.clientWidth; if (!kids.length || !w) return;
      var n = kids.length, platz = Math.max(1, Math.floor((w + 10) / 160)), r = Math.ceil(n / Math.min(n, platz)), q = Math.floor(n / r), rest = n % r, L = rest ? q * (q + 1) : q, i = 0;
      c.style.setProperty('--sp', L);
      var spalten = q + (rest ? 1 : 0);
      c.style.setProperty('--bildhoehe', Math.max(0, (w - (spalten - 1) * 10) / spalten - 24) + 'px');
      for (var z = 0; z < r; z++) { var k = z < rest ? q + 1 : q; for (var j = 0; j < k; j++) kids[i++].style.gridColumn = 'span ' + (L / k); }
    });
  }
  /* was unter dem ersten Bild steht, federt beim Hereinscrollen an seinen Platz (nur transform) */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) e.target.classList.add('da');
      else if (e.boundingClientRect.bottom <= 0 || e.boundingClientRect.top >= innerHeight) e.target.classList.remove('da');
    });
  }, { threshold: [0, 0.06] }) : null;
  function auftritte() {
    if (!io) return;
    io.disconnect();
    [].forEach.call(document.querySelectorAll('.welt, .schrift, .elemente figure, .texte>div'), function (x) {
      x.classList.add('auf');
      x.classList.toggle('da', x.getBoundingClientRect().top < innerHeight);
      io.observe(x);
    });
  }
  var uhr; addEventListener('resize', function () { clearTimeout(uhr); uhr = setTimeout(reihen, 120); });
  Fundus.laden({ entwurf: ENTWURF }).then(zeichne, function (e) { document.querySelector('main').innerHTML = '<p>Der Markenfundus liess sich nicht laden (' + esc(e.message) + ').</p>'; });
  Fundus.beiAenderung(zeichne, { entwurf: ENTWURF });
})();
