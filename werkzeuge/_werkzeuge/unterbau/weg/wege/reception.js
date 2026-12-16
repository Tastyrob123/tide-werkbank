  /* Guests (reception) und der Chat der Gäste auf der Website: reception.py im Browser nachgebaut (29.11.2026).
     Ein Speicher für Werkzeug und Website (gleiche Adresse): Fragen aus dem Website-Chat (POST /reception/api/formular, Standard-ZIEL von chat.js)
     liegen unter «reception:fragen» / «reception:anfragen» und erscheinen im Werkzeug. «Publish» legt chat/antworten.json mit D.setzeStand ab;
     der Website-Chat liest ab dann diesen Stand. Fotos liegen im Demo-Cache unter api/bild?id=<id> (Vorschau) und nach «Publish» unter
     chat/bilder/<id>.jpg (Website-Chat). Kein Versand: der Antworttext an einen Gast wird nur gespeichert, wie am Server.
     Ausgangsdaten: steckbrief.json und daten/wissen/stand.json des statischen Stands (Ersatz: api/wissen und api/ueberblick). */
  (function () {
    var R = '/tide-werkbank/werkzeuge/_werkzeuge/reception/';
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
        holeJson('/tide-werkbank/werkzeuge/_werkzeuge/_haus/haus.json').catch(function () { return {}; }),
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
        var f = { zeit: z, frage: b[1], thema: themaVon(b[1]), name: '', kontakt: b[2], seite: '/tide-werkbank/werkzeuge/index.html', beispiel: true, anfrage: '' };
        if (b[2]) {
          var aid = 'anfragen/' + stamm;
          setze(aid, { zeit: z, art: 'frage', frage: b[1], name: '', kontakt: b[2], seite: '/tide-werkbank/werkzeuge/index.html', status: t === 0 ? 'neu' : t >= 5 ? 'erledigt' : 'gelesen', antwort: { text: '', fassung: 0 }, frage_id: fid, beispiel: true });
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
