/* Print & feed · sanftes Laden (Robert 05.12.2026 über den Oberchat: «die Seiten müssen halt viel geiler und entspannter laden. Sachen sollen von unten
   reingeschwebt kommen»). Erscheint eine Ansicht (Seite geladen, Bereich gewählt, Editor geöffnet (#start wird hidden), Reiter im Editor gewechselt), schweben die Stücke im Bild,
   die sich noch nicht selbst bewegen, nacheinander von unten herein (22 px, 0,7 s, weich auslaufend, Staffel 60 ms, höchstens sechs
   Stufen, die Ansicht steht nach etwa 1 s). Die eigenen Effekte (Titel rollen, Kreidetafel, Stücke schweben) bleiben: was selbst eine Bewegung hat, wird
   nicht angefasst, es wird nur in seine ruhigen Teile hineingeschaut. Seitenleiste, Kopfleisten, Reiter und Gold schweben nie mit.
   Bewegung nach der gemeinsamen Vorgabe (Robert 06.12.2026 über den Oberchat, bewegung.css): 48 px, .94, Deckkraft, Unschärfe 8 px in den ersten 60 %
   (höchstens zwölf Stücke je Ansicht), 900 ms (Zeilen 700 ms), Kurve cubic-bezier(.16,1,.3,1), Staffel 70 ms Reihe für Reihe, höchstens 490 ms.
   Titel rollen Wort für Wort aus ihrer Maske hoch (105 % auf 0), sobald 15 % davon im Bild sind; Karten mit eigenem Auftritt (feder.js) spielen
   bei jedem neuen Besuch einer Ansicht neu.
   Langsamer (Robert 06.12.2026 über den Oberchat: «… das passiert alles zu schnell»): Karten 1300 ms, Zeilen 1000 ms, Titel 1400 ms mit 110 ms je Zeile,
   Staffel 110 ms, höchstens 800 ms. Wege, Grösse und Unschärfe wie vorher.
   Wiederkehr (Robert 06.12.2026: «in beide Richtungen immer wieder … Egal wie oft ich hoch oder runter scrolle»): Titel und die Zeilen der Köpfe spielen
   bei jedem Eintritt ins Bild neu, nach unten und nach oben (wiederkehr.js). */
(function () {
  'use strict';
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var AUS = '.nl-platz, .ms-leiste, .nl-schmal, #msNav, nav.reiter, .nl-mulde, .nl-knopf, .hs, .hk, .pf-zurueck, .ms-kopf, header.kopf, script, style, link, template';
  /* Stücke mit eigenem Auftritt, der erst nach dem ersten Bild startet (Inseln im Editor, studio.css auf): nie mitschweben */
  var SPAETER = '.insel, [data-fd], .nl-zeilen, .wo-sb__zier, .wo-sb__satz, .wo-sb__kn, .wo-sb__h';   // Kopfzeilen bewegt bewegung.css
  var EX = 'cubic-bezier(.16,1,.3,1)';
  var NIE = AUS + ', ' + SPAETER;

  function bewegt(el, mitInnen) {
    if (!el.getAnimations) return false;
    return el.getAnimations(mitInnen ? { subtree: true } : undefined).some(function (a) { return a.playState === 'running' || a.playState === 'paused' || a.pending; });
  }
  function sammle(el, out, H, tiefe) {
    if (tiefe > 6) return;
    for (var i = 0; i < el.children.length; i++) {
      var k = el.children[i];
      if (k.hidden || k.matches(NIE) || k.classList.contains('nl-hoch')) continue;
      var r = k.getBoundingClientRect();
      if (!r.width || !r.height || r.top > H - 8 || r.bottom < 0) continue;
      var cs = getComputedStyle(k);
      if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.position === 'fixed' || cs.display === 'contents') continue;
      if (bewegt(k, false)) continue;
      /* enthält Reiter, Gold oder ein Stück mit eigenem Auftritt: nur in die ruhigen Teile hineinschauen */
      if (!bewegt(k, true) && !k.querySelector(NIE)) { out.push(k); continue; }
      sammle(k, out, H, tiefe + 1);
    }
  }
  function schweben(wurzeln) {
    var out = [], H = innerHeight;
    wurzeln.forEach(function (w) { if (w && !bewegt(w, false)) sammle(w, out, H, 0); });
    var reihe = -1, oben = null, blur = window.__nlBlur = window.__nlBlur || { n: 0 };
    out.map(function (el) { return { el: el, r: el.getBoundingClientRect() }; })
      .sort(function (a, b) { return (Math.round(a.r.top / 24) - Math.round(b.r.top / 24)) || (a.r.left - b.r.left); })
      .forEach(function (x) {
        var el = x.el; if (oben === null || Math.abs(x.r.top - oben) > 24) { reihe++; oben = x.r.top; }
        var mitBlur = blur.n < 12; if (mitBlur) blur.n++;
        var von = { opacity: 0, translate: '0 48px', scale: '.94', offset: 0 }, bis = { opacity: 1, translate: '0 0', scale: '1', offset: 1 };
        if (mitBlur) { von.filter = 'blur(8px)'; bis.filter = 'blur(0px)'; }
        var k = mitBlur ? [von, { filter: 'blur(0px)', offset: .6 }, bis] : [von, bis];
        /* als eigene Bewegung über allem (Web Animations): ersetzt keine Bewegung der Seitenregeln und lässt nach dem Ende nichts zurück */
        el.classList.add('nl-hoch'); el.style.willChange = 'translate, scale, opacity' + (mitBlur ? ', filter' : '');
        var a = el.animate(k, { duration: x.r.height < 80 ? 1000 : 1300, delay: Math.min(reihe * 110, 800), easing: EX, fill: 'backwards' });
        var weg = function () { el.classList.remove('nl-hoch'); el.style.willChange = ''; if (mitBlur) blur.n = Math.max(0, blur.n - 1); };
        a.onfinish = weg; a.oncancel = weg;
      });
  }
  /* Titel: Wort für Wort in eine Maske, Zeile für Zeile hoch */
  /* .ms-titel .wo-sb__h: die Hausschicht (oberflaeche.js) setzt die Überschrift der Ansicht in den Kopf, bevor die Kreidetafel (nacht.js) im nächsten Bild steht;
     ohne diese Regel stand «Colours & fonts» ein Bild lang ohne Maske da (Oberchat 06.12.2026: kein Flackern) */
  var TITEL = '#start .nl-kreide :is(h1,h2), #start .ms-zeile > h2, #start .ms-titel > h1, #start .ms-titel .wo-sb__h';
  function masken(h) {
    if (h.querySelector('.nl-zm')) return;
    var ww = h.querySelectorAll('.wo-w');
    if (ww.length) [].forEach.call(ww, function (w) { var m = document.createElement('span'); m.className = 'nl-zm'; m.setAttribute('data-sprache-nicht', ''); w.parentNode.insertBefore(m, w); m.appendChild(w); });
    else (function geh(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { if (!c.matches('svg, img, br')) geh(c); return; }
        if (c.nodeType !== 3 || !c.textContent.trim()) return;
        var f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
          var m = document.createElement('span'), w = document.createElement('span'); m.className = 'nl-zm'; m.setAttribute('data-sprache-nicht', '');   /* KINILAW: Wörter eines schon übersetzten Titels nicht einzeln nachschlagen */
          w.className = 'nl-zw'; w.textContent = t; m.appendChild(w); f.appendChild(m);
        });
        c.parentNode.replaceChild(f, c);
      });
    })(h);
  }
  /* rolle in zwei Teilen (FLUESSIG-VORGEHEN-VISITORS Punkt 6, erst schreiben, dann einmal messen): zeilen() liest nur, spiele() schreibt nur */
  function zeilen(h) {
    var ws = [].map.call(h.querySelectorAll('.nl-zm'), function (m) { return m.firstElementChild; }).filter(Boolean);
    var zeile = -1, oben = null;
    return ws.map(function (w) { var t = w.parentNode.offsetTop; if (oben === null || Math.abs(t - oben) > 4) { zeile++; oben = t; } return [w, zeile]; });
  }
  function spiele(h, l) {
    l.forEach(function (x) { x[0].animate([{ translate: '0 105%' }, { translate: '0 0' }], { duration: 1400, delay: Math.min(x[1] * 110, 800), easing: EX, fill: 'backwards' }); });
    h.classList.remove('nl-zwart');
  }
  function rolle(h) { spiele(h, zeilen(h)); }
  /* Titel und Zeilen der Köpfe kommen bei jedem Eintritt wieder (Vorlage wiederkehr.js): ganz aus dem Bild warten Titel verdeckt in ihrer Maske,
     die Zeilen der Köpfe (Zier, Satz, Knöpfe, Foto) ruhen und spielen beim nächsten Eintritt ihren Auftritt aus dem Kleid neu */
  var KZ = '.wo-sb__zier, .wo-sb__satz, .wo-sb__kn, .wo-sb__foto';
  var wkT = null, tio = window.Wiederkehr && 'IntersectionObserver' in window ? {
    w: function () { return wkT || (wkT = Wiederkehr({ wurzel: document.querySelector('#start .ms-haupt'),
      an: function (el) { if (el.matches(KZ)) el.classList.remove('nl-ruht'); else rolle(el); },
      aus: function (el) { if (el.matches(KZ)) el.classList.add('nl-ruht'); else el.classList.add('nl-zwart'); } })); },
    observe: function (el) { this.w().beobachte(el); }, unobserve: function (el) { this.w().lass(el); }, schon: function (el) { var w = this.w(); if (w.schon) w.schon(el); }
  } : null;
  /* im Bild wie beim Beobachter (wiederkehr.js): 15 % des Stücks oder ein Viertel der Fensterhöhe */
  function imBild(el) { var r = el.getBoundingClientRect(), H = innerHeight, h = Math.min(r.bottom, H) - Math.max(r.top, 0); return h > 0 && (h >= r.height * .15 || h >= H * .25); }
  /* neuer Besuch einer Ansicht: Titel warten verdeckt in ihrer Maske, Karten spielen neu, Unschärfe zählt von vorn */
  /* Kein Flackern, Titel ohne Wartezeit (Robert 06.12.2026 über den Oberchat: «dann flackern die ganzen Bilder und die Startbilder und die Texte einmal» ·
     «dann brauchen die großen Überschriften immer einen Moment zu lange, bis sie rauskommen»): der Besuch läuft im selben Augenblick wie der Wechsel,
     vor dem ersten Bild der neuen Ansicht. Was im Bild ist, startet sofort: Titel rollen aus der Maske, die ruhenden Kopfzeilen spielen ihren Auftritt.
     Vorher kam erst ein Bild mit dem alten Stand (Titel und Zeilen stehend), dann verdeckt, dann der Auftritt, sobald der Beobachter meldete. Wege,
     Dauer und Kurve bleiben. Jedes Stück startet je Besuch genau einmal (__nlB, wiederkehr.schon). */
  var besuchNr = 0;
  function besuch(wurzel, nr) {
    if (!wurzel) return;
    /* imprimerie-F24 (09.12.2026): die Karten gehen erst nach dem Lesen auf den Anfang (NL_FEDER.neu schreibt Klassen an alle Karten); vorher las getClientRects
       danach einen frisch veränderten Stand und die Seite wurde im Umschaltbild ein weiteres Mal aufgebaut. Die Titel liegen nicht in den Karten. */
    var neuB = nr === undefined;
    if (neuB) { nr = ++besuchNr; window.__nlBlur = { n: 0 }; }
    if (!tio) { if (neuB && window.NL_FEDER) NL_FEDER.neu(wurzel); return; }
    /* erst alles lesen (ein Aufbau), dann alles schreiben, dann einmal die Zeilen der Titel lesen, dann die Auftritte starten (Visitors Punkt 6) */
    var T = [], Z = [];
    [].forEach.call(wurzel.querySelectorAll(TITEL.replace(/#start /g, '')), function (h) {
      if ((h.__nlB === nr && h.querySelector('.nl-zm')) || !h.getClientRects().length) return;   // gleiche Überschrift im selben Besuch: nur noch einmal, wenn ihre Wörter neu gesetzt wurden
      T.push([h, imBild(h)]);
    });
    [].forEach.call(wurzel.querySelectorAll(KZ), function (z) {
      if (z.__nlB === nr || !z.closest('.ms-haupt')) return;
      Z.push([z, !!z.getClientRects().length && imBild(z)]);
    });
    if (neuB && window.NL_FEDER) NL_FEDER.neu(wurzel);
    T.forEach(function (x) { var h = x[0]; h.__nlB = nr; masken(h); h.classList.add('nl-zeilen'); tio.unobserve(h); if (!x[1]) h.classList.add('nl-zwart'); });
    Z.forEach(function (x) { var z = x[0]; z.__nlB = nr; tio.unobserve(z); if (x[1]) { z.classList.remove('nl-ruht'); tio.schon(z); } });
    var L = T.map(function (x) { return x[1] ? zeilen(x[0]) : null; });
    T.forEach(function (x, i) { if (x[1]) { spiele(x[0], L[i]); tio.schon(x[0]); } tio.observe(x[0]); });
    Z.forEach(function (x) { tio.observe(x[0]); });
    return nr;
  }
  /* sofort besuchen, im nächsten Bild nur noch, was die Hausschicht inzwischen neu gesetzt hat (gleicher Besuch, nichts startet doppelt) */
  function besucheJetzt(wurzel, mitSchweben) {
    var nr = besuch(wurzel); if (mitSchweben) schweben([wurzel]);
    bald(function () { besuch(wurzel, nr); });
  }
  /* im nächsten Bild vor dem Zeichnen, damit die eigenen Effekte schon gesetzt sind und nichts kurz aufblitzt */
  function bald(f) { requestAnimationFrame(f); }

  function los() {
    var start = document.getElementById('start'); if (!start) return;
    var zu = function () { return start.hidden; };
    var war = { bereit: start.classList.contains('bereit'), an: !zu(), bereich: '', reiter: '' };
    var haupt = function () { return start.querySelector('.ms-haupt'); };
    /* gewählter Bereich = die sichtbare Ansicht (der Goldknopf springt schon vor dem Wechsel, reiterwechsel.js) */
    var ANS = ['msStuecke', 'msStart', 'msEvents', 'msAbteilungen', 'msHinweise', 'msNewsletter', 'msDetail', 'msMeine', 'msFreigegeben', 'msNeu', 'msFotos', 'msMarke', 'msLivre'];
    var anB = function () { for (var i = 0; i < ANS.length; i++) { var e = document.getElementById(ANS[i]); if (e && !e.hidden) return ANS[i]; } return ''; };
    var anR = function () { var b = document.querySelector('nav.reiter button.an'); return b ? b.textContent : ''; };
    war.bereich = anB(); war.reiter = anR();
    if (war.bereit) besucheJetzt(start, true);
    /* Die Hausschicht setzt Köpfe und Überschriften zum Teil erst nach dem Besuch ein (Colours & fonts): neu eingesetzte Überschriften der offenen Ansicht
       bekommen ihre Maske und ihren Auftritt noch vor dem Zeichnen, nach dem Teilen in Wörter durch das Kleid (zwei Mikroaufgaben später) */
    new MutationObserver(function (l) {
      if (!besuchNr || zu()) return;
      for (var i = 0; i < l.length; i++) if (l[i].addedNodes.length) {
        var nr = besuchNr; Promise.resolve().then(function () { return Promise.resolve(); }).then(function () { var h = haupt(); if (h && nr === besuchNr && !zu()) besuch(h, nr); });
        return;
      }
    }).observe(start, { childList: true, subtree: true });
    new MutationObserver(function () {
      var bereit = start.classList.contains('bereit'), an = !zu(), bereich = anB(), reiter = anR();
      if (bereit && !war.bereit) besucheJetzt(start, true);
      else if (bereit && an && war.an && bereich !== war.bereich) besucheJetzt(haupt(), true);
      if (war.an && !an && bereit) bald(function () { schweben([document.querySelector('main.studio')]); });
      else if (!an && reiter !== war.reiter) bald(function () { schweben([document.querySelector('aside.links section.tab.an')]); });
      war = { bereit: bereit, an: an, bereich: bereich, reiter: reiter };
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
