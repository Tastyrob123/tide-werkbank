/* unterbau/weg.js · Weiche der Werkzeuge zwischen lokal und online (Vertrag: ../WEGE.md, Abschnitt 0 und 1).
   Lokal (Python-Server 9801–9809) gibt es kein window.HAUS_UNTERBAU: dann tut dieses Skript nichts, jede Anfrage geht wie bisher an den Server.
   Online setzt der Worker window.HAUS_UNTERBAU vor dieses Skript und dieses Skript als erstes nach ts-sicher.js in jede Werkzeug-Seite.
   Dann bilden die Wege der Werkzeuge (Vorlage: _haus/demo/wege/*.js, Schnittstelle wie demo.js) den Server im Browser nach, aber der Speicher ist
   der Speicher des Hauses im Worker statt des Browsers:
     · Beim Laden holt weg.js den Zustand (/_unterbau/api/zustand) in den Arbeitsspeicher; Wege warten darauf. D.lies bleibt sofort lesbar.
     · Was ein Weg schreibt (D.schreib, D.weg, D.dateiAblegen, D.dateiWeg), geht als ein Paket an /_unterbau/api/schreiben, mit dem Etag, der beim
       Lesen galt. Erst wenn der Worker es bestätigt, bekommt das Werkzeug seine Antwort. Ganz oder gar nicht.
     · 409: In einem anderen Fenster wurde inzwischen gespeichert. Nichts wird überschrieben, das Werkzeug bekommt die Meldung, die Eingabe bleibt stehen.
     · Netz weg: Meldung, nichts gilt als gespeichert, die Eingabe bleibt stehen.
     · Schreibwege ohne Regel gehen an den Worker (dort: Speicher-Wege der Vorlage oder 501).
   Die Werkzeuge merken davon nichts: sie rufen dieselben Adressen wie lokal. */
(function () {
  'use strict';
  var U = window.HAUS_UNTERBAU;
  if (!U || window.HAUS_WEG) return;
  var KURZ = U.kurz || U.haus, SPRACHE = U.sprache || 'en';
  var MODULE_IM_WORKER = U.module || [];
  var echtFetch = window.fetch.bind(window);
  var BASIS = '';
  function T(de, en) { return SPRACHE === 'de' ? de : en; }

  // ------------------------------------------------------------------ Zustand im Arbeitsspeicher
  var E = {};          // name → { wert, etag }
  var F = {};          // pfad → { etag, hash, art, groesse, website }
  var offen = neuesPaket();
  function neuesPaket() { return { eintraege: {}, dateien: {}, weg: {}, ohneEtag: {} }; }
  var zustandFehler = null;

  function zustandHolen() {
    var ab = window.AbortController ? new AbortController() : null;
    var uhr = setTimeout(function () { if (ab) ab.abort(); }, 15000);
    return echtFetch('/_unterbau/api/zustand', { cache: 'no-store', credentials: 'same-origin', signal: ab ? ab.signal : undefined })
      .then(function (r) {
        clearTimeout(uhr);
        if (r.status === 401) { zustandFehler = 'anmeldung'; zurAnmeldung(); throw new Error('ANMELDUNG'); }
        if (!r.ok) { zustandFehler = 'server'; throw new Error('ZUSTAND ' + r.status); }
        return r.json();
      })
      .then(function (z) { E = z.eintraege || {}; F = z.dateien || {}; zustandFehler = null; spiegelLaden(); fotosLaden(); return true; },
        function (e) { clearTimeout(uhr); if (!zustandFehler) zustandFehler = 'netz'; throw e; });
  }
  var bereit = zustandHolen();
  bereit.catch(function () {});

  function zurAnmeldung() {
    if (window.top !== window) return;
    location.href = '/_unterbau/anmelden?weiter=' + encodeURIComponent(location.pathname + location.search);
  }

  // ------------------------------------------------------------------ Lesen und Schreiben (Schnittstelle wie demo.js)
  function kopie(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function lies(k) {
    if (has(offen.eintraege, k)) return offen.eintraege[k] === null ? undefined : kopie(offen.eintraege[k]);
    return has(E, k) ? kopie(E[k].wert) : undefined;
  }
  function schreib(k, wert) { offen.eintraege[k] = wert === undefined ? null : kopie(wert); spaeterSenden(); return true; }
  function weg(k) { offen.eintraege[k] = null; spaeterSenden(); }
  function alleSchluessel() {
    var l = Object.keys(E).filter(function (k) { return !(has(offen.eintraege, k) && offen.eintraege[k] === null); });
    Object.keys(offen.eintraege).forEach(function (k) { if (offen.eintraege[k] !== null && l.indexOf(k) < 0) l.push(k); });
    return l;
  }

  // ------------------------------------------------------------------ Dateien (liegen im Speicher des Hauses, der Worker liefert sie unter ihrem Weg aus)
  function dataZuBlob(d) {
    var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(d || ''); if (!m) return new Blob([]);
    var roh = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), a = new Uint8Array(roh.length);
    for (var i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
    return new Blob([a], { type: m[1] || 'application/octet-stream' });
  }
  function alsDataUrl(blob) { return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = nein; r.readAsDataURL(blob); }); }
  function dateiAblegen(rel, blob, art) {
    if (!(blob instanceof Blob)) blob = typeof blob === 'string' && /^data:/.test(blob) ? dataZuBlob(blob) : new Blob([blob], { type: art || 'application/octet-stream' });
    delete offen.weg[rel];
    offen.dateien[rel] = { blob: blob, art: art || blob.type || '' };
    spaeterSenden();
    return Promise.resolve(true);
  }
  function dateiHolen(rel) {
    if (has(offen.dateien, rel)) return Promise.resolve(offen.dateien[rel].blob);
    if (offen.weg[rel] || !has(F, rel)) return Promise.resolve(null);
    return echtFetch(rel, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.blob() : null; }, function () { return null; });
  }
  function dateiWeg(rel) { delete offen.dateien[rel]; if (has(F, rel)) offen.weg[rel] = true; spaeterSenden(); return Promise.resolve(true); }
  function dateiIndex() { return Object.keys(F).concat(Object.keys(offen.dateien)); }

  // ------------------------------------------------------------------ Senden: alles eines Wegs in einem Paket
  var GRENZE_DATEI = 25 * 1024 * 1024, GRENZE_PAKET = 26 * 1024 * 1024;
  var imWeg = 0, uhrSenden = null;
  function spaeterSenden() { if (imWeg) return; clearTimeout(uhrSenden); uhrSenden = setTimeout(function () { senden({}).catch(function () {}); }, 0); }
  var kette = Promise.resolve();
  /* senden() → Promise { ok: true } oder { ok: false, antwort: Response } (Meldung für das Werkzeug) */
  function senden(info) {
    var p = kette.then(function () { return sendenJetzt(info || {}); });
    kette = p.catch(function () {});
    return p;
  }
  function sendenJetzt(info) {
    var paket = offen; offen = neuesPaket();
    var namen = Object.keys(paket.eintraege), pfade = Object.keys(paket.dateien), wegPfade = Object.keys(paket.weg);
    if (!namen.length && !pfade.length && !wegPfade.length) return Promise.resolve({ ok: true });
    var plan = { werkzeug: info.werkzeug || werkzeugVon(location.pathname), weg: info.weg || '', notiz: info.notiz || '', eintraege: [], dateien: [], weg_dateien: [] };
    var form = new FormData(), summe = 0;
    namen.forEach(function (n) {
      plan.eintraege.push({ name: n, wert: paket.eintraege[n], erwartet: paket.ohneEtag[n] ? null : (has(E, n) ? E[n].etag : 0) });
      summe += JSON.stringify(paket.eintraege[n] === undefined ? null : paket.eintraege[n]).length;
    });
    for (var i = 0; i < pfade.length; i++) {
      var d = paket.dateien[pfade[i]];
      if (d.blob.size > GRENZE_DATEI) return Promise.resolve({ ok: false, antwort: fehler(413, 'zu-gross', T('GRÖSSE · Eine Datei hat höchstens 25 MB.', 'SIZE · A file can be at most 25 MB.')) });
      summe += d.blob.size;
      form.append('d' + i, d.blob, pfade[i].split('/').pop().split('?')[0] || 'datei');
      plan.dateien.push({ pfad: pfade[i], art: d.art, teil: 'd' + i, erwartet: has(F, pfade[i]) ? F[pfade[i]].etag : 0 });
    }
    wegPfade.forEach(function (p) { plan.weg_dateien.push({ pfad: p, erwartet: has(F, p) ? F[p].etag : null }); });
    if (summe > GRENZE_PAKET) return Promise.resolve({ ok: false, antwort: fehler(413, 'zu-gross', T('GRÖSSE · Das ist zu gross für einmal Speichern (höchstens 26 MB).', 'SIZE · This is too large to save at once (at most 26 MB).')) });
    form.append('plan', JSON.stringify(plan));
    var ab = window.AbortController ? new AbortController() : null;
    var uhr = setTimeout(function () { if (ab) ab.abort(); }, 60000);
    return echtFetch('/_unterbau/api/schreiben', { method: 'POST', body: form, credentials: 'same-origin', cache: 'no-store', signal: ab ? ab.signal : undefined })
      .then(function (r) {
        clearTimeout(uhr);
        return r.json().catch(function () { return {}; }).then(function (a) {
          if (r.ok && a.ok) {
            namen.forEach(function (n) {
              if (paket.eintraege[n] === null) delete E[n];
              else E[n] = { wert: paket.eintraege[n], etag: (a.etags && a.etags[n]) || ((has(E, n) ? E[n].etag : 0) + 1) };
            });
            pfade.forEach(function (p) { F[p] = { etag: (a.dateien && a.dateien[p]) || 1, art: paket.dateien[p].art, groesse: paket.dateien[p].blob.size }; });
            wegPfade.forEach(function (p) { delete F[p]; });
            return { ok: true, webstand: a.webstand || null };
          }
          if (r.status === 401) { zurAnmeldung(); return { ok: false, antwort: fehler(401, 'anmeldung', T('ANMELDUNG · Bitte melden Sie sich neu an. Ihre Eingaben stehen noch da.', 'SIGN IN · Please sign in again. Your entries are still here.')) }; }
          if (r.status === 409) return { ok: false, antwort: fehler(409, 'konflikt', T('KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Nichts wurde überschrieben. Lade die Seite neu, um den neuen Stand zu sehen.', 'CONFLICT · Someone saved this in another window in the meantime. Nothing was overwritten. Reload the page to see the latest version.'), { konflikt: a.konflikt || [] }) };
          return { ok: false, antwort: fehler(r.status || 500, a.stichwort || 'server', a.fehler || T('SERVER · Speichern hat nicht geklappt.', 'SERVER · Saving did not work.')) };
        });
      }, function () {
        clearTimeout(uhr);
        return { ok: false, antwort: fehler(503, 'netz', T('NETZ · Keine Verbindung. Nichts wurde gespeichert, Ihre Eingabe steht noch da. Versuchen Sie es gleich noch einmal.', 'NETWORK · No connection. Nothing was saved, your entry is still here. Please try again in a moment.')) };
      });
  }
  function werkzeugVon(p) { var m = /^\/_werkzeuge\/([a-z-]+)\//.exec(p || ''); return m ? m[1] : ''; }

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

  // ------------------------------------------------------------------ Stände (GET-Wege): gespeicherter Stand, sonst die ausgelieferte Datei
  var holend = {};
  function stand(rel, ersatz) {
    var s = lies('stand:' + rel);
    if (s !== undefined) return Promise.resolve(kopie(s));
    if (!holend[rel]) holend[rel] = echtFetch(absolut(rel), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) { delete holend[rel]; return JSON.parse(t); }, function (e) { delete holend[rel]; if (ersatz !== undefined) return kopie(ersatz); throw e; });
    return holend[rel].then(kopie);
  }
  /* Stand eines Wegs ablegen. Liest die öffentliche Website ihn (chat/antworten.json von Inquiries & chat), wird er zusätzlich eine Datei der Website:
     die Gäste bekommen ihn ohne weg.js direkt vom Worker bzw. von Pages. */
  var WEBSITE_STAND = /^\/_werkzeuge\/reception\/chat\//;
  function setzeStand(rel, daten) {
    schreib('stand:' + rel, daten);
    if (WEBSITE_STAND.test(rel)) dateiAblegen(rel, new Blob([JSON.stringify(daten)], { type: 'application/json; charset=utf-8' }), 'application/json; charset=utf-8');
  }
  function sortiert(x) { if (Array.isArray(x)) return x.map(sortiert); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { o[k] = sortiert(x[k]); }); return o; } return x; }
  function kennung(d, laenge) {
    var s = JSON.stringify(sortiert(d === undefined ? null : d)), h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x2545f491, h4 = 0x9e3779b9;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822507); h3 = Math.imul(h3 ^ c, 3266489909); h4 = Math.imul(h4 ^ c, 668265263); }
    return [h1, h2, h3, h4].map(function (h) { return ('0000000' + (h >>> 0).toString(16)).slice(-8); }).join('').slice(0, laenge || 16);
  }
  function hashBytes(blob, laenge) {
    return blob.arrayBuffer().then(function (buf) {
      return crypto.subtle.digest('SHA-1', buf).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); });
    }).then(function (h) { return h.slice(0, laenge || 40); });
  }
  function z2(n) { return ('0' + n).slice(-2); }
  function jetzt() { var d = new Date(); return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate()) + 'T' + z2(d.getHours()) + ':' + z2(d.getMinutes()) + ':' + z2(d.getSeconds()); }
  function heute() { return jetzt().slice(0, 10); }
  function relativ(url) { var p = url.pathname; try { p = decodeURIComponent(p); } catch (e) {} return p; }
  function absolut(rel) { return BASIS + rel; }

  // ------------------------------------------------------------------ Wege
  var routen = [], durch = [];
  function route(methode, muster, fn) { routen.push({ m: methode, re: muster, fn: fn }); }
  /* Weg, den online der Worker beantwortet, auch wenn die Vorlage eine Regel dafür hat (Fehlermelder, Visitors) */
  function durchlassen(methode, muster) { durch.push({ m: methode, re: muster }); }
  function passt(x, methode, rel) { return (x.m === '*' || x.m === methode || (x.m === 'GET' && methode === 'HEAD')) && x.re.exec(rel); }

  var LOKAL = /^(127\.0\.0\.1|localhost|\[::1\]|0\.0\.0\.0)$/;
  var schreibKette = Promise.resolve();
  function wegFetch(eingabe, optionen) {
    var anf;
    try { anf = (typeof Request !== 'undefined' && eingabe instanceof Request) ? eingabe : new Request(eingabe, optionen); }
    catch (e) { return echtFetch(eingabe, optionen); }
    var url = new URL(anf.url, location.href);
    // Adressen der lokalen Werkzeug-Server (127.0.0.1:98xx, TIDE) zeigen online auf diese Adresse
    if (LOKAL.test(url.hostname) && url.origin !== location.origin && /^98\d\d$/.test(url.port)) {
      var neu = location.origin + url.pathname + url.search;
      return wegFetch(new Request(neu, anf));
    }
    if (url.origin !== location.origin) return echtFetch(eingabe, optionen);
    var methode = (anf.method || 'GET').toUpperCase(), rel = relativ(url);
    for (var j = 0; j < durch.length; j++) if (passt(durch[j], methode, rel)) return echtFetch(anf);
    var r = null, treffer = null;
    for (var i = 0; i < routen.length; i++) if ((treffer = passt(routen[i], methode, rel))) { r = routen[i]; break; }
    // Werkzeug mit Modul im Worker (worker/src/wege/<werkzeug>.js): erst der Worker, die Regel hier nur, wenn kein Modul den Weg übernimmt
    var mw = rel.match(/^\/_werkzeuge\/([a-z-]+)\/api\//);
    if (mw && MODULE_IM_WORKER.indexOf(mw[1]) >= 0 && (r || (methode !== 'GET' && methode !== 'HEAD'))) {
      // ohne Regel hier (Schreibweg, den das Werkzeug selbst beim Worker aufruft, z. B. Edit website): ohne X-Weg-Modul, nur die Wiederholung unten
      var r0 = r, t0 = treffer, kopie = r ? anf.clone() : null, h = new Headers(anf.headers); if (r) h.set('X-Weg-Modul', '1');
      // Rechenzeit in Teilen (10 ms im kostenlosen Plan): ein Modul, das erst seine Daten laden musste, antwortet 503 mit X-Unterbau-Nochmal
      // und hat nichts geschrieben; dann dieselbe Anfrage noch einmal (höchstens dreimal), die Daten liegen jetzt im Worker bereit.
      var vorrat = [anf.clone(), anf.clone(), anf.clone()];
      var senden = function (q) {
        return echtFetch(new Request(q, { headers: h })).then(function (a) {
          if (r0 && a.status === 404 && a.headers.get('X-Unterbau-Modul') === 'nein') return wegAusfuehren(r0, t0, kopie, url, methode, rel);
          if (a.status === 503 && a.headers.get('X-Unterbau-Nochmal') === '1' && vorrat.length) return senden(vorrat.shift());
          return a;
        });
      };
      if (!r) return bereit.then(function () { return senden(anf); }, function () { return senden(anf); });
      return senden(anf);
    }
    if (!r && (methode === 'GET' || methode === 'HEAD')) {
      return bereit.then(function () {
        var gespeichert = lies('stand:' + rel);
        if (gespeichert !== undefined && methode === 'GET') return antwort(gespeichert);
        return echtFetch(anf);
      }, function () { return echtFetch(anf); });
    }
    if (!r) return bereit.then(function () { return echtFetch(anf); }, function () { return echtFetch(anf); });
    var lesend = methode === 'GET' || methode === 'HEAD';
    var lauf = function () { return wegAusfuehren(r, treffer, anf, url, methode, rel); };
    if (lesend) return lauf();
    // Schreibwege nacheinander: das Paket eines Wegs ist gesendet, bevor der nächste liest
    var p = schreibKette.then(lauf, lauf);
    schreibKette = p.catch(function () {});
    return p;
  }

  function wegAusfuehren(r, treffer, anf, url, methode, rel) {
    var kopf = anf.headers.get('Content-Type') || '';
    var lesen = methode === 'GET' || methode === 'HEAD' ? Promise.resolve(null)
      : /multipart\/form-data/i.test(kopf) ? anf.formData().then(function (f) { return { formular: f }; }, function () { return {}; })
      : /^(image|application\/octet-stream|application\/pdf|font|video|audio)/i.test(kopf) ? anf.blob().then(function (b) { return { blob: b }; })
      : anf.text().then(function (t) { return { text: t }; });
    return Promise.all([lesen, bereit.then(function () { return null; }, function (e) { return e; })]).then(function (x) {
      if (x[1]) {
        if (zustandFehler === 'anmeldung') return fehler(401, 'anmeldung', T('ANMELDUNG · Bitte melden Sie sich an.', 'SIGN IN · Please sign in.'));
        bereit = zustandHolen(); bereit.catch(function () {});   // beim nächsten Versuch neu holen
        return fehler(503, 'netz', T('NETZ · Der Speicher des Hauses ist gerade nicht erreichbar. Ihre Eingabe steht noch da. Versuchen Sie es gleich noch einmal.', 'NETWORK · The house storage cannot be reached right now. Your entry is still here. Please try again in a moment.'));
      }
      var inhalt = x[0] || {}, json = null;
      if (inhalt.text) { try { json = JSON.parse(inhalt.text); } catch (e) {} }
      var a = { methode: methode, pfad: rel, url: url, suche: url.searchParams, rumpf: inhalt.text || '', json: json, formular: inhalt.formular || null, blob: inhalt.blob || null, treffer: treffer, kopf: anf.headers };
      var vorher = offen; offen = neuesPaket();   // nur, was dieser Weg schreibt, geht in sein Paket
      imWeg++;
      return Promise.resolve().then(function () { return r.fn(a); }).then(function (erg) {
        imWeg--;
        var antw = erg instanceof Response ? erg : antwort(erg);
        if (!antw.ok) { offen = vorher; return antw; }   // Weg meldet selbst einen Fehler: nichts schreiben
        var meins = offen; offen = vorher;
        zusammen(meins);
        return senden({ weg: methode + ' ' + rel, werkzeug: werkzeugVon(rel) || werkzeugVon(location.pathname) }).then(function (s) {
          if (s.ok) return antw;
          /* Lesewege legen höchstens Beispiele an (z. B. Inquiries & chat): klappt das nicht (zwei Fenster gleichzeitig), gilt die Antwort trotzdem,
             der Zustand wird neu geholt. */
          if (methode === 'GET' || methode === 'HEAD') { bereit = zustandHolen(); bereit.catch(function () {}); return antw; }
          return s.antwort;
        });
      }, function (e) {
        imWeg--; offen = vorher;
        if (e instanceof Response) return e;
        console.warn('[weg]', methode, rel, e);
        return fehler(500, 'weg', String(e && e.message || e));
      });
    });
  }
  /* Paket eines Wegs vor das, was ausserhalb eines Wegs schon wartet */
  function zusammen(p) {
    ['eintraege', 'dateien', 'weg', 'ohneEtag'].forEach(function (k) { for (var n in p[k]) offen[k][n] = p[k][n]; });
    for (var d in p.dateien) delete offen.weg[d];
    for (var w in p.weg) delete offen.dateien[w];
  }

  window.fetch = wegFetch;

  // ------------------------------------------------------------------ Print & feed: Entwürfe im Browser (localStorage «ds-…») auch im Speicher des Hauses
  /* Print & feed speichert seine Entwürfe selbst im Browser. Damit sie auf jedem Gerät da sind, schreibt weg.js jede Änderung an «ds-…» zusätzlich in den
     Speicher des Hauses (imprimerie:ls:<schlüssel>, ohne Etag: der letzte Stand gilt) und legt beim Öffnen den Stand des Hauses in den Browser. */
  /* ts-sicher prüft den lokalen Speicher mit ds-__probe. Diese Probe bleibt im Browser. */
  var SPIEGEL = /^ds-(?!__probe$)/, SPIEGEL_NAME = 'imprimerie:ls:';
  function spiegelLaden() {
    if (werkzeugVon(location.pathname) !== 'imprimerie') return;
    Object.keys(E).forEach(function (n) {
      if (n.indexOf(SPIEGEL_NAME) !== 0) return;
      var k = n.slice(SPIEGEL_NAME.length), v = E[n].wert;
      if (!SPIEGEL.test(k)) return;
      if (window.DS_LS && window.DS_LS.merke) window.DS_LS.merke(k, v);
      try {
        var ist = localStorage.getItem(k);
        if (v === null && ist !== null) echtRemove.call(localStorage, k);
        else if (v !== null && ist !== v) echtSet.call(localStorage, k, v);
      } catch (e) { /* Die Ablage der Seite hat den Stand bereits. */ }
    });
  }
  var echtSet = Storage.prototype.setItem, echtRemove = Storage.prototype.removeItem;
  try {
    Storage.prototype.setItem = function (k, v) {
      echtSet.apply(this, arguments);
      if (this === window.localStorage && SPIEGEL.test(String(k)) && werkzeugVon(location.pathname) === 'imprimerie') { offen.eintraege[SPIEGEL_NAME + k] = String(v); offen.ohneEtag[SPIEGEL_NAME + k] = true; spaeterSenden(); }
    };
    Storage.prototype.removeItem = function (k) {
      echtRemove.apply(this, arguments);
      if (this === window.localStorage && SPIEGEL.test(String(k)) && werkzeugVon(location.pathname) === 'imprimerie') { offen.eintraege[SPIEGEL_NAME + k] = null; offen.ohneEtag[SPIEGEL_NAME + k] = true; spaeterSenden(); }
    };
  } catch (e) {}

  // ------------------------------------------------------------------ Print & feed: eigene Fotos (IndexedDB «ds-<haus>-fotos») auch im Speicher des Hauses
  /* imprimerie-F31: Print & feed legt eigene Fotos nur in die IndexedDB dieses Browsers. weg.js schreibt jedes abgelegte Foto zusätzlich in den Speicher
     des Hauses (Datei /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/eigene/<schlüssel>.jpg und -k.jpg für die Miniatur, Eintrag imprimerie:foto:<schlüssel> mit Name, Grösse, Datum)
     und löscht es dort mit. Beim Öffnen auf einem anderen Gerät holt weg.js fehlende Fotos in die IndexedDB und lädt die Seite einmal neu. */
  var FOTO_DB = /^ds-[a-z0-9-]{1,40}-fotos$/, FOTO_NAME = 'imprimerie:foto:', FOTO_ORT = '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/eigene/';
  var fotoSicher = function (k) { return /^[A-Za-z0-9_-]{1,80}$/.test(String(k || '')); };
  var echtPut = window.IDBObjectStore && IDBObjectStore.prototype.put, echtDelete = window.IDBObjectStore && IDBObjectStore.prototype['delete'];
  function istFotoSpeicher(st) { try { return st.name === 'fotos' && FOTO_DB.test(st.transaction.db.name) && werkzeugVon(location.pathname) === 'imprimerie'; } catch (e) { return false; } }
  try {
    if (echtPut) IDBObjectStore.prototype.put = function (wert) {
      var r = echtPut.apply(this, arguments);
      if (istFotoSpeicher(this) && wert && fotoSicher(wert.key) && wert.blob instanceof Blob) {
        dateiAblegen(FOTO_ORT + wert.key + '.jpg', wert.blob, wert.blob.type || 'image/jpeg');
        if (wert.mini instanceof Blob) dateiAblegen(FOTO_ORT + wert.key + '-k.jpg', wert.mini, wert.mini.type || 'image/jpeg');
        offen.eintraege[FOTO_NAME + wert.key] = { key: wert.key, name: String(wert.name || '').slice(0, 200), w: wert.w, h: wert.h, datum: wert.datum, mini: wert.mini instanceof Blob };
        offen.ohneEtag[FOTO_NAME + wert.key] = true; spaeterSenden();
      }
      return r;
    };
    if (echtDelete) IDBObjectStore.prototype['delete'] = function (k) {
      var r = echtDelete.apply(this, arguments);
      if (istFotoSpeicher(this) && fotoSicher(k)) {
        dateiWeg(FOTO_ORT + k + '.jpg'); dateiWeg(FOTO_ORT + k + '-k.jpg');
        offen.eintraege[FOTO_NAME + k] = null; offen.ohneEtag[FOTO_NAME + k] = true; spaeterSenden();
      }
      return r;
    };
  } catch (e) {}
  function fotosLaden() {
    if (werkzeugVon(location.pathname) !== 'imprimerie' || !window.indexedDB || !echtPut) return;
    var liste = Object.keys(E).filter(function (n) { return n.indexOf(FOTO_NAME) === 0 && E[n].wert && fotoSicher(n.slice(FOTO_NAME.length)); });
    if (!liste.length) return;
    var haus = new URLSearchParams(location.search).get('haus') || KURZ || 'catgun';
    var anf; try { anf = indexedDB.open('ds-' + haus + '-fotos', 1); } catch (e) { return; }
    anf.onupgradeneeded = function () { anf.result.createObjectStore('fotos', { keyPath: 'key' }); };
    anf.onsuccess = function () {
      var db = anf.result, vorhanden;
      try { vorhanden = db.transaction('fotos', 'readonly').objectStore('fotos').getAllKeys(); } catch (e) { db.close(); return; }
      vorhanden.onsuccess = function () {
        var da = {}; (vorhanden.result || []).forEach(function (k) { da[k] = 1; });
        var fehlen = liste.filter(function (n) { return !da[n.slice(FOTO_NAME.length)]; });
        if (!fehlen.length) { db.close(); return; }
        Promise.all(fehlen.map(function (n) {
          var m = E[n].wert, k = n.slice(FOTO_NAME.length);
          var holen = function (p) { return echtFetch(p, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.blob() : null; }, function () { return null; }); };
          return Promise.all([holen(FOTO_ORT + k + '.jpg'), m.mini ? holen(FOTO_ORT + k + '-k.jpg') : null]).then(function (b) {
            if (!b[0]) return null;
            return { key: k, name: m.name || '', w: m.w, h: m.h, datum: m.datum || Date.now(), blob: b[0], mini: b[1] || b[0] };
          });
        })).then(function (fotos) {
          fotos = fotos.filter(Boolean);
          if (!fotos.length) { db.close(); return; }
          var t = db.transaction('fotos', 'readwrite'), st = t.objectStore('fotos');
          fotos.forEach(function (f) { echtPut.call(st, f); });   // echtPut: nicht noch einmal ins Haus schicken
          t.oncomplete = function () {
            db.close();
            try { if (sessionStorage.getItem('weg-fotos') !== '1') { sessionStorage.setItem('weg-fotos', '1'); location.reload(); } } catch (e) {}
          };
          t.onerror = function () { db.close(); };
        });
      };
    };
  }

  /* Links auf Dateien, die der Speicher hält, liefert der Worker selbst aus: kein Umweg nötig. */

  // ------------------------------------------------------------------ Hinweis (kurze Meldung unten)
  var hinweisZeit;
  function hinweis(text) {
    var el = document.querySelector('.haus-weg-hinweis');
    if (!el) {
      if (!document.querySelector('style[data-haus-weg]')) {
        var st = document.createElement('style'); st.setAttribute('data-haus-weg', '');
        st.textContent = '.haus-weg-hinweis{position:fixed;left:50%;bottom:24px;z-index:2147483001;max-width:min(560px,calc(100vw - 32px));transform:translate(-50%,12px);opacity:0;pointer-events:none;padding:12px 16px;border-radius:10px;background:#222016;color:#ffffff;font:400 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .2s,transform .2s}.haus-weg-hinweis.da{opacity:1;transform:translate(-50%,0)}@media print{.haus-weg-hinweis{display:none}}';
        (document.head || document.documentElement).appendChild(st);
      }
      el = document.createElement('div'); el.className = 'haus-weg-hinweis'; el.setAttribute('role', 'status');
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = text;
    requestAnimationFrame(function () { el.classList.add('da'); });
    clearTimeout(hinweisZeit); hinweisZeit = setTimeout(function () { el.classList.remove('da'); }, 3800);
  }
  window.addEventListener('offline', function () { hinweis(T('Keine Verbindung. Gespeichert wird erst wieder mit Netz.', 'No connection. Saving works again once you are back online.')); });

  /* Brand book editor meldet «Entwurf gespeichert» an die anderen Werkzeuge (BroadcastChannel). Lokal kommt das nie an (je Werkzeug ein Port),
     online liegen alle auf einer Adresse: wie in der Demo geht nur «stand» weiter. */
  try {
    if (window.BroadcastChannel) {
      var echtPost = BroadcastChannel.prototype.postMessage;
      BroadcastChannel.prototype.postMessage = function (m) { if (m && typeof m === 'object' && m.art === 'entwurf') return; return echtPost.apply(this, arguments); };
    }
  } catch (e) {}

  window.HAUS_WEG = {
    aktiv: true, kurz: KURZ, basis: BASIS, speicher: true, online: true,
    route: route, durchlassen: durchlassen, antwort: antwort, fehler: fehler, stand: stand, setzeStand: setzeStand,
    lies: lies, schreib: schreib, weg: weg, kopie: kopie, hinweis: hinweis, T: T,
    dateiAblegen: dateiAblegen, dateiHolen: dateiHolen, dateiWeg: dateiWeg, alsDataUrl: alsDataUrl, dataZuBlob: dataZuBlob, dateien: dateiIndex,
    kennung: kennung, hashBytes: hashBytes, jetzt: jetzt, heute: heute, sortiert: sortiert,
    absolut: absolut, relativ: relativ, echtFetch: echtFetch, schluessel: alleSchluessel,
    bereit: function () { return bereit; }, senden: senden,
    zuruecksetzen: function () { return Promise.resolve(); }
  };

  /* ================================================================== Wege der Werkzeuge (aus _haus/demo/wege/*.js, Hauswerte aus HAUS_UNTERBAU) */
  var D = window.HAUS_WEG;
  //@@WEGE@@
})();
