/* _haus/demo/demo.js · Demo-Modus der Werkzeuge (Vorlage, 29.11.2026).
   Gilt, wenn die Hausdatei "demo": true trägt: jeder Server und der statische Bau (_haus/demo/bauen.py) setzen dieses Skript als erstes in jede Seite.
   Statt an den Server-Teil gehen Speichern, Veröffentlichen, Hochladen und Anfragen an den Speicher des Browsers (localStorage, Schlüssel «demo:<haus>:…»).
   Nach dem Neuladen zeigt jedes Werkzeug den gespeicherten Stand; «Demo zurücksetzen» löscht ihn. Nichts geht an einen Server, nichts wird verschickt.
   Art wie der Vorführ-Schutz der alten Demo-Werkzeuge (werkzeuge/_kleid/demo.js der Agentur-Seite): kein Netz nach aussen, Hinweis statt Senden. */
(function () {
  'use strict';
  if (window.HAUS_DEMO && window.HAUS_DEMO.aktiv) return;
  var KURZ = 'catgun', SPRACHE = 'de' || 'en';
  var VORSILBE = 'demo:' + KURZ + ':';
  var echtFetch = window.fetch ? window.fetch.bind(window) : null;

  // Wurzel des Hauses: wo dieses Skript liegt, ohne /_haus/demo/demo.js (lokal «», statisch z. B. «/tastystudios/werkzeuge»)
  var skript = document.currentScript && document.currentScript.src || '';
  var BASIS = '';
  try { BASIS = new URL(skript, location.href).pathname.replace(/\/_haus\/demo\/demo\.js$/, ''); } catch (e) {}

  // ------------------------------------------------------------------ Speicher (localStorage, sonst nur für diese Sitzung)
  var fluechtig = {};
  function speicherDa() { try { var k = VORSILBE + '_probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } }
  var DA = speicherDa();
  function lies(k) {
    var v = null;
    try { v = DA ? localStorage.getItem(VORSILBE + k) : null; } catch (e) {}
    if (v == null && Object.prototype.hasOwnProperty.call(fluechtig, k)) v = fluechtig[k];
    if (v == null) return undefined;
    try { return JSON.parse(v); } catch (e) { return undefined; }
  }
  function schreib(k, wert) {
    var s = JSON.stringify(wert);
    try { if (DA) { localStorage.setItem(VORSILBE + k, s); delete fluechtig[k]; return true; } } catch (e) { voll(); }
    fluechtig[k] = s; return false;
  }
  function weg(k) { try { if (DA) localStorage.removeItem(VORSILBE + k); } catch (e) {} delete fluechtig[k]; }
  function alleSchluessel() {
    var l = [];
    try { if (DA) for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(VORSILBE) === 0) l.push(k.slice(VORSILBE.length)); } } catch (e) {}
    Object.keys(fluechtig).forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); });
    return l;
  }
  /* Zurücksetzen: der Demo-Speicher, die Dateien im Cache und was die Werkzeuge selbst im Browser ablegen (Schlüssel mit dem Hauskürzel und die
     festen Schlüssel der Vorlage), die Fotos von Print & feed (IndexedDB) und der Sitzungsspeicher. */
  var WERKZEUG_SCHLUESSEL = /^(lc-|ws-|ds-|cg-|reception-|rundgang-|werkzeuge-welt$)/;
  function zuruecksetzen() {
    alleSchluessel().forEach(weg);
    fluechtig = {}; dateienFluechtig = {};
    try { var raus = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && (k.indexOf(KURZ) >= 0 || WERKZEUG_SCHLUESSEL.test(k))) raus.push(k); } raus.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    var fertig = [];
    try { if (window.caches) fertig.push(caches.delete(CACHE)); } catch (e) {}
    try { if (window.indexedDB) fertig.push(new Promise(function (ok) { var q = indexedDB.deleteDatabase('ds-' + KURZ + '-fotos'); q.onsuccess = q.onerror = q.onblocked = function () { ok(); }; })); } catch (e) {}
    return Promise.all(fertig).catch(function () {});
  }
  var vollGemeldet = false;
  function voll() { if (!vollGemeldet) { vollGemeldet = true; hinweis(T('Der Speicher dieses Browsers ist voll. Diese Änderung gilt nur, bis du die Seite neu lädst.', 'This browser’s storage is full. This change only lasts until you reload the page.')); } }

  // ------------------------------------------------------------------ Texte (Sprache des Hauses)
  function T(de, en) { return SPRACHE === 'de' ? de : en; }

  // ------------------------------------------------------------------ Wege
  function relativ(url) {   // Pfad ab der Wurzel des Hauses, ohne Abfrage
    var p = url.pathname;
    try { p = decodeURIComponent(p); } catch (e) {}
    var B = BASIS; try { B = decodeURIComponent(BASIS); } catch (e) {}   // Wurzel mit Leerzeichen (%20) wie der Pfad entschlüsselt
    if (B && p.indexOf(B + '/') === 0) p = p.slice(B.length);
    return p;
  }
  function absolut(rel) { return BASIS + rel; }
  var routen = [];
  /* Weg anmelden: methode 'GET' | 'POST' | 'PUT' | 'DELETE' | '*', muster RegExp auf den relativen Pfad, fn(anfrage) → Antwort oder Promise.
     anfrage: { methode, pfad, url, suche (URLSearchParams), rumpf (Text), json (gelesen oder null), treffer (RegExp-Ergebnis), formular (FormData|null), blob } */
  function route(methode, muster, fn) { routen.push({ m: methode, re: muster, fn: fn }); }

  // ------------------------------------------------------------------ Antworten
  function antwort(daten, status, art) {
    status = status || 200;
    if (status === 204) return new Response(null, { status: 204 });
    if (daten instanceof Blob) return new Response(daten, { status: status, headers: { 'Content-Type': daten.type || art || 'application/octet-stream' } });
    if (typeof daten === 'string') return new Response(daten, { status: status, headers: { 'Content-Type': art || 'text/plain; charset=utf-8' } });
    return new Response(JSON.stringify(daten == null ? {} : daten), { status: status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  }
  function fehler(status, stichwort, text, mehr) {
    var d = { ok: false, fehler: text, stichwort: stichwort };
    for (var k in mehr || {}) d[k] = mehr[k];
    return antwort(d, status);
  }

  // ------------------------------------------------------------------ Stände: gespeicherter Stand eines GET-Wegs, sonst die ausgelieferte Datei
  /* stand(rel) liest den Stand eines Wegs (z. B. '/_werkzeuge/carte/api/stand'): zuerst aus dem Speicher, sonst die statische Datei.
     setzeStand(rel, daten) legt ihn ab; danach liefert jeder GET auf diesen Weg den gespeicherten Stand. */
  var holend = {};
  function stand(rel, ersatz) {
    var s = lies('stand:' + rel);
    if (s !== undefined) return Promise.resolve(kopie(s));
    if (!holend[rel]) holend[rel] = echtFetch(absolut(rel), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) { delete holend[rel]; return JSON.parse(t); }, function (e) { delete holend[rel]; if (ersatz !== undefined) return kopie(ersatz); throw e; });
    return holend[rel].then(kopie);
  }
  function setzeStand(rel, daten) { schreib('stand:' + rel, daten); }
  function kopie(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function sortiert(x) { if (Array.isArray(x)) return x.map(sortiert); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { o[k] = sortiert(x[k]); }); return o; } return x; }
  /* Fingerabdruck eines Stands (statt sha1/sha256 des Servers; die Werkzeuge vergleichen ihn nur), Länge wie beim Server */
  function kennung(d, laenge) {
    var s = JSON.stringify(sortiert(d === undefined ? null : d)), h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x2545f491, h4 = 0x9e3779b9;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822507); h3 = Math.imul(h3 ^ c, 3266489909); h4 = Math.imul(h4 ^ c, 668265263); }
    var hex = [h1, h2, h3, h4].map(function (h) { return ('0000000' + (h >>> 0).toString(16)).slice(-8); }).join('');
    return hex.slice(0, laenge || 16);
  }
  function hashBytes(blob, laenge) {   // Fingerabdruck von Dateiinhalt (SHA-1, wenn der Browser es kann)
    return blob.arrayBuffer().then(function (buf) {
      if (window.crypto && crypto.subtle) return crypto.subtle.digest('SHA-1', buf).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); });
      var a = new Uint8Array(buf), h = 0x811c9dc5, g = 0x01000193, t = '';
      for (var i = 0; i < a.length; i++) { h = Math.imul(h ^ a[i], 16777619); g = Math.imul(g ^ a[i], 2246822507); }
      t = ('0000000' + (h >>> 0).toString(16)).slice(-8) + ('0000000' + (g >>> 0).toString(16)).slice(-8);
      return (t + t + t).slice(0, 40);
    }).then(function (h) { return h.slice(0, laenge || 40); });
  }
  function z2(n) { return ('0' + n).slice(-2); }
  function jetzt() { var d = new Date(); return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate()) + 'T' + z2(d.getHours()) + ':' + z2(d.getMinutes()) + ':' + z2(d.getSeconds()); }
  function heute() { return jetzt().slice(0, 10); }

  // ------------------------------------------------------------------ Dateien, die im Browser entstehen (hochgeladene Bilder u. a.)
  /* Hochgeladene Fotos, Schriften, PDFs: im Cache des Browsers (Cache Storage «haus-demo-<haus>») unter dem Weg, unter dem der Server sie
     ausliefern würde. fetch holt sie von dort; <img>, @font-face und Links bekommen sie über den Service Worker (demo-sw.js in der Wurzel). */
  var CACHE = 'haus-demo-' + KURZ;
  function cacheOffen() { try { return window.caches ? caches.open(CACHE) : Promise.reject(new Error('kein Cache')); } catch (e) { return Promise.reject(e); } }
  var dateienFluechtig = {};
  function dateiIndex() { return lies('dateien') || []; }
  function dateiAblegen(rel, blob, art) {
    var ix = dateiIndex(); if (ix.indexOf(rel) < 0) { ix.push(rel); schreib('dateien', ix); }
    if (!(blob instanceof Blob)) blob = typeof blob === 'string' && /^data:/.test(blob) ? dataZuBlob(blob) : new Blob([blob], { type: art || 'application/octet-stream' });
    dateienFluechtig[rel] = blob;
    return cacheOffen().then(function (c) {
      return c.put(new Request(absolut(rel)), new Response(blob, { headers: { 'Content-Type': art || blob.type || 'application/octet-stream', 'Content-Length': String(blob.size) } }));
    }).then(function () { return true; }, function () { return false; });
  }
  function dateiHolen(rel) {
    if (dateienFluechtig[rel]) return Promise.resolve(dateienFluechtig[rel]);
    return cacheOffen().then(function (c) { return c.match(new Request(absolut(rel))); }).then(function (r) { return r ? r.blob() : null; }, function () { return null; });
  }
  function dateiWeg(rel) { delete dateienFluechtig[rel]; schreib('dateien', dateiIndex().filter(function (x) { return x !== rel; })); return cacheOffen().then(function (c) { return c.delete(new Request(absolut(rel))); }, function () { return false; }); }
  function alsDataUrl(blob) { return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = nein; r.readAsDataURL(blob); }); }
  function dataZuBlob(d) {
    var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(d || ''); if (!m) return new Blob([]);
    var roh = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), a = new Uint8Array(roh.length);
    for (var i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
    return new Blob([a], { type: m[1] || 'application/octet-stream' });
  }

  // ------------------------------------------------------------------ fetch im Demo-Modus
  /* Ausnahme: der Besuchs-Melder der Website (assets/besuch.js → ntfy.sh) meldet weiter, ob jemand die Demo öffnet (Robert 12.11.2026: Melder auf jeder Seite eines Kunden). */
  var MELDER = /^https:\/\/(ntfy\.sh|catgun-melder\.melder\.workers\.dev)\//;   // seit 07.12.2026 über den Weiterleiter des Hauses
  function lokaleAdresse(u) { return /^(127\.0\.0\.1|localhost|\[::1\]|0\.0\.0\.0)$/.test(u.hostname) && u.origin !== location.origin; }
  var unbekannt = window.HAUS_DEMO_UNBEKANNT = [];

  function demoFetch(eingabe, optionen) {
    var anf;
    try { anf = (typeof Request !== 'undefined' && eingabe instanceof Request) ? eingabe : new Request(eingabe, optionen); }
    catch (e) { return echtFetch(eingabe, optionen); }
    var url = new URL(anf.url, location.href);
    var methode = (anf.method || 'GET').toUpperCase();
    if (lokaleAdresse(url)) return Promise.resolve(new Response(null, { status: 204, headers: { 'X-Werkzeug': 'aus' } }));   // kein Abruf an diesen Rechner
    if (url.origin !== location.origin) {
      if (methode === 'GET' || methode === 'HEAD' || MELDER.test(url.href)) return echtFetch(eingabe, optionen);
      return Promise.resolve(antwort({ ok: true, demo: true }, 200));   // nichts nach aussen senden
    }
    var rel = relativ(url);
    var r = null, treffer = null;
    for (var i = 0; i < routen.length; i++) {
      var x = routen[i];
      if ((x.m === '*' || x.m === methode || (x.m === 'GET' && methode === 'HEAD')) && (treffer = x.re.exec(rel))) { r = x; break; }
    }
    if (!r && methode === 'GET') {
      var gespeichert = lies('stand:' + rel);
      if (gespeichert !== undefined) return Promise.resolve(antwort(gespeichert));
      return dateiHolen(rel).then(function (b) { return b ? antwort(b) : echtFetch(eingabe, optionen); });
    }
    if (!r && methode === 'HEAD') return echtFetch(eingabe, optionen);
    var kopf = anf.headers.get('Content-Type') || '';
    var lesen = methode === 'GET' || methode === 'HEAD' ? Promise.resolve(null)
      : /multipart\/form-data/i.test(kopf) ? anf.formData().then(function (f) { return { formular: f }; }, function () { return {}; })
      : /^(image|application\/octet-stream|application\/pdf|font|video|audio)/i.test(kopf) ? anf.blob().then(function (b) { return { blob: b }; })
      : anf.text().then(function (t) { return { text: t }; });
    return lesen.then(function (inhalt) {
      inhalt = inhalt || {};
      var json = null;
      if (inhalt.text) { try { json = JSON.parse(inhalt.text); } catch (e) {} }
      var a = { methode: methode, pfad: rel, url: url, suche: url.searchParams, rumpf: inhalt.text || '', json: json, formular: inhalt.formular || null, blob: inhalt.blob || null, treffer: treffer, kopf: anf.headers };
      if (!r) {
        unbekannt.push(methode + ' ' + rel);
        return antwort({ ok: true, demo: true });
      }
      return Promise.resolve().then(function () { return r.fn(a); }).then(function (x) {
        if (x instanceof Response) return x;
        return antwort(x);
      }, function (e) {
        if (e instanceof Response) return e;
        console.warn('[Demo]', methode, rel, e);
        return fehler(500, 'DEMO', String(e && e.message || e));
      });
    });
  }
  if (echtFetch) window.fetch = demoFetch;

  /* Links auf Dateien, die die Demo abgelegt hat (PDFs, Fotos): Browser holen <a href download> und neue Tabs nicht immer über den Service Worker.
     Ein Klick gibt die Datei darum als blob:-Adresse weiter (Herunterladen bzw. Öffnen). */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    var rel = relativ(u), ix = dateiIndex();
    if (ix.indexOf(rel) < 0 && ix.indexOf(rel + u.search) < 0) return;
    e.preventDefault(); e.stopPropagation();
    var neuerTab = !a.hasAttribute('download') && (a.target === '_blank' || e.metaKey || e.ctrlKey);
    var fenster = neuerTab ? window.open('', '_blank') : null;
    dateiHolen(ix.indexOf(rel + u.search) >= 0 ? rel + u.search : rel).then(function (b) {
      if (!b) { if (fenster) fenster.close(); location.href = a.href; return; }
      var url = URL.createObjectURL(b);
      if (fenster) { fenster.location.href = url; return; }
      var l = document.createElement('a'); l.href = url; l.download = a.getAttribute('download') || rel.split('/').pop() || 'file'; l.style.display = 'none';
      document.body.appendChild(l); l.click(); setTimeout(function () { URL.revokeObjectURL(url); l.remove(); }, 4000);
    });
  }, true);

  // Beacons an den eigenen Server (Fehlermeldungen, Zählung) laufen ins Leere, ausser dem Besuchs-Melder
  try {
    var echtBeacon = navigator.sendBeacon && navigator.sendBeacon.bind(navigator);
    if (echtBeacon) navigator.sendBeacon = function (u) { try { if (MELDER.test(new URL(u, location.href).href)) return echtBeacon.apply(navigator, arguments); } catch (e) {} return true; };
  } catch (e) {}

  // ------------------------------------------------------------------ Hinweis und Knopf «Demo zurücksetzen»
  var hinweisZeit;
  function hinweis(text) {
    var el = document.querySelector('.haus-demo-hinweis');
    if (!el) { el = document.createElement('div'); el.className = 'haus-demo-hinweis'; el.setAttribute('role', 'status'); el.setAttribute('data-haus-demo', ''); (document.body || document.documentElement).appendChild(el); }
    el.textContent = text;
    requestAnimationFrame(function () { el.classList.add('da'); });
    clearTimeout(hinweisZeit); hinweisZeit = setTimeout(function () { el.classList.remove('da'); }, 3800);
  }
  function fragenUndZuruecksetzen() {
    if (!window.confirm(T('Alle Änderungen dieser Demo löschen und neu beginnen?', 'Delete all changes in this demo and start over?'))) return;
    zuruecksetzen().then(function () { location.reload(); });
  }
  function stil() {
    if (document.querySelector('style[data-haus-demo]')) return;
    var st = document.createElement('style');
    st.setAttribute('data-haus-demo', '');
    st.textContent = '.haus-demo-knopf{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:#1d1d1b;color:#fff;font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 6px 18px -8px rgba(0,0,0,.45)}'
      + '.haus-demo-knopf:hover{background:#000}.haus-demo-knopf:focus-visible{outline:2px solid #fff;outline-offset:2px}'
      + '.haus-demo-knopf b{font-weight:600;opacity:.65;text-transform:uppercase;letter-spacing:.08em;font-size:13px}'
      + '.haus-demo-hinweis{position:fixed;left:50%;bottom:64px;z-index:2147483001;max-width:min(560px,calc(100vw - 32px));transform:translate(-50%,12px);opacity:0;pointer-events:none;padding:12px 16px;border-radius:10px;background:#1d1d1b;color:#fff;font:400 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .2s,transform .2s;box-shadow:0 10px 30px -12px rgba(0,0,0,.5)}'
      + '.haus-demo-hinweis.da{opacity:1;transform:translate(-50%,0)}'
      + '@media print{.haus-demo-knopf,.haus-demo-hinweis{display:none}}';
    document.head.appendChild(st);
  }
  /* «Demo zurücksetzen» steht als letzter Eintrag im Fuss der Seitenleiste der Werkzeuge (.rfuss / .dx-rfuss, wie «Short tour»), im Aufbau des Eintrags davor.
     Wo es keine Seitenleiste gibt (Website), steht ein kleiner Knopf in einer freien Ecke. */
  var FUSS = '.rfuss, .dx-rfuss, .nl-rfuss, .ms-fuss';
  function eintrag(fuss) {
    if (fuss.querySelector('[data-haus-demo]')) return true;
    var vorbild = [].slice.call(fuss.children).filter(function (x) { return (x.tagName === 'A' || x.tagName === 'BUTTON') && x.textContent.trim(); }).pop();
    if (!vorbild) return false;
    var a = vorbild.cloneNode(true);
    a.removeAttribute('target'); a.removeAttribute('rel'); a.removeAttribute('data-akt'); a.removeAttribute('aria-current'); a.removeAttribute('id');
    a.className = String(vorbild.className || '').replace(/\b(jetzt|zustand|rot|an|aktiv)\b/g, '').trim();
    if (a.tagName === 'A') { a.setAttribute('href', '#demo'); a.setAttribute('role', 'button'); } a.setAttribute('data-haus-demo', '');
    var b = a.querySelector('b'), i = a.querySelector('i'), sp = [].slice.call(a.querySelectorAll('span')).filter(function (x) { return !x.querySelector('span'); }).pop();
    if (b) b.textContent = T('Demo zurücksetzen', 'Reset demo'); else if (sp) sp.textContent = T('Demo zurücksetzen', 'Reset demo'); else a.appendChild(document.createTextNode(T('Demo zurücksetzen', 'Reset demo')));
    if (i) i.textContent = T('Alle Änderungen löschen', 'Delete all changes');
    if (a.tagName === 'BUTTON') a.type = 'button';
    var svg = a.querySelector('svg');
    if (svg) svg.innerHTML = '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.3h4.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
    a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fragenUndZuruecksetzen(); });
    fuss.appendChild(a);
    return true;
  }
  function knopf() {
    if (window.top !== window) return;   // nicht in eingebetteten Ansichten
    stil();
    var ecke = null, versuche = 0;
    function pruefen() {
      var fuesse = [].slice.call(document.querySelectorAll(FUSS));
      fuesse.forEach(eintrag);
      /* erreichbar: sichtbar oder durch Scrollen der Seite erreichbar (die Leisten fahren mit); in Werkzeugen, deren Seite nicht scrollt
         (Print & feed), liegt der Fuss der Leiste sonst unter dem Fensterrand */
      var scrollt = document.documentElement.scrollHeight > innerHeight + 4;
      var drin = [].slice.call(document.querySelectorAll('a[data-haus-demo], button[data-haus-demo]:not(.haus-demo-knopf)')).some(function (el) {
        var r = el.getBoundingClientRect(); if (!r.height || !el.offsetParent) return false;
        return r.bottom <= innerHeight && r.top >= 0 || scrollt;
      });
      if (drin && ecke) { ecke.remove(); ecke = null; }
      if (!drin && !ecke && ++versuche > 6) ecke = eckknopf();
    }
    pruefen();
    var t = setInterval(pruefen, 700);
    setTimeout(function () { clearInterval(t); }, 6000);
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { versuche = 99; pruefen(); }, 300); });
    try { new MutationObserver(function () { if (document.querySelector('.rfuss, .dx-rfuss, .nl-rfuss, .ms-fuss') && !document.querySelector('.rfuss [data-haus-demo], .dx-rfuss [data-haus-demo]')) pruefen(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  function eckknopf() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'haus-demo-knopf'; b.setAttribute('data-haus-demo', '');
    b.innerHTML = '<b>Demo</b><span></span>';
    b.querySelector('span').textContent = T('Demo zurücksetzen', 'Reset demo');
    b.title = T('Alle Änderungen dieser Demo in diesem Browser löschen', 'Delete all changes made in this demo in this browser');
    b.addEventListener('click', fragenUndZuruecksetzen);
    document.body.appendChild(b);
    platz(b);
    var warte;
    var spaeter = function () { clearTimeout(warte); warte = setTimeout(function () { platz(b); }, 250); };
    addEventListener('resize', spaeter); addEventListener('scroll', spaeter, true);
    setTimeout(function () { platz(b); }, 1500);
    return b;
  }
  /* Der Knopf sucht sich eine Ecke, in der unter ihm nichts zum Anklicken liegt (Knöpfe, Links, Eingaben der Werkzeuge):
     unten rechts, unten links, oben rechts, oben links, unten Mitte. */
  var ECKEN = [{ right: '16px', bottom: '16px' }, { left: '16px', bottom: '16px' }, { right: '16px', top: '16px' }, { left: '16px', top: '16px' }, { left: '50%', bottom: '16px', transform: 'translateX(-50%)' }];
  var BEDIENBAR = 'a,button,input,select,textarea,label,summary,[role="button"],[role="tab"],[onclick],[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
  function frei(b) {
    var r = b.getBoundingClientRect(), punkte = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
    for (var i = 0; i < punkte.length; i++) {
      var l = document.elementsFromPoint(punkte[i][0], punkte[i][1]) || [];
      for (var j = 0; j < l.length; j++) {
        var el = l[j]; if (el === b || b.contains(el) || el === document.documentElement || el === document.body) continue;
        var t = el.closest && el.closest(BEDIENBAR); if (!t || t.closest('[data-haus-demo]')) continue;
        var q = t.getBoundingClientRect(); if (q.width * q.height > 0.4 * innerWidth * innerHeight) continue;   // ganze Flächen (Hauptbereich mit tabindex) zählen nicht
        return false;
      }
    }
    return true;
  }
  function platz(b) {
    var alt = b.style.cssText;
    b.style.pointerEvents = 'none';
    for (var i = 0; i < ECKEN.length; i++) {
      b.style.left = b.style.right = b.style.top = b.style.bottom = 'auto'; b.style.transform = 'none';
      Object.keys(ECKEN[i]).forEach(function (k) { b.style[k] = ECKEN[i][k]; });
      if (frei(b)) { b.style.pointerEvents = ''; return; }
    }
    b.style.cssText = alt; b.style.pointerEvents = '';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', knopf); else knopf();

  /* Statisch liegt das Haus unter einem Präfix (D.basis). Bildwege, die ein Werkzeug erst im Browser mit «/» am Anfang zusammensetzt
     (z. B. Visitors: src="/tide-werkbank/werkzeuge/assets/bild/…"), erreicht der Bau nicht; sie bekommen hier das Präfix. */
  if (BASIS) {
    /* Links ebenso; «/website/…» (so liefern die Server lokal die Website aus) liegt statisch in der Wurzel des Hauses (z. B. Knopf «Website» im Sticker editor). */
    var praefix = function (el) {
      var tag = (el.tagName || '').toUpperCase();
      if (!/^(IMG|SOURCE|IMAGE|A)$/.test(tag)) return;
      ['src', 'href', 'xlink:href'].forEach(function (at) {
        var v = el.getAttribute && el.getAttribute(at);
        if (!v || v.charAt(0) !== '/' || v.charAt(1) === '/' || v === BASIS || v.indexOf(BASIS + '/') === 0) return;
        if (tag === 'A' && /^\/website(\/|$)/.test(v)) v = v.replace(/^\/website/, '') || '/';
        el.setAttribute(at, BASIS + v);
      });
    };
    var bilderSuchen = function (wurzel) { if (!wurzel.querySelectorAll) return; praefix(wurzel); wurzel.querySelectorAll('img, source, image, a[href]').forEach(praefix); };
    try {
      new MutationObserver(function (liste) {
        liste.forEach(function (m) { if (m.type === 'attributes') praefix(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) bilderSuchen(n); }); });
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href'] });
    } catch (e) {}
  }

  // Service Worker: liefert Dateien aus dem Demo-Cache auch an <img>, @font-face und Links (nur wo es ihn gibt: https, localhost)
  try {
    if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register(BASIS + '/' + 'demo-sw.js?haus=' + encodeURIComponent(KURZ), { scope: BASIS + '/' }).catch(function () {});
  } catch (e) {}

  /* Brand book editor meldet «Entwurf gespeichert» an die anderen offenen Werkzeuge (BroadcastChannel). Lokal kommt das nie an (je Werkzeug ein Port);
     in der Demo liegen alle Werkzeuge auf einer Adresse. Damit Brand book und Sticker editor wie lokal den veröffentlichten Stand zeigen, geht nur «stand» weiter. */
  try {
    if (window.BroadcastChannel) {
      var echtPost = BroadcastChannel.prototype.postMessage;
      BroadcastChannel.prototype.postMessage = function (m) { if (m && typeof m === 'object' && m.art === 'entwurf') return; return echtPost.apply(this, arguments); };
    }
  } catch (e) {}

  window.HAUS_DEMO = {
    aktiv: true, kurz: KURZ, basis: BASIS, speicher: DA,
    route: route, antwort: antwort, fehler: fehler, stand: stand, setzeStand: setzeStand,
    lies: lies, schreib: schreib, weg: weg, kopie: kopie, hinweis: hinweis, T: T,
    dateiAblegen: dateiAblegen, dateiHolen: dateiHolen, dateiWeg: dateiWeg, alsDataUrl: alsDataUrl, dataZuBlob: dataZuBlob, dateien: dateiIndex,
    kennung: kennung, hashBytes: hashBytes, jetzt: jetzt, heute: heute, sortiert: sortiert,
    absolut: absolut, relativ: relativ, echtFetch: echtFetch, zuruecksetzen: zuruecksetzen, schluessel: alleSchluessel
  };

  /* ================================================================== Wege der Werkzeuge
     Je Werkzeug die Schreibwege des Servers, im Browser nachgebildet. GET-Wege ohne Eintrag liefern den gespeicherten Stand
     (setzeStand) oder die ausgelieferte Datei. */
  var D = window.HAUS_DEMO;
  
  /* ---- wege/00-allgemein.js ---- */
  /* Allgemein: Fehlermelder der Werkzeuge (api/fehler, /studio/api/fehler) nehmen an und verwerfen, wie ein Server, der nur mitschreibt. */
  D.route('POST', /^\/studio\/api\/fehler$/, function () { return D.antwort(null, 204); });
  D.route('POST', /^\/_werkzeuge\/[a-z-]+\/api\/(fehler|fehler_leeren)$/, function () { return { ok: true }; });
  D.route('POST', /^\/api\/fehler$/, function () { return { ok: true }; });


  /* ---- wege/bureau.js ---- */
  /* Edit website (bureau): der Server der Vorlage (bureau/stamm/werkzeuge/website/api.py mit schicht.py, unterbau/speicher.py), nachgebaut im Browser.
     Art wie die alte Vorführung «Ihr Haus» (werkzeuge/kontor/vorfuehrung.js der Agentur-Seite), übertragen auf die heutige API (englische Meldungen,
     Angaben, Hinweis, Fotos hochladen, Fassungen). Seiten, Stellen und Fotos kommen aus _haus/demo/bureau-daten.json (aufnahme/bureau.py, mit dem
     Code der Vorlage aufgenommen). Speicher: D.lies/D.schreib «bureau:speicher» (live, entwurf, verlauf, protokoll), eigene Fotos «bureau:fotos»
     (Dateien im Demo-Cache unter assets/bild/…), Online-Seiten nach «Publish» im Demo-Cache unter ihrem Weg in der Wurzel des Hauses
     (dort liegt statisch die Website; der Service Worker liefert sie, «View website» zeigt so den veröffentlichten Stand). */
  (function () {
    var DATEN = null, laden = null, KLEIN = null, kleinLaden = null, ZEIT = '';
    function daten() {
      if (DATEN) return Promise.resolve(DATEN);
      if (!laden) laden = D.echtFetch(D.absolut('/_haus/demo/bureau-daten.json'), { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('bureau-daten.json ' + r.status);
        return r.json();
      }).then(function (d) { DATEN = d; ZEIT = d.zeit; return d; }, function (e) { laden = null; throw e; });
      return laden;
    }
    function mit(fn) { return function (a) { return daten().then(function () { return fn(a); }); }; }

    var SK = 'bureau:speicher', FK = 'bureau:fotos', OK = 'bureau:online';
    var FEST_NAME = { header: 'Header and menu', nav: 'Menu', footer: 'Page footer' };
    var FEST_NAME_DE = { header: 'Kopf und Menü', nav: 'Menü', footer: 'Fuss der Seite' };   // api.FEST_NAME_DE
    var FELD = { texte: 'h', bilder: 'b', links: 'h', aus: 'h', seo: 'h' };
    var ARTEN = ['texte', 'bilder', 'links', 'aus', 'seo'];
    var PROTOKOLL_WAS = { grundstand: 'first version', entwurf: 'draft saved', veroeffentlicht: 'published', verworfen: 'draft discarded', zurueckgeholt: 'earlier version restored', 'aus-sicherung': 'taken from the backup' };
    var MONATE = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    var W_ = '[\\p{L}\\p{N}_]', D_ = '\\p{Nd}';   // \w und \d wie in Python (Unicode)

    function F(status, stichwort, text, mehr) { return D.fehler(status, stichwort, text, mehr); }
    function kopie(x) { return D.kopie(x); }
    function gleichD(a, b) { return JSON.stringify(D.sortiert(a === undefined ? null : a)) === JSON.stringify(D.sortiert(b === undefined ? null : b)); }
    function kennung(d) { return D.kennung(d, 16); }
    /* wie schicht.LEER (Unterbau 14.12.2026): mit zusatz, kopien, hinweise, woche, neue_seiten, sonst fielen diese Teile beim Lesen des Speichers weg */
    function leer() { return { texte: [], bilder: [], links: [], aus: [], hinweis: {}, seo: [], angaben: {}, zusatz: [], kopien: [], hinweise: [], woche: {}, neue_seiten: [] }; }
    function istLeer(c) {   // wie schicht.ist_leer: kein Teil hat einen Inhalt
      c = c || {}; var l = leer();
      return !Object.keys(l).some(function (k) { var x = c[k]; return Array.isArray(l[k]) ? !!(x && x.length) : !!(x && typeof x === 'object' && Object.keys(x).length); });
    }
    function schicht(d) {
      var c = leer();
      if (d && typeof d === 'object' && !Array.isArray(d)) Object.keys(c).forEach(function (k) { if (Array.isArray(c[k]) ? Array.isArray(d[k]) : (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]))) c[k] = d[k]; });
      return c;
    }
    var ent = null;
    function unesc(s) { if (!ent) ent = document.createElement('textarea'); ent.innerHTML = String(s); return ent.value; }
    function klar(s) { return unesc(String(s == null ? '' : s).replace(/<[^>]*>/g, ' ')).replace(/­/g, '').replace(/\s+/g, ' ').trim(); }
    function esc(s, quote) { s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); return quote ? s.replace(/"/g, '&quot;').replace(/'/g, '&#x27;') : s; }
    function reEsc(s) { return String(s).replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }   // ohne «-»: «\-» ist mit Flag u ungültig (Telefon «040-…»)
    function zs(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

    // ------------------------------------------------------------------ Speicher (wie unterbau/speicher.py)
    function sp() {
      var s = D.lies(SK);
      if (!s || typeof s !== 'object') s = { live: leer(), entwurf: null, verlauf: [], protokoll: [{ zeit: ZEIT, was: 'grundstand', wer: 'werkzeug', kennung: kennung(leer()) }] };
      return s;
    }
    function spSchreib(s) { D.schreib(SK, s); }
    function lesen(s) {
      var kl = s.live != null ? kennung(s.live) : null, ke = s.entwurf != null ? kennung(s.entwurf) : null;
      return { live: s.live, entwurf: s.entwurf, kennung_live: kl, kennung_entwurf: ke, offen: s.entwurf != null && (s.live == null || ke !== kl) };
    }
    function vermerk(s, was, wer, mehr) {
      var z = { zeit: D.jetzt(), was: was, wer: wer || '' };
      for (var k in mehr || {}) z[k] = mehr[k];
      s.protokoll.unshift(z);
      if (s.protokoll.length > 300) s.protokoll.length = 300;
    }
    function arbeits(s) { return schicht(s.entwurf != null ? s.entwurf : s.live); }
    function konflikt(text) { return F(409, 'konflikt', text || 'Someone else changed this in another window.'); }
    function fassungLesen(s, name) {
      var f = /^[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$/.test(name || '') ? s.verlauf.filter(function (v) { return v.fassung === name; })[0] : null;
      if (!f) throw F(404, 'unbekannt', 'Unknown version');
      return f;
    }

    // ------------------------------------------------------------------ Seiten, Stellen, Fotos der Website
    function seiten() { return Object.keys(DATEN.seiten); }
    function seite(n) { var p = DATEN.seiten[n]; if (!p) throw F(404, 'seite-unbekannt', '“' + n + '” is not a page of this website.'); return p; }
    function name(n) { return DATEN.namen[n] || n; }
    function stelleVon(n, h, nr) { return seite(n).texte.filter(function (t) { return t.h === h && t.n === nr; })[0] || null; }
    function html(n, st) { return seite(n).src.slice(st.s, st.e); }
    function regel(c, art, s, a, n) { var f = FELD[art]; return (c[art] || []).filter(function (x) { return x.seite === s && x[f] === a && +(x.n || 0) === n; })[0] || null; }
    function wegR(c, art, s, a, n) { var f = FELD[art]; c[art] = (c[art] || []).filter(function (x) { return !(x.seite === s && x[f] === a && +(x.n || 0) === n); }); }
    function schluessel(art, s, a, n) { return art + '|' + s + '|' + a + '|' + n; }
    function kontext(n, st) { return seite(n).kontext[st.h + '|' + st.n] || ['', '', '', 0]; }
    function gleiche(n, st) {
      var kx = JSON.stringify(kontext(n, st)), aus = [];
      seiten().forEach(function (m) {
        var p = seite(m);
        Object.keys(p.kontext).forEach(function (key) {
          var i = key.lastIndexOf('|'), h = key.slice(0, i), nr = +key.slice(i + 1);
          if (h === st.h && JSON.stringify(p.kontext[key]) === kx && !(stelleVon(m, h, nr) || {}).zu) aus.push({ seite: m, n: nr });
        });
      });
      return aus;
    }
    function ahnen(n, blk, c) {
      var p = seite(n), aus = [];
      while (blk != null) {
        var b = p.bloecke[blk];
        if (!b.fest && !b.zu) aus.push({ h: b.h, n: b.n, tag: b.tag, t: b.t.slice(0, 90), aus: !!regel(c, 'aus', n, b.h, b.n) });
        blk = b.eltern;
      }
      return aus;
    }
    // Eigene Fotos (wie api._hochgeladen, _spender_eigene): {schlüssel: {w, h, alt, breiten, name, zeit}}
    function eigene() { var e = D.lies(FK); return e && typeof e === 'object' ? e : {}; }
    function eigenTag(k, m) {
      var o = DATEN.foto_ziel, br = m.breiten, mitte = br.filter(function (w) { return w >= 900; })[0] || br[br.length - 1];
      return '<img src="' + o + '/' + k + '-' + mitte + '.webp" srcset="' + br.map(function (w) { return o + '/' + k + '-' + w + '.webp ' + w + 'w'; }).join(', ') + '" width="' + m.w + '" height="' + m.h + '" alt="' + esc(m.alt || '', true) + '">';
    }
    function spender() {
      var aus = {}; Object.keys(DATEN.spender).forEach(function (k) { aus[k] = DATEN.spender[k]; });
      if (DATEN.hochladen) { var e = eigene(); Object.keys(e).sort().forEach(function (k) { aus[k] = eigenTag(k, e[k]); }); }
      return aus;
    }
    function rohAttr(tag, n) { var m = new RegExp('\\s' + reEsc(n) + '="([^"]*)"').exec(tag); return m ? m[1] : null; }
    function kurz(b) {
      if (Object.prototype.hasOwnProperty.call(DATEN.kurz_bild, b)) return DATEN.kurz_bild[b];
      var t = spender()[b]; if (!t) return '';
      var satz = rohAttr(t, 'data-srcset') || rohAttr(t, 'srcset');
      return satz ? satz.split(',')[0].trim().split(' ')[0] : (rohAttr(t, 'data-src') || rohAttr(t, 'src') || '');
    }

    // ------------------------------------------------------------------ Was offen ist (wie api.aenderungen)
    function paar(art, c, s) {
      var f = FELD[art], a = {}, b = {}, keys = [];
      (s[art] || []).forEach(function (x) { var k = x.seite + '\u0001' + x[f] + '\u0001' + (+(x.n || 0)); a[k] = x; if (keys.indexOf(k) < 0) keys.push(k); });
      (c[art] || []).forEach(function (x) { var k = x.seite + '\u0001' + x[f] + '\u0001' + (+(x.n || 0)); b[k] = x; if (keys.indexOf(k) < 0) keys.push(k); });
      return keys.filter(function (k) { return !gleichD(a[k], b[k]); }).map(function (k) { var t = k.split('\u0001'); return [[t[0], t[1], +t[2]], a[k], b[k]]; });
    }
    function aenderungen(c, s) {
      var aus = [];
      paar('texte', c, s).forEach(function (p) {
        var k = p[0], a = p[1], b = p[2], x = b || a;
        var e = { key: schluessel('text', k[0], k[1], k[2]), art: 'text', seite: k[0], h: k[1], n: k[2], wo: name(k[0]), was: 'Text',
          vorher: a ? klar(a.neu) : (x.alt || ''), nachher: b ? klar(b.neu) : (x.alt || ''), zurueck: !b };
        if (b && b.nur_sprachen) { e.was = 'Translation'; e.nur = true; e.nachher = Object.keys(b.sprachen || {}).map(function (q) { return q + ': ' + klar(b.sprachen[q]); }).join(' · '); }
        aus.push(e);
      });
      paar('bilder', c, s).forEach(function (p) {
        var k = p[0], a = p[1] || {}, b = p[2] || {}, x = p[2] || p[1];
        aus.push({ key: schluessel('bild', k[0], k[1], k[2]), art: 'bild', seite: k[0], b: k[1], n: k[2], wo: name(k[0]), was: 'Photo',
          vorher: a.neu || k[1], nachher: b.neu || k[1], vorher_bild: kurz(a.neu || k[1]), nachher_bild: kurz(b.neu || k[1]), alt: b.alt || x.alt_alt || '', zurueck: !p[2] });
      });
      paar('links', c, s).forEach(function (p) {
        var k = p[0], a = p[1], b = p[2], x = b || a;
        aus.push({ key: schluessel('link', k[0], k[1], k[2]), art: 'link', seite: k[0], h: k[1], n: k[2], wo: name(k[0]), was: 'Link “' + (x.t || '') + '”',
          vorher: a ? a.neu : (x.alt || ''), nachher: b ? b.neu : (x.alt || ''), zurueck: !b });
      });
      paar('aus', c, s).forEach(function (p) {
        var k = p[0], b = p[2], x = p[2] || p[1];
        aus.push({ key: schluessel('aus', k[0], k[1], k[2]), art: 'aus', seite: k[0], h: k[1], n: k[2], wo: name(k[0]),
          was: b ? 'Section hidden' : 'Section shown again', vorher: b ? (x.t || '') : '', nachher: b ? '' : (x.t || ''), zurueck: !b });
      });
      var aS = {}, bS = {}, ks = [];
      (s.seo || []).forEach(function (x) { aS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      (c.seo || []).forEach(function (x) { bS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      ks.forEach(function (n) {
        var a = aS[n], b = bS[n];
        if (gleichD(a, b)) return;
        var x = b || a, alt = [x.alt_titel || '', x.alt_beschreibung || ''].filter(Boolean).join(' · ');
        var t = function (y) { return [(y || {}).titel || '', (y || {}).beschreibung || ''].filter(Boolean).join(' · '); };
        aus.push({ key: schluessel('seo', n, 'kopf', 0), art: 'seo', seite: n, h: 'kopf', n: 0, wo: name(n), was: 'Google texts', vorher: t(a) || alt, nachher: t(b) || alt, zurueck: !b });
      });
      weitere(c, s, name).forEach(function (e) { aus.push(e); });
      if (!gleichD(s.hinweis || {}, c.hinweis || {})) {
        var ha = s.hinweis || {}, hb = c.hinweis || {};
        aus.push({ key: 'hinweis', art: 'hinweis', seite: '', wo: 'All pages', was: 'Notice for guests', vorher: ha.an ? (ha.text || '') : '', nachher: hb.an ? (hb.text || '') : '', zurueck: false });
      }
      return aus;
    }
    function zahlAenderungen(c, s) {   // nur die Zahl (Control panel), ohne die Daten der Seiten
      var n = 0;
      ['texte', 'bilder', 'links', 'aus'].forEach(function (art) { n += paar(art, c, s).length; });
      var aS = {}, bS = {}, ks = [];
      (s.seo || []).forEach(function (x) { aS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      (c.seo || []).forEach(function (x) { bS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      ks.forEach(function (k) { if (!gleichD(aS[k], bS[k])) n++; });
      n += weitere(c, s, null).length;
      if (!gleichD(s.hinweis || {}, c.hinweis || {})) n++;
      return n;
    }
    /* Unterbau 14.12.2026: die Arten woche, hinweise, kopie, seite, zusatz (api.aenderungen, schicht.wochen, schicht._woche_satz).
       nm: Name einer Seite; null beim Control panel (nur die Zahl, ohne die Daten der Seiten) */
    var TAG_NAMEN = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];   // schicht.TAG_NAMEN (Website deutsch)
    function wochen(c) {
      var w = (c && c.woche) || {};
      if (w.seiten && typeof w.seiten === 'object' && !Array.isArray(w.seiten)) return w.seiten;
      var o = {}; if (w.seite && w.tage) o[w.seite] = w.tage;
      return o;
    }
    function wocheSatz(tage) {
      var teile = [];
      [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
        var x = (tage || {})[String(i)] || {};
        if (x.art === 'zu') teile.push(TAG_NAMEN[i] + ' geschlossen');
        else if (x.art === 'zeit' && x.auf && x.zu) teile.push(TAG_NAMEN[i] + ' ' + x.auf + '–' + x.zu + (!/[AP]M/i.test(x.auf + x.zu) ? ' Uhr' : ''));
      });
      return teile.join(' · ');
    }
    function zusatzDef() { return ((DATEN && DATEN.info) || {}).zusatz || {}; }
    function weitere(c, s, nm) {
      var aus = [], wn = function (n) { return nm ? nm(n) : n; };
      var aw = wochen(s), nw = wochen(c), orte = [];
      Object.keys(aw).concat(Object.keys(nw)).forEach(function (o) { if (orte.indexOf(o) < 0) orte.push(o); });
      orte.sort().forEach(function (ort) {
        if (gleichD(aw[ort], nw[ort])) return;
        aus.push({ key: 'woche|' + ort, art: 'woche', seite: ort, wo: wn(ort), was: 'Opening hours', vorher: wocheSatz(aw[ort]) || 'daily', nachher: wocheSatz(nw[ort]) || 'daily', zurueck: false });
      });
      var texte = function (l) { return (l || []).map(function (x) { return x.text || ''; }).join(' · '); };
      if (!gleichD(s.hinweise || [], c.hinweise || [])) aus.push({ key: 'hinweise', art: 'hinweise', seite: '', wo: 'All pages', was: 'More notices', vorher: texte(s.hinweise), nachher: texte(c.hinweise) || 'nothing', zurueck: false });
      var nach = function (l, feld) { var o = Object.create(null), reihe = []; (l || []).forEach(function (x) { o[x[feld]] = x; reihe.push(x[feld]); }); return [o, reihe]; };
      var lk = nach(s.kopien, 'id'), ck = nach(c.kopien, 'id'), ids = [];
      ck[1].concat(lk[1]).forEach(function (k) { if (ids.indexOf(k) < 0) ids.push(k); });
      ids.forEach(function (kid) {
        var a = lk[0][kid], b = ck[0][kid];
        if (gleichD(a, b)) return;
        var x = b || a, t = function (y) { return ((y || {}).texte || []).filter(Boolean).join(' · '); };
        aus.push({ key: schluessel('kopie', x.seite, kid, 0), art: 'kopie', seite: x.seite, wo: wn(x.seite), was: x.abschnitt ? 'New section' : 'New card', vorher: t(a), nachher: t(b) || 'removed', zurueck: false });
      });
      var ls = nach(s.neue_seiten, 'datei'), cs = nach(c.neue_seiten, 'datei'), dateien = [];
      cs[1].concat(ls[1]).forEach(function (k) { if (dateien.indexOf(k) < 0) dateien.push(k); });
      dateien.forEach(function (datei) {
        var a = ls[0][datei], b = cs[0][datei];
        if (gleichD(a, b)) return;
        var x = b || a;
        aus.push({ key: schluessel('seite', datei, datei, 0), art: 'seite', seite: b ? datei : '', wo: x.name || datei, was: 'New page', vorher: (a || {}).name || 'nothing', nachher: (b || {}).name || 'removed', zurueck: false });
      });
      if (!gleichD(s.zusatz || [], c.zusatz || [])) {
        var fasse = function (l) { return l.map(function (x) { return x.label + ': ' + x.wert; }).join(' · '); }, ort = zusatzDef().seite || '';
        aus.push({ key: 'zusatz', art: 'zusatz', seite: ort, wo: ort ? wn(ort) : 'Visit', was: 'Extra details', vorher: fasse(s.zusatz || []), nachher: fasse(c.zusatz || []), zurueck: false });
      }
      return aus;
    }
    function zuletztVon(s) { return s.protokoll.filter(function (z) { return z.was === 'veroeffentlicht'; })[0] || null; }
    function stand(s) {
      s = s || sp();
      var l = lesen(s), live = schicht(s.live), c = arbeits(s), ae = l.offen ? aenderungen(c, live) : [];
      return { kennung: l.kennung_entwurf || l.kennung_live, kennung_live: l.kennung_live, offen: l.offen, aenderungen: ae, zuletzt: zuletztVon(s), fehlt: 0, daten: c, angaben_neu: angabenGruppen(c, live, ae) };
    }

    // ------------------------------------------------------------------ Angaben des Hauses (wie api._muster, _angabe_orte, _op_angabe, _angaben_gruppen)
    var ZEIT_FORM = /^(\d{1,2}(?:[:.]\d{2})?)\s*([A-Za-z]{1,4})$/;
    function muster(wert, g, uhr) {   // uhr: auch nicht nach «:» oder «.» (api._uhr_muster)
      var teile = String(wert).split(/\s+/).filter(Boolean).map(function (t) { return reEsc(esc(t)).replace(/&amp;/g, '(?:&|&amp;)'); });
      var rechts = new RegExp('^' + W_ + '$', 'u').test(String(wert).slice(-1)) ? '(?!' + W_ + ')' : '';
      return new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_' + (uhr ? ':.' : '') + '])' + teile.join('(?:\\s|&nbsp;|&#160;|\\u00a0)+') + rechts, 'u' + (g ? 'g' : ''));
    }
    function musterGeteilt(wert, g) {
      var m = ZEIT_FORM.exec(String(wert).trim());
      if (!m) return null;
      return new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(m[1]) + '((?:\\s|&nbsp;)*<(?:small|span|sup|sub|b|i|em|strong)\\b[^>]*>(?:\\s|&nbsp;)*)' + reEsc(m[2]) + '(?!' + W_ + ')', 'u' + (g ? 'g' : ''));
    }
    function geteiltErsetzen(h, wert, neu) {
      var mu = musterGeteilt(wert, true);
      if (!mu) return h;
      var n = ZEIT_FORM.exec(String(neu).trim());
      return h.replace(mu, function (m, g1) { return n ? esc(n[1]) + g1 + esc(n[2]) : esc(neu) + g1; });
    }
    function trifft(w, h) { var g = musterGeteilt(w); return muster(w).test(h) || (!!g && g.test(h)); }
    function telLink(w, vw) {   // wie api._tel_link: Vorwahl der Angabe («vorwahl»), sonst die des Hauses
      var z = String(w).replace(/\D/g, '');
      if (String(w).trim().charAt(0) === '+') return 'tel:+' + z;
      vw = vw || DATEN.vorwahl || '';
      return vw && z.charAt(0) === '0' ? 'tel:' + vw + z.slice(1) : 'tel:' + z;
    }
    function uniq(l) { return l.filter(function (w, i) { return l.indexOf(w) === i; }); }
    /* Stand 11.12.2026 (api._fest_name): Abschnittsnamen deutsch, wenn die Website deutsch ist (haus-bureau.json «log_sprache») */
    function festName(tag) { var tab = DATEN.log_sprache === 'de' ? FEST_NAME_DE : FEST_NAME; return Object.prototype.hasOwnProperty.call(tab, tag) ? tab[tag] : tag; }
    /* Texte des Gerichts im nächsten Menüposten (li, article.gang, article.kachel; Marke «p» aus der Aufnahme), wie api._posten */
    function posten(n, blk) {
      var p = seite(n);
      while (blk != null && !p.bloecke[blk].p) blk = p.bloecke[blk].eltern;
      if (blk == null) return null;
      var b = p.bloecke[blk];
      return p.texte.filter(function (t) { return b.s <= t.s && t.e <= b.ee; }).sort(function (x, y) { return x.s - y.s; }).map(function (t) { return t.t; }).slice(0, 10);
    }
    /* Stand 11.12.2026 («wahl»): Stellen und Links in der Liste einer Angabe. Der Worker hat den Baum der Seite nicht; die Aufnahme legt die
       Stellen je Angabe (Schlüssel) und je weiterer Form (Schlüssel#Nummer) ab: angaben_rahmen[k][seite] = {t: ['h|n'], l: ['h|n']} */
    var RAHMEN = {};
    function rahmenVon(k, n) {
      var key = k + '\u0001' + n;
      if (!RAHMEN[key]) {
        var r = ((DATEN.angaben_rahmen || {})[k] || {})[n] || {}, o = { t: {}, l: {} };
        (r.t || []).forEach(function (x) { o.t[x] = 1; }); (r.l || []).forEach(function (x) { o.l[x] = 1; });
        RAHMEN[key] = o;
      }
      return RAHMEN[key];
    }
    /* TIDE 13.12.2026: Uhrzeiten der Bar (Angaben mit «uhr»: auf/zu) und weitere Formen derselben Angabe («auch», Kachel «16–24»), wie api._als,
       _uhr_muster, _uhr_ersetzen, _uhr_de, _formen_orte */
    function als(form, wert) {
      var w = String(wert == null ? '' : wert).trim();
      if (form && form.als === 'stunde') {
        if (w.toLowerCase() === 'mitternacht') return '24';
        var m = /^(\d{1,2}(?:[:.]\d{2})?)\s*(?:Uhr)?$/i.exec(w);
        return m ? m[1] : w;
      }
      return w;
    }
    function uhrMuster(a, wert, form, g) {
      if (form) {   // in «16–24» haben Beginn und Ende je einen festen Platz, auch wenn beide dieselbe Zahl zeigen
        var zeit = reEsc(als(form, wert));
        return new RegExp(form.teil === 'auf' ? '^' + zeit + '(?=–)' : '(?<=–)' + zeit + '$', 'u' + (g ? 'g' : ''));
      }
      return muster(a.uhr === 'auf' ? wert + ' Uhr' : wert, g, true);
    }
    function uhrErsetzen(text, a, alt, neu, form) {
      var mu = uhrMuster(a, alt, form, true), treffer = [], m;
      while ((m = mu.exec(text))) { treffer.push(m); if (!m[0]) mu.lastIndex++; }
      if (!treffer.length) return text;
      m = a.uhr === 'auf' ? treffer[0] : treffer[treffer.length - 1];   // in «16 Uhr bis 16 Uhr» ist der erste Treffer der Beginn, der letzte das Ende
      var wert = form ? als(form, neu) : neu + (a.uhr === 'auf' ? ' Uhr' : '');
      return text.slice(0, m.index) + esc(wert) + text.slice(m.index + m[0].length);
    }
    function uhrDe(a, neu) {   // so, wie es auf der Website steht: «Öffnet» als Zahl («16»), «Schliesst» mit «Uhr» («23 Uhr») oder «Mitternacht»
      var art = a.uhr;
      if (!art) return neu;
      if (neu.toLowerCase() === 'mitternacht') return art === 'zu' ? 'Mitternacht' : '0';
      var m = /^(\d{1,2})(?:[:.](\d{2}))?\s*(?:Uhr)?$/i.exec(neu);
      if (!m || +m[1] > 24 || +(m[2] || 0) > 59 || (+m[1] === 24 && +(m[2] || 0))) throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
      var h = +m[1], mi = m[2];
      if (art === 'zu' && (h === 0 || h === 24) && !(mi && mi !== '00')) return 'Mitternacht';
      if (h === 24) h = 0;
      var z = String(h) + (mi && mi !== '00' ? ':' + mi : '');
      return art === 'zu' ? z + ' Uhr' : z;
    }
    function formenOrte(c, a, jetzt) {
      var aus = [];
      (a.auch || []).forEach(function (f, i) {
        var werte = uniq([jetzt, a.wert]).filter(Boolean);
        seiten().forEach(function (n) {
          if (f.seiten && f.seiten.length && f.seiten.indexOf(n) < 0) return;
          var p = seite(n), rahmen = f.wahl ? rahmenVon(a.key + '#' + i, n) : null;
          p.texte.forEach(function (st) {
            if (st.zu || (rahmen && !rahmen.t[st.h + '|' + st.n])) return;
            var quelle = html(n, st);
            if (!uhrMuster(a, a.wert, f).test(quelle)) return;
            var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : quelle;
            if (werte.some(function (w) { return uhrMuster(a, w, f).test(h); })) aus.push({ seite: n, h: st.h, n: st.n, html: h, t: klar(h), form: i });
          });
        });
      });
      return aus;
    }
    /* bureau-F01 (api._zeit24, _zeiten_im_kopf, _google_orte): eine geänderte Uhrzeit gilt auch in der Beschreibung für Google und in den Angaben
       für Suchmaschinen im Seitenkopf (TIDE: bar.html «geöffnet von 16 Uhr bis Mitternacht») */
    var LDJSON = /(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g;
    var META = /(<meta\b[^>]*\b(?:name|property)="(?:description|og:description|twitter:description)"[^>]*\bcontent=")([^"]*)(")/g;
    var BESCHR = /<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/;
    function zwei(x) { return ('0' + x).slice(-2); }
    function zeit24(w) {
      var m = /^(\d{1,2})(?:[:.](\d{2}))?\s*(AM|PM)?$/i.exec(String(w == null ? '' : w).trim());
      if (!m || (!m[3] && !m[2])) return null;
      var h = +m[1], mi = +(m[2] || 0);
      if (m[3]) { if (!(h >= 1 && h <= 12)) return null; h = h % 12 + (m[3].toUpperCase() === 'PM' ? 12 : 0); }
      return h < 24 && mi < 60 ? zwei(h) + ':' + zwei(mi) : null;
    }
    function zeitenImKopf(h, c) {
      var ende = h.indexOf('</head>');
      if (ende < 0) return h;
      var kopf = h.slice(0, ende);
      (DATEN.angaben_def || []).forEach(function (a) {
        var alt = a.wert || '', neu = String((c.angaben || {})[a.key] || '').trim(), z = ZEIT_FORM.exec(alt.trim()), zn = ZEIT_FORM.exec(neu);
        if (a.uhr && neu && neu !== alt) {
          kopf = kopf.replace(META, function (m0, g1, g2, g3) { return g1 + uhrErsetzen(g2, a, alt, neu) + g3; });
          return;
        }
        if (!z || !neu || neu === alt || !zeit24(alt)) return;
        var mu = new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '(\\s*)' + reEsc(z[2]) + '(?!' + W_ + ')', 'gu');
        kopf = kopf.replace(META, function (m0, g1, g2, g3) { return g1 + g2.replace(mu, function (x, s1) { return esc(zn ? zn[1] + s1 + zn[2] : neu, true); }) + g3; });
        var a24 = zeit24(alt), n24 = zeit24(neu);
        if (n24) kopf = kopf.replace(LDJSON, function (m0, g1, g2, g3) { return g1 + g2.replace(new RegExp('("(?:opens|closes)"\\s*:\\s*")' + reEsc(a24) + '"', 'g'), function (x, s1) { return s1 + n24 + '"'; }) + g3; });
      });
      return kopf + h.slice(ende);
    }
    function googleOrte(c, a) {   // die Stellen im Seitenkopf mit einer Uhrzeit-Angabe für Google («Where exactly?»)
      var aus = [], kopfVon = function (src) { return src.slice(0, Math.max(0, src.indexOf('</head>'))); };
      if (a.uhr) {
        var mu = uhrMuster(a, a.wert);
        seiten().forEach(function (n) {
          var src = seite(n).src, m = BESCHR.exec(kopfVon(src));
          if (m && mu.test(m[1])) aus.push({ seite: n, name: name(n) + ' · Google', t: kurzSatz(unesc(BESCHR.exec(zeitenImKopf(src, c))[1])) });
        });
        return aus;
      }
      var z = ZEIT_FORM.exec(String(a.wert || '').trim()), a24 = zeit24(a.wert || '');
      if (!a24 || !z) return [];
      var mz = new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '\\s*' + reEsc(z[2]) + '(?!' + W_ + ')', 'u');
      seiten().forEach(function (n) {
        var kopf = kopfVon(seite(n).src), m = BESCHR.exec(kopf), oz = new RegExp('"(?:opens|closes)"\\s*:\\s*"' + reEsc(a24) + '"'), ld = false;
        if (m && mz.test(unesc(m[1]))) aus.push({ seite: n, name: name(n) + ' · Google', t: kurzSatz(unesc(m[1])) });
        kopf.replace(LDJSON, function (m0, g1, g2) { if (oz.test(g2)) ld = true; return m0; });
        if (ld) aus.push({ seite: n, name: name(n) + ' · Google', t: 'Opening hours for Google: ' + a.wert });
      });
      return aus;
    }
    function angabeDef(key) { var a = (DATEN.angaben_def || []).filter(function (x) { return x.key === key; })[0]; if (!a) throw F(404, 'angabe-unbekannt', 'The tool does not know this detail.'); return a; }
    function angabeOrte(c, a) {   // wie api._angabe_orte (11.12.2026: «seiten», «wahl», «vorwahl»; TIDE: «uhr», «auch», Platzhalter-Link)
      var jetzt = (c.angaben || {})[a.key] || a.wert, werte = uniq([jetzt, a.wert]).filter(Boolean);
      var hrefAlt = {};
      hrefAlt[a.wert] = a.link || (a.art === 'mail' ? 'mailto:' + a.wert : a.art === 'link' ? a.wert : a.art === 'telefon' ? telLink(a.wert, a.vorwahl) : null);
      var hrefOrig = hrefAlt[a.wert];   // Ziel auf der gebauten Seite
      hrefAlt[jetzt] = a.art === 'telefon' ? telLink(jetzt, a.vorwahl) : a.art === 'mail' ? 'mailto:' + jetzt : a.art === 'link' ? jetzt : null;
      var hrefs = Object.keys(hrefAlt).map(function (k) { return hrefAlt[k]; }).filter(Boolean).concat(hrefOrig ? [hrefOrig] : []), texte = [], links = [];
      var passt = function (w, t) { return a.uhr ? uhrMuster(a, w).test(t) : trifft(w, t); };
      seiten().forEach(function (n) {
        if (a.seiten && a.seiten.length && a.seiten.indexOf(n) < 0) return;   // Angabe eines Orts nur auf dessen Seite
        var p = seite(n), rahmen = a.wahl ? rahmenVon(a.key, n) : null;
        if (a.art !== 'link') p.texte.forEach(function (st) {
          if (st.zu || (rahmen && !rahmen.t[st.h + '|' + st.n])) return;
          var quelle = html(n, st);
          if (!passt(a.wert, quelle)) return;
          var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : quelle;
          if (werte.some(function (w) { return passt(w, h); })) texte.push({ seite: n, h: st.h, n: st.n, html: h, t: klar(h) });
        });
        p.links.forEach(function (x) {
          if (x.zu || (rahmen && !rahmen.l[x.h + '|' + x.n])) return;
          var r = regel(c, 'links', n, x.h, x.n), href = unesc(r ? r.neu : x.href);
          if (hrefs.indexOf(href) >= 0 && unesc(x.href) === hrefOrig) links.push({ seite: n, h: x.h, n: x.n, href: href, t: x.t });
        });
      });
      return [jetzt, texte.concat(formenOrte(c, a, jetzt)), links];
    }
    function kurzSatz(t, n) { n = n || 110; return t.length <= n ? t : t.slice(0, n - 1) + '…'; }
    function angaben(c) {
      return { angaben: (DATEN.angaben_def || []).map(function (a) {
        var o = angabeOrte(c, a), sz = {}, leer = !!a.leer, uhr = a.uhr == null ? null : a.uhr;   // TIDE: «leer» = nicht belegt, auf der Website ausgeblendet
        o[1].concat(o[2]).forEach(function (x) { sz[x.seite] = 1; });
        var bsp = o[1].map(function (x) { return { seite: x.seite, name: name(x.seite), t: kurzSatz(x.t), kompakt: x.form !== undefined }; }).concat(googleOrte(c, a));
        return { key: a.key, label: a.label, art: a.art, uhr: uhr, wert: leer && o[0] === a.wert ? '' : o[0], original: leer ? '' : a.wert, geaendert: o[0] !== a.wert,
          leer: leer, platz: leer ? a.wert : '', stellen: o[1].length, links: o[2].length, seiten: Object.keys(sz).length,
          beispiel: bsp.map(function (x) { return Object.assign({}, x, { uhr: uhr }); }) };
      }) };
    }
    function angabenGruppen(c, live, ae) {
      var gew = [];
      (DATEN.angaben_def || []).forEach(function (a) {
        var alt = (live.angaben || {})[a.key] || a.wert, neu = (c.angaben || {})[a.key] || a.wert;
        if (alt !== neu) gew.push([a, alt, neu]);
      });
      if (!gew.length) return [];
      var ziel = function (a, wert) {
        if (a.art === 'telefon') { var z = [telLink(wert, a.vorwahl)]; if (a.link && wert === a.wert) z.push(a.link); return z; }
        return a.art === 'mail' ? ['mailto:' + wert] : a.art === 'link' ? [wert] : [];
      };
      var nachgezogen = function (t, a, alt, neu) {
        if (a.art === 'link') return t;
        if (a.uhr) {
          t = uhrErsetzen(t, a, alt, neu);
          (a.auch || []).forEach(function (f) { t = uhrErsetzen(t, a, alt, neu, f); });
          return t;
        }
        var z = ZEIT_FORM.exec(alt.trim()), zn = ZEIT_FORM.exec(neu.trim());
        if (z) t = t.replace(new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '(\\s*)' + reEsc(z[2]) + '(?!' + W_ + ')', 'gu'), function (m, g1) { return zn ? zn[1] + g1 + zn[2] : neu; });
        else t = t.replace(muster(alt, true), function () { return neu; });
        (a.auch || []).forEach(function (f) { var an = als(f, neu); t = t.replace(muster(als(f, alt), true), function () { return an; }); });   // TIDE: Kachel «16–24»
        return t;
      };
      var zeig = function (a, w) { return a.leer && w === a.wert ? '' : w; };   // TIDE: der Platzhalter eines nicht belegten Felds heisst «leer»
      var gruppen = {}, reihe = [];
      gew.forEach(function (x) { gruppen[x[0].key] = { key: x[0].key, label: x[0].label, vorher: zeig(x[0], x[1]), nachher: zeig(x[0], x[2]), stellen: 0, seiten: {} }; reihe.push(x[0].key); });
      ae.forEach(function (e) {
        var dabei = [];
        if (e.art === 'text' && !e.nur) {
          var t = e.vorher;
          gew.forEach(function (x) { var t2 = nachgezogen(t, x[0], x[1], x[2]); if (t2 !== t) dabei.push(x[0].key); t = t2; });
          if (t !== e.nachher) dabei = [];
        } else if (e.art === 'link') {
          dabei = gew.filter(function (x) { return ziel(x[0], x[1]).indexOf(unesc(e.vorher)) >= 0 && ziel(x[0], x[2]).indexOf(unesc(e.nachher)) >= 0; }).map(function (x) { return x[0].key; });
        }
        if (dabei.length) {
          e.angabe = dabei;
          dabei.forEach(function (k) { gruppen[k].stellen += 1; gruppen[k].seiten[e.seite] = 1; });
        }
      });
      return reihe.map(function (k) { var g = gruppen[k]; return { key: g.key, label: g.label, vorher: g.vorher, nachher: g.nachher, stellen: g.stellen, seiten: Object.keys(g.seiten).length }; }).filter(function (g) { return g.stellen; });
    }

    // ------------------------------------------------------------------ Verzeichnis, Stelle, Foto, Fotos
    function verzeichnis(n, c) {
      var p = seite(n);
      return { seite: n, name: name(n), gruppen: p.gruppen.map(function (g) {
        var ng = { h: g.h, n: g.n, titel: g.titel, tag: g.tag, fest: g.fest, zu: g.zu };
        ng.aus = g.h ? !!regel(c, 'aus', n, g.h, g.n) : false;
        ng.stellen = g.stellen.map(function (st) {
          var r = regel(c, 'texte', n, st.h, st.n), x = Object.assign({}, st, { gleich: p.mal[st.h] || 1 });
          if (r) { x.neu = klar(r.neu); x.nur = !!r.nur_sprachen; }
          return x;
        });
        ng.fotos = g.fotos.map(function (f) {
          var r = regel(c, 'bilder', n, f.b, f.n), hier = p.fotos.filter(function (x) { return x.b === f.b && x.n === f.n; })[0];
          return Object.assign({}, f, { klein: kurz((r || {}).neu || f.b) || (hier ? hier.klein_hier : ''), neu: !!r });
        });
        return ng;
      }), ausgeblendet: (c.aus || []).filter(function (a) { return a.seite === n; }).map(function (a) { return { h: a.h, n: +(a.n || 0), t: a.t || '' }; }) };
    }
    function stelle(n, h, nr, c, live) {
      var st = stelleVon(n, h, nr);
      if (!st) throw F(404, 'stelle-fehlt', 'This spot is no longer on the page.');
      var r = regel(c, 'texte', n, h, nr), rl = regel(live, 'texte', n, h, nr), original = html(n, st), kx = kontext(n, st);
      return { seite: n, seite_name: name(n), h: h, n: nr, tag: st.tag, art: st.art, zu: st.zu || '', original: original, original_text: st.t, wert: r ? r.neu : original, stand: rl ? rl.neu : original,
        geaendert: !!r, nur: !!(r && r.nur_sprachen), abschnitt: festName(kx[0]), ober: kx[1] !== kx[2] ? kx[1] : '', vor: kx[2], zahl: !!st.zahl, gleiche: gleiche(n, st), sprachen: [],
        bloecke: ahnen(n, st.blk, c), karte: karte(n, st.blk, c), um: posten(n, st.blk) };
    }
    function foto(n, b, nr, c) {
      var f = seite(n).fotos.filter(function (x) { return x.b === b && x.n === nr; })[0];
      if (!f) throw F(404, 'stelle-fehlt', 'This photo is no longer on the page.');
      var r = regel(c, 'bilder', n, b, nr), j = (r || {}).neu || b;
      return { seite: n, seite_name: name(n), b: b, n: nr, zu: f.zu || '', original: b, wert: j, klein: kurz(j), klein_original: kurz(b), alt_original: f.alt, alt: (r || {}).alt || f.alt,
        geaendert: !!r, sprachen: [], bloecke: ahnen(n, f.blk, c), karte: karte(n, f.blk, c) };
    }
    /* wie api._karte (Unterbau 14.12.2026, Art «kopie»): die Karte in ihrer Reihe, ihre Texte, ihr erstes Foto und die neuen Karten dahinter.
       Welcher Block die Karte ist und wie viele in der Reihe stehen, legt die Aufnahme ab (bloecke[i].k = [Index, Zahl]). */
    function karte(n, blk, c) {
      if (blk == null) return null;
      var p = seite(n), k = p.bloecke[blk].k;
      if (!k) return null;
      var b = p.bloecke[k[0]], a = b.s, e = b.ee, f = p.fotos.filter(function (x) { return a <= x.s && x.s < e; })[0];
      return { h: b.h, n: b.n, tag: b.tag, texte: p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(function (x, y) { return x.s - y.s; }).map(function (t) { return t.t; }),
        foto: f ? f.b : '', zahl: k[1], aus: !!regel(c, 'aus', n, b.h, b.n),
        kopien: (c.kopien || []).filter(function (x) { return x.seite === n && x.h === b.h && x.n === b.n; }) };
    }
    /* GET block/<haus>/<seite>/<h>/<n> (api.bearbeite «block»): Abschnitt wie diesen anlegen, Texte und Fotos in Reihenfolge */
    function block(n, h, nr, c) {
      var p = seite(n), b = p.bloecke.filter(function (x) { return x.h === h && x.n === nr; })[0];
      if (!b) throw F(404, 'stelle-fehlt', 'This section is no longer on the page.');
      var a = b.s, e = b.ee, nachS = function (x, y) { return x.s - y.s; };
      return { h: b.h, n: b.n, tag: b.tag,
        texte: p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(nachS).map(function (t) { return t.t; }),
        fotos: p.fotos.filter(function (x) { return a <= x.s && x.s < e; }).sort(nachS).map(function (x) { return x.b; }),
        kopien: (c.kopien || []).filter(function (x) { return x.seite === n && x.h === b.h && x.n === b.n; }) };
    }
    /* GET werte/<haus>/<tok|tok…> (api.werte, _zeit_muster): jede Textstelle mit einer dieser Uhrzeiten (Entwurf, sonst gebaut) */
    function zeitMuster(tok) {
      tok = String(tok).trim();
      var m = /^(\d{1,2})([:.])(\d{2})$/.exec(tok);
      if (m) return new RegExp('(?<![' + D_ + ':.])' + m[1] + '[:.]' + m[3] + '(?!' + D_ + ')', 'u');
      m = /^(\d{1,2})\s*(AM|PM)$/i.exec(tok);
      return m ? new RegExp('(?<![\\p{L}\\p{N}_:.])' + m[1] + '\\s*' + m[2] + '(?!' + W_ + ')', 'iu') : null;
    }
    function werte(c, toks) {
      var mus = toks.slice(0, 6).map(zeitMuster).filter(Boolean), aus = [];
      if (!mus.length) return { stellen: aus };
      seiten().forEach(function (n) {
        seite(n).texte.forEach(function (st) {
          var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : html(n, st), t = klar(h);
          if (Array.from(t).length > 320 || !mus.some(function (m) { return m.test(t); })) return;
          aus.push({ seite: n, seite_name: name(n), h: st.h, n: st.n, html: h, t: t, zu: st.zu || '' });
        });
      });
      return { stellen: aus };
    }
    function fotos() {
      var e = DATEN.hochladen ? eigene() : {};
      var eigen = Object.keys(e).sort().map(function (k) { return { b: k, klein: kurz(k), alt: e[k].alt || '', w: e[k].w, h: e[k].h, eigen: true }; });
      return { basis: D.absolut('/'), fotos: eigen.concat(kopie(DATEN.fotos)) };
    }

    // ------------------------------------------------------------------ Zeiten, Bereiche, Google, Sprachen
    function zahlen(c) {
      var d = kopie(DATEN.zahlen);
      d.gruppen.forEach(function (g) {
        g.zeilen.forEach(function (z) {
          var werte = {}, alle = true;
          z.orte.forEach(function (o) { var r = regel(c, 'texte', o.seite, z.h, o.n); if (r) werte[klar(r.neu)] = 1; else alle = false; });
          var w = Object.keys(werte);
          z.neu = w.length === 1 && alle ? w[0] : '';
          z.teils = w.length > 0 && !z.neu;
        });
      });
      return d;
    }
    function bereich(key, c) {
      var d = kopie((DATEN.bereiche || {})[key]);
      if (!d) throw F(404, 'bereich-aus', 'The house does not have this section.');
      d.eintraege.forEach(function (e) {
        if (e.blk) e.aus = !!regel(c, 'aus', e.seite, e.blk.h, e.blk.n);
        e.felder.forEach(function (f) {
          f.teile.forEach(function (x) {
            if ('b' in x) { var rb = regel(c, 'bilder', e.seite, x.b, x.n); x.klein = kurz((rb || {}).neu || x.b); x.alt = (rb || {}).alt || x.alt; x.neu = !!rb; }
            else if ('wert' in x) { var rl = regel(c, 'links', e.seite, x.h, x.n); x.wert = rl ? rl.neu : x.original; x.neu = !!rl; }
            else if ('original' in x) { var r = regel(c, 'texte', e.seite, x.h, x.n); x.t = r ? klar(r.neu) : x.original; x.neu = !!r; }
          });
        });
        var tf = e.felder.filter(function (f) { return f.teile.length && 't' in f.teile[0] && !('wert' in f.teile[0]); })[0];
        if (tf) e.titel = tf.teile.map(function (x) { return x.t; }).join(' ').slice(0, 120);
      });
      return d;
    }
    function google(c) {
      if (!DATEN.google) throw F(404, 'weg-unbekannt', 'Google texts are not switched on for this house.');
      var d = kopie(DATEN.google);
      d.seiten.forEach(function (x) {
        var r = regel(c, 'seo', x.seite, 'kopf', 0) || {};
        x.titel = r.titel || x.original_titel; x.beschreibung = r.beschreibung || x.original_beschreibung; x.geaendert = !!regel(c, 'seo', x.seite, 'kopf', 0);
      });
      return d;
    }
    function sprachenListe(c, live) {
      var aus = [];
      aenderungen(c, live).forEach(function (a) {
        if (a.art === 'text' && !a.zurueck) {
          var r = regel(c, 'texte', a.seite, a.h, a.n);
          if (!stelleVon(a.seite, a.h, a.n)) return;
          aus.push({ key: a.key, art: 'text', wo: a.wo, seite: a.seite, h: a.h, n: a.n, vorher: r.alt || '', nachher: klar(r.neu), nur: !!r.nur_sprachen, sp: {} });
        } else if (a.art === 'hinweis' && (c.hinweis || {}).an) {
          aus.push({ key: 'hinweis', art: 'hinweis', wo: 'All pages', vorher: a.vorher, nachher: c.hinweis.text || '', sp: {} });
        }
      });
      return { sprachen: [], zeilen: aus };
    }

    // ------------------------------------------------------------------ Eingaben säubern (wie schicht.sauber, schicht.link_gut)
    function linkGut(l) { if (/^\/\//.test(l || '') || String(l || '').indexOf('\\') >= 0) return false; return /^(https?:\/\/[^\s"<>]+|mailto:[^\s"<>]+|tel:[+\d][\d ]*|#[\w-]*|[\w\-./]+\.(?:html|pdf)(?:#[\w-]*)?)$/.test(l || '') && !/[\s"'<>`]/.test(l); }
    function klassenIn(h) { var k = {}; String(h || '').replace(/class="([^"]*)"/g, function (m, g) { g.split(/\s+/).forEach(function (x) { if (x) k[x] = 1; }); }); return k; }
    var ERLAUBT = { b: 1, strong: 1, i: 1, em: 1, span: 1, small: 1, a: 1, br: 1, sup: 1, sub: 1 };
    function sauber(h, klassen) {
      var tpl = document.createElement('template'); tpl.innerHTML = String(h == null ? '' : h);
      var aus = [];
      (function gang(k) {
        k.childNodes.forEach(function (x) {
          if (x.nodeType === 3) { aus.push(x.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;')); return; }
          if (x.nodeType !== 1) return;
          var t = x.tagName.toLowerCase();
          if ((t === 'div' || t === 'p') && aus.length && aus[aus.length - 1] !== '<br>') aus.push('<br>');
          if (!ERLAUBT[t]) { gang(x.content || x); return; }
          var o = '', kl = (x.getAttribute('class') || '').split(/\s+/).filter(function (z) { return z && klassen[z]; }).join(' ');
          if (kl) o += ' class="' + kl + '"';
          if (t === 'br') { aus.push('<br' + o + '>'); return; }
          if (t === 'a') { var hr = x.getAttribute('href') || ''; if (!linkGut(hr)) { gang(x); return; } o += ' href="' + esc(hr, true) + '"' + (/^http/.test(hr) ? ' target="_blank" rel="noopener"' : ''); }
          aus.push('<' + t + o + '>'); gang(x); aus.push('</' + t + '>');
        });
      })(tpl.content);
      return aus.join('').replace(/(<br>\s*)+$/, '').replace(/[ \t\r\n]+/g, ' ').trim();
    }
    function datum(t) {
      t = String(t == null ? '' : t).trim();
      if (!t) return '';
      var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
      if (m) t = m[3] + '-' + ('0' + +m[2]).slice(-2) + '-' + ('0' + +m[1]).slice(-2);
      m = /^(\d{1,2})\.?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(t);
      if (m && MONATE.indexOf(m[2].slice(0, 3).toLowerCase()) >= 0) t = m[3] + '-' + ('0' + (MONATE.indexOf(m[2].slice(0, 3).toLowerCase()) + 1)).slice(-2) + '-' + ('0' + +m[1]).slice(-2);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw F(422, 'datum', 'Write a date like this: 24 Dec 2026');
      var d = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)));
      if (isNaN(d) || d.toISOString().slice(0, 10) !== t) throw F(422, 'datum', 'This date does not exist.');
      return t;
    }

    var MONATE_DE = ['jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
    function monat(w) { var k = String(w || '').slice(0, 3).toLowerCase(); return MONATE.indexOf(k) >= 0 ? MONATE.indexOf(k) + 1 : k === 'mrz' ? 3 : MONATE_DE.indexOf(k) + 1; }
    function zwei_(x) { return ('0' + x).slice(-2); }
    function datumFeld(t, feld) {   // wie api._datum (mit Feld in der Meldung), für die weiteren Hinweise
      var roh = t = String(t || '').trim(), m;
      if (!t) return '';
      var vor = feld ? feld + ': ' : '';
      if ((m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(t))) t = m[3] + '-' + zwei_(+m[2]) + '-' + zwei_(+m[1]);
      if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) t = m[1] + '-' + zwei_(+m[2]) + '-' + zwei_(+m[3]);
      if ((m = /^([A-Za-zÄäÖöÜü]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(t)) && monat(m[1])) t = m[3] + '-' + zwei_(monat(m[1])) + '-' + zwei_(+m[2]);
      if ((m = /^(\d{1,2})\.?\s+([A-Za-zÄäÖöÜü]{3,9})\.?,?\s+(\d{4})$/.exec(t)) && monat(m[2])) t = m[3] + '-' + zwei_(monat(m[2])) + '-' + zwei_(+m[1]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw F(422, 'datum', vor + 'write a date like this: 24 Dec 2026 (it says “' + roh.slice(0, 40) + '”).', { feld: feld });
      var j = +t.slice(0, 4), d = new Date(0);
      d.setUTCFullYear(j, +t.slice(5, 7) - 1, +t.slice(8, 10));
      if (j < 1 || d.getUTCFullYear() !== j || d.getUTCMonth() !== +t.slice(5, 7) - 1 || d.getUTCDate() !== +t.slice(8, 10)) throw F(422, 'datum', vor + 'this date does not exist (“' + roh.slice(0, 40) + '”).', { feld: feld });
      return t;
    }
    function wocheZeit(wert, ende) {   // wie api._woche_zeit
      var zeit = String(wert || '').replace(/\s+/g, '').toUpperCase().replace(/UHR$/, '');
      if (zeit === 'MITTERNACHT' || (ende && ['0', '00', '0:00', '00:00', '0.00', '00.00'].indexOf(zeit) >= 0)) zeit = ende ? '24' : '0';
      zeit = zeit.replace(/^(\d{1,2})\.(\d{2})$/, '$1:$2');
      if (/[AP]M$/.test(zeit) && DATEN.log_sprache === 'de') throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
      if (['24', '24:00', '24.00'].indexOf(zeit) >= 0 || zeit24(/^\d+$/.test(zeit) ? zeit + ':00' : zeit)) return zeit;
      throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
    }
    function unlesbar() { return F(422, 'eingabe-unlesbar', 'Part of this entry came in a form the tool cannot read. Nothing was saved. Please reload the page and enter it again.'); }
    function pyListe(x) {   // «x or []» wie in Python durchlaufen: Liste, Text (Zeichen), Objekt (Schlüssel); eine Zahl ist eine Eingabe in falscher Form
      if (!x) return [];
      if (Array.isArray(x)) return x;
      if (typeof x === 'string') return Array.from(x);
      if (typeof x === 'object') return Object.keys(x);
      throw unlesbar();
    }
    function pyDict(x) { if (!x || typeof x !== 'object' || Array.isArray(x)) throw unlesbar(); return x; }
    function hat(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

    // ------------------------------------------------------------------ Speichern in den Entwurf (wie api._op, _op_seo, _op_angabe, aendern)
    function op_(c, live, op, quittung) {
      var art = op.art, s = op.seite || '';
      if (['text', 'bild', 'link', 'aus'].indexOf(art) >= 0 && !DATEN.seiten[s]) throw F(404, 'seite-unbekannt', 'This page is not part of the website.');
      if (art === 'text') {
        var orte = op.orte || [{ seite: s, n: +(op.n || 0) }], erste = stelleVon(s, op.h, +(op.n || 0));
        if (!erste) throw F(404, 'stelle-fehlt', 'This spot is no longer on the page. Please reload the page.');
        var erlaubt = {}; (op.orte ? gleiche(s, erste) : []).forEach(function (o) { erlaubt[o.seite + '|' + o.n] = 1; }); erlaubt[s + '|' + erste.n] = 1;
        orte.forEach(function (o) {
          if (!erlaubt[o.seite + '|' + (+(o.n || 0))]) throw F(422, 'stelle-fehlt', 'One of the spots does not match this detail.');
          var st = stelleVon(o.seite, op.h, +o.n);
          if (st.zu) throw F(423, 'gesperrt', 'Another tool looks after this spot.', { werkzeug: st.zu });
          var original = html(o.seite, st), neu = sauber(op.neu == null ? '' : op.neu, klassenIn(original));
          if (!klar(neu)) throw F(422, 'leer', 'An empty text leaves a gap. To remove something, use “Hide section”.');
          if (neu.length > 6000) throw F(422, 'zu-lang', 'This text is too long for one spot.');
          var vor = regel(c, 'texte', o.seite, st.h, st.n), ue = Object.assign({}, (vor || {}).sprachen || {});
          wegR(c, 'texte', o.seite, st.h, st.n);
          var form = function (x) { return x.replace(/<[^>]*>/g, '<>').replace(/\s+/g, ' '); };
          var gleich = klar(neu) === st.t && form(neu) === form(sauber(original, klassenIn(original)));
          if (!gleich) c.texte.push({ seite: o.seite, h: st.h, n: st.n, neu: neu, alt: st.t, sprachen: ue });
          else if (Object.keys(ue).length) c.texte.push({ seite: o.seite, h: st.h, n: st.n, neu: original, alt: st.t, sprachen: ue, nur_sprachen: true });
          var rl = regel(live, 'texte', o.seite, st.h, st.n);
          quittung.push({ key: schluessel('text', o.seite, st.h, st.n), wo: name(o.seite), was: 'Text', vorher: vor ? klar(vor.neu) : st.t, nachher: klar(neu), stand: rl ? klar(rl.neu) : st.t });
        });
      } else if (art === 'bild') {
        var f = seite(s).fotos.filter(function (x) { return x.b === op.b && x.n === +(op.n || 0); })[0];
        if (!f) throw F(404, 'stelle-fehlt', 'This photo is no longer on the page.');
        if (f.zu) throw F(423, 'gesperrt', 'Another tool looks after this photo.', { werkzeug: f.zu });
        var ziel = op.neu || f.b;
        if (!spender()[ziel]) throw F(422, 'foto-unbekannt', 'This photo is not on the website.');
        var alt = zs(op.alt != null ? op.alt : f.alt).slice(0, 400), vb = regel(c, 'bilder', s, f.b, f.n), ueb = Object.assign({}, (vb || {}).alt_sprachen || {});
        wegR(c, 'bilder', s, f.b, f.n);
        if (ziel !== f.b || alt !== f.alt) c.bilder.push({ seite: s, b: f.b, n: f.n, neu: ziel, alt: alt, alt_alt: f.alt, alt_sprachen: ueb });
        quittung.push({ key: schluessel('bild', s, f.b, f.n), wo: name(s), was: 'Photo', vorher: (vb || {}).neu || f.b, nachher: ziel, vorher_bild: kurz((vb || {}).neu || f.b), nachher_bild: kurz(ziel) });
      } else if (art === 'link') {
        var x = seite(s).links.filter(function (l) { return l.h === op.h && l.n === +(op.n || 0); })[0];
        if (!x) throw F(404, 'stelle-fehlt', 'This link is no longer on the page.');
        if (x.zu) throw F(423, 'gesperrt', 'Another tool looks after this link.', { werkzeug: x.zu });
        var zl = String(op.neu || '').trim();
        if (!linkGut(zl)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
        var vl = regel(c, 'links', s, x.h, x.n);
        wegR(c, 'links', s, x.h, x.n);
        if (zl !== x.href) c.links.push({ seite: s, h: x.h, n: x.n, neu: zl, alt: x.href, t: x.t });
        quittung.push({ key: schluessel('link', s, x.h, x.n), wo: name(s), was: 'Link “' + x.t + '”', vorher: vl ? vl.neu : x.href, nachher: zl });
      } else if (art === 'aus') {
        var blk = seite(s).bloecke.filter(function (b) { return b.h === op.h && b.n === +(op.n || 0); })[0];
        if (!blk) throw F(404, 'stelle-fehlt', 'This section is no longer on the page.');
        if (blk.fest || blk.zu) throw F(423, 'gesperrt', 'This section cannot be hidden here.', { werkzeug: blk.zu || '' });
        var war = !!regel(c, 'aus', s, blk.h, blk.n);
        wegR(c, 'aus', s, blk.h, blk.n);
        if (op.an) c.aus.push({ seite: s, h: blk.h, n: blk.n, t: blk.t.slice(0, 120) });
        quittung.push({ key: schluessel('aus', s, blk.h, blk.n), wo: name(s), was: 'Section', vorher: war ? 'hidden' : 'shown', nachher: op.an ? 'hidden' : 'shown' });
      } else if (art === 'hinweis') {
        var ha = c.hinweis || {}, text = zs(op.text).slice(0, 300), link = String(op.link || '').trim();
        if (link && !linkGut(link)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
        var von = datum(op.von), bis = datum(op.bis);
        if (von && bis && von > bis) throw F(422, 'datum', '“Until” is before “From”.');
        if (op.an && !text) throw F(422, 'leer', 'A notice without text stays invisible. Write a sentence or switch the notice off.');
        var nh = { an: !!op.an, text: text, von: von, bis: bis, link: link, linktext: zs(op.linktext).slice(0, 60), sprachen: {} };
        c.hinweis = (nh.an || text) ? nh : {};
        quittung.push({ key: 'hinweis', wo: 'All pages', was: 'Notice for guests', vorher: ha.an ? (ha.text || '') : 'off', nachher: nh.an ? text : 'off' });
      } else if (['woche', 'kopie', 'seite'].indexOf(art) >= 0 && 'seite' in op && typeof op.seite !== 'string') {
        throw unlesbar();   // api._form_pruefen
      } else if (art === 'woche') {   // wie api._op «woche» (Robert 05.12.2026): Öffnungszeiten je Wochentag, nur abweichende Tage
        var zd = zusatzDef(), ort = op.seite || zd.seite;
        if (!ort || (zd.seiten && zd.seiten.length ? zd.seiten : [zd.seite]).indexOf(ort) < 0) throw F(404, 'seite-fehlt', 'This page does not exist in this language.');
        var wo_ = Object.assign({}, wochen(c)), altW = wo_[ort], tage = {}, td = pyDict(op.tage || {});
        Object.keys(td).forEach(function (k) {
          var x = td[k];
          if (['0', '1', '2', '3', '4', '5', '6'].indexOf(k) < 0 || !x || typeof x !== 'object' || Array.isArray(x)) return;
          if (x.art === 'zu') tage[k] = { art: 'zu' };
          else if (x.art === 'zeit') tage[k] = { art: 'zeit', auf: wocheZeit(x.auf), zu: wocheZeit(x.zu, true) };
        });
        if (Object.keys(tage).length) wo_[ort] = tage; else delete wo_[ort];
        c.woche = Object.keys(wo_).length ? { seiten: wo_ } : {};
        quittung.push({ key: 'woche|' + ort, wo: name(ort), was: 'Opening hours', vorher: wocheSatz(altW) || 'daily', nachher: wocheSatz(tage) || 'daily' });
      } else if (art === 'hinweise') {   // wie api._op «hinweise»: weitere Hinweise für Gäste, jeder mit Datum von/bis
        var altL = c.hinweise || [], liste = [], eintraege = pyListe(op.liste);
        if (eintraege.length > 8) throw F(422, 'anfrage', DATEN.log_sprache === 'de' ? 'Es sind bis zu acht weitere Hinweise möglich.' : 'You can add up to eight more notices.');
        eintraege.forEach(function (x, i) {
          x = pyDict(x);
          var text = zs(x.text || '').slice(0, 300);
          if (!text) return;
          var link = String(x.link || '').trim();
          if (link && !linkGut(link)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
          var von = datumFeld(x.von, 'Notice ' + (i + 2) + ' · Show from'), bis = datumFeld(x.bis, 'Notice ' + (i + 2) + ' · Show until');
          if (von && bis && von > bis) throw F(422, 'datum', 'Notice ' + (i + 2) + ': “Until” is before “From”.');
          liste.push({ id: String(x.id || 'h' + i).slice(0, 20), an: true, text: text, von: von, bis: bis, link: link, linktext: zs(x.linktext || '').slice(0, 60) });
        });
        c.hinweise = liste;
        var fasseH = function (l) { return l.map(function (x) { return x.text; }).join(' · ') || 'nothing'; };
        quittung.push({ key: 'hinweise', wo: 'All pages', was: 'More notices', vorher: fasseH(altL), nachher: fasseH(liste) });
      } else if (art === 'kopie') {   // wie api._op «kopie»: weitere Karte (oder Abschnitt) wie diese anlegen, ändern, entfernen
        var kl = c.kopien || [], kid = String(op.id || '').slice(0, 20), altK = kl.filter(function (k) { return k.id === kid; })[0] || null;
        if (op.weg) {
          if (!altK) throw F(404, 'stelle-fehlt', 'This card does not exist any more.');
          c.kopien = kl.filter(function (k) { return k.id !== kid; });
          quittung.push({ key: schluessel('kopie', altK.seite, kid, 0), wo: name(altK.seite), was: 'New card', vorher: (altK.texte || []).join(' · '), nachher: 'removed' });
        } else {
          var bk = seite(s).bloecke.filter(function (b) { return b.h === op.h && b.n === +(op.n || 0); })[0];
          if (!bk || bk.zu || bk.fest) throw F(404, 'stelle-fehlt', 'This card is no longer on the page.');
          var texteK = pyListe(op.texte).map(function (t) { return zs(t || '').slice(0, 600); }).slice(0, 60);
          var fotosK = pyListe(op.fotos).map(function (f) { return String(f || ''); }).slice(0, 20);
          var fotoK = String(op.foto || (fotosK.length ? fotosK[0] : ''));
          if (!texteK.some(Boolean) && !fotoK) throw F(422, 'leer', 'Write at least one text for the new card.');
          var sdK = spender(), namePass = new RegExp('^(?:' + W_ + '|-){1,40}$', 'u');
          [fotoK].concat(fotosK).forEach(function (f) { if (f && (!namePass.test(f) || !hat(sdK, f))) throw F(422, 'foto', 'This photo is not known.'); });
          var neuK = { id: kid || ('k' + kennung(s + ' ' + Date.now() + ' ' + Math.random()).slice(0, 8)), seite: s, h: bk.h, n: bk.n, texte: texteK, foto: fotoK, fotos: fotosK,
            alt: zs(op.alt || '').slice(0, 200), abschnitt: !!op.abschnitt };
          c.kopien = altK ? kl.map(function (k) { return k.id === neuK.id ? neuK : k; }) : kl.concat([neuK]);
          quittung.push({ key: schluessel('kopie', s, neuK.id, 0), wo: name(s), was: op.abschnitt ? 'New section' : 'New card', vorher: ((altK || {}).texte || []).join(' · ') || 'nothing',
            nachher: texteK.filter(Boolean).join(' · ') });
        }
      } else if (art === 'seite') {
        /* wie api._op «seite»: ohne «neue_seiten» in der Beschreibung des Hauses gibt es keine neuen Seiten. TIDE hat keine (catgun.json), die Aufnahme
           (info.neue_seiten) ist false. Neue Seiten selbst (eigene Datei, Menü-Links) baut der Worker nicht nach. */
        throw F(404, 'weg-unbekannt', 'This website cannot get new pages.');
      } else if (art === 'zusatz') {   // wie api._op «zusatz»: weitere Zeiten, Telefonnummern, Adressen, Links als eigene Zeile in der Liste der Angaben
        var zd2 = zusatzDef(), ortZ = zd2.seite;
        if (!ortZ) throw F(404, 'weg-unbekannt', 'This house has no list for extra details.');
        var altZ = c.zusatz || [], listeZ = [], telPass = new RegExp('^\\+?[' + D_ + ' ]{8,20}$', 'u');
        pyListe(op.liste).slice(0, 12).forEach(function (z) {
          z = pyDict(z);
          var a_ = ['zeit', 'telefon', 'adresse', 'link'].indexOf(z.art) >= 0 ? z.art : 'zeit';
          var label = zs(z.label || '').slice(0, 40), wert = zs(z.wert || '').slice(0, 140);
          if (!wert) return;
          if (a_ === 'telefon' && !telPass.test(wert)) throw F(422, 'telefon', 'A phone number has only digits and spaces, with at most one “+” at the start.');
          var ziel = String(z.ziel || '').trim().slice(0, 300);
          if (a_ === 'link') {
            if (ziel && ziel.indexOf('http') !== 0) ziel = 'https://' + ziel;
            if (!linkGut(ziel)) throw F(422, 'link', 'A web address starts with https://');
          }
          var eZ = { seite: (zd2.seiten || []).indexOf(z.seite) >= 0 ? z.seite : ortZ, art: a_, label: label || { zeit: 'Zeiten', telefon: 'Telefon', adresse: 'Ort', link: 'Link' }[a_], wert: wert };
          if (a_ === 'link') eZ.ziel = ziel;
          listeZ.push(eZ);
        });
        c.zusatz = listeZ;
        var fasseZ = function (l) { return l.map(function (x) { return x.label + ': ' + x.wert; }).join(' · ') || 'nothing'; };
        quittung.push({ key: 'zusatz', wo: name(ortZ), was: 'Extra details', vorher: fasseZ(altZ), nachher: fasseZ(listeZ) });
      } else if (art === 'wort') {
        throw F(404, 'sprache-unbekannt', 'The house does not have this language.');
      } else if (art === 'weg') {
        var key = String(op.key || '');
        if (key === 'hinweis') { c.hinweis = kopie(live.hinweis || {}); quittung.push({ key: key, wo: 'All pages', was: 'Notice for guests', vorher: 'changed', nachher: 'as published' }); }
        else if (key.indexOf('woche|') === 0) {   // wie api._op «weg»: die Wochentage dieser Seite wie veröffentlicht
          var ortW = key.slice(6), ww = Object.assign({}, wochen(c)), stW = wochen(live);
          if (hat(stW, ortW)) ww[ortW] = stW[ortW]; else delete ww[ortW];
          c.woche = Object.keys(ww).length ? { seiten: ww } : {};
          quittung.push({ key: key, wo: name(ortW), was: 'Opening hours', vorher: 'changed', nachher: 'as published' });
        } else if (key === 'hinweise') {
          c.hinweise = kopie(live.hinweise || []);
          quittung.push({ key: key, wo: 'All pages', was: 'More notices', vorher: 'changed', nachher: 'as published' });
        } else if (key.indexOf('kopie|') === 0) {
          var tk = key.split('|'), kidW = tk.length > 2 ? tk[2] : '', altLive = (live.kopien || []).filter(function (k) { return k.id === kidW; })[0];
          c.kopien = (c.kopien || []).filter(function (k) { return k.id !== kidW; }).concat(altLive ? [kopie(altLive)] : []);
          quittung.push({ key: key, wo: 'Card', was: 'New card', vorher: 'changed', nachher: 'as published' });
        } else if (key.indexOf('seite|') === 0) {
          var tsW = key.split('|'), dateiW = tsW.length > 1 ? tsW[1] : '', altP = (live.neue_seiten || []).filter(function (p) { return p.datei === dateiW; })[0];
          c.neue_seiten = (c.neue_seiten || []).filter(function (p) { return p.datei !== dateiW; }).concat(altP ? [kopie(altP)] : []);
          if (!altP) ['texte', 'bilder', 'links', 'aus', 'seo', 'kopien'].forEach(function (k) { c[k] = (c[k] || []).filter(function (r) { return r.seite !== dateiW; }); });
          quittung.push({ key: key, wo: 'Pages', was: 'New page', vorher: 'changed', nachher: 'as published' });
        } else if (key === 'zusatz') {
          c.zusatz = kopie(live.zusatz || []);
          var ortZW = zusatzDef().seite || '';
          quittung.push({ key: key, wo: ortZW ? name(ortZW) : 'Visit', was: 'Extra details', vorher: 'changed', nachher: 'as published' });
        }
        else {
          var t = key.split('|');
          if (t.length !== 4 || ['text', 'bild', 'link', 'aus', 'seo'].indexOf(t[0]) < 0) throw F(422, 'stelle-fehlt', 'This change does not exist.');
          var fe = { text: 'texte', bild: 'bilder', link: 'links', aus: 'aus', seo: 'seo' }[t[0]], nn = parseInt(t[3], 10), alt_ = regel(live, fe, t[1], t[2], nn);
          wegR(c, fe, t[1], t[2], nn);
          if (alt_) c[fe].push(kopie(alt_));
          quittung.push({ key: key, wo: name(t[1]), was: 'Change undone', vorher: 'changed', nachher: 'as published' });
        }
      } else if (art === 'seo') {
        if (!DATEN.seiten[s]) throw F(404, 'seite-unbekannt', 'This page is not part of the website.');
        var o0 = seite(s).seo, titel = zs(klar(String(op.titel || ''))), be = zs(klar(String(op.beschreibung || '')));
        if (!titel) throw F(422, 'leer', 'Without a title, Google shows the page with its address. Please write a title.');
        if (titel.length > 120 || be.length > 320) throw F(422, 'zu-lang', 'Google cuts off texts this long. Title at most 120 characters, description at most 320.');
        if (be && !o0[2]) throw F(422, 'stelle-fehlt', 'This page has no Google description that could be changed.');
        var vs = regel(c, 'seo', s, 'kopf', 0);
        wegR(c, 'seo', s, 'kopf', 0);
        if (titel !== o0[0] || (be && be !== o0[1])) c.seo.push({ seite: s, h: 'kopf', n: 0, titel: titel, beschreibung: be !== o0[1] ? be : '', alt_titel: o0[0], alt_beschreibung: o0[1] });
        quittung.push({ key: schluessel('seo', s, 'kopf', 0), wo: name(s), was: 'Google texts', vorher: (vs || {}).titel || o0[0], nachher: titel });
      } else if (art === 'angabe') {   // wie api._op_angabe
        var a = angabeDef(op.key), neuW = zs(op.neu);
        if (!neuW && a.leer) neuW = a.wert;   // TIDE: ein nicht belegtes Feld leeren = zurück zum Platzhalter, die Zeile verschwindet wieder von der Website
        if (!neuW) throw F(422, 'leer', 'A detail without a value leaves a gap on the website.');
        neuW = uhrDe(a, neuW);
        if (neuW === a.wert && a.leer) { /* Platzhalter */ }
        else if (a.art === 'telefon' && !/^\+?[\d ]{8,20}$/.test(neuW)) throw F(422, 'angabe-telefon', 'A phone number has only digits and spaces, with at most one ‘+’ at the start.');
        else if (a.art === 'mail' && !/^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(neuW)) throw F(422, 'angabe-mail', 'An email address looks like this: name@example.com');
        if (a.art === 'link' && !/^https:\/\/[^\s"<>]+$/.test(neuW)) throw F(422, 'link', 'An address starts with https://');
        if (neuW.length > 200) throw F(422, 'zu-lang', 'This detail is too long.');
        var or = angabeOrte(c, a), jw = or[0];
        if (neuW === jw) return;
        if (!or[1].length && !or[2].length) throw F(422, 'stelle-fehlt', 'This detail is no longer on any page.');
        var ersatz = esc(neuW);
        or[1].forEach(function (y) {
          var hh = y.html, ws = uniq([jw, a.wert]);
          if (a.uhr) {
            var form = y.form !== undefined ? a.auch[y.form] : null;
            for (var i = 0; i < ws.length; i++) { var k2 = uhrErsetzen(hh, a, ws[i], neuW, form); if (k2 !== hh) { hh = k2; break; } }
          } else ws.forEach(function (w) { hh = geteiltErsetzen(hh.replace(muster(w, true), function () { return ersatz; }), w, neuW); });
          op_(c, live, { art: 'text', seite: y.seite, h: y.h, n: y.n, neu: hh }, []);
        });
        var zg = a.art === 'telefon' ? telLink(neuW, a.vorwahl) : a.art === 'mail' ? 'mailto:' + neuW : a.art === 'link' ? neuW : null;
        if (a.leer && a.link && neuW === a.wert) zg = a.link;   // TIDE: zurück zum Platzhalter, der Link zeigt wieder auf «tel:» bzw. «mailto:» wie gebaut
        if (zg) or[2].forEach(function (y) { if (zg === a.link) wegR(c, 'links', y.seite, y.h, y.n); else op_(c, live, { art: 'link', seite: y.seite, h: y.h, n: y.n, neu: zg }, []); });
        c.angaben = c.angaben || {}; c.angaben[a.key] = neuW;
        if (neuW === a.wert) delete c.angaben[a.key];
        var sz = {}; or[1].concat(or[2]).forEach(function (y) { sz[y.seite] = 1; });
        var ns = Object.keys(sz).length;
        quittung.push({ key: 'angabe|' + a.key, wo: (or[1].length === 1 ? '1 spot' : or[1].length + ' spots') + (ns === 1 ? ' on 1 page' : ' on ' + ns + ' pages'), was: a.label,
          vorher: a.leer && jw === a.wert ? '' : jw, nachher: a.leer && neuW === a.wert ? '' : neuW });
      } else throw F(400, 'anfrage', 'The tool does not know this kind of change.');
    }
    function vergleiche(a, b) {   // wie Python (seite, str(h oder b), n)
      var x = [a.seite || '', String(a.h || a.b), +(a.n || 0)], y = [b.seite || '', String(b.h || b.b), +(b.n || 0)];
      for (var i = 0; i < 3; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; }
      return 0;
    }
    function aendern(d) {
      d = d || {};
      var ops = d.ops;
      if (!Array.isArray(ops) || !ops.length || ops.length > 400) throw F(400, 'anfrage', 'What should be changed is missing.');
      var s = sp(), l = lesen(s), jetzt = l.kennung_entwurf || l.kennung_live;
      if (d.erwartet !== jetzt) throw konflikt('Someone else changed this in another window.');
      var live = schicht(s.live), c = kopie(arbeits(s)), vorher = kopie(c), quittung = [];
      ops.forEach(function (o) { op_(c, live, o || {}, quittung); });
      ['texte', 'bilder', 'links', 'aus', 'seo'].forEach(function (k) { c[k].sort(vergleiche); });
      if (kennung(c) === kennung(vorher)) return { nichts: true, meldung: 'Nothing changed, nothing saved.', stand: stand(s) };
      if (s.entwurf != null && kennung(c) === kennung(live)) { s.entwurf = null; vermerk(s, 'verworfen', d.wer); }   // wie api.aendern (bureau-F08): alles wie veröffentlicht, kein Entwurf mehr
      else { s.entwurf = c; vermerk(s, 'entwurf', d.wer, { kennung: kennung(c) }); }
      spSchreib(s);
      return { nichts: false, quittung: quittung, vorher_daten: vorher, stand: stand(s) };
    }

    // ------------------------------------------------------------------ Die Schicht über eine Seite legen (wie schicht.anwenden, _schnitte, bild_tag, hinweis_html)
    function setzeRoh(tag, n, roh) {
      var mu = new RegExp('(\\s)' + reEsc(n) + '="[^"]*"');
      if (roh == null) return tag.replace(mu, '');
      if (mu.test(tag)) return tag.replace(mu, function (m, g) { return g + n + '="' + roh + '"'; });
      var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
      return tag.slice(0, e).replace(/\s+$/, '') + ' ' + n + '="' + roh + '"' + tag.slice(e);
    }
    function attr(tag, n, wert) {
      var mu = new RegExp('(\\s)' + reEsc(n) + '(?:=(?:"[^"]*"|\'[^\']*\'|[^\\s>]+))?(?=[\\s/>])');
      if (wert == null) return tag.replace(mu, '');
      var neu = n + '="' + esc(wert, true) + '"';
      if (mu.test(tag)) return tag.replace(mu, function (m, g) { return g + neu; });
      var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
      return tag.slice(0, e).replace(/\s+$/, '') + ' ' + neu + tag.slice(e);
    }
    var HG = /background:[^;"]*url\([^)]*\)[^;"]*;?/g, HG1 = /background:[^;"]*url\([^)]*\)[^;"]*;?/, OP = /object-position:[^;"]*;?/g;
    function bildTag(tag, sp_, alt) {
      var quelle = rohAttr(sp_, 'data-src') || rohAttr(sp_, 'src') || '', satz = rohAttr(sp_, 'data-srcset') || rohAttr(sp_, 'srcset'), spaet = rohAttr(tag, 'data-src') != null;
      tag = setzeRoh(tag, spaet ? 'data-src' : 'src', quelle.trim());
      tag = setzeRoh(tag, spaet ? 'data-srcset' : 'srcset', satz ? satz.split(',').map(function (t) { return t.trim(); }).join(', ') : null);
      var w = rohAttr(sp_, 'width'), h = rohAttr(sp_, 'height');
      if (w && h) {
        tag = setzeRoh(setzeRoh(tag, 'width', w), 'height', h);
        if (spaet) tag = setzeRoh(tag, 'src', (rohAttr(tag, 'src') || '').replace(/width='\d+' height='\d+'/g, "width='" + w + "' height='" + h + "'"));
      }
      var stil = rohAttr(tag, 'style');
      if (stil != null) {
        var neu = stil.replace(HG, '').replace(OP, '').trim().replace(/;+$/, '');
        var vorab = HG1.exec(rohAttr(sp_, 'style') || '');
        if (vorab) neu = (neu ? neu + ';' : '') + vorab[0].replace(/;+$/, '');
        tag = setzeRoh(tag, 'style', neu || null);
      }
      if (alt != null) tag = attr(tag, 'alt', alt);
      return tag;
    }
    /* Hinweis für Gäste wie schicht.hinweis_html und _hinweis_zeile: Band fest oben in den Farben des Hauses (Stil aus der Aufnahme, info.hinweis_stil),
       schiebt Seite und feste Leisten nach unten. Der Kalendertag zählt nach der Uhr des Hauses (info.uhr_zeitzone, mit Sommerzeit; sonst uhr_versatz). */
    var HB_JS = 'function o(){var x=b.hidden?0:b.offsetHeight;document.body.style.paddingTop=x?x+"px":"";[].forEach.call(document.querySelectorAll("body > *, body > * > header"),function(f){if(f===b)return;var c=getComputedStyle(f);if(c.position!=="fixed")return;if(!f.hasAttribute("data-ws-hb")){if(c.top!=="0px")return;f.setAttribute("data-ws-hb","")}f.style.top=x+"px"})}document.addEventListener("DOMContentLoaded",o);addEventListener("load",o);addEventListener("resize",o);o();';
    function hinweisZeile(h) {
      if (!h || !h.an || !String(h.text || '').trim()) return '';
      var tag = function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(String(h[k] || '')) ? String(h[k]) : ''; }, von = tag('von'), bis = tag('bis'), link = String(h.link || '').trim(), knopf = '';
      if (link && linkGut(link)) knopf = ' <a href="' + esc(link, true) + '" style="color:inherit;text-decoration:underline;text-underline-offset:3px">' + esc(String(h.linktext || 'Mehr erfahren')) + '</a>';
      return '<p data-ws-hz' + (von ? ' data-von="' + von + '"' : '') + (bis ? ' data-bis="' + bis + '"' : '') + ' style="margin:0 auto;max-width:72ch">' + esc(String(h.text || '').trim()) + knopf + '</p>';
    }
    function hinweisHtml(h, mehr) {
      var zeilen = [hinweisZeile(h)].concat((mehr || []).map(hinweisZeile)).filter(Boolean);
      if (!zeilen.length) return '';
      var i = DATEN.info || {}, zone = i.uhr_zeitzone || '', datum;
      if (zone) datum = 'var teile=new Intl.DateTimeFormat("en-CA",{timeZone:' + JSON.stringify(zone).replace(/</g, '\\u003c') +
        ',year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),t={};teile.forEach(function(p){t[p.type]=p.value});var h=t.year+"-"+t.month+"-"+t.day;';
      else datum = 'var d=new Date(Date.now()+' + Math.trunc((+i.uhr_versatz || 0) * 3600000) + '),h=d.getUTCFullYear()+"-"+("0"+(d.getUTCMonth()+1)).slice(-2)+"-"+("0"+d.getUTCDate()).slice(-2);';
      var selbst = '<script>(function(b){' + datum + 'var n=0;' +
        '[].forEach.call(b.querySelectorAll("[data-ws-hz]"),function(p){var v=p.getAttribute("data-von"),e=p.getAttribute("data-bis");p.hidden=!!(v&&h<v||e&&h>e);if(!p.hidden)p.style.marginTop=n++?"6px":"0"});' +
        'b.hidden=!n;' + HB_JS + '})(document.currentScript.previousElementSibling)<\/script>';
      return '<div class="ws-hinweis" role="status" style="' + (i.hinweis_stil || '') + '">' + zeilen.join('') + '</div>' + selbst;
    }
    function leereZeilen(src) {   // TIDE 13.12.2026 (schicht._leere_zeilen): eingetragene Angaben auf kontakt.html sichtbar, Platzhalter ausgeblendet
      if (src.indexOf('data-ws-leer=') < 0) return src;
      return src.replace(/(<div\b[^>]*\sdata-ws-leer="[^"]*"[^>]*>)([\s\S]*?)<\/div>/g, function (m, tag, innen) {
        var platz = /\sdata-ws-platz="([^"]*)"/.exec(tag), dd = /<dd\b[^>]*>([\s\S]*?)<\/dd>/.exec(innen);
        var text = dd ? unesc(dd[1].replace(/<[^>]+>/g, '')).trim() : '';
        var voll = !!(platz && text && text !== unesc(platz[1]).trim());
        tag = tag.replace(/\shidden(?:="[^"]*")?(?=[\s>])/g, '');
        return (voll ? tag : tag.slice(0, -1) + ' hidden>') + innen + '</div>';
      });
    }
    /* wie schicht._kopien: die neue Karte ist der Aufbau der Vorlage-Karte mit eigenen Texten (Reihenfolge der Vorlage) und eigenen Fotos (je <img> eines),
       direkt hinter der Vorlage; mehrere hinter derselben Vorlage in der Reihenfolge der Liste */
    function kopienSchnitte(n, src, c, sd, marken, nurNeu) {
      var p = seite(n), zusammen = {}, reihe = [];
      (c.kopien || []).forEach(function (kp) {
        if (kp.seite !== n) return;
        var blk = p.bloecke.filter(function (b) { return b.h === kp.h && b.n === +(kp.n || 0); })[0];
        if (!blk) return;
        var a = blk.s, e = blk.ee, teile = [], neuT = kp.texte || [];
        p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(function (x, y) { return x.s - y.s; }).forEach(function (t, i) {
          teile.push([t.s - a, t.e - a, esc(i < neuT.length && neuT[i] != null ? String(neuT[i]) : '')]);
        });
        var fotos = (kp.fotos || []).length ? kp.fotos : (kp.foto ? [kp.foto] : []), roh = src.slice(a, e), IMG = /<img\b[^>]*>/g, m, i = 0;
        while ((m = IMG.exec(roh))) {
          var f = i < fotos.length ? fotos[i] : '';
          if (f && hat(sd, f) && sd[f]) teile.push([m.index, m.index + m[0].length, bildTag(m[0], sd[f], (i === 0 ? kp.alt : '') || unesc(rohAttr(sd[f], 'alt') || '') || null)]);
          i++;
        }
        teile.sort(function (x, y) { return y[0] - x[0]; }).forEach(function (t) { roh = roh.slice(0, t[0]) + t[2] + roh.slice(t[1]); });
        if (kp.foto || (kp.fotos || []).length) roh = roh.replace(/--lq:url\([^)]*\);?/g, '');   // die unscharfe Vorschau gehört zum Foto der Vorlage
        roh = roh.replace(/^(<[a-zA-Z][^>]*?)\s+id="[^"]*"/, '$1');   // die Sprungmarke gehört nur der Vorlage
        var neu = marken && (nurNeu == null || nurNeu[schluessel('kopie', n, kp.id, 0)]);
        roh = roh.replace(/^(<[a-zA-Z][\w-]*)/, function (x, g) { return g + ' data-ws-kopie="' + esc(String(kp.id || ''), true) + '"' + (neu ? ' data-ws-neu' : ''); });
        if (!hat(zusammen, e)) { zusammen[e] = ''; reihe.push(e); }
        zusammen[e] += roh;
      });
      return reihe.map(function (e) { return [e, e, zusammen[e]]; });
    }
    function telLinkS(wert, vorwahl) {   // wie schicht.tel_link (Zeilen der weiteren Angaben)
      var z = String(wert || '').replace(new RegExp('[^' + D_ + '+]', 'gu'), '');
      if (!z) return '';
      var vw = String(vorwahl != null ? vorwahl : (DATEN.vorwahl || ''));
      return 'tel:' + (z.charAt(0) === '+' ? z : vw && z.charAt(0) === '0' ? vw + z.slice(1) : z);
    }
    function vorwahlVon(n) { var v = null; (DATEN.angaben_def || []).forEach(function (a) { if (a.vorwahl && a.seiten && a.seiten.length && a.seiten[0] === n) v = a.vorwahl; }); return v; }
    /* wie schicht._zusatz mit _woche_heute: abweichende Wochentage («Ausser …») und weitere Angaben als eigene Zeile in der Liste der Angaben */
    function zusatzZeilen(src, c, n, marke) {
      var tage = wochen(c)[n] || {};
      if (Object.keys(tage).length && src.indexOf('data-heute') >= 0) {
        var wj = esc(JSON.stringify(tage).replace(/[\u0080-\uffff]/g, function (z) { return '\\u' + ('000' + z.charCodeAt(0).toString(16)).slice(-4); }), true);
        src = src.replace(/(<[^>]*\sdata-heute\b)/g, function (x) { return x + ' data-woche="' + wj + '"'; });
      }
      var zeilen = (c.zusatz || []).filter(function (z) { return z && z.seite === n && String(z.wert || '').trim(); }), woche = wocheSatz(tage);
      if (woche) zeilen = [{ art: 'woche', label: 'Ausser', wert: woche }].concat(zeilen);
      if (!zeilen.length) return src;
      var m = /<dl\b[^>]*\bdata-ws-angaben\b[^>]*>/.exec(src) || /<dl\b[^>]*>/.exec(src);
      if (!m) return src;
      var ende = src.indexOf('</dl>', m.index + m[0].length);
      if (ende < 0) return src;
      var vw = vorwahlVon(n);
      return src.slice(0, ende) + zeilen.map(function (z) {
        var w = esc(String(z.wert || '').trim()), tel = z.art === 'telefon' ? telLinkS(z.wert, vw) : '';
        if (tel) w = '<a href="' + esc(tel, true) + '">' + w + '</a>';
        else if (z.art === 'link' && linkGut(String(z.ziel || ''))) w = '<a href="' + esc(String(z.ziel), true) + '" target="_blank" rel="noopener">' + w + '</a>';
        return '<div data-ws-zusatz="' + esc(String(z.art || ''), true) + '"' + (marke ? ' data-ws-neu' : '') + '><dt>' + esc(String(z.label || '').trim()) + '</dt><dd>' + w + '</dd></div>';
      }).join('') + src.slice(ende);
    }
    function regelnVon(c, n) {
      var nach = function (feld, was) { var m = {}; (c[feld] || []).forEach(function (x, i) { if (x.seite === n) m[x[was] + '\u0001' + (+(x.n || 0))] = [i, x]; }); return m; };
      return { text: nach('texte', 'h'), aus: nach('aus', 'h'), bild: nach('bilder', 'b'), link: nach('links', 'h') };
    }
    function anwenden(n, c, marken, benutzt, nurNeu) {
      var p = seite(n), src = p.src;
      if (istLeer(c) && !marken) return src;
      var r = regelnVon(c, n), sd = spender(), schnitte = [], wegs = [], ersetzt = [];
      var nk = function (h, nr) { return h + '\u0001' + nr; };
      var neuMarke = function (key, rg) { return (nurNeu == null ? !!rg : !!nurNeu[key]) ? ' data-ws-neu' : ''; };
      var bn = function (art, i) { if (benutzt) benutzt[art + '|' + i] = 1; };
      p.bloecke.forEach(function (b) {
        var rg = r.aus[nk(b.h, b.n)];
        if (rg && !b.fest && !b.zu) { wegs.push([b.s, b.ee]); bn('aus', rg[0]); }
        else if (marken) schnitte.push([b.se - 1, b.se - 1, ' data-ws-blk="' + b.h + '" data-ws-bln="' + b.n + '"' + (b.zu ? ' data-ws-zu="' + b.zu + '"' : '') + (nurNeu && nurNeu[schluessel('aus', n, b.h, b.n)] ? ' data-ws-neu' : '')]);
      });
      var drin = function (s) { return wegs.some(function (w) { return w[0] <= s && s < w[1]; }); };
      p.texte.forEach(function (st) {
        if (drin(st.s)) return;
        var rg = st.zu ? null : r.text[nk(st.h, st.n)], key = schluessel('text', n, st.h, st.n), neu = null;
        if (rg) { neu = rg[1].neu || ''; bn('text', rg[0]); }
        var at = ' data-ws-e="' + st.h + '" data-ws-n="' + st.n + '"' + (st.zu ? ' data-ws-zu="' + st.zu + '"' : '') + neuMarke(key, rg);
        if (st.art === 'el') {
          if (neu != null) { ersetzt.push([st.s, st.e, schnitte.length]); schnitte.push([st.s, st.e, neu]); }
          if (marken) schnitte.push([st.ein, st.ein, at]);
        } else {
          var text = neu != null ? neu : src.slice(st.s, st.e);
          if (marken) schnitte.push([st.s, st.e, '<span' + at + ' data-ws-lauf>' + text + '</span>']);
          else if (neu != null) schnitte.push([st.s, st.e, text]);
        }
      });
      p.fotos.forEach(function (f) {
        if (drin(f.s)) return;
        var rg = f.zu ? null : r.bild[nk(f.b, f.n)], tag = src.slice(f.s, f.se), key = schluessel('bild', n, f.b, f.n);
        if (rg) {
          var x = rg[1], alt = String(x.alt || '').trim() ? x.alt : null, ziel = x.neu || f.b;
          if (ziel !== f.b && sd[ziel]) tag = bildTag(tag, sd[ziel], alt); else if (alt != null) tag = attr(tag, 'alt', alt);
          bn('bild', rg[0]);
        }
        if (marken) {
          var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
          tag = tag.slice(0, e).replace(/\s+$/, '') + ' data-ws-b="' + f.b + '" data-ws-bn="' + f.n + '"' + (f.zu ? ' data-ws-zu="' + f.zu + '"' : '') + neuMarke(key, rg) + tag.slice(e);
        }
        if (rg || marken) schnitte.push([f.s, f.se, tag]);
      });
      p.links.forEach(function (x) {
        if (drin(x.s)) return;
        var rg = x.zu ? null : r.link[nk(x.h, x.n)];
        var innen = ersetzt.filter(function (y) { return y[0] <= x.s && x.s < y[1]; })[0];
        if (innen) {   // der Link steht in einem Text, den eine Regel ganz ersetzt: sein neues Ziel kommt in den neuen Text (Abnahme 28.11.2026)
          if (rg) {
            var z0 = String(rg[1].neu || '');
            bn('link', rg[0]);
            if (linkGut(z0)) { var sn = schnitte[innen[2]]; schnitte[innen[2]] = [sn[0], sn[1], sn[2].replace('href="' + esc(x.href, true) + '"', 'href="' + esc(z0, true) + '"')]; }
          }
          return;
        }
        var marke = marken ? neuMarke(schluessel('link', n, x.h, x.n), rg) : '', tag = src.slice(x.s, x.se);
        if (rg) {
          var ziel = String(rg[1].neu || '');
          bn('link', rg[0]);
          if (linkGut(ziel)) tag = attr(tag, 'href', ziel);
        }
        if (marke) tag = tag.slice(0, -1) + marke + '>';
        if (tag !== src.slice(x.s, x.se)) schnitte.push([x.s, x.se, tag]);
      });
      wegs.forEach(function (w) { schnitte.push([w[0], w[1], '']); });
      kopienSchnitte(n, src, c, sd, marken, nurNeu).forEach(function (x) { schnitte.push(x); });
      schnitte.sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
      schnitte.forEach(function (sn) {
        var s = sn[0], e = sn[1];
        if (wegs.some(function (w) { return !(w[0] === s && w[1] === e) && ((w[0] < s && s < w[1]) || (w[0] < e && e < w[1])); })) return;
        src = src.slice(0, s) + sn[2] + src.slice(e);
      });
      src = zusatzZeilen(leereZeilen(src), c, n, !!(marken && nurNeu && Object.keys(nurNeu).length && (nurNeu.zusatz || nurNeu['woche|' + n])));
      var band = hinweisHtml(c.hinweis || {}, c.hinweise || []);   // wie schicht._band: direkt nach <body>
      if (band) {
        if (marken && nurNeu && nurNeu.hinweis) band = band.replace('<div class="ws-hinweis"', '<div class="ws-hinweis" data-ws-neu');
        src = src.replace(/<body\b[^>]*>/, function (m) { return m + band; });
      }
      (c.seo || []).forEach(function (x, i) {
        if (x.seite !== n) return;
        var neu = src, TI = /(<title\b[^>]*>)([\s\S]*?)(<\/title>)/, BE = /(<meta\b[^>]*\bname="description"[^>]*\bcontent=")([^"]*)(")/;
        if (String(x.titel || '').trim()) neu = neu.replace(TI, function (m, a, b, d) { return a + esc(x.titel) + d; });
        if (String(x.beschreibung || '').trim()) neu = neu.replace(BE, function (m, a, b, d) { return a + esc(x.beschreibung, true) + d; });
        if (TI.test(src) && (!String(x.beschreibung || '').trim() || BE.test(src))) bn('seo', i);
        src = neu;
      });
      return src;
    }
    /* Jede Seite, wie sie mit der Schicht online stehen muss, und welche Regel keinen Platz fand (wie api.soll) */
    function soll(c) {
      var aus = {}, benutzt = {}, ohne = [];
      seiten().forEach(function (n) { aus[n] = zeitenImKopf(anwenden(n, c, false, benutzt, null), c); });   // wie api._soll
      [['text', 'texte'], ['bild', 'bilder'], ['link', 'links'], ['aus', 'aus'], ['seo', 'seo']].forEach(function (af) {
        (c[af[1]] || []).forEach(function (r, i) {
          if (!benutzt[af[0] + '|' + i]) ohne.push({ art: af[0], seite: r.seite, was: r.alt || r.b || r.t || '', key: schluessel(af[0], r.seite, r.h || r.b, +(r.n || 0)) });
        });
      });
      return [aus, ohne];
    }

    // ------------------------------------------------------------------ Adressen im statischen Stand: die Website liegt in der Wurzel des Hauses (D.basis)
    function praefix(h) {   // Wege mit «/» am Anfang (z. B. /_werkzeuge/reception/chat/chat.js) bekommen das Präfix des Hauses, wie im statischen Bau
      if (!D.basis) return h;
      return h.replace(/(\s(?:src|href|poster)=")\/(?!\/)([^"]*)"/g, function (m, a, rest) { return ('/' + rest).indexOf(D.basis + '/') === 0 ? m : a + D.basis + '/' + rest + '"'; });
    }
    function normpath(p) {
      var aus = [];
      p.split('/').forEach(function (t, i) { if (t === '..') { if (aus.length > 1) aus.pop(); } else if (t !== '.' && (t !== '' || i === 0)) aus.push(t); });
      return aus.join('/') || '/';
    }
    function festeAdressen(h, basis) {   // wie api._feste_adressen
      var REL = '(?!https?:|//|/|#|data:|blob:|mailto:|tel:|javascript:|about:)';
      var fest = function (u) { return /^(https?:|\/\/|\/|#|data:|blob:)/.test(u) ? u : normpath(basis + u.split('?')[0]) + (u.indexOf('?') >= 0 ? '?' + u.split('?').slice(1).join('?') : ''); };
      h = h.replace(new RegExp('(<(?:img|script|source|video|audio|iframe|embed|track|input)\\b[^>]*?\\s(?:src|poster)=")' + REL + '([^"]+)"', 'g'), function (m, a, u) { return a + fest(u) + '"'; });
      h = h.replace(new RegExp('(<link\\b[^>]*?\\shref=")' + REL + '([^"]+)"', 'g'), function (m, a, u) { return a + fest(u) + '"'; });
      return h.replace(/(<(?:img|source|link)\b[^>]*?\s(?:srcset|imagesrcset)=")([^"]+)"/g, function (m, a, satz) {
        return a + satz.split(',').map(function (t) { var w = t.trim().split(' '); return [fest(w[0])].concat(w.slice(1)).join(' '); }).join(', ') + '"';
      });
    }
    function demoSkript() { return '<script src="' + D.absolut('/_haus/demo/demo.js') + '"><\/script>'; }
    function ruhig(t) { return t.replace(/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g, '(min-width:0)').replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g, '(max-width:0)'); }
    function vorschau(zustand, sprache, n) {
      if (['entwurf', 'stand', 'vorher', 'nachher'].indexOf(zustand) < 0) throw F(404, 'weg-unbekannt', 'This preview does not exist.');
      seite(n);
      var s = sp(), live = schicht(s.live), c = arbeits(s), nur = null;
      if (zustand === 'vorher' || zustand === 'nachher') { nur = {}; aenderungen(c, live).forEach(function (a) { nur[a.key] = 1; }); }
      var h = anwenden(n, zustand === 'stand' || zustand === 'vorher' ? live : c, true, null, nur);
      h = h.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, function (m, href) { var css = DATEN.css[href]; return css == null ? m : '<style data-ws-von="' + href.split('?')[0] + '">' + css + '</style>'; });
      h = ruhig(h);
      if ((DATEN.ohne_skripte || []).length) h = h.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, function (m, u) { return DATEN.ohne_skripte.some(function (o) { return u.indexOf(o) >= 0; }) ? '' : m; });
      var basis = D.absolut('/');
      h = festeAdressen(praefix(h), basis);
      var kopf = '<base href="' + basis + '">' + demoSkript() + DATEN.ruhig_js + (DATEN.zusatz_css ? '<style>' + DATEN.zusatz_css + '</style>' : '');
      h = h.replace(/<head\b[^>]*>/, function (m) { return m + kopf; });
      var skript = DATEN.vorschau_js.replace('<script>', '<script data-modus="' + (nur ? 'vgl' : 'an') + '">');
      return { html: h.indexOf('</body>') >= 0 ? h.replace('</body>', skript + '</body>') : h + skript, seite: n, sprache: 'de', zustand: zustand, marken: nur ? Object.keys(nur).length : null };
    }
    /* Online-Seiten: statt Dateien zu schreiben (ausgabe.schreibe) liegen sie im Demo-Cache unter ihrem Weg in der Wurzel des Hauses.
       Was der Website wie gebaut gleicht, wird dort entfernt (dann gilt die ausgelieferte Datei). Antwort: die geänderten Seiten. */
    function online() { var o = D.lies(OK); return o && typeof o === 'object' ? o : {}; }
    function schreibe(seitenNeu) {
      var o = online(), geschrieben = [], warte = [];
      Object.keys(seitenNeu).forEach(function (n) {
        var h = seitenNeu[n], k = kennung(h), war = o[n] || kennung(seite(n).src);
        if (k === war) return;
        geschrieben.push(n);
        var wege = ['/' + n].concat(n === DATEN.start ? ['/'] : []);
        if (h === seite(n).src) { delete o[n]; wege.forEach(function (w) { warte.push(D.dateiWeg(w)); }); }
        else {
          o[n] = k;
          var m = /<head\b[^>]*>/i.exec(h), roh = praefix(m ? h.slice(0, m.index + m[0].length) + demoSkript() + h.slice(m.index + m[0].length) : h);
          wege.forEach(function (w) { warte.push(D.dateiAblegen(w, new Blob([roh], { type: 'text/html; charset=utf-8' }), 'text/html; charset=utf-8')); });
        }
      });
      D.schreib(OK, o);
      return Promise.all(warte).then(function () { return geschrieben; });
    }

    // ------------------------------------------------------------------ Veröffentlichen, Verlauf, Zurückholen, Entwurf (wie api.veroeffentlichen, speicher.*)
    function veroeffentlichen(d) {
      d = d || {};
      var s = sp(), l = lesen(s);
      if (!l.offen) throw F(409, 'nichts-offen', 'Nothing changed, nothing published.');
      if (d.erwartet && d.erwartet !== l.kennung_entwurf) throw konflikt('Someone else changed the draft in another window.');
      var c = schicht(s.entwurf), so = soll(c), ohne = so[1];
      if (ohne.length) throw F(422, 'stelle-fehlt', (ohne.length === 1 ? '1 change can no longer find its spot' : ohne.length + ' changes can no longer find their spot') + ' on the website. Nothing was published.', { ohne: ohne });
      var nAend = aenderungen(c, schicht(s.live)).length, z = D.jetzt(), notiz = String(d.notiz || '').slice(0, 300);
      if (s.live != null) {
        var name_ = z.replace(/[-:]/g, '').replace('T', '-') + '-' + l.kennung_live;
        s.verlauf = s.verlauf.filter(function (v) { return v.fassung !== name_; });
        s.verlauf.unshift({ fassung: name_, abgeloest: z, wer: d.wer || '', notiz: notiz, daten: s.live });
        s.verlauf.sort(function (a, b) { return a.fassung < b.fassung ? 1 : a.fassung > b.fassung ? -1 : 0; });
      }
      s.live = s.entwurf; s.entwurf = null;
      vermerk(s, 'veroeffentlicht', d.wer, { kennung: l.kennung_entwurf, notiz: notiz });
      spSchreib(s);
      return schreibe(so[0]).then(function (geschrieben) {
        return { geschrieben: geschrieben, aenderungen: nAend, fehlt: {}, online: D.absolut('/'), stand: stand(s) };
      });
    }
    function verlauf() {
      var s = sp(), live = schicht(s.live);
      var aus = s.verlauf.map(function (v) { return { fassung: v.fassung, abgeloest: v.abgeloest, wer: v.wer, notiz: v.notiz, unterschiede: aenderungen(schicht(v.daten), live).length, ursprung: false }; });
      if (aus.length && istLeer(schicht(s.verlauf[s.verlauf.length - 1].daten))) aus[aus.length - 1].ursprung = true;
      return { verlauf: aus, protokoll: s.protokoll.slice(0, 30) };
    }
    function pruefung() {
      var s = sp(), l = lesen(s), d = kopie(DATEN.pruefung), live = schicht(s.live), c = arbeits(s);
      d.punkte.forEach(function (p) {
        if (p.id === 'speicher') p.text = 'The published version can be read' + (l.offen ? ', a draft is open.' : ', no draft is open.');
        if (p.id === 'online') { p.gut = true; p.lex = ''; p.text = seiten().length + ' files compared.'; }
        if (p.id.indexOf('platz-') === 0) {
          var ohne = soll(p.id === 'platz-entwurf' ? c : live)[1];
          p.gut = !ohne.length; p.lex = ohne.length ? 'stelle-fehlt' : '';
          p.text = !ohne.length ? 'Every change has its spot.' : ohne.length + ' without a spot: ' + ohne.slice(0, 4).map(function (o) { return o.seite + ' “' + String(o.was).slice(0, 40) + '”'; }).join('; ');
        }
        if (p.id === 'protokoll') { var pr = s.protokoll; p.text = (pr.length === 1 ? '1 entry' : pr.length + ' entries') + ', last: ' + (PROTOKOLL_WAS[pr[0].was] || pr[0].was) + ' ' + String(pr[0].zeit).replace('T', ' '); }
      });
      d.verlauf = s.verlauf.length;
      return d;
    }

    // ------------------------------------------------------------------ Eigene Fotos hochladen (wie api.hochladen): im Browser neu gesetzt als WebP in vier Grössen
    var FOTO_BREITEN = [480, 900, 1400, 2000], FOTO_MIN = 900, FOTO_MAX = 25 * 1024 * 1024;
    function bildLesen(blob) {
      if (window.createImageBitmap) return createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(blob); });
      return new Promise(function (ok, nein) { var u = URL.createObjectURL(blob), i = new Image(); i.onload = function () { ok(i); }; i.onerror = nein; i.src = u; });
    }
    function verkleinern(bild, w, h, x) {
      var hh = Math.round(h * x / w), cv = document.createElement('canvas');
      cv.width = x; cv.height = hh;
      var g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, x, hh);   // durchsichtige Flächen auf Weiss, wie der Server
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(bild, 0, 0, x, hh);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/webp', 0.82); });
    }
    function hochladen(d) {
      d = d || {};
      if (!DATEN.hochladen) throw F(404, 'weg-unbekannt', 'Upload is not switched on for this house.');
      var roh = String(d.daten || ''), blob;
      if (roh.slice(0, 100).indexOf(',') >= 0) roh = roh.slice(roh.indexOf(',') + 1);
      try {
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(roh)) throw new Error('base64');
        blob = D.dataZuBlob('data:application/octet-stream;base64,' + roh);
      } catch (e) { throw F(400, 'bild-kaputt', 'The file did not arrive completely. Please pick it again.'); }
      if (blob.size > FOTO_MAX) throw F(413, 'bild-gross', 'The photo is larger than 25 MB. Please pick a smaller version.');
      return bildLesen(blob).then(null, function () { throw F(422, 'bild-art', 'This file is not a photo. You can use JPG, PNG or WebP. Export iPhone photos (HEIC) as JPG first.'); }).then(function (bild) {
        var w = bild.width, h = bild.height;
        if (!w || !h) throw F(422, 'bild-art', 'This file is not a photo. You can use JPG, PNG or WebP. Export iPhone photos (HEIC) as JPG first.');
        if (w < FOTO_MIN) throw F(422, 'bild-klein', 'The photo is only ' + w + ' pixels wide. The website needs at least ' + FOTO_MIN + ' pixels, or it looks blurry.');
        var breiten = FOTO_BREITEN.filter(function (x) { return x <= w; });
        if (!breiten.length) breiten = [w];
        if (breiten.indexOf(w) < 0 && w < FOTO_BREITEN[FOTO_BREITEN.length - 1] && w > breiten[breiten.length - 1]) breiten.push(w);
        return D.hashBytes(blob, 12).then(function (hash) {
          var k = 'u-' + hash, o = DATEN.foto_ziel;
          return breiten.reduce(function (kette, x) {
            return kette.then(function () { return verkleinern(bild, w, h, x); }).then(function (b) { return D.dateiAblegen('/' + o + '/' + k + '-' + x + '.webp', b, b.type || 'image/webp'); });
          }, Promise.resolve()).then(function () {
            if (bild.close) try { bild.close(); } catch (e) { /* schon frei */ }
            var alt = zs(d.alt).slice(0, 400), nm = String(d.name || '').replace(/[^\w .\-äöüÄÖÜ]/g, '').slice(0, 80), e = eigene();
            e[k] = { w: w, h: h, alt: alt, breiten: breiten, name: nm, zeit: D.jetzt() };
            D.schreib(FK, e);
            return { b: k, klein: o + '/' + k + '-' + breiten[0] + '.webp', w: w, h: h, alt: alt, meldung: 'Photo added (' + w + ' × ' + h + ' pixels), in ' + breiten.length + ' sizes for the website.' };
          });
        });
      });
    }

    // ------------------------------------------------------------------ Wege (wie api.bearbeite, unterbau/serve.py, bureau/serve.py)
    function info() {
      var i = kopie(DATEN.info), wurzel = D.absolut('/');
      i.online = wurzel;   // statisch liegt die Website (Grundlage und veröffentlichter Stand) in der Wurzel des Hauses
      if (i.anleitung && i.anleitung.charAt(0) === '/') i.anleitung = D.absolut(i.anleitung);
      ['zeichen', 'tapete'].forEach(function (k) { if (i.kleid && i.kleid[k] && !/^(\/|https?:)/.test(i.kleid[k])) i.kleid[k] = wurzel + i.kleid[k]; });
      if (i.kleid && i.kleid.stil) i.kleid.stil = i.kleid.stil.map(function (u) { return u.charAt(0) === '/' ? D.absolut(u) : u; });
      return i;
    }
    function hausPruefen(h) { if (h !== DATEN.kurz) throw F(404, 'haus-unbekannt', 'There is no description for this house (“' + h + '”).'); }
    D.route('GET', /^\/api\/x\/website\/(.+)$/, mit(function (a) {
      var t = a.treffer[1].split('/'), was = t[0], h = t[1], mehr = t.slice(2);
      if (t.length < 2) throw F(404, 'weg-unbekannt', 'Unknown route.');
      hausPruefen(h);
      if (was === 'haus') return info();
      if (was === 'stand') return stand();
      if (was === 'pruefung') return pruefung();
      if (was === 'ueberblick') return ueberblick();
      var s = sp(), live = schicht(s.live), c = arbeits(s);
      if (was === 'seite' && mehr.length === 1) return verzeichnis(mehr[0], c);
      if (was === 'stelle' && mehr.length === 3) { seite(mehr[0]); return stelle(mehr[0], mehr[1], parseInt(mehr[2], 10), c, live); }
      if (was === 'foto' && mehr.length === 3) { seite(mehr[0]); return foto(mehr[0], mehr[1], parseInt(mehr[2], 10), c); }
      if (was === 'fotos') return fotos();
      if (was === 'google') return google(c);
      if (was === 'angaben') return angaben(c);
      if (was === 'block' && mehr.length === 3) { seite(mehr[0]); return block(mehr[0], mehr[1], parseInt(mehr[2], 10), c); }
      if (was === 'werte' && mehr.length === 1) { var tw = mehr[0]; try { tw = decodeURIComponent(tw); } catch (e) { /* wie urllib.parse.unquote: bleibt, wie es ist */ } return werte(c, tw.split('|').filter(Boolean)); }
      if (was === 'vorschau' && mehr.length === 3) return vorschau(mehr[0], mehr[1], mehr[2]);
      if (was === 'zahlen') return zahlen(c);
      if (was === 'bereich' && mehr.length === 1) return bereich(mehr[0], c);
      if (was === 'sprachen') return sprachenListe(c, live);
      if (was === 'verlauf') return verlauf();
      if (was === 'fassung' && mehr.length === 1) { var f = fassungLesen(s, mehr[0]); return { fassung: f.fassung, abgeloest: f.abgeloest, wer: f.wer, notiz: f.notiz, aenderungen: aenderungen(schicht(f.daten), live) }; }
      throw F(404, 'weg-unbekannt', 'Unknown route.');
    }));
    /* Online mit dem Modul im Worker (worker/src/wege/bureau.js) greifen die schreibenden Regeln hier nicht mehr (Koordinator 10.12.2026): der Worker
       legt die Änderungen des Hauses beim Publish auf die Seiten, die Menus abgelegt hat (Drei-Wege-Abgleich), diese Regel kann das nicht. Ein Aufruf auf dem
       alten Weg (/api/…) geht darum an /_werkzeuge/bureau/api/…; nur «hochladen» bleibt hier (das Foto wird im Browser verkleinert, schreibt keine Seite). */
    function imWorker() { var u = window.HAUS_UNTERBAU; return !!(u && (u.module || []).indexOf('bureau') >= 0); }
    function zumWorker(a, n) {
      return D.echtFetch(D.absolut('/_werkzeuge/bureau' + a.pfad), { method: a.methode, headers: { 'Content-Type': 'application/json' }, body: a.rumpf || undefined }).then(function (r) {
        if (r.status === 503 && r.headers.get('X-Unterbau-Nochmal') === '1' && (n || 0) < 3) return zumWorker(a, (n || 0) + 1);
        return r;
      });
    }
    function oderWorker(fn) { return function (a) { return imWorker() ? zumWorker(a) : fn(a); }; }
    /* wie api.foto_weg (Unterbau 14.12.2026): ein eigenes, hochgeladenes Foto wieder aus der Auswahl nehmen. Nur, wenn es weder im Entwurf noch auf
       der veröffentlichten Website noch in einer früheren Fassung steht (bureau-F25). Fotos der Website selbst bleiben immer. */
    function zeigtFoto(x, b) {
      if (typeof x === 'string') return x === b;
      if (Array.isArray(x)) return x.some(function (v) { return zeigtFoto(v, b); });
      if (x && typeof x === 'object') return Object.keys(x).some(function (k) { return zeigtFoto(x[k], b); });
      return false;
    }
    function fotoPruefen(d, ohneStand) {
      d = d || {};
      var b = d.b ? String(d.b) : '';
      if (!new RegExp('^u-[\\p{L}\\p{N}_-]{1,40}$', 'u').test(b) || !Object.prototype.hasOwnProperty.call(eigene(), b)) throw F(404, 'foto', 'Only your own uploaded photos can be removed.');
      if (ohneStand) return b;   // online hat der Worker mit dem aktuellen Stand geprüft; der Stand hier stammt vom Laden der Seite
      var s = sp();
      if (zeigtFoto(schicht(s.live), b) || zeigtFoto(arbeits(s), b)) throw F(422, 'foto-benutzt', 'This photo is on the website. Put another photo in its place first, then remove it.');
      if ((s.verlauf || []).some(function (v) { return zeigtFoto(v && v.daten, b); })) throw F(422, 'foto-benutzt', 'An earlier version of the website shows this photo (Earlier versions). It stays, so that version can still be restored.');
      return b;
    }
    function fotoWeg(d, ohneStand) {
      var b = fotoPruefen(d, ohneStand), e = eigene(), vorsilbe = '/' + DATEN.foto_ziel + '/' + b + '-';
      delete e[b];
      D.schreib(FK, e);
      return Promise.all(D.dateien().filter(function (p) { return p.indexOf(vorsilbe) === 0 && /\.webp$/.test(p); }).map(function (p) { return D.dateiWeg(p); }))
        .then(function () { return { ok: true, meldung: 'The photo is removed from your photos.' }; });
    }
    var postRegel = mit(function (a) {
      var t = a.treffer[1].split('/'), was = t[0];
      if (t.length < 2) throw F(404, 'weg-unbekannt', 'Unknown route.');
      hausPruefen(t[1]);
      if (was === 'aendern') return aendern(a.json);
      if (was === 'veroeffentlichen') return veroeffentlichen(a.json);
      if (was === 'hochladen') return hochladen(a.json);
      if (was === 'foto-weg') return fotoWeg(a.json);
      if (was === 'reparieren') return reparieren(a.json || {});
      throw F(404, 'weg-unbekannt', 'Unknown route.');
    });
    /* foto-weg ruft das Werkzeug unter /_werkzeuge/bureau/api/… auf. Online prüft zuerst der Worker mit dem aktuellen Stand (404 foto, 422 foto-benutzt); ist das
       Foto frei, gibt er an diese Regel ab: sie schreibt «bureau:fotos» wie beim Hochladen und hält damit im Fenster den richtigen Stand für das nächste Hochladen. */
    D.route('POST', /^\/_werkzeuge\/bureau\/api\/x\/website\/foto-weg\/([^/]+)$/, mit(function (a) { hausPruefen(a.treffer[1]); return fotoWeg(a.json, imWorker()); }));
    D.route('POST', /^\/api\/x\/website\/(.+)$/, function (a) { return imWorker() && a.treffer[1].split('/')[0] !== 'hochladen' ? zumWorker(a) : postRegel(a); });
    function reparieren(d) {
      var s = sp();
      if (d.was === 'ausgeben') return schreibe(soll(schicht(s.live))[0]).then(function (g) { return { meldung: g.length ? (g.length === 1 ? '1 page' : g.length + ' pages') + ' written again.' : 'All pages were already correct.', geschrieben: g }; });
      if (d.was === 'ohne-platz') {
        var c = arbeits(s), ohne = soll(c)[1];
        if (!ohne.length) return { meldung: 'Every change has its spot. Nothing removed.' };
        ohne.forEach(function (o) { var t = o.key.split('|'); wegR(c, { text: 'texte', bild: 'bilder', link: 'links', aus: 'aus', seo: 'seo' }[o.art], t[1], t[2], parseInt(t[3], 10)); });
        s.entwurf = c; vermerk(s, 'entwurf', d.wer, { kennung: kennung(c) }); spSchreib(s);
        return { meldung: (ohne.length === 1 ? '1 change' : ohne.length + ' changes') + ' without a spot removed from the draft. The published version stays as it is.' };
      }
      throw F(400, 'anfrage', 'This repair does not exist.');
    }
    // Speicher-Wege des Stamms für das Werkzeug «website» (Rückgängig, Verwerfen, Zurückholen)
    D.route('PUT', /^\/api\/entwurf\/([^/]+)\/website$/, oderWorker(mit(function (a) {
      hausPruefen(a.treffer[1]);
      var k = a.json || {};
      if (!('daten' in k)) throw F(400, 'anfrage-unvollstaendig', 'data is missing');
      var s = sp(), l = lesen(s), jetzt = l.kennung_entwurf || l.kennung_live;
      if (jetzt != null && k.erwartet !== jetzt) throw konflikt('Someone else changed this in another window.');
      s.entwurf = k.daten; vermerk(s, 'entwurf', k.wer, { kennung: kennung(k.daten) }); spSchreib(s);
      return lesen(s);
    })));
    D.route('DELETE', /^\/api\/entwurf\/([^/]+)\/website$/, oderWorker(mit(function (a) {
      hausPruefen(a.treffer[1]);
      var s = sp();
      s.entwurf = null; vermerk(s, 'verworfen', (a.json || {}).wer); spSchreib(s);
      return lesen(s);
    })));
    D.route('POST', /^\/api\/zurueckholen\/([^/]+)\/website$/, oderWorker(mit(function (a) {
      hausPruefen(a.treffer[1]);
      var k = a.json || {}, s = sp(), f = fassungLesen(s, k.fassung || '');
      s.entwurf = kopie(f.daten); vermerk(s, 'zurueckgeholt', k.wer, { fassung: k.fassung }); spSchreib(s);
      return lesen(s);
    })));
    /* Stand-Weg für das Control panel (bureau/serve.py _ueberblick): ohne die Daten der Seiten (kleine Datei der Aufnahme) */
    function ueberblick() {
      var s = sp(), l = lesen(s), z = zuletztVon(s), k = DATEN ? DATEN.ueberblick : KLEIN;
      return { aenderungen: l.offen ? zahlAenderungen(arbeits(s), schicht(s.live)) : 0, zuletzt: z ? { zeit: z.zeit } : null, bereiche: k.bereiche, seiten: k.seiten };
    }
    D.route('GET', /^\/_werkzeuge\/bureau\/api\/ueberblick$/, function () {
      if (!kleinLaden) kleinLaden = D.echtFetch(D.absolut('/_haus/demo/bureau-kurz.json'), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
      return kleinLaden.then(function (k) { KLEIN = k.ueberblick; if (!ZEIT) ZEIT = k.zeit; return ueberblick(); }, function (e) { kleinLaden = null; throw e; });
    });
    D.route('GET', /^\/_werkzeuge\/bureau\/api\/fehler$/, function () { return { fehler: [] }; });
  })();


  /* ---- wege/carte.js ---- */

  /* ---- Modul «carte» des Unterbaus im Browser (Werkbank-Demo 16.12.2026): gleiche Wege und Antworten wie online, Speicher der Demo ---- */
  (function () {
    var MOD = (function () {
      /* Wege des Werkzeugs «carte» (Menus & price lists) im Worker. Schnittstelle: LIES.md in diesem Ordner.
         Diese Datei schreibt nur der Werkzeug-Chat von carte (carte-F28, carte-F29, 09.12.2026).

         Gleiche Wege und Antworten wie _werkzeuge/carte/serve.py + carte.py, damit carte.js online gleich arbeitet:
           GET  status · karte?z= · grundstand?z= · verlauf?z= · version?z=&datei= · protokoll?z= · gesund · pruefung · druckdaten?z=&q= · wege · export
           POST entwurf {z, daten, was, erwartet} · verwerfen {z} · zurueckholen {z, datei, erwartet} · veroeffentlichen {z}
         Gespeichert wird nur über hilfe.H (SQLite im Durable Object), alles einer Änderung in einem H.schreiben-Zug:
           carte:stand:<karte>    veröffentlichte Karte          carte:entwurf:<karte>   Entwurf (fehlt = kein Entwurf)
           carte:grund:<karte>    Original menu (Grundstand)     carte:meta              PDF-Angaben je Karte, Hausangaben (aus dem Erststand)
           carte:verlauf:<karte>  Liste der früheren Fassungen    carte:fassung:<karte>:<datei>  Inhalt einer früheren Fassung
           carte:protokoll        wer hat wann was getan          carte:bau               letztes Veröffentlichen (für status.bau)
         Erststand: fehlt carte:stand:*, liest das Modul _werkzeuge/carte/rueckfall.json (gebaute Datei des Werkzeugs, schreibt carte.py) und legt ihn an.
         carte-F29: Name und Rolle kommen nie aus dem Browser (X-Carte-Wer/-Rolle werden nicht gelesen); wer = angemeldete Person (hilfe.wer), sie hat die Rechte der Leitung.
         carte-F28 (zu Ende, 09.12.2026): Online braucht es keinen Rechner im Haus. Das PDF setzt der Browser des Werkzeugs (carte/pdf-browser.js: dieselbe Seite
         satz/blatt.html?druck=1 wie drucke.js, geschrieben mit pdf-lib) und schickt es mit «Publish» und «Test PDF» als Datei. Die Website-Seite (restaurants.html,
         TIDE 13.12.2026) baut carte/web-bau.js, Zeile für Zeile wie web.py; der Browser schickt sie fertig mit, fehlen sie (Aufruf ohne Seiten),
         baut dieses Modul sie mit derselben Datei. Stand, PDF und die geänderten Seiten (website:true) gehen in EINEM H.schreiben-Zug, danach hilfe.veroeffentlichen.
         Gerichte überall ändern rechnet der Browser (web-bau.js) und schickt die Entwürfe als ein Speichern (POST gericht {entwuerfe}). Kein Weg gibt 501.
         Keine KI, kein fetch nach aussen, keine Schlüssel. */

      const ZIELE = ['kinilaw', 'marisma', 'arve'];   // TIDE: Karten wie carte.py (rueckfall.json › karten)
      const ROLLEN = { kueche: 'Kitchen', service: 'Service', direktion: 'Manager' };
      const RECHTE = { entwurf: ['direktion', 'kueche', 'service'], verwerfen: ['direktion', 'kueche', 'service'], probe: ['direktion', 'kueche', 'service'],
        veroeffentlichen: ['direktion'], zurueckholen: ['direktion'], einstellungen: ['direktion'], reparatur: ['direktion'] };
      const SCHRITTE = ['Checking the draft', 'Setting and printing the menu', 'Comparing PDF and data', 'Building the menu page of the website', 'Switching to the new version'];
      const VERLAUF_HOECHSTENS = 60;
      const SEITEN = ['restaurants.html'];   // wie carte/web.py SEITEN
      const GRENZE_ANFRAGE = 20 * 1024 * 1024;   // eine Anfrage mit PDF und Seiten höchstens 20 MB
      const pdfWeg = (art, z) => `/_werkzeuge/carte/_daten/${art}/${z}.pdf`;   // live | probe (Dateien des Werkzeugs im Speicher, nicht Teil der Website)
      const W = () => globalThis.CarteWeb;

      /* Uhr des Hauses: Hamburg (Europe/Berlin, mit Sommerzeit), wie carte.py _jetzt() am Rechner des Hauses */
      const ZONE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      function versatz(ms) {   // Abstand der Uhr in Hamburg zu UTC in ms (3600e3 im Winter, 7200e3 im Sommer)
        const p = {}; for (const x of ZONE.formatToParts(new Date(ms))) p[x.type] = x.value;
        return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
      }
      function ortszeit(ms = Date.now()) {
        return new Date(ms + versatz(ms)).toISOString().slice(0, -1).replace('T', ' ');   // Europe/Berlin
      }
      const jetzt = () => ortszeit().slice(0, 19);
      const standZeit = d => d ? d.gespeichert || d.veroeffentlicht || '' : '';
      function ortszeitZuMs(t) {
        const iso = t.replace(' ', 'T');
        if (/(?:Z|[+-]\d\d:\d\d)$/.test(iso)) return Date.parse(iso);
        const l = Date.parse(iso + 'Z');
        return l - versatz(l - versatz(l));
      }
      function fassungszeit(vorher) {
        const alt = ortszeitZuMs(standZeit(vorher));
        return ortszeit(Math.max(Date.now(), Number.isFinite(alt) ? alt + 1 : 0));
      }
      const zeitDatei = () => ortszeit().replace(/[-:]/g, '').replace(/[ .]/g, '-') + '-' + crypto.randomUUID();
      function sortiert(x) {
        if (Array.isArray(x)) return x.map(sortiert);
        if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = sortiert(x[k]); return o; }
        return x;
      }
      const inhalt = d => JSON.stringify(sortiert({ seiten: d ? d.seiten : null, css: d ? d.css : null }));   // carte.py _inhalt()

      function fehler(S, status, text, stichwort) { return S.fehler(status, text, stichwort); }
      function ziel(S, z) { if (!ZIELE.includes(z)) throw S.fehler(404, 'This menu does not exist.', 'TARGET'); return z; }

      async function lies(H, name) { const e = await H.eintrag(name); return e ? { d: JSON.parse(e.wert), etag: e.etag } : { d: null, etag: 0 }; }

      /* ------------------------------------------------------------------ Erststand aus rueckfall.json */
      async function rueckfallHolen(env, hilfe) {
        const weg = '/_werkzeuge/carte/rueckfall.json';
        let r;
        if ((env.QUELLE || 'assets') === 'proxy') {   // am Mac: vom Python-Server des Werkzeugs (nur lesen), wie die Weiche
          const port = (String(env.PORTS || '').split(',').map(s => s.split(':')).find(x => x[0] === 'carte') || [])[1] || '9801';
          r = await fetch(`http://127.0.0.1:${port}${weg}`);
        } else r = await env.ASSETS.fetch(new Request(hilfe.url.origin + weg));
        if (!r.ok) throw hilfe.S.fehler(500, 'The menus have not been set up online yet.', 'EMPTY');
        return r.json();
      }
      async function bereit(env, hilfe) {
        const { H, S } = hilfe;
        const stand = z => H.eintrag('carte:stand:' + z);
        const staende = await Promise.all(ZIELE.map(stand));
        const fehlt = ZIELE.filter((_, i) => !staende[i]);
        if (!fehlt.length) return;
        const rf = await rueckfallHolen(env, hilfe);
        const istKarte = k => Array.isArray(k?.seiten) && k.seiten.length > 0;
        if (fehlt.some(z => !istKarte(rf?.karten?.[z]?.stand) || !istKarte(rf?.grund?.[z])))
          throw S.fehler(503, 'The menus have not been set up online yet.', 'EMPTY');
        const m = await lies(H, 'carte:meta');
        const meta = { haus: { ...rf.status?.haus, ...m.d?.haus }, karten: { ...m.d?.karten } };
        const eintraege = [];
        for (const z of fehlt) {
          const k = rf.karten[z], info = rf.status?.karten?.find(x => x.ziel === z);
          meta.karten[z] ||= { live: !!info?.live, pdf_zeit: info?.pdf_zeit || '' };
          eintraege.push({ name: 'carte:stand:' + z, wert: JSON.stringify(k.stand), erwartet: 0 });
          if (k.entwurf && !(await H.eintrag('carte:entwurf:' + z)))
            eintraege.push({ name: 'carte:entwurf:' + z, wert: JSON.stringify(k.entwurf), erwartet: 0 });
          if (!(await H.eintrag('carte:grund:' + z)))
            eintraege.push({ name: 'carte:grund:' + z, wert: JSON.stringify(rf.grund[z]), erwartet: 0 });
        }
        eintraege.push({ name: 'carte:meta', wert: JSON.stringify(meta), erwartet: m.etag });
        const a = await H.schreiben({ wer: 'unterbau', werkzeug: 'carte', weg: 'erststand', notiz: 'rueckfall.json', eintraege }, []);
        if (!a.ok && !(await Promise.all(fehlt.map(stand))).every(Boolean))
          throw S.fehler(503, 'The menus could not be set up online. Please reload.', 'EMPTY');
      }

      /* ------------------------------------------------------------------ Lesen */
      async function karte(H, S, z) {
        ziel(S, z);
        const [rs, re] = await Promise.all([lies(H, 'carte:stand:' + z), lies(H, 'carte:entwurf:' + z)]);   // carte-F80
        const s = rs.d;
        if (!s) throw S.fehler(500, 'This menu has not been read in yet.', 'EMPTY');
        const e = re.d;
        return { stand: s, entwurf: e && inhalt(e) !== inhalt(s) ? e : null, entwurf_zeit: e ? e.gespeichert || '' : '', entwurf_wer: e ? e.wer || '' : '' };
      }
      async function bau(H) { return (await lies(H, 'carte:bau')).d || { laeuft: false, ziel: '', schritt: '', schritte: SCHRITTE, fehler: '', fertig: '', start: 0, ende: 0, bericht: {}, lauf: '', umgeschaltet: false }; }
      async function status(H) {
        /* carte-F80 (Robert 10.12.2026, Menus online erst nach 13 s voll): alle Einträge gleichzeitig lesen statt nacheinander */
        const [mRoh, bauW, ...je] = await Promise.all([lies(H, 'carte:meta'), bau(H), ...ZIELE.map(z => Promise.all(['stand', 'entwurf', 'verlauf'].map(a => lies(H, 'carte:' + a + ':' + z))))]);
        const meta = mRoh.d || { karten: {}, haus: {} }, aus = [];
        for (const [i, z] of ZIELE.entries()) {
          const s = je[i][0].d;
          if (!s) continue;
          const e = je[i][1].d, v = je[i][2].d || [], m = meta.karten[z] || {};
          aus.push({ live: !!m.live, ziel: z, name: s.name || z, unter: s.unter || '', gruppe: s.gruppe || '', art: s.art, format: s.format,
            seiten: (s.seiten || []).filter(x => !x.aus).length, entwurf: !!e && inhalt(e) !== inhalt(s), entwurf_zeit: e ? e.gespeichert || '' : '', entwurf_wer: e ? e.wer || '' : '',
            pdf_zeit: m.pdf_zeit || '', stand_zeit: s.veroeffentlicht || '', stand_wer: s.wer || '', verlauf: v.length });
        }
        return { karten: aus, bau: bauW, hinweise: {}, haus: meta.haus || {}, einstellungen: { anschluss_pdf: true, online: true }, rollen: ROLLEN, rechte: RECHTE, website: [] };
      }
      async function version(H, S, z, datei) {
        ziel(S, z);
        if (datei === 'grundstand') return (await lies(H, 'carte:grund:' + z)).d;
        if (!/^[\w.-]+\.json$/.test(datei || '') || datei.includes('..')) throw S.fehler(404, 'This version does not exist.', 'FILE');
        const d = (await lies(H, 'carte:fassung:' + z + ':' + datei)).d;
        if (!d) throw S.fehler(404, 'This version does not exist.', 'FILE');
        return d;
      }
      async function protokoll(H, z) {
        const p = (await lies(H, 'carte:protokoll')).d || [];
        return p.filter(e => !z || e.karte === z).slice(-80).reverse();
      }

      /* ------------------------------------------------------------------ Schreiben (je Änderung ein H.schreiben-Zug mit Etags) */
      function pruefe(S, d) {   // leichte Prüfung (10 ms Rechenzeit im kostenlosen Plan); die volle Prüfung der Bausteine macht carte.py beim Veröffentlichen am Rechner des Hauses
        if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.seiten) || !d.seiten.length) throw S.fehler(400, 'The menu data is not complete.', 'CHECK');
      }
      function zeile(wer, was, z, mehr = {}) { return { zeit: jetzt(), wer: wer || 'unbekannt', rolle: 'direktion', was, karte: z, ...mehr }; }
      async function protokollEintrag(H, alt, neu) {   // alt = {d, etag} von carte:protokoll; liefert den Eintrag für H.schreiben
        const p = (alt.d || []).concat(neu).slice(-500);
        return { name: 'carte:protokoll', wert: JSON.stringify(p), erwartet: alt.etag };
      }
      async function schreib(H, S, wer, weg, eintraege) {
        const a = await H.schreiben({ wer, werkzeug: 'carte', weg, notiz: '', eintraege }, []);
        if (!a.ok) throw S.fehler(409, 'Someone changed this menu in the meantime. Please reload. Your input waits in the tool, marked yellow.', 'CONFLICT');
        return a;
      }
      async function nichtBeimBau(H, S, z) {
        const b = await bau(H);
        if (b.laeuft && b.ziel === z) throw S.fehler(409, 'This menu is being published right now. When it is done, Menus loads the new menu and puts your input back, marked yellow. Then save again.', 'PUBLISHING');
      }

      function pruefeFassung(S, aktuell, erwartet) {
        if (erwartet != null && standZeit(aktuell) !== erwartet)
          throw S.fehler(409, 'Die Karte wurde inzwischen in einem anderen Fenster geändert. Laden Sie die Seite neu.', 'CONFLICT');
      }

      async function entwurf(H, S, wer, z, d, was, erwartet, mehr = []) {
        ziel(S, z); pruefe(S, d); await nichtBeimBau(H, S, z);
        const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z), alt = e.d || s.d;
        pruefeFassung(S, alt, erwartet);
        if (alt && inhalt(alt) === inhalt(d) && !mehr.length) return { ok: true, geaendert: false, zeit: alt.gespeichert || alt.veroeffentlicht || '' };
        const neu = { ...d, schema: 1, gespeichert: fassungszeit(alt), wer }; delete neu.veroeffentlicht;
        const pr = await lies(H, 'carte:protokoll');
        await schreib(H, S, wer, 'entwurf', [...mehr, { name: 'carte:entwurf:' + z, wert: JSON.stringify(neu), erwartet: e.etag }, await protokollEintrag(H, pr, [zeile(wer, 'entwurf', z, { text: String(was || '').slice(0, 200) })])]);
        return { ok: true, geaendert: true, zeit: neu.gespeichert };
      }
      /* einen Entwurf als frühere Fassung ablegen: Einträge für H.schreiben (Fassung + neue Liste) */
      async function ablegen(H, z, datei, daten, art, pdf = false) {
        const v = await lies(H, 'carte:verlauf:' + z), liste = [{ datei, art, zeit: daten.veroeffentlicht || daten.gespeichert || '', wer: daten.wer || '', pdf: !!pdf }].concat(v.d || []);
        const raus = liste.slice(VERLAUF_HOECHSTENS);
        return [{ name: 'carte:fassung:' + z + ':' + datei, wert: JSON.stringify(daten), erwartet: null },
          { name: 'carte:verlauf:' + z, wert: JSON.stringify(liste.slice(0, VERLAUF_HOECHSTENS)), erwartet: v.etag },
          ...raus.map(x => ({ name: 'carte:fassung:' + z + ':' + x.datei, wert: null, erwartet: null }))];
      }
      async function verwerfen(H, S, wer, z, erwartet) {
        ziel(S, z); await nichtBeimBau(H, S, z);
        const e = await lies(H, 'carte:entwurf:' + z);
        pruefeFassung(S, e.d || (await lies(H, 'carte:stand:' + z)).d, erwartet);
        if (!e.d) return { ok: true };
        const datei = 'verworfen-' + zeitDatei() + '.json', pr = await lies(H, 'carte:protokoll');
        await schreib(H, S, wer, 'verwerfen', [...await ablegen(H, z, datei, e.d, 'verworfen'), { name: 'carte:entwurf:' + z, wert: null, erwartet: e.etag },
          await protokollEintrag(H, pr, [zeile(wer, 'verworfen', z, { aufbewahrt: datei })])]);
        return { ok: true };
      }
      async function zurueckholen(H, S, wer, z, datei, erwartet) {
        const d = { ...(await version(H, S, z, datei)) };
        for (const x of ['veroeffentlicht', 'gespeichert', 'wer']) delete d[x];
        await nichtBeimBau(H, S, z);
        const e = (await lies(H, 'carte:entwurf:' + z)).d, s = (await lies(H, 'carte:stand:' + z)).d;
        pruefeFassung(S, e || s, erwartet);
        const mehr = e && (!s || inhalt(e) !== inhalt(s)) && inhalt(e) !== inhalt(d) ? await ablegen(H, z, 'verworfen-' + zeitDatei() + '.json', e, 'verworfen') : [];   // carte-F10: der laufende Entwurf bleibt unter «Earlier versions»
        return entwurf(H, S, wer, z, d, 'Earlier version put in the draft', standZeit(e || s), mehr);
      }
      /* ------------------------------------------------------------------ Website-Seiten, PDF, Eingaben mit Dateien (carte-F28) */
      async function arbeitsstand(H) {   // je Karte der Entwurf, sonst der Stand (wie carte.py _arbeitsstand)
        const k = {};
        const je = await Promise.all(ZIELE.map(z => Promise.all([lies(H, 'carte:stand:' + z), lies(H, 'carte:entwurf:' + z)])));   // carte-F80: gleichzeitig
        ZIELE.forEach((z, i) => { const s = je[i][0].d, e = je[i][1].d; if (s) k[z] = e && inhalt(e) !== inhalt(s) ? e : s; });
        return k;
      }
      /* Seite der Website von heute: die veröffentlichte Fassung im Speicher, sonst die gebaute Datei (wie web.py, das website/ liest) */
      async function webHeute(env, hilfe, datei) {
        const p = '/' + datei, k = await hilfe.H.dateiKopf(p);
        if (k && k.website) { const d = await hilfe.H.datei(p); if (d) return { text: new TextDecoder().decode(d.daten), etag: d.etag }; }
        let text = null;
        try { const r = await env.ASSETS.fetch(new Request(hilfe.url.origin + p)); if (r.ok) text = await r.text(); } catch (e) { text = null; }
        return { text, etag: k ? k.etag : 0 };
      }
      async function heuteAlle(env, hilfe) {
        const heute = {}, etags = {};
        const alle = await Promise.all(SEITEN.map(s => webHeute(env, hilfe, s)));   // carte-F80: gleichzeitig
        SEITEN.forEach((s, i) => { const x = alle[i]; if (x.text != null) heute[s] = x.text; etags[s] = x.etag; });
        return { heute, etags };
      }
      async function grundAlle(H) { const g = {}, je = await Promise.all(ZIELE.map(z => lies(H, 'carte:grund:' + z))); ZIELE.forEach((z, i) => { if (je[i].d) g[z] = je[i].d; }); return g; }   // carte-F80
      async function seitenBauen(env, hilfe, karten, heute) { return W().bau(karten, await grundAlle(hilfe.H), heute); }
      async function eingabe(request, S) {   // JSON oder Formular mit Dateien (PDF, Seiten)
        if (/multipart\/form-data/i.test(request.headers.get('Content-Type') || '')) {
          if (+(request.headers.get('Content-Length') || 0) > GRENZE_ANFRAGE) throw S.fehler(413, 'SIZE · Das PDF und die Seiten sind grösser als 20 MB.', 'gross');
          const f = await request.formData(), d = {};
          for (const [k, v] of f) { if (typeof v !== 'string') d[k] = v; else if (k === 'z') d[k] = v; else { try { d[k] = JSON.parse(v); } catch (e) { d[k] = v; } } }
          return d;
        }
        return S.jsonLesen(request);
      }
      async function pdfBytes(S, f) {
        if (!f || typeof f === 'string') return null;
        const b = new Uint8Array(await f.arrayBuffer());
        if (b.byteLength < 800 || b.byteLength > GRENZE_ANFRAGE || String.fromCharCode(b[0], b[1], b[2], b[3], b[4]) !== '%PDF-') throw S.fehler(400, 'PDF · Das PDF ist leer oder lässt sich nicht lesen.', 'PDF');
        return b;
      }
      const pdfZeit = () => { const j = jetzt(); return j.slice(8, 10) + '.' + j.slice(5, 7) + '.' + j.slice(0, 4) + ' ' + j.slice(11, 16); };

      async function veroeffentlichen(H, S, wer, z, d, env, hilfe) {
        ziel(S, z);
        const b0 = await bau(H);
        if (b0.laeuft) throw S.fehler(409, 'A menu is being published right now. Please wait a moment.', 'BUILD');
        const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z);
        pruefeFassung(S, e.d || s.d, d.erwartet);
        if (!e.d || inhalt(e.d) === inhalt(s.d)) return { ok: true, geaendert: false };
        pruefe(S, e.d);
        if (Array.isArray(d.mass) && d.mass.some(m => m < 60))
          throw S.fehler(409, 'Die Schrift wäre kleiner als 60 % der vorgesehenen Grösse. Kürzen Sie die Karte oder blenden Sie Einträge aus.', 'FIT');
        const pdf = await pdfBytes(S, d.pdf);
        // Website-Seiten mit der neuen Karte: vom Browser fertig geschickt (d.seiten), sonst hier mit web-bau.js gebaut
        const karten = {}; for (const x of ZIELE) { const k = x === z ? e.d : (await lies(H, 'carte:stand:' + x)).d; if (k) karten[x] = k; }
        const { heute, etags } = await heuteAlle(env, hilfe);
        let neuSeiten, webWarn = [];
        if (d.seiten && typeof d.seiten === 'object' && !Array.isArray(d.seiten)) {
          neuSeiten = {};
          for (const [datei, h] of Object.entries(d.seiten)) {
            if (!SEITEN.includes(datei) || typeof h !== 'string' || h.length > 3e6 || !/<html[\s>]/i.test(h)) throw S.fehler(400, 'WEBSITE · A website page from the tool is not readable. Nothing was changed.', 'WEBSITE');
            neuSeiten[datei] = h;
          }
          webWarn = Array.isArray(d.web_warn) ? d.web_warn.map(x => String(x).slice(0, 200)).slice(0, 20) : [];
        } else {
          try { const r = await seitenBauen(env, hilfe, karten, heute); neuSeiten = r.seiten; webWarn = r.warn; }
          catch (x) { throw S.fehler(500, 'The website page could not be built with this menu. Nothing was changed. The reason is in the log.', 'WEBSITE'); }
        }
        const geaendert = SEITEN.filter(x => neuSeiten[x] != null && neuSeiten[x] !== heute[x]);
        const lauf = Date.now().toString(16) + '-w', zeit = zeitDatei(), n = (e.d.seiten || []).filter(x => !x.aus).length;
        const neu = { ...e.d, veroeffentlicht: fassungszeit(e.d), wer }; delete neu.gespeichert;
        const roh = [], dateien = [], enc = new TextEncoder();
        for (const x of geaendert) { roh.push(enc.encode(neuSeiten[x]).buffer); dateien.push({ pfad: '/' + x, art: 'text/html; charset=utf-8', teil: roh.length - 1, erwartet: etags[x] || 0, website: true }); }
        const meta = await lies(H, 'carte:meta'), m = meta.d || { haus: {}, karten: {} };
        let altPdf = false;
        if (pdf) {
          const alt = await H.datei(pdfWeg('live', z));
          if (alt) { roh.push(alt.daten); dateien.push({ pfad: `/_werkzeuge/carte/_daten/verlauf/${z}/${zeit}.pdf`, art: 'application/pdf', teil: roh.length - 1, erwartet: null, website: false }); altPdf = true; }
          roh.push(pdf.buffer); dateien.push({ pfad: pdfWeg('live', z), art: 'application/pdf', teil: roh.length - 1, erwartet: null, website: false });
          m.karten = m.karten || {}; m.karten[z] = { live: true, pdf_zeit: pdfZeit() };
        }
        const woerter = Number.isInteger(d.woerter) ? d.woerter : 0;
        const anschluss = 'website: ' + (geaendert.join(', ') || 'no page changes');
        const hinweis = pdf ? '' : 'The new version and the website pages are set. No PDF came with it; please publish from the tool to make the PDF.';
        const bb = await lies(H, 'carte:bau'), pr = await lies(H, 'carte:protokoll');
        const fertig = { laeuft: false, ziel: z, schritt: '', schritte: SCHRITTE, fehler: hinweis, fertig: `${n} page${n === 1 ? '' : 's'}${woerter ? `, ${woerter} words checked` : ''}`, start: Date.now() / 1000, ende: Date.now() / 1000,
          bericht: { woerter, mass: Array.isArray(d.mass) ? d.mass : null, warn: Array.isArray(d.warn) ? d.warn.slice(0, 10) : [], anschluss, web_warn: webWarn }, lauf, umgeschaltet: true };
        const a = await H.schreiben({ wer, werkzeug: 'carte', weg: 'veroeffentlichen', notiz: `Menus: ${karten[z].name || z} published`, eintraege: [
          ...(s.d ? await ablegen(H, z, zeit + '.json', s.d, 'stand', altPdf) : []),
          { name: 'carte:stand:' + z, wert: JSON.stringify(neu), erwartet: s.etag }, { name: 'carte:entwurf:' + z, wert: null, erwartet: e.etag },
          { name: 'carte:bau', wert: JSON.stringify(fertig), erwartet: bb.etag },
          ...(pdf ? [{ name: 'carte:meta', wert: JSON.stringify(m), erwartet: meta.etag }] : []),
          await protokollEintrag(H, pr, [zeile(wer, 'veroeffentlicht', z, { seiten: n, woerter, voriger: s.d ? `verlauf/${z}/${zeit}.json` : '', anschluss, ...(webWarn.length ? { website_nicht_erneuert: webWarn } : {}) })])], dateien }, roh);
        if (!a.ok) throw S.fehler(a.voll ? 507 : 409, a.voll ? 'STORAGE · The storage of the house is full. Nothing was changed.' : 'Someone changed this menu or a website page in the meantime. Nothing was changed. Please reload.', a.voll ? 'voll' : 'CONFLICT');
        if (a.webstand) { try { const id = await hilfe.veroeffentlichen(a.webstand); if (id) a.ziel = id; } catch (x) { a.ziel_fehler = String(x.message || x).slice(0, 200); } }
        return { ok: true, gestartet: true, lauf, seiten_website: geaendert, webstand: a.webstand || null, ...(a.ziel_fehler ? { ziel_fehler: a.ziel_fehler } : {}) };
      }
      async function probe(H, S, wer, z, d) {
        ziel(S, z);
        const pdf = await pdfBytes(S, d.pdf);
        if (!pdf) throw S.fehler(400, 'PRINT · The test PDF is made in the browser of the tool. Please reload the page and try again.', 'PRINT');
        const art = d.art === 'stand' ? 'stand' : 'entwurf', n = Number.isInteger(d.seiten) ? d.seiten : 0, pr = await lies(H, 'carte:protokoll');
        const a = await H.schreiben({ wer, werkzeug: 'carte', weg: 'probe', notiz: '', eintraege: [await protokollEintrag(H, pr, [zeile(wer, 'probe', z, { seiten: n, art })])],
          dateien: [{ pfad: pdfWeg('probe', z), art: 'application/pdf', teil: 0, erwartet: null, website: false }] }, [pdf.buffer]);
        if (!a.ok) throw S.fehler(a.voll ? 507 : 409, a.voll ? 'STORAGE · The storage of the house is full.' : 'Please try again.', a.voll ? 'voll' : 'CONFLICT');
        return { ok: true, url: `/_werkzeuge/carte/api/pdf/datei?z=${z}&q=probe&t=${Date.now()}`, seiten: n, art, mass: Array.isArray(d.mass) ? d.mass : null, warn: Array.isArray(d.warn) ? d.warn.slice(0, 5) : [] };
      }
      async function pdfAntwort(env, hilfe, z, q) {
        const { H, S } = hilfe;
        ziel(S, z);
        let pfad;
        if (q === 'probe') pfad = pdfWeg('probe', z);
        else if (q.startsWith('verlauf:')) { const f = q.slice(8).replace(/\.json$/, ''); if (!/^[\w.-]+$/.test(f) || f.includes('..')) throw S.fehler(404, 'This PDF does not exist.', 'FILE'); pfad = `/_werkzeuge/carte/_daten/verlauf/${z}/${f}.pdf`; }
        else pfad = pdfWeg('live', z);
        const kopf = { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${z}.pdf"`, 'Cache-Control': 'no-store' };
        const d = await H.datei(pfad);
        if (d) return new Response(d.daten, { headers: kopf });
        if (q === 'live' || !q) {   // vor dem ersten Veröffentlichen online: die PDF, die das Werkzeug mitbringt
          try {
            let r;
            if ((env.QUELLE || 'assets') === 'proxy') { const port = (String(env.PORTS || '').split(',').map(x => x.split(':')).find(x => x[0] === 'carte') || [])[1] || '9801'; r = await fetch(`http://127.0.0.1:${port}/_werkzeuge/carte/api/pdf?z=${z}&q=live`); }
            else r = await env.ASSETS.fetch(new Request(hilfe.url.origin + pdfWeg('live', z)));
            if (r.ok && /pdf/.test(r.headers.get('Content-Type') || '')) return new Response(r.body, { headers: kopf });
          } catch (e) { /* keine */ }
        }
        throw S.fehler(404, q === 'probe' ? 'No test PDF printed yet.' : 'This PDF does not exist yet. It is made the first time you publish.', 'FILE');
      }
      async function gerichtAendern(H, S, wer, d) {
        const name = String(d.name || '').trim(), was = String(d.was || `Dish «${name}» changed everywhere`).slice(0, 200);
        let neue = {};
        if (d.entwuerfe && typeof d.entwuerfe === 'object') {   // im Browser gerechnet (web-bau.js), hier nur gespeichert
          for (const [z, x] of Object.entries(d.entwuerfe)) { ziel(S, z); pruefe(S, x && x.daten); neue[z] = x.daten; }
        } else {
          if (!name || !d.neu || typeof d.neu !== 'object') throw S.fehler(400, 'Please give the dish and what should change.', 'DISH');
          neue = W().G.aendern(await arbeitsstand(H), name, d.neu, d.nur, d.ohne, d.preis == null || d.preis === '' ? null : d.preis);
        }
        const eintraege = [], fertig = [];
        for (const [z, daten] of Object.entries(neue)) {
          await nichtBeimBau(H, S, z);
          const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z), alt = e.d || s.d;
          const erw = d.entwuerfe && d.entwuerfe[z] ? d.entwuerfe[z].erwartet : undefined;
          if (erw !== undefined && erw !== null && alt && (alt.gespeichert || alt.veroeffentlicht || '') !== (erw || ''))
            throw S.fehler(409, `${alt.wer || 'Someone'} changed the menu «${alt.name || z}» in the meantime. Please reload. Nothing was changed.`, 'CONFLICT');
          if (alt && inhalt(alt) === inhalt(daten)) continue;
          const neu = { ...daten, schema: 1, gespeichert: fassungszeit(alt), wer }; delete neu.veroeffentlicht;
          eintraege.push({ name: 'carte:entwurf:' + z, wert: JSON.stringify(neu), erwartet: e.etag }); fertig.push(z);
        }
        if (eintraege.length) {
          const pr = await lies(H, 'carte:protokoll');
          eintraege.push(await protokollEintrag(H, pr, fertig.map(z => zeile(wer, 'entwurf', z, { text: was }))));
          await schreib(H, S, wer, 'gericht', eintraege);
        }
        return { ok: true, karten: fertig, stellen: W().G.stellen(await arbeitsstand(H), d.neu && d.neu.name || name, null, null).n };
      }

      /* ------------------------------------------------------------------ Weiche des Moduls */
      async function weg(request, env, ctx, hilfe) {
        const { H, S, rest, url } = hilfe, m = request.method, wer = hilfe.wer || 'Team TIDE';
        const was = rest.split('/')[0], z = url.searchParams.get('z') || '';
        if (m === 'GET' || m === 'HEAD') {
          if (!['status', 'karte', 'grundstand', 'verlauf', 'version', 'protokoll', 'gesund', 'pruefung', 'druckdaten', 'wege', 'export', 'pdf', 'webseite', 'gerichte', 'stellen', 'lieferpreise'].includes(was)) return null;
          await bereit(env, hilfe);
          if (was === 'status') return S.json(await status(H));
          if (was === 'karte') return S.json(await karte(H, S, z));
          if (was === 'grundstand') { ziel(S, z); return S.json((await lies(H, 'carte:grund:' + z)).d); }
          if (was === 'verlauf') { ziel(S, z); return S.json({ liste: (await lies(H, 'carte:verlauf:' + z)).d || [] }); }
          if (was === 'version') return S.json(await version(H, S, z, url.searchParams.get('datei') || ''));
          if (was === 'protokoll') return S.json({ liste: await protokoll(H, z) });
          if (was === 'wege') return S.json({});   // online führen die Wege der Seitenleiste über die Adresse des Hauses (weg.js)
          if (was === 'pdf') return pdfAntwort(env, hilfe, z, url.searchParams.get('q') || 'live');   // auch api/pdf/datei (an weg.js vorbei, das api/pdf umschreibt)
          if (was === 'lieferpreise') return S.json({ stand: '', liste: [] });   // TIDE: kein Bestellweg und kein Lieferdienst belegt (carte.py lieferpreise())
          if (was === 'gerichte') { const [a, w] = await Promise.all([arbeitsstand(H), webHeute(env, hilfe, 'restaurants.html')]); return S.json(W().G.gerichteListe(a, w.text || '')); }   // carte-F80
          if (was === 'stellen' || was === 'webseite') {
            const k = await arbeitsstand(H);
            let seiten = null;
            try { seiten = (await seitenBauen(env, hilfe, k, (await heuteAlle(env, hilfe)).heute)).seiten; } catch (e) { seiten = null; }
            if (was === 'stellen') {
              const name = url.searchParams.get('name') || '', preis = url.searchParams.get('preis');
              if (!name.trim()) throw S.fehler(400, 'Please give the name of the dish.', 'NAME');
              return S.json(W().G.stellen(k, name, seiten || {}, preis ? preis : null));
            }
            ziel(S, z);
            const seite = url.searchParams.get('seite') || '';
            const h = seiten && SEITEN.includes(seite) ? seiten[seite] : null;
            if (!h) return new Response(null, { status: 302, headers: { Location: '/' + (/^[\w-]+\.html$/.test(seite) ? seite : ''), 'Cache-Control': 'no-store' } });
            return new Response(h.replace('<head>', '<head><base href="/">').replace('<html', '<html data-carte-entwurf="1"'), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "frame-ancestors 'self'" } });
          }
          const karten = {}; (await Promise.all(ZIELE.map(x => lies(H, 'carte:stand:' + x)))).forEach((r, i) => { karten[ZIELE[i]] = !!r.d; });   // carte-F80
          const gesund = { ok: Object.values(karten).every(Boolean), karten, werkzeug: { node: true, pdftotext: true, playwright: true, browser_pdf: true }, speicher_mb: 0, seit: 0, fehler: [], browserfehler: [], online: true, vorfuehrung: false };
          if (was === 'gesund') return S.json(gesund);
          if (was === 'pruefung') {
            const liste = [];
            for (const x of ZIELE) { const s = (await lies(H, 'carte:stand:' + x)).d, e = (await lies(H, 'carte:entwurf:' + x)).d, v = (await lies(H, 'carte:verlauf:' + x)).d || [];
              liste.push({ ziel: x, name: (s || {}).name || x, lesbar: !!s, entwurf: !!e && !!s && inhalt(e) !== inhalt(s), stand: (s || {}).veroeffentlicht || '', verlauf: v.length, grundstand: !!(await H.eintrag('carte:grund:' + x)) }); }
            let proben = 0; for (const x of ZIELE) if (await H.dateiKopf(pdfWeg('probe', x))) proben++;
            return S.json({ ...gesund, sicherungen: [], kartenliste: liste, probe_pdfs: proben, bau: await bau(H), zweit: null });
          }
          if (was === 'druckdaten') {
            const q = url.searchParams.get('q') || 'stand';
            if (q === 'entwurf') { const k = await karte(H, S, z); return S.json(k.entwurf || k.stand); }
            if (q === 'grundstand') { ziel(S, z); return S.json((await lies(H, 'carte:grund:' + z)).d); }
            if (q.startsWith('verlauf:')) return S.json(await version(H, S, z, q.slice(8)));
            return S.json((await karte(H, S, z)).stand);
          }
          if (was === 'export') {   // carte-F29: nur angemeldet (dieser Weg läuft nur in weg(), nie in oeffentlich())
            const d = { werkzeug: 'Menus & price lists · TIDE', zeit: jetzt(), karten: {} };
            for (const x of ZIELE) d.karten[x] = { stand: (await lies(H, 'carte:stand:' + x)).d, entwurf: (await lies(H, 'carte:entwurf:' + x)).d, verlauf: (await lies(H, 'carte:verlauf:' + x)).d || [] };
            d.protokoll = (await lies(H, 'carte:protokoll')).d || [];
            return S.json(d, 200, { 'Content-Disposition': `attachment; filename="karten-preise-tide-${jetzt().slice(0, 10)}.json"` });
          }
          return null;
        }
        if (m !== 'POST' || !['entwurf', 'verwerfen', 'zurueckholen', 'veroeffentlichen', 'probe', 'gericht', 'einstellungen', 'reparatur', 'beispiele-weg'].includes(was)) return null;
        await bereit(env, hilfe);
        const d = await eingabe(request, S);
        if (was === 'entwurf') return S.json(await entwurf(H, S, wer, d.z || '', d.daten, d.was || '', d.erwartet));
        if (was === 'verwerfen') return S.json(await verwerfen(H, S, wer, d.z || '', d.erwartet));
        if (was === 'zurueckholen') return S.json(await zurueckholen(H, S, wer, d.z || '', d.datei || '', d.erwartet));
        if (was === 'probe') return S.json(await probe(H, S, wer, d.z || '', d));
        if (was === 'gericht') return S.json(await gerichtAendern(H, S, wer, d));
        if (was === 'einstellungen') return S.json({ anschluss_pdf: true, online: true });   // online geht «Publish» immer auf die Website (der Schalter gilt nur am Rechner des Hauses)
        if (was === 'beispiele-weg') return S.json({ an: !!d.zurueck });
        if (was === 'reparatur') {
          const art = d.art, pr = await lies(H, 'carte:protokoll');
          let text;
          if (art === 'probe') {
            const weg_dateien = []; for (const x of ZIELE) if (await H.dateiKopf(pdfWeg('probe', x))) weg_dateien.push({ pfad: pdfWeg('probe', x), erwartet: null });
            await H.schreiben({ wer, werkzeug: 'carte', weg: 'reparatur', notiz: '', eintraege: [await protokollEintrag(H, pr, [zeile(wer, 'reparatur', '', { art })])], dateien: [], weg_dateien }, []);
            text = weg_dateien.length + ' test PDF removed.';
          } else if (art === 'sicherung') text = 'Online the storage of the house keeps every version of every menu. Nothing else to do.';
          else if (art === 'fehler') text = 'Error lists cleared.';
          else throw S.fehler(404, 'This repair does not exist.', 'ROUTE');
          return S.json({ ok: true, text });
        }
        return S.json(await veroeffentlichen(H, S, wer, d.z || '', d, env, hilfe));
      }

      /* Ohne Anmeldung: Menus hat keinen Weg für Gäste (die Website zeigt die Karte als fertige Seite). */
      async function oeffentlich(request, env, ctx, hilfe) {
        return null;
      }

      return { weg: weg };
    })();
    var V = 'modul:';
    function S_fehler(status, text, stichwort, mehr, kopf) {
      var d = { ok: false, fehler: text, stichwort: stichwort }; for (var k in mehr || {}) d[k] = mehr[k];
      var h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }; for (var k2 in kopf || {}) h[k2] = kopf[k2];
      return new Response(JSON.stringify(d), { status: status, headers: h });
    }
    function S_json(daten, status, kopf) {
      var h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }; for (var k in kopf || {}) h[k] = kopf[k];
      return new Response(typeof daten === 'string' ? daten : JSON.stringify(daten), { status: status || 200, headers: h });
    }
    var GROESSE = { json: 3 * 1024 * 1024, schreiben: 26 * 1024 * 1024, datei: 25 * 1024 * 1024, gast: 12000, anmelden: 2048, fehler: 8192, zaehlen: 300 };
    function S_jsonLesen(request) {
      var art = request.headers.get('Content-Type') || '';
      if (art && !/json/i.test(art)) return Promise.reject(S_fehler(415, 'ART · Erwartet wird JSON.', 'art'));
      return request.text().then(function (s) {
        if (!s) return {};
        var d; try { d = JSON.parse(s); } catch (e) { throw S_fehler(400, 'EINGABE · Die Anfrage ist kein lesbares JSON.', 'anfrage-unlesbar'); }
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw S_fehler(400, 'EINGABE · Erwartet wird ein Objekt.', 'anfrage-unlesbar');
        return d;
      });
    }
    function S_bildArt(b) {
      if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
      if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
      if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
      if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
      return null;
    }
    function S_sauber(t, laenge) { return String(t == null ? '' : t).normalize('NFC').replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, laenge); }
    var S = { json: S_json, fehler: S_fehler, jsonLesen: S_jsonLesen, bildArt: S_bildArt, sauber: S_sauber, GROESSE: GROESSE };
    function jetzt() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }
    var H = {
      eintrag: function (n) { var e = D.lies(V + 'e:' + n); return Promise.resolve(e === undefined ? null : e); },
      dateiKopf: function (p) { var k = D.lies(V + 'd:' + p); return Promise.resolve(k === undefined ? null : k); },
      datei: function (p) {
        var k = D.lies(V + 'd:' + p); if (k === undefined) return Promise.resolve(null);
        return D.dateiHolen(p).then(function (b) { return b ? b.arrayBuffer().then(function (a) { return { daten: a, etag: k.etag, art: k.art, groesse: k.groesse, website: k.website }; }) : null; });
      },
      schreiben: function (plan, roh) {
        roh = roh || [];
        var ein = plan.eintraege || [], dat = plan.dateien || [], weg = plan.weg_dateien || [], konflikt = [];
        var etagE = function (n) { var e = D.lies(V + 'e:' + n); return e ? e.etag : 0; };
        var etagD = function (p) { var k = D.lies(V + 'd:' + p); return k ? k.etag : 0; };
        ein.forEach(function (e) { if (e.erwartet !== undefined && e.erwartet !== null && e.erwartet !== etagE(e.name)) konflikt.push(e.name); });
        dat.forEach(function (d) { if (d.erwartet !== undefined && d.erwartet !== null && d.erwartet !== etagD(d.pfad)) konflikt.push(d.pfad); });
        weg.forEach(function (d) { if (d.erwartet !== undefined && d.erwartet !== null && d.erwartet !== etagD(d.pfad)) konflikt.push(d.pfad); });
        if (konflikt.length) return Promise.resolve({ ok: false, konflikt: konflikt });
        var aus = { ok: true, etags: {}, dateien: {}, webstand: null, geaendert_website: [] }, z = jetzt();
        ein.forEach(function (e) {
          var alt = D.lies(V + 'e:' + e.name);
          if (e.wert == null) { if (alt !== undefined) D.weg(V + 'e:' + e.name); aus.etags[e.name] = 0; return; }
          if (alt && alt.wert === e.wert) { aus.etags[e.name] = alt.etag; return; }
          var etag = (alt ? alt.etag : 0) + 1;
          D.schreib(V + 'e:' + e.name, { wert: e.wert, etag: etag, zeit: z, wer: plan.wer || '' }); aus.etags[e.name] = etag;
        });
        var warten = dat.map(function (d) {
          var b = roh[d.teil], alt = D.lies(V + 'd:' + d.pfad), etag = (alt ? alt.etag : 0) + 1;
          return D.dateiAblegen(d.pfad, new Blob([b], { type: d.art || 'application/octet-stream' }), d.art).then(function () {
            D.schreib(V + 'd:' + d.pfad, { etag: etag, art: d.art || '', groesse: b ? b.byteLength : 0, website: !!d.website, zeit: z });
            aus.dateien[d.pfad] = etag; if (d.website) aus.geaendert_website.push(d.pfad);
          });
        }).concat(weg.map(function (d) {
          var alt = D.lies(V + 'd:' + d.pfad); aus.dateien[d.pfad] = 0; if (alt === undefined) return null;
          D.weg(V + 'd:' + d.pfad); if (alt.website) aus.geaendert_website.push(d.pfad);
          return D.dateiWeg ? D.dateiWeg(d.pfad) : null;
        }));
        return Promise.all(warten).then(function () {
          if (aus.geaendert_website.length) { var n = (D.lies(V + 'webstand') || 0) + 1; D.schreib(V + 'webstand', n); aus.webstand = n; }
          return aus;
        });
      }
    };
    var ENV = { QUELLE: 'assets', ASSETS: { fetch: function (req) { var u = new URL(req.url); return D.echtFetch(D.absolut(decodeURIComponent(u.pathname)) + u.search, { cache: 'no-store' }); } } };
    var webBau = null;
    function bereit() {
      if ('carte' !== 'carte' || window.CarteWeb) return Promise.resolve();
      if (!webBau) webBau = new Promise(function (ja) { var s = document.createElement('script'); s.src = D.absolut('/_werkzeuge/carte/web-bau.js'); s.onload = s.onerror = function () { ja(); }; document.head.appendChild(s); });
      return webBau;
    }
    D.route('*', /^\/_werkzeuge\/carte\/api(?:\/(.*))?$/, function (a) {
      if (/^(fehler|fehler_leeren)$/.test(a.treffer[1] || '')) return { ok: true };
      var body = a.methode === 'GET' || a.methode === 'HEAD' ? undefined : (a.blob || a.formular || a.rumpf);
      var h = new Headers(); a.kopf.forEach(function (v, k) { if (!(a.formular && /content-type/i.test(k))) h.set(k, v); });
      var req = new Request(a.url.href, { method: a.methode, headers: h, body: body });
      var hilfe = { H: H, S: S, wer: null, pfad: a.pfad, rest: a.treffer[1] || '', werkzeug: 'carte', url: a.url, haus: D.kurz,
        veroeffentlichen: function (nr) { return Promise.resolve('demo-' + nr); },
        datei: function () { return D.echtFetch(D.absolut(a.pfad) + a.url.search); }, istWebsite: function (p) { return !/^\/(_werkzeuge|_haus|api|_unterbau)\//.test(p); } };
      return bereit().then(function () { return MOD.weg(req, ENV, {}, hilfe); }).then(function (r) {
        if (r) return r;
        return a.methode === 'GET' ? D.echtFetch(D.absolut(a.pfad) + a.url.search) : S_fehler(501, 'WEG · This step does not run in the demo.', 'weg-unbekannt');
      }, function (e) { if (e instanceof Response) return e; console.warn('[Demo] Modul carte', e); return S_fehler(500, 'DEMO · ' + String(e && e.message || e), 'demo'); });
    });
  })();


  /* ---- wege/imprimerie.js ---- */
  /* Print & feed (imprimerie): speichert Entwürfe und eigene Fotos schon selbst im Browser (localStorage «ds-<haus>-…», IndexedDB «ds-<haus>-fotos»).
     Einziger Server-Weg ist api/vorschau (Vorschaubilder der Galerie ablegen). Lesen: die ausgelieferte Liste; Ablegen: 404, dann schickt
     Print & feed keine weiteren und setzt die Karten im Browser (vorschaubild.js). */
  D.route('POST', /^\/_werkzeuge\/imprimerie\/api\/vorschau$/, function () { return D.fehler(404, 'weg', 'ROUTE · Unknown request.'); });


  /* ---- wege/livre.js ---- */
  /* «Logo & Farben» (livre), livre-F62: api/stand und api/bild wie livre.py, gerechnet im Browser. Originale lägen beim Haus unter
     /_werkzeuge/livre/originale/ (hinter der Anmeldung; worker/werkzeuge/originale-vorbereiten.mjs, Liste index.json {foto: datei}).
     TIDE (13.12.2026): Gibt es die Liste nicht, gilt sie als leer, wie livre.py ohne Ordner _quelle/instagram/bilder: stand meldet jedes Foto unter
     ohne_original, bild liefert die grösste Fassung der Website («website-size-print»). Vorher antworteten beide Wege dann 404.
     Der Rest (ZIP, Farben, Zeichen, Stilguide) entsteht ohnehin im Browser. */
  (function () {
    var ORIG = '/_werkzeuge/livre/originale/', PAPIER = '#f7eee0';   // PAPIER wie livre.py (247, 238, 224), TIDE Kalk
    /* Vorsilbe der Dateinamen wie livre.py SCHLUESSEL: aus der Hausdatei haus-livre.js (window.LI_HAUS.datei) */
    var schluessel = function () { return (window.LI_HAUS && window.LI_HAUS.datei) || 'tide'; };
    var FORMATE = { instagram: [1080, 1350], story: [1080, 1920], web: [2000, null], druck: [null, null] };
    var liste = null;
    var holen = function (rel) { return D.echtFetch(D.absolut(rel), { cache: 'no-store', credentials: 'same-origin' }); };
    function originale() {
      if (!liste) {
        liste = holen(ORIG + 'index.json').then(function (r) { return r.ok ? r.json() : (r.status === 404 ? {} : null); }, function () { return null; })
          .then(function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : null; }, function () { return null; });
        liste.then(function (x) { if (!x) liste = null; });
      }
      return liste.then(function (x) { return x || {}; });
    }
    function fundus() {
      return holen('/_werkzeuge/fundus/stand.json').then(function (r) { return r.ok ? r.json() : null; }, function () { return null; }).then(function (d) {
        if (d) return d;
        return holen('/_werkzeuge/fundus/fundus.json').then(function (r) { if (!r.ok) throw D.fehler(503, 'fundus', 'FUNDUS · The brand store is missing.'); return r.json(); });
      });
    }
    var fotos = function (d) { return (d.fotos || []).filter(function (f) { return !f.aus; }); };
    /* zahl_dateien() in livre.py: je Zeichen schwarz und weiss als SVG und PNG, Tapete zweimal als SVG und PNG, Farben CSS/JSON/ASE, je Schrift eine Datei, README/LICENCE/OFL */
    function zahlDateien(d) {
      var zeichen = (d.elemente || []).filter(function (e) { return !e.aus && e.art === 'zeichen'; }).length;
      var schriften = (d.schriften || []).filter(function (x) { return !x.aus; }).length;
      return zeichen * 2 * 2 + 2 * 2 + 3 + schriften + 3;
    }
    D.route('GET', /^\/(_werkzeuge\/livre|marke)\/api\/stand$/, function () {
      return originale().then(function (o) {
        return fundus().then(function (d) {
          var f = fotos(d);
          return {
            fotos: f.length, haus: f.filter(function (x) { return x.herkunft !== 'hochgeladen'; }).length, hochgeladen: f.filter(function (x) { return x.herkunft === 'hochgeladen'; }).length,
            farben: (d.farben || []).filter(function (x) { return !x.aus; }).length, schriften: (d.schriften || []).filter(function (x) { return !x.aus; }).length,
            dateien: zahlDateien(d), kennung: d.kennung || '', datum: D.heute().split('-').reverse().join('.'),
            ohne_original: f.filter(function (x) { return !o[x.id]; }).map(function (x) { return x.id; })
          };
        });
      });
    });
    /* JPEG aus dem Canvas trägt keine Auflösung: für «Print» 300 dpi in den JFIF-Kopf schreiben (wie livre.py dpi=(300, 300)) */
    function mitDpi(blob) {
      return blob.arrayBuffer().then(function (buf) {
        var b = new Uint8Array(buf);
        if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46) { b[13] = 1; b[14] = 1; b[15] = 44; b[16] = 1; b[17] = 44; }
        return new Blob([b], { type: 'image/jpeg' });
      });
    }
    D.route('GET', /^\/(_werkzeuge\/livre|marke)\/api\/bild$/, function (a) {
      return originale().then(function (o) {
        var k = a.suche.get('k') || '', g = a.suche.get('f') || 'web';
        if (!FORMATE[g]) throw D.fehler(400, 'format', 'FORMAT · Unknown size.');
        var x = parseFloat(a.suche.get('x')), y = parseFloat(a.suche.get('y'));
        if (isNaN(x)) x = 0.5;
        if (isNaN(y)) y = 0.5;
        x = Math.min(1, Math.max(0, x)); y = Math.min(1, Math.max(0, y));
        return fundus().then(function (d) {
          var f = fotos(d).filter(function (z) { return z.id === k; })[0];
          if (!f) throw D.fehler(400, 'bild', 'BILD · This photo does not exist.');
          var mitOrig = !!o[k] && /^[A-Za-z0-9._-]+$/.test(o[k]);
          var web = f.gross || f.klein || '';
          var quelle = mitOrig ? ORIG + o[k] : /^\/assets\//.test(web) ? web : /^dateien\/[A-Za-z0-9._-]+$/.test(web) ? '/_werkzeuge/fundus/' + web : '';
          if (!quelle) throw D.fehler(400, 'quelle', 'QUELLE · The photo is not on the website.');
          return holen(quelle).then(function (r) {
            if (!r.ok) throw D.fehler(400, 'quelle', mitOrig ? 'QUELLE · Das Original ist gerade nicht erreichbar.' : 'QUELLE · The photo is not on the website.');
            return r.blob();
          }).then(function (b) {
            return createImageBitmap(b, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(b); });
          }).then(function (bild) {
            var w = bild.width, h = bild.height, sx = 0, sy = 0, sw = w, sh = h, W = w, H = h, guete = 0.9, name = schluessel() + '-' + k, klein = false;
            if (g === 'web') { var s = Math.min(1, 2000 / Math.max(w, h)); W = Math.round(w * s); H = Math.round(h * s); guete = 0.86; }
            else if (g === 'druck') guete = 0.95;
            else {
              W = FORMATE[g][0]; H = FORMATE[g][1];
              if (w / h > W / H) { sw = Math.round(h * W / H); sx = Math.round((w - sw) * x); } else { sh = Math.round(w * H / W); sy = Math.round((h - sh) * y); }
              klein = sw < W;
            }
            var c = document.createElement('canvas'); c.width = W; c.height = H;
            var cx = c.getContext('2d'); cx.fillStyle = PAPIER; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high'; cx.drawImage(bild, sx, sy, sw, sh, 0, 0, W, H);
            if (bild.close) bild.close();
            var datei = g === 'druck' ? name + '-' + (mitOrig ? '' : 'website-size-') + 'print-' + W + 'x' + H + '.jpg'
              : g === 'web' ? name + '-web-' + W + 'x' + H + '.jpg' : name + '-' + g + '-' + W + 'x' + H + (klein ? '-upscaled' : '') + '.jpg';
            return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', guete); }).then(function (jpg) {
              c.width = c.height = 0;
              if (!jpg) throw D.fehler(500, 'bild', 'BILD · Das Foto liess sich in diesem Browser nicht erstellen.');
              return g === 'druck' ? mitDpi(jpg) : jpg;
            }).then(function (jpg) {
              return new Response(jpg, { status: 200, headers: { 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="' + datei + '"' } });
            });
          });
        });
      });
    });
  })();


  /* ---- wege/markenbuch-editor.js ---- */
  /* «Ihr Markenbuch» (markenbuch-editor) und Markenfundus (fundus): Nachbau von markenbuch-editor/markenbuch.py und server.py im Browser.
     Zustand wie _daten/markenbuch.json: { entwurf, stand, verlauf (≤ 80), protokoll (≤ 400), online }; Ursprung = ausgelieferte fundus/fundus.json.
     Entwurf und Stand liegen im Demo-Speicher (localStorage «markenbuch:zustand»), die Daten der Verlauf-Einträge als Dateien im Demo-Cache
     (je Fassung 37 KB, 80 Fassungen sprengten sonst den localStorage, den alle Werkzeuge teilen). Hochgeladene Fotos und Schriften liegen unter
     /_werkzeuge/fundus/dateien/<name>, wo der Server sie ausliefert; fetch und der Service Worker holen sie von dort.
     Eine Kennung für alles (D.kennung, 12 Zeichen) statt sha1: lage(), stand.json und entwurf.json rechnen sie gleich, die Werkzeuge vergleichen sie nur.
     Meldungen im Wortlaut von markenbuch.py. Nicht nachgebaut: Grenzen je Minute (429), Sicherung .gut, Fehlerbuch (00-allgemein.js). */
  (function () {
    var API = '/_werkzeuge/markenbuch-editor/api/';
    var DATEIEN = '/_werkzeuge/fundus/dateien/';
    var FASSUNG = '/_werkzeuge/markenbuch-editor/_demo/fassung/';
    var WER = '';
    var HOECHSTENS = { farben: 240, welten: 40, schriften: 30, fotos: 400, texte: 200, elemente: 200 };
    var VERLAUF_MAX = 80, FOTO_MAX = 25 * 1024 * 1024, FOTO_MIN_PX = 900, SCHRIFT_MAX = 6 * 1024 * 1024;
    var LISTEN = ['farben', 'welten', 'schriften', 'elemente', 'fotos', 'texte', 'rollen'];

    function Fehler(status, stichwort, text) { this.status = status; this.stichwort = stichwort; this.text = text; }
    function wirf(status, stichwort, text) { throw new Fehler(status, stichwort, text); }
    function antwortFehler(e) {
      if (e instanceof Fehler) return D.antwort({ fehler: e.text, stichwort: e.stichwort }, e.status);
      console.warn('[Demo] markenbuch-editor', e);
      return D.antwort({ fehler: 'SERVER · ' + (e && e.name || 'Error'), stichwort: 'server' }, 500);
    }
    // ein Schreibweg nach dem anderen (wie _SCHLOSS im Server)
    var kette = Promise.resolve();
    function nacheinander(fn) { var p = kette.then(fn, fn); kette = p.then(function () {}, function () {}); return p; }

    // ------------------------------------------------------------ Ursprung und Kennung
    var urCache = null;
    function ursprung() {
      if (!urCache) urCache = D.stand('/_werkzeuge/fundus/fundus.json').then(function (d) {
        if (!d || typeof d !== 'object') throw new Error('Form');
        return d;
      }, function (e) { urCache = null; throw e; });
      return urCache.then(D.kopie, function () { wirf(503, 'fundus-quelle', 'FUNDUS · Die Markensammlung (fundus/fundus.json) lässt sich nicht lesen.'); });
    }
    function fingerabdruck(d) {
      var x = {};
      Object.keys(d).forEach(function (k) { if (k !== 'kennung' && k !== 'gebaut' && k !== 'veroeffentlicht') x[k] = d[k]; });
      return D.kennung(x, 12);
    }
    function mitKennung(f) { f = D.kopie(f); f.kennung = fingerabdruck(f); return f; }
    function ohneKennung(f) { var o = D.kopie(f); delete o.kennung; return o; }
    function gleich(a, b) { return JSON.stringify(D.sortiert(a)) === JSON.stringify(D.sortiert(b)); }

    // ------------------------------------------------------------ Prüfen und Reinigen (pruefe() in markenbuch.py)
    var STEUER = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f​-‏‪-‮⁦-⁩]/g;
    var KENNUNG = /^[a-z0-9][a-z0-9-]{0,47}$/;
    var HEX = /^#[0-9a-f]{6}$/;
    var LEER = /^[\s\u0085]+|[\s\u0085]+$/g;
    function zeichen(s) { return Array.from(s).length; }
    function ja(x) { return Array.isArray(x) ? x.length > 0 : (x && typeof x === 'object') ? Object.keys(x).length > 0 : !!x; }
    function text(x, feld, hoechstens, leerOk, mehrzeilig) {
      if (x === null || x === undefined) x = '';
      if (typeof x !== 'string') wirf(400, 'eingabe', 'EINGABE · «' + feld + '» ist kein Text.');
      var s = x.replace(/\r\n/g, '\n').replace(STEUER, '');
      if (!mehrzeilig) s = s.replace(/[\s\u0085]+/g, ' ');
      s = s.replace(LEER, '');
      if (!s && !leerOk) wirf(400, 'leer', 'LEER · «' + feld + '» ist leer. Bitte schreiben Sie mindestens ein Zeichen.');
      var n = zeichen(s);
      if (n > hoechstens) wirf(400, 'zu-lang', 'ZU LANG · «' + feld + '» hat ' + n + ' Zeichen. Höchstens ' + hoechstens + ' gehen.');
      return s;
    }
    function kennung(x, feld) {
      if (typeof x !== 'string' || !KENNUNG.test(x)) wirf(400, 'eingabe', 'EINGABE · Ein Eintrag «' + feld + '» hat keine gültige Kennung.');
      return x;
    }
    function dateiDa(z, p) { return typeof p === 'string' && /^dateien\/[0-9a-f]{20}(-k)?\.(webp|woff2|woff|ttf|otf)$/.test(p) && z.dateien.indexOf(p) >= 0; }
    function eintrag(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
    function str(x) { return x === null || x === undefined ? '' : String(x); }
    function pyName(x) { return x === undefined || x === null ? 'None' : String(x); }

    function pruefe(d, u, z) {
      if (!d || typeof d !== 'object' || Array.isArray(d)) wirf(400, 'eingabe', 'EINGABE · Die Anfrage enthält keine Markendaten.');
      var U = {};
      ['farben', 'welten', 'schriften', 'elemente', 'fotos', 'texte'].forEach(function (k) { U[k] = {}; (u[k] || []).forEach(function (x) { U[k][x.id] = x; }); });
      var aus = { format: u.format, haus: u.haus, ort: u.ort };
      LISTEN.forEach(function (k) {
        if (!Array.isArray(d[k])) wirf(400, 'eingabe', 'EINGABE · Die Liste «' + k + '» fehlt.');
        if (HOECHSTENS[k] && d[k].length > HOECHSTENS[k]) wirf(400, 'zu-viele', 'ZU VIELE · Höchstens ' + HOECHSTENS[k] + ' Einträge in «' + k + '».');
      });
      function eindeutig(liste, was) {
        var ids = liste.map(function (x) { return x.id; }), s = {};
        ids.forEach(function (i) { s[i] = 1; });
        if (Object.keys(s).length !== ids.length) wirf(400, 'doppelt', 'DOPPELT · Zwei Einträge in «' + was + '» haben dieselbe Kennung.');
        return s;
      }
      var farben = d.farben.map(function (f) {
        if (!f || typeof f !== 'object' || Array.isArray(f)) wirf(400, 'eingabe', 'EINGABE · Eine Farbe ist kein gültiger Eintrag.');
        var w = str(f.wert || '').replace(LEER, '').toLowerCase();
        if (!HEX.test(w)) wirf(400, 'farbe', 'FARBE · «' + (w || 'leer') + '» ist kein Farbwert. Schreiben Sie ihn als HEX, etwa #40391a.');
        var fid = kennung(f.id, 'Farbe'), o = U.farben[fid] || {};
        var name = text(f.name, 'Name der Farbe', 80), welt = kennung(f.welt || 'eigene', 'Palette');
        var quelle = o.quelle || text(f.quelle, 'Quelle', 200, true) || 'Ihr Markenbuch';
        return { id: fid, name: name, wert: w, welt: welt, quelle: quelle, notiz: text(f.notiz, 'Notiz', 400, true), aus: ja(f.aus) };
      });
      var fids = eindeutig(farben, 'colours');
      var welten = d.welten.map(function (w0) {
        var w = eintrag(w0), wid = kennung(w.id, 'Palette'), o = U.welten[wid] || {};
        var liste = (Array.isArray(w.farben) ? w.farben : []).filter(function (x) { return typeof x === 'string'; });
        if (liste.some(function (x) { return !fids[x]; })) wirf(400, 'farbe-fehlt', 'FARBE FEHLT · Die Palette «' + pyName(w.name) + '» nennt eine Farbe, die es nicht gibt.');
        var name = text(w.name, 'Name der Palette', 80), satz = text(w.satz, 'Satz der Palette', 400, true);
        return { id: wid, name: name, satz: satz, farben: liste.filter(function (x, i) { return liste.indexOf(x) === i; }), quelle: o.quelle || 'Ihr Markenbuch', aus: ja(w.aus) };
      });
      eindeutig(welten, 'palettes');
      var schriften = d.schriften.map(function (s0) {
        var s = eintrag(s0), sid = kennung(s.id, 'Schrift'), o = U.schriften[sid];
        var datei = o ? o.datei : s.datei;
        if (!o && !dateiDa(z, datei)) wirf(400, 'schrift', 'SCHRIFT · Die Datei einer neuen Schrift fehlt. Bitte laden Sie die Schrift noch einmal hoch.');
        var schnitte = o ? o.schnitte : ((Array.isArray(s.schnitte) && s.schnitte.length ? s.schnitte : [400]).filter(function (x) { return Number.isInteger(x) && x >= 100 && x <= 900; }).slice(0, 9));
        if (!schnitte.length) schnitte = [400];
        var erlaubt = (Array.isArray(s.erlaubt) && s.erlaubt.length ? s.erlaubt : schnitte).filter(function (x) { return schnitte.indexOf(x) >= 0; });
        if (!erlaubt.length) erlaubt = schnitte.slice(0, 1);
        var name = text(s.name, 'Name der Schrift', 60);
        var probe = text(s.probe, 'Probe', 200, true) || (o || {}).probe || '';
        var wo = text(s.wo, 'Einsatz', 200, true);
        return { id: sid, name: name, datei: datei, familie: o ? o.familie : 'Own ' + sid, schnitte: schnitte, erlaubt: erlaubt,
          rolle: o ? o.rolle : '', probe: probe, wo: wo, quelle: o ? o.quelle : 'In «Ihr Markenbuch» hochgeladen', aus: ja(s.aus) };
      });
      var sids = eindeutig(schriften, 'fonts');
      var rollen = (u.rollen || []).map(function (r) {
        var neu = d.rollen.filter(function (x) { return x && typeof x === 'object' && x.id === r.id; })[0] || r;
        return { id: r.id, name: r.name, schrift: sids[neu.schrift] ? neu.schrift : r.schrift };
      });
      var elemente = d.elemente.map(function (e0) {
        var e = eintrag(e0), eid = kennung(e.id, 'Element'), o = U.elemente[eid];
        if (eid === 'sticker-siargao') return null;   // aus dem TIDE-Fundus entfernt (markenbuch.py)
        if (!o) wirf(400, 'element', 'ELEMENT · Die Datei eines neuen Elements fehlt. Bitte fügen Sie es noch einmal hinzu.');
        var teile = (o.teile || []).map(function (t0) {
          var t = (Array.isArray(e.teile) ? e.teile : []).filter(function (x) { return x && typeof x === 'object' && x.id === t0.id; })[0] || t0;
          var fa = fids[t.farbe] ? t.farbe : t0.farbe, tw = str(t.wert || '').toLowerCase();
          var teil = { id: t0.id, name: t0.name, farbe: fa };
          if (HEX.test(tw)) teil.wert = tw;
          return teil;
        });
        var n = D.kopie(o);
        n.name = text(e.name, 'Name des Elements', 80); n.teile = teile; n.aus = ja(e.aus);
        return n;
      });
      elemente = elemente.filter(function (x) { return x !== null; });
      eindeutig(elemente, 'elements');
      var fotos = d.fotos.map(function (f0) {
        var f = eintrag(f0), fid = kennung(f.id, 'Foto'), o = U.fotos[fid], neu;
        if (o) neu = D.kopie(o);
        else {
          if (!(dateiDa(z, f.klein) && dateiDa(z, f.gross))) wirf(400, 'bild', 'FOTO · Ein neues Foto kam nicht ganz an. Bitte wählen Sie es noch einmal.');
          neu = { id: fid, klein: f.klein, gross: f.gross, w: parseInt(f.w || 0, 10) || 0, h: parseInt(f.h || 0, 10) || 0, quelle: 'In «Ihr Markenbuch» hochgeladen', herkunft: 'hochgeladen' };
        }
        neu.titel = text(f.titel, 'Titel des Fotos', 200, true);
        neu.aus = ja(f.aus);
        return neu;
      });
      eindeutig(fotos, 'photos');
      var texte = d.texte.map(function (t0) {
        var t = eintrag(t0), tid = kennung(t.id, 'Satz'), o = U.texte[tid] || {};
        var titel = text(t.titel, 'Titel des Satzes', 80);
        return { id: tid, titel: titel, text: text(t.text, 'Satz', 5000, ja(t.aus), true), quelle: o.quelle || 'Ihr Markenbuch', aus: ja(t.aus) };
      });
      eindeutig(texte, 'lines');
      aus.farben = farben; aus.welten = welten; aus.schriften = schriften; aus.rollen = rollen; aus.elemente = elemente; aus.fotos = fotos; aus.texte = texte;
      return aus;
    }

    // ------------------------------------------------------------ Speicher
    function lade() {
      var z = D.lies('markenbuch:zustand');
      if (!z || typeof z !== 'object' || !Array.isArray(z.verlauf)) z = { entwurf: null, stand: null, verlauf: [], protokoll: [], online: [], dateien: [] };
      z.online = z.online || []; z.dateien = z.dateien || []; z.protokoll = z.protokoll || [];
      return z;
    }
    function schreib(z) { D.schreib('markenbuch:zustand', z); }
    function jetzt() { return D.jetzt(); }
    function protokoll(z, was) { z.protokoll = z.protokoll.concat([{ zeit: jetzt(), wer: WER, was: was }]).slice(-400); }
    /* Verlauf: Kopf im Zustand, die Daten als Datei im Demo-Cache (Name = Kennung der Daten, gleiche Daten teilen sich eine Datei) */
    function verlauf(z, art, daten, notiz, zahl) {
      var fp = fingerabdruck(daten);
      z.verlauf = z.verlauf.concat([{ zeit: jetzt(), art: art, notiz: String(notiz || '').slice(0, 200), zahl: zahl || 0, fp: fp }]);
      var raus = z.verlauf.length > VERLAUF_MAX ? z.verlauf.slice(0, z.verlauf.length - VERLAUF_MAX) : [];
      z.verlauf = z.verlauf.slice(-VERLAUF_MAX);
      var bleibt = {}; z.verlauf.forEach(function (v) { bleibt[v.fp] = 1; });
      raus.forEach(function (v) { if (!bleibt[v.fp]) D.dateiWeg(FASSUNG + v.fp + '.json'); });
      return D.dateiAblegen(FASSUNG + fp + '.json', new Blob([JSON.stringify(daten)], { type: 'application/json' }), 'application/json');
    }
    function fassungLesen(v) {
      return D.dateiHolen(FASSUNG + v.fp + '.json').then(function (b) { return b ? b.text().then(JSON.parse) : null; });
    }

    // Frühere Stände können den aus dem TIDE-Fundus entfernten Sticker noch enthalten (_neue() in markenbuch.py)
    function ohneAlt(f) {
      if (!f || typeof f !== 'object') return f;
      f = D.kopie(f);
      f.elemente = (Array.isArray(f.elemente) ? f.elemente : []).filter(function (e) { return !(e && typeof e === 'object' && e.id === 'sticker-siargao'); });
      return f;
    }
    function lage(z, u) {
      var stand = z.stand !== null && z.stand !== undefined ? ohneAlt(z.stand) : u;
      var entwurf = z.entwurf !== undefined && z.entwurf !== null ? ohneAlt(z.entwurf) : null;
      var zuletzt = null;
      for (var i = z.verlauf.length - 1; i >= 0; i--) if (z.verlauf[i].art === 'veroeffentlicht') { var v = z.verlauf[i]; zuletzt = { zeit: v.zeit, art: v.art, notiz: v.notiz, zahl: v.zahl }; break; }
      return {
        ursprung: mitKennung(u), stand: mitKennung(stand), entwurf: entwurf !== null ? mitKennung(entwurf) : null,
        wartet: entwurf !== null && fingerabdruck(entwurf) !== fingerabdruck(stand),
        kennung: fingerabdruck(entwurf !== null ? entwurf : stand),
        zuletzt: zuletzt,
        verlauf: z.verlauf.map(function (v, i) { return { nr: i, zeit: v.zeit, art: v.art, notiz: v.notiz || '', zahl: v.zahl || 0 }; }).reverse()
      };
    }
    function mit(kopf, l) { Object.keys(l).forEach(function (k) { kopf[k] = l[k]; }); return kopf; }
    function bewache(z, u, erwartet) {
      var l = lage(z, u);
      if (erwartet !== l.kennung) wirf(409, 'konflikt', 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Ihre Änderungen sind noch da. Es wurde nichts überschrieben.');
      return l;
    }
    function zaehle(alt, neu) {
      var n = 0;
      LISTEN.forEach(function (k) {
        var a = {}, b = {};
        (alt[k] || []).forEach(function (x) { a[x.id] = x; });
        (neu[k] || []).forEach(function (x) { b[x.id] = x; });
        Object.keys(b).forEach(function (i) { if (!(i in a) || !gleich(a[i], b[i])) n++; });
        Object.keys(a).forEach(function (i) { if (!(i in b)) n++; });
      });
      return n;
    }
    function dateienVon(f) {
      var s = {};
      (f.fotos || []).forEach(function (x) { ['klein', 'gross'].forEach(function (k) { if (str(x[k]).indexOf('dateien/') === 0) s[x[k]] = 1; }); });
      (f.schriften || []).forEach(function (x) { if (str(x.datei).indexOf('dateien/') === 0) s[x.datei] = 1; });
      return Object.keys(s);
    }

    // ------------------------------------------------------------ Schreibwege (markenbuch.py)
    function speichern(daten, erwartet) {
      return ursprung().then(function (u) {
        var z = lade(), l = bewache(z, u, erwartet);
        var neu = pruefe(daten, u, z);
        var alt = ohneKennung(l.entwurf || l.stand);
        if (fingerabdruck(neu) === fingerabdruck(alt)) return mit({ nichts: true, meldung: 'NICHTS · Nichts geändert, nichts gespeichert.' }, lage(z, u));
        var stand = z.stand !== null ? z.stand : u;
        var n = zaehle(alt, neu);
        z.entwurf = fingerabdruck(neu) === fingerabdruck(stand) ? null : neu;
        return verlauf(z, 'gespeichert', neu, '', n).then(function () {
          protokoll(z, 'Fundus im Entwurf gespeichert (' + n + ' Änderungen)');
          schreib(z);
          return mit({ vorher: alt, zahl: n }, lage(z, u));
        });
      });
    }
    function veroeffentlichen(erwartet, notiz) {
      return ursprung().then(function (u) {
        var z = lade(), l = bewache(z, u, erwartet);
        if (!l.wartet) return mit({ nichts: true, meldung: 'NICHTS · Nichts geändert, nichts veröffentlicht.' }, l);
        var neu = z.entwurf;
        var neuDateien = dateienVon(neu).filter(function (x) { return z.online.indexOf(x) < 0; }).sort();
        if (neuDateien.some(function (x) { return !dateiDa(z, x); })) wirf(500, 'datei-fehlt', 'DATEI FEHLT · Eine hochgeladene Datei ist nicht mehr da. Es wurde nichts veröffentlicht.');
        var n = zaehle(ohneKennung(l.stand), neu);
        z.stand = neu;
        z.entwurf = null;
        z.online = z.online.concat(neuDateien).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
        return verlauf(z, 'veroeffentlicht', neu, notiz, n).then(function () {
          protokoll(z, 'Fundus veröffentlicht (' + n + ' Änderungen)');
          schreib(z);
          return mit({ geschrieben: ['fundus/stand.json'].concat(neuDateien.map(function (x) { return 'fundus/' + x; })), zahl: n }, lage(z, u));
        });
      });
    }
    function verwerfen(erwartet) {
      return ursprung().then(function (u) {
        var z = lade();
        bewache(z, u, erwartet);
        var vorher = z.entwurf;
        if (vorher === null || vorher === undefined) return mit({ nichts: true, meldung: 'NICHTS · Es wartet kein Entwurf.' }, lage(z, u));
        z.entwurf = null;
        return verlauf(z, 'verworfen', z.stand !== null ? z.stand : u).then(function () {
          protokoll(z, 'Entwurf verworfen');
          schreib(z);
          return mit({ vorher: vorher }, lage(z, u));
        });
      });
    }
    function zurueckholen(nr, erwartet) {
      return ursprung().then(function (u) {
        var z = lade(), l = bewache(z, u, erwartet);
        var holen;
        if (nr === 'ursprung') {
          var t = D.kopie(u); delete t.kennung; delete t.gebaut;
          holen = Promise.resolve(t);
        } else {
          var i = typeof nr === 'number' ? nr : (typeof nr === 'string' && /^\s*[+-]?\d+\s*$/.test(nr)) ? parseInt(nr, 10) : NaN;
          var v = Number.isInteger(i) ? z.verlauf[i < 0 ? z.verlauf.length + i : i] : undefined;
          if (!v) wirf(404, 'fassung', 'FASSUNG · Diese frühere Fassung gibt es nicht.');
          holen = fassungLesen(v).then(function (d) { if (!d) wirf(404, 'fassung', 'FASSUNG · Diese frühere Fassung gibt es nicht.'); return d; });
        }
        return holen.then(function (t) {
          t = pruefe(t, u, z);
          var stand = l.stand;
          z.entwurf = fingerabdruck(t) === fingerabdruck(stand) ? null : t;
          return verlauf(z, 'zurueckgeholt', t, '', zaehle(ohneKennung(stand), t)).then(function () {
            protokoll(z, 'Frühere Fassung in den Entwurf geholt');
            schreib(z);
            return lage(z, u);
          });
        });
      });
    }

    // ------------------------------------------------------------ Hochladen (Foto im Browser über Canvas statt Pillow)
    function b64(daten) {
      if (typeof daten !== 'string' || !daten) wirf(400, 'datei', 'DATEI · Es kam keine Datei an.');
      if (daten.indexOf('data:') === 0) daten = daten.split(',').slice(1).join(',');
      var roh;
      try { roh = atob(daten.replace(/[^A-Za-z0-9+/=]/g, '')); } catch (e) { wirf(400, 'datei', 'DATEI · Die Datei kam beschädigt an. Bitte wählen Sie sie noch einmal.'); }
      var a = new Uint8Array(roh.length);
      for (var i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
      return a;
    }
    function bildLesen(blob) {
      if (window.createImageBitmap) return createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(blob); });
      return new Promise(function (ok, nein) {
        var url = URL.createObjectURL(blob), im = new Image();
        im.onload = function () { URL.revokeObjectURL(url); ok(im); };
        im.onerror = function () { URL.revokeObjectURL(url); nein(new Error('bild')); };
        im.src = url;
      });
    }
    function verkleinert(bild, w, h, max, guete) {
      var f = Math.min(1, max / Math.max(w, h)), b = Math.max(1, Math.round(w * f)), hh = Math.max(1, Math.round(h * f));
      var c = document.createElement('canvas'); c.width = b; c.height = hh;
      var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bild, 0, 0, b, hh);
      return new Promise(function (ok, nein) { c.toBlob(function (bl) { bl ? ok(bl) : nein(new Error('toBlob')); }, 'image/webp', guete); });
    }
    function merkeDatei(name) {   // läuft schon in nacheinander()
      var z = lade(); if (z.dateien.indexOf(name) < 0) { z.dateien.push(name); schreib(z); }
      return Promise.resolve();
    }
    function hochladen(art, name, daten) {
      var roh = b64(daten), blob = new Blob([roh]);
      return D.hashBytes(blob, 20).then(function (h) {
        if (art === 'foto') {
          if (roh.length > FOTO_MAX) wirf(400, 'bild-gross', 'FOTO · Das Foto hat ' + Math.round(roh.length / 1048576) + ' MB. Höchstens 25 MB gehen.');
          return bildLesen(blob).then(null, function () { wirf(400, 'bild-art', 'FOTO · Diese Datei ist kein Foto. JPG, PNG und WebP gehen.'); }).then(function (bild) {
            var w = bild.width || bild.naturalWidth, hh = bild.height || bild.naturalHeight;
            if (!w || !hh) wirf(400, 'bild-art', 'FOTO · Diese Datei ist kein Foto. JPG, PNG und WebP gehen.');
            if (Math.max(w, hh) < FOTO_MIN_PX) wirf(400, 'bild-klein', 'FOTO · Das Foto hat nur ' + w + ' × ' + hh + ' Pixel. Druck und Website brauchen auf der langen Seite mindestens ' + FOTO_MIN_PX + ' Pixel.');
            return Promise.all([verkleinert(bild, w, hh, 2400, 0.84), verkleinert(bild, w, hh, 640, 0.8)]).then(function (b) {
              if (bild.close) bild.close();
              return Promise.all([D.dateiAblegen(DATEIEN + h + '.webp', b[0], b[0].type), D.dateiAblegen(DATEIEN + h + '-k.webp', b[1], b[1].type)]);
            }).then(function () {
              return merkeDatei('dateien/' + h + '.webp').then(function () { return merkeDatei('dateien/' + h + '-k.webp'); });
            }).then(function () {
              return { klein: 'dateien/' + h + '-k.webp', gross: 'dateien/' + h + '.webp', w: w, h: hh, id: 'f' + h.slice(0, 10) };
            });
          });
        }
        if (art === 'schrift') {
          if (roh.length > SCHRIFT_MAX) wirf(400, 'schrift-gross', 'SCHRIFT · Die Schriftdatei ist grösser als 6 MB.');
          var kopf = String.fromCharCode.apply(null, Array.prototype.slice.call(roh, 0, 4));
          var endung = { 'wOF2': 'woff2', 'wOFF': 'woff', '\x00\x01\x00\x00': 'ttf', 'true': 'ttf', 'OTTO': 'otf' }[kopf];
          if (!endung) wirf(400, 'schrift-art', 'SCHRIFT · Diese Datei ist keine Schrift. WOFF2, WOFF, TTF und OTF gehen.');
          var typ = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }[endung];
          return D.dateiAblegen(DATEIEN + h + '.' + endung, new Blob([roh], { type: typ }), typ).then(function () {
            return merkeDatei('dateien/' + h + '.' + endung);
          }).then(function () { return { datei: 'dateien/' + h + '.' + endung, id: 's' + h.slice(0, 10) }; });
        }
        wirf(400, 'datei', 'DATEI · Unbekannte Art.');
      });
    }

    // ------------------------------------------------------------ Lesewege
    function standDaten() { return ursprung().then(function (u) { var z = lade(); return mitKennung(z.stand !== null ? z.stand : u); }); }
    function entwurfDaten() { return ursprung().then(function (u) { var z = lade(); return mitKennung(z.entwurf !== null ? z.entwurf : (z.stand !== null ? z.stand : u)); }); }
    function zahlen() {
      return ursprung().then(function (u) {
        var z = lade(), l = lage(z, u), s = l.stand;
        var sicht = function (k) { return (s[k] || []).filter(function (x) { return !x.aus; }).length; };
        return { farben: sicht('farben'), welten: sicht('welten'), schriften: sicht('schriften'), elemente: sicht('elemente'), fotos: sicht('fotos'),
          texte: sicht('texte'), wartet: l.wartet ? zaehle(s, l.entwurf) : 0, zuletzt: l.zuletzt };
      });
    }
    function lies(fn) { return function () { return Promise.resolve().then(fn).then(null, antwortFehler); }; }
    D.route('GET', /^\/_werkzeuge\/fundus\/stand\.json$/, lies(standDaten));
    D.route('GET', /^\/_werkzeuge\/fundus\/entwurf\.json$/, lies(entwurfDaten));
    D.route('GET', /^\/_werkzeuge\/fundus\/dateien\/([^/]+)$/, function (a) {
      return D.dateiHolen(DATEIEN + a.treffer[1]).then(function (b) { return b ? D.antwort(b) : D.antwort('File not found', 404, 'text/plain; charset=utf-8'); });
    });
    D.route('GET', /^\/_werkzeuge\/markenbuch-editor\/api\/fundus\/?$/, lies(function () { return ursprung().then(function (u) { return lage(lade(), u); }); }));
    D.route('GET', /^\/_werkzeuge\/markenbuch-editor\/api\/stand\/?$/, lies(zahlen));
    D.route('GET', /^\/_werkzeuge\/markenbuch-editor\/api\//, function () { return D.antwort({ fehler: 'ROUTE · Unknown request.' }, 404); });

    // ------------------------------------------------------------ Schreibwege (Annahme wie do_POST im Server)
    var SCHREIBEN = { 'fundus/speichern': 1, 'fundus/veroeffentlichen': 1, 'fundus/verwerfen': 1, 'fundus/zurueckholen': 1 };
    D.route('POST', /^\/_werkzeuge\/markenbuch-editor\/api\/(.*)$/, function (a) {
      var was = a.treffer[1].replace(/^\/+|\/+$/g, '');
      var art = was === 'hochladen' ? 'hochladen' : SCHREIBEN[was] ? 'schreiben' : null;
      if (!art) return D.antwort({ fehler: 'ROUTE · Unknown request.' }, 404);
      if (!/json/.test(a.kopf.get('Content-Type') || '')) return D.antwort({ fehler: 'INPUT · JSON expected.', stichwort: 'eingabe' }, 415);
      var groesse = art === 'hochladen' ? a.rumpf.length : new Blob([a.rumpf]).size;
      if (groesse > (art === 'hochladen' ? 36 : 3) * 1024 * 1024) return D.antwort({ fehler: art === 'hochladen' ? 'SIZE · The file is too large (25 MB is the most).' : 'SIZE · Too large.', stichwort: 'groesse' }, 413);
      var d = a.rumpf ? a.json : {};
      if (!d || typeof d !== 'object' || Array.isArray(d)) return D.antwort({ fehler: 'INPUT · The request is not readable JSON.' }, 400);
      return nacheinander(function () {
        if (was === 'hochladen') return hochladen(d.art, String(d.name || '').slice(0, 200), d.daten);
        if (was === 'fundus/speichern') return speichern(d.daten, d.erwartet);
        if (was === 'fundus/veroeffentlichen') return veroeffentlichen(d.erwartet, String(d.notiz || '').slice(0, 200));
        if (was === 'fundus/verwerfen') return verwerfen(d.erwartet);
        return zurueckholen(d.nr, d.erwartet);
      }).then(null, antwortFehler);
    });
  })();


  /* ---- wege/reception.js ---- */
  /* Guests (reception) und der Chat der Gäste auf der Website: reception.py im Browser nachgebaut (29.11.2026).
     Ein Speicher für Werkzeug und Website (gleiche Adresse): Fragen aus dem Website-Chat (POST /reception/api/formular, Standard-ZIEL von chat.js)
     liegen unter «reception:fragen» / «reception:anfragen» und erscheinen im Werkzeug. «Publish» legt chat/antworten.json mit D.setzeStand ab;
     der Website-Chat liest ab dann diesen Stand. Fotos liegen im Demo-Cache unter api/bild?id=<id> (Vorschau) und nach «Publish» unter
     chat/bilder/<id>.jpg (Website-Chat). Kein Versand: der Antworttext an einen Gast wird nur gespeichert, wie am Server.
     Ausgangsdaten: steckbrief.json und daten/wissen/stand.json des statischen Stands (Ersatz: api/wissen und api/ueberblick). */
  (function () {
    var R = '/_werkzeuge/reception/';
    var NAME = 'TIDE', PERSON = '', ZONE_U = 'Europe/Berlin', ZONE = ZONE_U || 'Europe/Berlin';
    /* Hausangaben wie reception.py (hausdatei.py): Bereich der eigenen Antworten, Themen der Fragen und Zeitzone aus reception/haus.json,
       Zahlen-Schalter aus _haus/haus.json; gesetzt in basis(). Ohne Datei: «Answered by …» und keine Themen (alles «Other questions»), wie am Server. */
    var BEREICH_ANTWORTEN = 'Answered by ' + (PERSON || NAME), THEMEN = [], ZAHLEN = 'echt';
    /* Muster der Themen sind Python-re-Muster: \b ist dort eine Unicode-Wortgrenze (ß, ä … sind Wortzeichen), in JS ohne Umbau nur ASCII.
       Darum \b als Umschau mit \p{L}; kann der Browser keine Umschau, gilt das Muster wie es ist. */
    var WZ = '[\\p{L}\\p{N}\\p{M}_]';
    function pyMuster(q) {
      try { return new RegExp(String(q).replace(/\\b/g, '(?:(?<=' + WZ + ')(?!' + WZ + ')|(?<!' + WZ + ')(?=' + WZ + '))'), 'u'); }
      catch (e) { try { return new RegExp(q); } catch (x) { return null; } }
    }

    function Fehler(m) { this.m = m; }
    function raus(m) { throw new Fehler(m); }

    // ---------------------------------------------------------------- Zeit wie der Server (Zeitzone des Hauses, ISO mit Versatz)
    function z2(n) { return ('0' + n).slice(-2); }
    function teile(ms) {
      var d = new Date(ms);
      try {
        var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
          .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
        var t = { j: +p.year, m: +p.month, t: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
        t.versatz = Math.round((Date.UTC(t.j, t.m - 1, t.t, t.h, t.mi, t.s) - Math.floor(ms / 1000) * 1000) / 60000);
        return t;
      } catch (e) {
        return { j: d.getFullYear(), m: d.getMonth() + 1, t: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds(), versatz: -d.getTimezoneOffset() };
      }
    }
    function iso(t) {
      var v = Math.abs(t.versatz);
      return t.j + '-' + z2(t.m) + '-' + z2(t.t) + 'T' + z2(t.h) + ':' + z2(t.mi) + ':' + z2(t.s) + (t.versatz < 0 ? '-' : '+') + z2(Math.floor(v / 60)) + ':' + z2(v % 60);
    }
    function zeit() { return iso(teile(Date.now())); }
    function heute() { return zeit().slice(0, 10); }
    function zeitVor(tage, h, m) {   // _zeit_vor: vor «tage» Kalendertagen um h:m (Versatz dieses Tages, wie ZoneInfo), nie in der Zukunft
      var ms = Date.now(), j = teile(ms);
      function an(d) {
        var u = new Date(Date.UTC(j.j, j.m - 1, j.t - d, h, m, 0)), wand = u.getTime(), v = j.versatz;
        for (var i = 0; i < 2; i++) v = teile(wand - v * 60000).versatz;
        return { t: { j: u.getUTCFullYear(), m: u.getUTCMonth() + 1, t: u.getUTCDate(), h: h, mi: m, s: 0, versatz: v }, ms: wand - v * 60000 };
      }
      var x = an(tage);
      if (x.ms > ms) x = an(tage + 1);
      return iso(x.t);
    }
    function hex(n) { var s = ''; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; }
    function tag(d) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
      return m ? (+m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + ' ' + m[1] : String(d);
    }

    // ---------------------------------------------------------------- Eingaben wie reception.py
    function text(x, n) { return String(x == null ? '' : x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim().slice(0, n); }
    function datum(x) {
      x = String(x == null ? '' : x).trim();
      if (!x) return null;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) raus('DATE · Please pick a date from the calendar.');
      var j = +x.slice(0, 4), m = +x.slice(5, 7), t = +x.slice(8, 10), d = new Date(Date.UTC(j, m - 1, t));
      if (!j || d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) raus('DATE · This date does not exist.');
      return x;
    }
    function woerter(x) {
      if (typeof x === 'string') x = x.split(/[,;\n]+/);
      if (!Array.isArray(x)) return [];
      return x.slice(0, 40).map(function (w) { return text(w, 40).toLowerCase(); }).filter(Boolean);
    }
    function fassungVon(d) { return typeof d.fassung === 'number' && Math.floor(d.fassung) === d.fassung ? d.fassung : null; }
    function themaVon(t) {
      t = String(t || '').toLowerCase();
      for (var i = 0; i < THEMEN.length; i++) if (THEMEN[i][1].test(t)) return THEMEN[i][0];
      return 'Other questions';
    }

    // ---------------------------------------------------------------- Ausgangsdaten (einmal je Seite)
    var basisLaden = null, SB = null, STAND0 = null;
    function holeJson(rel) { return D.echtFetch(D.absolut(rel), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
    function basis() {
      if (!basisLaden) basisLaden = Promise.all([
        holeJson(R + 'steckbrief.json').catch(function () { return holeJson(R + 'api/wissen').then(function (w) { return { bereiche: w.steckbrief || [], kontakt: w.kontakt || {} }; }); }),
        holeJson(R + 'haus.json').catch(function () { return {}; }),
        holeJson('/_werkzeuge/_haus/haus.json').catch(function () { return {}; }),
        holeJson(R + 'daten/wissen/stand.json').catch(function () {
          return Promise.all([holeJson(R + 'api/wissen'), holeJson(R + 'api/ueberblick').catch(function () { return {}; })]).then(function (x) {
            return x[1].stand_zeit ? { zeit: x[1].stand_zeit, notiz: '', daten: { team: x[0].team || {}, eintraege: x[0].eintraege || [], nachgetragen: x[0].nachgetragen || [] } } : null;
          }).catch(function () { return null; });
        })
      ]).then(function (x) {
        SB = x[0] || { bereiche: [], kontakt: {} }; SB.bereiche = SB.bereiche || []; SB.kontakt = SB.kontakt || {}; STAND0 = x[3];
        var h = x[1] && typeof x[1] === 'object' ? x[1] : {}, g = x[2] && typeof x[2] === 'object' ? x[2] : {};
        ZONE = ZONE_U || h.zeitzone || 'Europe/Berlin';
        BEREICH_ANTWORTEN = h.bereich_antworten || ('Answered by ' + (PERSON || (g.haus || {}).ansprechperson || NAME || (g.haus || {}).name || ''));
        THEMEN = (Array.isArray(h.themen) ? h.themen : []).map(function (t) { var re = Array.isArray(t) ? pyMuster(t[1]) : null; return re ? [String(t[0]), re] : null; }).filter(Boolean);
        ZAHLEN = g.zahlen || 'echt';
      },
        function (e) { basisLaden = null; throw e; });
      return basisLaden;
    }

    // ---------------------------------------------------------------- Ablage (Demo-Speicher)
    function lies(k, std) { var v = D.lies('reception:' + k); return v === undefined ? std : v; }
    function schreib(k, v) { D.schreib('reception:' + k, v); }
    function sammlung(art) { return lies(art, {}); }
    function gueltig(id, art) { return new RegExp('^' + art + '/\\d{4}-\\d{2}-\\d{2}/[\\w.-]+\\.json$').test(id || '') && Object.prototype.hasOwnProperty.call(sammlung(art), id); }
    function alle(art) {
      var s = sammlung(art);
      return Object.keys(s).sort().reverse().map(function (id) { var d = D.kopie(s[id]); d.id = id; return d; });
    }
    function setze(id, d) { var art = id.split('/')[0], s = sammlung(art); var x = D.kopie(d); delete x.id; s[id] = x; schreib(art, s); }
    function loesche(id) { var art = id.split('/')[0], s = sammlung(art); delete s[id]; schreib(art, s); }
    function status() { return lies('status', {}); }

    var BEISPIEL_STAND = 5;   // TIDE 13.12.2026 wie reception.py
    function beispieleWeg() {   // wie der Worker: Zahlen-Schalter nicht «beispiel» → Probedaten auf einmal weg, eigene Einträge des Hauses bleiben
      var weg = {};
      ['anfragen', 'fragen'].forEach(function (art) {
        var s = sammlung(art), n = 0;
        Object.keys(s).forEach(function (id) { if (s[id] && s[id].beispiel) { delete s[id]; weg[id] = 1; n++; } });
        if (n) schreib(art, s);
      });
      if (lies('entwurf', null)) {
        var e = entwurf();
        e.nachgetragen = e.nachgetragen.filter(function (x) { return !x.beispiel; });
        e.aenderungen = (e.aenderungen || []).filter(function (x) { return !x.beispiel; });
        schreib('entwurf', e);
      }
      var st = status();
      if ((st.fragen_erledigt || []).some(function (i) { return weg[i]; })) { st.fragen_erledigt = st.fragen_erledigt.filter(function (i) { return !weg[i]; }); schreib('status', st); }
      schreib('beispiele', { stand: 'weg', zeit: zeit() });
    }
    function beispiele() {   // wie reception.py beispiele() (Stand 5): einmal anlegen, Marke «reception:beispiele»
      var m = lies('beispiele', {}) || {};
      if (ZAHLEN !== 'beispiel') { if (m.stand !== 'weg') beispieleWeg(); return; }
      if (m.stand === BEISPIEL_STAND) return;
      ['anfragen', 'fragen'].forEach(function (art) {   // Probedaten einer älteren Runde
        var s = sammlung(art), n = 0;
        Object.keys(s).forEach(function (id) { if (s[id] && s[id].beispiel) { delete s[id]; n++; } });
        if (n) schreib(art, s);
      });
      // die sechs Gästefragen der TIDE-Zentrale, die die Website nicht beantwortet
      [[[0, 9, 48], 'Kann man die Bar am Steg für eine Feier mieten?', 'gast@example.com'], [[0, 7, 30], 'Gibt es Parkplätze am Hotel?', ''],
       [[1, 12, 21], 'Ist KINILAW am Montagabend geöffnet?', ''], [[2, 17, 5], 'Darf unser Hund mit ins Elbzimmer?', '+49 40 000 000 00'],
       [[3, 10, 40], 'Können wir mit zwei Kindern im Steghaus übernachten?', 'gast@example.com'], [[4, 8, 12], 'Fährt die Fähre 62 auch am Sonntag bis Övelgönne?', '']].forEach(function (b) {
        var t = b[0][0], z = zeitVor(t, b[0][1], b[0][2]), stamm = z.slice(0, 10) + '/' + z.slice(11, 19).replace(/:/g, '-') + '-beispiel.json';
        var fid = 'fragen/' + stamm;
        var f = { zeit: z, frage: b[1], thema: themaVon(b[1]), name: '', kontakt: b[2], seite: '/index.html', beispiel: true, anfrage: '' };
        if (b[2]) {
          var aid = 'anfragen/' + stamm;
          setze(aid, { zeit: z, art: 'frage', frage: b[1], name: '', kontakt: b[2], seite: '/index.html', status: t === 0 ? 'neu' : t >= 5 ? 'erledigt' : 'gelesen', antwort: { text: '', fassung: 0 }, frage_id: fid, beispiel: true });
          f.anfrage = aid;
        }
        setze(fid, f);
      });
      // Antworten des Hauses: Text wörtlich aus steckbrief.json (belegt), nie in die Antwortdatei des Website-Chats
      var fakten = {}; zeilen().forEach(function (x) { fakten[x.z.fid] = x.z; });
      var ALT = ['is there parking?', 'gibt es parkplätze in der nähe?'];
      var e = entwurf();
      e.nachgetragen = e.nachgetragen.filter(function (x) { return !x.beispiel && ALT.indexOf(String(x.frage || '').trim().toLowerCase()) < 0; });
      e.aenderungen = (e.aenderungen || []).filter(function (x) { return !x.beispiel && ALT.indexOf(String(x.titel || '').trim().toLowerCase()) < 0; });
      [[[1, 9, 30], 'Bis wann hat die Bar am Steg geöffnet?', 'bar-zeiten', 'bar, geöffnet, mitternacht'], [[1, 14, 0], 'Kann man im Hotel schwimmen?', 'schwimmen', 'schwimmen, becken, pool'],
       [[2, 10, 20], 'Hat die Lotsensuite eine eigene Sauna?', 'lotsensauna', 'sauna, lotsensuite'], [[2, 15, 40], 'Was kostet eine Nacht im Steghaus?', 'steghaus', 'steghaus, preis, nacht'],
       [[3, 12, 10], 'Was gibt es zum Frühstück?', 'fruehstueck', 'frühstück, franzbrötchen'], [[4, 16, 0], 'Wie komme ich mit der Fähre zu Ihnen?', 'faehre', 'fähre, anreise, landungsbrücken']].forEach(function (b, i) {
        var z = fakten[b[2]]; if (!z) return;
        var zt = zeitVor(b[0][0], b[0][1], b[0][2]);
        e.nachgetragen.push({ nid: 'beispiel-' + (i + 1), zeit: zt, geaendert: zt, frage: b[1], antwort: z.angabe, woerter: woerter(b[3]), bis: null, beispiel: true });
        e.aenderungen.push({ zeit: zt, art: 'nachgetragen', titel: b[1], bereich: BEREICH_ANTWORTEN, beispiel: true });
      });
      e.aenderungen = e.aenderungen.sort(function (a, b) { return String(b.zeit || '').localeCompare(String(a.zeit || '')); }).slice(0, 80);
      schreib('entwurf', e);
      schreib('beispiele', { stand: BEISPIEL_STAND, zeit: zeit() });
    }

    // ---------------------------------------------------------------- Wissen: Entwurf, Stand, Verlauf
    function leer() { return { fassung: 0, team: {}, eintraege: [], nachgetragen: [], aenderungen: [] }; }
    function stand() { var s = lies('stand', undefined); return s === undefined ? D.kopie(STAND0) : s; }
    function entwurf() {
      var e = lies('entwurf', null);
      if (!e) { e = leer(); var st = stand(); if (st) { var d = D.kopie(st.daten || {}); for (var k in d) e[k] = d[k]; } }
      var l = leer(); for (var k2 in l) if (e[k2] === undefined || e[k2] === null) e[k2] = l[k2];
      return e;
    }
    function inhalt(e) { return { team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen }; }
    function merke(e, art, titel, bereich) { e.aenderungen = [{ zeit: zeit(), art: art, titel: String(titel).slice(0, 160), bereich: bereich || '' }].concat(e.aenderungen || []).slice(0, 80); }
    function speichere(e, fassung, art, titel, bereich) {
      if (fassung !== null && fassung !== (e.fassung || 0)) raus('CONFLICT · Someone changed the answers in another window. Your text is still here. Copy it, reload and add it again.');
      e.fassung = (e.fassung || 0) + 1;
      merke(e, art, titel, bereich);
      schreib('entwurf', e);
      return e.fassung;
    }
    function zeilen() { var l = []; SB.bereiche.forEach(function (b) { (b.gruppen || []).forEach(function (g) { (g.zeilen || []).forEach(function (z) { l.push({ b: b, z: z }); }); }); }); return l; }
    function flach(daten) {
      daten = daten || {};
      var team = daten.team || {}, aus = [];
      zeilen().forEach(function (x) {
        var z = x.z, t = team[z.fid] || {};
        var a = { id: 'f:' + z.fid, bereich: x.b.bereich, frage: z.was, antwort: t.angabe || z.angabe, woerter: z.woerter || [], bis: t.bis || null, aus: !!t.aus };
        if (z.link) a.link = z.link;
        if (z.braucht) a.braucht = z.braucht;
        aus.push(a);
      });
      (daten.eintraege || []).forEach(function (x) {
        var a = { id: 'e:' + x.wid, bereich: x.bereich || NAME, frage: x.titel || '', antwort: x.text || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus };
        if (x.bild) a.bild = 'bilder/' + x.bild + '.jpg';
        aus.push(a);
      });
      (daten.nachgetragen || []).forEach(function (x) {
        if (x.beispiel) return;   // Probedaten nie in die Antwortdatei des Website-Chats
        aus.push({ id: 'n:' + x.nid, bereich: BEREICH_ANTWORTEN, frage: x.frage || '', antwort: x.antwort || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus });
      });
      return aus.filter(function (a) { return !a.aus; }).map(function (a) { delete a.aus; if (!a.bis) delete a.bis; return a; });
    }
    function gleich(a, b) { return JSON.stringify(D.sortiert(a)) === JSON.stringify(D.sortiert(b)); }
    function unterschiede() {
      var alt = {}, neu = {}, l = [];
      flach((stand() || {}).daten || leer()).forEach(function (a) { alt[a.id] = a; });
      var neuListe = flach(entwurf());
      neuListe.forEach(function (a) { neu[a.id] = a; });
      neuListe.forEach(function (a) {
        var v = alt[a.id];
        if (!v) l.push({ id: a.id, art: 'neu', frage: a.frage, nachher: a.antwort, vorher: '' });
        else if (!gleich(a, v)) l.push({ id: a.id, art: 'geaendert', frage: a.frage, nachher: a.antwort + (a.bis ? ' (valid until ' + tag(a.bis) + ')' : ''), vorher: v.antwort + (v.bis ? ' (valid until ' + tag(v.bis) + ')' : '') });
      });
      Object.keys(alt).forEach(function (i) { if (!neu[i]) l.push({ id: i, art: 'weg', frage: alt[i].frage, vorher: alt[i].antwort, nachher: '' }); });
      return l;
    }
    function wissen() {
      var e = entwurf(), h = heute();
      e.eintraege.forEach(function (x) { x.abgelaufen = !!(x.bis && x.bis < h); });
      return { steckbrief: SB.bereiche, kontakt: SB.kontakt, team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen, verlauf: (e.aenderungen || []).slice(0, 20),
        fassung: e.fassung, heute: h, bereiche: SB.bereiche.map(function (b) { return b.bereich; }) };
    }
    function verlaufListe() {
      var v = lies('verlauf', {}), s = stand();
      return { stand: s ? { zeit: s.zeit, notiz: s.notiz || '', zahl: flach(s.daten).length } : null,
        verlauf: Object.keys(v).sort().reverse().slice(0, 30).map(function (vid) { return { vid: vid, zeit: v[vid].zeit, notiz: v[vid].notiz || '', zahl: flach(v[vid].daten || {}).length }; }),
        ursprung: flach(leer()).length };
    }
    function ueberblick() {
      var an = alle('anfragen'), fr = alle('fragen'), erl = status().fragen_erledigt || [], e = entwurf(), s = stand();
      return { anfragen_neu: an.filter(function (a) { return a.status === 'neu'; }).length, anfragen_offen: an.filter(function (a) { return a.status !== 'erledigt'; }).length,
        anfragen_gesamt: an.length, fragen_gesamt: fr.length, ohne_antwort: fr.filter(function (f) { return erl.indexOf(f.id) < 0; }).length,
        letzte_frage: fr.length ? fr[0].zeit : '', nachgetragen_gesamt: e.nachgetragen.length,
        entwurf: unterschiede().length, stand_zeit: s ? s.zeit : '', fassung: e.fassung, antworten: flach(e).length };
    }
    function mit(a, b) { for (var k in b) a[k] = b[k]; return a; }

    // ---------------------------------------------------------------- Fotos
    function bildWeg(bid) { return R + 'api/bild?id=' + bid; }
    function bildDa(bid) { return /^[0-9a-f]{16}$/.test(bid || '') ? D.dateiHolen(bildWeg(bid)) : Promise.resolve(null); }
    function bild(d) {
      var roh = String(d.daten || ''), m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(roh);
      if (!m) raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
      var b;
      try { var s = atob(m[2].replace(/\s+/g, '')); b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); }
      catch (e) { raus('PHOTO · This photo could not be read.'); }
      if (b.length > 6 * 1024 * 1024) raus('PHOTO · This photo is too large, even after making it smaller.');
      var sig = function (o, t) { for (var j = 0; j < t.length; j++) if (b[o + j] !== t.charCodeAt(j)) return false; return true; };
      if (!((b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || (b[0] === 0x89 && sig(1, 'PNG\r\n\x1a\n')) || (sig(0, 'RIFF') && sig(8, 'WEBP')))) raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
      var blob = new Blob([b], { type: 'image/' + m[1] });
      return D.hashBytes(blob, 16).then(function (bid) { return D.dateiAblegen(bildWeg(bid), blob, 'image/jpeg').then(function () { return { bild: bid }; }); });
    }

    // ---------------------------------------------------------------- Veröffentlichen und Zurückholen
    var laeuft = false;
    function veroeffentlichen(notiz, fassung) {
      if (laeuft) raus('BUSY · Publishing is already running. Please wait a moment.');
      laeuft = true;
      return Promise.resolve().then(function () {
        var e = entwurf();
        if (Number.isInteger(fassung) && fassung !== e.fassung) raus('CONFLICT · The answers were changed in another window. Reload to see the changes, then publish.');
        if (!unterschiede().length && stand()) raus('NOTHING · Nothing changed, nothing published.');
        var liste = flach(e), z = zeit();
        var daten = { haus: NAME, stand: z, kontakt: SB.kontakt, antworten: liste };
        var fotos = liste.filter(function (a) { return a.bild; });
        return Promise.all(fotos.map(function (a) { return bildDa(a.bild.slice(7, -4)); })).then(function (bl) {
          if (bl.some(function (x) { return !x; })) raus('PHOTO · A photo of an answer is missing. Please add it again.');
          return Promise.all(fotos.map(function (a, i) { return D.dateiAblegen(R + 'chat/' + a.bild, bl[i], 'image/jpeg'); }));
        }).then(function () {
          if (entwurf().fassung !== e.fassung) raus('CONFLICT · The answers were changed in another window. Reload to see the changes, then publish.');
          D.setzeStand(R + 'chat/antworten.json', daten);   // liest der Website-Chat (chat.js) ab jetzt
          var alt = stand();
          if (alt) {
            var v = lies('verlauf', {}), vid = String(alt.zeit).replace(/:/g, '-').slice(0, 19);
            if (Number.isSafeInteger(alt.fassung)) vid += '-' + String(alt.fassung).padStart(16, '0');
            v[vid] = alt;
            schreib('verlauf', v);
          }
          schreib('stand', { zeit: z, fassung: e.fassung, notiz: text(notiz, 300), daten: D.kopie(inhalt(e)) });
          return { ok: true, zahl: liste.length, zeit: z };
        });
      }).then(function (x) { laeuft = false; return x; }, function (f) { laeuft = false; throw f; });
    }
    function zurueckholen(vid, fassung) {
      var e = entwurf(), daten, titel;
      if (vid === 'ursprung') { daten = leer(); titel = 'Original state'; }
      else if (vid === 'stand') { var s = stand(); if (!s) raus('HISTORY · Nothing has been published yet.'); daten = s.daten; titel = 'Published state'; }
      else {
        if (!/^[0-9T-]{19}(?:-[0-9]{16})?$/.test(vid || '')) raus('HISTORY · This version does not exist.');
        var v = lies('verlauf', {})[vid];
        if (!v) raus('HISTORY · This version does not exist.');
        daten = v.daten; titel = 'Version of ' + String(v.zeit).slice(0, 16).replace('T', ' ');
      }
      ['team', 'eintraege', 'nachgetragen'].forEach(function (k) { e[k] = D.kopie(daten[k] || leer()[k]); });
      speichere(e, fassung, 'zurueck', titel);
      return { ok: true, fassung: e.fassung };
    }

    // ---------------------------------------------------------------- GET
    function get(was) {
      beispiele();
      if (was === 'ueberblick') return ueberblick();
      if (was === 'anfragen') return mit({ anfragen: alle('anfragen') }, ueberblick());
      if (was === 'fragen') {
        var erl = status().fragen_erledigt || [];
        var fr = alle('fragen').map(function (f) { f.erledigt = erl.indexOf(f.id) >= 0; f.belegt = false; f.gruppe = themaVon(f.frage); return f; });
        return mit({ fragen: fr, nachgetragen: entwurf().nachgetragen }, ueberblick());
      }
      if (was === 'wissen') return wissen();
      if (was === 'entwurf_antworten') return { antworten: flach(entwurf()), kontakt: SB.kontakt };
      if (was === 'unterschiede') return { liste: unterschiede(), stand_zeit: (stand() || {}).zeit || '' };
      if (was === 'verlauf') return verlaufListe();
      raus('REQUEST · Unknown view.');
    }

    // ---------------------------------------------------------------- POST
    function formular(d) {   // die Frage eines Gastes aus dem Chat der Website (chat/chat.js) oder aus «Try the chat»
      if (d.website) return { ok: true };
      var frage = text(d.frage, 1200);
      if (frage.length < 2) raus('FORM · Bitte schreiben Sie Ihre Frage.');
      var name = text(d.name, 120), kontakt = text(d.kontakt, 160);
      if (kontakt && !/^(?:[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}|\+?[\d\s/().-]{7,24}|@?[A-Za-z0-9._]{2,40})$/.test(kontakt)) raus('FORM · Bitte prüfen Sie Telefonnummer oder E-Mail.');
      var seite = String(d.seite || '').slice(0, 160);
      seite = seite.charAt(0) === '/' ? seite.replace(/[^\w./?#=&%-]/g, '') : '';
      var z = zeit(), fid = 'fragen/' + z.slice(0, 10) + '/' + z.slice(11, 19).replace(/:/g, '-') + '-' + ('00000' + Math.floor(Math.random() * Math.pow(36, 6)).toString(16)).slice(-6) + '.json';
      var f = { zeit: z, frage: frage, thema: themaVon(frage), name: name, kontakt: kontakt, seite: seite, anfrage: '' };
      if (d.probe === true) { f.probe = true; f.beispiel = true; }
      if (name || kontakt) {
        var aid = fid.replace('fragen/', 'anfragen/');
        var a = { zeit: z, art: 'frage', frage: frage, name: name, kontakt: kontakt, seite: seite, status: 'neu', antwort: { text: '', fassung: 0 }, frage_id: fid };
        if (f.probe) { a.probe = true; a.beispiel = true; }
        setze(aid, a);
        f.anfrage = aid;
      }
      setze(fid, f);
      return { ok: true };
    }
    function post(was, d) {
      beispiele();
      var e, x, f, neu, id, st;
      if (was === 'formular') return formular(d);
      if (was === 'anfrage') {
        id = d.id;
        if (!gueltig(id, 'anfragen')) raus('REQUEST · This inquiry no longer exists.');
        var a = sammlung('anfragen')[id];
        a.antwort = a.antwort || { text: '', fassung: 0 };
        if (typeof d.antwort_text === 'string') {
          if (typeof d.fassung === 'number' && Math.floor(d.fassung) === d.fassung && d.fassung !== (a.antwort.fassung || 0)) raus('CONFLICT · This reply was changed in another window. Your text is still here. Copy it, reload and add it again.');
          a.antwort = { text: text(d.antwort_text, 5000), fassung: (a.antwort.fassung || 0) + 1, geaendert: zeit() };
        }
        if (['neu', 'gelesen', 'erledigt'].indexOf(d.status) >= 0) a.status = d.status;
        setze(id, a);
        return mit(ueberblick(), { ok: true, antwort_fassung: a.antwort.fassung || 0 });
      }
      if (was === 'weg') {
        id = String(d.id || '');
        var art = id.split('/')[0];
        if ((art !== 'anfragen' && art !== 'fragen') || !gueltig(id, art)) raus('REQUEST · This entry no longer exists.');
        x = sammlung(art)[id];
        loesche(id);
        var partner = art === 'anfragen' ? x.frage_id : x.anfrage;
        if (partner && gueltig(partner, art === 'anfragen' ? 'fragen' : 'anfragen') && d.beide === true) loesche(partner);
        return mit({ ok: true }, ueberblick());
      }
      if (was === 'frage') {
        id = String(d.id || '');
        if (!gueltig(id, 'fragen')) raus('REQUEST · This question no longer exists.');
        st = status();
        var l = (st.fragen_erledigt || []).filter(function (y) { return y !== id; });
        if (d.erledigt === undefined || d.erledigt) l.push(id);
        st.fragen_erledigt = l.sort();
        schreib('status', st);
        return mit({ ok: true }, ueberblick());
      }
      if (was === 'nachtragen') {
        var frage = text(d.frage, 300), antwort = text(d.antwort, 5000);
        if (frage.length < 2) raus('INPUT · Please write the question.');
        if (antwort.length < 2) raus('INPUT · Please write the answer.');
        e = entwurf();
        x = d.nid ? e.nachgetragen.filter(function (y) { return y.nid === d.nid; })[0] : null;
        neu = !x;
        if (neu) { x = { nid: hex(10), zeit: zeit() }; e.nachgetragen.push(x); }
        mit(x, { frage: frage, antwort: antwort, woerter: woerter(d.woerter), bis: datum(d.bis), geaendert: zeit() });
        delete x.beispiel;   // vom Haus geändert: ab jetzt seine Antwort
        if ('aus' in d) x.aus = d.aus === true;
        if (d.quelle && gueltig(d.quelle, 'fragen')) {
          x.quelle = d.quelle;
          st = status();
          var s2 = (st.fragen_erledigt || []).slice(); if (s2.indexOf(d.quelle) < 0) s2.push(d.quelle);
          st.fragen_erledigt = s2.sort();
          schreib('status', st);
        }
        f = speichere(e, fassungVon(d), neu ? 'nachgetragen' : 'geaendert', frage, BEREICH_ANTWORTEN);
        return mit({ ok: true, nid: x.nid, fassung: f }, ueberblick());
      }
      if (was === 'nachtragen_weg') {
        e = entwurf();
        x = e.nachgetragen.filter(function (y) { return y.nid === d.nid; })[0];
        if (!x) raus('INPUT · This answer no longer exists.');
        e.nachgetragen.splice(e.nachgetragen.indexOf(x), 1);
        f = speichere(e, fassungVon(d), 'entfernt', x.frage, BEREICH_ANTWORTEN);
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'wissen_fakt') {
        var fid = d.fid, z = (zeilen().filter(function (y) { return y.z.fid === fid; })[0] || {}).z, artW;
        if (!z) raus('INPUT · This line no longer exists.');
        e = entwurf();
        if (d.zurueck) { delete e.team[fid]; artW = 'zurueck'; }
        else {
          var t = D.kopie(e.team[fid] || {}), warAus = !!t.aus;
          if (typeof d.angabe === 'string') {
            var ang = text(d.angabe, 5000);
            if (ang.length < 2) raus('INPUT · Please write what the chat should say, or choose «Hide».');
            if (ang === z.angabe) delete t.angabe; else t.angabe = ang;
          }
          if ('bis' in d) t.bis = datum(d.bis);
          if ('aus' in d) t.aus = d.aus === true;
          Object.keys(t).forEach(function (k) { if (t[k] === null || t[k] === undefined || t[k] === false || t[k] === '' || t[k] === 0) delete t[k]; });
          artW = t.aus && !warAus ? 'aus' : warAus && !t.aus ? 'an' : 'geaendert';
          if (Object.keys(t).length) { t.zeit = zeit(); e.team[fid] = t; } else delete e.team[fid];
        }
        f = speichere(e, fassungVon(d), artW, z.was);
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'wissen_eintrag') {
        var titel = text(d.titel, 200), inhaltT = text(d.text, 5000);
        if (titel.length < 2) raus('INPUT · Please write a title, the way a guest would ask.');
        if (inhaltT.length < 2) raus('INPUT · Please write what the chat should know.');
        var bereich = text(d.bereich, 60) || NAME;
        if (SB.bereiche.map(function (b) { return b.bereich; }).indexOf(bereich) < 0) bereich = NAME;
        var bid = d.bild;
        return (bid ? bildDa(bid) : Promise.resolve(true)).then(function (da) {
          if (bid && !da) raus('PHOTO · This photo is missing. Please add it again.');
          var e2 = entwurf();
          var y = d.wid ? e2.eintraege.filter(function (q) { return q.wid === d.wid; })[0] : null, ist = !y;
          if (ist) { y = { wid: hex(10), zeit: zeit() }; e2.eintraege.push(y); }
          mit(y, { bereich: bereich, titel: titel, text: inhaltT, woerter: woerter(d.woerter), bis: datum(d.bis), bild: bid || null, geaendert: zeit() });
          if ('aus' in d) y.aus = d.aus === true;
          var f2 = speichere(e2, fassungVon(d), ist ? 'neu' : 'geaendert', titel, bereich);
          return mit({ ok: true, wid: y.wid, fassung: f2 }, ueberblick());
        });
      }
      if (was === 'wissen_eintrag_weg') {
        e = entwurf();
        x = e.eintraege.filter(function (y) { return y.wid === d.wid; })[0];
        if (!x) raus('INPUT · This entry no longer exists.');
        e.eintraege.splice(e.eintraege.indexOf(x), 1);
        f = speichere(e, fassungVon(d), 'entfernt', x.titel, x.bereich || '');
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'bild') return bild(d);
      if (was === 'veroeffentlichen') return veroeffentlichen(d.notiz || '', fassungVon(d)).then(function (r) { return mit(r, ueberblick()); });
      if (was === 'zurueckholen') return mit(zurueckholen(String(d.vid || ''), fassungVon(d)), ueberblick());
      raus('REQUEST · Unknown action.');
    }

    // ---------------------------------------------------------------- «Download all data» (pruefung.html, api/export): ZIP wie export_zip() des Servers, im Browser gebaut
    var CRC = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(a) { var c = 0xffffffff; for (var i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
    function zip(dateien) {   // [{name, daten: Uint8Array}] → Blob, ungepackt (ZIP «stored»)
      var teile = [], verz = [], ort = 0, d = new Date();
      var zt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
      function kopf(len) { var b = new DataView(new ArrayBuffer(len)); return b; }
      dateien.forEach(function (f) {
        var name = new TextEncoder().encode(f.name), c = crc32(f.daten), n = f.daten.length;
        var l = kopf(30); l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint16(8, 0, true); l.setUint16(10, zt, true); l.setUint16(12, dt, true);
        l.setUint32(14, c, true); l.setUint32(18, n, true); l.setUint32(22, n, true); l.setUint16(26, name.length, true); l.setUint16(28, 0, true);
        teile.push(l.buffer, name, f.daten);
        var z = kopf(46); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint16(10, 0, true); z.setUint16(12, zt, true); z.setUint16(14, dt, true);
        z.setUint32(16, c, true); z.setUint32(20, n, true); z.setUint32(24, n, true); z.setUint16(28, name.length, true); z.setUint32(42, ort, true);
        verz.push(z.buffer, name);
        ort += 30 + name.length + n;
      });
      var groesse = verz.reduce(function (s, x) { return s + (x.byteLength || x.length); }, 0);
      var e = kopf(22); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, groesse, true); e.setUint32(16, ort, true);
      return new Blob(teile.concat(verz, [e.buffer]), { type: 'application/zip' });
    }
    function exportZip() {
      return basis().then(function () {
        beispiele();
        var T = function (x) { return new TextEncoder().encode(typeof x === 'string' ? x : JSON.stringify(x, null, 1)); }, l = [], bilder = {};
        var dazu = function (name, x) { l.push({ name: 'Anfragen-Postfach/' + name, daten: T(x) }); };
        var fotos = function (daten) { ((daten || {}).eintraege || []).forEach(function (x) { if (x.bild) bilder[x.bild] = 1; }); };
        ['anfragen', 'fragen'].forEach(function (art) { var s = sammlung(art); Object.keys(s).sort().forEach(function (id) { dazu(id, s[id]); }); });
        dazu('beispiele.json', lies('beispiele', {}));
        if (lies('status', null)) dazu('status.json', status());
        var e = lies('entwurf', null); if (e) { dazu('wissen/entwurf.json', e); fotos(e); }
        var s = stand(); if (s) { dazu('wissen/stand.json', s); fotos(s.daten); }
        var v = lies('verlauf', {}); Object.keys(v).sort().forEach(function (vid) { dazu('wissen/verlauf/' + vid + '.json', v[vid]); fotos(v[vid].daten); });
        return Promise.all(Object.keys(bilder).sort().map(function (bid) {
          return bildDa(bid).then(function (b) { return b ? b.arrayBuffer().then(function (a) { l.push({ name: 'Anfragen-Postfach/wissen/bilder/' + bid + '.jpg', daten: new Uint8Array(a) }); }) : null; });
        })).then(function () {
          var zeit = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date());   // TIDE-Fehlerjagd 14.12.2026: wie ohne-server.js
          dazu('LIESMICH.txt', 'Anfragen-Postfach · ' + NAME + '\nDatenexport vom ' + zeit + ' Uhr\n\n' +
            'anfragen/ · Anfragen mit Ihren persönlichen Antworten\n' +
            'fragen/ · Fragen aus dem Chat der letzten zwölf Monate\n' +
            'wissen/ · Entwurf, veröffentlichter Stand, frühere Fassungen und Fotos\n');
          return zip(l);
        });
      });
    }
    function exportName() { return 'Anfragen-Postfach-' + (NAME || 'Haus').replace(/&/g, 'and').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + D.heute() + '.zip'; }
    // Der Link ist ein <a href="api/export" download>: kein fetch, also hier abfangen und die Datei im Browser übergeben
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[href]');
      if (!a || ev.defaultPrevented) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || D.relativ(u) !== R + 'api/export') return;
      ev.preventDefault();
      exportZip().then(function (blob) {
        var link = document.createElement('a'), url = URL.createObjectURL(blob);
        link.href = url; link.download = exportName(); link.setAttribute('data-haus-demo', ''); document.body.appendChild(link); link.click();
        setTimeout(function () { URL.revokeObjectURL(url); link.remove(); }, 4000);
      }, function (x) { console.warn('[Demo] export', x); });
    }, true);

    // Fehler in der Form des Servers: {fehler: 'STICHWORT · Text'}, 409 bei CONFLICT, sonst 422
    function antwortAus(fn) {
      return basis().then(fn).catch(function (e) {
        if (!(e instanceof Fehler)) throw e;
        var st = (/^([A-ZÄÖÜ-]+) · /.exec(e.m) || [])[1] || '';
        return D.fehler(e.m.indexOf('CONFLICT') === 0 ? 409 : 422, st, e.m);
      });
    }

    D.route('GET', /^\/_werkzeuge\/reception\/api\/export$/, function () {
      return exportZip().then(function (blob) { return new Response(blob, { status: 200, headers: { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="' + exportName() + '"' } }); });
    });
    D.route('GET', /^\/_werkzeuge\/reception\/api\/bild$/, function (a) {
      return bildDa(a.suche.get('id') || '').then(function (b) { return b ? D.antwort(b, 200, 'image/jpeg') : D.antwort('Not found', 404); });
    });
    D.route('GET', /^\/_werkzeuge\/reception\/api\/(ueberblick|anfragen|fragen|wissen|entwurf_antworten|unterschiede|verlauf)$/, function (a) {
      return antwortAus(function () { return get(a.treffer[1]); });
    });
    // Fragen an das Haus: Weg des Werkzeugs, Standard-ZIEL des Website-Chats (/reception/api/formular) und die Online-Wege (api/frage, api/anfrage)
    D.route('POST', /^\/(_werkzeuge\/reception\/api\/formular|reception\/api\/formular|api\/frage|api\/anfrage)$/, function (a) {
      return antwortAus(function () {
        var d = !a.rumpf ? {} : a.json && typeof a.json === 'object' && !Array.isArray(a.json) ? a.json : raus('INPUT · The request is not valid JSON.');
        d.probe = d.probe === true || /(^|[?&])probe=1(&|$)/.test(location.search.slice(1));
        return formular(d);
      });
    });
    D.route('POST', /^\/_werkzeuge\/reception\/api\/([a-z_]+)$/, function (a) {
      return antwortAus(function () {
        var d = !a.rumpf ? {} : a.json && typeof a.json === 'object' && !Array.isArray(a.json) ? a.json : raus(a.json === null ? 'INPUT · The request is not valid JSON.' : 'INPUT · Not an object.');
        return post(a.treffer[1], d);
      });
    });
  })();


  /* ---- wege/registre.js ---- */
  /* Besucherbuch (registre): keine Regel im Browser. Seit 06.12.2026 zählt der Worker die Website selbst (src/zaehlung.js) und beantwortet
     GET /api/registre mit den gezählten Besuchen; die frühere Regel (immer 503 EINRICHTUNG) hielt diese Zahlen vom Besucherbuch und von der
     Zentrale fern (maison-F20, 09.12.2026). Testdaten liest das Besucherbuch weiter aus beispiel/<tage>.json, solange _haus/haus.json «beispiel» sagt. */


  /* ---- wege/sticker.js ---- */
  /* «Ihre Sticker» (sticker): Wege von sticker/server.py und sticker/speicher.py im Browser.
     Speicher wie speicher.py: live, entwurf, verlauf (frühere veröffentlichte Fassungen), protokoll; Kennung D.kennung(…, 16) statt sha256[:16].
     Ausgangsstand ist der statisch ausgelieferte /api/stand/<kurz>/sticker (ohne live baut der Browser den Grundstand und schickt ihn).
     Veröffentlichen legt die im Browser gebauten PDFs unter /drucksachen/sticker/editor/ ab (Cache, Service Worker für die Links «Download PDF»),
     index.json als Stand. Hochgeladene Fotos liegen unter /_werkzeuge/api/foto/<b>. Meldungen im Wortlaut des Servers. */
  (function () {
    var K = D.kurz, WZ = 'sticker';
    var ERLAUBT = /^drucksachen\/sticker\/editor\/[a-z0-9][a-z0-9-]{0,80}\.(pdf|json)$/;
    var LISTE = 'drucksachen/sticker/editor/index.json';
    var MB = 1024 * 1024, laeuft = false;
    function weg(was) { return new RegExp('^/(?:api/' + was + '/' + K + '/' + WZ + '|_werkzeuge/' + WZ + '/api/' + was + ')$'); }   // alte und neue Adressen (/_werkzeuge/sticker/api/<was>)
    function warf(status, stichwort, text) { return D.fehler(status, stichwort, text); }

    /* ---------- Speicher (Schlüssel «sticker:…») ---------- */
    function ladeZustand() {
      if (D.lies('sticker:da')) return Promise.resolve({ live: D.lies('sticker:live') || null, entwurf: D.lies('sticker:entwurf') || null });
      return D.stand('/api/stand/' + K + '/' + WZ, { live: null, entwurf: null }).then(function (s) {
        return { live: s && s.live || null, entwurf: s && s.entwurf || null };
      }, function () { return { live: null, entwurf: null }; });
    }
    function zustandSchreiben(z) {
      D.schreib('sticker:live', z.live == null ? null : z.live);
      D.schreib('sticker:entwurf', z.entwurf == null ? null : z.entwurf);
      D.schreib('sticker:da', true);
    }
    function standAus(z) {
      var kl = z.live != null ? D.kennung(z.live, 16) : null, ke = z.entwurf != null ? D.kennung(z.entwurf, 16) : null;
      return { live: z.live == null ? null : z.live, entwurf: z.entwurf == null ? null : z.entwurf, kennung_live: kl, kennung_entwurf: ke,
        offen: z.entwurf != null && (z.live == null || ke !== kl) };
    }
    function ausgeliefert(rel) { return D.lies('sticker:da') ? Promise.resolve(null) : D.stand(rel, []).catch(function () { return []; }); }
    function protokollLesen() {
      var p = D.lies('sticker:protokoll');
      if (p !== undefined) return Promise.resolve(p);
      return ausgeliefert('/_werkzeuge/' + WZ + '/api/protokoll').then(function (l) { return (l || []).slice().reverse(); });
    }
    function verlaufLesen() {
      var v = D.lies('sticker:verlauf');
      if (v !== undefined) return Promise.resolve(v);
      return ausgeliefert('/_werkzeuge/' + WZ + '/api/verlauf').then(function (l) { return l || []; });
    }
    function vermerk(liste, was, wer, mehr) {
      var z = { zeit: D.jetzt(), was: was, wer: wer || '' };
      for (var k in mehr || {}) z[k] = mehr[k];
      liste.push(z);
      if (liste.length > 400) liste.splice(0, liste.length - 400);
      return liste;
    }
    /* Ein Schritt wie in speicher.py: Zustand lesen, ändern, alles zusammen ablegen */
    function schritt(fn) {
      return Promise.all([ladeZustand(), protokollLesen(), verlaufLesen()]).then(function (r) {
        var z = r[0], pr = r[1], vl = r[2];
        return Promise.resolve(fn(z, pr, vl)).then(function (x) {
          if (x instanceof Response) return x;
          zustandSchreiben(z); D.schreib('sticker:protokoll', pr); D.schreib('sticker:verlauf', vl);
          return x;
        });
      });
    }
    /* Daten früherer Fassungen liegen im Cache (sie sind so gross wie ein ganzer Stand, localStorage hat nur rund 5 MB) */
    function fassungWeg(f) { return '/_haus/demo/sticker/verlauf/' + f + '.json'; }

    /* ---------- Rumpf und Bereinigung (server.py _koerper, sauber) ---------- */
    function koerper(a, grenzeBytes) {
      var n = a.rumpf ? new Blob([a.rumpf]).size : 0;
      if (n > grenzeBytes) throw warf(413, 'groesse', 'SIZE · The request is too large.');
      if (!n) return {};
      if (a.json == null) throw warf(400, 'anfrage-unlesbar', 'INPUT · The request is not valid JSON.');
      if (typeof a.json !== 'object' || Array.isArray(a.json)) throw warf(400, 'anfrage-unlesbar', 'INPUT · The request is not an object.');
      return a.json;
    }
    var STEUER = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g;
    function kuerzen(s, n) { var z = Array.from(s); return z.length > n ? z.slice(0, n).join('') : s; }
    function sauber(o, t) {
      t = t || 0;
      if (t > 40) throw warf(400, 'eingabe', 'INPUT · The data is nested too deeply.');
      if (typeof o === 'string') return kuerzen(o.normalize('NFC').replace(STEUER, ''), 20000);
      if (Array.isArray(o)) {
        if (o.length > 5000) throw warf(400, 'eingabe', 'INPUT · Too many entries in one list.');
        return o.map(function (x) { return sauber(x, t + 1); });
      }
      if (o && typeof o === 'object') {
        var r = {};
        Object.keys(o).forEach(function (k) { r[kuerzen(sauber(String(k), t + 1), 200)] = sauber(o[k], t + 1); });
        return r;
      }
      return o;
    }
    var KONFLIKT = 'CONFLICT · This was changed in the meantime. Nothing is overwritten.';

    /* ---------- Lesen ---------- */
    D.route('GET', weg('stand'), function () { return ladeZustand().then(standAus); });
    D.route('GET', weg('verlauf'), function () {
      return verlaufLesen().then(function (l) {
        return l.slice().sort(function (a, b) { return a.fassung < b.fassung ? 1 : a.fassung > b.fassung ? -1 : 0; })
          .map(function (f) { return { fassung: f.fassung, abgeloest: f.abgeloest, wer: f.wer, notiz: f.notiz }; });
      });
    });
    D.route('GET', weg('protokoll'), function () { return protokollLesen().then(function (l) { return l.slice(-80).reverse(); }); });
    function fassungLesen(f) {
      var nicht = warf(404, 'unbekannt', 'VERSION · This earlier version is not there.');
      if (!/^[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$/.test(f || '')) return Promise.reject(nicht);
      return verlaufLesen().then(function (l) {
        var m = l.filter(function (x) { return x.fassung === f; })[0];
        if (!m) return Promise.reject(nicht);
        return D.dateiHolen(fassungWeg(f)).then(function (b) { return b ? b.text().then(JSON.parse) : null; }).then(function (d) {
          if (d) return d;
          return D.stand('/api/fassung/' + K + '/' + WZ + '/' + f).catch(function () { return Promise.reject(nicht); });
        });
      });
    }
    D.route('GET', new RegExp('^/(?:api/fassung/' + K + '/' + WZ + '|_werkzeuge/' + WZ + '/api/fassung)/([^/]+)$'), function (a) { return fassungLesen(a.treffer[1]); });

    /* ---------- Grundstand, Entwurf, Verwerfen, Zurückholen (speicher.py) ---------- */
    D.route('POST', weg('grundstand'), function (a) {
      var k = sauber(koerper(a, 3 * MB));
      if (!('daten' in k)) return warf(400, 'anfrage-unvollstaendig', 'INPUT · «daten» is missing.');
      return schritt(function (z, pr) {
        if (z.live != null || z.entwurf != null) return warf(409, 'konflikt', 'CONFLICT · There is already a published version. Nothing is overwritten.');
        z.live = k.daten;
        vermerk(pr, 'grundstand', k.wer, { kennung: D.kennung(k.daten, 16) });
        return standAus(z);
      });
    });
    D.route('PUT', weg('entwurf'), function (a) {
      var k = sauber(koerper(a, 3 * MB));
      if (!('daten' in k)) return warf(400, 'anfrage-unvollstaendig', 'INPUT · «daten» is missing.');
      var im = String(a.kopf.get('If-Match') || '').replace(/^"+|"+$/g, '');
      var erwartet = 'erwartet' in k ? k.erwartet : (im || null);
      return schritt(function (z, pr) {
        var s = standAus(z), jetzt = s.kennung_entwurf || s.kennung_live;
        if (jetzt != null && erwartet !== jetzt) return warf(409, 'konflikt', KONFLIKT);
        z.entwurf = k.daten;
        vermerk(pr, 'entwurf', k.wer, { kennung: D.kennung(k.daten, 16) });
        return standAus(z);
      });
    });
    D.route('DELETE', weg('entwurf'), function (a) {
      var k = sauber(koerper(a, 3 * MB));
      return schritt(function (z, pr) { z.entwurf = null; vermerk(pr, 'verworfen', k.wer); return standAus(z); });
    });
    D.route('POST', weg('zurueckholen'), function (a) {
      var k = sauber(koerper(a, 3 * MB)), f = String(k.fassung || '');
      return fassungLesen(f).then(function (fa) {
        return schritt(function (z, pr) { z.entwurf = fa.daten; vermerk(pr, 'zurueckgeholt', k.wer, { fassung: f }); return standAus(z); });
      });
    });

    /* ---------- Veröffentlichen (server.py veroeffentlichen + speicher.veroeffentlichen) ---------- */
    function bytesAus(d) {
      if (d.kodierung === 'base64') {
        var roh;
        try { roh = atob(String(d.inhalt || '').replace(/[^A-Za-z0-9+/=]/g, '')); } catch (e) { throw warf(422, 'datei', 'FILE · A file cannot be read.'); }
        var u = new Uint8Array(roh.length);
        for (var i = 0; i < roh.length; i++) u[i] = roh.charCodeAt(i);
        return u;
      }
      return new TextEncoder().encode(String(d.inhalt || ''));
    }
    function gleicheBytes(a, b) { if (!a || !b || a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
    function zeitstempel() { return D.jetzt().replace(/-/g, '').replace('T', '-').replace(/:/g, ''); }
    /* Eine Druckdatei vorab (Worker «druckteil»): roh, liegt danach im Cache; der Abschluss «veroeffentlichen» schaltet mit index.json um */
    D.route('POST', weg('druckteil'), function (a) {
      var pfad = String(a.suche.get('pfad') || '').replace(/^\/+/, '').slice(0, 200);
      if (!ERLAUBT.test(pfad) || !/\.pdf$/.test(pfad)) return warf(422, 'datei', 'FILE · This path is not allowed: ' + pfad.slice(0, 80));
      return ladeZustand().then(function (z) {
        var s = standAus(z), erwartet = a.suche.get('erwartet');
        if (!s.offen) return warf(409, 'nichts-offen', 'Nothing changed, nothing published.');
        if (erwartet && erwartet !== (s.kennung_entwurf || s.kennung_live)) return warf(409, 'konflikt', KONFLIKT);
        if (!a.blob) return warf(422, 'datei', 'FILE · A print file is not a PDF.');
        return a.blob.arrayBuffer().then(function (buf) {
          var b = new Uint8Array(buf);
          if (b.length > 25 * MB) return warf(422, 'datei', 'FILE · A file is larger than 25 MB.');
          if (String.fromCharCode.apply(null, b.subarray(0, 5)) !== '%PDF-') return warf(422, 'datei', 'FILE · A print file is not a PDF.');
          return D.dateiAblegen('/' + pfad, new Blob([b], { type: 'application/pdf' }), 'application/pdf').then(function () {
            var v = (D.lies('sticker:dateien') || []).slice(); if (v.indexOf(pfad) < 0) v.push(pfad); D.schreib('sticker:dateien', v);
            return { ok: true, pfad: pfad, geschrieben: true };
          });
        });
      });
    });
    D.route('POST', weg('veroeffentlichen'), function (a) {
      if (laeuft) return warf(409, 'laeuft', 'BUSY · Publishing is already running. Wait a moment.');
      laeuft = true;
      return Promise.resolve().then(function () {
        var k = koerper(a, 40 * MB), roheDateien = k.dateien;
        delete k.dateien;
        k = sauber(k);
        if (Array.isArray(roheDateien) && roheDateien.length > 5000) throw warf(400, 'eingabe', 'INPUT · Too many entries in one list.');
        var dateien = (Array.isArray(roheDateien) ? roheDateien : []).filter(function (d) { return d && typeof d === 'object'; }).map(function (d) {
          return { pfad: kuerzen(sauber(String(d.pfad || '')), 200), kodierung: d.kodierung === 'base64' ? 'base64' : 'text', inhalt: String(d.inhalt || '') };
        });
        return ladeZustand().then(function (z0) {
          var s = standAus(z0);
          if (!s.offen) throw warf(409, 'nichts-offen', 'Nothing changed, nothing published.');
          if (k.erwartet != null && k.erwartet !== (s.kennung_entwurf || s.kennung_live)) throw warf(409, 'konflikt', KONFLIKT);
          var neu = {}, reihe = [];
          dateien.forEach(function (d) {
            var pfad = d.pfad.replace(/^\/+/, '');
            if (!ERLAUBT.test(pfad)) throw warf(422, 'datei', 'FILE · This path is not allowed: ' + pfad.slice(0, 80));
            var b = bytesAus(d);
            if (b.length > 25 * MB) throw warf(422, 'datei', 'FILE · A file is larger than 25 MB.');
            if (/\.pdf$/.test(pfad) && String.fromCharCode.apply(null, b.subarray(0, 5)) !== '%PDF-') throw warf(422, 'datei', 'FILE · A print file is not a PDF.');
            if (!(pfad in neu)) reihe.push(pfad);
            neu[pfad] = b;
          });
          var vorhanden = (D.lies('sticker:dateien') || []).slice(), liste = null, behalten = null;
          if (LISTE in neu) {
            try { liste = JSON.parse(new TextDecoder().decode(neu[LISTE])); } catch (e) { throw warf(422, 'datei', 'FILE · The list of print files cannot be read.'); }
            behalten = [LISTE].concat(((liste && liste.sticker) || []).map(function (x) { return 'drucksachen/sticker/editor/' + String(x.pdf || ''); }));
            var fehlt = behalten.filter(function (p) { return p !== LISTE && !(p in neu) && vorhanden.indexOf(p) < 0; });
            if (fehlt.length) throw warf(422, 'datei', 'FILE · Print files are missing: ' + fehlt.sort().join(', ').slice(0, 200));
          }
          var geschrieben = [], gleich = 0, altIndex = D.lies('sticker:index-text');
          // nur Geändertes schreiben (Byte für Byte), dann nicht mehr Genanntes entfernen
          return reihe.reduce(function (p, pfad) {
            return p.then(function () {
              if (pfad === LISTE) {
                var t = new TextDecoder().decode(neu[pfad]);
                if (altIndex === t) { gleich++; return; }
                geschrieben.push(pfad); return;
              }
              return D.dateiHolen('/' + pfad).then(function (alt) { return alt ? alt.arrayBuffer() : null; }).then(function (buf) {
                if (buf && gleicheBytes(new Uint8Array(buf), neu[pfad])) { gleich++; return; }
                geschrieben.push(pfad);
              });
            });
          }, Promise.resolve()).then(function () {
            var raus = behalten ? vorhanden.filter(function (p) { return behalten.indexOf(p) < 0; }) : [];
            return schritt(function (z, pr, vl) {
              var st = standAus(z);
              if (st.entwurf == null || !st.offen) return warf(409, 'nichts-offen', 'Nothing changed, nothing published.');
              if (st.kennung_entwurf !== s.kennung_entwurf) return warf(409, 'konflikt', KONFLIKT);   // speicher.veroeffentlichen(erwartet=s['kennung_entwurf'])
              var ts = zeitstempel(), notiz = kuerzen(String(k.notiz || ''), 300), ablage = Promise.resolve();
              if (st.live != null) {
                var fassung = ts + '-' + st.kennung_live, eintrag = { fassung: fassung, abgeloest: D.jetzt(), wer: k.wer || '', notiz: notiz };
                for (var i = vl.length - 1; i >= 0; i--) if (vl[i].fassung === fassung) vl.splice(i, 1);
                vl.push(eintrag);
                ablage = D.dateiAblegen(fassungWeg(fassung), new Blob([JSON.stringify(Object.assign({}, eintrag, { daten: st.live }))], { type: 'application/json' }), 'application/json');
              }
              // Dateien der Website (Cache; Service Worker liefert sie an die Links)
              var schreiben = geschrieben.map(function (pfad) {
                if (pfad === LISTE) { D.schreib('sticker:index', liste); D.schreib('sticker:index-text', new TextDecoder().decode(neu[pfad])); return null; }
                return D.dateiAblegen('/' + pfad, new Blob([neu[pfad]], { type: 'application/pdf' }), 'application/pdf');
              });
              raus.forEach(function (pfad) { schreiben.push(D.dateiWeg('/' + pfad)); geschrieben.push(pfad); });
              var jetzt = vorhanden.filter(function (p) { return raus.indexOf(p) < 0; });
              Object.keys(neu).forEach(function (p) { if (p !== LISTE && jetzt.indexOf(p) < 0) jetzt.push(p); });
              D.schreib('sticker:dateien', jetzt);
              z.live = z.entwurf; z.entwurf = null;
              vermerk(pr, 'veroeffentlicht', k.wer, { kennung: st.kennung_entwurf, notiz: notiz });
              return Promise.all(schreiben.concat([ablage])).then(function () {
                var antwort = standAus(z);
                antwort.website = { geschrieben: geschrieben, gleich: gleich, fassung: ts, adresse: '/drucksachen/sticker/editor/' };
                return antwort;
              });
            });
          });
        });
      }).then(function (x) { laeuft = false; return x; }, function (e) { laeuft = false; throw e; });
    });

    /* Veröffentlichte Druckdateien: index.json (Stand) und PDFs (Cache). Auch HEAD (Prüfseite) */
    D.route('GET', /^\/drucksachen\/sticker\/editor\/([^/]+)$/, function (a) {
      var nicht = D.antwort({ fehler: 'Not found', stichwort: 'nicht-gefunden' }, 404);
      if (a.treffer[1] === 'index.json') { var i = D.lies('sticker:index'); return i ? i : nicht; }
      return D.dateiHolen(a.pfad).then(function (b) { return b ? D.antwort(b, 200, 'application/pdf') : nicht; });
    });

    /* Links «Download PDF» (<a href download>): der Download-Manager des Browsers holt die Adresse selbst beim Server, am Service Worker vorbei
       (Prüfung 29.11.2026: Chromium fragt /drucksachen/sticker/editor/<id>.pdf beim statischen Server an, 404, Download abgebrochen).
       Darum gibt die Demo abgelegte Druckdateien beim Klick als blob:-Adresse weiter, mit dem Dateinamen aus download="…". */
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href][download]');
      if (!a || a.hasAttribute('data-haus-demo-dl') || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
      if (u.origin !== location.origin) return;
      var rel = D.relativ(u);
      if (!/^\/drucksachen\/sticker\/editor\/[^/]+\.pdf$/.test(rel)) return;
      e.preventDefault();
      D.dateiHolen(rel).then(function (b) {
        var t = document.createElement('a'), url = b ? URL.createObjectURL(b) : a.href;
        t.href = url; t.download = a.getAttribute('download') || rel.split('/').pop(); t.setAttribute('data-haus-demo-dl', ''); t.hidden = true;
        document.body.appendChild(t); t.click(); t.remove();
        if (b) setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      });
    }, true);

    /* ---------- Foto hochladen (server.py hochladen) ---------- */
    function artAus(u) {
      if (u[0] === 0xFF && u[1] === 0xD8) return 'jpg';
      if (u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4E && u[3] === 0x47) return 'png';
      if (String.fromCharCode.apply(null, u.subarray(0, 4)) === 'RIFF' && String.fromCharCode.apply(null, u.subarray(8, 12)) === 'WEBP') return 'webp';
      return null;
    }
    function sha256(blob) {
      return blob.arrayBuffer().then(function (buf) {
        if (!(window.crypto && crypto.subtle)) throw new Error('kein crypto');
        return crypto.subtle.digest('SHA-256', buf);
      }).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); },
        function () { return D.hashBytes(blob, 40); });
    }
    var TYP = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
    D.route('POST', new RegExp('^/(?:api/x/sticker/hochladen/' + K + '|_werkzeuge/sticker/api/hochladen)$'), function (a) {
      var k = koerper(a, Math.floor(25 * MB * 1.4) + 4096);
      var roh = String(k.daten || ''), m = /^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/.exec(roh);
      if (!m) return warf(422, 'bild-art', 'PHOTO · That is not a photo (JPG, PNG or WebP).');
      var u;
      try { var s = atob(m[2].replace(/[^A-Za-z0-9+/=]/g, '')); u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); }
      catch (e) { return warf(400, 'bild-kaputt', 'PHOTO · This photo cannot be read.'); }
      if (u.length > 25 * MB) return warf(413, 'bild-gross', 'PHOTO · The photo is larger than 25 MB.');
      var art = artAus(u);
      var blob = new Blob([u], { type: art ? TYP[art] : m[1] });
      return createImageBitmap(blob).then(function (bild) { var g = [bild.width, bild.height]; try { bild.close(); } catch (e) {} return g; }, function () { return null; }).then(function (g) {
        if (!g) return warf(400, 'bild-kaputt', 'PHOTO · This photo cannot be read.');
        if (!art) return warf(422, 'bild-art', 'PHOTO · That is not a photo (JPG, PNG or WebP).');
        var w = g[0], h = g[1];
        if (Math.max(w, h) < 900) return warf(422, 'bild-klein', 'PHOTO · Das Foto ist nur ' + Math.max(w, h) + ' Pixel breit. Es braucht mindestens 900.');
        return sha256(blob).then(function (hex) {
          var b = 'u-' + hex.slice(0, 12);
          return D.dateiHolen('/_werkzeuge/api/foto/' + b).then(function (schon) {
            return schon ? true : D.dateiAblegen('/_werkzeuge/api/foto/' + b, blob, TYP[art]);
          }).then(function () {
            var alt = kuerzen(sauber(String(k.alt || k.name || '')), 200);
            // Adresse mit dem Präfix des Hauses, damit <img src>, SVG <image href> und die PDF-Bilder sie finden
            return { b: b, w: w, h: h, alt: alt, art: art, groesse: u.length, adresse: D.absolut('/_werkzeuge/api/foto/' + b) };
          });
        });
      });
    });
    D.route('GET', /^\/_werkzeuge\/api\/foto\/(u-[0-9a-f]{12})$/, function (a) {
      return D.dateiHolen(a.pfad).then(function (b) { return b ? D.antwort(b) : D.antwort({ fehler: 'Not found', stichwort: 'nicht-gefunden' }, 404); });
    });

    /* ---------- Seitenleiste «Published <Datum>», Prüfseite ---------- */
    D.route('GET', /^\/_werkzeuge\/sticker\/api\/website$/, function () {
      return window.fetch(D.absolut('/_werkzeuge/bureau/api/ueberblick'), { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (o) {
        var z = o.zuletzt || {};
        if (typeof z !== 'object') throw new Error('form');
        return { zuletzt: z.zeit || '', aenderungen: o.aenderungen || 0 };
      }).catch(function () { return { zuletzt: '', aenderungen: 0 }; });
    });
    D.route('GET', /^\/_werkzeuge\/sticker\/api\/fehler$/, function () { return { fehler: [] }; });
    D.route('GET', /^\/_werkzeuge\/api\/zustand$/, function () {
      return { ok: true, ort: 'demo', ziel: 'demo', speicher: 'browser', besucher: false, grenzen: { lesen: 900, schreiben: 60, veroeffentlichen: 8 } };
    });
  })();


})();
