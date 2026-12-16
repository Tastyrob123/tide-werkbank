/* Goldtropfen · eine Fassung für alle neun Werkzeuge (07.12.2026: Visitors mit senkrechter Leiste und .nl-da, dazu Edit website: wieder sichtbare Leiste fliesst weiter) ·
   der goldene Knopf fliesst als zähe Goldmasse von Knopf zu Knopf (Robert 05.12.2026: «so richtig elegant überfließen …
   diese schwarze Masse, wenn die sich so bewegt … dass sich das so richtig über das andere einnimmt»). Vorlage für alle neun Werkzeuge.
   Aufruf: goldTropfen(leiste, auswahlSelektor[, schluessel])
     leiste           Element mit den Knöpfen (position:relative), z. B. document.querySelector('nav.reiter')
     auswahlSelektor  der gewählte Knopf darin, z. B. 'button.an'
     schluessel       freiwillig: Name der Leiste, wenn das Werkzeug die Leiste bei jedem Wechsel neu zeichnet (neues Element). Die neue Leiste
                      übernimmt dann Lage und Flug der alten und fliesst von dort weiter.
   Der Knopf ist ein <span class="nl-knopf"> als erstes Kind der Leiste; Gold, Kreuzschraffur und Schatten kommen aus dem CSS (Ruhezustand unverändert).
   Bewegung: aus dem alten Knopf wächst ein zäher Strang zum neuen Knopf, sein Kopf legt sich über ihn und füllt ihn von der Seite her aus;
   der alte Knopf läuft in den Strang nach, bis alles im neuen Knopf sitzt. Die Masse hängt immer zusammen: der Strang ist eine glatte Form, in der Mitte
   weich eingeschnürt, je länger, desto dünner (wie zäher Sirup, ohne harte Kante). Die Form setzt sich aus festen Stücken zusammen, die je Bild
   nur verschoben und gestreckt werden (sticker-F69), Gold und Schraffur liegen darin und bleiben scharf. 640 ms (Robert 05.12.2026: «zu langsam, vorher war es besser», dann «noch ein kleines bisschen schneller»), gleichmässig an- und auslaufend
   (Kosinus), ohne Federn, ohne Überschwingen. Ein neuer Klick fliesst aus der jetzigen Lage und mit der jetzigen Geschwindigkeit weiter.
   Leisten auf zwei Zeilen: der Strang läuft schräg zur anderen Zeile. Bewegung reduziert: der Knopf springt.
   Mehrfacher Aufruf auf derselben Leiste ist erlaubt: er misst nur neu.
   Senkrechte Listen (Seitenleiste, Robert 05.12.2026: «Der soll genauso wie die anderen auch weitergehen»): vierter Wert { senkrecht: true }.
   Dieselbe Masse, nur um 90° gedreht: der Strang läuft von oben nach unten oder zurück. Gleitet der Ziel-Knopf während des Flugs (ein Untermenü klappt
   auf oder zu), folgt die Masse seiner jetzigen Lage und kommt dort an, wo er stehen bleibt.
   Schrift immer lesbar (Robert 05.12.2026): Jeder Knopf, über dessen Mitte gerade Gold liegt, trägt die Klasse .nl-da (der neue, sobald die Spitze seine Mitte
   erreicht; der alte, bis das Ende seine Mitte verlässt). Das CSS macht die Schrift dunkel nur mit .nl-da, so steht nie dunkle Schrift auf dunklem Grund
   und nie helle auf Gold.
   Flüssig (Prüfung 07.12.2026, bureau-F09, registre-F18, reception-F48/F53, maison-F13; 08.12.2026): Während des Flugs liegt der Knopf einmal über der ganzen
   Leiste; je Bild ändern sich nur clip-path und Lage und Grösse des Golds im Hintergrund (Malen, kein Layout). Der Zielknopf wird nicht mehr in jedem Bild
   gemessen: ResizeObserver auf Leiste und Einträge meldet, wenn er gleitet. Die eigenen .nl-da-Wechsel lösen keine neue Messung aus. Wird ein Knopf
   während des Flugs golden, wechselt seine Schrift ohne Übergang (laufende mk-schrift-Animation und Farbübergänge werden beendet). */
(function () {
  'use strict';
  if (window.goldTropfen) return;
  var ruhig = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var DAUER = 640, KOPF0 = 0.62;
  /* Zeitfenster je Grösse (Anteil der Dauer): Kopf vorne (hl), Kopf Länge (hw, der Tropfen bleibt kompakt und füllt den neuen Knopf erst am Ende von der Seite her aus), Kopf Mitte senkrecht (hy), Kopf Höhe (hh),
     Rest hinten (tt), Rest vorne (tf), Rest Mitte senkrecht (ty), Rest Höhe (th) */
  var FE = { hl: [0, 0.72], hw: [0.4, 1], hy: [0, 0.72], hh: [0.16, 0.74], tt: [0.3, 1], tf: [0.12, 0.94], ty: [0.3, 1], th: [0, 1] };
  var GR = ['hl', 'hw', 'hy', 'hh', 'tt', 'tf', 'ty', 'th'];
  var aktiv = [], bild = 0, vorher = 0, ERBE = {};
  /* Im Flug ist jede Abschrift des Werkzeugs im Knopf verborgen, auch eine, die das Werkzeug mitten im Flug neu hineinlegt (Edit website zeichnet beim Wechsel neu;
     sie stand sonst ein Bild lang über der ganzen Leiste, alle Reiter doppelt) */
  try { var st = document.createElement('style'); st.textContent = '.nl-knopf.nl-fliegt>:not(.nl-teile):not(.nl-kopie){visibility:hidden!important}'
      /* Brand editor: dort liegen die Reiter über dem Gold, ihr dunkler Schriftschatten machte die Schrift auf dem Gold unscharf; im Flug ohne Schatten */
      + '.nl-fliegt:not(.nl-knopf)>*,.nl-fliegt:not(.nl-knopf)>li>*{text-shadow:none!important}'; (document.head || document.documentElement).appendChild(st); } catch (x) {}

  function E(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * x); }
  function phi(s) { return s >= 1 ? 0 : s <= 0 ? 0 : s * (1 - s) * (1 - s); }   // trägt die Geschwindigkeit beim Abflug weich aus (Hermite)
  function wert(f, k, s) { var w = FE[k]; return f.a[k] + f.v[k] * (DAUER / 1000) * phi(s) + (f.z[k] - f.a[k]) * E((s - w[0]) / (w[1] - w[0])); }
  function werte(f, s) { var o = {}; GR.forEach(function (k) { o[k] = wert(f, k, s); }); return o; }
  function tempo(f, s) {   // px je Sekunde
    var o = {}, e = 0.004; GR.forEach(function (k) { o[k] = s >= 1 ? 0 : (wert(f, k, s + e) - wert(f, k, Math.max(0, s - e))) / ((s + e - Math.max(0, s - e)) * DAUER / 1000); }); return o;
  }

  /* Lage im Raum der Bewegung: waagrecht l/r entlang, t/u quer; senkrecht gedreht (l/r = oben/unten, t/u = links/rechts) */
  function mass(b, v) { var x = b.offsetLeft, y = b.offsetTop, w = b.offsetWidth, h = b.offsetHeight; return v ? { l: y, r: y + h, t: x, u: x + w } : { l: x, r: x + w, t: y, u: y + h }; }
  function gleich(a, b) { return a && b && a.l === b.l && a.r === b.r && a.t === b.t && a.u === b.u; }

  /* Ruhelage als Ausgang eines Flugs: der Rest ist der ganze Knopf, der Kopf ein kleiner Tropfen innen am vorderen Ende (unsichtbar) */
  function ausRuhe(z, d) {
    var h = z.u - z.t, hh = h * KOPF0, lead = d > 0 ? z.r : z.l, cy = (z.t + z.u) / 2;
    return { hl: lead, hw: Math.min(hh, z.r - z.l), hy: cy, hh: hh, tt: d > 0 ? z.l : z.r, tf: lead, ty: cy, th: h };   // Kopf nie länger als der Knopf (senkrecht: Eintrag flach und breit)
  }
  function ziel(z, d) {
    var h = z.u - z.t, cy = (z.t + z.u) / 2, tt = d > 0 ? z.l : z.r;
    return { hl: d > 0 ? z.r : z.l, hw: z.r - z.l, hy: cy, hh: h, tt: tt, tf: tt + d * Math.min(h, z.r - z.l), ty: cy, th: h };
  }
  /* Richtung kehrt: Kopf und Rest tauschen (über die Kanten, gilt für Lage und Geschwindigkeit, beides linear) */
  function tausch(o, d0, d1) {
    var hb = o.hl - d0 * o.hw;
    return { hl: o.tt, hw: d1 * (o.tt - o.tf), hy: o.ty, hh: o.th, tt: o.hl, tf: hb, ty: o.hy, th: o.hh };
  }

  function rechteck(a, b, cy, h, mL) {
    var x0 = Math.min(a, b), x1 = Math.max(a, b); h = Math.max(0.5, h);
    if (x1 - x0 < Math.min(h, mL)) { var m = (x0 + x1) / 2, q = Math.min(h, mL); x0 = m - q / 2; x1 = m + q / 2; }
    return { x0: x0, x1: x1, y0: cy - h / 2, y1: cy + h / 2 };
  }

  /* sticker-F69 (09.12.2026): Im Flug ändern sich nur noch transform und opacity, kein clip-path mehr. Die Masse besteht aus festen Stücken, die nur
     verschoben und gestreckt werden: jedes abgerundete Rechteck (Kopf, Rest) aus zwei Rechtecken und vier Kreisen in den Ecken (genau dieselbe Form),
     der Strang aus 32 Ellipsen entlang der Achse (Abweichung zum früheren Umriss unter 1,5 px). Jedes Stück schneidet mit overflow:hidden eine Goldfläche zu,
     die über der ganzen Masse liegt (gleicher Verlauf, gleiche Schraffur, gleich gestreckt wie bisher über das Rechteck um die Masse). Form, Zeitablauf
     und Gold bleiben wie vorher. */
  var STRANG = 32, E100 = 100;
  function teile(s, k) {
    var w = document.createElement('span'); w.className = 'nl-teile'; w.setAttribute('aria-hidden', 'true');
    /* overflow, Grösse und Lage mit !important: Seitenregeln für span in einer Leiste (Sticker editor: overflow:hidden) schnitten sonst alle Stücke weg, WebKit malte im Flug kein Gold */
    w.style.cssText = 'position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;overflow:visible!important;padding:0!important;margin:0!important;border:0!important;pointer-events:none;display:none';
    var stuecke = [];
    function stueck(rund) {
      var a = document.createElement('span'), g = document.createElement('span');
      a.style.cssText = 'position:absolute!important;left:0!important;top:0!important;width:' + E100 + 'px!important;height:' + E100 + 'px!important;overflow:hidden!important;padding:0!important;margin:0!important;border:0!important;transform-origin:0 0;opacity:0;border-radius:' + (rund ? '50%' : '0') + '!important';
      g.style.cssText = 'position:absolute!important;left:0!important;top:0!important;width:' + E100 + 'px!important;height:' + E100 + 'px!important;padding:0!important;margin:0!important;border:0!important;transform-origin:0 0;background-size:100% 100%!important;background-repeat:no-repeat!important';
      a.appendChild(g); w.appendChild(a); var t = { a: a, g: g, an: false }; stuecke.push(t); return t;
    }
    var q = { w: w, rect: [], kreis: [], ell: [], alle: stuecke };
    for (var i = 0; i < 4; i++) q.rect.push(stueck(false));
    for (i = 0; i < 8; i++) q.kreis.push(stueck(true));
    for (i = 0; i < STRANG; i++) q.ell.push(stueck(true));
    k.insertBefore(w, k.firstChild);   // unter der Abschrift der Werkzeuge (Brand book: li-zs lag vorher unter dem Gold)
    return q;
  }
  function mal(A, B) { return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]]; }
  function umk(M) { var d = M[0] * M[3] - M[1] * M[2]; return [M[3] / d, -M[1] / d, -M[2] / d, M[0] / d, (M[2] * M[5] - M[3] * M[4]) / d, (M[1] * M[4] - M[0] * M[5]) / d]; }
  function mx(M) { return 'matrix(' + M.map(function (n) { return Math.round(n * 10000) / 10000; }).join(',') + ')'; }
  function setzeStueck(t, M, G) {
    if (!M || !(Math.abs(M[0] * M[3] - M[1] * M[2]) > 1e-6)) { if (t.an) { t.a.style.opacity = '0'; t.an = false; } return; }
    t.a.style.transform = mx(M); t.g.style.transform = mx(mal(umk(M), G));
    if (!t.an) { t.a.style.opacity = '1'; t.an = true; }
  }

  /* einmal je Flug: der Knopf deckt die ganze Leiste (feste Grösse), sein eigenes Gold ruht, die Stücke tragen es */
  function rahmen(s) {
    var L = s.leiste, k = s.k.style;
    if (!s.teile) s.teile = teile(s, s.k);
    var cs = getComputedStyle(s.k), w = s.teile.w.style;
    if (!s.gold || k.backgroundImage !== 'none') s.gold = { bild: cs.backgroundImage, farbe: cs.backgroundColor };
    s.teile.alle.forEach(function (t) { t.g.style.backgroundImage = s.gold.bild; t.g.style.backgroundColor = s.gold.farbe; });
    w.left = -(parseFloat(cs.borderLeftWidth) || 0) + 'px'; w.top = -(parseFloat(cs.borderTopWidth) || 0) + 'px'; w.display = '';
    k.transform = 'translate3d(0px,0px,0)'; k.width = Math.max(L.scrollWidth, L.offsetWidth) + 'px'; k.height = Math.max(L.scrollHeight, L.offsetHeight) + 'px';
    k.borderRadius = '0'; k.backgroundImage = 'none'; k.backgroundColor = 'transparent'; k.borderColor = 'transparent'; k.boxShadow = 'none'; s.rahmen = true; s.k.classList.add('nl-fliegt'); L.classList.add('nl-fliegt');
    /* Robert 09./10.12.2026 (Safari 23:11 «andere Reiter fast unsichtbar», Chrome 00:19 «verschwommen, doppelt»): Werkzeuge legen eine dunkle Abschrift der Beschriftung
       in den Knopf (Gold trägt seine Schrift). Seit sticker-F69 schneidet kein clip-path mehr den Knopf zu; im Flug deckt er die ganze Leiste, die Abschrift lag
       darum über allen Reitern. Sie wird jetzt im Flug auf die Form der Masse zugeschnitten, wie vorher; Gold und Ablauf bleiben. */
    s.fremdRand = [parseFloat(cs.borderLeftWidth) || 0, parseFloat(cs.borderTopWidth) || 0]; fremdNeu(s);
  }
  function fremdNeu(s) {   // legt ein Werkzeug die Abschrift erst nach dem Aufruf in den Knopf, wird sie beim nächsten Bild gefunden
    var r = s.fremdRand || [0, 0];
    s.fremd = [].filter.call(s.k.children, function (c) { return c !== s.teile.w && c !== s.kopie; }).map(function (c) { return { e: c, x: r[0] + c.offsetLeft, y: r[1] + c.offsetTop }; });
  }
  function zeichne(s) {
    if (!s.rahmen) rahmen(s);
    else if (!s.fremd || s.k.childElementCount !== s.fremd.length + 1 + (s.kopie ? 1 : 0)) fremdNeu(s);
    if (s.k.firstChild !== s.teile.w) s.k.insertBefore(s.teile.w, s.k.firstChild);
    var o = s.o, d = s.d, R = s.R, v = s.v, mL = v && s.z ? s.z.r - s.z.l : Infinity, q = s.teile;
    var H = rechteck(o.hl, o.hl - d * o.hw, o.hy, o.hh, mL), T = rechteck(o.tt, o.tf, o.ty, o.th, mL);
    var x0 = Math.floor(Math.min(H.x0, T.x0)), y0 = Math.floor(Math.min(H.y0, T.y0)), x1 = Math.ceil(Math.max(H.x1, T.x1)), y1 = Math.ceil(Math.max(H.y1, T.y1));
    /* Gold über dem Rechteck um die Masse (wie bisher background-size/-position), in Lage der Leiste */
    var G = v ? [(y1 - y0) / E100, 0, 0, (x1 - x0) / E100, y0, x0] : [(x1 - x0) / E100, 0, 0, (y1 - y0) / E100, x0, y0];
    /* Rechteck und Kreis im Raum der Bewegung; senkrecht werden x und y getauscht */
    function rect(t, x, y, w, h) { if (w <= 0.01 || h <= 0.01) return setzeStueck(t, null); setzeStueck(t, v ? [h / E100, 0, 0, w / E100, y, x] : [w / E100, 0, 0, h / E100, x, y], G); }
    function kreis(t, cx, cy, r) { if (r <= 0.01) return setzeStueck(t, null); var f = 2 * r / E100; setzeStueck(t, v ? [f, 0, 0, f, cy - r, cx - r] : [f, 0, 0, f, cx - r, cy - r], G); }
    function rund(Q, n) {   // abgerundetes Rechteck = zwei Rechtecke + vier Kreise
      var w = Q.x1 - Q.x0, h = Q.y1 - Q.y0, r = Math.min(R, h / 2, w / 2);
      rect(q.rect[2 * n], Q.x0 + r, Q.y0, w - 2 * r, h); rect(q.rect[2 * n + 1], Q.x0, Q.y0 + r, w, h - 2 * r);
      kreis(q.kreis[4 * n], Q.x0 + r, Q.y0 + r, r); kreis(q.kreis[4 * n + 1], Q.x1 - r, Q.y0 + r, r);
      kreis(q.kreis[4 * n + 2], Q.x0 + r, Q.y1 - r, r); kreis(q.kreis[4 * n + 3], Q.x1 - r, Q.y1 - r, r);
    }
    rund(T, 0); rund(H, 1);
    /* Strang vom vorderen Ende des Rests zum hinteren Ende des Kopfs: in der Mitte dünner, je länger, desto dünner (Sirup), Umriss wie bisher */
    var rt = Math.min((T.y1 - T.y0) / 2, (T.x1 - T.x0) / 2), rh = Math.min((H.y1 - H.y0) / 2, (H.x1 - H.x0) / 2);
    var px = (d > 0 ? T.x1 : T.x0) - d * rt, py = o.ty, qx = (d > 0 ? H.x0 : H.x1) + d * rh, qy = o.hy;
    var len = Math.sqrt((qx - px) * (qx - px) + (qy - py) * (qy - py)), i;
    var oben = [], unten = [];
    if (len > 0.5) {
      var wt = v ? (T.y1 - T.y0) / 2 * 0.94 : rt, wh = v ? (H.y1 - H.y0) / 2 * 0.94 : rh;
      var hm = Math.max(rt, rh) * 2, zieh = Math.min(0.72, 0.8 * len / (len + 1.8 * hm)), ax = (qx - px) / len, ay = (qy - py) / len, nx = ay, ny = -ax;
      var N = STRANG - 1, ab = len / N;
      for (i = 0; i <= N; i++) {
        var u = i / N, sn = Math.sin(Math.PI * u), b = (wt + (wh - wt) * u) * (1 - zieh * sn * sn), cx = px + (qx - px) * u, cy = py + (qy - py) * u;
        oben.push([cx + b * nx, cy + b * ny]); unten.push([cx - b * nx, cy - b * ny]);
        var a = Math.min(3 * ab, rt + i * ab, rh + (N - i) * ab);   // Enden bleiben im Rest und im Kopf
        if (a <= 0.01 || b <= 0.01) { setzeStueck(q.ell[i], null); continue; }
        var M = [2 * a / E100 * ax, 2 * a / E100 * ay, 2 * b / E100 * nx, 2 * b / E100 * ny, cx - a * ax - b * nx, cy - a * ay - b * ny];
        if (v) M = [M[1], M[0], M[3], M[2], M[5], M[4]];
        setzeStueck(q.ell[i], M, G);
      }
    } else for (i = 0; i < STRANG; i++) setzeStueck(q.ell[i], null);
    schrift(s, H, T, len > 0.5 ? oben : null, len > 0.5 ? unten : null);
  }
  /* Robert 10.12.2026, 01:43 (Safari, Edit website: «wie die Schriften da aussehen, wenn ich wechsle»): die dunkle Abschrift der Werkzeuge schnitt Buchstaben an
     der Goldkante durch (halb dunkel, halb hell). Im Flug ist sie verborgen. Über dem Gold liegt stattdessen eine Abschrift aller Reiter in ihrer normalen Farbe
     (kopie()), auf die Form der Masse zugeschnitten: sie deckt sich genau mit der Schrift daneben, jeder Buchstabe bleibt ganz und in einer Farbe.
     Gold, Reiter und Bewegung bleiben, wie sie sind. Erst wenn das Gold ruht, wird der neue Reiter auf einmal dunkel. */
  function schrift(s, H, T, ob, un) {
    if (s.fremd) s.fremd.forEach(function (f) { if (f.e.style.visibility !== 'hidden') f.e.style.visibility = 'hidden'; });
    if (!s.kopie) return;
    schnitt(s, [{ e: s.kopie, x: 0, y: 0 }], H, T, ob, un);
    /* die Abschrift erscheint, sobald sie zugeschnitten ist; im selben Schritt wechseln die Reiter auf ihre normale Farbe */
    if (s.kopie.__bild === undefined) s.kopie.__bild = BILDNR;
    if (s.kopie.__bild >= 0 && BILDNR >= s.kopie.__bild) { s.kopie.__bild = -1; s.kopie.style.opacity = ''; (s.mitten ? s.mitten.eigen : []).forEach(function (e) { if (e.classList.contains('nl-da')) { e.classList.remove('nl-da'); sofort(e); } }); }
  }
  function stil(a, b) {   // berechnete Gestalt eines Reiters auf seine Abschrift übertragen (die Regeln des Werkzeugs greifen im Knopf nicht)
    var cs = getComputedStyle(a), i;
    for (i = 0; i < cs.length; i++) b.style.setProperty(cs[i], cs.getPropertyValue(cs[i]));
    for (i = 0; i < a.children.length && i < b.children.length; i++) stil(a.children[i], b.children[i]);
  }
  /* Der neue Reiter trägt beim Klick schon die dunkle Schrift des Werkzeugs (Menus «Kitchen», Brand editor «Photos»: dunkel auf dunklem Grund, unsichtbar bis das Gold kam).
     Im Flug trägt er die Farbe eines gewöhnlichen Reiters; am Ziel wechselt er auf einmal auf dunkel. */
  function faerben(s, eigen) {
    var b = s.b; if (!b || s.farbe) return;
    var ref = null; eigen.forEach(function (e) { if (!ref && e !== b && e.isConnected && e.offsetWidth && !e.classList.contains('nl-da') && getComputedStyle(e).position !== 'absolute') ref = e; });
    if (!ref) return;
    var rc = getComputedStyle(ref), bc = getComputedStyle(b).color, F = ['color', '-webkit-text-fill-color'], wert = [rc.color, rc.webkitTextFillColor || rc.color];
    s.farbe = [];
    [b].concat([].slice.call(b.querySelectorAll('*'))).forEach(function (x) {
      if (x !== b && (!x.style || getComputedStyle(x).color !== bc)) return;   // Stücke mit eigener Farbe (Zahlen in Kreisen) bleiben
      s.farbe.push([x, F.map(function (f) { return [x.style.getPropertyValue(f), x.style.getPropertyPriority(f)]; })]);
      F.forEach(function (f, i) { x.style.setProperty(f, wert[i], 'important'); });
    });
    sofort(b);
  }
  function entfaerben(s) {
    if (!s.farbe) return;
    s.farbe.forEach(function (x) { ['color', '-webkit-text-fill-color'].forEach(function (f, i) { if (x[1][i][0]) x[0].style.setProperty(f, x[1][i][0], x[1][i][1]); else x[0].style.removeProperty(f); }); });
    s.farbe = null;
  }
  function kopie(s, eigen) {
    if (s.kopie || !s.teile) return;
    faerben(s, eigen);
    var r = s.fremdRand || [0, 0], c = document.createElement('div');
    c.className = 'nl-kopie'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'opacity:0;position:absolute;left:' + (-r[0]) + 'px;top:' + (-r[1]) + 'px;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:1';
    /* Liegen die Reiter des Werkzeugs schon über dem Gold (Print & feed, Brand editor), braucht es keine Abschrift: sie lag sonst doppelt über der Schrift und
       zeigte die Flächen der Kacheln auf dem Gold. Geprüft wird an einem gewöhnlichen Reiter, was zuoberst liegt. */
    var drueber = false, pe = s.k.style.pointerEvents, gepr = 0; s.k.style.pointerEvents = 'auto';
    eigen.some(function (e) {
      if (e === s.b || !e.isConnected || !e.offsetWidth || getComputedStyle(e).position === 'absolute' || gepr > 4) return false;
      gepr++;
      var tx = e, w = [].slice.call(e.querySelectorAll('*')).filter(function (x) { return x.childNodes.length && [].some.call(x.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }); })[0]; if (w) tx = w;
      var q = tx.getBoundingClientRect(), hits = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2) || [];
      var ik = hits.indexOf(s.k), ib = -1; for (var h = 0; h < hits.length; h++) if (e.contains(hits[h])) { ib = h; break; }
      if (ib < 0 || ik < 0) return false;   // Punkt verdeckt oder ausserhalb: nächsten Reiter prüfen
      drueber = ib < ik; return true;
    });
    s.k.style.pointerEvents = pe;
    if (!drueber) eigen.forEach(function (e) {
      if (!e.isConnected || !e.offsetWidth) return; var p = getComputedStyle(e).position; if (p === 'absolute' || p === 'fixed') return;
      var war = e.classList.contains('nl-da'); if (war) { e.classList.remove('nl-da'); sofort(e); }   // Farbe ohne Gold lesen, im selben Schritt zurück
      var n = e.cloneNode(true); stil(e, n); if (war) { e.classList.add('nl-da'); sofort(e); } [n].concat([].slice.call(n.querySelectorAll('*'))).forEach(function (x) { x.removeAttribute('id'); x.removeAttribute('class'); });   // ohne Klassen: keine ::before/::after-Flächen des Werkzeugs über dem Gold
      var q = n.style; q.position = 'absolute'; q.left = e.offsetLeft + 'px'; q.top = e.offsetTop + 'px'; q.width = e.offsetWidth + 'px'; q.height = e.offsetHeight + 'px';
      q.boxSizing = 'border-box'; q.margin = '0'; q.background = 'none'; q.borderColor = 'transparent'; q.boxShadow = 'none'; q.outline = 'none';
      q.transform = 'none'; q.translate = 'none'; q.scale = 'none'; q.transition = 'none'; q.animation = 'none'; q.zIndex = 'auto'; q.pointerEvents = 'none';
      q.backdropFilter = q.webkitBackdropFilter = q.filter = 'none'; q.mixBlendMode = 'normal'; q.opacity = '1';
      /* Print & feed: der alte Reiter behielt eine dunkle Füllfarbe (-webkit-text-fill-color) bei heller Schriftfarbe, die Schrift wirkte hohl; die Füllung folgt der Farbe */
      [n].concat([].slice.call(n.querySelectorAll('*'))).forEach(function (x) { x.style.textShadow = 'none'; if (x.style.webkitBackgroundClip !== 'text' && x.style.backgroundClip !== 'text' && x.style.color) x.style.webkitTextFillColor = x.style.color; });   // dunkle Schatten der Schrift wirken auf Gold schmutzig
      c.appendChild(n);
    });
    s.k.appendChild(c); s.kopie = c; s.fremd = null;
  }
  function schnitt(s, liste, H, T, ob, un) {
    var v = s.v;
    liste.forEach(function (f) {
      function P(x, y) { var X = v ? y : x, Y = v ? x : y; return (Math.round((X - f.x) * 10) / 10) + ' ' + (Math.round((Y - f.y) * 10) / 10); }
      function rr(Q) { var r = Math.min(s.R, (Q.y1 - Q.y0) / 2, (Q.x1 - Q.x0) / 2);
        return 'M' + P(Q.x0 + r, Q.y0) + 'L' + P(Q.x1 - r, Q.y0) + 'Q' + P(Q.x1, Q.y0) + ' ' + P(Q.x1, Q.y0 + r) + 'L' + P(Q.x1, Q.y1 - r) + 'Q' + P(Q.x1, Q.y1) + ' ' + P(Q.x1 - r, Q.y1) +
          'L' + P(Q.x0 + r, Q.y1) + 'Q' + P(Q.x0, Q.y1) + ' ' + P(Q.x0, Q.y1 - r) + 'L' + P(Q.x0, Q.y0 + r) + 'Q' + P(Q.x0, Q.y0) + ' ' + P(Q.x0 + r, Q.y0) + 'Z'; }
      var d = rr(T) + rr(H);
      if (ob && ob.length) { d += 'M' + ob.map(function (p) { return P(p[0], p[1]); }).join('L') + 'L' + un.slice().reverse().map(function (p) { return P(p[0], p[1]); }).join('L') + 'Z'; }
      f.e.style.clipPath = "path('" + d + "')";
    });
  }

  /* .nl-da: Gold liegt über der Mitte des Knopfs (Spitze vorne hl, Ende hinten tt, entlang der Bewegung) */
  /* Flüssig (Visitors, FLUESSIG.md 06.12.2026): die eigenen Knöpfe und ihre Mitten werden einmal je Flug gemessen, nicht in jedem Bild (das Messen nach dem
     Zeichnen zwang den Browser in jedem Bild zu einem neuen Layout). Gleitet das Ziel, wird neu gemessen. Aussehen und Ablauf unverändert. */
  function eigene(s) {
    /* eigene Knöpfe: Kinder der Leiste (oder li > Knopf), ohne den Goldknopf; nie die einer Liste darin */
    var alle = s.leiste.querySelectorAll(':scope > :not(.nl-knopf), :scope > li > *, .nl-da'), eigen = [];
    for (var n = 0; n < alle.length; n++) { var e = alle[n], w = null; for (var x = e.parentElement; x; x = x.parentElement) if (x.__goldTropfen) { w = x; break; } if (w === s.leiste && eigen.indexOf(e) < 0) eigen.push(e); }
    return eigen;
  }
  function mitten(s) {
    var eigen = eigene(s), m = new Map();
    eigen.forEach(function (b) { if (b.isConnected && b.offsetWidth) { var q = mass(b, s.v); m.set(b, (q.l + q.r) / 2); } });
    s.mitten = { eigen: eigen, m: m };
    return s.mitten;
  }
  function da(s) {
    var o = s.o, d = s.d;
    var an = function (b, ja) { if (b && b.classList && b.classList.contains('nl-da') !== ja) { b.classList.toggle('nl-da', ja); if (ja && o) sofort(b); } };
    if (!o) { s.mitten = null; eigene(s).forEach(function (e) { if (e !== s.b) an(e, false); }); an(s.b, true); if (s.b) sofort(s.b); return; }
    var mi = s.mitten || mitten(s), eigen = mi.eigen;
    /* Robert 10.12.2026, 01:43: im Flug liegt das Gold unter der normalen Schrift, jede Schrift behält ihre Farbe; erst wenn das Gold ruht, wird der neue Reiter
       auf einmal dunkel (ruhe() → da() ohne Flug). Nie ein Buchstabe halb auf Gold, halb daneben in zwei Farben. */
    if (!s.kopie) { kopie(s, eigen); zeichne(s); }   // die Reiter wechseln mit dem Erscheinen der Abschrift auf ihre normale Farbe (schrift())
    else if (s.kopie.__bild < 0) eigen.forEach(function (e) { an(e, false); });
    return;
    var lo = Math.min(o.tt, o.hl), hi = Math.max(o.tt, o.hl);
    var deckt = function (b) { var c = b && mi.m.get(b); if (c === undefined || !b.isConnected) return false; return c >= lo && c <= hi; };
    /* jeder Knopf, über dessen Mitte gerade die Masse liegt (auch die, über die sie hinwegfliesst), zeigt dunkle Schrift über dem Gold */
    eigen.forEach(function (e) { if (e !== s.b) an(e, deckt(e)); });
    an(s.b, deckt(s.b) || (d > 0 ? o.hl >= (s.z.l + s.z.r) / 2 : o.hl <= (s.z.l + s.z.r) / 2));
  }
  /* Gold erreicht den Knopf: die Schrift wird sofort dunkel (Safari zeigte sie sonst 200 ms blass, maison-F13) */
  function sofort(b) {
    if (!b.getAnimations) return;
    b.getAnimations({ subtree: true }).forEach(function (a) {
      if (a.animationName === 'mk-schrift' || (a.transitionProperty && /color/.test(a.transitionProperty))) { try { a.finish(); } catch (e) {} }
    });
  }
  function ruhe(s) {
    var z = s.z, k = s.k.style;
    s.flug = null; s.o = null; s.rahmen = false;
    k.borderRadius = s.R + 'px'; k.backgroundImage = k.backgroundColor = k.borderColor = k.boxShadow = '';
    if (s.kopie) { s.kopie.remove(); s.kopie = null; }
    entfaerben(s);
    s.k.classList.remove('nl-fliegt'); s.leiste.classList.remove('nl-fliegt');
    [].forEach.call(s.k.children, function (c) { if (c !== (s.teile && s.teile.w)) { c.style.clipPath = ''; c.style.visibility = ''; } }); s.fremd = null;
    if (s.teile) { s.teile.w.style.display = 'none'; s.teile.alle.forEach(function (t) { if (t.an) { t.a.style.opacity = '0'; t.an = false; } }); }
    if (s.v) { k.transform = 'translate3d(' + z.t + 'px,' + z.l + 'px,0)'; k.width = (z.u - z.t) + 'px'; k.height = (z.r - z.l) + 'px'; }
    else { k.transform = 'translate3d(' + z.l + 'px,' + z.t + 'px,0)'; k.width = (z.r - z.l) + 'px'; k.height = (z.u - z.t) + 'px'; }
    var i = aktiv.indexOf(s); if (i > -1) aktiv.splice(i, 1);
    da(s);
  }

  /* nach echter Zeit: 640 ms bleiben auch unter Last 640 ms (Robert 05.12.2026), nichts hängt nach */
  function schritt(s, dt) {
    s.flug.el += dt;
    /* gleitet der Ziel-Knopf (Untermenü klappt auf oder zu), meldet es der ResizeObserver; setze() führt das Ziel nach, die Uhr läuft weiter */
    var sl = s.flug.el / DAUER;
    if (sl >= 1) { ruhe(s); return; }
    s.o = werte(s.flug, sl); zeichne(s); da(s);
  }
  /* Hängen (Robert 09.12.2026, 23:11, Safari): ein Fehler in einem Bild liess die Schleife enden, «bild» blieb belegt und kein Flug lief mehr zu Ende;
     ein Knopf ohne Platz in der Seite (Leiste ersetzt) blieb für immer in der Liste. Jetzt läuft die Schleife immer weiter, solange etwas fliegt,
     ein Knopf ohne Platz ruht, und kommt 250 ms kein Bild, startet die Schleife neu. Aussehen und Ablauf des Flugs unverändert. */
  var zuletzt = 0;
  var BILDNR = 0;   // zählt die Bilder der Schleife (Abschrift erst zwei Bilder nach dem Anlegen zeigen)
  function lauf(jetzt) {
    BILDNR++;
    bild = 0; zuletzt = performance.now();
    var dt = Math.max(0, jetzt - vorher); vorher = jetzt;
    aktiv.slice().forEach(function (s) {
      try { if (s.k.isConnected) schritt(s, dt); else { s.flug = null; var i = aktiv.indexOf(s); if (i > -1) aktiv.splice(i, 1); } }
      catch (x) { try { ruhe(s); } catch (y) { var j = aktiv.indexOf(s); if (j > -1) aktiv.splice(j, 1); } }
    });
    if (aktiv.length) bild = requestAnimationFrame(lauf);
  }
  function an(s) {
    if (aktiv.indexOf(s) < 0) aktiv.push(s);
    if (bild && performance.now() - zuletzt > 250) { try { cancelAnimationFrame(bild); } catch (x) {} bild = 0; }
    if (!bild) { vorher = zuletzt = performance.now(); bild = requestAnimationFrame(lauf); }
  }
  /* Übernimmt eine andere Leiste gleichen Namens den Flug, ruht die alte an ihrem Ziel; sie blieb sonst als gestreckte Masse mitten im Flug stehen */
  function abgeben(alt) {
    var i = aktiv.indexOf(alt); if (i > -1) aktiv.splice(i, 1);
    var war = alt.flug; alt.flug = null;
    if (war && alt.z && alt.k.isConnected) try { ruhe(alt); } catch (x) {}
  }

  function fliege(s, z) {
    var alt = s.flug, a, v, d;
    if (alt) {
      var sl = Math.min(1, alt.el / DAUER); a = werte(alt, sl); v = tempo(alt, sl);
      var mitte = (2 * a.hl - s.d * a.hw + a.tt + a.tf) / 4, dx = (z.l + z.r) / 2 - mitte;
      d = Math.abs(dx) < 0.5 ? s.d : dx > 0 ? 1 : -1;
      if (d !== s.d) { a = tausch(a, s.d, d); v = tausch(v, s.d, d); }
    } else {
      var dx2 = (z.l + z.r - s.z.l - s.z.r) / 2;
      d = Math.abs(dx2) < 0.5 ? (s.d || 1) : dx2 > 0 ? 1 : -1;
      a = ausRuhe(s.z, d); v = {}; GR.forEach(function (k) { v[k] = 0; });
    }
    s.d = d; s.z = z; s.mitten = null;
    s.flug = { el: 0, a: a, v: v, z: ziel(z, d) };
    s.o = a; zeichne(s); an(s); da(s);
  }

  function setze(s) {
    if (!s.leiste.isConnected || !s.leiste.offsetWidth) return;
    if (s.ro) for (var c = s.leiste.firstElementChild; c; c = c.nextElementSibling) if (c !== s.k) s.ro.observe(c);   // Einträge: wächst einer, gleitet das Ziel   // Leiste gerade umgehängt oder verborgen: Lage behalten, danach weiterfliessen
    var b = s.leiste.querySelector(s.sel);
    if (!b || !b.offsetWidth) { s.k.style.opacity = '0'; s.b = null; s.gezeigt = false; s.flug = null; var i = aktiv.indexOf(s); if (i > -1) aktiv.splice(i, 1); return; }
    var z = mass(b, s.v);
    s.R = parseFloat(getComputedStyle(b).borderTopLeftRadius) || 18;
    s.R = Math.min(s.R, (z.u - z.t) / 2);
    s.k.style.opacity = '1';
    if (gleich(s.z, z)) { s.b = b; if (!s.flug) ruhe(s); return; }   // schon dort oder auf dem Weg dorthin
    if (b === s.b && s.flug) { s.z = z; s.flug.z = ziel(z, s.d); s.mitten = null; s.rahmen = false; return; }   // Ziel gleitet während des Flugs: das Ziel wandert mit
    if (!s.gezeigt || ruhig.matches || b === s.b || !s.z) { s.b = b; s.z = z; s.gezeigt = true; ruhe(s); return; }   // erster Auftritt, ruhig, oder nur die Leiste hat sich verschoben
    /* Robert 10.12.2026, 01:10 (Safari, Guests): die helle Markierung der Unterpunkte (senkrecht, ohne Gold, nur Rand und Hauch) wurde als Masse über zwei Zeilen
       gezogen, verschmiert und ohne Rand. Solche Markierungen gleiten jetzt als ganzes Stück scharf zur neuen Zeile; das Gold fliesst weiter wie bisher. */
    if (s.v && s.glas === undefined) s.glas = getComputedStyle(s.k).backgroundImage === 'none';
    if (s.v && s.glas) {
      if (s.flug) { s.flug = null; s.rahmen = false; }
      s.k.style.transition = 'transform .32s cubic-bezier(.3,.7,.2,1), width .32s cubic-bezier(.3,.7,.2,1), height .32s cubic-bezier(.3,.7,.2,1)';
      s.b = b; s.z = z; ruhe(s); return;
    }
    s.b = b; fliege(s, z);
  }

  window.goldTropfen = function (leiste, sel, schluessel, opt) {
    if (!leiste) return null;
    if (leiste.__goldTropfen) {
      var s0 = leiste.__goldTropfen; s0.sel = sel;
      /* Robert 06.12.2026, 14:30 («alles, was zu Pages geht, hat diesen Effekt nicht»): Edit website hält gebaute Ansichten versteckt bereit und zeigt sie
         beim Zurückkehren wieder. Ihre Leiste kannte nur ihre eigene alte Lage (schon am Ziel) und sprang. Wird eine solche Leiste wieder sichtbar, übernimmt sie
         Lage und Flug der zuletzt gezeigten Leiste gleichen Namens und fliesst von dort, wie eine neu gezeichnete. */
      var vor = schluessel && ERBE[schluessel];
      if (vor && vor !== s0 && leiste.offsetWidth && vor.z) {
        s0.z = vor.z; s0.b = vor.b; s0.R = vor.R; s0.d = vor.d; s0.flug = vor.flug; s0.gezeigt = vor.gezeigt; s0.rahmen = false;
        abgeben(vor);
      }
      if (schluessel && leiste.offsetWidth) ERBE[schluessel] = s0;
      setze(s0);
      if (s0.flug) { schritt(s0, 0); if (s0.flug) an(s0); }
      return s0;
    }
    var k = leiste.querySelector(':scope > .nl-knopf');
    if (!k) { k = document.createElement('span'); k.className = 'nl-knopf'; k.setAttribute('aria-hidden', 'true'); leiste.insertBefore(k, leiste.firstChild); }
    k.getAnimations && k.getAnimations().forEach(function (x) { x.cancel(); });
    k.style.left = '0'; k.style.top = '0'; k.style.willChange = 'transform'; k.style.contain = 'layout size style';
    var s = { leiste: leiste, sel: sel, k: k, z: null, b: null, R: 18, d: 1, flug: null, o: null, gezeigt: false, v: !!(opt && opt.senkrecht) };
    var alt = schluessel && !(opt && opt.still) && ERBE[schluessel];   // opt.still (registre-F18): neu gezeichnete Leiste steht gleich am Ziel, ohne Fluss
    if (alt && alt.leiste !== leiste) {   // neu gezeichnete Leiste: Lage und Flug der alten übernehmen
      s.z = alt.z; s.b = alt.b; s.R = alt.R; s.d = alt.d; s.flug = alt.flug; s.gezeigt = alt.gezeigt;
      abgeben(alt);
    }
    if (schluessel) ERBE[schluessel] = s;
    leiste.__goldTropfen = s;
    var eigenesStueck = function (n) { return n.nodeType === 1 && (n.classList.contains('nl-kopie') || n.classList.contains('nl-teile')); };
    var plan = 0, los = function () { if (!plan) plan = requestAnimationFrame(function () { plan = 0; setze(s); }); };
    /* nur echte Änderungen zählen: die eigenen .nl-da-Wechsel (in jedem Bild des Flugs) lösen keine neue Messung aus */
    var ohneDa = function (c) { return (c || '').replace(/(^|\s)nl-(da|fliegt)(?=\s|$)/g, ' ').trim().split(/\s+/).sort().join(' '); };
    new MutationObserver(function (rs) {
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i];
        if (r.type === 'childList' && [].every.call(r.addedNodes, eigenesStueck) && [].every.call(r.removedNodes, eigenesStueck)) continue;   // eigene Abschrift kommt und geht
        if (r.type !== 'attributes' || r.attributeName !== 'class' || ohneDa(r.oldValue) !== ohneDa(r.target.getAttribute('class'))) { los(); return; }
      }
    }).observe(leiste, { attributes: true, attributeFilter: ['class', 'hidden'], attributeOldValue: true, subtree: true, childList: true });
    if (window.ResizeObserver) { s.ro = new ResizeObserver(los); s.ro.observe(leiste); }
    setze(s);
    if (s.flug) { schritt(s, 0); if (s.flug) an(s); }   // übernommener Flug: gleich im ersten Bild an der richtigen Stelle
    else if (s.z && s.gezeigt) ruhe(s);
    return s;
  };
})();
