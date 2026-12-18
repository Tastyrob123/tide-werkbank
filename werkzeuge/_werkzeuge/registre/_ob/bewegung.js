/* bewegung.js · die ruhige, edle Bewegung für alle Werkzeuge des Culinarium (29.10.2026, Robert: «dieses mit dem Reinzoomen, mit dem hochgeflogen
   Kommen der Schriften … wenn man scrollt, dass das halt sich toll anfühlt»). Haltung wie das Schweben der anderen Häuser (studio/schweben.js),
   im Ton des Culinarium: Abend, Kerzenlicht, ruhig — längere, weich auslaufende Kurven, kaum Feder.
   Lädt das Kleid (kleid/culinarium.js) nach, async und mit wenig Vorrang: nichts davon steht vor dem ersten Knopf.
   - Startbild und Knöpfe: in grund.css (laufen ab dem ersten Bild, ohne auf dieses Skript zu warten).
   - Hier: Zwischentitel, Karten, Blätter, Kacheln schweben gestaffelt aus der Tiefe herauf, sobald sie am unteren Rand auftauchen; Fotos darin zoomen
     ein. Grosse Zahlen zoomen herein.
   30.10.2026 (Kriterium 37 vollständig): Zwischentitel steigen Zeile für Zeile (Wörter über WO_ZEILEN aus dem Kleid), grosse Zahlen laufen
   beim Auftauchen von null auf ihren Wert hoch (die Breite steht vorher fest, nichts daneben rückt). Was eine eigene Bewegung des Werkzeugs
   hat (data-fd der Plakatwerkstatt, data-r, data-sw), bleibt unberührt.
   Kriterium 34: nur translate, scale (eigene Eigenschaften, stört kein transform der Werkzeuge), nie unsichtbar: was man schon sieht, springt nie
   zurück; was unter dem Rand liegt, wartet dort deckend und nur verschoben. Was eine eigene Bewegung hat (data-sw, data-r, laufende Animation),
   bleibt unberührt. prefers-reduced-motion: nichts bewegt sich. Kein Messen von Layout, nur IntersectionObserver. */
/* ROLLEN-ANFANG · Robert 16.12.2026 («dass die Buchstaben so hochrollen, dass die Zahlen hochrollen … dieses ganz immersive»), gleicher Block in allen Kopien
   von bewegung.js. Beim Öffnen eines Werkzeugs, auch im ersten Bild:
   - Haupttitel (grösster h1/h2 ab 44 px im ersten Bild): die Buchstaben rollen gestaffelt aus einer festen Maske von unten hoch, ganzer Titel unter 1 s.
     Der echte Titel bleibt unverändert im Dokument (Grösse, Silbentrennung, Vorleser, Sprachwechsel); seine Schrift ist während der Bewegung durchsichtig,
     darüber liegt eine Ebene mit den Buchstaben an ihren gemessenen Stellen (aria-hidden). Danach fällt die Ebene weg und der echte Titel steht da.
     Ändert sich der Titel währenddessen (sprache.js) oder die Fenstergrösse, fällt die Ebene sofort weg.
   - Grosse Zahlen (ab 36 px) im ersten Bild: zählen von null auf ihren Wert, Breite steht vorher fest, Format bleibt (1.404, 1,641, 2:56, 12 %).
   Nur translate. prefers-reduced-motion: nichts. data-nur-rollen am Skript: nur dieser Teil läuft (Werkzeuge ohne die übrige Bewegung). */
(function () {
  'use strict';
  if (window.__woRollen) return; window.__woRollen = true;
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !('requestAnimationFrame' in window)) return;
  var T0 = performance.now(), OFFEN = 4000, KURVE = 'cubic-bezier(.16,1,.3,1)';
  var st = document.createElement('style'); st.id = 'wo-rollen';
  st.textContent = '@keyframes wo-ro-hoch{from{translate:0 var(--wo-ro-d)}}'
    + '[data-wo-ro="still"],[data-wo-ro="still"] :not(svg):not(svg *):not(.wo-ro *){color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}'
    + '.wo-ro{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;user-select:none}'
    + '.wo-ro>i{position:absolute;overflow:hidden;font-style:normal}'
    + '.wo-ro>i>i{position:absolute;white-space:pre;font-style:inherit;animation:wo-ro-hoch .62s ' + KURVE + ' backwards}'
    + '.wo-ro-z{display:inline-grid;justify-items:end;position:relative}.wo-ro-z>*{grid-area:1/1}.wo-ro-z>[aria-hidden]:first-child{visibility:hidden}.wo-ro-z>:nth-child(2){font-variant-numeric:tabular-nums}'
    + '.wo-ro-vl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';
  (document.head || document.documentElement).appendChild(st);

  function deckend(el) {   /* zu sehen: nicht verborgen, nicht durchsichtig (das Werkzeug blendet die Seite erst ein, wenn die Bilder da sind) */
    if (getComputedStyle(el).visibility !== 'visible') return false;
    for (var op = 1, e = el; e && e.nodeType === 1; e = e.parentElement) { op *= +getComputedStyle(e).opacity; if (op < 0.15) return false; }
    return true;
  }
  function imBild(r) { return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; }

  /* ---------- Haupttitel ---------- */
  var titel = null, ebene = null, ende = 0, wache = null, runde = 0, gemalt = false, schriftWache = null;
  function finde() {
    var best = null, bs = 0;
    document.querySelectorAll('h1, h2').forEach(function (h) {
      if (h.closest('dialog, [aria-modal], [hidden], svg') || h.hasAttribute('data-wo-ro')) return;
      var fs = parseFloat(getComputedStyle(h).fontSize); if (fs < 44 || fs <= bs) return;
      if (!/\S/.test(h.textContent) || !imBild(h.getBoundingClientRect())) return;
      best = h; bs = fs;
    });
    return best;
  }
  function text(el) { var t = el.textContent; return ebene && ebene.parentNode === el ? t.slice(0, t.length - ebene.textContent.length) : t; }
  function weg() {
    if (!titel) return;
    if (ebene && ebene.parentNode) ebene.parentNode.removeChild(ebene);
    ebene = null; clearTimeout(ende); if (wache) wache.disconnect(); wache = null;
    titel.setAttribute('data-wo-ro', 'fertig');
    if (titel._woRoPos !== undefined) titel.style.position = titel._woRoPos;
    removeEventListener('resize', weg);
    if (schriftWache && document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', schriftWache);
  }
  function zeichen(el) {   /* jedes Zeichen des echten Titels mit seiner Stelle (Range), ohne Ebene und ohne Symbole */
    var o = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t;
    while ((t = tw.nextNode())) {
      var p = t.parentElement; if (!p || p.closest('svg, .wo-ro')) continue;
      for (var i = 0; i < t.data.length; i++) {
        var c = t.data.charAt(i); if (/\s/.test(c)) { o.push(null); continue; }
        var r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1);
        var rs = r.getClientRects(); if (!rs.length) continue;
        var q = rs[rs.length - 1]; if (c === '­') { if (q.width < 1) continue; c = '-'; }
        o.push({ c: c, r: q, p: p, t: t, f: rs.length > 1 ? rs[0] : null });
      }
    }
    return o;
  }
  function rolle() {
    var el = titel;
    el.setAttribute('data-wo-ro', 'mess');   /* Farben und Stellen der echten Schrift lesen (im selben Bild wieder durchsichtig, nichts wird dazwischen gemalt) */
    /* eigene Bewegungen der Wörter im Titel (das Werkzeug) gleich ans Ende: gemessen wird die Ruhelage; der Titel selbst darf weiter schweben */
    if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(function (a) { if (a.effect && a.effect.target !== el) try { a.finish(); } catch (e) {} });
    var tr = el.getBoundingClientRect(), s = el.offsetWidth ? tr.width / el.offsetWidth : 1;
    var zs = zeichen(el), n = 0, ok = true;
    zs.forEach(function (z) { if (z) { n++; if (/text/.test(getComputedStyle(z.p).backgroundClip || getComputedStyle(z.p).webkitBackgroundClip || '')) ok = false; } });
    if (!n || n > 80 || !ok || !(s > 0.2)) { el.setAttribute('data-wo-ro', 'fertig'); return; }
    if (getComputedStyle(el).position === 'static') { el._woRoPos = el.style.position; el.style.position = 'relative'; }
    var bx = el.clientLeft, by = el.clientTop;
    ebene = document.createElement('span'); ebene.className = 'wo-ro'; ebene.setAttribute('aria-hidden', 'true');
    var schritt = n > 1 ? Math.min(42, 300 / (n - 1)) : 0, k = 0, stile = new Map(), vor = null;
    function stil(p) {
      if (stile.has(p)) return stile.get(p);
      var cs = getComputedStyle(p), v = {
        fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, fontStretch: cs.fontStretch,
        fontVariationSettings: cs.fontVariationSettings, fontFeatureSettings: cs.fontFeatureSettings, fontKerning: cs.fontKerning,
        textTransform: cs.textTransform, color: cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTextFillColor) ? cs.webkitTextFillColor : cs.color,
        textShadow: cs.textShadow, fs: parseFloat(cs.fontSize)
      };
      stile.set(p, v); return v;
    }
    /* Schatten wie im echten Titel: alle Schatten liegen unter allen Buchstaben (eigene Reihe darunter, gleiche Masken und gleiche Bewegung).
       Die Maske schneidet nur unten (dort kommen die Buchstaben herauf); oben und seitlich lässt sie Platz für Schatten und Überhänge. */
    var schatten = [];
    function weite(ts) {   /* wie weit der Schatten über den Buchstaben reicht (px) */
      if (!ts || ts === 'none') return 0;
      return ts.replace(/rgba?\([^)]*\)|#[0-9a-f]+|[a-z-]+\(/gi, ' ').split(',').reduce(function (mx, t) {
        var n = (t.match(/-?[\d.]+px/g) || []).map(parseFloat); return Math.max(mx, Math.max(Math.abs(n[0] || 0), Math.abs(n[1] || 0)) + (n[2] || 0));
      }, 0);
    }
    function setze(c, r, p, i) {
      var v = stil(p), h = r.height / s, w = r.width / s, ext = Math.min(weite(v.textShadow), v.fs * 0.6);
      var seit = Math.max(v.fs * 0.3, ext), unten = Math.max(v.fs * 0.14, ext);
      var x = (r.left - tr.left) / s - bx, y = (r.top - tr.top) / s - by;
      function eins(sch) {
        var m = document.createElement('i'), b = document.createElement('i');
        m.style.cssText = 'left:' + (x - seit) + 'px;top:' + (y - seit) + 'px;width:' + (w + 2 * seit) + 'px;height:' + (h + seit + unten) + 'px';
        b.textContent = c;
        b.style.cssText = 'left:' + seit + 'px;top:' + seit + 'px;line-height:' + h + 'px;--wo-ro-d:' + (h + unten + ext + 1) + 'px;animation-delay:' + Math.round(i * schritt) + 'ms;letter-spacing:0'
          + ';font-family:' + v.fontFamily + ';font-size:' + v.fontSize + ';font-weight:' + v.fontWeight + ';font-style:' + v.fontStyle + ';font-stretch:' + v.fontStretch
          + ';font-variation-settings:' + v.fontVariationSettings + ';font-feature-settings:' + v.fontFeatureSettings + ';font-kerning:' + v.fontKerning
          + ';text-transform:' + v.textTransform + ';text-shadow:' + (sch ? v.textShadow : 'none');
        var f = sch ? 'transparent' : v.color;
        b.style.setProperty('color', f, 'important'); b.style.setProperty('-webkit-text-fill-color', f, 'important');
        m.appendChild(b); return m;
      }
      if (ext) schatten.push(eins(true));
      ebene.appendChild(eins(false));
    }
    zs.forEach(function (z) {
      if (!z) { vor = null; return; }
      /* Silbentrennung: steht das nächste Zeichen desselben Worts eine Zeile tiefer, kommt der Trennstrich an das Zeilenende */
      if (vor && vor.t === z.t && z.r.top > vor.r.top + vor.r.height / 2 && vor.c !== '-') setze('-', { left: vor.r.right, top: vor.r.top, width: stil(vor.p).fs * 0.34, height: vor.r.height }, vor.p, k);
      if (z.f) setze(z.c, z.f, z.p, k);
      setze(z.c, z.r, z.p, k++); vor = z;
    });
    schatten.reverse().forEach(function (m) { ebene.insertBefore(m, ebene.firstChild); });
    el.appendChild(ebene);
    el.setAttribute('data-wo-ro', 'still');
    /* kam die Titelschrift doch noch nach und stehen die Buchstaben dadurch anders: der echte Titel steht da */
    var z0 = zs.filter(Boolean), a0 = z0[0], b0 = z0[z0.length - 1];
    schriftWache = function () {
      if (!ebene) return;
      var neu = zeichen(el).filter(Boolean), t2 = el.getBoundingClientRect(), s2 = el.offsetWidth ? t2.width / el.offsetWidth : 1;
      if (neu.length !== z0.length) { weg(); return; }
      var d = Math.max(Math.abs((neu[0].r.left - t2.left) / s2 - (a0.r.left - tr.left) / s), Math.abs((neu[neu.length - 1].r.right - t2.left) / s2 - (b0.r.right - tr.left) / s));
      if (d > 1.5) weg();
    };
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', schriftWache);
    /* teilt das Werkzeug den Titel erst jetzt in Wörter und lässt sie schweben (Control panel), stehen sie unter der Ebene gleich in Ruhelage */
    (function ruhe() {
      if (!ebene || !el.getAnimations) return;
      el.getAnimations({ subtree: true }).forEach(function (a) { var t = a.effect && a.effect.target; if (t && t !== el && !(t.closest && t.closest('.wo-ro'))) try { a.finish(); } catch (e) {} });
      requestAnimationFrame(ruhe);
    })();
    var soll = text(el);
    wache = new MutationObserver(function () { if (text(el) !== soll) weg(); });
    wache.observe(el, { childList: true, characterData: true, subtree: true });
    addEventListener('resize', weg);
    ende = setTimeout(weg, Math.round((k - 1) * schritt) + 680);
  }
  /* bis der Titel zu sehen ist: Schrift durchsichtig, dann im selben Bild rollen; spätestens nach 5 s ohne Rollen frei */
  function warte() {
    if (!titel.isConnected) { titel = null; return; }
    if (deckend(titel) && (schriftDa(titel) || performance.now() - T0 > 1500)) { rolle(); return; }
    if (performance.now() - T0 > 5000) { titel.setAttribute('data-wo-ro', 'fertig'); return; }
    requestAnimationFrame(warte);
  }
  function schriftDa(el) {   /* die Titelschrift ist geladen (sonst stimmen die gemessenen Stellen nach dem Laden nicht mehr) */
    if (!document.fonts || !document.fonts.forEach) return true;
    var cs = getComputedStyle(el);
    /* nur die erste Schrift der Liste (Ersatzschriften laden nie); ist eine ihrer Fassungen geladen, steht der Titel richtig. Ohne eigene Fassung: Systemschrift, gleich da */
    var fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), da = false, eigene = false;
    try { document.fonts.forEach(function (f) { if (f.family.replace(/["']/g, '').trim() === fam) { eigene = true; if (f.status === 'loaded') da = true; } }); } catch (e) { return true; }
    return da || !eigene;
  }
  function suche() {
    if (titel) return;
    var h = finde();
    if (h) {
      /* schon gemalt und zu sehen, bevor dieses Skript lief: bleibt stehen (kein Aufblitzen) */
      if (!runde && gemalt && deckend(h)) { h.setAttribute('data-wo-ro', 'fertig'); titel = h; return; }
      titel = h; h.setAttribute('data-wo-ro', 'still'); h.setAttribute('data-wo-bw-nie', ''); warte(); return;
    }
    runde++;
    if (performance.now() - T0 < 3000) requestAnimationFrame(suche);
  }
  try { gemalt = performance.getEntriesByType('paint').some(function (e) { return e.name === 'first-contentful-paint'; }); } catch (e) {}

  /* ---------- Grosse Zahlen ---------- */
  var ZAHL = /^(\s*)(\d{1,3}(?:[.,’' ]\d{3})+|\d{1,7})([.,]\d{1,2})?(\s*%)?\s*$/, ZEIT = /^\s*(\d{1,2}):([0-5]\d)\s*$/;
  var ZNIE = 'svg, input, textarea, select, button, [contenteditable], .wo-ro, .wo-ro-z, .wo-zl-z, [data-ko-zahl], [data-wo-zl-nie], dialog, [aria-modal]';
  var warten = [], zi = 0, zplan = 0;
  function pruefe(el) {
    if (el.nodeType !== 1 || el.children.length || el._woRoAus || el.hasAttribute('data-wo-zahl') || el.hasAttribute('data-wo-ro-z')) return;
    var t = el.textContent; if (!t || t.length > 14 || !/\d/.test(t)) return;
    var m = ZAHL.exec(t), z = !m && ZEIT.exec(t); if (!m && !z) return;
    if (m && !m[3] && /^(19|20)\d\d$/.test(m[2])) return;   /* Jahreszahl */
    if (el.closest(ZNIE)) return;
    if (parseFloat(getComputedStyle(el).fontSize) < 36) return;
    el.setAttribute('data-wo-zahl', 'rollen');   /* Vorrang: die übrige Bewegung zählt sie nicht (auch nicht unsichtbar vor dem Einblenden) */
    el._woRoText = t; warten.push(el); plan();
  }
  function zurueck(el) {   /* nicht im ersten Bild: zurück an die übrige Bewegung (zählt beim Scrollen, wo es sie gibt) */
    el._woRoAus = true; el.removeAttribute('data-wo-zahl');
    if (el.isConnected && !el.children.length) el.textContent = el.textContent;   /* meldet sich so bei ihr neu */
  }
  function plan() { if (!zplan) zplan = requestAnimationFrame(zaehleSichtbare); }
  function zaehleSichtbare() {
    zplan = 0;
    if (performance.now() - T0 > OFFEN) { warten.forEach(zurueck); warten = []; return; }
    warten.forEach(function (el) {
      if (!el.isConnected || el.children.length || el.textContent !== el._woRoText) { el._woRoAus = true; return; }   /* das Werkzeug zählt selbst oder hat neu geschrieben: sein Wert gilt */
      if (!imBild(el.getBoundingClientRect())) { zurueck(el); return; }
      zaehle(el, zi++);   /* steht gleich auf null; zählt, sobald die Seite eingeblendet ist (nie ein Bild mit dem Endwert vorher) */
    });
    warten = []; zi = 0;
  }
  function zaehle(el, i) {
    var roh = el.textContent, m = ZAHL.exec(roh), z = !m && ZEIT.exec(roh), ziel, form;
    if (m) {
      var trenn = (m[2].match(/[.,’' ]/) || [''])[0], dz = m[3] ? m[3].charAt(0) : '', dez = m[3] ? m[3].length - 1 : 0;
      ziel = parseFloat(m[2].split(trenn || ' ').join('') + (m[3] ? '.' + m[3].slice(1) : ''));
      var vor = m[1], nach = m[4] || '';
      form = function (v) {
        var t = v.toFixed(dez).split('.'), g = t[0];
        if (trenn) g = g.replace(/\B(?=(\d{3})+(?!\d))/g, trenn);
        return vor + g + (dez ? dz + t[1] : '') + nach;
      };
    } else if (z) {
      ziel = +z[1] * 60 + +z[2];
      form = function (v) { var s = Math.round(v); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    }
    if (!(ziel > 0)) return;
    var hut = document.createElement('span'), zw = document.createElement('span'), w = document.createElement('span');
    hut.className = 'wo-ro-z'; zw.setAttribute('aria-hidden', 'true'); zw.textContent = roh; w.textContent = form(0); w.setAttribute('aria-hidden', 'true');
    var vl = document.createElement('span'); vl.className = 'wo-ro-vl'; vl.textContent = roh;   /* Vorleser hören den Endwert, nicht die Zwischenwerte */
    el.setAttribute('data-wo-ro-z', '');
    hut.appendChild(zw); hut.appendChild(w); hut.appendChild(vl); el.textContent = ''; el.appendChild(hut); el.setAttribute('data-wo-zl-laeuft', '');
    var t0 = 0, D = 1300;
    (function schritt(jetzt) {
      if (!w.isConnected) { el.removeAttribute('data-wo-zl-laeuft'); return; }   /* das Werkzeug hat neu geschrieben: sein Wert gilt */
      if (!t0) {
        if (deckend(el)) t0 = jetzt + i * 85;
        else if (jetzt - T0 > OFFEN + 2000) t0 = jetzt - D;   /* nie eingeblendet: Wert stehen lassen */
        else { requestAnimationFrame(schritt); return; }
      }
      var x = Math.min(1, Math.max(0, (jetzt - t0) / D));
      if (x < 1) { w.textContent = form(ziel * (1 - Math.pow(1 - x, 4))); requestAnimationFrame(schritt); }
      else { el.textContent = roh; el.removeAttribute('data-wo-zl-laeuft'); }
    })(performance.now());
  }
  function alleZahlen(w) { if (w.nodeType !== 1) return; pruefe(w); if (w.firstElementChild) w.querySelectorAll('*').forEach(pruefe); }
  var zbeob = new MutationObserver(function (ms) {
    if (performance.now() - T0 > OFFEN) { zbeob.disconnect(); return; }
    ms.forEach(function (r) {
      var t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (!t || t.closest('[data-wo-zl-laeuft], .wo-ro')) return;
      if (r.type === 'characterData') pruefe(t);
      else for (var j = 0; j < r.addedNodes.length; j++) { var x = r.addedNodes[j]; if (x.nodeType === 1) alleZahlen(x); else if (x.nodeType === 3) pruefe(t); }
    });
  });

  /* sofort, auch während die Seite noch lädt: der Titel wird im Bild vor seinem ersten Malen gefunden */
  suche();
  alleZahlen(document.documentElement); zbeob.observe(document.documentElement, { childList: true, characterData: true, subtree: true });
})();
/* ROLLEN-ENDE */
/* Robert 05.12.2026 (Visitors): «noch zu weit weg … 30 % weniger»: alle Wege 30 % kürzer, Dauer und Kurve bleiben */
/* Robert 05.12.2026 («Bitte stell das wieder her»): Auftritte wie im Bezugsstand 03be6975, nur kürzer: 0,75 s, Foto 0,9 s, Staffel 55 ms, Zahlen zählen in 0,85 s */
(function () {
  'use strict';
  if (document.currentScript && document.currentScript.hasAttribute('data-nur-rollen')) return;   /* nur der Teil oben (ROLLEN) */
  if (window.__woBewegung) return; window.__woBewegung = true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  /* Kurven und Dauern: Abend statt Feder (die anderen Häuser: 2,7 s mit Feder 1,42; hier 1,25 s, weich auslaufend, ohne Überschwingen) */
  var CSS = ''
    /* Bewegungs-Vorgabe aller Werkzeuge (Robert 06.12.2026): eine Kurve .16,1,.3,1; Karten 48 px, .94, Unschärfe 8 px in den ersten 60 %, 0,9 s, Staffel 70 ms;
       Titel rollen aus ihrer Maske (105 %, 1 s, 80 ms je Zeile). Robert 06.12.2026 (TEMPO.md): Bilder ohne clip-path, kein Aufdecken von unten; das Foto ist ganz zu sehen, zoomt von 1,15 auf 1 und blendet dabei ein, 1,2 s */
    /* Robert 06.12.2026 («in beide Richtungen immer wieder … auf allen seiten»): --wo-bw-dir 1 beim Runterscrollen (von unten), -1 beim Hochscrollen (von oben) */
    + '@keyframes wo-bw-hoch{from{translate:0 calc(var(--wo-bw-dir,1) * var(--wo-bw-weg,48px));scale:var(--wo-bw-kl,.94);opacity:0;filter:blur(8px)}60%{filter:blur(0)}}'
    + '@keyframes wo-bw-roll{from{translate:0 calc(var(--wo-bw-dir,1) * 105%);clip-path:inset(calc(max(calc(-1 * var(--wo-bw-dir,1)),0) * (105% + .3em) - .3em) -.2em calc(max(var(--wo-bw-dir,1),0) * (105% + .3em) - .3em) -.2em)}to{translate:0 0;clip-path:inset(-.3em -.2em -.3em -.2em)}}'
    + '@keyframes wo-bw-zoom{from{scale:1.05}}'
    + '@keyframes wo-bw-auf{from{opacity:0}}'
    + '@keyframes wo-bw-zahl{from{scale:1.098;translate:0 calc(var(--wo-bw-dir,1) * min(.126em,16px));opacity:0}}'
    + '[data-wo-bw="t"]{--wo-bw-weg:.385em;--wo-bw-kl:1}'
    + '[data-wo-bw]:not(.wo-bw-da){translate:0 calc(var(--wo-bw-dir,1) * var(--wo-bw-weg,48px));scale:var(--wo-bw-kl,.94);opacity:0}'
    + '[data-wo-bw="z"]{transform-origin:0 80%}'
    + '[data-wo-bw="z"]:not(.wo-bw-da){scale:1.098;translate:0 calc(var(--wo-bw-dir,1) * min(.126em,16px));opacity:0}'
    + '[data-wo-bw].wo-bw-da{animation:wo-bw-hoch 1.3s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--wo-bw-i,0) * 110ms)}'
    + '[data-wo-bw="z"].wo-bw-da{animation-name:wo-bw-zahl;animation-duration:1.4s}'
    + '[data-wo-bw="k"].wo-bw-da img{animation:wo-bw-zoom .9s cubic-bezier(.16,1,.3,1) backwards,wo-bw-auf .9s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--wo-bw-i,0) * 110ms)}'
    /* Titel zeilenweise: der Titel selbst steht, seine Wörter warten (Zeile für Zeile) und steigen gestaffelt */
    + '[data-wo-bw="t"].wo-zl{translate:none;scale:none;opacity:1}'
    + '[data-wo-bw="t"].wo-zl.wo-bw-da{animation:none}'
    + '[data-wo-bw="t"].wo-zl .wo-w{display:inline-block}'
    + '[data-wo-bw="t"].wo-zl:not(.wo-bw-da) .wo-w{translate:0 calc(var(--wo-bw-dir,1) * 105%);clip-path:inset(calc(max(calc(-1 * var(--wo-bw-dir,1)),0) * (105% + .3em) - .3em) -.2em calc(max(var(--wo-bw-dir,1),0) * (105% + .3em) - .3em) -.2em)}'
    + '[data-wo-bw="t"].wo-zl.wo-bw-da .wo-w{animation:wo-bw-roll 1.4s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--wo-bw-i,0) * 110ms + var(--z,0) * 110ms)}'
    /* Zahlen laufen hoch: ein unsichtbarer Zwilling mit dem Endwert hält die Breite */
    + '.wo-zl-z{display:inline-grid;justify-items:end}.wo-zl-z>*{grid-area:1/1}.wo-zl-z>[aria-hidden]{visibility:hidden}.wo-zl-z>:not([aria-hidden]){font-variant-numeric:tabular-nums}'
    + '@media (prefers-reduced-motion:reduce){[data-wo-bw],[data-wo-bw] img,[data-wo-bw] .wo-w{animation:none!important;translate:none!important;scale:none!important;clip-path:none!important;filter:none!important}}';

  /* Was schwebt: Karten und Blätter der Werkzeuge (k, gestaffelt), Zwischentitel (t, zeilenweise), grosse Zahlen (z). Nur Klassen, die es in den
     Werkzeugen gibt; .mk und .pk-karte sind die Arbeiten und Vorschläge der Plakatwerkstatt. Karten zuerst: ein Titel in einer Karte steigt mit ihr.
     .kap__b und .thema: Bilder und Themen der Anleitungen (Kapitelbild zoomt ein).
     Nie .blatt (30.10.2026): in Plakatwerkstatt und Pairing-Karte ist das das gesetzte Druckblatt, das vermessen wird; schwebt es, landet die Schrift im PDF daneben. */
  var SEL = [
    ['k', '.wo-ag, .wo-bk, .wo-lage, .wo-re, .wo-bl, .besuch, .re-a, .mw-t, .wo__k, .mk, .pk-karte, .kap__b, .thema'],
    ['t', '.wo-zw, main h2, #ansicht h2, .wo-app h2, .ms-zeile > h2'],
    ['z', '.zahlen .blatt > b, .band > div > b']
  ];
  var NIE = '.hs, .wo-kopf, .wo-leiste, .wo-sb, nav, header, dialog, [role="dialog"], [aria-modal], [data-fd], [data-wo-bw-nie]';

  function eigeneBewegung(el) {
    if (el.closest('[data-sw],[data-swz],[data-r],[data-fd],.wo-sb,.rdg-karte,.rdg-schild')) return true;
    if (el.querySelector('[data-fd],[data-wo-bw-art]')) return true;   /* hat schon bewegte Stücke in sich */
    if (el.parentElement && el.parentElement.closest('[data-wo-bw-art]')) return true;   /* nie doppelt: das Blatt schwebt, sein Inhalt mit */
    var s = getComputedStyle(el);
    return s.animationName && s.animationName !== 'none';
  }

  function spaeterEigen(el) { return !!(el.parentElement && el.parentElement.closest('[data-fd],[data-r],[data-sw],[data-swz]')); }

  /* Was man schon sieht, schwebt nur ganz am Anfang (bis 1 s) oder gleich nach einem Klick (Ansichtswechsel), sonst steht es ruhig da. */
  var FRUEH = 1000, offen = 0, io = null, plan = 0;
  function arm() { offen = performance.now() + 1400; }
  ['click', 'hashchange', 'popstate'].forEach(function (e) { addEventListener(e, arm, true); });
  addEventListener('keydown', function (e) { if (e.key === 'Enter') arm(); }, true);

  /* Wiederkehr (Vorlage laden/wiederkehr.js, Robert 06.12.2026: «in beide Richtungen immer wieder … auf allen seiten»): jedes Stück spielt bei jedem
     Hereinkommen (ab 15 % sichtbar), geht 160 px jenseits des Rands auf den Anfang zurück, kommt beim Hochscrollen von oben (--wo-bw-dir -1).
     Ohne die Vorlage auf der Seite: alles spielt einmal sofort. */
  function beobachter() {
    var W = window.Wiederkehr || function (o) { return { beobachte: function (el) { o.an(el, 1, 0); }, lass: function () {} }; };
    return W({
      an: function (el, dir, i) {
        var art = el.getAttribute('data-wo-bw-art'); if (!art) return;
        if (spaeterEigen(el)) { frei(el); return; }   /* das Werkzeug hat es inzwischen selbst in Bewegung (z. B. feder.js der Plakatwerkstatt): ihm überlassen */
        var jetzt = performance.now(), frisch = jetzt <= FRUEH || jetzt <= offen || (el._woNeu <= 4000 && jetzt - el._woNeu < 700);   /* in den ersten Sekunden frisch erschienen */
        if (!frisch && !el.hasAttribute('data-wo-bw')) return;   /* beim Öffnen schon zu sehen, nicht frisch: bleibt, wo es ist, bis es einmal draussen war */
        el.style.setProperty('--wo-bw-dir', dir);
        el.style.setProperty('--wo-bw-i', i);
        el.setAttribute('data-wo-bw', art); el.classList.add('wo-bw-da');
      },
      aus: function (el) { var art = el.getAttribute('data-wo-bw-art'); if (!art) return; el.classList.remove('wo-bw-da'); el.setAttribute('data-wo-bw', art); }   /* ganz draussen: wartet in der Ausgangslage */
    });
  }
  function draussen(el) { var r = el.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; }   /* einmal beim Markieren gemessen, nie beim Scrollen */

  function frei(el) { if (io) io.lass(el); el.removeAttribute('data-wo-bw'); el.removeAttribute('data-wo-bw-art'); el.classList.remove('wo-bw-da'); el.setAttribute('data-wo-bw-nie', ''); }
  /* Flüssig (registre-F35, reception-F48; 08.12.2026): der Beobachter sucht nur in dem, was neu dazukam (addedNodes) oder sich geändert hat, nicht mehr im ganzen
     Dokument; das eigene Hochzählen der Zahlen (data-wo-zl-laeuft) löst keine Suche aus. Verborgenes merkt er sich und sieht es beim nächsten Mal wieder an. */
  var ganz = true, neu = [], wurzeln = null, spaeter = new Set();
  function alle(sel) {
    if (!wurzeln) return document.querySelectorAll(sel);
    var o = [];
    wurzeln.forEach(function (w) { if (!w.isConnected) return; if (w.matches && w.matches(sel)) o.push(w); w.querySelectorAll(sel).forEach(function (e) { o.push(e); }); });
    spaeter.forEach(function (e) { if (!e.isConnected) { spaeter.delete(e); return; } if (e.matches(sel)) { spaeter.delete(e); o.push(e); } });
    return o;
  }
  function markiere() {
    plan = 0; wurzeln = ganz ? null : neu.splice(0); ganz = false;
    document.querySelectorAll('[data-wo-bw-art]:not(.wo-bw-da)').forEach(function (el) { if (spaeterEigen(el)) frei(el); });
    SEL.forEach(function (p) {
      alle(p[1]).forEach(function (el) {
        if (el.hasAttribute('data-wo-bw-art') || el.hasAttribute('data-wo-bw-nie')) return;
        if (p[0] === 't' && el.closest(NIE)) return;
        if (el.closest('#start:not(.bereit)')) { spaeter.add(el); return; }   /* die Startseite der Plakatwerkstatt steht erst in einem Zug da */
        if (eigeneBewegung(el)) { el.setAttribute('data-wo-bw-nie', ''); return; }
        if (p[0] === 't') { if (!el.offsetHeight) { spaeter.add(el); return; } if (window.WO_ZEILEN) WO_ZEILEN(el); }   /* verborgen: später, wenn die Ansicht offen ist */
        el.setAttribute('data-wo-bw-art', p[0]); el._woNeu = performance.now();
        if (draussen(el)) el.setAttribute('data-wo-bw', p[0]);   /* ausserhalb des Bilds: wartet in der Ausgangslage */
        (io || (io = beobachter())).beobachte(el);
      });
    });
    zahlen();
    wurzeln = null;
  }

  /* Zahlen laufen hoch: jede grosse, alleinstehende Zahl (ab 22 px, keine Jahreszahl, kein Datum, keine Uhrzeit) zählt beim Auftauchen von null auf
     ihren Wert, 1,4 s, weich auslaufend. Schreibt das Werkzeug in der Zeit einen neuen Wert, hört das Zählen sofort auf und sein Wert gilt. */
  var ZAHL = /^\s*(\d{1,3}(?:[.’'\u202f]\d{3})+|\d{1,7})(,\d{1,2})?(\s*%)?\s*$/, ZNIE = 'svg, input, textarea, [contenteditable], .wo-bl, .wo-kopf, .wo-leiste, [data-wo-zl-nie], [data-wo-bw-nie]';
  var zio = null, ZFRUEH = 4000;
  function zahlen() {
    alle('b, strong, .wo-zahl, [class*="zahl"]').forEach(function (el) {
      if (el.children.length || el.hasAttribute('data-wo-zahl')) return;
      var m = ZAHL.exec(el.textContent); if (!m) return;
      if (!m[2] && /^(19|20)\d\d$/.test(m[1])) return;
      if (el.closest(ZNIE)) return;
      el.setAttribute('data-wo-zahl', '');
      if (parseFloat(getComputedStyle(el).fontSize) < 22) return;
      if (draussen(el)) el.setAttribute('data-wo-zahl', 'wartet');   /* unter dem Rand: zählt, sobald es auftaucht */
      /* Wiederkehr (Robert 06.12.2026): zählt bei jedem Hereinkommen neu hoch; beim Öffnen schon sichtbar und nicht frisch: steht, bis es einmal draussen war */
      (zio || (zio = (window.Wiederkehr || function (o) { return { beobachte: function (x) { o.an(x, 1, 0); } }; })({
        an: function (x, dir, i) {
          var frisch = performance.now() <= ZFRUEH || performance.now() <= offen;
          if (frisch || x.getAttribute('data-wo-zahl') === 'wartet') zaehle(x, i);
        },
        aus: function (x) { x.setAttribute('data-wo-zahl', 'wartet'); }
      }))).beobachte(el);
    });
  }
  function zaehle(el, i) {
    if (el.hasAttribute('data-wo-ro-z')) return;   /* zählt schon im ersten Bild (ROLLEN) */
    var lauf = el.querySelector(':scope > .wo-zl-z > [aria-hidden]');
    var roh = lauf ? lauf.textContent : el.textContent, m = ZAHL.exec(roh); if (!m) return;
    var trenn = (m[1].match(/[.’'\u202f]/) || [''])[0], dez = m[2] ? m[2].length - 1 : 0;
    var ziel = parseFloat(m[1].split(trenn || ' ').join('') + (m[2] ? '.' + m[2].slice(1) : '')); if (!(ziel > 0)) return;
    var vor = roh.slice(0, roh.indexOf(m[1])), nach = roh.slice(roh.indexOf(m[1]) + m[1].length + (m[2] || '').length);
    function form(v) {
      var t = v.toFixed(dez).split('.'), g = t[0];
      if (trenn) g = g.replace(/\B(?=(\d{3})+(?!\d))/g, trenn);
      return vor + g + (dez ? ',' + t[1] : '') + nach;
    }
    var hut = document.createElement('span'), zw = document.createElement('span'), z = document.createElement('span');
    hut.className = 'wo-zl-z'; zw.setAttribute('aria-hidden', 'true'); zw.textContent = roh; z.textContent = form(0);
    hut.appendChild(zw); hut.appendChild(z); el.textContent = ''; el.appendChild(hut); el.setAttribute('data-wo-zl-laeuft', '');
    var t0 = performance.now() + i * 55, D = 850;
    (function schritt(jetzt) {
      if (!z.isConnected) { if (!el.querySelector('.wo-zl-z')) el.removeAttribute('data-wo-zl-laeuft'); return; }   /* das Werkzeug hat neu geschrieben: sein Wert gilt */
      var x = Math.min(1, Math.max(0, (jetzt - t0) / D));
      if (x < 1) { z.textContent = form(ziel * (1 - Math.pow(1 - x, 4))); requestAnimationFrame(schritt); }
      else { el.textContent = roh; el.removeAttribute('data-wo-zl-laeuft'); }
    })(performance.now());
  }

  function plane(rs) {
    if (rs) {
      var zaehlt = false;
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i], t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!t || t.closest('[data-wo-zl-laeuft]')) continue;   /* eigenes Hochzählen: nichts Neues */
        if (r.type === 'childList') {
          for (var j = 0; j < r.addedNodes.length; j++) { var x = r.addedNodes[j]; if (x.nodeType === 1) { neu.push(x); zaehlt = true; } else if (x.nodeType === 3) { neu.push(t); zaehlt = true; } }
        } else { neu.push(t); zaehlt = true; }
      }
      if (!zaehlt) return;
    } else ganz = true;
    if (!plan) plan = requestAnimationFrame(markiere);
  }

  function los() {
    var st = document.createElement('style'); st.id = 'wo-bewegung'; st.textContent = CSS; document.head.appendChild(st);
    markiere();
    new MutationObserver(plane).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-fd', 'data-r', 'data-sw'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
