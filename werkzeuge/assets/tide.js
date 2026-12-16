/* TIDE · Bewegung und Funktionen. Nur transform und Deckkraft, nativer Scroll, nichts kapert das Scrollen. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Auftritte: was in den Blick kommt, steigt an seinen Platz (Bilder, Titelzeilen, Textblöcke) */
  var ziele = d.querySelectorAll('.sw,.bild,.zt,[data-zaehlen],.steg__plan');
  if (still || !('IntersectionObserver' in window)) {
    ziele.forEach(function (e) { e.classList.add('da'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('da'); io.unobserve(x.target);
        if (x.target.hasAttribute('data-zaehlen')) zaehlen(x.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    ziele.forEach(function (e) { if (e.closest('.durchblick')) return; if (!e.closest('.kueche:not(.an),.raeume__buehne')) io.observe(e); else e.classList.add('da'); });
  }

  /* Fenster (Vorlage Bareiss): feste Schicht nur sichtbar, solange das Fenster im Bild ist (Rand 10 %, sonst scheint sie in Safari beim schnellen Scrollen durch noch nicht gezeichnete Abschnitte, Robert 06.12.2026); der Satz rollt, sobald das Fenster gut im Bild ist */
  var fenster = d.querySelectorAll('.durchblick');
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.querySelectorAll('.zt').forEach(function (z) { z.classList.add('da'); }); sio.unobserve(x.target); } }); }, { rootMargin: '0px 0px -45% 0px' });
    fenster.forEach(function (f) { if (still) f.querySelectorAll('.zt').forEach(function (z) { z.classList.add('da'); }); else sio.observe(f); });
  } else fenster.forEach(function (f) { f.querySelectorAll('.zt').forEach(function (z) { z.classList.add('da'); }); });
  /* Stehendes Fensterbild: nur das Bild des nächstgelegenen Fensters ist sichtbar */
  if (fenster.length) {
    var vornWarte = false, vornJetzt = null;
    var vorn = function () {
      vornWarte = false; var h = innerHeight, best = null, bd = Infinity;
      fenster.forEach(function (f) { var r = f.getBoundingClientRect(), a = r.bottom < 0 ? -r.bottom : (r.top > h ? r.top - h : 0); if (a < bd) { bd = a; best = f; } });
      if (best !== vornJetzt) { fenster.forEach(function (f) { f.classList.toggle('vorn', f === best); }); vornJetzt = best; }
    };
    vorn();
    addEventListener('scroll', function () { if (!vornWarte) { vornWarte = true; requestAnimationFrame(vorn); } }, { passive: true });
    addEventListener('resize', vorn);
  }

  /* Grosse Zahlen zählen hoch (nur ab 10) */
  function zaehlen(el) {
    var ziel = parseInt(el.getAttribute('data-zaehlen'), 10);
    if (still || !(ziel >= 10)) { el.textContent = ziel; return; }
    var t0 = null, dauer = 1600;
    function schritt(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dauer), k = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(ziel * k);
      if (p < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
  }

  /* Leiste: fest nach dem ersten Stück, verschwindet beim Runterscrollen, kommt beim Hochscrollen zurück */
  var leiste = d.querySelector('.leiste'), letzt = scrollY;
  function leisteStand() {
    var y = scrollY;
    if (!leiste) return;
    leiste.classList.toggle('fest', y > 40);
    if (y > 260 && y > letzt + 4) leiste.classList.add('weg');
    else if (y < letzt - 4 || y < 260) leiste.classList.remove('weg');
    letzt = y;
  }
  addEventListener('scroll', leisteStand, { passive: true }); leisteStand();

  /* Beim Scrollen kein Aufklappen der Zimmerbilder: sonst rechnet der Browser mitten im Scrollen die ganze Reihe neu */
  var flaechen = d.querySelectorAll('.flaeche'), ruhe = null;
  if (flaechen.length) addEventListener('scroll', function () {
    if (!ruhe) flaechen.forEach(function (f) { f.style.pointerEvents = 'none'; });
    clearTimeout(ruhe); ruhe = setTimeout(function () { ruhe = null; flaechen.forEach(function (f) { f.style.pointerEvents = ''; }); }, 160);
  }, { passive: true });

  /* Menü am Handy */
  var menue = d.querySelector('.menue'), mk = d.querySelector('.menue-k'), mz = d.querySelector('.menue__zu');
  if (menue && mk) {
    mk.addEventListener('click', function () { menue.classList.add('auf'); mk.setAttribute('aria-expanded', 'true'); });
    mz.addEventListener('click', function () { menue.classList.remove('auf'); mk.setAttribute('aria-expanded', 'false'); });
  }

  /* Reiter: Restaurants auf der Startseite (gleiche Fläche, nur der Inhalt wechselt) */
  d.querySelectorAll('[data-reiter]').forEach(function (gruppe) {
    var knoepfe = gruppe.querySelectorAll('[role="tab"]');
    knoepfe.forEach(function (k) {
      k.addEventListener('click', function () {
        knoepfe.forEach(function (x) { x.setAttribute('aria-selected', x === k ? 'true' : 'false'); });
        var id = k.getAttribute('aria-controls');
        d.querySelectorAll('[data-feld="' + gruppe.getAttribute('data-reiter') + '"]').forEach(function (f) { f.classList.toggle('an', f.id === id); });
      });
    });
  });

  /* Spa: Räume antippen oder überfahren, das Bild im Bogen wechselt an derselben Stelle */
  d.querySelectorAll('[data-raeume]').forEach(function (r) {
    var punkte = r.querySelectorAll('.raum'), bilder = r.querySelectorAll('.raeume__buehne .bild');
    function zeig(i) {
      punkte.forEach(function (p, j) { p.classList.toggle('an', i === j); p.querySelector('button').setAttribute('aria-pressed', i === j ? 'true' : 'false'); });
      bilder.forEach(function (b, j) { b.classList.toggle('an', i === j); });
    }
    punkte.forEach(function (p, i) {
      var b = p.querySelector('button');
      b.addEventListener('click', function () { zeig(i); });
      b.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) zeig(i); });
    });
  });

  /* Anreise: Orte auf dem Plan */
  d.querySelectorAll('[data-plan]').forEach(function (p) {
    var orte = p.querySelectorAll('[data-ort]');
    function zeig(id) {
      orte.forEach(function (o) { o.classList.toggle('an', o.getAttribute('data-ort') === id); });
      p.querySelectorAll('.plan__karte>div,[data-ortbild]').forEach(function (k) { k.classList.toggle('an', k.getAttribute('data-zu') === id); });
    }
    orte.forEach(function (o) {
      o.addEventListener('click', function () { zeig(o.getAttribute('data-ort')); });
      o.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zeig(o.getAttribute('data-ort')); } });
    });
  });

  /* Felder mit Pfeilen: Datum, Nächte, Gäste */
  var TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  function iso(dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); }
  function ausIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function heute() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function zeigWert(f) {
    var art = f.getAttribute('data-art'), v = f.getAttribute('data-wert'), o = f.querySelector('output');
    if (art === 'datum') { var dt = ausIso(v); o.textContent = TAGE[dt.getDay()] + ', ' + dt.getDate() + '. ' + MON[dt.getMonth()]; }
    else { var n = +v, e = f.getAttribute('data-einheit').split('|'); o.textContent = n + ' ' + (n === 1 ? e[0] : e[1]); }
  }
  function felder(wurzel) {
    wurzel.querySelectorAll('.feld[data-art]').forEach(function (f) {
      var art = f.getAttribute('data-art');
      if (art === 'datum' && !ausIso(f.getAttribute('data-wert'))) { var a = heute(); a.setDate(a.getDate() + (+f.getAttribute('data-ab') || 14)); f.setAttribute('data-wert', iso(a)); }
      zeigWert(f);
      f.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var schritt = +b.getAttribute('data-s');
          if (art === 'datum') {
            var dt = ausIso(f.getAttribute('data-wert')); dt.setDate(dt.getDate() + schritt);
            var min = heute(); min.setDate(min.getDate() + 1);
            if (dt < min) dt = min;
            f.setAttribute('data-wert', iso(dt));
          } else {
            var n = +f.getAttribute('data-wert') + schritt, lo = +f.getAttribute('data-min'), hi = +f.getAttribute('data-max');
            f.setAttribute('data-wert', Math.max(lo, Math.min(hi, n)));
          }
          zeigWert(f);
        });
      });
    });
  }
  felder(d);

  /* Buchungsleiste im Auftakt: führt mit den gewählten Angaben zur Anfrage */
  d.querySelectorAll('form.buchen').forEach(function (buchen) {
    buchen.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = [];
      buchen.querySelectorAll('.feld[data-name]').forEach(function (f) { q.push(f.getAttribute('data-name') + '=' + encodeURIComponent(f.getAttribute('data-wert'))); });
      location.href = (buchen.getAttribute('action') || 'kontakt.html') + '?art=zimmer&' + q.join('&');
    });
  });

  /* Anfrage-Formular */
  var af = d.getElementById('af');
  if (af) {
    var par = new URLSearchParams(location.search);
    var arten = af.querySelectorAll('.af__arten [role="tab"]');
    function art(a) {
      arten.forEach(function (k) { k.setAttribute('aria-selected', k.getAttribute('data-art') === a ? 'true' : 'false'); });
      af.querySelectorAll('[data-nur]').forEach(function (t) { t.hidden = t.getAttribute('data-nur').split(' ').indexOf(a) < 0; });
      af.setAttribute('data-gewaehlt', a);
    }
    arten.forEach(function (k) { k.addEventListener('click', function () { art(k.getAttribute('data-art')); }); });
    af.querySelectorAll('.wahl').forEach(function (w) {
      var bs = w.querySelectorAll('button');
      bs.forEach(function (b) { b.addEventListener('click', function () { bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); });
    });
    function waehle(name, wert) { var b = af.querySelector('.wahl[data-name="' + name + '"] button[data-wert="' + wert + '"]'); if (b) b.click(); }
    function setze(name, wert) { var f = af.querySelector('.feld[data-name="' + name + '"]'); if (f && wert) { f.setAttribute('data-wert', wert); zeigWert(f); } }
    var a0 = par.get('art'); art(a0 === 'tisch' || a0 === 'nachricht' ? a0 : 'zimmer');
    if (par.get('zimmer')) waehle('zimmer', par.get('zimmer'));
    if (par.get('restaurant')) waehle('restaurant', par.get('restaurant'));
    if (ausIso(par.get('anreise'))) { setze('anreise', par.get('anreise')); }
    if (/^\d+$/.test(par.get('naechte') || '')) setze('naechte', par.get('naechte'));
    if (/^\d+$/.test(par.get('gaeste') || '')) setze('gaeste', par.get('gaeste'));
    af.addEventListener('submit', function (e) {
      e.preventDefault();
      var fehler = af.querySelector('.af__fehler'), name = af.elements.name.value.trim(), kontakt = af.elements.kontakt.value.trim();
      if (af.elements.website.value) return;
      if (!name || !kontakt) { fehler.textContent = 'Bitte Name und E-Mail oder Telefon eintragen, damit wir antworten können.'; (name ? af.elements.kontakt : af.elements.name).focus(); return; }
      fehler.textContent = '';
      var a = af.getAttribute('data-gewaehlt'), zeilen = [['Name', name], ['Kontakt', kontakt]];
      af.querySelectorAll('[data-nur]').forEach(function (t) {
        if (t.hidden) return;
        t.querySelectorAll('.wahl').forEach(function (w) { var g = w.querySelector('[aria-pressed="true"] b'); if (g) zeilen.push([w.getAttribute('data-titel'), g.textContent]); });
        t.querySelectorAll('.feld[data-name]').forEach(function (f) { zeilen.push([f.querySelector('small').textContent, f.querySelector('output').textContent]); });
      });
      var dl = af.querySelector('.af__danke dl'); dl.innerHTML = '';
      zeilen.forEach(function (z) { var dt = d.createElement('dt'), dd = d.createElement('dd'); dt.textContent = z[0]; dd.textContent = z[1]; dl.appendChild(dt); dl.appendChild(dd); });
      af.querySelector('.af__inhalt').hidden = true;
      af.querySelector('.af__danke').hidden = false;
    });
    var neu = af.querySelector('[data-neu]');
    if (neu) neu.addEventListener('click', function () { af.querySelector('.af__danke').hidden = true; af.querySelector('.af__inhalt').hidden = false; });
  }
})();

/* Bilder vorladen (Robert 09.12.2026: «warum laden die bilder manchmal so nach?»): Safari holt Bilder mit loading=lazy erst kurz vor dem Rand, dann steht die leere Fläche da. Sobald das erste Bild fertig ist, lädt die Seite alle übrigen Bilder still im Hintergrund. */
(function () {
  function alle() { document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); }
  if (document.readyState === 'complete') setTimeout(alle, 200); else addEventListener('load', function () { setTimeout(alle, 200); });
})();
