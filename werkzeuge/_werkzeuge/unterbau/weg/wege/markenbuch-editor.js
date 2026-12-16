  /* «Ihr Markenbuch» (markenbuch-editor) und Markenfundus (fundus): Nachbau von markenbuch-editor/markenbuch.py und server.py im Browser.
     Zustand wie _daten/markenbuch.json: { entwurf, stand, verlauf (≤ 80), protokoll (≤ 400), online }; Ursprung = ausgelieferte fundus/fundus.json.
     Entwurf und Stand liegen im Demo-Speicher (localStorage «markenbuch:zustand»), die Daten der Verlauf-Einträge als Dateien im Demo-Cache
     (je Fassung 37 KB, 80 Fassungen sprengten sonst den localStorage, den alle Werkzeuge teilen). Hochgeladene Fotos und Schriften liegen unter
     /tide-werkbank/werkzeuge/_werkzeuge/fundus/dateien/<name>, wo der Server sie ausliefert; fetch und der Service Worker holen sie von dort.
     Eine Kennung für alles (D.kennung, 12 Zeichen) statt sha1: lage(), stand.json und entwurf.json rechnen sie gleich, die Werkzeuge vergleichen sie nur.
     Meldungen im Wortlaut von markenbuch.py. Nicht nachgebaut: Grenzen je Minute (429), Sicherung .gut, Fehlerbuch (00-allgemein.js). */
  (function () {
    var API = '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/';
    var DATEIEN = '/tide-werkbank/werkzeuge/_werkzeuge/fundus/dateien/';
    var FASSUNG = '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_demo/fassung/';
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
      if (!urCache) urCache = D.stand('/tide-werkbank/werkzeuge/_werkzeuge/fundus/fundus.json').then(function (d) {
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
