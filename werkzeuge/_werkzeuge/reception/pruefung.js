/* Prüfseite von Guests (pruefung.html, Kopie von La Réception des Culinarium): eigenes Skript, weil die Website online keine eingebetteten Skripte zulässt (CSP). */
(function () {
  var LEX = {
    REQUEST: ['«This inquiry no longer exists.»', 'It was deleted in another window, or it was older than twelve months.', 'Press «Reload». The list then shows what is there now.'],
    FORM: ['A guest cannot send a question from the chat.', 'Die Frage war leer oder die Telefonnummer oder E-Mail-Adresse war ungültig. Der Gast sieht einen Hinweis im Chat.', 'Nothing to do: the guest corrects it. If many guests see it, look at the chat on the website.'],
    INPUT: ['An entry was refused.', 'A field was empty, too long or in the wrong form.', 'Read the hint in the message and change the field. Your text stays in the window.'],
    DATE: ['«Please pick a date from the calendar.»', '«Valid until» had a date that does not exist.', 'Pick the date in the calendar, or leave the field empty for no end.'],
    PHOTO: ['A photo could not be added.', 'The file is not a photo (only JPG, PNG or WebP), cannot be opened, or is too large even after it was made smaller.', 'Choose another photo. Small photos (under 600 px) work, but look soft.'],
    CONFLICT: ['«Someone changed the answers in another window.»', 'Two windows had the tool open; the other one saved first. Nothing was overwritten.', 'Copy your text, press «Reload», look at what the other window changed, and add your text again.'],
    NOTHING: ['«Nothing changed, nothing published.»', 'The draft is the same as the answers file on the website.', 'Nothing to do.'],
    BUSY: ['«Publishing is already running.»', 'Someone pressed «Publish» a moment ago, maybe in another window.', 'Wait a few seconds and look at the bar at the bottom.'],
    CHECK: ['«The answers file did not check out. The website is unchanged.»', 'After writing, the file was read back and was not exactly what was checked. The old file is back.', 'Press «Publish» again. If it happens again: write down the time and the message.'],
    HISTORY: ['«This version does not exist.»', 'The earlier version was removed or never published.', 'Open «Earlier versions» again and pick another one.'],
    PUBLISH: ['Changes wait, or nothing is published yet.', 'Answers you saved are in the draft. The chat on the website only knows what was published.', 'Press «Publish» in the bar at the bottom.'],
    ANSWERS: ['The base answers are missing.', 'steckbrief.json is missing or damaged.', 'Erstellen Sie die Datei mit dem Skript _bau/steckbrief_bau.py aus den TIDE-Webseiten neu.'],
    FILE: ['A file is damaged.', 'A stored file cannot be read and has no good backup.', 'Look under «Data» above. Write down the time and the message.'],
    SIZE: ['«This is too large.»', 'More than 200 kB in one request (9 MB for a photo, 12 kB for a chat question).', 'Make the text shorter or choose a smaller photo.'],
    LIMIT: ['«Too many requests in a short time.»', 'Protection against mistakes and attacks: at most 900 calls, 120 changes and 6 chat questions per minute and sender.', 'Wait a minute.'],
    HOST: ['«Wrong address.»', 'The tool was opened through a foreign name.', 'Open it through 127.0.0.1.'],
    ORIGIN: ['«Not allowed.»', 'The request did not come from the tool itself (another page, another device).', 'Open the tool directly, not inside another page.'],
    CONNECTION: ['«No connection.»', 'The server is not running, or the network was gone for a moment. Your text is still there.', 'Start the server (python3 "_werkzeuge/reception/server.py" 9806) and try again.'],
    STORAGE: ['«Not saved. This browser does not keep changes.»', 'Without the server part, Guests keeps changes in the browser. Its storage is full or blocked (private window, all cookies blocked).', 'Copy your text before you leave the page. Use a normal window, or open Guests where the server part runs.'],
    SERVER: ['Error in the server part.', 'Something unexpected; the exact reason is in the message.', 'Reload. If it happens again: write down the time and the message.'],
    QUESTION: ['A question no longer exists.', 'It was deleted, or it was older than twelve months.', 'Reload.'],
    'SIGN-IN': ['No sign-in before the tool.', 'As planned until the tool is handed over (Master R22). Online, the Worker in _werkzeuge/unterbau/ asks for the password.', 'Nothing to do now.']
  };
  var $ = function (s) { return document.querySelector(s); };
  var zeitzone = (window.RE_HAUS || {}).zeitzone || 'UTC';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  $('#lex').innerHTML = Object.keys(LEX).map(function (k) { var e = LEX[k]; return '<article id="' + k + '"><h3>' + k + '</h3><p><b>Meldung</b> ' + esc(e[0]) + '</p><p><b>Ursache</b> ' + esc(e[1]) + '</p><p><b>Was Sie tun können</b> ' + esc(e[2]) + '</p></article>'; }).join('');
  if (location.hash) {
    try { var z = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (z) z.scrollIntoView(); }
    catch (e) { /* eine ungültige Sprungmarke überspringen */ }
  }

  function browser() {
    var p = [], ls = true;
    try { localStorage.setItem('__p', '1'); localStorage.removeItem('__p'); } catch (e) { ls = false; }
    p.push({ gruppe: 'Browser', was: 'Storage in the browser', stand: ls ? 'gut' : 'gelb', text: ls ? 'available (last view)' : 'blocked (private window?): the last view is not remembered' });
    var mod = !!(window.fetch && window.Promise && window.CSS && CSS.supports && CSS.supports('display', 'grid'));
    var ua = navigator.userAgent;
    var marken = [['Edge', /Edg(?:A|iOS)?\/([\d.]+)/], ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
      ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/], ['Safari', /Version\/([\d.]+).*Safari/]];
    var name = 'Browser unterstützt die benötigten Funktionen.';
    for (var i = 0; i < marken.length; i++) {
      var fund = ua.match(marken[i][1]);
      if (fund) { name = marken[i][0] + ' ' + fund[1]; break; }
    }
    p.push({ gruppe: 'Browser', was: 'Browser can run the tool', stand: mod ? 'gut' : 'rot', text: mod ? name : 'too old: please use a new Safari, Chrome, Edge or Firefox', stichwort: mod ? '' : 'SERVER' });
    return p;
  }
  function zeichne(p) {
    var gr = '', h = '';
    p.forEach(function (x) {
      if (x.gruppe !== gr) { gr = x.gruppe; h += '<div class="gr">' + esc(gr) + '</div>'; }
      h += '<div class="z ' + esc(x.stand) + '"><i></i><b>' + esc(x.was) + '</b><span>' + esc(x.text) + '</span>' + (x.stichwort ? '<a href="#' + esc(x.stichwort) + '">' + esc(x.stichwort) + '</a>' : '<span></span>') + '</div>';
    });
    $('#punkte').innerHTML = h;
    var rot = p.filter(function (x) { return x.stand === 'rot'; }).length;
    $('#satz').textContent = rot ? rot + (rot === 1 ? ' point needs' : ' points need') + ' attention. The keyword on the right leads to the explanation.' : 'Everything is all right. Yellow means: on purpose, not an error.';
  }
  var FEHLERPRAEFIX = 'tide-reception:';
  var FEHLERSCHLUESSEL = FEHLERPRAEFIX + 'fehler';
  function ablage() { return window.TS_SICHER && TS_SICHER.speicher(FEHLERPRAEFIX); }
  function fehlerMitHerkunft(liste, wo) {
    if (!Array.isArray(liste)) return [];
    return liste.filter(function (x) {
      return x && typeof x.text === 'string' && !/ResizeObserver loop/i.test(x.text) && Number.isFinite(Date.parse(x.zeit));
    }).map(function (x) { return { zeit: x.zeit, text: x.text, wo: wo }; });
  }
  function fehlerListe(server) {
    var lokal = [];
    try {
      var speicher = ablage();
      lokal = JSON.parse((speicher && speicher.getItem(FEHLERSCHLUESSEL)) || '[]');
    } catch (e) { /* die Serverliste bleibt verfügbar */ }
    var alle = fehlerMitHerkunft(lokal, 'Dieser Browser').concat(fehlerMitHerkunft(server, 'Serverprotokoll'))
      .sort(function (a, b) { return new Date(b.zeit) - new Date(a.zeit); });
    $('#fehler').innerHTML = alle.length ? alle.slice(0, 40).map(function (x) {
      return '<li><time data-sprache-nicht>' + esc(new Date(x.zeit).toLocaleString('de-DE', { timeZone: zeitzone })) + '</time><span data-sprache-nicht>' + esc(x.text) + '</span> <small data-sprache-nicht>(' + esc(x.wo) + ')</small></li>';
    }).join('') : '<li>No errors noted.</li>';
  }
  var ohne = null;
  function ladeOhne() {
    if (!ohne) {
      ohne = new Promise(function (ok) {
        var s = document.createElement('script');
        s.src = $('script[data-re-ohne]').getAttribute('src');
        s.onload = function () { ok(!!(window.RE_OHNE && RE_OHNE.moeglich() && RE_OHNE.einschalten())); };
        s.onerror = function () { ohne = null; ok(false); };
        document.head.appendChild(s);
      });
    }
    return ohne;
  }
  function keineSchnittstelle(r) {
    return [404, 405, 501].includes(r.status) || (r.ok && /text\/html/i.test(r.headers.get('Content-Type') || ''));
  }
  function pruefe() {
    var p = browser();
    fetch('api/zustand', { cache: 'no-store' }).then(async function (r) {
      if (keineSchnittstelle(r) && await ladeOhne()) {
        return { punkte: [{ gruppe: 'Server', was: 'Betrieb ohne Server-Teil', stand: 'gelb', text: 'Die Daten liegen in diesem Browser.' }] };
      }
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
      .then(function (d) { zeichne(p.concat(d.punkte)); fehlerListe(d.fehler); })
      .catch(function () { p.push({ gruppe: 'Server', was: 'Server part is running', stand: 'rot', text: 'does not answer', stichwort: 'CONNECTION' }); zeichne(p); fehlerListe([]); });
  }
  var exportLink = $('a[download]');
  document.addEventListener('click', async function (e) {
    if (!exportLink.contains(e.target)) return;
    e.preventDefault();
    if (exportLink.getAttribute('aria-disabled') === 'true') return;
    exportLink.setAttribute('aria-disabled', 'true');
    var meldung = $('#export-meldung');
    meldung.hidden = true;
    try {
      var r = await fetch(exportLink.href, { cache: 'no-store' });
      if (keineSchnittstelle(r) && await ladeOhne()) r = await fetch(exportLink.href);
      if (!r.ok || !/application\/zip/i.test(r.headers.get('Content-Type') || '')) throw new Error(r.status);
      var datei = URL.createObjectURL(await r.blob()), a = document.createElement('a');
      var name = /filename="([^"]+)"/i.exec(r.headers.get('Content-Disposition') || '');
      a.href = datei;
      a.download = name ? name[1] : 'Anfragen-Postfach.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(datei); }, 4000);
    } catch (x) {
      meldung.textContent = 'Die Daten konnten nicht heruntergeladen werden. Bitte versuchen Sie es noch einmal.';
      meldung.hidden = false;
    } finally {
      exportLink.removeAttribute('aria-disabled');
    }
  }, true);
  $('#neu').onclick = pruefe;
  document.querySelectorAll('[data-rep]').forEach(function (b) {
    var text = b.textContent, t = 0;
    b.onclick = function () {
      if (!b.classList.contains('scharf')) { b.classList.add('scharf'); b.textContent = 'Sure? Click again'; clearTimeout(t); t = setTimeout(function () { b.classList.remove('scharf'); b.textContent = text; }, 4000); return; }
      clearTimeout(t); b.classList.remove('scharf');
      if (b.dataset.rep === 'fehler') {
        try { var speicher = ablage(); if (speicher) speicher.removeItem(FEHLERSCHLUESSEL); } catch (e) { }
        fetch('api/fehler_leeren', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
          .then(function (r) { b.textContent = r.ok ? 'Cleared' : 'Serverprotokoll nicht geleert'; })
          .catch(function () { b.textContent = 'Serverprotokoll nicht erreichbar'; })
          .finally(function () { setTimeout(function () { b.textContent = text; }, 2000); pruefe(); });
      } else {
        try {
          Object.keys(localStorage).forEach(function (k) {
            if (/^reception-|^rundgang-rh-(?:reception|savoir)(?:-|$)/.test(k)) localStorage.removeItem(k);
          });
          sessionStorage.removeItem('re-zurueck');
        } catch (e) { }
        b.textContent = 'Reset'; setTimeout(function () { b.textContent = text; }, 2000);
      }
    };
  });
  /* Auftritte beim Scrollen (wie «re-auf» im Werkzeug): was beim Zeichnen unterhalb des Bildschirms liegt, wartet mit seiner Bewegung, bis es hereingescrollt wird */
  var aufIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.style.animationPlayState = ''; aufIO.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function auf() {
    if (!aufIO || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
    var spalte = 0;
    document.querySelectorAll('main > h2, main > .satz, main > .blatt, main > .rep, .lex article').forEach(function (x) {
      if (x.hasAttribute('data-auf')) return;
      x.setAttribute('data-auf', '');
      if (x.getBoundingClientRect().top <= innerHeight) return;
      x.classList.add('re-auf'); x.style.setProperty('--i', x.tagName === 'ARTICLE' ? spalte++ % 3 : 0);
      x.style.animationPlayState = 'paused'; aufIO.observe(x);
    });
  }
  var zeichne0 = zeichne; zeichne = function (p) { zeichne0(p); auf(); };
  pruefe();
})();
