  /* «Ihre Sticker» (sticker): Wege von sticker/server.py und sticker/speicher.py im Browser.
     Speicher wie speicher.py: live, entwurf, verlauf (frühere veröffentlichte Fassungen), protokoll; Kennung D.kennung(…, 16) statt sha256[:16].
     Ausgangsstand ist der statisch ausgelieferte /tide-werkbank/werkzeuge/api/stand/<kurz>/sticker (ohne live baut der Browser den Grundstand und schickt ihn).
     Veröffentlichen legt die im Browser gebauten PDFs unter /tide-werkbank/werkzeuge/drucksachen/sticker/editor/ ab (Cache, Service Worker für die Links «Download PDF»),
     index.json als Stand. Hochgeladene Fotos liegen unter /tide-werkbank/werkzeuge/_werkzeuge/api/foto/<b>. Meldungen im Wortlaut des Servers. */
  (function () {
    var K = D.kurz, WZ = 'sticker';
    var ERLAUBT = /^drucksachen\/sticker\/editor\/[a-z0-9][a-z0-9-]{0,80}\.(pdf|json)$/;
    var LISTE = 'drucksachen/sticker/editor/index.json';
    var MB = 1024 * 1024, laeuft = false;
    function weg(was) { return new RegExp('^/api/' + was + '/' + K + '/' + WZ + '$'); }
    function warf(status, stichwort, text) { return D.fehler(status, stichwort, text); }

    /* ---------- Speicher (Schlüssel «sticker:…») ---------- */
    function ladeZustand() {
      if (D.lies('sticker:da')) return Promise.resolve({ live: D.lies('sticker:live') || null, entwurf: D.lies('sticker:entwurf') || null });
      return D.stand('/tide-werkbank/werkzeuge/api/stand/' + K + '/' + WZ, { live: null, entwurf: null }).then(function (s) {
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
      return ausgeliefert('/tide-werkbank/werkzeuge/api/protokoll/' + K + '/' + WZ).then(function (l) { return (l || []).slice().reverse(); });
    }
    function verlaufLesen() {
      var v = D.lies('sticker:verlauf');
      if (v !== undefined) return Promise.resolve(v);
      return ausgeliefert('/tide-werkbank/werkzeuge/api/verlauf/' + K + '/' + WZ).then(function (l) { return l || []; });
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
    function fassungWeg(f) { return '/tide-werkbank/werkzeuge/_haus/demo/sticker/verlauf/' + f + '.json'; }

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
          return D.stand('/tide-werkbank/werkzeuge/api/fassung/' + K + '/' + WZ + '/' + f).catch(function () { return Promise.reject(nicht); });
        });
      });
    }
    D.route('GET', new RegExp('^/api/fassung/' + K + '/' + WZ + '/([^/]+)$'), function (a) { return fassungLesen(a.treffer[1]); });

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
                antwort.website = { geschrieben: geschrieben, gleich: gleich, fassung: ts, adresse: '/tide-werkbank/werkzeuge/drucksachen/sticker/editor/' };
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
       (Prüfung 29.11.2026: Chromium fragt /tide-werkbank/werkzeuge/drucksachen/sticker/editor/<id>.pdf beim statischen Server an, 404, Download abgebrochen).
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
    D.route('POST', new RegExp('^/api/x/sticker/hochladen/' + K + '$'), function (a) {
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
          return D.dateiHolen('/tide-werkbank/werkzeuge/_werkzeuge/api/foto/' + b).then(function (schon) {
            return schon ? true : D.dateiAblegen('/tide-werkbank/werkzeuge/_werkzeuge/api/foto/' + b, blob, TYP[art]);
          }).then(function () {
            var alt = kuerzen(sauber(String(k.alt || k.name || '')), 200);
            // Adresse mit dem Präfix des Hauses, damit <img src>, SVG <image href> und die PDF-Bilder sie finden
            return { b: b, w: w, h: h, alt: alt, art: art, groesse: u.length, adresse: D.absolut('/tide-werkbank/werkzeuge/_werkzeuge/api/foto/' + b) };
          });
        });
      });
    });
    D.route('GET', /^\/_werkzeuge\/api\/foto\/(u-[0-9a-f]{12})$/, function (a) {
      return D.dateiHolen(a.pfad).then(function (b) { return b ? D.antwort(b) : D.antwort({ fehler: 'Not found', stichwort: 'nicht-gefunden' }, 404); });
    });

    /* ---------- Seitenleiste «Published <Datum>», Prüfseite ---------- */
    D.route('GET', /^\/_werkzeuge\/sticker\/api\/website$/, function () {
      return window.fetch(D.absolut('/tide-werkbank/werkzeuge/_werkzeuge/bureau/api/ueberblick'), { cache: 'no-store' }).then(function (r) {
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
