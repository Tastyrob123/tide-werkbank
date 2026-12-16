/* Menus & price lists · KINILAW — Hintergrund einmal weichgezeichnet (Oberchat 06.12.2026: Ankunft aus einem anderen Werkzeug lief 150–1100 ms mit 30 statt 60 Bildern).
   Gemessen: Die Zeit ging ins Zeichnen des Hintergrunds. Das Foto hinter allem trägt im Look «Glas» filter: blur(22px) saturate(1.1) brightness(.5) (look/vorlage.css .t-glas .bg).
   Im Seitenübergang der gemeinsamen Schicht wird die Seite in jedem Bild neu abgelichtet, und der Browser zeichnet die Unschärfe über das ganze Fenster jedes Mal neu
   (ohne den Filter: 0 statt 24 lange Bilder). Darum wird dieselbe Unschärfe hier einmal gerechnet und als fertiges Bild eingesetzt; der Filter entfällt nur dann.
   Gleiches Aussehen: dieselbe Fläche (Fenster + 60 px je Seite), dasselbe Foto in cover und mittig, Gauss-Unschärfe 22 px (drei Kastenläufe), dann saturate(1.1) und
   brightness(.5) wie die CSS-Filter (sRGB). Gerechnet wird auf einem Viertel der Grösse (die Unschärfe lässt nichts Feineres als 20 px übrig), weich hochgezogen.
   Canvas-Filter gibt es in WebKit nicht, darum rechnet das Skript selbst (wenige Millisekunden). Geht etwas schief, bleibt der CSS-Filter. Neu bei jeder Fenstergrösse. */
(function () {
  'use strict';
  var bg = document.querySelector('body.t-glas > .bg'); if (!bg) return;
  var F = 4, SIGMA = 22, RAND = 60, url = null, laeuft = 0;
  function quelle() { var m = /url\(["']?([^"')]+)["']?\)/.exec(bg.style.backgroundImage || getComputedStyle(bg).backgroundImage || ''); return m && m[1]; }
  function kaesten(s, n) { var w = Math.floor(Math.sqrt(12 * s * s / n + 1)); if (w % 2 === 0) w--; var m = Math.round((12 * s * s - n * w * w - 4 * n * w - 3 * n) / (-4 * w - 4)), r = []; for (var i = 0; i < n; i++) r.push(i < m ? w : w + 2); return r; }
  /* ein Kastenlauf waagrecht bzw. senkrecht; ausserhalb der Fläche ist alles durchsichtig (wie der CSS-Filter am Rand des Elements) */
  function kastenX(a, b, w, h, r) {
    var i, j, k, x, n = 2 * r + 1;
    for (j = 0; j < h; j++) for (k = 0; k < 4; k++) { var s = 0, o = j * w * 4 + k; for (x = -r; x <= r; x++) if (x >= 0 && x < w) s += a[o + x * 4];
      for (i = 0; i < w; i++) { b[o + i * 4] = s / n; var ein = i + r + 1, aus = i - r; if (ein < w) s += a[o + ein * 4]; if (aus >= 0) s -= a[o + aus * 4]; } }
  }
  function kastenY(a, b, w, h, r) {
    var i, j, k, x, n = 2 * r + 1;
    for (i = 0; i < w; i++) for (k = 0; k < 4; k++) { var t = 0, p = i * 4 + k; for (x = -r; x <= r; x++) if (x >= 0 && x < h) t += b[p + x * w * 4];
      for (j = 0; j < h; j++) { a[p + j * w * 4] = t / n; var e2 = j + r + 1, a2 = j - r; if (e2 < h) t += b[p + e2 * w * 4]; if (a2 >= 0) t -= b[p + a2 * w * 4]; } }
  }
  /* maison-F50 (Ankunft in Menus, 09.12.2026): das Backen lief als eine Aufgabe von 127 ms (vierfach gedrosselt) mitten in der Ankunft. Jetzt in Schritten, je einer
     eigenen Aufgabe: Foto entschlüsseln (decode, ausserhalb der Seite), Zeichnen und Vormultiplizieren, je Kastenlauf waagrecht und senkrecht, Farben. Gleiche Rechnung. */
  function pause(v) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, 0); }); }
  function backen(im, SIG, S, HELL) {
    var W = innerWidth + 2 * RAND, H = innerHeight + 2 * RAND, w = Math.max(8, Math.round(W / F)), h = Math.max(8, Math.round(H / F));
    var c, x, d, a, b, s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s, klein = null;
    /* das Verkleinern des Fotos (1800 px auf ein Viertel) war allein 75 ms gedrosselt: der Browser verkleinert es ausserhalb der Seite (createImageBitmap, gleiche Güte «high»);
       kann er das nicht, zeichnet die Seite es selbst wie bisher */
    var kette = Promise.resolve(im.decode ? im.decode().catch(function () {}) : 0).then(function () {
      if (!window.createImageBitmap || !window.fetch) return null;
      /* aus der Datei (Blob) entschlüsselt und verkleinert der Browser ausserhalb der Seite; aus dem <img> täte er es mitten in der Seite */
      return fetch(im.src).then(function (r) { return r.ok ? r.blob() : null; }).then(function (bl) {
        return bl ? createImageBitmap(bl, { resizeWidth: Math.max(1, Math.round(dw)), resizeHeight: Math.max(1, Math.round(dh)), resizeQuality: 'high' }) : null;
      }).catch(function () { return null; });
    }).then(function (bm) {
      klein = bm && bm.width === Math.max(1, Math.round(dw)) ? bm : null;
      return pause();
    }).then(function () {
      c = document.createElement('canvas'); c.width = w; c.height = h; x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      if (klein) { x.drawImage(klein, (w - klein.width) / 2, (h - klein.height) / 2); if (klein.close) klein.close(); }
      else x.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }).then(pause).then(function () {
      d = x.getImageData(0, 0, w, h); a = new Float32Array(d.data); b = new Float32Array(a.length);
      for (var q = 0; q < a.length; q += 4) { var al = a[q + 3] / 255; a[q] *= al; a[q + 1] *= al; a[q + 2] *= al; }   /* vormultipliziert, damit der durchsichtige Rand nicht dunkel färbt */
    });
    kaesten(SIG / F, 3).forEach(function (bw) {
      var r = (bw - 1) / 2;
      kette = kette.then(pause).then(function () { kastenX(a, b, w, h, r); }).then(pause).then(function () { kastenY(a, b, w, h, r); });
    });
    return kette.then(pause).then(function () {
      var o = d.data;
      for (var q = 0; q < a.length; q += 4) {
        var A = a[q + 3], R = A ? a[q] / (A / 255) : 0, G = A ? a[q + 1] / (A / 255) : 0, B = A ? a[q + 2] / (A / 255) : 0;
        var r2 = (0.213 + 0.787 * S) * R + (0.715 - 0.715 * S) * G + (0.072 - 0.072 * S) * B,
            g2 = (0.213 - 0.213 * S) * R + (0.715 + 0.285 * S) * G + (0.072 - 0.072 * S) * B,
            b2 = (0.213 - 0.213 * S) * R + (0.715 - 0.715 * S) * G + (0.072 + 0.928 * S) * B;
        o[q] = r2 * HELL; o[q + 1] = g2 * HELL; o[q + 2] = b2 * HELL; o[q + 3] = A;
      }
      x.putImageData(d, 0, 0);
      return new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    });
  }
  function los() {
    var src = quelle(); if (!src) return; var mein = ++laeuft, im = new Image();
    im.onload = function () {
      try { backen(im, SIGMA, 1.1, 0.5).then(function (blob) { if (mein !== laeuft || !blob) return; var neu = URL.createObjectURL(blob), alt = url; url = neu;
        bg.style.setProperty('--cg-grund', 'url("' + neu + '")'); bg.classList.add('cg-gebacken'); if (alt) setTimeout(function () { URL.revokeObjectURL(alt); }, 1000); glas(im, mein); }).catch(function () { bg.classList.remove('cg-gebacken'); }); } catch (e) { bg.classList.remove('cg-gebacken'); }
    };
    im.src = src;
  }
  /* carte-F03 (Flüssigkeit, 07.12.2026): das Glas der Tafeln (backdrop-filter: blur(30px) saturate(1.35) über dem Grund) kostete beim Scrollen jedes Bild neu
     (gemessen: ohne das Glas 0 statt 77 Bilder über 50 ms). Hinter einer Tafel im Fluss liegt nur der feste Grund, darum wird dasselbe Glas hier einmal gerechnet:
     Unschärfe 22 px und dann 30 px ergibt eine Gauss-Unschärfe von √(22² + 30²) ≈ 37 px, saturate(1.1) und dann saturate(1.35) ergibt saturate(1.485), brightness(.5) bleibt.
     Das Bild liegt mit background-attachment: fixed genau über dem Grund (gleiche Fläche wie .bg samt scale(1.05)), darüber der Verlauf von body::before und der Verlauf
     der Tafel (look/carte-look.css, Klasse cg-glas). Schwebende Leisten über Inhalt (#leiste) behalten das echte Glas. Nur mit Maus (Telefone kennen fixed nicht). */
  var gurl = null;
  function glas(im, mein) {
    if (!matchMedia('(pointer: fine)').matches) return;
    /* carte-F61: in Safari/WebKit zeichnet das vorgerechnete Glas (background-attachment fixed in der scrollenden Liste) beim Scrollen einen hellen Streifen
       unten in der Tafel; dort bleibt die Unschärfe des Browsers wie vorher */
    if (/Apple/.test(navigator.vendor || '')) return;
    backen(im, Math.sqrt(SIGMA * SIGMA + 30 * 30), 1.1 * 1.35, 0.5).then(function (blob) {
      if (mein !== laeuft || !blob) return; var neu = URL.createObjectURL(blob), alt = gurl; gurl = neu;
      var r = bg.getBoundingClientRect(), st = document.body.style;
      st.setProperty('--cg-glas', 'url("' + neu + '")'); st.setProperty('--cg-glas-s', r.width.toFixed(1) + 'px ' + r.height.toFixed(1) + 'px');
      st.setProperty('--cg-glas-p', r.left.toFixed(1) + 'px ' + r.top.toFixed(1) + 'px'); document.body.classList.add('cg-glas');
      if (alt) setTimeout(function () { URL.revokeObjectURL(alt); }, 1000);
    }).catch(function () { document.body.classList.remove('cg-glas'); });
  }
  var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(los, 150); });
  los();
})();
