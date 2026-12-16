/* Chat auf der Website · TIDE Boutique Hotel Hamburg (13.12.2026; Kopie von Anfragen & Chat · KINILAW, der Kopie von Guests · The Cat & Gun: Texte auf Deutsch, per Sie, wie die Website). Kopie des Eckfensters «Gäste-Chat» der Culinarium-Website (website/assets/anfrage.js), ohne KI:
   Die Antworten liegen als Datei neben diesem Skript (antworten.json, geschrieben von «Publish» in Guests), gesucht wird hier im Browser
   (suche.js). Findet der Chat nichts, bietet er an, die Frage an das Haus zu schicken; Name und Kontakt sind freiwillig und so beschriftet.
   Einbau (erst in der Schlussrunde, durch den Website-Chat): <link rel="stylesheet" href="…/chat/chat.css"> und <script src="…/chat/chat.js" defer></script>
   Wahlweise am Skript: data-antworten="URL der Antwortdatei" · data-ziel="URL für Fragen an das Haus" (Standard /reception/api/formular, Weg des Werkzeugs)
   Bewegung nur über transform und opacity; keine Abdunklung, die Seite bleibt bedienbar; am Handy eine Lade von unten mit Griff.
   window.CG_CHAT stellt antwortHTML() bereit, damit «Try the chat» im Werkzeug dieselben Antworten zeigt wie die Website. */
(function () {
  'use strict';
  var D = document, ich = D.currentScript;
  var BASIS = ich && ich.src ? ich.src.replace(/[^\/]*(\?.*)?$/, '') : '';
  var ANTWORTEN = (ich && ich.getAttribute('data-antworten')) || BASIS + 'antworten.json';
  var ZIEL = (ich && ich.getAttribute('data-ziel')) || '/reception/api/formular';
  var NUR_WERKZEUG = !!(ich && ich.hasAttribute('data-nur-werkzeug'));
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ZURUECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>';
  var PFEIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  var NEU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5V5H5"/></svg>';
  var BLASE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  /* Prüfung 07.12.2026 reception-F74: Name des Hauses, Einleitung und Vorschläge kommen aus der Antwortdatei (antworten.json: haus, start, karten),
     geschrieben von «Publish» aus haus.json; hier steht nichts mehr fest über das Haus. data-haus am Skript gilt, bis die Datei geladen ist. */
  var KARTEN = [];
  var HAUS = (ich && ich.getAttribute('data-haus')) || '';
  function hausName() { return (daten && daten.haus) || HAUS; }
  function fussText() { var n = hausName(); return 'Die Antworten kommen von ' + (n ? esc(n) : 'uns') + '. Eine Frage, die Sie senden, geht nur an das Haus.'; }
  function hausSetzen() {
    if (!cc) return; var n = hausName();
    cc.setAttribute('aria-label', n ? 'Fragen an ' + n : 'Fragen Sie uns');
    var k = cc.querySelector('.cc__kopf div span'); if (k) { k.textContent = n; k.hidden = !n; }
    var f = cc.querySelector('.cc__fuss'); if (f) f.innerHTML = fussText();
  }

  /* Antworttext lesbar setzen wie im Werkzeug (antwortHTML der Vorlage): Zeilen mit «- » werden eine Liste, «Name: Wert» mit dem Namen hervorgehoben
     Teile mit « · » stehen je auf einer eigenen Zeile, damit kein «·» am Rand einer Zeile hängen bleibt (wie «From» in der persönlichen Antwort). */
  function textHTML(t) {
    var z = String(t || '').split('\n'), h = '', liste = [];
    var fertig = function () { if (liste.length) { h += '<ul>' + liste.map(function (x) { var m = x.match(/^(.{2,60}?):\s*(.+)$/); var lang = m && /[A-Za-zÄÖÜäöü]{3,}/.test(m[2]) && m[2].length > 16;   /* KINILAW: Gerichte mit Satz statt Preis stehen untereinander */
      return '<li' + (lang ? ' class="cc__lang"' : '') + '>' + (m ? '<b>' + esc(m[1]) + '</b> <span>' + esc(m[2]) + '</span>' : esc(x)) + '</li>'; }).join('') + '</ul>'; liste = []; } };
    z.forEach(function (x) { if (/^\s*(Auf der Karte|On the menu):\s*$/.test(x)) return;   /* KINILAW: Vorsatz nur für die Suche (suche.js gerichte()) */
    var m = x.match(/^\s*[-•]\s+(.*)$/); if (m) liste.push(m[1]); else { fertig(); if (x.trim()) h += '<p>' + x.split(/\s+·\s+/).map(esc).join('<br>') + '</p>'; } });
    fertig(); return h;
  }
  function sichererLink(h) { h = String(h || ''); return /^(https:\/\/|\/[^\/])/.test(h) ? h : ''; }
  function antwortHTML(a, bilderBasis) {
    var l = a.link && sichererLink(a.link.href), b = a.bild ? (bilderBasis == null ? BASIS : bilderBasis) + a.bild : '';
    return '<div class="cc__a" data-sprache-nicht><span class="cc__a-k">' + esc(a.frage) + '</span>' + (b ? '<img class="cc__a-bild" src="' + esc(b) + '" alt="" loading="lazy" decoding="async">' : '') +
      textHTML(a.antwort) + (l ? '<a class="cc__a-link" href="' + esc(l) + '"' + (/^https/.test(l) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a.link.text || 'Öffnen') + PFEIL + '</a>' : '') + '</div>';
  }
  window.CG_CHAT = { antwortHTML: antwortHTML, textHTML: textHTML, KARTEN: KARTEN };
  if (NUR_WERKZEUG) return;

  var daten = null, laden = null, cc, ccLog, ccKnopf, gespraech = 0;
  function suche() {
    if (window.CG_SUCHE) return Promise.resolve();
    return new Promise(function (ok, nein) { var s = D.createElement('script'); s.src = BASIS + 'suche.js'; s.onload = ok; s.onerror = nein; D.head.appendChild(s); });
  }
  function holeAntworten() {
    if (daten) return Promise.resolve(daten);
    if (!laden) laden = Promise.all([suche(), fetch(ANTWORTEN, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })])
      .then(function (x) {
        var stand = x[1];
        if (!stand || !Array.isArray(stand.antworten)) throw new Error('Antwortdatei');
        daten = stand;
        return daten;
      }).catch(function (e) { laden = null; throw e; });
    return laden;
  }
  /* Oberflächen-Prüfung Punkt 47 (Robert 06.12.2026: nichts schwebt über einem anderen Knopf): Liegt «Ask us» über einem Knopf oder Link der Website
     (am Handy etwa «Call» im ersten Bild oder «Pool & Bar» beim Scrollen), tritt er zurück, bis die Stelle frei ist. Gemessen nur beim Halt des Scrollens
     und bei Grössenänderung, an fünf Punkten der Knopffläche. */
  function freiHalten() {
    var uhr = 0;
    function liegtUeber() {
      var r = ccKnopf.getBoundingClientRect(), n = 0, pkt = [[r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.right - 6, r.bottom - 6], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
      for (; n < pkt.length; n++) {
        var unter = D.elementsFromPoint ? D.elementsFromPoint(pkt[n][0], pkt[n][1]) : [];
        for (var k = 0; k < unter.length; k++) {
          var e = unter[k]; if (ccKnopf.contains(e) || (cc && cc.contains(e))) continue;
          var a = e.closest && e.closest('a[href], button, [role="button"]');
          if (a && !ccKnopf.contains(a) && !(cc && cc.contains(a))) return true;
        }
      }
      return false;
    }
    function pruefen() { uhr = 0; if (!ccKnopf || (cc && !cc.hidden)) return; ccKnopf.classList.toggle('cc-knopf--weg', liegtUeber()); }
    function bald() { clearTimeout(uhr); uhr = setTimeout(pruefen, 120); }
    window.addEventListener('scroll', bald, { passive: true });
    window.addEventListener('resize', bald);
    window.addEventListener('load', bald);
    bald();
  }
  function bauen() {
    ccKnopf = D.createElement('button'); ccKnopf.type = 'button'; ccKnopf.className = 'cc-knopf'; ccKnopf.setAttribute('aria-expanded', 'false'); ccKnopf.setAttribute('aria-controls', 'cc');
    ccKnopf.innerHTML = '<span class="cc-knopf__t"><b class="cc-knopf__auf">Fragen Sie uns</b><b class="cc-knopf__zu" aria-hidden="true">Schliessen</b></span>' +
      '<i><span class="cc-knopf__c">' + BLASE + '</span><span class="cc-knopf__x" aria-hidden="true">' + ZURUECK + '</span></i>';
    cc = D.createElement('section'); cc.className = 'cc'; cc.id = 'cc'; cc.setAttribute('aria-label', 'Fragen Sie uns'); cc.setAttribute('data-sprache-nicht', ''); cc.hidden = true;
    cc.innerHTML = '<button class="cc__griff" type="button" aria-label="Schliessen"><i></i></button>' +
      '<header class="cc__kopf"><span class="cc__c" aria-hidden="true"></span><div><b>Fragen Sie uns</b><span></span></div>' +
      '<button class="cc__neu" type="button" aria-label="Neu beginnen" title="Neu beginnen">' + NEU + '</button>' +
      '<button class="cc__zu" type="button" aria-label="Schliessen" title="Schliessen">' + ZURUECK + '</button></header>' +
      '<div class="cc__log" aria-live="polite"></div>' +
      '<form class="cc__feld" novalidate><label><span class="cc-vh">Ihre Frage</span><textarea name="frage" rows="1" maxlength="600" placeholder="Ihre Frage" enterkeyhint="send"></textarea></label>' +
      '<button class="cc__send" type="submit" aria-label="Fragen">' + PFEIL + '</button></form>' +
      '<p class="cc__fuss">' + fussText() + '</p>';
    D.body.appendChild(cc); D.body.appendChild(ccKnopf);
    ccLog = cc.querySelector('.cc__log'); hausSetzen();
    freiHalten();
    ccKnopf.addEventListener('click', function () { cc.hidden ? auf() : zu(); });
    cc.querySelector('.cc__zu').addEventListener('click', zu);
    cc.querySelector('.cc__griff').addEventListener('click', zu);
    cc.querySelector('.cc__neu').addEventListener('click', start);
    var feld = cc.querySelector('textarea');
    feld.addEventListener('input', function () { feld.style.height = 'auto'; feld.style.height = Math.min(feld.scrollHeight, 120) + 'px'; });
    feld.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); fragen(feld.value); } });
    cc.querySelector('.cc__feld').addEventListener('submit', function (e) { e.preventDefault(); fragen(feld.value); });
    cc.addEventListener('click', function (e) {
      var v = e.target.closest('[data-frage]'); if (v) { fragen(v.getAttribute('data-frage')); return; }
      var w = e.target.closest('[data-weiter]'); if (w) { weitergeben(w.closest('.cc__b'), w.getAttribute('data-weiter')); w.remove(); }
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cc && !cc.hidden) zu(); });
    var y0 = null;   // Lade am Handy: am Griff nach unten ziehen schliesst
    cc.querySelector('.cc__griff').addEventListener('pointerdown', function (e) { y0 = e.clientY; });
    addEventListener('pointerup', function (e) { if (y0 !== null && e.clientY - y0 > 60) zu(); y0 = null; });
    start();
  }
  /* Vorschläge: aus der Antwortdatei (Julie fügt sie in Guests hinzu oder entfernt sie) */
  function karten() { return daten && Array.isArray(daten.karten) ? daten.karten : KARTEN; }
  function kartenHTML() { var k = karten(); return k.length ? '<div class="cc__karten">' + k.map(function (k) { return '<button type="button" data-frage="' + esc(k[2]) + '"><b>' + esc(k[0]) + '</b>' + (k[1] ? '<span>' + esc(k[1]) + '</span>' : '') + '</button>'; }).join('') + '</div>' : ''; }
  function startText() { var t = daten && typeof daten.start === 'string' ? daten.start.trim() : ''; return (t ? t + ' ' : '') + 'Weiss ich etwas nicht, können Sie Ihre Frage an das Haus schicken.'; }
  function start() {
    var stand = ++gespraech;
    ccLog.innerHTML = '';
    var zeigen = function () {
      if (stand !== gespraech) return;
      hausSetzen();
      if (!ccLog.firstElementChild) ccLog.innerHTML = '<div class="cc__start"><h3>Was möchten Sie wissen?</h3><p>' + esc(startText()) + '</p>' + kartenHTML() + '</div>';
    };
    if (daten) { zeigen(); return; }
    holeAntworten().then(zeigen, zeigen);
  }
  function auf() {
    if (!cc) bauen();
    cc.hidden = false; void cc.offsetWidth; D.documentElement.classList.add('cc-offen'); ccKnopf.setAttribute('aria-expanded', 'true');
    holeAntworten().catch(function () {});
    if (matchMedia('(min-width:861px)').matches) setTimeout(function () {
      if (D.documentElement.classList.contains('cc-offen')) cc.querySelector('.cc__feld textarea').focus({ preventScroll: true });
    }, 350);
  }
  function zu() {
    if (!cc || cc.hidden) return;
    D.documentElement.classList.remove('cc-offen'); ccKnopf.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!D.documentElement.classList.contains('cc-offen')) { cc.hidden = true; window.dispatchEvent(new Event('resize')); } }, 560);   // freiHalten prüft nach dem Schliessen
    ccKnopf.focus({ preventScroll: true });
  }
  function blase(wer, html) { var p = D.createElement('div'); p.className = 'cc__b cc__b--' + wer; p.innerHTML = html; ccLog.appendChild(p); return p; }
  function telefon() { return daten && daten.kontakt && daten.kontakt.telefon ? ' oder rufen Sie an: ' + esc(daten.kontakt.telefon) : ''; }
  function fragen(q) {
    q = String(q || '').trim(); var feld = cc.querySelector('.cc__feld textarea');   // nicht das Feld von «Send to the house», das davor im Verlauf steht
    if (!q) return;
    var stand = gespraech;
    var s = ccLog.querySelector('.cc__start'); if (s) s.remove();
    blase('gast', '<p>' + esc(q) + '</p>'); feld.value = ''; feld.style.height = '';
    holeAntworten().then(function (d) {
      if (stand !== gespraech) return;
      var r = window.CG_SUCHE.finde(q, d.antworten || []);
      if (r.treffer.length) {
        var b = blase('haus', r.treffer.map(function (a) { return antwortHTML(a); }).join(''));
        b.insertAdjacentHTML('beforeend', '<button type="button" class="cc__klein" data-weiter="' + esc(q) + '">Nicht, was Sie gefragt haben? An das Haus schicken</button>');
      } else {
        var b2 = blase('haus', '<p>Darauf habe ich noch keine Antwort. Möchten Sie Ihre Frage an das Haus schicken? Sobald die Antwort eingetragen ist, kennt sie auch der Chat.</p>');
        weitergeben(b2, q);
      }
    }).catch(function () {
      if (stand === gespraech) blase('haus', '<p>Der Chat kann seine Antworten gerade nicht laden. Bitte versuchen Sie es gleich noch einmal' + telefon() + '.</p>');
    }).then(function () { if (stand === gespraech) ccLog.scrollTop = ccLog.scrollHeight; });
  }
  /* Prüfung 07.12.2026 reception-F33: das Fallen-Feld für Programme heisst nicht mehr «website» (Autofill und Passwort-Manager füllten es, die Frage ging still verloren);
     der Schlüssel in der Nachricht bleibt «website», wie Server und Worker ihn prüfen */
  function weitergeben(nach, q) {   // die Frage an das Haus: Name und Kontakt freiwillig
    [].forEach.call(ccLog.querySelectorAll('.cc__weiter'), function (x) { x.remove(); });   // nur die jüngste Frage bietet das an
    var f = D.createElement('form'); f.className = 'cc__weiter'; f.noValidate = true;
    f.innerHTML = '<p class="cc__weiter-k">An das Haus schicken</p>' +
      '<label><span>Ihre Frage</span><textarea name="frage" rows="2" maxlength="1200">' + esc(q) + '</textarea></label>' +
      '<label><span>Name <em>freiwillig</em></span><input name="name" autocomplete="name" maxlength="120"></label>' +
      '<label><span>Telefon oder E-Mail <em>freiwillig</em></span><input name="kontakt" autocomplete="email" maxlength="160"></label>' +
      '<p class="cc__weiter-t">Hinterlassen Sie einen Kontakt nur, wenn Sie eine persönliche Antwort möchten. Ohne Kontakt geht Ihre Frage ohne Ihren Namen an das Haus.</p>' +
      '<input class="cc-falle" name="cc_x7q" type="text" tabindex="-1" autocomplete="off" data-lpignore="true" data-1p-ignore data-form-type="other" aria-hidden="true">' +
      '<button class="cc__schritt" type="submit">An das Haus schicken</button><p class="cc__fehler" role="alert" hidden></p>';
    nach.after(f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fe = f.querySelector('.cc__fehler'), kn = f.querySelector('[type=submit]');
      if (kn.disabled) return;
      var wert = function (n) { return String(f.elements.namedItem(n).value || '').trim(); };
      if (wert('frage').length < 2) { fe.hidden = false; fe.textContent = 'Bitte schreiben Sie Ihre Frage.'; return; }
      fe.hidden = true; kn.disabled = true; kn.textContent = 'Wird gesendet …';
      var kontakt = wert('kontakt');
      var koerper = JSON.stringify({ frage: wert('frage'), name: kontakt ? wert('name') : '', kontakt: kontakt, website: wert('cc_x7q'), seite: location.pathname });
      var meldung = '';
      fetch(ZIEL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: koerper })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (r.ok && j.ok) return;
            if (r.status === 422 && /^(FORM|LIMIT) · /.test(j.fehler)) meldung = j.fehler.replace(/^[A-Z]+ · /, '');
            if (r.status === 413) meldung = 'Bitte kürzen Sie Ihre Frage.';
            if (r.status === 429) meldung = 'Bitte warten Sie eine Minute.';
            throw new Error(String(r.status));
          });
        })
        .then(function () {
          var p = D.createElement('div'); p.className = 'cc__b cc__b--haus';
          p.innerHTML = '<p>Danke. Ihre Frage ist beim Haus.' + (kontakt ? ' Sie bekommen vielleicht eine persönliche Antwort.' : '') + ' Sobald die Antwort eingetragen ist, steht sie hier im Chat.</p>';
          f.replaceWith(p);
        })
        .catch(function () { fe.hidden = false; fe.textContent = meldung ? meldung + ' Ihr Text ist noch da.' : 'Die Frage konnte nicht gesendet werden. Ihr Text ist noch da. Bitte versuchen Sie es noch einmal' + telefon() + '.'; kn.disabled = false; kn.textContent = 'An das Haus schicken'; })
        .then(function () { ccLog.scrollTop = ccLog.scrollHeight; });
    });
    ccLog.scrollTop = ccLog.scrollHeight;
  }
  /* Öffnen auch über Links: href="#chat" oder data-chat */
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#chat"], [data-chat]');
    if (!a) return; e.preventDefault(); auf();
  });
  function los() { if (!ccKnopf) bauen(); if (location.hash === '#chat') auf(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', los); else los();
})();
