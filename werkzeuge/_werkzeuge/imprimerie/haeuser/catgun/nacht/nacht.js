/* Print & feed · neuer Look des Control panels (Robert 26.11.2026: jedes Werkzeug komplett im Look der neuen Startseite).
   Vorlage: _entwurf-dashboard/print-bereich (Overview und geöffnete Vorlage), Bausteine runde2/stil.css + runde3/zusatz.css, Seitenleiste wie
   im echten Panel (maison, dx-rail dx-lack6). Diese Schicht hängt nur Knoten um und setzt die Seitenleiste dazu; Ids, Handler und Funktionen
   bleiben. Klicks laufen weiter über #start (start.js, Delegation). Entfernen = vorheriger Stand (nacht.css und diese Datei aus index.html nehmen). */
(function () {
  var start = document.getElementById('start'); if (!start || !window.NL_LEISTE) return;
  document.documentElement.classList.add('nacht');
  var W = window.NL_LEISTE.wege();   /* imprimerie-F32: Wege des Kleids relativ (nacht/leiste.js) */
  var MAISON = W.zentrale || '../maison/';
  var SVG = function (p, c) { return '<svg class="' + (c || 'nl-ico') + '" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  /* Werkzeuge und Unterzeilen wie in der Seitenleiste des Panels (maison/index.html), Adressen aus dem Kleid (WO_HAUS.wege) */
  var TOOLS = window.NL_LEISTE.TOOLS;   /* Werkzeuge der Leiste: nacht/leiste.js (zeichnet die Leiste schon im ersten Bild) */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var PFEIL = '<span class="nl-pf">' + SVG('<path d="M5 12h14m-6-6 6 6-6 6"/>', 'nl-pfi') + '</span>';

  function rail() {
    var leiste = start.querySelector('.ms-leiste'); if (!leiste || leiste.__nlDran) return;
    leiste.__nlDran = 1;
    NL_LEISTE.zeichne(leiste);   // steht meist schon seit dem ersten Bild (index.html gleich nach dem <aside>)
    var r = leiste.querySelector('.nl-rahmen');
    /* Robert 05.12.2026: Knopf wie in der internen Zentrale, in der Reihe der Wortmarke; eingeklappt mittig unter dem Zeichen der Wortmarke (wie Edit website) */
    var z = r.querySelector('.nl-marke__z'); if (z && window.WO && WO.zeichen) z.innerHTML = WO.zeichen();
    /* Fussblock steht schon (leiste.js); «Short tour» ist der Knopf #startHilfe des Werkzeugs (gleicher Knoten und Handler) an seiner Stelle */
    NL_LEISTE.hilfe(r);
    r.querySelector('[data-nl-leiste]').addEventListener('click', function (e) { e.stopPropagation(); leisteSetzen(!leisteZu()); });
    leisteSetzen(leisteZu(), true);
  }

  /* Robert 03.12.2026 (über den Oberchat, für alle neun Werkzeuge gleich, wie Edit website): «ich will, dass man diese Seitenleiste links auch einklappen kann.»
     Runder Knopf ‹/› an der rechten Kante auf Höhe der Wortmarke, Taste [. Eingeklappt 88 px, nur die Symbole; der Name kommt als Hinweis beim Darüberfahren.
     Der Zustand bleibt beim Neuladen (localStorage «cg-leiste», darf fehlen) und geht über die Leisten-Links in die anderen Werkzeuge mit (?leiste=zu). Unter 1200 px wie bisher. */
  var LEISTE_KEY = 'cg-leiste';
  (function () {
    var q = null; try { q = new URLSearchParams(location.search).get('leiste'); } catch (e) { /* alter Browser */ }
    try { if (q === 'zu' || q === 'auf') localStorage.setItem(LEISTE_KEY, q); } catch (e) { /* ohne Speicher */ }
    var zu = q === 'zu'; if (!zu && q !== 'auf') { try { zu = localStorage.getItem(LEISTE_KEY) === 'zu'; } catch (e) { /* ohne Speicher */ } }
    if (zu) document.documentElement.classList.add('nl-leiste-zu');
  })();
  function leisteZu() { return document.documentElement.classList.contains('nl-leiste-zu'); }
  function leisteSetzen(zu, still) {
    document.documentElement.classList.toggle('nl-leiste-zu', zu);
    /* imprimerie-F52 (Prüfung 07.12.2026): während die Leiste 250 ms auf- oder zugeht, ordnen sich die Kacheln nicht in jedem Bild neu (ResizeObserver, Bühnenhöhe
       mit eigenem Übergang), sondern einmal am Ende des Übergangs */
    if (!still) { var H = document.documentElement; H.classList.add('nl-leiste-geht'); clearTimeout(leisteSetzen.t);
      leisteSetzen.t = setTimeout(function () { alles(); requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.remove('nl-leiste-geht'); }); }); }, 260); }
    setTimeout(deckend, 300);   // nach dem Übergang (250 ms) neu messen; der ResizeObserver misst schon unterwegs
    if (!still) { try { localStorage.setItem(LEISTE_KEY, zu ? 'zu' : 'auf'); } catch (e) { /* ohne Speicher: gilt bis zum Neuladen */ } }
    var kn = start.querySelector('[data-nl-leiste]'), wort = zu ? 'Open the sidebar' : 'Collapse the sidebar';
    if (kn) { kn.innerHTML = SVG(zu ? '<path d="M5 12h14M13 6l6 6-6 6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>'); kn.setAttribute('aria-expanded', zu ? 'false' : 'true'); kn.setAttribute('aria-label', wort); kn.setAttribute('data-name', zu ? 'Öffnen' : 'Einklappen'); kn.removeAttribute('title'); }
    [].forEach.call(document.querySelectorAll('.nl-rahmen .nl-tools a, .nl-rahmen .nl-rfuss a, .nl-rahmen .nl-rfuss button, .nl-rahmen .nl-marke a, .nl-schmal a'), function (a) {
      var b = a.querySelector('b');
      if (b && !a.closest('.nl-schmal')) { if (zu) a.setAttribute('title', b.textContent); else a.removeAttribute('title'); }
      var h = a.getAttribute('href'); if (!h || a.classList.contains('nl-jetzt')) return;
      var u; try { u = new URL(h, location.href); } catch (e) { return; }
      if (!/^\/_werkzeuge\//.test(u.pathname) || /^\/_werkzeuge\/imprimerie\//.test(u.pathname)) return;   // nur Wege in die anderen Werkzeuge
      if (zu) u.searchParams.set('leiste', 'zu'); else u.searchParams.delete('leiste');
      a.setAttribute('href', u.origin === location.origin ? u.pathname + u.search + u.hash : u.href);
    });
  }
  addEventListener('keydown', function (e) {
    if (e.key !== '[' || start.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.querySelector('.dialog:not([hidden]), .fh:not([hidden])')) return;
    e.preventDefault(); leisteSetzen(!leisteZu());
  });

  /* Öffnungszeiten und Telefon aus den Daten des Hauses (DS.M, marke.json), sobald sie da sind */
  function rhaus() {
    var h = start.querySelector('.nl-rhaus'), M = window.DS && DS.M; if (!h || h.__nl || !M || !(M.zeiten || M.tel)) return; h.__nl = 1;
    h.innerHTML = (M.zeiten ? '<span>' + SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>') + esc(/daily/i.test(M.zeiten) ? 'Open daily ' + M.zeiten.replace(/\s*daily\s*/i, '').replace(/\s*[–-]\s*/, ' – ') : 'Open ' + M.zeiten) + '</span>' : '')
      + (M.tel ? '<span>' + SVG('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>') + esc(M.tel) + '</span>' : '');
  }

  /* Reiter: die Ansichten des Werkzeugs (#msNav) stehen unten in der Kopfkachel der offenen Ansicht (Vorlage: .tabs in .wkopf).
     Kopfkacheln sind die Startbilder der Hausschicht (section.ws-sb, oberflaeche.js), sonst die Bühnen aus buehne.js (.ms-bue). */
  function sichtbar(e) { return !!(e && e.getClientRects().length); }
  function reiter() {
    var nav = document.getElementById('msNav'); if (!nav) return;
    if (!nav.classList.contains('nl-tabs')) nav.classList.add('nl-tabs');   /* nur schreiben, wenn es sich ändert: jeder Schreibvorgang weckt die Beobachter (Schleife mit unter(), 30 Mal je Sekunde, 06.12.2026) */
    var ziel = null, b = start.querySelectorAll('.ms-haupt .ws-sb, .ms-haupt .ms-bue');
    for (var i = 0; i < b.length; i++) if (sichtbar(b[i])) { ziel = b[i]; break; }
    var haupt = start.querySelector('.ms-haupt');
    /* Colours & fonts baut seinen Kopf erst als Mikroaufgabe nach dem Klick: bis dahin bleibt die Reihe im alten Kopf, sonst misst der Goldknopf
       die freie Lage und bricht seinen Fluss ab (Robert 06.12.2026: «dann passiert da nichts, dieser Effekt»). Frei erst, wenn auch danach kein Kopf kommt. */
    if (!ziel && !nav.classList.contains('nl-tabs--frei') && nav.parentNode && nav.parentNode.matches && nav.parentNode.matches('.ws-sb, .ms-bue') && !reiter.warte) {
      reiter.warte = 1; Promise.resolve().then(function () { return Promise.resolve(); }).then(function () { requestAnimationFrame(function () { reiter.warte = 0; bald(); }); }); return;
    }
    if (!ziel) { if (reiter.warte) return; if (haupt && nav.parentNode !== haupt) haupt.insertBefore(nav, haupt.firstChild); if (!nav.classList.contains('nl-tabs--frei')) nav.classList.add('nl-tabs--frei'); return; }
    if (nav.classList.contains('nl-tabs--frei')) nav.classList.remove('nl-tabs--frei');
    if (nav.parentNode !== ziel) ziel.appendChild(nav);
    deckend();
  }

  /* Robert 05.12.2026 (zum vierten Mal): «Ab dem Moment und erst ab dem Moment, wo diese Leiste in das Bild reinragt, möchte ich, dass die Leiste nicht mehr
     transparent ist.» Berichtigung am selben Tag: «… mit der Rundung des Bildes durch die jeweilige Balkengeschichte gehen und nicht einfach, dass da jetzt so
     der Balken irgendwo halb abgeschnitten ist.» Darum liegt die deckende Fläche IM Foto (::after der figure, Klasse nl-deck): genau unter der Leiste, mit
     deren Rundung, und das Foto beschneidet sie selbst (Bogen-Maske, border-radius, overflow). Wo kein Foto hinter der Leiste liegt, bleibt sie wie vorher.
     Lage aus offset* (feste Lage, das Foto fährt beim Bereichswechsel herein), neu bei jedem Bereichswechsel, jeder Grösse und beim Ein- und Ausklappen. */
  var beob = null, beobZiel = null;
  function deckend() {
    var nav = document.getElementById('msNav'); if (!nav) return;
    var sb = nav.parentNode, f = sb && !nav.classList.contains('nl-tabs--frei') ? sb.querySelector('.wo-sb__foto, .ms-bue__foto') : null, an = false;
    [].forEach.call(start.querySelectorAll('.nl-deck'), function (x) { if (x !== f) x.classList.remove('nl-deck'); });
    if (f && sichtbar(f) && sichtbar(nav) && f.offsetParent && f.offsetParent === nav.offsetParent) {
      var lx = nav.offsetLeft - f.offsetLeft, ly = nav.offsetTop - f.offsetTop, lw = nav.offsetWidth, lh = nav.offsetHeight;
      an = lx < f.offsetWidth && lx + lw > 0 && ly < f.offsetHeight && ly + lh > 0;
      if (an) { f.style.setProperty('--nl-lx', lx + 'px'); f.style.setProperty('--nl-ly', ly + 'px'); f.style.setProperty('--nl-lw', lw + 'px'); f.style.setProperty('--nl-lh', lh + 'px'); f.style.setProperty('--nl-lr', getComputedStyle(nav).borderTopLeftRadius); }
    }
    if (f) f.classList.toggle('nl-deck', an);
    if (window.ResizeObserver && sb && beobZiel !== sb) { if (!beob) beob = new ResizeObserver(function () { deckend(); }); else beob.disconnect(); beob.observe(sb); beob.observe(nav); beobZiel = sb; }
  }
  addEventListener('resize', deckend);

  /* Übersicht: Titel und Satz der Vorlage («Print & feed», Satz aus funktionen.json wie im Entwurf); Gruss und Datum treten zurück.
     Darunter Suchfeld, Stand («See 55 ready templates …») und «Make something new» (Vorlage .wkst) */
  var KICK = SVG('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', 'nl-mi');
  function koepfe() {
    var sb = start.querySelector('#msStart .wo-sb--voll') || start.querySelector('#msStart .ms-gruss');
    if (!sb || sb.__nlStart) return;
    var tx = sb.querySelector('.wo-sb__text') || sb; sb.__nlStart = 1; sb.classList.add('nl-uebersicht');
    var t = document.createElement('h2'); t.className = 'nl-titel'; t.textContent = 'Print & feed';
    var p = document.createElement('p'); p.className = 'nl-satz';
    p.textContent = 'Signs, labels, table cards, posters and Instagram posts from templates of the house. As PDF to print or as a picture. Without AI.';
    var h = document.getElementById('msGruss'); tx.insertBefore(t, h || tx.firstChild); tx.insertBefore(p, t.nextSibling);
    var st = document.createElement('div'); st.className = 'nl-wkst';
    var alle = document.getElementById('msAlle'), neu = start.querySelector('.ms-leiste .ms-kn-gold');
    if (alle) st.appendChild(alle);
    if (neu) { neu.classList.add('nl-wk', 'nl-gold'); st.appendChild(neu); }
    tx.appendChild(st);
  }

  /* Abschnittstitel (Vorlage .stitel): Zeichen der Ansicht im Kreis vor dem Titel */
  function titel() {
    var z = start.querySelectorAll('.ms-zeile');
    for (var i = 0; i < z.length; i++) {
      var r = z[i]; if (r.__nl) continue;
      var a = r.querySelector('[data-ansicht]'), h = r.querySelector('h2'); if (!h) continue;
      var nb = a && document.querySelector('#msNav [data-ansicht="' + a.dataset.ansicht + '"] svg');
      r.__nl = 1; var s = document.createElement('span'); s.className = 'nl-snr'; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = nb ? nb.outerHTML : KICK; r.insertBefore(s, h);
    }
  }

  /* Editor: schmale Leiste der Vorlage (rail schmal, 72 px) mit Control panel und den Werkzeugen des Hauses */
  function schmal() {
    if (document.querySelector('.nl-schmal')) return;
    var r = document.createElement('aside'); r.className = 'nl-schmal'; r.setAttribute('aria-label', 'Tools of the house');
    r.innerHTML = '<a class="nl-et" href="' + esc(MAISON) + '" aria-label="Back to the control panel" data-tip="Zentrale"><img src="' + DS_HAUS.ordner + 'nacht/et-weiss.svg" alt=""></a><nav>'
      + TOOLS.map(function (t) { var j = t[0] === 'druck', name = esc(DS.T(t[1])); return '<a class="' + (j ? 'nl-jetzt' : '') + '" href="' + esc(j ? location.pathname : (W[t[0]] || '#')) + '" aria-label="' + name + '" data-tip="' + name + '"' + (j ? ' aria-current="page"' : '') + '>' + SVG(t[3]) + '</a>'; }).join('')
      + '</nav><a class="nl-unten" href="' + esc(MAISON) + '" aria-label="Control panel" data-tip="Zentrale">' + SVG('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>') + '</a>';
    document.body.appendChild(r);
    leisteSetzen(leisteZu(), true);
  }

  /* Mitfahren entfällt (LEISTE-FEST.md, 06.12.2026): die Leiste steht fest und scrollt für sich (nacht.css), kein Skript setzt mehr top an ihr */

  /* Tasten 1–8 wie im Panel: nur auf der Übersicht, nie beim Schreiben, nie mit Zusatztaste */
  addEventListener('keydown', function (e) {
    if (start.hidden || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (!/^[1-8]$/.test(e.key) || document.querySelector('.dialog:not([hidden]), .fh:not([hidden])')) return;
    var a = start.querySelectorAll('.nl-tools a')[+e.key - 1]; if (!a || a.classList.contains('nl-jetzt')) return;
    if (window.__nlSchicht) return a.click();   // am Tor wechselt die gemeinsame Schicht (/tide-werkbank/werkzeuge/_schicht/wechsel.js) wie bei einem Klick
    if (window.nlGehe) window.nlGehe(a.href); else location.href = a.href;   // Übergang und Frage wie bei einem Klick (start.js)
  });

  /* Kacheln (Robert 05.12.2026: «teilweise unscharfe Sticker, leere Seiten. Diese länglichen Kacheln gehen gar nicht … so gut wie es geht alles freistellen …
     bei den Stickern bitte auch nicht diese weißen Hintergründe dahinter. Mach dann lieber die Kachel, wo sie drin sind, ein bisschen heller. Und auch da,
     welche Buttons, die da durch die Kachel durchgehalten …»). Für jedes Raster aus Kacheln (.stueck):
     - Spalten so, dass keine Kachel schmaler als 230 px wird; die Stücke verteilen sich gleichmässig auf volle Reihen (7 = 4 + 3, jede Reihe ganz breit).
     - Eine Bühne je Kachel, querformatig (72 % der Kachelbreite, 150–300 px); das Stück wird mit zoom eingepasst (wird neu gesetzt, bleibt scharf),
       statt mit transform vergrössert (das machte kleine Sticker unscharf und liess schmale Streifen fast leer).
     Werte als CSS-Variablen mit !important in nacht.css, damit die Reihen-Logik von start.js sie nicht überschreibt. */
  var MINW = 230, kachelRO = window.ResizeObserver ? new ResizeObserver(function () { if (!document.documentElement.classList.contains('nl-leiste-geht')) bald(); }) : null, kachelGesehen = new WeakSet();
  function ggT(a, b) { return b ? ggT(b, a % b) : a; }
  function zeigt(x) { return !x.hidden && getComputedStyle(x).display !== 'none'; }
  function einpassen(t, bw, bh) {
    var sa = t.querySelector('.stueck__satz'); if (!sa) return true;
    var w = 0, h = 0;
    [].forEach.call(sa.children, function (p) {
      var pw = parseFloat(p.style.width) || p.offsetWidth, ph = parseFloat(p.style.height) || p.offsetHeight; if (!pw || !ph) return;
      var bl = p.firstElementChild; if (bl && bl.classList.contains('blatt') && bl.style.borderRadius && p.style.borderRadius !== bl.style.borderRadius) p.style.borderRadius = bl.style.borderRadius;   // runde Stücke: Papier und Schatten rund
      var hint = p.classList.contains('papier--hinten'); if (t.classList.contains('nl-frei')) { w += pw + (w ? 14 : 0); h = Math.max(h, ph); return; }   // freigestellt: Seiten nebeneinander   // Rückseite liegt um 16/10 px versetzt und 4,5° gedreht dahinter
      w = Math.max(w, pw + (hint ? 16 + ph * .08 : 0)); h = Math.max(h, ph + (hint ? 10 + pw * .08 : 0));
    });
    if (!w || !h) return false;
    var z = String(Math.round(Math.min(bw * .88 / w, bh * .84 / h, 4) * 1000) / 1000);
    /* Gesetzte Blätter (Schrift im Browser gesetzt) mit transform, Bilder mit zoom: Safari bricht Schrift unter zoom anders um, die Zeilen liefen
       übereinander (Robert 05.12.2026, «Chalkboards for the room»). Bilder bleiben mit zoom scharf. */
    if (sa.querySelector('.blatt')) { if (sa.style.zoom) sa.style.zoom = ''; if (sa.style.getPropertyValue('--s') !== z) sa.style.setProperty('--s', z, 'important'); }
    else { if (sa.style.getPropertyValue('--s')) sa.style.removeProperty('--s'); if (sa.style.zoom !== z) sa.style.zoom = z; if (sa.style.getPropertyValue('--nl-z') !== z) sa.style.setProperty('--nl-z', z); }   // imprimerie-F23: «New design», «Blank page» gleichen den zoom aus (nacht.css)
    sa.__nlZ = z;   // gemerkt für kacheln(): stimmt der Massstab nicht mehr, wird neu eingepasst (16.12.2026, aus KINILAW 20e8221)
    return true;
  }
  /* Dunkle Stücke auf dunkler Kachel (Robert 05.12.2026: «dass man die Sticker mit den ähnlich farbenen Hintergründen auch noch sehen kann»): Die Helligkeit
     der deckenden Pixel jedes freigestellten Bilds wird gemessen; ist das Stück dunkel (Stempel, Teller, Brett, Tüten …), wird die Kachel hell (wie die helle
     Fläche im Tides-Panel), damit es sich abhebt. */
  var hellMass = {};
  /* imprimerie-F24 (09.12.2026): Die Werte der Hausstück-Bilder stehen vorab gemessen in hell.js (_bau/hell_messen.js, gleiche Rechnung). Beim Wechsel zu
     «House pieces» lief die Messung sonst für jedes Bild im Umschaltbild (getImageData, gedrosselt 600 ms). Bilder ohne Eintrag (eigene Entwürfe) werden
     ausserhalb des Umschaltbilds gemessen (hellSpaeter), die Kachel ordnet sich danach. */
  function hellTabelle(src) {
    var T = window.NL_HELL; if (!T) return null;
    var m = /(?:^|\/)haeuser\/[^\/]+\/([^?#]+)/.exec(src), t = m && T[decodeURIComponent(m[1]).replace(/^stuecke\/vorschau-\d+\//, 'stuecke/vorschau/')];   // imprimerie-F24: kleine Fassungen haben dieselbe Helligkeit
    return t ? (hellMass[src] = { h: t[0], frei: !!t[1] }) : null;
  }
  var hellWarte = [], hellLauf = 0;
  function hellSpaeter(img) {
    if (img.__nlHw) return; img.__nlHw = 1; hellWarte.push(img);
    if (hellLauf) return; hellLauf = 1;
    var los = window.requestIdleCallback || function (f) { return setTimeout(function () { f({ timeRemaining: function () { return 8; } }); }, 60); };
    los(function weiter(dl) {
      while (hellWarte.length && dl.timeRemaining() > 4) helligkeit(hellWarte.shift(), true);
      if (hellWarte.length) los(weiter); else { hellLauf = 0; bald(); }
    });
  }
  function helligkeit(img, jetzt) {
    var src = img.currentSrc || img.src; if (src in hellMass) return hellMass[src];
    var t = hellTabelle(src); if (t) return t;
    if (!jetzt) { hellSpaeter(img); return null; }
    try {
      var c = document.createElement('canvas'), n = 48; c.width = n; c.height = n; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n);
      var d = x.getImageData(0, 0, n, n).data, sum = 0, gew = 0, leer = 0;
      for (var i = 0; i < d.length; i += 4) { var a = d[i + 3] / 255; if (a < .1) { leer++; continue; } sum += a * (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) / 255; gew += a; }
      hellMass[src] = { h: gew ? sum / gew : 1, frei: leer / (n * n) > .15 };
    } catch (e) { hellMass[src] = { h: 1, frei: false }; }
    return hellMass[src];
  }
  function dunkleStuecke(k) {
    var imgs = [].filter.call(k.querySelectorAll('.stueck__satz .papier > img, .stueck__satz .hs-papier > img'), function (i) { return !i.closest('.blatt'); });
    if (!imgs.length) { if (k.classList.contains('nl-hell') || k.classList.contains('nl-frei')) k.classList.remove('nl-hell', 'nl-frei'); return true; }   // imprimerie-F24: remove() ohne Änderung schrieb trotzdem die Klasse neu (39 Karten, in jedem Bild Stil neu)
    var vorn = k.querySelector('.stueck__satz .papier--vorn > img') || imgs[0], vs = vorn.currentSrc || vorn.src || vorn.dataset.vsrc || '';   // vorab gebaute Liste: Adresse wartet in data-vsrc (start.js)
    var m = hellMass[vs] || hellTabelle(vs);   // imprimerie-F24: Hausstücke aus hell.js, ohne auf das Bild zu warten
    if (!m) {
      var offen = imgs.filter(function (i) { return !(i.complete && i.naturalWidth); });
      if (offen.length) { offen.forEach(function (i) { if (!i.__nlH) { i.__nlH = 1; i.addEventListener('load', bald, { once: true }); } }); return false; }
      m = helligkeit(vorn); if (!m) return false;
    }
    var dunkel = m.h < .42, vorher = k.className;
    if (k.classList.contains('nl-hell') !== dunkel) k.classList.toggle('nl-hell', dunkel);
    /* Freigestellt mit Rückseite dahinter: die Rückseite schien durch die Vorderseite durch (Paper bags, Stamps). Dann liegen die Seiten nebeneinander. */
    if (k.classList.contains('nl-frei') !== m.frei) k.classList.toggle('nl-frei', m.frei);
    if (k.className !== vorher && k.__fdR && window.NL_FEDER && NL_FEDER.spaeterLesen) NL_FEDER.spaeterLesen(k);   // Rahmenwerte der Karte in Ruhe neu lesen, nicht erst beim Zeigen
    return true;
  }
  function kacheln() {
    var raster = new Set();
    [].forEach.call(start.querySelectorAll('.stueck'), function (k) { if (k.parentNode && k.parentNode.nodeType === 1) raster.add(k.parentNode); });
    /* imprimerie-F24 (09.12.2026): erst alle Raster lesen, dann alle schreiben. Vorher las jedes Raster nach dem Schreiben des vorigen neu (26 Stil-Neuberechnungen
       beim Wechsel zu «House pieces»). Versteckte Raster werden nicht gemessen; ihre Karten bekommen nur die Helligkeit (aus hell.js, ohne Messen), damit sie beim
       Zeigen schon fertig sind. */
    var plan = [];
    raster.forEach(function (r) {
      if (r.closest('[hidden]')) { [].forEach.call(r.children, function (x) { if (x.classList && x.classList.contains('stueck')) dunkleStuecke(x); }); return; }
      if (!r.getClientRects().length) return;
      var cs = getComputedStyle(r); if (cs.display.indexOf('grid') < 0) return;
      var alle = [].filter.call(r.children, function (x) { return zeigt(x) && getComputedStyle(x).position !== 'absolute'; });
      var k = alle.filter(function (x) { return x.classList.contains('stueck'); });
      if (!k.length || k.length !== alle.length) return;   // gemischte Raster bleiben, wie sie sind
      plan.push({ r: r, k: k, W: r.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0), gap: parseFloat(cs.columnGap) || 0 });
    });
    plan.forEach(function (P) {
      var r = P.r, k = P.k, W = P.W, gap = P.gap, n = k.length;
      if (kachelRO && !kachelGesehen.has(r)) { kachelGesehen.add(r); kachelRO.observe(r); }
      if (!r.classList.contains('nl-kacheln')) r.classList.add('nl-kacheln');
      var maxC = Math.max(1, Math.floor((W + gap) / (MINW + gap)));
      var plan = DS.volleReihen(n, maxC), zahlen = plan.laengen;
      var sp = 'repeat(' + plan.spalten + ',minmax(0,1fr))';
      if (r.style.getPropertyValue('--nl-sp') !== sp) r.style.setProperty('--nl-sp', sp);
      var kw = (W - (maxC - 1) * gap) / maxC, bh = Math.round(Math.max(150, Math.min(300, kw * .72))) + 'px';
      if (r.style.getPropertyValue('--nl-bh') !== bh) r.style.setProperty('--nl-bh', bh);
      var j = 0;
      zahlen.forEach(function (z) {
        var w = (W - (z - 1) * gap) / z;
        for (var m = 0; m < z && j < n; m++, j++) {
          var span = 'span ' + plan.spalten / z;
          if (k[j].style.getPropertyValue('--nl-span') !== span) k[j].style.setProperty('--nl-span', span);
          /* imprimerie-F24: Helligkeit und Einpassung nur neu, wenn sich Breite, Höhe der Bühne oder die Blätter der Karte geändert haben (vorher je Durchgang alle Karten) */
          var kk = k[j], sa = kk.querySelector('.stueck__satz'), sch = w + '|' + bh + '|' + (sa ? sa.children.length : 0) + '|' + kk.classList.contains('nl-frei');
          /* Fehlerbuch 10a (Robert 16.12.2026, «Sowas darf grundsätzlich niemals passieren»): nach Editor → Übersicht ragten Stücke weit aus ihren Karten.
             start.js baut «Last edited» neu, nimmt dem Raster kurz nl-kacheln und setzt in reihen() einen eigenen Massstab; die wiederverwendete Karte trug
             noch __nlFit und wurde hier übersprungen. Übersprungen wird darum nur, wenn der Massstab noch der von einpassen() ist (aus KINILAW 20e8221). */
          if (kk.__nlFit === sch && kk.__nlSa === sa && sa && sa.__nlZ === (sa.style.getPropertyValue('--s') || sa.style.zoom)) continue;
          var hellOk = dunkleStuecke(kk), passOk = einpassen(kk, w - 28, parseFloat(bh));
          if (hellOk && passOk) { kk.__nlFit = w + '|' + bh + '|' + (sa ? sa.children.length : 0) + '|' + kk.classList.contains('nl-frei'); kk.__nlSa = sa; } }
      });
    });
  }

  /* Kopf der Übersicht: viele echte Stücke des Hauses statt eines Fotos (Robert 05.12.2026: «ganz viele Sachen … ein bisschen durcheinander und in
     verschiedenen Ebenen entgegengesetzt laufend»). Vier Spalten in drei Ebenen (hinten kleiner und blasser, vorn grösser), jede zweite läuft nach oben,
     die anderen nach unten, endlos (der Inhalt steht zweimal untereinander). Schatten liegen im Bild (_bau/wand_bauen.py). Nur in der Übersicht (wo-sb--voll). */
  function wand() {
    /* Robert 05.12.2026, zweiter Anlauf: «… dass die alle einzeln rumschweben, da so ein bisschen auf dem Haufen sind». Kein Bogen, keine Spalten: vierzehn Stücke
       ganz sichtbar, locker übereinander, jedes schwebt langsam für sich (eigene Dauer und Verzögerung). */
    var f = start.querySelector('.wo-sb--voll .wo-sb__foto'); if (!f || f.querySelector('.nl-wand') || !window.NL_WAND || !NL_WAND.length) return;
    var basis = (document.querySelector('link[href*="nacht/nacht.css"]') || {}).href; basis = basis ? basis.replace(/nacht\.css.*$/, 'wand/') : DS_HAUS.ordner + 'nacht/wand/';
    var I = {}; NL_WAND.forEach(function (t) { I[t.n] = t; });
    /* Mitte x %, Mitte y %, grösste Seite px, Drehung °, Ebene */
    /* TIDE (13.12.2026): die 13 Seiten der Drucksachen von TIDE (nacht/wand/liste.js) an den Plätzen der Vorlage; der vierzehnte Platz bleibt frei */
    var H = [['untersetzer-1', 54, 18, 118, -10, 1], ['zimmerkarte-1', 87, 24, 128, 8, 2], ['abendkarte-1', 40, 30, 196, -6, 3], ['postkarte-1', 58, 30, 170, 4, 4],
      ['briefbogen-1', 76, 22, 164, 0, 5], ['tuerhaenger-1', 88, 50, 146, 7, 3], ['beitrag-1', 66, 52, 160, -4, 6], ['karte-restaurants-1', 44, 64, 150, -3, 6],
      ['umschlag-1', 80, 72, 168, 5, 7], ['kofferetikett-1', 52, 48, 120, -8, 8], ['postkarte-2', 60, 78, 168, 3, 9], ['visitenkarte-1', 74, 40, 150, -2, 4],
      ['tuerhaenger-2', 40, 84, 112, 10, 10]];
    var html = H.filter(function (h) { return I[h[0]]; }).map(function (h, i) {
      var t = I[h[0]], m = h[3], w = t.w >= t.h ? m : Math.round(m * t.w / t.h);
      return '<img src="' + basis + t.n + '.webp" alt="" width="' + t.w + '" height="' + t.h + '" decoding="async" loading="eager" style="left:' + h[1] + '%;top:' + h[2] + '%;z-index:' + h[5] + ';--b:' + w + 'px;--r:' + h[4] + 'deg;animation-duration:' + (7 + (i * 1.7) % 5).toFixed(1) + 's;animation-delay:-' + ((i * 2.3) % 6).toFixed(1) + 's">';
    }).join('');
    var w = document.createElement('div'); w.className = 'nl-wand nl-haufen'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = html;
    f.insertBefore(w, f.firstChild); f.classList.add('nl-mit-wand');
  }

  /* Goldknopf in jeder Mulde (Robert 05.12.2026: «… so richtig flüssig, so wie Liquid, was quasi die Karte wechselt. Von links nach rechts, das muss so richtig
     aufwendig animiert aussehen … überall, wo ich quasi diese Mulde habe»). Der Knopf zieht sich wie ein Tropfen über den Weg zum neuen Reiter (vorne voraus,
     hinten nach), wird dabei etwas flacher und federt am Ziel ein. Gilt für die Reiterleiste, die Reiter im Editor, die Seitenwahl und die Gruppen der Arten. */
  /* Foto im Kopf endet 20 px über der Reiterleiste und behält seine ganze Form (Robert 05.12.2026) */
  function fotoBoden() {
    var nav = document.getElementById('msNav'); if (!nav) return;
    /* Bilder sofort da (Robert 05.12.2026: «Generell werden die Bilder gar nicht geladen»): das gemeinsame Kleid gibt den Kopffotos der verborgenen Bereiche
       loading="lazy", in Safari kamen sie erst beim Öffnen des Bereichs. Sobald die Übersicht steht, alle Kopffotos gleich holen, damit jeder Bereich im ersten Bild komplett ist. */
    if (start.classList.contains('bereit')) [].forEach.call(start.querySelectorAll('.wo-sb__foto img[loading="lazy"], .ms-bue__foto img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
    [].forEach.call(start.querySelectorAll('.wo-sb__foto, .ms-bue__foto'), function (f) {
      var sb = f.parentNode, drin = nav.parentNode === sb && !nav.classList.contains('nl-tabs--frei') && !sb.classList.contains('nl-kreide');   // Kreidetafel: das Foto steht frei daneben
      if (!drin) { if (f.classList.contains('nl-foto-ab')) f.classList.remove('nl-foto-ab'); return; }   // imprimerie-F24: nur bei echter Änderung schreiben
      var y = nav.offsetTop + 'px'; if (f.style.getPropertyValue('--nl-navtop') !== y) f.style.setProperty('--nl-navtop', y);
      if (!f.classList.contains('nl-foto-ab')) f.classList.add('nl-foto-ab');
    });
  }
  /* Kopf jedes Bereichs nach Fassung 9 aus _wahl-kopf (Robert 05.12.2026: «Nummer 9, also das laufende Band sind nicht Bilder, sondern das sind freigestellte
     Sticker oder Flyer oder was auch immer»): Zeile, Titel, Satz und Knöpfe links auf der Glaskarte, darunter zieht ein Band mit freigestellten Stücken des Hauses
     langsam von rechts nach links durch, darunter die Reiter. Wo die Texte lose im Kopf liegen («Kinds and templates»), werden sie zusammengelegt; Ids und
     Handler bleiben. Jeder Bereich zeigt zehn Stücke in eigener Reihenfolge (Instagram feed beginnt mit den Posts und Stories). */
  function band(k, i) {
    if (k.querySelector(':scope > .nl-lauf') || !window.NL_WAND || !NL_WAND.length) return;
    var basis = (document.querySelector('link[href*="nacht/nacht.css"]') || {}).href; basis = basis ? basis.replace(/nacht\.css.*$/, 'wand/') : DS_HAUS.ordner + 'nacht/wand/';
    var L = NL_WAND.slice(), ig = /instagram/i.test((k.querySelector('h1, h2') || {}).textContent || '');
    if (ig) L.sort(function (a, b) { return (/^ig-/.test(b.n) ? 1 : 0) - (/^ig-/.test(a.n) ? 1 : 0); });
    else L = L.slice((i * 7) % L.length).concat(L.slice(0, (i * 7) % L.length));
    var bilder = L.slice(0, 10).map(function (t) { return '<img src="' + basis + t.n + '.webp" alt="" width="' + t.w + '" height="' + t.h + '" decoding="async" loading="eager">'; }).join('');
    var b = document.createElement('div'); b.className = 'nl-lauf'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<div class="nl-spur">' + bilder + bilder + '</div>';
    var t = k.querySelector(':scope > .wo-sb__text, :scope > .nl-tafel');
    k.insertBefore(b, t ? t.nextSibling : k.firstChild);
    /* imprimerie-F51 (Prüfung 07.12.2026): das Band zieht nur, solange es im Bild ist; ausserhalb (weggescrollt, Bereich versteckt) steht es still */
    if ('IntersectionObserver' in window) {
      if (!band.io) band.io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('nl-steht', !e.isIntersecting); }); });
      band.io.observe(b);
    }
  }
  function kreide() {
    [].forEach.call(start.querySelectorAll('.ms-haupt .ws-sb, .ms-haupt .ms-bue'), function (k, i) {
      if (!k.classList.contains('nl-kreide')) k.classList.add('nl-kreide');
      if (k.querySelector(':scope > .wo-sb__text, :scope > .nl-tafel')) { band(k, i); return; }
      var lose = [].filter.call(k.children, function (c) { return !c.matches('.wo-sb__foto, .ms-bue__foto, #msNav, .ms-gleiter, .nl-lauf'); });
      if (!lose.length) return;
      var t = document.createElement('div'); t.className = 'nl-tafel'; k.insertBefore(t, lose[0]); lose.forEach(function (c) { t.appendChild(c); });
      band(k, i);
    });
  }
  /* Robert 05.12.2026 (über den Oberchat, Vorlage Menus look/leiste.js o.unter): der Eintrag «Print & feed» in der Seitenleiste klappt auf und zeigt
     die zehn Bereiche, genau die Reiter (#msNav) in ihrer Reihenfolge. Klick = Klick auf den Reiter (Handler von start.js auf #start, [data-ansicht]);
     gewählter Bereich und verborgene Reiter laufen über einen Beobachter mit. Eingeklappte Leiste (88 px): Liste weg. */
  function unter() {
    var nav = document.getElementById('msNav'), jetzt = start.querySelector('.nl-tools a.nl-jetzt');
    if (!nav || !jetzt) return;
    NL_LEISTE.unter(jetzt.closest('.nl-rahmen'), nav);   // steht meist schon seit dem ersten Bild (leiste.js)
    var box = start.querySelector('.nl-unter');
    if (box && !box.__nlDran) {
      box.__nlDran = 1;
      var plan = 0, abgleich = function () { plan = 0;
        /* jede Ansicht markiert ihren Unterpunkt (Oberchat 06.12.2026): das Markenbuch in Print & feed (#msLivre) hat keinen Reiter und markiert «Colours & fonts»;
           eine offene Ansicht, deren Reiter verborgen ist (Events ohne Events), zeigt ihren Unterpunkt, solange sie offen ist */
        var livre = document.getElementById('msLivre'), ersatz = livre && !livre.hidden && !nav.querySelector('button.an') ? 'marke' : '';
        [].forEach.call(box.querySelectorAll('.nl-ur'), function (u) {
          var b = nav.querySelector('button[data-ansicht="' + u.dataset.ansicht + '"]'), an = !!(b && b.classList.contains('an')) || u.dataset.ansicht === ersatz;
          var weg = (!b || b.hidden) && !an; if (u.parentNode.hidden !== weg) u.parentNode.hidden = weg; if (u.classList.contains('an') !== an) u.classList.toggle('an', an);
          if (an) { if (u.getAttribute('aria-current') !== 'true') u.setAttribute('aria-current', 'true'); } else if (u.hasAttribute('aria-current')) u.removeAttribute('aria-current');
        }); };
      new MutationObserver(function () { if (!plan) plan = requestAnimationFrame(abgleich); }).observe(nav, { attributes: true, attributeFilter: ['class', 'hidden'], subtree: true });
      abgleich();
    }
  }
  /* Jede Knopfreihe mit genau einem Goldknopf (Vorlage Visitors goldtropfen/EINBAU.md, Robert 05.12.2026: «Der soll rübergehen von einem nach dem anderen … wie so ein Venom-Schleim»).
     Je Reihe ein eigener Name; Reihen, die es mehrfach gibt oder die neu gezeichnet werden (Themen der Fotos), zählen mit (-1, -2 …). */
  var MULDEN = [['#msNav', 'button.an:not([hidden])', 'imprimerie-bereiche'], ['nav.reiter', 'button.an', 'imprimerie-editor-reiter'], ['#seitenwahl', 'button.an', 'imprimerie-seiten'],
    ['#startGruppen', 'button.an', 'imprimerie-arten'], ['#fotoGruppen .fo-reihe', 'button.an', 'imprimerie-fotos-thema'], ['#fotoFilter', 'button.an', 'imprimerie-editor-fotofilter'],
    ['#fotoLage', 'button.an', 'imprimerie-editor-fotoform']];
  function mulden() {   // Bewegung des Goldknopfs: goldtropfen.js (Robert 05.12.2026: «noch flüssiger und noch viel luxuriöser und eleganter»)
    if (!window.goldTropfen) return;
    MULDEN.forEach(function (m) {
      [].forEach.call(document.querySelectorAll(m[0]), function (c, i) {
        if (!c.classList.contains('nl-mulde')) c.classList.add('nl-mulde');
        var g = c.__goldTropfen; if (g && g.k && g.k.parentNode !== c) c.insertBefore(g.k, c.firstChild);   // Leiste neu gezeichnet (innerHTML): den Goldknopf samt Lage und Flug zurückhängen
        g = goldTropfen(c, m[1], m[2] + '-' + (i + 1));
        /* Reihen, deren Knöpfe per innerHTML neu kommen (Fotofilter im Editor, Seitenwahl, Arten): den Goldknopf sofort zurückhängen, bevor er das nächste Bild zeichnet */
        if (g && !c.__nlKnopfWache) { c.__nlKnopfWache = 1; new MutationObserver(function () { if (g.k.parentNode !== c) c.insertBefore(g.k, c.firstChild); }).observe(c, { childList: true }); }
      });
    });
  }

  /* Werkzeugleiste im Entwurf immer in einer vollen Reihe (Robert 06.12.2026: «Warum ist da oben bei den Sachen sind da so 2 Zeilen? Das sieht doch scheiße aus
     mit so einer Zeile da drunter noch, wenn der Rest leer ist»): passt sie mit Wörtern nicht in eine Reihe, bleiben nur die Zeichen (Titel beim Darüberfahren);
     reicht das nicht, werden die Knöpfe kleiner; zuletzt 3 × 3. Gemessen wird nur, wenn sich die Breite der Leiste ändert. */
  var STUFEN = ['', 'nl-knapp1', 'nl-knapp2', 'nl-knapp3'];   // nach der eigenen Zeile für die Seitenwahl
  function inselReihen(i) { var t = {}, n = 0; [].forEach.call(i.querySelectorAll(':scope > button'), function (b) { if (!b.offsetWidth) return; var y = Math.round(b.offsetTop); if (!(y in t)) { t[y] = 1; n++; } }); return n; }
  function insel() {
    var i = document.querySelector('.mitte .werkzeug .insel'); if (!i) return;
    if (!start.hidden) return;   // imprimerie-F24 Runde 2: solange die Übersicht offen ist, ist die Leiste des Entwurfs nicht zu sehen; ihr Messen erzwang nach jedem Bereichswechsel ein zweites Layout der ganzen Seite (68 ms gedrosselt)
    var sw = document.getElementById('seitenwahl'), schl = i.parentNode.clientWidth + ':' + (sw ? sw.offsetWidth : 0);   // Breite der Leiste und der Seitenwahl daneben
    if (!i.parentNode.__nlRO && window.ResizeObserver) { i.parentNode.__nlRO = 1; var ro = new ResizeObserver(function () { requestAnimationFrame(insel); });   /* gemeinsam-F45: insel() ändert die Grösse der Seitenwahl, die der Beobachter selbst sieht; im nächsten Bild statt im Beobachter (sonst «ResizeObserver loop» in WebKit) */ ro.observe(i.parentNode); if (sw) ro.observe(sw); }
    if (i.__nlBreit === schl) return;
    i.__nlBreit = schl; if (!i.offsetWidth) { i.__nlBreit = ''; return; }
    var w = i.parentNode;
    STUFEN.forEach(function (k) { if (k) i.classList.remove(k); });
    w.classList.add('nl-zwei');   // Seitenwahl immer in einer eigenen Zeile darunter (Robert 06.12.2026: «wenn ich aus dem Dokument rausklicke, dann wird das wieder so klein»): die Kopfzone bleibt mit und ohne Auswahl gleich hoch, das Blatt behält seine Grösse
    if (inselReihen(i) < 2) {
      /* imprimerie-F14 (Prüfung 07.12.2026, Sollsatz imprimerie-055): passen Leiste und Seitenwahl nebeneinander (1920 px), steht die Seitenwahl daneben.
         Gemessen an der Breite mit offener rechter Leiste, damit die Kopfzone mit und ohne Auswahl gleich bleibt (imprimerie-059). */
      var st0 = document.querySelector('.studio'), frei = w.clientWidth - (st0 && st0.classList.contains('rechts-zu') && innerWidth > 820 ? (innerWidth <= 1240 ? 284 : 320) : 0);
      if (sw && sw.offsetWidth && i.offsetWidth + 12 + sw.offsetWidth <= frei - 8) w.classList.remove('nl-zwei');
      return;
    }   // passt die Leiste nicht in eine Reihe: erst nur Zeichen, dann kleiner, zuletzt 5 + 5
    for (var st = 1; st < STUFEN.length && inselReihen(i) > 1; st++) { if (STUFEN[st - 1]) i.classList.remove(STUFEN[st - 1]); i.classList.add(STUFEN[st]); }
  }

  var lauf = 0, geplant = 0;
  function alles() { geplant = 0; if (lauf) return; lauf = 1; try { schmal(); rail(); wand(); rhaus(); koepfe(); titel(); reiter(); kreide(); fotoBoden(); mulden(); unter(); kacheln(); insel(); } finally { lauf = 0; } }
  function bald() { if (!geplant) { geplant = 1; requestAnimationFrame(alles); } }
  window.NL_NACHT = { alles: alles, kacheln: kacheln };   // kacheln: start.js ordnet «House pieces» schon beim Vorab-Bau (imprimerie-F24)   // reiterwechsel.js: im Seitenübergang sofort ordnen (dort wartet Safari mit dem nächsten Bild)
  /* Vorwärmen in Ruhezeiten (FLUESSIG.md Punkt 1, 06.12.2026): Helligkeit der Hausstück-Bilder (helligkeit() zeichnete beim ersten Besuch von «House pieces»
     jedes Bild auf eine Leinwand, 48 ms im Umschaltbild, dazu je nachgeladenem Bild ein weiteres langes Bild) und das Entschlüsseln der Bänder in den Köpfen.
     Kleine Portionen (höchstens 6 ms), Pause, solange gerade geklickt oder gescrollt wurde. Aussehen und Ergebnis bleiben gleich, nur der Zeitpunkt ändert sich. */
  var ruheBis = 0;
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { addEventListener(t, function () { ruheBis = performance.now() + 900; }, { capture: true, passive: true }); });
  function vorwaermen() {
    var arbeit = [], haus = window.DSHaus, M = window.DS && DS.M;
    [].forEach.call(start.querySelectorAll('.nl-lauf img, .nl-wand img'), function (im) { arbeit.push(function () { if (im.decode) im.decode().catch(function () {}); }); });
    if (haus && haus.index && M && M.basis) Object.keys(haus.index).forEach(function (id) {
      var x = haus.index[id]; (x.v || []).forEach(function (v) {
        var url = new URL(M.basis + v + '?f=1', location.href).href; if (url in hellMass) return;
        arbeit.push(function () { var im = new Image(); im.decoding = 'async'; im.src = url; if (DS.VB && DS.VB.halte) DS.VB.halte(im);   // imprimerie-F29: gehalten, beim Zeigen ohne Rückfrage an den Server
          return (im.decode ? im.decode() : Promise.reject()).then(function () { helligkeit(im, true); }, function () {}); });
      });
    });
    (function schritt() {
      if (!arbeit.length) return;
      if (performance.now() < ruheBis) return setTimeout(schritt, 300);
      var t0 = performance.now(), warte = [];
      while (arbeit.length && performance.now() - t0 < 6) { var r = arbeit.shift()(); if (r && r.then) warte.push(r); if (warte.length >= 2) break; }
      (warte.length ? Promise.all(warte) : Promise.resolve()).then(function () { setTimeout(schritt, 40); });
    })();
  }
  function los() {
    /* gemeinsam-F04 Teil 2: beim Start nur die sichtbaren Teile sofort (Leiste, Wand, Köpfe, Titel); Reiter, Kreide, Mulden und der Rest messen das Layout und
       laufen, sobald start.js die Übersicht aufbaut (der Wächter unten ruft bald()), spätestens in einer ruhigen Pause. Die Übersicht steht bis «bereit»
       verborgen, das Aussehen bleibt gleich. */
    try { schmal(); rail(); wand(); rhaus(); koepfe(); titel(); } catch (e) { /* alles() holt es nach */ }
    if (window.requestIdleCallback) requestIdleCallback(bald, { timeout: 1000 }); else setTimeout(bald, 600);
    var vw = 0; setTimeout(function warte() { if (window.DSHaus && window.DS && DS.M && DS.M.basis) return vorwaermen(); if (++vw < 30) setTimeout(warte, 1000); }, 2500);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.id === 'msNav' || (t.closest && t.closest('#msNav'))) continue; return bald(); }
    }).observe(start, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('ds:bereit', bald);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
