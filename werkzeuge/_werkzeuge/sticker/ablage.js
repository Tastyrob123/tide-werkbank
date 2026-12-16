/* Sticker editor · Ablage: Entwurf, Stand, Verlauf über die gemeinsamen Wege (unterbau/WEGE.md, Speicher «sticker»).
   Lokal antwortet server.py, online der Worker; dieselben Wege. In der Vorlage lag alles nur im Browser (localStorage); der Auftrag verlangt
   speichern → neu laden → noch da, veröffentlichen, zurückholen (Werkzeug-Master 2.2/2.3, R08–R14).
   Ungespeicherte Eingaben warten gelb und liegen zur Sicherheit im Browser (Netz weg: nichts geht verloren). Konflikt: nichts wird
   überschrieben, die eigene Fassung bleibt als Kopie «… (second window)» (Vorlage I01). */
(function () {
  'use strict';
  /* sticker-F79 (Prüfung 07.12.2026): Hausangaben an einer Stelle. Kürzel, Name und Ort aus dem Kleid (WO_HAUS, gleiche Werte wie _werkzeuge/_haus/haus.json),
     die Ansprechperson (wer gespeichert hat, fürs Protokoll) aus der Hausdatei. Die Werte hier gelten nur, wenn beides fehlt.
     Die Schlüssel im Browser-Speicher («catgun-sticker…») bleiben fest: index.html richtet sie mit ts-sicher ein, bevor das Kleid geladen ist. */
  const WO = window.WO_HAUS || {};
  const SK_HAUS = window.SK_HAUS = { kurz: WO.kurz || 'catgun', name: WO.name || 'TIDE', ort: WO.ort || 'Övelgönne, Hamburg', wer: '',
    guides: WO.guides?.adresse || (WO.wege?.zentrale || '/tide-werkbank/werkzeuge/_werkzeuge/maison/') + '#akademie',
    guidesZahl: WO.guides?.satz || 'In the control panel' };
  SK_HAUS.datei = SK_HAUS.name.toLowerCase().replace(/&/g, ' and ').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-') || 'haus';   // «the-cat-and-gun»
  try { fetch('../_haus/haus.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(x => { const p = x && x.haus && x.haus.ansprechperson; if (p) SK_HAUS.wer = String(p); }).catch(() => { }); } catch (e) { }
  const HAUS = SK_HAUS.kurz, W = 'sticker', LS = 'catgun-sticker-arbeit';
  const kopie = o => JSON.parse(JSON.stringify(o));
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const A = { stand: null, basis: null, arbeit: null, kennung: null, offenEntwurf: false, hoerer: [], online: true };

  class WegFehler extends Error { constructor(status, stichwort, text, offline) { super(text); this.status = status; this.stichwort = stichwort; this.text = text; this.offline = !!offline; } }
  const konfliktText = 'Ein anderes Fenster hat den Stand inzwischen geändert. Laden Sie die Seite erneut.';
  /* Fehlerjagd 14.12.2026 (Hinweis aus «Ihr Markenbuch»): Beim Verlassen der Seite brach WebKit laufende Abrufe (Protokoll, Druckliste) ab und meldete
     «… due to access control checks» als Seitenfehler; danach startete die Druckliste noch einen Abruf. Lesende Abrufe hängen jetzt an einem Signal, das beim
     Gehen abbricht (AbortError, still). Bleibt die Seite doch (Wechsel abgebrochen, Rückkehr aus dem Verlauf), gilt nach kurzer Zeit wieder ein neues Signal. */
  let ende = new AbortController();
  const gehen = () => { if (ende.signal.aborted) return; ende.abort(); setTimeout(() => { if (ende.signal.aborted && document.visibilityState === 'visible') ende = new AbortController(); }, 1500); };
  addEventListener('beforeunload', gehen); addEventListener('pagehide', gehen);
  addEventListener('pageshow', e => { if (e.persisted) ende = new AbortController(); });
  async function hole(pfad, opt = {}) {
    let r;
    try {
      r = await fetch(pfad, { method: opt.methode || 'GET', cache: 'no-store', signal: (opt.methode || 'GET') === 'GET' ? ende.signal : undefined, headers: opt.daten !== undefined ? { 'Content-Type': 'application/json' } : {}, body: opt.daten !== undefined ? JSON.stringify(opt.daten) : undefined });
    } catch (e) { if (e && e.name === 'AbortError') throw e;   // sticker-F71: Seite geht, kein «offline», kein zweiter Versuch
      throw new WegFehler(0, 'netz', 'OFFLINE · No connection. Your changes are kept in this browser.', true); }
    let o = null; try { o = await r.json(); } catch (e) { o = null; }
    if (!r.ok) throw new WegFehler(r.status, o?.stichwort || 'fehler', o?.stichwort === 'konflikt' ? konfliktText : o?.fehler || ('Fehler ' + r.status));
    if (o === null) throw new WegFehler(r.status, 'antwort', 'Der Speicher hat eine unlesbare Antwort gesendet.');
    return o;
  }
  /* Worker-Modul (09.12.2026): online und lokal dieselben Wege unter /tide-werkbank/werkzeuge/_werkzeuge/sticker/api/<was> (unterbau/worker/src/wege/sticker.js, server.py) */
  const weg = (was, rest = '') => `/tide-werkbank/werkzeuge/_werkzeuge/${W}/api/${was}${rest}`;

  /* Alter oder unlesbarer Stand (R25): nur ein Entwurf in der jetzigen Form zählt, sonst gilt der gespeicherte Stand des Hauses */
  function lokalLesen() {
    try {
      if (new URLSearchParams(location.search).get('gespeichert') === '1') { SK_SPEICHER.weg(LS); return null; }
      const v = JSON.parse(SK_SPEICHER.lies(LS) || 'null'), d = v?.daten;
      if (d?.format !== 1 || !Array.isArray(d.sticker) || !d.sticker.every(s => s?.id && s.form?.b > 0 && s.form?.h > 0 && Array.isArray(s.ebenen))) return null;
      d.galerie = galerie(d.galerie);
      return v;
    } catch (e) { return null; }
  }
  const galerie = g => ({ fav: Array.isArray(g?.fav) ? g.fav : [], hinten: Array.isArray(g?.hinten) ? g.hinten : [] });
  function lokalUebernehmen() {
    const l = lokalLesen();
    if (!l || gleich(l.daten, A.basis)) return;
    A.arbeit = l.daten; A.wiederhergestellt = true; A.lokalBasis = l.basis; A.lokalFenster = l.fenster || '';
    A.alteBasis = l.basis !== A.kennung;
    if (Array.isArray(l.vorher?.sticker) && Array.isArray(l.vorher?.neu)) {
      const alt = nachId(l.vorher.sticker), neu = new Set(l.vorher.neu);
      for (const s of l.daten.sticker) if (!alt.has(s.id) && !neu.has(s.id)) alt.set(s.id, s);
      A.lokalVorher = { ...l.vorher, sticker: [...alt.values()] };
    }
  }
  /* sticker-F47 (Prüfung 07.12.2026): alle Fenster teilen den einen Schlüssel. Ein zweites Fenster ohne eigene Änderungen räumte ihn bei jedem Schreiben weg,
     auch den Zwischenstand des ersten. Jetzt trägt der Eintrag die Kennung des Fensters, das ihn geschrieben hat; weggeräumt wird nur der eigene (oder der
     eines Fensters, dessen Stand dieses übernommen hat). Räumt ein anderes Fenster ihn trotzdem weg, schreibt dieses Fenster seine ungespeicherte Arbeit gleich neu. */
  const FENSTER = Math.random().toString(36).slice(2, 10);
  function lokalSchreiben() {
    try {
      if (A.arbeit && ungespeichert()) {
        const basis = A.alteBasis ? A.lokalVorher : A.basis;
        const vorher = basis && basisAusschnitt(basis, A.arbeit);
        SK_SPEICHER.schreib(LS, JSON.stringify({ basis: A.alteBasis ? A.lokalBasis : A.kennung, daten: A.arbeit, vorher, zeit: Date.now(), fenster: FENSTER }));
        speicherWarnen(); return;
      }
      let v = null; try { v = JSON.parse(SK_SPEICHER.lies(LS) || 'null'); } catch (e) { v = null; }
      if (!v || !v.fenster || v.fenster === FENSTER || v.fenster === A.lokalFenster) SK_SPEICHER.weg(LS);
    } catch (e) { }
  }
  addEventListener('storage', e => { try { if (e.key === LS && e.newValue == null && A.arbeit && ungespeichert()) setTimeout(lokalSchreiben, 0); } catch (x) { } });
  /* sticker-F44 (Prüfung 07.12.2026, Teil des Sticker editor): ist der Speicher des Browsers voll oder gesperrt, liegen ungespeicherte Änderungen nur noch im
     Arbeitsspeicher. Julie bekommt das einmal gesagt, mit dem Rat zu speichern. (Dass ts-sicher dabei den alten Zwischenstand wegräumt, steht in geteilt.md.) */
  function speicherWarnen() {
    try {
      if (A.speicherWarn || !window.SK_LS || !SK_LS.dauerhaft || SK_LS.dauerhaft()) return;
      A.speicherWarn = true;
      setTimeout(() => { if (window.SKEditor) SKEditor.melde('This browser cannot keep unsaved changes right now (its storage is full or blocked). Save now, so nothing is lost when the page closes.', { fehler: true, ms: 16000 }); }, 0);
    } catch (e) { }
  }
  function melden(art) { A.hoerer.forEach(f => { try { f(art); } catch (e) { console.error(e); } }); }
  function setzeStand(s) {
    A.stand = s; A.kennung = s.kennung_entwurf || s.kennung_live; A.offenEntwurf = !!s.offen;
    A.basis = kopie(s.entwurf || s.live);
    A.ohneVerbindung = false;
  }

  /* Erster Stand: alle Sticker des Hauses aus dem Fundus einlesen (fundus/elemente, Gruppen aus bereiche.json) */
  /* Kennung eines Stickers des Hauses: h-<element ohne «sticker-»>, bei Foto-Stickern (sticker7, nicht im Fundus) h-<id> */
  const hausId = g => 'h-' + (g.element ? g.element.replace(/^sticker-/, '') : g.id);
  async function hausSticker(b, g) {
    const kopf = { bereich: b.id, herkunft: 'haus', id: hausId(g), geaendert: 0 };
    const d = g.element ? await SK.ausFundus(g.element, kopf)
      : await fetch(g.svg, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('STICKER · ' + g.svg + ' ' + r.status); return r.text(); }).then(t => SK.ausSvg(t, Object.assign({ name: g.name || '' }, kopf)));
    d.vorbild = /^haus\//.test(g.bild) ? '/tide-werkbank/werkzeuge/_werkzeuge/sticker/' + g.bild : '/tide-werkbank/werkzeuge/drucksachen/sticker/' + g.bild;   // KINILAW: Bilder aus dem Markenbuch liegen im Werkzeug (haus/vorbild)
    /* KINILAW 11.12.2026: Umschrift und Mitte der Logo-Sticker stehen im Fundus als Pfade («Sign»); bereiche.json nennt ihren Wortlaut (10-markenbuch/siegel.py) */
    if (g.namen) d.ebenen.forEach(e => {
      if (e.typ !== 'grafik' || e.grund || !/^(Sign|Shape)\b/.test(e.name || '')) return;   /* TIDE: Umschrift und Mitte sind Pfade («Shape»), bei KINILAW eingebettete Zeichen («Sign») */
      const m = (e.bb[1] + e.bb[3] / 2) / d.form.h, wo = m < .35 ? 'oben' : m > .65 ? 'unten' : 'mitte';
      if (g.namen[wo]) { e.name = g.namen[wo]; e.motiv = e.motiv || g.namen[wo].toLowerCase(); }
    });
    return d;
  }
  async function grundstandBauen(bereiche) {
    const sticker = [];
    for (const b of bereiche) for (const g of b.sticker) {
      try { sticker.push(await hausSticker(b, g)); }
      catch (e) { if (e && e.name === 'AbortError') throw e; console.warn('Einlesen', g.element || g.svg, e); }   // sticker-F71: Seite geht, nicht weiter einlesen
    }
    return { format: 1, sticker, galerie: { fav: [], hinten: [] }, eingelesen: sticker.map(x => x.id) };
  }
  /* Neue Sticker des Hauses (Mac 23.11.2026: Küchen- und Foto-Sticker aus den Drucksachen): was es im gespeicherten Stand noch nicht gibt und nie
     eingelesen war, kommt einmal dazu und wird als Entwurf gespeichert. Einen gelöschten Sticker des Hauses holt das nicht zurück (Liste «eingelesen»). */
  async function neueHausSticker(bereiche) {
    const basis = A.basis || { sticker: [] }, bekannt = new Set(basis.eingelesen || (basis.sticker || []).map(x => x.id)), dazu = [];
    for (const b of bereiche) for (const g of b.sticker) {
      if (bekannt.has(hausId(g)) || (basis.sticker || []).some(x => x.id === hausId(g))) continue;
      try { dazu.push(await hausSticker(b, g)); } catch (e) { if (e && e.name === 'AbortError') throw e; console.warn('Einlesen', g.element || g.svg, e); }
    }
    if (!dazu.length) return false;
    const daten = kopie(basis); daten.sticker = (daten.sticker || []).concat(dazu);
    daten.eingelesen = [...new Set([...(basis.eingelesen || (basis.sticker || []).map(x => x.id)), ...dazu.map(x => x.id)])];
    try { setzeStand(await hole(weg('entwurf'), { methode: 'PUT', daten: { daten, erwartet: A.kennung, wer: 'Sticker editor (new stickers of the house)' } })); return dazu.length; }
    catch (e) { console.warn('Neue Sticker des Hauses', e); return false; }
  }

  async function laden(bereiche, vollstaendig = true) {
    let s = await hole(weg('stand'));
    if (!s.live && !s.entwurf) {
      if (!vollstaendig) throw new WegFehler(503, 'hausdaten', 'Die Hausdaten fehlen für den ersten Stand.');
      const g = await grundstandBauen(bereiche);
      try { s = await hole(weg('grundstand'), { methode: 'POST', daten: { daten: g, wer: 'Sticker editor' } }); }
      catch (e) { if (e.status === 409) s = await hole(weg('stand')); else throw e; }
    }
    setzeStand(s);
    if (vollstaendig) A.neuImHaus = await neueHausSticker(bereiche);
    A.arbeit = kopie(A.basis);
    lokalUebernehmen();
    melden('geladen');
    return A;
  }
  /* sticker-F16 (Prüfung 07.12.2026): ohne Verbindung zum Speicher (Server oder Worker aus, Netz weg) zeigte das Werkzeug keinen einzigen Sticker. Jetzt kommen die
     Sticker des Hauses aus dem Markenfundus und die Beispiele (beispiele.js), die fest im Werkzeug liegen; ungespeicherte Änderungen dieses Browsers kommen
     dazu. Speichern meldet weiter «No connection», nichts geht verloren. */
  async function ohneServer(bereiche) {
    const g = await grundstandBauen(bereiche);
    try {
      const b = window.SKBeispiele ? await SKBeispiele.bauen() : null;
      if (b) { g.bereiche = [b.bereich]; g.sticker = b.sticker.concat(g.sticker); g.fotos = b.fotos; g.galerie.fav = [b.sticker[0].id, b.sticker[2].id]; g.beispiele = 'gesetzt'; }
    } catch (e) { console.warn('Beispiele ohne Verbindung', e); }
    setzeStand({ live: g, entwurf: null, kennung_live: null, kennung_entwurf: null, offen: false });
    A.ohneVerbindung = true; A.arbeit = kopie(A.basis);
    lokalUebernehmen();
    melden('geladen');
    return A;
  }
  async function neuLaden() { setzeStand(await hole(weg('stand'))); A.arbeit = kopie(A.basis); lokalSchreiben(); melden('geladen'); }

  /* sticker-F59 (Prüfung 07.12.2026): jede kleine Änderung lief rund siebenmal über den ganzen Stand (340 KB). Jetzt: der Vergleich mit dem Gespeicherten
     wird je Stand einmal gerechnet (Zähler A.zug), das Ablegen im Browser wartet, bis 400 ms Ruhe ist (beim Verlassen der Seite sofort). */
  let ablegUhr = 0;
  function lokalBald() { clearTimeout(ablegUhr); ablegUhr = setTimeout(() => { ablegUhr = 0; lokalSchreiben(); }, 400); }
  function lokalJetzt() { if (ablegUhr) { clearTimeout(ablegUhr); ablegUhr = 0; lokalSchreiben(); } }
  addEventListener('pagehide', lokalJetzt); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lokalJetzt(); });
  function aendere(fn) { fn(A.arbeit); A.arbeit.geaendert = Date.now(); A.zug = (A.zug || 0) + 1; lokalBald(); melden('arbeit'); }
  /* Abnahme 28.11.2026: der Zeitstempel der Arbeitsfassung zählt nicht als Änderung. Sonst stand nach vollständigem Rückgängig
     (oder Stern an und wieder aus) weiter «1 change not saved», und «Publish» blieb gesperrt, obwohl nichts anders war. */
  /* sticker-F23 (Prüfung 07.12.2026): auch der Zeitstempel jedes einzelnen Stickers zählt nicht. Sonst blieb nach dem Zurücktippen des alten Wortlauts
     «1 change not saved» stehen, obwohl der Sticker wieder genau so war wie gespeichert. */
  const ohneStZeit = s => s && typeof s === 'object' ? Object.assign({}, s, { geaendert: undefined }) : s;
  const ohneZeit = o => o ? Object.assign({}, o, { geaendert: undefined }, Array.isArray(o.sticker) ? { sticker: o.sticker.map(ohneStZeit) } : {}) : o;
  let ungMerk = null;
  const ungespeichert = () => {
    if (ungMerk && ungMerk.a === A.arbeit && ungMerk.b === A.basis && ungMerk.z === A.zug) return ungMerk.v;
    const v = !!A.arbeit && !gleich(ohneZeit(A.arbeit), ohneZeit(A.basis));
    ungMerk = { a: A.arbeit, b: A.basis, z: A.zug, v }; return v;
  };

  /* Was hat sich gegenüber dem Gespeicherten geändert (Liste der Quittung) */
  let untMerk = [];
  function unterschiede(alt, neu) {
    /* sticker-F59: dasselbe Paar im selben Stand nicht noch einmal vergleichen (die Leiste fragt nach jeder Änderung) */
    const m = untMerk.find(x => x.alt === alt && x.neu === neu && x.z === A.zug); if (m) return m.l.slice();
    const l = unterschiedeRechnen(alt, neu); untMerk = [{ alt, neu, z: A.zug, l }].concat(untMerk).slice(0, 3); return l.slice();
  }
  function unterschiedeRechnen(alt, neu) {
    const a = {}, n = {}, l = [];
    (alt && alt.sticker || []).forEach(s => a[s.id] = s); (neu && neu.sticker || []).forEach(s => n[s.id] = s);
    Object.keys(n).forEach(id => { if (!a[id]) l.push({ id, was: 'new', name: n[id].name }); else if (!gleich(ohneStZeit(a[id]), ohneStZeit(n[id]))) l.push({ id, was: 'changed', name: n[id].name }); });
    Object.keys(a).forEach(id => { if (!n[id]) l.push({ id, was: 'deleted', name: a[id].name }); });
    if (alt && neu && !gleich(alt.galerie, neu.galerie)) l.push({ id: '', was: 'order', name: 'Order of the gallery' });
    if (!gleich(alt?.bereiche || [], neu?.bereiche || [])) l.push({ id: '', was: 'changed', name: 'Eigene Bereiche' });
    if (!gleich(alt?.fotos || [], neu?.fotos || [])) l.push({ id: '', was: 'changed', name: 'Eigene Fotos' });
    return l;
  }

  const nachId = (liste, key = 'id') => new Map((liste || []).map(x => [x[key], x]));
  function basisAusschnitt(basis, arbeit) {
    const dort = nachId(arbeit.sticker), hier = nachId(basis.sticker);
    const sticker = basis.sticker.filter(s => !gleich(ohneStZeit(s), ohneStZeit(dort.get(s.id))));
    const neu = arbeit.sticker.filter(s => !hier.has(s.id)).map(s => s.id);
    return { sticker, neu, galerie: basis.galerie, bereiche: basis.bereiche, fotos: basis.fotos };
  }
  function eigeneListe(vorher, arbeit, frisch, key) {
    const a = nachId(vorher, key), b = nachId(arbeit, key), f = nachId(frisch, key);
    for (const [id, x] of b) if (!gleich(a.get(id), x) && (!f.has(id) || gleich(f.get(id), a.get(id)))) f.set(id, x);
    for (const [id, x] of a) if (!b.has(id) && gleich(x, f.get(id))) f.delete(id);
    return [...f.values()];
  }
  let sicherung = null;
  function speichern(wer = SK_HAUS.wer, vorAbgleich = () => {}) {
    if (!sicherung) sicherung = speichere(wer, vorAbgleich).finally(() => { sicherung = null; });
    return sicherung;
  }
  async function speichere(wer, vorAbgleich) {
    if (!ungespeichert()) return { nichts: true };
    const vorher = kopie(A.basis), daten = kopie(A.arbeit), liste = unterschiede(vorher, daten), zug0 = A.zug, arbeit0 = A.arbeit;
    try {
      const s = await hole(weg('entwurf'), { methode: 'PUT', daten: { daten, erwartet: A.alteBasis ? A.lokalBasis : A.kennung, wer } });
      vorAbgleich();
      A.alteBasis = false; setzeStand(s);
      /* sticker-F46 (Prüfung 07.12.2026): was Julie während des Speicherns weiter geändert hat, ging verloren (der Arbeitsstand wurde auf die Antwort gesetzt).
         Ist in der Zwischenzeit nichts dazugekommen, gilt der gespeicherte Stand (was der Server bereinigt hat); sonst bleibt der neuere Arbeitsstand und wartet
         gelb auf das nächste Speichern. */
      if (A.zug === zug0 && A.arbeit === arbeit0) A.arbeit = kopie(A.basis);
      lokalSchreiben(); melden('gespeichert');
      return { liste, vorher };
    } catch (e) {
      if (e.stichwort === 'konflikt') {
        /* Zwei Fenster: das andere hat zuerst gespeichert. Nichts überschreiben; den neuen Stand holen und jede hier geänderte
           Fassung als Kopie «(second window)» daneben legen. */
        const frisch = await hole(weg('stand'));
        vorAbgleich();
        const arbeit = A.arbeit, alt = A.alteBasis ? A.lokalVorher : vorher;
        const meine = nachId(alt?.sticker);
        A.alteBasis = false; setzeStand(frisch);
        const neu = kopie(A.basis), ihre = nachId(neu.sticker), kopien = [], umbenannt = new Map();
        arbeit.sticker.forEach(x => {
          if (gleich(ohneStZeit(meine.get(x.id)), ohneStZeit(x)) || gleich(ohneStZeit(ihre.get(x.id)), ohneStZeit(x))) return;
          const k = kopie(x); k.id = SK.neueId('s'); const stamm = String(x.name || 'Sticker').replace(/(\s*\((?:second window|zweites Fenster)(?: \d+)?\))+$/, ''), namen = new Set(neu.sticker.map(y => y.name));
          let nr = 1, nm = stamm + ' (zweites Fenster)'; while (namen.has(nm)) nm = stamm + ' (zweites Fenster ' + (++nr) + ')';   /* KINILAW: Name ist Daten, deutsch */   // Nachprüfung 08.12.2026: zweite Kopie bekommt einen eigenen Namen
          k.name = nm; k.herkunft = x.herkunft === 'haus' ? 'kopie' : x.herkunft; k.geaendert = Date.now();   // neu-3 (Nachprüfung 08.12.2026): nie «(second window) (second window)»
          neu.sticker.push(k); kopien.push(k); umbenannt.set(x.id, k.id);
        });
        /* sticker-F48 (Prüfung 07.12.2026): auch Löschungen, Favoriten und Reihenfolge dieses Fensters bleiben. Gelöscht wird nur, was das andere Fenster
           nicht selbst geändert hat; Favoriten und «nach hinten» gelten für die Sticker, die es noch gibt (eine Kopie erbt den Platz ihres Stickers). */
        const geloescht = [], meineIds = nachId(arbeit.sticker);
        for (const [id, x] of meine) {
          if (!meineIds.has(id) && gleich(ohneStZeit(ihre.get(id)), ohneStZeit(x))) {
            neu.sticker = neu.sticker.filter(y => y.id !== id); geloescht.push(x.name);
          }
        }
        const da = new Set(neu.sticker.map(x => x.id)), gAlt = galerie(alt?.galerie), gArbeit = galerie(arbeit.galerie);
        neu.galerie = galerie(neu.galerie);
        for (const art of ['fav', 'hinten']) {
          const weg = new Set(alt ? gAlt[art].filter(id => !gArbeit[art].includes(id)) : []);
          const hinzu = gArbeit[art].filter(id => !gAlt[art].includes(id) || umbenannt.has(id)).map(id => umbenannt.get(id) || id);
          neu.galerie[art] = [...new Set(hinzu.concat(neu.galerie[art].filter(id => !weg.has(id))).filter(id => da.has(id)))];
        }
        if (arbeit.bereiche || neu.bereiche) neu.bereiche = eigeneListe(alt?.bereiche, arbeit.bereiche, neu.bereiche, 'id');
        if (arbeit.fotos || neu.fotos) neu.fotos = eigeneListe(alt?.fotos, arbeit.fotos, neu.fotos, 'b');
        A.arbeit = neu; A.zug = (A.zug || 0) + 1; lokalSchreiben(); melden('konflikt');
        e.kopien = kopien; e.geloescht = geloescht;
      }
      throw e;
    }
  }

  async function veroeffentlichen(notiz, dateien, erwartet = A.kennung) {
    if (ungespeichert()) throw new WegFehler(409, 'erst-speichern', 'Save first, then publish.');
    const zug = A.zug, arbeit = A.arbeit;
    const s = await hole(weg('veroeffentlichen'), { methode: 'POST', daten: { notiz: notiz || '', erwartet, dateien: dateien || [], wer: SK_HAUS.wer } });
    setzeStand(s);
    if (A.zug === zug && A.arbeit === arbeit) A.arbeit = kopie(A.basis);
    lokalSchreiben(); melden('veroeffentlicht');
    return s;
  }
  /* Eine Druckdatei vorab hochladen (roh, ohne Base64; der Abschluss «veroeffentlichen» schaltet um). Bei «zu viele auf einmal» (429) wartet der Weg und versucht es wieder. */
  async function druckteil(pfad, bytes, erwartet = A.kennung) {
    for (let versuch = 0; versuch < 8; versuch++) {
      let r;
      try { r = await fetch(weg('druckteil', '?pfad=' + encodeURIComponent(pfad) + '&erwartet=' + encodeURIComponent(erwartet || '')), { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/pdf' }, body: bytes }); }
      catch (e) { throw new WegFehler(0, 'netz', 'OFFLINE · No connection. Nothing was published.', true); }
      if (r.status === 429) { const s = Math.min(65, Number(r.headers.get('Retry-After')) || 10); await new Promise(f => setTimeout(f, s * 1000)); continue; }
      let o = null; try { o = await r.json(); } catch (e) { o = null; }
      if (!r.ok) throw new WegFehler(r.status, o?.stichwort || 'fehler', o?.stichwort === 'konflikt' ? konfliktText : o?.fehler || ('Fehler ' + r.status));
      return o;
    }
    throw new WegFehler(429, 'grenze', 'LIMIT · Too many print files at once. Wait a minute, then publish again. Nothing was changed.');
  }
  const verlauf = () => hole(weg('verlauf'));
  const fassung = f => hole(weg('fassung', '/' + encodeURIComponent(f)));
  const protokoll = () => hole(weg('protokoll'));
  async function entwurfErsetzen(pfad, methode, daten, meldung) {
    const zug = A.zug, arbeit = A.arbeit;
    const s = await hole(weg(pfad), { methode, daten: { ...daten, wer: SK_HAUS.wer, erwartet: A.kennung } });
    window.SKEditor?.textFertig();
    setzeStand(s);
    if (A.zug === zug && A.arbeit === arbeit) A.arbeit = kopie(A.basis);
    lokalSchreiben(); melden(meldung);
    return s;
  }
  const zurueckholen = (f, ablegen = true) => entwurfErsetzen('zurueckholen', 'POST', { fassung: f, ablegen }, 'zurueckgeholt');
  const verwerfen = (ablegen = true) => entwurfErsetzen('entwurf', 'DELETE', { ablegen }, 'verworfen');
  function zuruecksetzen() { A.arbeit = kopie(A.basis); lokalSchreiben(); melden('arbeit'); }
  /* «Rückgängig» der Quittung: die Fassung vor dem Speichern wieder als Eingabe (wartet gelb, bis gespeichert) */
  function zurueckAuf(daten) { A.arbeit = kopie(daten); lokalSchreiben(); melden('arbeit'); }

  /* Galerie-Reihenfolge: Favoriten vorn, «nach hinten» gestellte hinten, dazwischen nach letzter Änderung */
  function reihe(daten) {
    const g = (daten || A.arbeit).galerie || { fav: [], hinten: [] }, l = ((daten || A.arbeit).sticker || []).slice();
    const rang = s => g.fav.includes(s.id) ? 0 : g.hinten.includes(s.id) ? 2 : 1;
    return l.sort((a, b) => rang(a) - rang(b) || (rang(a) === 0 ? g.fav.indexOf(a.id) - g.fav.indexOf(b.id) : 0) || (b.geaendert || 0) - (a.geaendert || 0));
  }
  /* Das Protokoll zeigt nur die letzten 80 Einträge. Die Druckliste kann älter sein. */
  async function druckListe() {
    const pr = await protokoll().catch(() => null);
    const bekannt = pr?.some(x => x.was === 'veroeffentlicht');
    if (pr && pr.length < 80 && !bekannt) return null;
    const r = await fetch('/tide-werkbank/werkzeuge/drucksachen/sticker/editor/index.json', { cache: 'no-store', signal: ende.signal });
    if (r.status === 404 && !bekannt) return null;
    if (!r.ok) throw new WegFehler(r.status, 'druckliste', 'Die Liste der Druckdateien konnte nicht geladen werden.');
    try {
      const liste = await r.json();
      if (Array.isArray(liste?.sticker)) return liste;
    } catch (e) { /* Die Antwort ist keine Druckliste. */ }
    throw new WegFehler(r.status, 'druckliste', 'Die Liste der Druckdateien ist unlesbar.');
  }
  const veroeffentlicht = () => (A.stand && A.stand.live && A.stand.live.sticker) || [];

  window.SKA = { A, hole, laden, neuLaden, aendere, ungespeichert, unterschiede, speichern, veroeffentlichen, druckteil, verlauf, fassung, protokoll, zurueckholen, verwerfen,
    zuruecksetzen, zurueckAuf, ohneServer, reihe, veroeffentlicht, druckListe, kopie, gleich, beiAenderung: f => A.hoerer.push(f), WegFehler };
})();
