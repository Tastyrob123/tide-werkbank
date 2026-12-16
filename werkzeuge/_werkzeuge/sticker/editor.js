/* Sticker editor · Editor: Bedienung wie in der Vorlage (studio.js der Plakatwerkstatt: ziehen mit Einrasten, Griffe, Doppelklick schreibt,
   Pfeiltasten, ⌘Z/⇧⌘Z/⌘D, Gestalten-Platte rechts, Reiter links), Blatt als SVG, weil die Sticker des Hauses SVG sind.
   Einfache Fassung als Standard (Reiter «Quick»: Wörter und Farben), erweiterte auf Knopfdruck («More tools»: Formen, Ebenen, Ausrichten, Raster).
   Pipette: EyeDropper in Chrome/Edge auf dem ganzen Bildschirm; sonst im Entwurf und in hochgeladenen Fotos (Hinweis nur dort am Knopf). */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = SK.esc, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, PT = 72 / 25.4;
  const LSM = 'catgun-sticker-modus';
  const ED = { doc: null, sel: null, hist: [], zukunft: [], S: 4, zoom: 1, erweitert: false, raster: false, schnitt: true, pipette: null, profil: [], tab: 'einfach' };
  /* Robert 05.12.2026: «dann bin ich wieder ganz am Anfang bei Quick … es verstellt sich immer wieder alles zurück». «More tools» wird nicht mehr gemerkt. */
  const kopie = o => JSON.parse(JSON.stringify(o));

  /* ---------- Meldung (Quittung, R11) ---------- */
  let mT;
  function melde(t, opt = {}) {
    const m = $('#meldung'); clearTimeout(mT);
    const stich = /^([A-ZÄÖÜ-]{3,}) · /.exec(t); let text = stich ? t.slice(stich[0].length) : t;
    /* Fehlerjagd 14.12.2026: die Wortliste kennt viele Meldungen nur samt Stichwort («LIMIT · …»); gezeigt wird der Rest ohne Stichwort und blieb englisch.
       Jetzt zuerst die ganze Meldung übersetzen, dann das (deutsche) Stichwort abtrennen. Der Verweis auf die Prüfseite behält das englische Stichwort. */
    if (stich && window.HAUS_T) { const v = String(window.HAUS_T(t) || t); if (v !== t) { const s2 = /^([A-ZÄÖÜ-]{3,}) · /.exec(v); text = s2 ? v.slice(s2[0].length) : v; } }
    m.innerHTML = `<span class="sk-q__t">${esc(text)}</span>${(opt.knoepfe || []).map((k, i) => `<button class="sk-q__k" data-qi="${i}">${esc(k.t)}</button>`).join('')}${stich ? `<a class="sk-q__k" href="pruefung.html#${esc(stich[1].toLowerCase())}" target="_blank" rel="noopener">What to do?</a>` : ''}<button class="sk-q__zu" aria-label="Close">×</button>`;
    m.classList.toggle('sk-q--fehler', !!opt.fehler || !!stich);
    m.hidden = false;
    m.onclick = e => { const b = e.target.closest('[data-qi]'); if (b) { m.hidden = true; opt.knoepfe[+b.dataset.qi].f(); } if (e.target.closest('.sk-q__zu')) m.hidden = true; };
    mT = setTimeout(() => m.hidden = true, opt.ms || 9000);
  }
  let dialogEnde = null;
  function dialog(html, knoepfe) {
    dialogEnde?.();
    if (ergebnisTaste) ergebnisZu();
    const fokus = document.activeElement;
    return new Promise(ok => {
      $('#dialogKarte').innerHTML = html + `<div class="dialog__knoepfe">${knoepfe.map((k, i) => `<button class="${k.haupt ? 'knopf' : 'leicht'}" data-i="${i}">${esc(k.t)}${k.haupt ? '<i><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></i>' : ''}</button>`).join('')}</div>`;
      $('#dialog').hidden = false;
      const fertig = v => {
        dialogEnde = null; $('#dialog').hidden = true;
        document.removeEventListener('keydown', taste, true);
        fokus?.focus({ preventScroll: true });
        ok(v);
      };
      dialogEnde = () => fertig(knoepfe.find(k => k.abbruch)?.v ?? false);
      const taste = e => {
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); dialogEnde(); return; }
        /* Fehlerjagd 14.12.2026: Enter im Eingabefeld (z. B. Name eines neuen Bereichs) tat nichts; jetzt wie der Hauptknopf */
        const hi = knoepfe.findIndex(k => k.haupt);
        if (e.key === 'Enter' && !e.isComposing && hi >= 0 && e.target.tagName === 'INPUT' && $('#dialogKarte').contains(e.target)) { e.stopPropagation(); e.preventDefault(); $('#dialogKarte').querySelector(`[data-i="${hi}"]`)?.click(); }
      };
      document.addEventListener('keydown', taste, true);
      $('#dialogKarte').onclick = e => { const b = e.target.closest('[data-i]'); if (b) fertig(typeof knoepfe[+b.dataset.i].v === 'function' ? knoepfe[+b.dataset.i].v() : knoepfe[+b.dataset.i].v); };
      setTimeout(() => {
        if (dialogEnde && !$('#dialog').hidden) $('#dialogKarte input, #dialogKarte textarea, #dialogKarte button')?.focus({ preventScroll: true });
      }, 50);
    });
  }

  /* ---------- Öffnen, Ändern, Rückgängig ---------- */
  const alle = () => (SKA.A.arbeit && SKA.A.arbeit.sticker) || [];
  function oeffne(id) {
    const d = alle().find(s => s.id === id); if (!d) return false;
    if (ED.doc && ED.doc.id !== id) textFertig();   // angefangene Eingabe gehört zum bisher offenen Sticker (sticker-F64)
    ED.doc = kopie(d); ED.ur = JSON.stringify(ED.doc); ED.sel = null; ED.hist = []; ED.zukunft = []; ED.zoom = 1;
    SK_SPEICHER.schreib('catgun-sticker-offen', id);
    $('#docName').value = ED.doc.name || '';
    zeichneAlles(); return true;
  }
  function zurueckSchreiben() { const d = ED.doc; SKA.aendere(a => { const i = a.sticker.findIndex(s => s.id === d.id); if (i >= 0) a.sticker[i] = kopie(d); else a.sticker.unshift(kopie(d)); }); }
  function aendern(fn, opt = {}) {
    if (!ED.doc) return;
    textFertig();   // Fehlerjagd 14.12.2026: angefangene Eingabe zuerst als eigener Schritt, sonst kam ⌘Z in falscher Reihenfolge
    ED.hist.push(JSON.stringify(ED.doc)); if (ED.hist.length > 80) ED.hist.shift(); ED.zukunft = [];
    fn(ED.doc); ED.doc.geaendert = Date.now();
    zurueckSchreiben();
    zeichneBlatt();
    if (!opt.leise) { zeichneRechts(); zeichneLinks(); }
  }
  function aendereSticker(id, fn) {
    if (ED.doc?.id === id) { aendern(fn); return true; }
    const d = alle().find(s => s.id === id);
    if (!d) return false;
    SKA.aendere(() => { fn(d); d.geaendert = Date.now(); });
    return true;
  }
  /* sticker-F49 (Prüfung 07.12.2026): Undo während des Tippens nahm den Schritt davor zurück und schrieb danach den Stand vor dem Tippen in den Verlauf («Redo» leer).
     Jetzt wird die angefangene Eingabe (Text, Regler) zuerst als eigener Schritt abgeschlossen; Undo nimmt dann genau sie zurück. */
  function eingabeAbschliessen() { textFertig(); if (zugRegler) { ED.hist.push(zugRegler); zugRegler = null; ED.zukunft = []; } }
  /* sticker-F49 (Runde 2): Undo/Redo bauen die Felder der Platten neu. Der Vergleich in setzeHtml/setzePlatte kennt nur das HTML, nicht den getippten
     Wert im Feld; ohne das Vergessen blieb «Probe49» im Feld stehen, während das Blatt schon den alten Text zeigte. */
  function felderNeu() { ['#einfachTexte', '#rechts', '#dna'].forEach(q => { const e = $(q); if (e) e.__skHtml = null; }); }
  function zurueck() { eingabeAbschliessen(); if (!ED.hist.length) return; ED.zukunft.push(JSON.stringify(ED.doc)); ED.doc = JSON.parse(ED.hist.pop()); if (ED.sel && !ebene(ED.sel)) ED.sel = null; felderNeu(); zurueckSchreiben(); zeichneAlles(); }
  function vor() { eingabeAbschliessen(); if (!ED.zukunft.length) return; ED.hist.push(JSON.stringify(ED.doc)); ED.doc = JSON.parse(ED.zukunft.pop()); if (ED.sel && !ebene(ED.sel)) ED.sel = null; felderNeu(); zurueckSchreiben(); zeichneAlles(); }
  /* Robert 05.12.2026: «so einen Haus-Button … für die Ursprungsversion des Stickers». Springt in einem Schritt auf den Stand beim Öffnen;
     der Sprung ist selbst ein Schritt, ⌘Z holt das Ausprobierte zurück. */
  function ursprung() {
    textFertig(); if (!ED.doc || !ED.ur) return;
    const jetzt = JSON.stringify(ED.doc); if (jetzt === ED.ur) { melde('The sticker is as it was when you opened it.'); return; }
    ED.hist.push(jetzt); if (ED.hist.length > 80) ED.hist.shift(); ED.zukunft = [];
    ED.doc = JSON.parse(ED.ur); if (ED.sel && !ebene(ED.sel)) ED.sel = null; felderNeu(); zurueckSchreiben(); zeichneAlles();   // Fehlerjagd 14.12.2026: felderNeu wie bei Undo, sonst blieb getippter Text im Feld
    melde('Back to the sticker as it was when you opened it.', { knoepfe: [{ t: 'Undo', f: zurueck }] });
  }
  const ebene = id => ED.doc && ED.doc.ebenen.find(e => e.id === id);

  /* ---------- Zeichnen ---------- */
  /* sticker-F60 (Prüfung 07.12.2026): jede Änderung las vor dem Zeichnen die Masse der Fläche (getComputedStyle, clientWidth) und zwang den Browser, das Layout
     neu zu rechnen. Die Masse werden jetzt gemerkt und nur neu gelesen, wenn sich die Fläche ändert (ResizeObserver, Fenstergrösse, Platte auf/zu). */
  let flMass = null;
  function flaecheMessen() {
    const fl = $('#flaeche'), g = getComputedStyle(fl);
    flMass = { w: fl.clientWidth - parseFloat(g.paddingLeft) - parseFloat(g.paddingRight) - 40, h: fl.clientHeight - parseFloat(g.paddingTop) - parseFloat(g.paddingBottom) - 40 };
    return flMass;
  }
  function passeZoom(neuMessen) {
    const m = (!neuMessen && flMass && flMass.w > 0 && flMass.h > 0) ? flMass : flaecheMessen(), f = ED.doc.form;
    const fit = Math.max(1, Math.min(m.w / f.b, m.h / f.h));
    ED.S = fit * ED.zoom;
  }
  function zeichneAlles() { if (!ED.doc) return; zeichneBlatt(); zeichneRechts(); zeichneLinks(); modusSetzen(); }
  function zeichneBlatt() {
    if (!ED.doc) return;
    passeZoom();
    const f = ED.doc.form, S = ED.S, w = $('#wirt');
    w.style.width = f.b * S + 'px'; w.style.height = f.h * S + 'px';
    w.classList.toggle('ohneHilfen', !ED.schnitt);
    /* sticker-F60: nur das Blatt-SVG wird ersetzt; Rahmen, Auswahlebene, Formatzeile und Name nur, wenn sich etwas daran ändert */
    const svgNeu = SK.svg(ED.doc, { schnitt: ED.schnitt, raster: ED.raster && ED.erweitert, idz: 'ed', klasse: 'sk-svg' }), blatt = w.querySelector(':scope > .blatt'), ueber = w.querySelector(':scope > #ueber');
    if (blatt && ueber) { blatt.style.width = f.b * S + 'px'; blatt.style.height = f.h * S + 'px'; blatt.innerHTML = svgNeu; }
    else w.innerHTML = `<div class="blatt sk-blatt" style="width:${f.b * S}px;height:${f.h * S}px">${svgNeu}</div><div class="ueber" id="ueber"></div>`;
    const svg = w.querySelector('svg'); svg.setAttribute('width', f.b * S); svg.setAttribute('height', f.h * S);
    /* am Handy nur die Masse (Rest ausgeblendet), damit nichts abgeschnitten wird */
    setzeHtml($('#formatInfo'), `<span class="sk-fi-art">${esc(SK.FORMEN[f.art] ? SK.FORMEN[f.art].name : 'Shape')} · </span>${r1(f.b)} × ${r1(f.h)} mm<span class="sk-fi-rest"> · bleed 3 mm</span>`);
    const zw = Math.round(ED.S / (96 / 25.4) * 100) + ' %'; if ($('#zoomWert').textContent !== zw) $('#zoomWert').textContent = zw;
    if ($('#docName').value !== (ED.doc.name || '') && document.activeElement !== $('#docName')) $('#docName').value = ED.doc.name || '';
    zeichneAuswahl(); pruefBald(); formPunkteBald();
  }
  /* Druckprüfung misst Schrift im Blatt: nicht mitten in der Änderung, sondern im nächsten ruhigen Moment (gebündelt) */
  let pruefNr = 0;
  function pruefBald() { const nr = ++pruefNr; (window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 30))(() => { if (nr === pruefNr && ED.doc) pruefZahl(); }); }
  const setzeHtml = (el, h) => { if (el && el.__skHtml !== h) { el.innerHTML = h; el.__skHtml = h; } };
  /* sticker-F65 (Prüfung 07.12.2026): ändert sich die Breite der Fläche (Platte geht beim Anklicken auf), zeichnete der ResizeObserver 60 ms später das ganze Blatt
     noch einmal. Jetzt wird nur neu gemessen; bleibt der Massstab gleich, passiert nichts, sonst werden nur die Grössen gesetzt (das SVG skaliert über viewBox). */
  function skaliere() {
    if (!ED.doc) return; const S0 = ED.S; passeZoom(true); if (Math.abs(ED.S - S0) < 1e-6) return;
    const f = ED.doc.form, S = ED.S, w = $('#wirt'), blatt = w && w.querySelector(':scope > .blatt'), svg = w && w.querySelector('svg');
    if (!blatt || !svg) return zeichneBlatt();
    w.style.width = f.b * S + 'px'; w.style.height = f.h * S + 'px'; blatt.style.width = f.b * S + 'px'; blatt.style.height = f.h * S + 'px';
    svg.setAttribute('width', f.b * S); svg.setAttribute('height', f.h * S);
    const zw = Math.round(S / (96 / 25.4) * 100) + ' %'; if ($('#zoomWert').textContent !== zw) $('#zoomWert').textContent = zw;
    zeichneAuswahl();
  }
  function rahmenVon(id) {
    const g = $('#wirt svg') && $('#wirt svg').querySelector(`[data-ebene="${CSS.escape(id)}"]`), w = $('#wirt');
    if (!g || !w) return null;
    const b = w.getBoundingClientRect();
    /* Robert 24.11.2026 («das macht ja gar keinen sinn»): Zeichen als eingebettetes svg mit Ausschnitt (das & auf dem Streifen) massen mit der ganzen,
       abgeschnittenen Zeichnung, der Rahmen lag riesig daneben. Solche Teile werden aus ihrem sichtbaren Ausschnitt (bb) gemessen. */
    const el = ebene(id), inner = el && el.typ === 'grafik' && el.bb && g.querySelector(':scope svg[viewBox]');
    if (inner && g.getScreenCTM) {
      try {
        const m = g.getScreenCTM(), [x0, y0, bw, bh] = el.bb, pt = (x, y) => new DOMPoint(x, y).matrixTransform(m);
        const ps = [pt(x0, y0), pt(x0 + bw, y0), pt(x0, y0 + bh), pt(x0 + bw, y0 + bh)], xs = ps.map(p => p.x), ys = ps.map(p => p.y);
        const l = Math.min(...xs), t = Math.min(...ys);
        if (isFinite(l) && isFinite(t)) return { x: l - b.left, y: t - b.top, w: Math.max(...xs) - l, h: Math.max(...ys) - t };
      } catch (x) { }
    }
    const a = g.getBoundingClientRect();
    if (!a.width && !a.height) return null;
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  }
  function zeichneAuswahl(hilfen) {
    const u = $('#ueber'); if (!u) return;
    let h = '';
    if (hilfen) h += hilfen.map(l => l.v != null ? `<i class="hl" style="left:${l.v}px;top:0;bottom:0;width:1px"></i>` : `<i class="hl" style="top:${l.h}px;left:0;right:0;height:1px"></i>`).join('');
    const e = ED.sel && ebene(ED.sel), r = e && rahmenVon(e.id);
    if (r) {
      h += `<div class="auswahl" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></div>`;
      if (!e.fest) {
        [['nw', r.x, r.y], ['ne', r.x + r.w, r.y], ['sw', r.x, r.y + r.h], ['se', r.x + r.w, r.y + r.h]].forEach(([k, x, y]) => h += `<span class="griff" data-griff="${k}" style="left:${x}px;top:${y}px" title="Size"></span>`);
        h += `<span class="griff sk-dreh" data-griff="dreh" style="left:${r.x + r.w / 2}px;top:${r.y - 26}px" title="Turn"></span><i class="sk-dreh-stiel" style="left:${r.x + r.w / 2}px;top:${r.y - 20}px"></i>`;
      }
    }
    u.innerHTML = h;
  }

  /* ---------- Farbwahl: Palette des Hauses, Farben aus dem Foto, Wert, Pipette ---------- */
  const PIP = '<svg viewBox="0 0 24 24"><path d="m14.5 5.5 4 4M5 19l1-4 8.5-8.5 3 3L9 18z"/><path d="M16 4a2.1 2.1 0 0 1 3 3l-1 1-3-3z"/></svg>';
  function palette() {
    const d = Fundus.farben({ welt: 'druck' }), ids = new Set(), l = [];   // TIDE: nur die Welt «Olive und Stein» (die Welt saft des KINILAW-Fundus gibt es nicht mehr)
    [...d].forEach(f => { if (f && !ids.has(f.id)) { ids.add(f.id); l.push(f); } });
    return l;
  }
  function farbWahl(aktuell, schluessel) {
    const w = SK.farbWert(aktuell), pal = palette();
    const hinweis = window.EyeDropper ? '' : '<p class="klein sk-pip-hinweis">In Safari and Firefox the pipette picks colours in the sticker and in uploaded photos.</p>';
    return `<div class="sk-farbwahl" data-farbe="${esc(schluessel)}">
      <div class="farben">${pal.map(f => `<button data-fw="${esc(f.id)}" class="${aktuell && aktuell.f === f.id && !aktuell.w ? 'an' : ''}" style="background:${f.wert}" title="${esc(f.name)}" aria-label="${esc(f.name)}"></button>`).join('')}</div>
      ${ED.profil.length ? `<label class="unter">From the photo</label><div class="farben">${ED.profil.map(h => `<button data-fwert="${h}" class="${w === h ? 'an' : ''}" style="background:${h}" title="${h}" aria-label="${h}"></button>`).join('')}</div>` : ''}
      <div class="sk-wert"><span class="sk-wert__probe" style="background:${w}"></span><input type="text" data-hex value="${w.toUpperCase()}" maxlength="7" aria-label="Colour value" spellcheck="false"><button class="sk-pip" data-pipette title="Pipette" aria-label="Pipette">${PIP}</button></div>
      <small class="sk-farbname">${esc(SK.farbName(aktuell))}</small>${hinweis}</div>`;
  }
  /* Eine Farbe setzen: Ziel ist «el:<id>:farbe» (Text), «teil:<id>:<teil>» (Teil einer Grafik) oder «alle:<schlüssel>» (Schnellfarbe im ganzen Sticker) */
  function setzeFarbe(ziel, f) {
    const [art, id, teil] = ziel.split(':');
    const vorher = ED.doc ? JSON.parse(JSON.stringify(ED.doc)) : null, gesetzt = new Set();   // was Julie gerade selbst gefärbt hat
    aendern(d => {
      if (art === 'el') { const e = d.ebenen.find(x => x.id === id); if (e) e.farbe = f; }
      else if (art === 'teil') { const e = d.ebenen.find(x => x.id === id); if (e) { e.teile = e.teile || {}; if (f.f === teil && !f.w) delete e.teile[teil]; else e.teile[teil] = f; } }
      else if (art === 'alle') {
        ED.offenFarbe = 'alle:' + farbSchluessel(f);   // Abnahme 28.11.2026: die Schublade dieser Farbe bleibt nach der Wahl offen (ihr Schlüssel wechselt mit der Farbe)
        d.ebenen.forEach(e => {
          if ((e.typ === 'text' || e.typ === 'bogen') && farbSchluessel(e.farbe) === id) { e.farbe = f; gesetzt.add(e.id); }
          if (e.typ === 'grafik') SK.teileVon(e.roh).forEach(t => { if (farbSchluessel(e.teile && e.teile[t.k] || { f: t.k }) === id) { e.teile = e.teile || {}; if (f.f === t.k && !f.w) delete e.teile[t.k]; else e.teile[t.k] = f; gesetzt.add(e.id + ':' + t.k); } });
        });
      }
      kontrastNachziehen(d, vorher, art === 'el' ? id : null, art === 'teil' ? id + ':' + teil : null, gesetzt);
    });
  }
  /* Kontrast nachziehen (Fehlerart aus Print & feed: Schrift verschwindet nach dem Wechsel der Grundfarbe). Nach jeder Farbänderung liegt jede
     Schrift mit Kontrast ≥ 3 auf ihrem Grund (die oberste gefüllte Fläche unter ihr, sonst die Stickerform). Schrift darunter bekommt Schwarz
     oder Paper, je nachdem was besser liest. Teile von Zeichen und Formen, die in der neuen Grundfarbe verschwinden würden, ebenso.
     Das eben gewählte Element selbst bleibt, wie gewählt. */
  const lum = w => { const n = parseInt(String(w).slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const kontrastWert = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const besser = grund => kontrastWert(SK.farbWert({ f: SK.DUNKEL }), grund) >= kontrastWert(SK.farbWert({ f: SK.HELL }), grund) ? { f: SK.DUNKEL } : { f: SK.HELL };   // KINILAW: Tablea oder Kokos
  function grundUnter(d, i, x, y) {
    for (let j = i - 1; j >= 0; j--) {
      const g = d.ebenen[j]; if (g.typ !== 'grafik' || g.aus) continue;
      const bb = g.bb || [0, 0, 0, 0]; if (!g.grund && !(x >= bb[0] && x <= bb[0] + bb[2] && y >= bb[1] && y <= bb[1] + bb[3])) continue;
      const t = SK.teileVon(g.roh).find(k => k.a === 'f'); if (!t) continue;
      if (/^<svg/.test(String(g.roh).trim()) || (!g.grund && (bb[2] < 4 || bb[3] < 4))) continue;   // Zeichen und kleine Punkte sind kein Grund
      return SK.farbWert((g.teile && g.teile[t.k]) || { f: t.k });
    }
    return '#ffffff';
  }
  /* Robert 24.11.2026 («hier kann ich bestimmte farben nicht anwählen»): eine Farbe, die Julie selbst wählt, wird nie wieder ersetzt.
     Lesbar nachgezogen wird nur, was sie nicht angefasst hat (z. B. die Schrift, wenn sie den Grund umfärbt). */
  function kontrastNachziehen(d, vorher, elZiel, teilZiel, gesetzt) {
    gesetzt = gesetzt || new Set();
    const gi = d.ebenen.findIndex(e => e.grund), gAlt = vorher && vorher.ebenen.find(e => e.grund);
    d.ebenen.forEach((e, i) => {
      if (e.aus) return;
      if (e.typ === 'text' || e.typ === 'bogen') {
        if (e.id === elZiel || gesetzt.has(e.id)) return;
        const x = e.typ === 'bogen' ? e.cx : e.x, y = e.typ === 'bogen' ? e.cy + (e.oben === false ? e.r : -e.r) : e.y - e.gr * .35;
        const grund = grundUnter(d, i, x, y);
        if (kontrastWert(SK.farbWert(e.farbe), grund) < 3) e.farbe = besser(grund);
      } else if (e.typ === 'grafik' && i !== gi && gi >= 0) {
        const bb = e.bb || [0, 0, 0, 0], mx = bb[0] + bb[2] / 2, my = bb[1] + bb[3] / 2, grund = grundUnter(d, i, mx, my);
        const alt = gAlt ? vorher.ebenen[i] : null;
        SK.teileVon(e.roh).forEach(t => {
          if (teilZiel === e.id + ':' + t.k || gesetzt.has(e.id + ':' + t.k)) return;
          const w = SK.farbWert((e.teile && e.teile[t.k]) || { f: t.k });
          if (kontrastWert(w, grund) >= 1.3) return;
          const wAlt = alt && alt.id === e.id ? SK.farbWert((alt.teile && alt.teile[t.k]) || { f: t.k }) : null, gAltW = alt ? grundUnter(vorher, i, mx, my) : null;
          if (wAlt && gAltW && kontrastWert(wAlt, gAltW) < 1.3) return;   // war schon vorher so (gewollt), bleibt
          e.teile = e.teile || {}; e.teile[t.k] = besser(grund);
        });
      }
    });
  }
  const farbSchluessel = f => f ? (f.w ? 'w' + f.w.toLowerCase() : 'f' + f.f) : '';
  function farbEreignisse(wurzel) {
    wurzel.addEventListener('click', e => {
      const fw = e.target.closest('[data-fw],[data-fwert]'); const box = e.target.closest('[data-farbe]');
      if (fw && box) return setzeFarbe(box.dataset.farbe, fw.dataset.fw ? { f: fw.dataset.fw } : { w: fw.dataset.fwert });
      const p = e.target.closest('[data-pipette]'); if (p && box) return pipette(box.dataset.farbe);
    });
    wurzel.addEventListener('change', e => {
      const i = e.target.closest('[data-hex]'), box = e.target.closest('[data-farbe]'); if (!i || !box) return;
      let v = i.value.trim(); if (/^[0-9a-f]{6}$/i.test(v)) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(c => c + c).join('');
      if (!/^#[0-9a-f]{6}$/i.test(v)) { melde('That is not a colour value. Example: #40391a'); i.value = ''; return; }
      setzeFarbe(box.dataset.farbe, { w: v.toLowerCase() });
    });
  }
  async function pipette(ziel) {
    if (window.EyeDropper) {
      try { const r = await new EyeDropper().open(); if (r && r.sRGBHex) setzeFarbe(ziel, { w: hexAus(r.sRGBHex) }); } catch (e) { /* abgebrochen */ }
      return;
    }
    // Safari, Firefox: im Entwurf und in hochgeladenen Fotos
    let c;
    try {
      c = await SKDruck.raster(ED.doc, Math.min(1600, ED.doc.form.b * ED.S * (devicePixelRatio || 1)));
    } catch (e) {
      melde(e instanceof SKDruck.FotoFehler ? SKDruck.fotoFehlerText(e) : 'Die Pipette konnte den Sticker nicht lesen.', { fehler: true });
      return;
    }
    ED.pipette = { ziel, c };
    document.body.classList.add('sk-pipette-an');
    if (ED.tab !== 'fotos') { const w = $('#wirt'), r = w.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) w.scrollIntoView({ block: 'center' }); }
    melde('Pipette: tap a colour in the sticker or in a photo. Esc stops.', { ms: 6000 });
  }
  function hexAus(s) { s = String(s); if (s[0] === '#') return s.slice(0, 7).toLowerCase(); const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(s); return m ? '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('') : '#000000'; }
  function pipetteAus() { ED.pipette = null; document.body.classList.remove('sk-pipette-an'); }
  function pixel(c, x, y) { const d = c.getContext('2d').getImageData(Math.max(0, Math.min(c.width - 1, x)), Math.max(0, Math.min(c.height - 1, y)), 1, 1).data; return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); }
  function pipetteKlick(e) {
    if (!ED.pipette) return false;
    const bl = e.target.closest('.sk-blatt'), im = e.target.closest('img[data-pipette-bild]');
    let w = null;
    if (bl) { const r = bl.getBoundingClientRect(), c = ED.pipette.c; w = pixel(c, Math.floor((e.clientX - r.left) / r.width * c.width), Math.floor((e.clientY - r.top) / r.height * c.height)); }
    else if (im) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); const r = im.getBoundingClientRect(); w = pixel(c, Math.floor((e.clientX - r.left) / r.width * c.width), Math.floor((e.clientY - r.top) / r.height * c.height)); }
    if (!w) return false;
    e.preventDefault(); e.stopPropagation();
    const z = ED.pipette.ziel; pipetteAus(); setzeFarbe(z, { w }); melde('Colour taken: ' + w.toUpperCase());
    return true;
  }

  /* ---------- Farbprofil eines Fotos (die häufigsten Farben, k-Mittel auf 64×64 Punkten) ---------- */
  function farbprofil(bild, n = 6) {
    const c = document.createElement('canvas'), k = 64; c.width = k; c.height = k; const x = c.getContext('2d'); x.drawImage(bild, 0, 0, k, k);
    const d = x.getImageData(0, 0, k, k).data, p = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) p.push([d[i], d[i + 1], d[i + 2]]);
    if (!p.length) return [];
    let m = Array.from({ length: n }, (_, i) => p[Math.floor((i + .5) * p.length / n)].slice());
    for (let it = 0; it < 12; it++) {
      const s = m.map(() => [0, 0, 0, 0]);
      p.forEach(q => { let b = 0, bd = 1e9; m.forEach((c2, j) => { const dd = (q[0] - c2[0]) ** 2 + (q[1] - c2[1]) ** 2 + (q[2] - c2[2]) ** 2; if (dd < bd) { bd = dd; b = j; } }); s[b][0] += q[0]; s[b][1] += q[1]; s[b][2] += q[2]; s[b][3]++; });
      m = m.map((c2, j) => s[j][3] ? [s[j][0] / s[j][3], s[j][1] / s[j][3], s[j][2] / s[j][3], s[j][3]] : c2);
    }
    return m.sort((a, b) => (b[3] || 0) - (a[3] || 0)).map(c2 => '#' + c2.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''))
      .filter((h, i, l) => l.indexOf(h) === i);
  }

  /* ---------- Rechte Platte «Design» ---------- */
  const ZU_KNOPF = '<button class="rechts__zu" data-tu="zu" aria-label="Close (Esc)" title="Close (Esc)"><svg viewBox="0 0 24 24"><path d="M9 14.5 4 9.5l5-5M4 9.5h11a5 5 0 0 1 0 10h-3"/></svg></button>';
  /* KINILAW 11.12.2026: Name des Reglers für Vorlesegeräte (bei The Cat & Gun der interne Schlüssel, etwa «skala»); englisch, die Übersetzung des Hauses macht ihn deutsch */
  const REGLER_NAME = { dreh: 'Rotate', r: 'Radius', skala: 'Size', sperr: 'Letter spacing', start: 'Start' };
  function regler(k, v, min, max, schritt, anzeige) { return `<div class="regler"><input type="range" data-r="${k}" min="${min}" max="${max}" step="${schritt}" value="${v}" aria-label="${esc(REGLER_NAME[k] || k)}"><output>${esc(anzeige)}</output></div>`; }
  function rechtsOffen(offen) { const st = $('.studio'); if (st) st.classList.toggle('rechts-zu', !offen); }
  function zeichneRechts() {
    const R = $('#rechts'), e = ED.sel && ebene(ED.sel);
    rechtsOffen(!!e || ED.erweitert);
    if (!ED.doc) { setzePlatte(R, ''); return; }
    if (!e) { if (setzePlatte(R, stickerPlatte())) verteilen(); return; }
    const art = { text: 'Text', bogen: 'Text along the edge', grafik: e.grund ? 'Sticker shape' : 'Shape', bild: 'Photo' }[e.typ];
    let h = `<div class="rechts__kopf"><small>Gestaltung</small>${ZU_KNOPF}</div><h2>${esc(art)}</h2><p class="klein sk-ebenenname">${esc(e.name || '')}</p>`;
    if (e.typ === 'text' || e.typ === 'bogen') {
      const s = SK.schrift(e.schrift), schriften = Fundus.schriften() || [];
      h += `<div class="gruppe"><label>Words</label><textarea class="textfeld" id="eText" rows="${e.typ === 'text' ? 3 : 2}" maxlength="5000">${esc(e.text)}</textarea><p class="klein">Or tap the words twice on the sticker.</p></div>
        <div class="gruppe"><label>Font</label><div class="segment segment--schrift sk-schriften">${schriften.map(f => `<button data-schrift="${esc(f.id)}" class="${s.id === f.id ? 'an' : ''}" style="font-family:'${esc(f.familie || f.name)}'">${esc(f.name)}</button>`).join('')}</div>
          ${(s.schnitte || []).length > 1 ? `<div class="segment" style="margin-top:8px">${[[400, 'Regular'], [500, 'Medium'], [600, 'Semibold']].filter(([w]) => w >= Math.min(...s.schnitte) && w <= Math.max(...s.schnitte)).map(([w, t]) => `<button data-schnitt="${w}" class="${(+e.schnitt || 400) === w ? 'an' : ''}">${t}</button>`).join('')}</div>` : ''}</div>
        <div class="gruppe"><label>Size</label><div class="groesse"><button data-grschritt="-1" aria-label="Smaller">−</button><input type="number" min="2" max="300" step="0.5" data-grpt value="${r1(e.gr * (e.sx ?? 1) * PT)}"><span>pt</span><button data-grschritt="1" aria-label="Bigger">+</button></div></div>
        <div class="gruppe"><label>Style</label><div class="segment">${[[0, 'Normal'], [1, 'Capitals']].map(([k, t]) => `<button data-gross="${k}" class="${!!e.gross === !!k ? 'an' : ''}">${t}</button>`).join('')}</div>
          <label class="unter">Letter spacing</label>${regler('sperr', e.sperr || 0, -.05, .5, .01, (e.sperr || 0).toFixed(2))}</div>
        <div class="gruppe"><label>Colour</label>${farbWahl(e.farbe, 'el:' + e.id + ':farbe')}</div>`;
      if (e.typ === 'text') h += `<div class="gruppe"><label>Alignment</label><div class="segment">${[['start', 'Left'], ['middle', 'Centre'], ['end', 'Right']].map(([k, t]) => `<button data-anker="${k}" class="${e.anker === k ? 'an' : ''}">${t}</button>`).join('')}</div></div>`;
      else h += `<div class="gruppe"><label>Edge</label><div class="segment">${[[1, 'Top'], [0, 'Bottom']].map(([k, t]) => `<button data-oben="${k}" class="${!!e.oben === !!k ? 'an' : ''}">${t}</button>`).join('')}</div>
          <label class="unter">Distance from the centre</label>${regler('r', e.r, 3, Math.max(e.r + 5, ED.doc.form.b / 2), .1, r1(e.r) + ' mm')}
          <label class="unter">Position on the edge</label>${regler('start', e.start ?? 25, 0, 50, .5, Math.round(e.start ?? 25) + ' %')}</div>`;
    } else if (e.typ === 'grafik') {
      const teile = SK.teileVon(e.roh);
      h += `<div class="gruppe"><label>${teile.length > 1 ? 'Colours, each on its own' : 'Colour'}</label>${teile.map(t => `<div class="sk-teil"><span class="unter">${esc((Fundus.farbe(t.k) || {}).name || t.k)}${t.a === 's' ? ' · line' : ''}</span>${farbWahl(e.teile && e.teile[t.k] || { f: t.k }, 'teil:' + e.id + ':' + t.k)}</div>`).join('') || '<p class="klein">This part has no colour of its own.</p>'}</div>`;
      if (e.grund) h += `<div class="gruppe"><p class="klein">The shape of the sticker. Its outline is the cut line. Size and shape: tap the sticker background, then «Sticker».</p></div>`;
    } else if (e.typ === 'bild') {
      h += `<div class="gruppe"><label>Photo</label><p class="klein" style="margin:0 0 8px">${esc(e.name || '')} · ${e.px ? e.px[0] + ' × ' + e.px[1] + ' px' : ''}</p><div class="knoepfe"><button data-tu="fotoTausch">Change photo</button></div></div>`;
    }
    if (!e.grund) {
      const sk = Math.round((e.sx ?? 1) * 100);
      if (e.typ !== 'text' && e.typ !== 'bogen') h += `<div class="gruppe"><label>Size</label>${regler('skala', sk, 10, 400, 1, sk + ' %')}</div>`;
      h += `<div class="gruppe"><label>Turn</label>${regler('dreh', e.dreh || 0, -180, 180, 1, Math.round(e.dreh || 0) + '°')}</div>`;
    }
    if (ED.erweitert) {
      h += `<div class="gruppe sk-erw-g"><label>Position in mm</label><div class="masse"><label>Across<input type="number" step=".5" data-pos="x" value="${r1(e.tx || 0)}"></label><label>Down<input type="number" step=".5" data-pos="y" value="${r1(e.ty || 0)}"></label></div></div>
        <div class="gruppe sk-erw-g"><label>Line up on the sticker</label><div class="segment sk-ausrichten">${[['l', 'Left'], ['c', 'Centre'], ['r', 'Right']].map(([k, t]) => `<button data-ausr="${k}">${t}</button>`).join('')}</div><div class="segment sk-ausrichten" style="margin-top:6px">${[['o', 'Top'], ['m', 'Middle'], ['u', 'Bottom']].map(([k, t]) => `<button data-ausr="${k}">${t}</button>`).join('')}</div></div>
        <div class="gruppe sk-erw-g"><label>Layer</label><div class="knoepfe"><button data-tu="hoch">Forward</button><button data-tu="runter">Backward</button><button data-tu="ganzhoch">To the front</button><button data-tu="ganzrunter">To the back</button></div></div>`;
    }
    h += `<div class="gruppe"><div class="knoepfe">${e.grund ? '' : `<button data-tu="kopie">Copy</button>`}${ED.erweitert ? `<button data-tu="aus">${e.aus ? 'Show' : 'Hide'}</button><button data-tu="fest">${e.fest ? 'Unlock' : 'Lock'}</button>` : ''}${e.grund ? '' : '<button data-tu="weg" class="weg">Delete</button>'}</div></div>`;
    if (setzePlatte(R, h)) verteilen();
  }
  /* sticker-F60: die rechte Platte wird nur neu gebaut, wenn ihr Inhalt anders ist (Farbe, Lage, Grösse ändern oft nur das Blatt); dann wird auch nur
     dann neu verteilt. Gibt true zurück, wenn neu gebaut wurde. */
  function setzePlatte(R, h) {
    if (R.__skHtml === h) return false;
    const U = $('#rechtsUnter'); if (U) { U.innerHTML = ''; U.hidden = true; }   // die Gruppen unter dem Sticker gehören zur alten Platte
    R.innerHTML = h; R.__skHtml = h; return true;
  }
  /* Robert 05.12.2026 (Bild: rechts geht die Leiste weit nach unten, unter dem Sticker ist alles leer): «… dass ein Teil der Sachen, die jetzt rechts so
     runtergehen …, unter den Stickern einfach noch sind». Ist die Leiste rechts höher als die Bildfläche mit ihrer Fussleiste, rücken ihre letzten Gruppen
     in die Fläche unter dem Sticker (#rechtsUnter, gleiche Gestaltung und dieselben Knöpfe), bis die Leiste rechts so hoch ist wie die Bildfläche.
     Dort stehen sie zu zweit nebeneinander; geht es nicht auf, nimmt die letzte die ganze Breite (Leerraum-Regel), «Copy · Delete» immer die ganze Breite.
     Nur wenn Bildfläche und Leiste nebeneinander stehen; am Handy und bei schmalem Fenster bleibt alles in der Leiste. */
  function verteilen() {
    const R = $('#rechts'), U = $('#rechtsUnter'), m = $('.studio .mitte'); if (!R || !U || !m) return;
    const zurueck = () => { [...U.children].forEach(g => { g.classList.remove('sk-ganz', 'sk-erste'); g.style.gridRow = ''; R.appendChild(g); }); U.hidden = true; };
    zurueck();
    const rr = R.getBoundingClientRect(), mr = m.getBoundingClientRect();
    if (!rr.height || !mr.height || rr.left < mr.right - 1 || ($('#start') && !$('#start').hidden)) return;
    const gr = [...R.children].filter(g => g.classList.contains('gruppe'));
    if (rr.height <= mr.height + 24 || gr.length < 4) return;
    /* k letzte Gruppen nach unten: so legen, messen; genommen wird das k, bei dem Leiste und Bildfläche am gleichsten enden */
    const lege = k => {
      zurueck(); if (!k) return;
      gr.slice(gr.length - k).forEach(g => U.appendChild(g)); U.hidden = false;
      const l = [...U.children], zwei = U.clientWidth >= 520, fuss = l.filter(g => g.querySelector('.knoepfe') && !g.querySelector('label')), rest = l.filter(g => !fuss.includes(g));
      U.classList.toggle('sk-zwei', zwei);
      fuss.forEach(g => g.classList.add('sk-ganz'));
      if (zwei && rest.length % 2) rest[rest.length - 1].classList.add('sk-ganz');
      /* «Copy · Delete» unter die kürzere der beiden letzten Gruppen, die längere reicht über beide Reihen: kein Loch neben der längeren */
      else if (zwei && fuss.length === 1 && rest.length >= 2) {
        const a = rest[rest.length - 2], b = rest[rest.length - 1], d = a.offsetHeight - b.offsetHeight;
        if (Math.abs(d) > 40) { (d > 0 ? a : b).style.gridRow = 'span 2'; fuss[0].classList.remove('sk-ganz'); }
      }
      const oben = l[0].offsetTop; l.forEach(g => g.classList.toggle('sk-erste', g.offsetTop === oben));
    };
    let best = { d: Infinity, k: 0 };
    for (let k = 1; k <= gr.length - 2; k++) {
      lege(k);
      const d = R.getBoundingClientRect().height - m.getBoundingClientRect().height;
      if (Math.abs(d) < best.d) best = { d: Math.abs(d), k };
      if (d < 0) break;   // die Leiste ist schon kürzer als die Bildfläche: mehr nach unten wird nur schlechter
    }
    lege(best.k);
  }

  function stickerPlatte() {
    const d = ED.doc, f = d.form, ber = (window.SKStart && SKStart.bereiche()) || [];
    let h = `<div class="rechts__kopf"><small>Gestaltung</small>${ZU_KNOPF}</div><h2>Sticker</h2>
      <div class="gruppe"><label>Area</label><select id="eBereich">${ber.map(b => `<option value="${b.id}" ${b.id === d.bereich ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>
      <div class="gruppe"><label>Size in mm</label><div class="masse"><label>Width<input type="number" min="15" max="300" step="1" data-form="b" value="${r1(f.b)}"></label><label>Height<input type="number" min="10" max="300" step="1" data-form="h" value="${r1(f.h)}" ${f.art === 'kreis' ? 'disabled' : ''}></label></div>
        <p class="klein">${f.art === 'kreis' ? 'Round: width and height stay the same.' : 'The words and parts stay where they are.'}</p></div>`;
    if (ED.erweitert) {
      const formen = Object.entries(SK.FORMEN).filter(([k]) => k === f.art || formPasst(k)), weniger = formen.length < Object.keys(SK.FORMEN).length;
      h += `<div class="gruppe"><label>Shape</label><div class="segment sk-formwahl" style="--sk-n:${formen.length}">${formen.map(([k, F]) => `<button data-formart="${k}" class="${f.art === k ? 'an' : ''}">${F.name}</button>`).join('')}</div><p class="klein">The outline of the sticker is the cut line.${weniger ? ' Shapes that would cut through a part of this sticker are not offered.' : ''}</p></div>
      <div class="gruppe"><label>Layers</label><ol class="sk-ebenen">${d.ebenen.slice().reverse().map(e => `<li data-wahl="${esc(e.id)}" class="${e.aus ? 'aus' : ''}"><span class="sk-ebenen__mini">${e.typ === 'text' || e.typ === 'bogen' ? 'T' : e.typ === 'bild' ? '▣' : '●'}</span><b>${esc(e.name || e.typ)}</b><button data-ebaus="${esc(e.id)}" title="${e.aus ? 'Show' : 'Hide'}" aria-label="${e.aus ? 'Show' : 'Hide'}">${e.aus ? '○' : '◉'}</button></li>`).join('')}</ol></div>`;
    }
    const m = motivHinweis(d); if (m) h += `<div class="gruppe">${m}</div>`;
    return h;
  }
  /* Wo kommt ein Motiv dieses Stickers schon vor (Hinweis, nie Sperre) */
  function motivHinweis(d, nurSchluessel) {
    return '';   // Robert 24.11.2026 («Du kannst … die ganze Kachel da unten wegmachen … interessiert doch keinen»): der Hinweis erscheint nirgends mehr
    const andere = alle().filter(x => x.id !== d.id), l = [];
    const ms = nurSchluessel ? [nurSchluessel] : [...SK.motive(d)];
    ms.forEach(k => { const wo = SK.woSchon(k, andere); if (wo.length) l.push({ k, wo }); });
    if (!l.length) return '';
    const ber = (window.SKStart && SKStart.bereiche()) || [], bn = id => (ber.find(b => b.id === id) || {}).name || '';
    /* Robert 24.11.2026 («und was soll das heißen already used»): sagt jetzt, welches Teil auf welchen anderen Stickern schon vorkommt und dass ein Klick sie öffnet */
    const teilName = k => { if (!k.startsWith('el:')) return '«' + k.slice(3) + '»'; const n = (Fundus.elemente({}).find(e => e.id === k.slice(3)) || {}).name || k.slice(3); return n; };   /* KINILAW: Namen im Fundus sind deutsch («Zeichen K»), «The …» fällt weg */
    return `<div class="sk-motiv"><b>Also on other stickers</b>${l.slice(0, 4).map(x => `<p><span>${esc(teilName(x.k))}</span> is also on ${x.wo.slice(0, 3).map(s => `<a href="#" data-oeffne="${esc(s.id)}">${esc(s.name)}</a>${bn(s.bereich) ? ' <small>(' + esc(bn(s.bereich)) + ')</small>' : ''}`).join(', ')}${x.wo.length > 3 ? ` and ${x.wo.length - 3} other ${x.wo.length - 3 === 1 ? 'sticker' : 'stickers'}` : ''}.</p>`).join('')}<p><small>Click a name to open that sticker.</small></p></div>`;
  }

  /* ---------- Linke Platte ---------- */
  function zeichneLinks() {
    if (!ED.doc) return;
    const d = ED.doc, texte = d.ebenen.filter(e => (e.typ === 'text' || e.typ === 'bogen'));
    setzeHtml($('#einfachTexte'), texte.length ? texte.map(e => `<label class="sk-feld">${esc(e.name || 'Words')}<textarea rows="${e.typ === 'text' && String(e.text).includes('\n') ? 2 : 1}" data-schnelltext="${esc(e.id)}" maxlength="5000">${esc(e.text)}</textarea></label>`).join('') : '<p class="klein">Mit «Text» können Sie bearbeitbare Wörter hinzufügen.</p>');   // sticker-F60: nur wenn anders
    // Farben des Stickers: jede benutzte Farbe einmal, Ändern färbt alle Teile mit dieser Farbe um
    const farben = new Map();
    d.ebenen.forEach(e => {
      if (e.aus) return;
      if (e.typ === 'text' || e.typ === 'bogen') farben.set(farbSchluessel(e.farbe), e.farbe);
      if (e.typ === 'grafik') SK.teileVon(e.roh).forEach(t => { const f = e.teile && e.teile[t.k] || { f: t.k }; farben.set(farbSchluessel(f), f); });
    });
    const fokus = document.activeElement && document.activeElement.closest('#einfachFarben') ? document.activeElement.closest('[data-farbe]')?.dataset.farbe : null;
    const offen = new Set([...document.querySelectorAll('#einfachFarben details[open] [data-farbe]')].map(x => x.dataset.farbe)); if (ED.offenFarbe) offen.add(ED.offenFarbe); ED.offenFarbe = null;
    $('#einfachFarben').innerHTML = [...farben.entries()].map(([k, f]) => `<details class="wo-schublade sk-schnellfarbe"${fokus === 'alle:' + k || offen.has('alle:' + k) ? ' open' : ''}><summary><span class="sk-wert__probe" style="background:${SK.farbWert(f)}"></span>${esc(SK.farbName(f))}</summary><div>${farbWahl(f, 'alle:' + k)}</div></details>`).join('');
    const m = motivHinweis(d); $('#einfachMotiv').hidden = !m; $('#einfachMotiv').innerHTML = m;
    const ber = (window.SKStart && SKStart.bereiche()) || [], b = ber.find(x => x.id === d.bereich);
    setzeHtml($('#dna'), `<p class="klein">${esc(b ? b.name : '')}${d.herkunft === 'haus' ? ' · a sticker of the house, read from the brand book' : ''}</p>${d.vorbild ? `<p class="klein">${/^\/_werkzeuge\//.test(d.vorbild) ? 'As in the brand book:' : 'As printed until now:'}</p><img class="sk-vorbild" src="${esc(d.vorbild)}" alt="">` : ''}`);
  }

  /* ---------- Ziehen, Griffe ---------- */
  let zug = null;
  function blattPunkt(e) { const r = $('#wirt').getBoundingClientRect(); return [(e.clientX - r.left) / ED.S, (e.clientY - r.top) / ED.S]; }
  function anfassen(e) {
    if (pipetteKlick(e)) return;
    const gr = e.target.closest('[data-griff]');
    if (gr && ED.sel) {
      const el = ebene(ED.sel), r = rahmenVon(el.id);
      zug = { art: gr.dataset.griff, id: el.id, start: blattPunkt(e), vorher: JSON.stringify(ED.doc), el0: kopie(el), mitte: [(r.x + r.w / 2) / ED.S, (r.y + r.h / 2) / ED.S] };
      e.preventDefault(); gr.setPointerCapture?.(e.pointerId); return;
    }
    let g = treffer(e);
    /* Zweiter Klick eines Doppelklicks: bleibt beim Element des ersten, auch wenn sich das Blatt dazwischen verschoben hat (die Platte rechts
       geht beim Wählen auf und das Blatt wird kleiner). Sonst trifft der Doppelklick auf Text die Fläche darunter. */
    const vor = ED.klick; ED.klick = null;
    if (vor && Date.now() - vor.t < 500 && Math.hypot(e.clientX - vor.x, e.clientY - vor.y) < 12 && ebene(vor.id)) { const g0 = $('#wirt svg') && $('#wirt svg').querySelector(`[data-ebene="${CSS.escape(vor.id)}"]`); if (g0) g = g0; }
    if (g) ED.klick = { id: g.dataset.ebene, t: Date.now(), x: e.clientX, y: e.clientY };
    if (!g) { if (e.target.closest('#wirt')) { waehle(null); } return; }
    let id = g.dataset.ebene, el = ebene(id);
    if (el && el.fest && !ED.erweitert) return;
    if (ED.sel !== id) waehle(id);
    if (el.fest) return;
    zug = { art: 'zieh', id, start: blattPunkt(e), vorher: JSON.stringify(ED.doc), el0: kopie(el), bewegt: false };
    e.preventDefault();
  }
  /* Welche Ebene liegt unter dem Finger: von oben nach unten; Text gilt im ganzen Rahmen als getroffen (WebKit trifft sonst nur die Buchstaben) */
  function treffer(e) {
    const svg = $('#wirt svg'); if (!svg || !e.target.closest('#wirt')) return null;
    const direkt = e.target.closest('[data-ebene]');
    for (const el of ED.doc.ebenen.slice().reverse()) {
      if (el.aus) continue;
      const g = svg.querySelector(`[data-ebene="${CSS.escape(el.id)}"]`); if (!g) continue;
      if (g === direkt) return g;
      if (el.typ === 'text' || el.typ === 'bogen') {
        const r = g.getBoundingClientRect(), drin = e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 2;
        if (drin && el.typ === 'text') return g;
        /* Bogentext: auch zwischen den Buchstaben trifft ein Klick, solange er im Band der Schrift liegt (Fehlerart: Doppelklick auf Text trifft nicht) */
        if (drin && el.typ === 'bogen' && g.getScreenCTM) { try { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse()), d = Math.hypot(p.x - el.cx, p.y - el.cy); if (Math.abs(d - el.r) <= Math.max(el.gr, 1.5) * 1.1) return g; } catch (x) { } }
      }
    }
    return direkt;
  }
  /* sticker-F62 (Prüfung 07.12.2026): ziehen() lief auf jedem Mausereignis (bei 120 Hz und mehr öfter als Bilder). Jetzt wird je Bild nur das letzte
     Ereignis verarbeitet; beim Loslassen zählt das letzte noch offene. */
  let zugEreignis = null, zugBild = 0;
  function ziehen(e) {
    if (!zug) return;
    zugEreignis = { clientX: e.clientX, clientY: e.clientY, altKey: e.altKey, shiftKey: e.shiftKey };
    if (!zugBild) zugBild = requestAnimationFrame(zugAusfuehren);
  }
  function zugAusfuehren() { zugBild = 0; const e = zugEreignis; zugEreignis = null; if (e) ziehenJetzt(e); }
  function ziehenJetzt(e) {
    if (!zug) return;
    const p = blattPunkt(e), dx = p[0] - zug.start[0], dy = p[1] - zug.start[1], el = ebene(zug.id), f = ED.doc.form;
    if (!el) return;
    const hilfen = [];
    if (zug.art === 'zieh') {
      if (!zug.bewegt && Math.hypot(dx, dy) * ED.S < 3) return;
      zug.bewegt = true;
      let nx = (zug.el0.tx || 0) + dx, ny = (zug.el0.ty || 0) + dy;
      // Einrasten an der Mitte des Stickers (und am Raster, wenn an)
      el.tx = nx; el.ty = ny; zeichneEbeneNeu(el);
      const r = rahmenVon(el.id);
      if (r && !e.altKey) {
        const cx = (r.x + r.w / 2) / ED.S, cy = (r.y + r.h / 2) / ED.S, fang = 6 / ED.S;
        if (Math.abs(cx - f.b / 2) < fang) { nx += f.b / 2 - cx; hilfen.push({ v: f.b / 2 * ED.S }); }
        if (Math.abs(cy - f.h / 2) < fang) { ny += f.h / 2 - cy; hilfen.push({ h: f.h / 2 * ED.S }); }
        if (ED.raster && ED.erweitert) { if (!hilfen.some(x => x.v != null)) nx = Math.round(nx); if (!hilfen.some(x => x.h != null)) ny = Math.round(ny); }
      }
      el.tx = r2(nx); el.ty = r2(ny);
    } else if (zug.art === 'dreh') {
      const a = Math.atan2(p[1] - zug.mitte[1], p[0] - zug.mitte[0]) * 180 / Math.PI + 90;
      let d = Math.round(a); if (!e.shiftKey) { const z = Math.round(d / 15) * 15; if (Math.abs(z - d) < 4) d = z; }
      el.dreh = ((d + 540) % 360) - 180;
    } else {
      const d0 = Math.hypot(zug.start[0] - zug.mitte[0], zug.start[1] - zug.mitte[1]), d1 = Math.hypot(p[0] - zug.mitte[0], p[1] - zug.mitte[1]);
      const k = Math.max(.1, Math.min(10, d0 ? d1 / d0 : 1));
      el.sx = r2((zug.el0.sx ?? 1) * k); el.sy = r2((zug.el0.sy ?? 1) * k);
    }
    zeichneEbeneNeu(el); zeichneAuswahl(hilfen);
  }
  function loslassen() {
    if (!zug) return;
    if (zugBild) { cancelAnimationFrame(zugBild); zugAusfuehren(); }
    const z = zug; zug = null;
    if (z.art === 'zieh' && !z.bewegt) return;
    const el = ebene(z.id);
    // Text: Grösse in die Schriftgrösse übernehmen (Schrift bleibt scharf und die Grösse in pt stimmt)
    if (el && (el.typ === 'text' || el.typ === 'bogen') && z.art !== 'zieh' && z.art !== 'dreh') {
      const k = (el.sx ?? 1) / (z.el0.sx ?? 1); el.sx = z.el0.sx ?? 1; el.sy = z.el0.sy ?? 1;
      el.gr = r2(z.el0.gr * k); if (el.typ === 'bogen') el.r = r2(z.el0.r * k);
    }
    if (z.vorher === JSON.stringify(ED.doc)) return;   // Fehlerjagd 14.12.2026: Griff nur angeklickt, kein leerer Undo-Schritt
    textFertig();
    ED.hist.push(z.vorher); ED.zukunft = []; ED.doc.geaendert = Date.now();
    zurueckSchreiben(); zeichneBlatt(); zeichneRechts();
  }
  function zeichneEbeneNeu(el) {
    const g = $('#wirt svg') && $('#wirt svg').querySelector(`[data-ebene="${CSS.escape(el.id)}"]`); if (!g) return;
    const t = SK.trafo(el); if (t) g.setAttribute('transform', t); else g.removeAttribute('transform');
  }
  function waehle(id) {
    if (ED.pipette) return;
    ED.sel = id; zeichneAuswahl(); zeichneRechts();
  }

  /* ---------- Neue Ebenen ---------- */
  async function neuesElement(art) {
    if (!ED.doc) return;
    const f = ED.doc.form;
    if (art === 'bild') { zeigeTab('fotos'); $('#fotoDatei').click(); return; }
    if (art === 'zeichen') { zeigeTab('elemente'); melde('Tap a sign of the house to put it on the sticker.'); return; }
    let e;
    if (art === 'text') e = { id: SK.neueId(), typ: 'text', name: 'Words', text: 'Ihre Wörter', x: f.b / 2, y: f.h / 2, gr: r2(Math.min(f.h * .16, f.b * .1)), anker: 'middle', schrift: { rolle: 'druck' }, schnitt: 400, sperr: 0, farbe: { f: kontrast() } };
    else if (art === 'bogen') { const r = Math.min(f.b, f.h) / 2 * .8; e = { id: SK.neueId(), typ: 'bogen', name: 'Words on the edge', text: 'TIDE', cx: f.b / 2, cy: f.h / 2, r: r2(r), oben: true, start: 25, gr: r2(r * .13), schrift: { rolle: 'lauf' }, schnitt: 500, sperr: .18, farbe: { f: kontrast() } }; }
    else if (art === 'linie') e = SK.linieEbene(f.b * .3, f.h * .7, f.b * .4, { f: kontrast() });
    else if (SK.FORMEN[art]) { const F = SK.FORMEN[art], k = Math.min(f.b * .4 / F.b, f.h * .4 / F.h); e = SK.formEbene(art, f.b / 2 - F.b * k / 2, f.h / 2 - F.h * k / 2, F.b * k, F.h * k, { f: 'olivenholz' }); }   // TIDE: Olivenholz (zweite Farbe der Zentrale) statt Calamansi (bei The Cat & Gun das Rot des Billardtischs)
    if (!e) return;
    aendern(d => d.ebenen.push(e)); ED.sel = e.id; zeichneAuswahl(); zeichneRechts();
    if (e.typ === 'text' || e.typ === 'bogen') setTimeout(() => { const t = $('#eText'); if (t) { t.focus(); t.select(); } }, 50);
  }
  function kontrast(d = ED.doc) { const g = d.ebenen.find(e => e.grund); const k = g && SK.teileVon(g.roh)[0]; const w = k ? SK.farbWert(g.teile && g.teile[k.k] || { f: k.k }) : '#ffffff'; const n = parseInt(w.slice(1), 16); const l = (0.2126 * (n >> 16) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; return l < .5 ? SK.HELL : SK.DUNKEL; }
  /* Element aus dem Fundus einsetzen: Zeichen als eine Ebene, Sticker (Billardkugel) in seinen Teilen, eingepasst */
  async function elementEinsetzen(id) {
    const dokument = ED.doc;
    if (!dokument) return;
    const f = dokument.form, el = Fundus.elemente({}).find(x => x.id === id); if (!el) return;
    const vorher = SK.woSchon('el:' + id, alle(), dokument.id);
    let neu;
    try {
      if (el.art === 'zeichen') {
        const b = Math.min(f.b * .5, f.h * .5 * el.b / el.h);
        const e = await SK.zeichenEbene(id, f.b / 2 - b / 2, f.h / 2 - b * el.h / el.b / 2, b);
        e.teile = { [SK.teileVon(e.roh)[0]?.k || 'kiefer']: { f: kontrast(dokument) } };
        neu = [e];
      } else {
        const quelle = await SK.ausFundus(id), k = Math.min(f.b * .5 / quelle.form.b, f.h * .5 / quelle.form.h), ox = f.b / 2 - quelle.form.b * k / 2, oy = f.h / 2 - quelle.form.h * k / 2;
        neu = quelle.ebenen.map(e => { const [px, py] = SK.pivot(e); e.sx = k; e.sy = k; e.tx = r2(ox - px + k * px); e.ty = r2(oy - py + k * py); delete e.grund; e.motiv = e.motiv || id; if (e.name === 'Sticker shape') e.name = el.name; return e; });
      }
    } catch (e) {
      melde('Das Markenelement konnte nicht geladen werden. Versuchen Sie es erneut.', { fehler: true });
      return;
    }
    if (!neu.length || !aendereSticker(dokument.id, d => d.ebenen.push(...neu))) return;
    if (ED.doc?.id === dokument.id) { ED.sel = neu[0].id; zeichneAuswahl(); zeichneRechts(); }
    if (vorher.length) melde(`${el.name} is already on ${vorher.length} other sticker${vorher.length > 1 ? 's' : ''}: ${vorher.slice(0, 3).map(s => s.name).join(', ')}.`, { ms: 9000 });
  }

  /* ---------- Fotos ---------- */
  async function fotoDatei(datei) {
    if (!datei) return;
    const ziel = ED.doc?.id;
    if (!/^image\//.test(datei.type) && !/\.(jpe?g|png|webp|heic|gif)$/i.test(datei.name)) { melde('PHOTO · That is not a photo (JPG, PNG or WebP).', { fehler: true }); return; }
    let bild;
    try { bild = await createImageBitmap(datei); } catch (e) { melde('PHOTO · This photo cannot be read. Please save it as JPG or PNG.', { fehler: true }); return; }
    ED.profil = farbprofil(bild); zeigeProfil(URL.createObjectURL(datei), bild.width, bild.height);
    $('#fotoInfo').textContent = `${datei.name} · ${bild.width} × ${bild.height} px`;
    if (Math.max(bild.width, bild.height) < 900) { melde(`PHOTO · The photo is only ${Math.max(bild.width, bild.height)} pixels wide. It needs at least 900 for print. Its colours are shown below.`, { fehler: true }); zeichneRechts(); return; }
    // im Browser verkleinern (längste Seite 2400 px) und neu kodieren, dann hochladen (Vertrag: weg.foto)
    const k = Math.min(1, 2400 / Math.max(bild.width, bild.height)), c = document.createElement('canvas');
    c.width = Math.round(bild.width * k); c.height = Math.round(bild.height * k); c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
    const typ = datei.type === 'image/png' ? 'image/png' : 'image/jpeg', daten = c.toDataURL(typ, .9);
    melde('The photo is uploading …', { ms: 30000 });
    try {
      const r = await SKA.hole('/tide-werkbank/werkzeuge/_werkzeuge/sticker/api/hochladen', { methode: 'POST', daten: { name: datei.name.slice(0, 120), daten, alt: datei.name.slice(0, 120) } });
      SKA.aendere(a => { a.fotos = a.fotos || []; if (!a.fotos.some(f => f.b === r.b)) a.fotos.unshift({ b: r.b, w: r.w, h: r.h, adresse: r.adresse, name: datei.name.slice(0, 120) }); });
      const eingesetzt = ziel && fotoEinsetzen({ b: r.b, w: r.w, h: r.h, adresse: r.adresse, name: datei.name.slice(0, 120) }, ziel);
      zeigeFotos(); melde(eingesetzt ? 'Photo is on the sticker. Its colours are in the colour fields.' : 'Das Foto liegt unter «Fotos».');
    } catch (e) { melde(e.text || e.message, { fehler: true }); }
  }
  function fotoEinsetzen(f, id = ED.doc?.id) {
    const d = ED.doc?.id === id ? ED.doc : alle().find(s => s.id === id);
    if (!d) return false;
    const s = d.form, b = s.b * .6, h = Math.min(s.h * .6, b * f.h / f.w), bb = [r2(s.b / 2 - b / 2), r2(s.h / 2 - h / 2), r2(b), r2(h)];
    const e = { id: SK.neueId(), typ: 'bild', name: f.name || 'Photo', b: f.b, src: f.adresse, px: [f.w, f.h], bb, motiv: f.b };
    aendereSticker(id, d => { const g = d.ebenen.findIndex(x => x.grund); d.ebenen.splice(g + 1, 0, e); });
    if (ED.doc?.id === id) { ED.sel = e.id; zeichneAuswahl(); zeichneRechts(); }
    return true;
  }
  function zeigeProfil(src, w, h) {
    $('#profil').innerHTML = `<div class="sk-profil"><img src="${esc(src)}" alt="" data-pipette-bild><div><b>Colours of this photo</b><div class="farben">${ED.profil.map(x => `<button data-profil="${x}" style="background:${x}" title="${x}" aria-label="${x}"></button>`).join('')}</div><p class="klein">These colours are in every colour field of the sticker, under «From the photo».</p></div></div>`;
  }
  /* Runde 2 (Flüssigkeit, Reiter «Photos»): die kleinen Felder zeigen bei Fotos der Website die 480-px-Fassung (gleiches Bild, liegt neben -800/-1200/-1800).
     Gemessen in WebKit 1440: sechs Fotos mit 1200 × 1600 px zu entschlüsseln hielt das erste Öffnen des Reiters 101 bis 110 ms an. Auf den Sticker kommt
     weiter die Adresse aus den Daten (f.adresse), nicht die Vorschau. */
  const vorschau = a => /^\/assets\/bild\/[\w-]+-(800|1200|1800)\.webp$/.test(String(a || '')) ? String(a).replace(/-(800|1200|1800)\.webp$/, '-480.webp') : a;
  function zeigeFotos() {
    const l = (SKA.A.arbeit && SKA.A.arbeit.fotos) || [];
    /* Robert 05.12.2026 (über den Oberchat, «hinzufügen … entfernen»): jedes hochgeladene Foto hat ein × zum Entfernen aus «Photos». Sticker, auf denen es liegt, behalten es. */
    $('#fotos').innerHTML = l.length ? l.map(f => `<span class="sk-foto-w${f.beispiel ? ' sk-foto-w--beispiel' : ''}"><button class="sk-foto" data-foto="${esc(f.b)}" title="${esc(f.name || '')}"><img src="${esc(vorschau(f.adresse))}" alt="${esc(f.name || '')}" loading="lazy" data-pipette-bild></button><button type="button" class="sk-foto__weg" data-fotoweg="${esc(f.b)}" aria-label="Remove this photo from your photos" title="Remove"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></span>`).join('') : '<p class="klein">Photos you upload show here.</p>';
  }

  /* ---------- Druckprüfung, Ausgabe ---------- */
  function pruefZahl() { const l = SKDruck.pruefen(ED.doc, $('#wirt svg')); const n = l.filter(x => x.art === 'fehler').length; $('#pruefZahl').textContent = n; $('#btnPruefen').classList.toggle('gut', !n); return l; }
  async function druckpruefung() {
    await SKDruck.abdeckung().catch(() => { });
    const l = pruefZahl();
    const a = await dialog(`<h2>Print check</h2>${l.length ? `<ul class="sk-pruefliste">${l.map(x => `<li class="${x.art}" data-id="${esc(x.id)}"><b>${x.art === 'fehler' ? 'Fix' : 'Note'}</b> ${esc(x.text)}</li>`).join('')}</ul>` : '<p class="leise">Everything is in order: no empty words, every sign is in the font, nothing over the cut line, photos sharp enough. The PDF gets 3 mm bleed and the cut line.</p>'}`,
      [{ t: 'Close', v: false, abbruch: true }, { t: 'PDF for the printer', v: 'pdf', haupt: true }]);
    if (a === 'pdf') ausgabe('pdf');
  }
  async function ausgabe(art) {
    if (!ED.doc) return;
    const dokument = kopie(ED.doc), dateiname = SKDruck.dateiname(dokument);
    try {
      if (art === 'pdf') { melde('The PDF is being made …', { ms: 20000 }); const b = await SKDruck.pdf(dokument); SKDruck.herunterladen(new Blob([b], { type: 'application/pdf' }), dateiname + '.pdf'); melde('PDF saved: 3 mm bleed, cut line «CutContour», fonts embedded.'); }
      else if (art === 'png') { const b = await SKDruck.png(dokument); SKDruck.herunterladen(b, dateiname + '.png'); melde('Picture saved.'); }
      else if (art === 'json') { SKDruck.herunterladen(new Blob([JSON.stringify({ art: 'catgun-sticker', format: 1, sticker: dokument }, null, 1)], { type: 'application/json' }), dateiname + '.json'); melde('Working file saved.'); }
    } catch (e) {
      if (e instanceof SKDruck.FotoFehler) melde(SKDruck.fotoFehlerText(e), { fehler: true });
      else { console.error(e); melde('Die Datei konnte nicht erstellt werden. Öffnen Sie die Druckprüfung.', { fehler: true }); }
    }
  }

  /* ---------- Reiter, Modus ---------- */
  /* Reiterwechsel weich (Robert 05.12.2026 über den Oberchat: «zwischen den Tabs … viel flüssiger … diese verschiedenen Höhen … mega nervig»): Das Gold
     startet sofort (goldtropfen.js), der alte Abschnitt blendet in 200 ms aus, der neue in 440 ms ein, die Höhe der Platte gleitet mit (zusammen 640 ms
     wie das Gold). Kleiner über min-height, grösser über einen Schnitt nach unten (Höhe und Überlauf der Platte stehen in neu.css mit !important fest). */
  let tabUhr = 0, tabAus = null, tabAn = null;
  /* sticker-F71 (Runde 3): die Karte einer Platte gleitet von der alten zur neuen Höhe nur über transform (scaleY) auf einer Kopie ihres Grunds im
     ::before; die Karte selbst ist so lange durchsichtig. Kein min-height, kein clip-path, kein Layout je Bild. Ohne pseudoElement-Animation springt die
     Kante, der Inhalt blendet wie bisher ein. */
  const KANTE_GEHT = typeof KeyframeEffect !== 'undefined' && 'pseudoElement' in KeyframeEffect.prototype;
  function kanteGleiten(el, h0, h1) {
    if (!KANTE_GEHT || !el || !h0 || !h1 || Math.abs(h0 - h1) < 2) return null;
    const cs = getComputedStyle(el), st = el.style;
    st.setProperty('--kg-bg', cs.backgroundImage !== 'none' ? cs.backgroundImage : 'none'); st.setProperty('--kg-bc', cs.backgroundColor);
    st.setProperty('--kg-rand', cs.borderTopColor); st.setProperty('--kg-schatten', cs.boxShadow);
    el.classList.add('kante-gleitet');
    const a = el.animate([{ transform: 'scaleY(' + (h0 / h1).toFixed(4) + ')' }, { transform: 'scaleY(1)' }], { duration: 440, easing: 'cubic-bezier(.22,.7,.2,1)', pseudoElement: '::before' });
    const ende = () => el.classList.remove('kante-gleitet');
    a.finished.then(ende, ende);
    return a;
  }
  window.SKKante = kanteGleiten;
  function tabWeich(t) {
    const links = $('.links'), alt = $('.links .tab.an'), neu = $(`.links .tab[data-tab="${t}"]`);
    const setze = () => $$('.links .tab').forEach(s => s.classList.toggle('an', s.dataset.tab === t));
    if (tabUhr) { clearTimeout(tabUhr); tabUhr = 0; }
    if (tabAus) { tabAus.cancel(); tabAus = null; }
    const ruhig = !alt || !neu || alt === neu || !links || !links.getClientRects().length || innerWidth <= 1100 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !Element.prototype.animate;
    if (ruhig) { if (tabAn) { tabAn.cancel(); tabAn = null; } setze(); return; }
    if (tabAn) { tabAn.cancel(); tabAn = null; }
    const h0 = links.offsetHeight;
    tabAus = alt.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    tabUhr = setTimeout(() => {
      tabUhr = 0; if (tabAus) { tabAus.cancel(); tabAus = null; }
      setze();
      const h1 = links.offsetHeight;
      const rein = neu.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.22,.7,.2,1)' });
      tabAn = kanteGleiten(links, h0, h1) || rein;
      tabAn.finished.catch(() => { }).then(() => { tabAn = null; });
    }, 200);
  }
  function zeigeTab(t) {
    ED.tab = t;
    $$('.reiter [data-tab]').forEach(b => b.classList.toggle('an', b.dataset.tab === t));
    tabWeich(t);
    gleiter();
    if (t === 'vorlagen' && window.SKStart) SKStart.zeichneVorlagenTab();
    if (t === 'elemente' && window.SKStart) SKStart.zeichneElementeTab();
    if (t === 'fotos') zeigeFotos();
  }
  /* Robert 05.12.2026 (Bild «Quick»): die goldene Fläche lag 3 px zu weit links und war 80 statt 96 px breit (einmal gemessen, als die Leiste noch schmaler war).
     Jetzt genau auf dem Reiter und bei jeder Grössenänderung der Leiste neu gemessen. */
  function gleiter() { const a = $('.reiter button.an'), g = $('.reiter__gleiter'); if (!a || !g) return; if (a.parentElement.classList.contains('nl-mulde')) return; /* unter dem Goldknopf ausgeblendet (mulde.css), nicht mehr ausmessen */ g.style.width = a.offsetWidth + 'px'; g.style.transform = `translateX(${a.offsetLeft}px)`; }
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => gleiter());
    const beob = () => { const r = document.querySelector('.reiter'); if (r && !r.dataset.gleitBeob) { r.dataset.gleitBeob = '1'; ro.observe(r); r.querySelectorAll('button').forEach(b => ro.observe(b)); } };
    addEventListener('load', beob); setTimeout(beob, 0);
  }
  function modusSetzen() {
    document.body.classList.toggle('sk-erweitert', ED.erweitert);
    $('#btnModus').setAttribute('aria-pressed', ED.erweitert); $('#btnModus span').textContent = ED.erweitert ? 'Simple' : 'More tools';
  }
  /* sticker-F32 (Prüfung 07.12.2026, alle-105): «More tools» baute Blatt und beide Platten in einem Zug neu (0,6 bis 1,2 s Stillstand). Jetzt steht der neue Umfang
     (Werkzeugreihe, Reiter) im selben Bild; danach wird nur die rechte Platte neu gebaut, die vom Umfang abhängt. Das Blatt nur, wenn das Raster an ist oder
     sich die Fläche geändert hat; die linke Platte hängt nicht vom Umfang ab. */
  let umschaltUhr = 0;
  function umschalten() {
    ED.erweitert = !ED.erweitert; modusSetzen();
    cancelAnimationFrame(umschaltUhr);
    umschaltUhr = requestAnimationFrame(() => setTimeout(() => {
      if (!ED.doc) return;
      const S0 = ED.S; passeZoom();
      if (ED.raster || Math.abs(ED.S - S0) > 0.001) zeichneBlatt(); else zeichneAuswahl();
      zeichneRechts();
    }, 0));
  }

  /* ---------- Rechte Platte: Eingaben ---------- */
  let textVor = null, textUhr = 0;
  function rechtsEreignisse() {
    farbEreignisse($('.links'));
    /* dieselben Ereignisse auf der Fläche unter dem Sticker (verteilen(), Robert 05.12.2026) */
    [$('#rechts'), $('#rechtsUnter')].filter(Boolean).forEach(R => {
    farbEreignisse(R);
    R.addEventListener('click', e => {
      const el = ED.sel && ebene(ED.sel), b = e.target.closest('button,[data-wahl],a[data-oeffne]'); if (!b) return;
      if (b.dataset.oeffne) { e.preventDefault(); return oeffne(b.dataset.oeffne); }
      if (b.dataset.wahl && !e.target.closest('[data-ebaus]')) return waehle(b.dataset.wahl);
      if (b.dataset.ebaus) return aendern(d => { const x = d.ebenen.find(y => y.id === b.dataset.ebaus); if (x) x.aus = !x.aus; });
      if (b.dataset.formart) return formAendern(b.dataset.formart, ED.doc.form.b, ED.doc.form.h);
      const tu = b.dataset.tu;
      if (tu === 'zu') { ED.sel = null; zeichneAuswahl(); zeichneRechts(); return; }
      if (!el) return;
      if (b.dataset.schrift) return aendern(d => { const x = d.ebenen.find(y => y.id === el.id); const f = (Fundus.schriften() || []).find(s => s.id === b.dataset.schrift); x.schrift = { id: b.dataset.schrift }; if (f && !(f.erlaubt || f.schnitte || [400]).includes(+x.schnitt)) x.schnitt = (f.erlaubt || f.schnitte || [400])[0]; });
      if (b.dataset.schnitt) return aendern(d => { d.ebenen.find(y => y.id === el.id).schnitt = +b.dataset.schnitt; });
      if (b.dataset.gross != null) return aendern(d => { d.ebenen.find(y => y.id === el.id).gross = b.dataset.gross === '1'; });
      if (b.dataset.anker) return aendern(d => { const x = d.ebenen.find(y => y.id === el.id), r = rahmenVon(x.id); x.anker = b.dataset.anker; if (r) { const l = (r.x) / ED.S - (x.tx || 0), rr = (r.x + r.w) / ED.S - (x.tx || 0); x.x = r2(x.anker === 'start' ? l : x.anker === 'end' ? rr : (l + rr) / 2); } });
      if (b.dataset.oben != null) return aendern(d => { d.ebenen.find(y => y.id === el.id).oben = b.dataset.oben === '1'; });
      if (b.dataset.grschritt) return aendern(d => { const x = d.ebenen.find(y => y.id === el.id); x.gr = r2(Math.max(.7, x.gr + (+b.dataset.grschritt) * .5 / PT)); });
      if (b.dataset.ausr) return ausrichten(el, b.dataset.ausr);
      if (tu === 'weg') { aendern(d => { d.ebenen = d.ebenen.filter(y => y.id !== el.id); }); ED.sel = null; zeichneAuswahl(); zeichneRechts(); return; }
      if (tu === 'kopie') { const k = kopie(el); k.id = SK.neueId(); k.tx = (k.tx || 0) + 2; k.ty = (k.ty || 0) + 2; delete k.grund; aendern(d => d.ebenen.push(k)); ED.sel = k.id; zeichneAuswahl(); zeichneRechts(); return; }
      if (tu === 'aus' || tu === 'fest') return aendern(d => { const x = d.ebenen.find(y => y.id === el.id); x[tu] = !x[tu]; });
      if (['hoch', 'runter', 'ganzhoch', 'ganzrunter'].includes(tu)) return aendern(d => {
        const i = d.ebenen.findIndex(y => y.id === el.id), x = d.ebenen.splice(i, 1)[0], min = d.ebenen.findIndex(y => y.grund) + 1;
        const ziel = tu === 'hoch' ? i + 1 : tu === 'runter' ? i - 1 : tu === 'ganzhoch' ? d.ebenen.length : min;
        d.ebenen.splice(Math.max(min, Math.min(d.ebenen.length, ziel)), 0, x);
      });
      if (tu === 'fotoTausch') { zeigeTab('fotos'); melde('Tap one of your photos, or upload a new one.'); }
    });
    R.addEventListener('input', e => {
      const el = ED.sel && ebene(ED.sel);
      if (e.target.id === 'eText' && el) { schnellText(el.id, e.target.value); return; }
      const r = e.target.dataset.r; if (!r || !el) return;
      const v = parseFloat(e.target.value), out = e.target.parentNode.querySelector('output');
      if (!zugRegler) { zugRegler = JSON.stringify(ED.doc); }
      if (r === 'skala') { el.sx = el.sy = v / 100; out.textContent = v + ' %'; }
      else if (r === 'dreh') { el.dreh = v; out.textContent = v + '°'; }
      else if (r === 'sperr') { el.sperr = v; out.textContent = v.toFixed(2); }
      else if (r === 'r') { el.r = v; out.textContent = r1(v) + ' mm'; }
      else if (r === 'start') { el.start = v; out.textContent = Math.round(v) + ' %'; }
      const svg = $('#wirt svg'); const neu = SK.ebeneSvg(el, { idz: 'ed' }); const g = svg && svg.querySelector(`[data-ebene="${CSS.escape(el.id)}"]`); if (g) g.outerHTML = neu;
      zeichneAuswahl();
    });
    R.addEventListener('change', e => {
      const el = ED.sel && ebene(ED.sel);
      if (e.target.dataset.r && zugRegler) { ED.hist.push(zugRegler); zugRegler = null; ED.zukunft = []; zurueckSchreiben(); zeichneBlatt(); return; }
      if (e.target.id === 'eBereich') return aendern(d => { d.bereich = e.target.value; });
      if (e.target.dataset.form) { const v = Math.max(10, Math.min(300, parseFloat(e.target.value) || 0)), f = ED.doc.form; return formAendern(f.art, e.target.dataset.form === 'b' ? v : f.b, e.target.dataset.form === 'h' ? v : f.h); }
      if (!el) return;
      if (e.target.dataset.grpt != null) { const v = parseFloat(e.target.value); if (v > 0) aendern(d => { const x = d.ebenen.find(y => y.id === el.id); x.gr = r2(v / PT / (x.sx ?? 1)); }); }
      if (e.target.dataset.pos) { const v = parseFloat(e.target.value) || 0; aendern(d => { d.ebenen.find(y => y.id === el.id)['t' + e.target.dataset.pos] = v; }); }
    });
    });
  }
  let zugRegler = null;
  /* Tippen: ein Schritt für das ganze Tippen (Vorlage I10), gesichert 0,9 s nach dem letzten Buchstaben */
  let textMass;
  function schnellText(id, wert, vorlageEinpassen = false) {
    const el = ebene(id); if (!el) return;
    if (!textVor) { textVor = JSON.stringify(ED.doc); textMass = null; }
    el.text = wert;
    const { form, herkunft } = ED.doc;
    if (vorlageEinpassen && herkunft === 'neu' && el.typ === 'text' && ['Title', 'Small line'].includes(el.name)
      && el.x === form.b / 2 && !el.tx && !el.ty && !el.dreh && (el.sx ?? 1) === 1 && (el.sy ?? 1) === 1) {
      if (textMass?.id !== id) textMass = { id, groesse: el.gr };
      el.gr = textMass.groesse;
      SK.einpassen(el, SK.vorlagenTextbreite(form));
    }
    const svg = $('#wirt svg'), g = svg && svg.querySelector(`[data-ebene="${CSS.escape(id)}"]`); if (g) g.outerHTML = SK.ebeneSvg(el, { idz: 'ed' });
    zeichneAuswahl();
    $$(`[data-schnelltext="${CSS.escape(id)}"]`).forEach(t => { if (t !== document.activeElement) t.value = wert; });
    if ($('#eText') && $('#eText') !== document.activeElement && ED.sel === id) $('#eText').value = wert;
    clearTimeout(textUhr); textUhr = setTimeout(textRuhig, 900);
  }
  /* sticker-F64 (Prüfung 07.12.2026): 0,9 s nach dem letzten Buchstaben lief der ganze Schreibweg (Stand vergleichen, ablegen, Leiste, Druckprüfung) und fiel
     mitten ins Weiterschreiben. Der Schritt für Undo wird weiter sofort gemerkt; das Zurückschreiben in den Stand wartet auf eine ruhige Pause des Browsers
     (höchstens 1,5 s). Speichern, Undo, Verlassen und jeder Wechsel schliessen sofort ab (textFertig). */
  let textRuheNr = 0;
  const ruhe = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60);
  function textRuhig() {
    clearTimeout(textUhr); if (!textVor) return;
    ED.hist.push(textVor); textVor = null; ED.zukunft = []; ED.doc.geaendert = Date.now();
    const nr = ++textRuheNr; ruhe(() => { if (nr !== textRuheNr || textVor) return; textRuheNr = 0; zurueckSchreiben(); pruefZahl(); });
  }
  function textFertig() {
    clearTimeout(textUhr);
    if (textVor) { ED.hist.push(textVor); textVor = null; ED.zukunft = []; ED.doc.geaendert = Date.now(); }
    else if (!textRuheNr) return;
    textRuheNr = 0; zurueckSchreiben(); pruefZahl();
  }
  function ausrichten(el, k) {
    const r = rahmenVon(el.id); if (!r) return; const f = ED.doc.form, S = ED.S;
    aendern(d => { const x = d.ebenen.find(y => y.id === el.id);
      if (k === 'l') x.tx = r2((x.tx || 0) + (2 - r.x / S)); if (k === 'r') x.tx = r2((x.tx || 0) + (f.b - 2 - (r.x + r.w) / S)); if (k === 'c') x.tx = r2((x.tx || 0) + (f.b / 2 - (r.x + r.w / 2) / S));
      if (k === 'o') x.ty = r2((x.ty || 0) + (2 - r.y / S)); if (k === 'u') x.ty = r2((x.ty || 0) + (f.h - 2 - (r.y + r.h) / S)); if (k === 'm') x.ty = r2((x.ty || 0) + (f.h / 2 - (r.y + r.h / 2) / S)); });
  }
  /* Form oder Grösse des Stickers ändern: Grund und Schneidelinie neu, alles andere bleibt in der Mitte */
  /* Robert 05.12.2026 (Bild: Ring ragt bei «Bubble» über die Schnittlinie): «muss man alles irgendwie auswählen können? … Würde man sowas drucken?»
     Angeboten wird nur eine Form, in der jedes sichtbare Teil innerhalb der Schnittlinie bleibt. Geprüft an der gezeichneten Fläche:
     Linien und Umrisse an 64 Punkten entlang ihres Wegs, Schrift Zeichen für Zeichen, Fotos an ihren Ecken; 0,8 mm Spielraum für Strichstärke. */
  /* sticker-F32 (Nachprüfung 08.12.2026): «More tools» prüfte jede Form einzeln und mass dafür jedes Mal alle Linien neu (getPointAtLength, 64 Punkte je Linie);
     mit den Stickern des Hauses stand das Bild so 0,55 s (Chrome) bis 0,9 s (WebKit) still. Die Punkte hängen nicht von der Form ab: sie werden einmal je
     gezeichnetem Stand gemessen und gemerkt, schon in einer ruhigen Pause nach dem Zeichnen (formPunkteBald). Die Form verschiebt sie nur (dy). */
  let formMerk = null, formUhr = 0;
  function formSchluessel(svg, d) { return [d.id, d.form.b, d.form.h, d.form.art, svg.getAttribute('viewBox'), JSON.stringify(d.ebenen, (k, v) => typeof v === 'string' && v.length > 200 ? v.length + ':' + v.slice(0, 40) + v.slice(-40) : v)].join('|'); }
  function formStand() {
    const d = ED.doc, svg = $('#wirt svg'); if (!d || !svg || !svg.getScreenCTM || !svg.getScreenCTM()) return null;
    const k = formSchluessel(svg, d); if (!formMerk || formMerk.svg !== svg || formMerk.k !== k) formMerk = { svg, k, je: new Map() };
    return formMerk;
  }
  /* Punkte einer Ebene in mm (über den Bildschirm umrechnen: Fundus-Teile stecken in eigenem <svg>, dort zählt getCTM nur bis zu diesem).
     Als Generator: nach jedem Teil darf das Vorausmessen eine Pause machen. */
  function* punkteGen(m, e, pkte) {
    const svg = m.svg, g = svg.querySelector(`[data-ebene="${CSS.escape(e.id)}"]`); if (!g) return;
    const inv = svg.getScreenCTM().inverse();
    const zuMm = (el, x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(inv.multiply(el.getScreenCTM())); return [q.x, q.y]; };
    for (const el of g.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon')) {
      if (el.closest('defs,clipPath,mask,symbol,pattern')) continue;
      const L = el.getTotalLength(); if (L) { const m2 = inv.multiply(el.getScreenCTM()); for (let i = 0; i < 64; i++) { const q = el.getPointAtLength(L * i / 64); const p = svg.createSVGPoint(); p.x = q.x; p.y = q.y; const r = p.matrixTransform(m2); pkte.push([r.x, r.y]); if (i % 4 === 3) yield; } }   // lange Linien: Pause nach je 4 Punkten
      yield;
    }
    for (const t of g.querySelectorAll('text')) { for (let i = 0, n = t.getNumberOfChars(); i < n; i++) { const r = t.getExtentOfChar(i); if (r.width) [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].forEach(([x, y]) => pkte.push(zuMm(t, x, y))); } yield; }
    for (const im of g.querySelectorAll('image')) { const r = im.getBBox(); [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].forEach(([x, y]) => pkte.push(zuMm(im, x, y))); }
  }
  /* angefangene Ebene: { pkte, gen }; fertig: { pkte } */
  function ebeneArbeit(m, e, bis) {
    let a = m.je.get(e.id); if (a && !a.gen) return true;
    if (!a) { a = { pkte: [] }; a.gen = punkteGen(m, e, a.pkte); m.je.set(e.id, a); }
    try { while (true) { if (a.gen.next().done) { a.gen = null; return true; } if (bis && performance.now() > bis) return false; } }
    catch (x) { a.pkte.length = 0; a.gen = null; return true; }
  }
  const formEbenen = () => ED.doc.ebenen.filter(e => !e.aus && !e.grund);
  function formPunkte() {
    const m = formStand(); if (!m) return null;
    return formEbenen().map(e => { ebeneArbeit(m, e, 0); return m.je.get(e.id).pkte; });
  }
  /* in Ruhe vorausmessen, höchstens 8 ms je Schritt, damit kein langes Bild entsteht; ändert sich der Stand, fängt es neu an */
  function formPunkteBald() {
    clearTimeout(formUhr);
    const schritt = () => {
      if (!ED.doc || document.hidden) return; const m = formStand(); if (!m) return;
      const bis = performance.now() + 8;
      for (const e of formEbenen()) { if (!ebeneArbeit(m, e, bis)) break; }
      if (formEbenen().some(e => { const a = m.je.get(e.id); return !a || a.gen; })) formUhr = setTimeout(schritt, 16);
    };
    formUhr = setTimeout(schritt, 500);
  }
  function formPasst(art) {
    const d = ED.doc, f = d.form, l = formPunkte(); if (!l) return true;
    const b = f.b, h = art === 'kreis' ? f.b : f.h, dy = (h - f.h) / 2, probe = { form: { art, b, h } };
    for (const pkte of l) if (pkte.some(([x, y]) => !SKDruck.innen(probe, x, y + dy, -0.8))) return false;
    return true;
  }
  /* ---------- Verlassen ohne Rückfrage (Robert 06.12.2026): keine Frage des Browsers, keine eigene Tafel. Ungespeicherte Änderungen bleiben als Entwurf
     im Browser (ablage.js schreibt bei jeder Änderung, mit try/catch, blockiert nie) und kommen beim nächsten Öffnen zurück. ---------- */
  function merkeBesuch() { }   // früher der Stand für die Rückfrage beim Verlassen; bleibt als leerer Aufruf (start.js)
  function entwurfHalten() { try { textFertig(); } catch (e) { } }   // angefangene Texteingabe noch in den Entwurf schreiben
  function formAendern(art, b, h) {
    if (art === 'kreis') h = b;
    aendern(d => {
      const f = d.form, dx = (b - f.b) / 2, dy = (h - f.h) / 2;
      const g = d.ebenen.find(e => e.grund), farbe = g ? (() => { const t = SK.teileVon(g.roh)[0]; return t ? (g.teile && g.teile[t.k]) || { f: t.k } : { f: SK.HELL }; })() : { f: SK.HELL };
      d.ebenen.forEach(e => { if (!e.grund) { e.tx = r2((e.tx || 0) + dx); e.ty = r2((e.ty || 0) + dy); } });
      const neu = SK.formEbene(art, 0, 0, b, h, farbe, true);
      if (g) Object.assign(g, { roh: neu.roh, bb: neu.bb, teile: neu.teile }); else d.ebenen.unshift(neu);
      d.form = { art, b, h, d: SK.formD(art, b, h) };
    });
  }

  /* ---------- Leiste unten: Speichern, Veröffentlichen, Verlauf (R08–R14) ---------- */
  function leiste() {
    const u = SKA.ungespeichert(), A = SKA.A, offen = A.offenEntwurf;
    const nU = u ? SKA.unterschiede(A.basis, A.arbeit).length : 0, nE = offen ? SKA.unterschiede(A.stand.live, A.stand.entwurf).length : 0;
    $('#leisteText').textContent = (u ? `${nU || 1} ${(nU || 1) === 1 ? 'Änderung' : 'Änderungen'} ungespeichert` : offen ? `Entwurf · ${nE} ${nE === 1 ? 'Änderung' : 'Änderungen'}` : A.ohneVerbindung ? 'Keine Verbindung' : 'Alles veröffentlicht') + (u && A.ohneVerbindung ? ' · keine Verbindung' : '');
    $('#leisteText').dataset.stand = u ? 'ungesichert' : offen ? 'entwurf' : '';   // KINILAW 11.12.2026: Stand für die Leiste (neu.js), unabhängig von der Sprache der Oberfläche
    $('#leiste').dataset.z = u ? 'gelb' : offen ? 'entwurf' : 'gut';
    const s = $('#btnSichern'); if (!s.classList.contains('ok')) s.dataset.z = u ? 'gelb' : 'grau';
    $('#btnVeroeff').disabled = !offen || u || !!A.markenbuchFehlt;
    $('#btnVeroeff').title = A.markenbuchFehlt ? 'Das Markenbuch ist gerade nicht verfügbar.' : u ? 'Save first' : offen ? '' : 'Nothing to publish';
    $('#btnVorher').disabled = !u && !offen;
  }
  async function sichern() {
    const s = $('#btnSichern');
    if (s.disabled) return false;
    textFertig();
    if (!SKA.ungespeichert()) { melde('Nothing changed, nothing saved.'); return true; }
    s.disabled = true;
    try {
      const r = await SKA.speichern(undefined, textFertig);
      s.classList.add('ok'); s.dataset.z = 'gruen'; s.querySelector('span').textContent = 'Saved'; setTimeout(() => { s.classList.remove('ok'); s.querySelector('span').textContent = 'Save'; leiste(); }, 2600);
      const l = r.liste || [], namen = l.slice(0, 3).map(x => x.name).join(', ') + (l.length > 3 ? ` and ${l.length - 3} more` : '');
      melde(`Saved in the draft: ${(namen || 'changes').replace(/[.!?…]+$/, '')}.`, { knoepfe: [{ t: 'Before, after', f: vorherNachher }, { t: 'Undo', f: () => { SKA.zurueckAuf(r.vorher); if (ED.doc) oeffneNeu(); melde('The changes are back as unsaved input. Save to keep it this way.'); } }] });
      if (ED.doc) oeffneNeu(true);
      merkeBesuch();   // gespeichert: ab hier zählt dieser Stand als Anfang des Besuchs
      return !SKA.ungespeichert();
    } catch (e) {
      if (e.stichwort === 'konflikt') {
        const kopien = e.kopien || [];
        melde(kopien.length
          ? `Ein anderes Fenster hat zuerst gespeichert. Ihre Sticker liegen als Kopien vor (${kopien.map(k => '«' + k.name + '»').join(', ')}). Prüfen und speichern Sie den Entwurf.`
          : 'Ein anderes Fenster hat zuerst gespeichert. Prüfen Sie den Stand und speichern Sie Ihre übrigen Änderungen.', { fehler: true, ms: 16000 });
        if (ED.doc && kopien[0]) oeffne(kopien[0].id);
        else if (ED.doc) oeffneNeu();
      }
      else if (e.offline) melde('OFFLINE · No connection. Nothing is lost: your changes stay here. Save again when the connection is back.', { fehler: true, ms: 14000 });
      else melde(e.text || e.message, { fehler: true });
      return false;
    } finally {
      s.disabled = false;
      leiste();
    }
  }
  function oeffneNeu(still) { if (!ED.doc) return; const d = alle().find(s => s.id === ED.doc.id); if (!d) { ED.doc = null; window.SKStart && SKStart.zeige('galerie'); return; } const hist = ED.hist, zuk = ED.zukunft, sel = ED.sel; ED.doc = kopie(d); ED.hist = hist; ED.zukunft = zuk; ED.sel = ebene(sel) ? sel : null; zeichneAlles(); }
  let veroeffentlichtGerade = false;
  async function veroeffentlichen() {
    if (veroeffentlichtGerade || SKA.A.markenbuchFehlt) return;
    veroeffentlichtGerade = true;
    try { await veroeffentliche(); }
    finally { veroeffentlichtGerade = false; }
  }
  async function veroeffentliche() {
    if (SKA.ungespeichert()) { melde('Save first, then publish.'); return; }
    const A = SKA.A; if (!A.offenEntwurf) { melde('Nothing changed, nothing published.'); return; }
    const daten = A.stand.entwurf, erwartet = A.kennung;
    const l = SKA.unterschiede(A.stand.live, daten);
    await SKDruck.abdeckung().catch(() => { });
    const ohne = (daten.sticker || []).filter(s => l.some(x => x.id === s.id)).map(s => ({ s, w: [...new Set((s.ebenen || []).filter(e => !e.aus && (e.typ === 'text' || e.typ === 'bogen')).flatMap(e => SKDruck.fehlend(e)))] })).filter(x => x.w.length);
    const notiz = await dialog(`<h2>Publish the stickers?</h2><p class="leise">The print files of the changed stickers are made again and go to Print &amp; feed. ${l.length} ${l.length === 1 ? 'change' : 'changes'}:</p><ul class="sk-liste">${l.slice(0, 12).map(x => `<li><b>${{ new: 'Neu', changed: 'Changed', deleted: 'Deleted', order: 'Order' }[x.was]}</b> ${esc(x.name)}</li>`).join('')}${l.length > 12 ? `<li>and ${l.length - 12} more</li>` : ''}</ul>${ohne.length ? `<ul class="sk-pruefliste">${ohne.map(x => `<li class="fehler"><b>Fix</b> «${esc(x.s.name)}» has signs the font does not have: ${esc(x.w.slice(0, 8).join(' '))}. They are left out of the print file.</li>`).join('')}</ul>` : ''}<label class="sk-feld">Note (optional)<input id="vNotiz" maxlength="300" placeholder="Zum Beispiel: Siegel TIDE neu"></label>`,
      [{ t: 'Not now', v: null, abbruch: true }, { t: 'Publish', v: () => $('#vNotiz').value, haupt: true }]);
    if (notiz === null || notiz === false) return;
    const schritte = ['Making the print files', 'Checking', 'Publishing'];
    const zeige = (i, t, istStickername = false) => { $('#dialogKarte').innerHTML = `<h2>Publishing</h2><ol class="sk-schritte">${schritte.map((s, j) => `<li class="${j < i ? 'fertig' : j === i ? 'jetzt' : ''}">${s}</li>`).join('')}</ol><p class="leise"${istStickername ? ' data-sprache-nicht' : ''}>${esc(t || '')}</p>`; $('#dialog').hidden = false; };
    zeige(0);
    try {
      const dateien = [], liste = [], hoch = [], alt = await altesVerzeichnis();
      let n = 0;
      for (const s of daten.sticker) {
        /* Worker 09.12.2026: eine neue Druckdatei trägt den Fingerabdruck im Namen. So geht sie vorab einzeln hoch (jede Anfrage unter 26 MB), ohne dass sich
           etwas Sichtbares ändert; erst der Abschluss mit index.json schaltet um, in einem Zug. Unveränderte Sticker behalten ihren veröffentlichten Namen. */
        const abd = SKDruck.abdruck(s), gleich = alt[s.id] && alt[s.id].abdruck === abd;
        const pdfName = gleich && alt[s.id].pdf ? alt[s.id].pdf : (s.id.replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 50) + '-' + abd.replace(/[^a-z0-9]/g, '').slice(0, 20) + '.pdf');
        liste.push({ id: s.id, name: s.name, bereich: s.bereich, pdf: pdfName, abdruck: abd, b: s.form.b, h: s.form.h, form: s.form.art });
        if (gleich) continue;   // gleich wie veröffentlicht: nichts hochladen
        n++; zeige(0, `${n}: ${s.name}`, true);
        /* sticker-F74 (Prüfung 07.12.2026): zwischen zwei Druckdateien bekommt der Browser ein Bild Luft (Fortschritt sichtbar, Fenster bleibt bedienbar) */
        await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
        const b = await SKDruck.pdf(s);
        const t = await SKA.druckteil('drucksachen/sticker/editor/' + pdfName, b, erwartet);
        if (t && t.geschrieben) hoch.push('drucksachen/sticker/editor/' + pdfName);
      }
      dateien.push({ pfad: 'drucksachen/sticker/editor/index.json', inhalt: JSON.stringify({ haus: SK_HAUS.name, werkzeug: 'Ihre Sticker', stand: new Date().toISOString(), sticker: liste }, null, 1), kodierung: 'text' });
      zeige(1, `${n} ${n === 1 ? 'Druckdatei geändert.' : 'Druckdateien geändert.'}`);
      zeige(2);
      await SKA.veroeffentlichen(notiz, dateien, erwartet);
      $('#dialogKarte').innerHTML = `<h2>Is online.</h2><p class="leise">${(() => { const g = hoch.length; return `${g} print ${g === 1 ? 'file' : 'files'} written, ${liste.length - g} unchanged.`; })()} Print &amp; feed now takes the new files.</p><div class="dialog__knoepfe"><button class="leicht" data-ansicht-dialog="druck">See print files</button><button class="knopf" data-zu>Close</button></div>`;
      $('#dialogKarte').onclick = e => { if (e.target.closest('[data-zu]')) ergebnisZu(); if (e.target.closest('[data-ansicht-dialog]')) { ergebnisZu(); SKStart.zeige('druck'); } };
      ergebnisFenster();
    } catch (e) {
      const hinweis = e instanceof SKDruck.FotoFehler ? SKDruck.fotoFehlerText(e) : (window.HAUS_T || String)(e.text || e.message);
      $('#dialogKarte').innerHTML = `<h2>Not published.</h2><p class="leise">${esc(hinweis)}</p><p class="leise">The print files and stickers stay as they were.</p><div class="dialog__knoepfe"><a class="leicht" href="pruefung.html#veroeffentlichen" target="_blank" rel="noopener">What to do?</a><button class="knopf" data-zu>Close</button></div>`;
      $('#dialogKarte').onclick = ev => { if (ev.target.closest('[data-zu]')) ergebnisZu(); };
      ergebnisFenster();
    }
  }
  /* Ergebnisfenster nach «Publish» (R09): Escape schliesst es wie jedes andere Fenster, Fokus auf «Close» */
  let ergebnisTaste = null;
  function ergebnisZu() { $('#dialog').hidden = true; if (ergebnisTaste) { document.removeEventListener('keydown', ergebnisTaste, true); ergebnisTaste = null; } }
  function ergebnisFenster() {
    if (ergebnisTaste) document.removeEventListener('keydown', ergebnisTaste, true);
    ergebnisTaste = e => { if (e.key === 'Escape' && !$('#dialog').hidden) { e.stopPropagation(); e.preventDefault(); ergebnisZu(); } };
    document.addEventListener('keydown', ergebnisTaste, true);
    setTimeout(() => { const k = $('#dialogKarte [data-zu]'); if (k) k.focus(); }, 50);
  }
  async function altesVerzeichnis() { const j = await SKA.druckListe(); const o = {}; ((j && j.sticker) || []).forEach(x => o[x.id] = x); return o; }
  function b64(bytes) { let s = ''; const k = 0x8000; for (let i = 0; i < bytes.length; i += k) s += String.fromCharCode.apply(null, bytes.subarray(i, i + k)); return btoa(s); }
  let verlaufLaedt = false;
  async function verlauf() {
    if (verlaufLaedt) return;
    verlaufLaedt = true;
    let l = []; try { l = await SKA.verlauf(); } catch (e) { melde(e.text || e.message, { fehler: true }); return; }
    finally { verlaufLaedt = false; }
    if (!$('#dialog').hidden) return;
    const fmt = z => SK.hamburgDatum(z, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) || 'Datum fehlt';
    /* sticker-F01: «Original state» ist die älteste veröffentlichte Fassung, nie ein abgelegter Entwurf */
    const pub = l.filter(v => v.art !== 'entwurf'), ur = pub[pub.length - 1];
    imVerlauf = new Set(l.map(v => String(v.fassung || '').split('-').pop()));   // neu-2: Kennungen, die schon im Verlauf liegen
    const a = await dialog(`<h2>Earlier versions</h2><p class="leise">Taking a version back puts it into the draft. Print files change only when you publish.</p>
      <ul class="sk-verlauf">${l.length ? l.map(v => `<li><span><b>${esc(fmt(v.abgeloest))}</b><small>${esc(v.notiz || 'Published version')}</small></span><button class="leicht" data-fassung="${esc(v.fassung)}">Put into draft</button></li>`).join('') : '<li><span><small>No earlier published version yet.</small></span></li>'}
      <li class="sk-verlauf__ur"><span><b>Original state</b><small>${ur ? 'The stickers as read from the house at the start' : 'The published stickers. A waiting draft is kept under Earlier versions'}</small></span><button class="leicht" data-fassung="${ur ? esc(ur.fassung) : '__verwerfen'}">Put into draft</button></li></ul>`,
      [{ t: 'Close', v: false, abbruch: true }]);
    void a;
  }
  /* sticker-F01 (Prüfung 07.12.2026, wie carte-F10 in Menus): «Put into draft» ersetzt einen wartenden Entwurf nur nach einer Frage. Ungespeicherte
     Änderungen werden vorher gespeichert; der Entwurf bleibt unter «Earlier versions» als «Discarded draft» (speicher.py legt ihn dort ab) und lässt sich
     von dort wieder in den Entwurf holen. */
  let imVerlauf = new Set();
  let fassungLaedt = false;
  async function fassungHolen(f) {
    if (fassungLaedt || $('#btnSichern').disabled) return;
    fassungLaedt = true;
    try { await fassungZurueckholen(f); }
    finally { fassungLaedt = false; }
  }
  async function fassungZurueckholen(f) {
    textFertig();
    /* neu-2 (Nachprüfung 08.12.2026): ein Entwurf, der nur eine zurückgeholte Fassung ist, geht nicht verloren; dann keine Frage */
    /* zweite Nachprüfung: ein Entwurf ohne Änderung gegenüber dem Veröffentlichten (Leiste «Everything is published») wartet nicht, keine Frage, nichts abgelegt */
    const A = SKA.A, offen = SKA.ungespeichert(), ke = A.stand && A.stand.kennung_entwurf, n = SKA.unterschiede((A.stand && A.stand.live) || { sticker: [] }, A.arbeit).length;
    const wartet = offen || (!!A.offenEntwurf && n > 0 && !(ke && imVerlauf.has(ke)));
    if (wartet) {
      const ok = await dialog(`<h2>Replace the draft?</h2><p class="leise">${n ? `The draft has ${n} ${n === 1 ? 'change' : 'changes'}${offen ? ', some not saved yet' : ''}. ` : 'A draft is waiting. '}This version takes its place. The draft is kept under Earlier versions as «Discarded draft».</p>`,
        [{ t: 'Cancel', v: false, abbruch: true }, { t: 'Put into draft', v: true, haupt: true }]);
      if (!ok) return;
      if (offen) { try {
        await SKA.speichern(undefined, textFertig);
        if (SKA.ungespeichert()) { melde('Speichern Sie Ihre neuen Eingaben, bevor Sie die Fassung zurückholen.'); return; }
      } catch (e) { melde(e.text || e.message, { fehler: true }); return; } }
    }
    try {
      const r = f === '__verwerfen' ? await SKA.verwerfen(wartet) : await SKA.zurueckholen(f, wartet);
      dialogEnde?.();
      const zurueck = r && r.abgelegt ? ' The draft before is under Earlier versions.' : '';
      melde(f === '__verwerfen' ? 'The published stickers are back.' + zurueck : 'The earlier version is in the draft. Publish to make it the print files.' + zurueck);
    }
    catch (e) { melde(e.text || e.message, { fehler: true }); }
  }
  async function vorherNachher() {
    const A = SKA.A, live = A.stand.live || { sticker: [] };
    if (ED.doc && $('#start').hidden) {
      const alt = live.sticker.find(s => s.id === ED.doc.id);
      await dialog(`<h2>Before, after</h2><div class="sk-vn"><figure><figcaption>Published</figcaption>${alt ? SK.svg(alt, { idz: 'vn1' }) : '<p class="leise">Not published yet.</p>'}</figure><figure><figcaption>Now</figcaption>${SK.svg(ED.doc, { idz: 'vn2' })}</figure></div>`, [{ t: 'Close', v: false, abbruch: true }]);
      return;
    }
    const l = SKA.unterschiede(live, A.arbeit);
    const andere = l.filter(x => !x.id);
    const sticker = l.filter(x => x.id).slice(0, 8).map(x => {
      const a = live.sticker.find(s => s.id === x.id), n = A.arbeit.sticker.find(s => s.id === x.id);
      return `<div class="sk-vn"><figure><figcaption>Published</figcaption>${a ? SK.svg(a, { idz: 'va' + x.id }) : '<p class="leise">—</p>'}</figure><figure><figcaption>${esc(x.name)}</figcaption>${n ? SK.svg(n, { idz: 'vb' + x.id }) : '<p class="leise">Deleted</p>'}</figure></div>`;
    });
    await dialog(`<h2>Before, after</h2>${andere.length ? `<ul class="sk-liste">${andere.map(x => `<li><b>Changed</b> ${esc(x.name)}</li>`).join('')}</ul>` : ''}${sticker.length ? `<div class="sk-vn-liste">${sticker.join('')}</div>` : ''}${l.length ? '' : '<p class="leise">No difference to the published stickers.</p>'}`, [{ t: 'Close', v: false, abbruch: true }]);
  }

  /* ---------- Verwerfen (Sticker löschen) ---------- */
  async function loeschen(id) {
    const d = alle().find(s => s.id === id); if (!d) return;
    const a = await dialog(`<h2>Delete «${esc(d.name)}»?</h2><p class="leise">It goes after you save. Until you publish, the print file stays. Earlier versions keep it.</p>`, [{ t: 'Keep', v: false, abbruch: true }, { t: 'Delete', v: true, haupt: true }]);
    if (!a) return false;
    /* sticker-F50 (Prüfung 07.12.2026): Undo holt den Sticker an seinen Platz zurück, mit Stern oder «nach hinten» wie vorher */
    const g0 = SKA.A.arbeit.galerie || { fav: [], hinten: [] }, platz = alle().findIndex(s => s.id === id), favI = g0.fav.indexOf(id), hintenI = g0.hinten.indexOf(id);
    SKA.aendere(x => { x.sticker = x.sticker.filter(s => s.id !== id); x.galerie.fav = x.galerie.fav.filter(i => i !== id); x.galerie.hinten = x.galerie.hinten.filter(i => i !== id); });
    if (ED.doc && ED.doc.id === id) { ED.doc = null; window.SKStart && SKStart.zeige('galerie'); }
    const zurueckHolen = () => { SKA.aendere(x => {
      if (!x.sticker.some(s => s.id === id)) x.sticker.splice(Math.max(0, Math.min(platz, x.sticker.length)), 0, d);
      const g = x.galerie = x.galerie || { fav: [], hinten: [] };
      if (favI >= 0 && !g.fav.includes(id)) g.fav.splice(Math.min(favI, g.fav.length), 0, id);
      if (hintenI >= 0 && !g.hinten.includes(id)) g.hinten.splice(Math.min(hintenI, g.hinten.length), 0, id);
    }); window.SKStart && SKStart.neuZeichnen(); };
    /* sticker-F22 (Prüfung 07.12.2026): war der Sticker noch nie gespeichert (gerade angelegt), ist nach dem Löschen nichts zu speichern; dann keine Aufforderung */
    melde(SKA.ungespeichert() ? `«${d.name}» deleted. Save to keep it this way.` : `«${d.name}» deleted.`, { knoepfe: [{ t: 'Undo', f: zurueckHolen }] });
    return true;
  }

  /* ---------- Start ---------- */
  function los() {
    /* Zeichen steht seit 07.12.2026 schon in index.html (Auftrag Leerbleiben: lädt mit der Seite, ist beim ersten Bild fertig); nur setzen, wo es fehlt */
    const z = document.createElement('span'); z.innerHTML = '<img src="/tide-werkbank/werkzeuge/_werkzeuge/sticker/_ob/kleid/catgun-zeichen.svg" alt="">';
    ['#kopfZeichen', '#inselZeichen'].forEach(s => { const e = $(s); if (e && !e.querySelector('img')) e.innerHTML = z.innerHTML; });
    const w = $('#flaeche');
    w.addEventListener('pointerdown', anfassen);
    addEventListener('pointermove', ziehen); addEventListener('pointerup', loslassen); addEventListener('pointercancel', loslassen);
    document.addEventListener('click', e => { if (ED.pipette && pipetteKlick(e)) return; const pr = e.target.closest('[data-profil]'); if (pr && ED.doc) { if (ED.sel) { const el = ebene(ED.sel); const ziel = el.typ === 'grafik' ? 'teil:' + el.id + ':' + (SK.teileVon(el.roh)[0] || {}).k : 'el:' + el.id + ':farbe'; setzeFarbe(ziel, { w: pr.dataset.profil }); } else melde('First tap a part of the sticker, then the colour.'); } }, true);
    w.addEventListener('dblclick', e => { const k = ED.klick, g = (k && Date.now() - k.t < 700 && Math.hypot(e.clientX - k.x, e.clientY - k.y) < 12 && $('#wirt svg') && $('#wirt svg').querySelector(`[data-ebene="${CSS.escape(k.id)}"]`)) || treffer(e); if (!g) return; const el = ebene(g.dataset.ebene); if (el && (el.typ === 'text' || el.typ === 'bogen')) { waehle(el.id); setTimeout(() => { const t = $('#eText'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 30); } });
    $$('.reiter [data-tab]').forEach(b => b.addEventListener('click', () => zeigeTab(b.dataset.tab)));
    $$('[data-tab-auf]').forEach(b => b.addEventListener('click', () => zeigeTab(b.dataset.tabAuf)));
    $('#werkzeug').addEventListener('click', e => { const b = e.target.closest('[data-neu]'); if (b) neuesElement(b.dataset.neu); });
    $('#btnModus').addEventListener('click', umschalten);
    $('#zeigeHilfen').addEventListener('change', e => { ED.schnitt = e.target.checked; zeichneBlatt(); });
    $('#zeigeRaster').addEventListener('change', e => { ED.raster = e.target.checked; zeichneBlatt(); });
    $('#zoomEin').addEventListener('click', () => { ED.zoom = Math.min(4, ED.zoom * 1.25); zeichneBlatt(); });
    $('#zoomAus').addEventListener('click', () => { ED.zoom = Math.max(.4, ED.zoom / 1.25); zeichneBlatt(); });
    $('#btnZurueck').addEventListener('click', zurueck); $('#btnVor').addEventListener('click', vor); $('#btnUrsprung').addEventListener('click', ursprung);
    $('#btnVerwerfen').addEventListener('click', () => ED.doc && loeschen(ED.doc.id));
    $('#btnNeu').addEventListener('click', () => { textFertig(); SKStart.zeige('galerie'); });
    $('#kopfMarke').addEventListener('click', () => { textFertig(); SKStart.zeige('start'); });
    $('#btnPruefen').addEventListener('click', druckpruefung);
    $('#btnSpeichern').addEventListener('click', e => { e.stopPropagation(); $('#menueSpeichern').hidden = !$('#menueSpeichern').hidden; });
    $('#menueSpeichern').addEventListener('click', e => { const b = e.target.closest('[data-aus]'); if (b) { $('#menueSpeichern').hidden = true; b.dataset.aus === 'pruefung' ? druckpruefung() : ausgabe(b.dataset.aus); } });
    document.addEventListener('click', e => { if (!e.target.closest('.ausgabe')) $('#menueSpeichern').hidden = true; });
    $('#docName').addEventListener('change', e => { const v = e.target.value.trim().slice(0, 120); if (!v) { e.target.value = ED.doc.name; return; } aendern(d => { d.name = v; }); });
    $('#einfachTexte').addEventListener('input', e => { const t = e.target.closest('[data-schnelltext]'); if (t) schnellText(t.dataset.schnelltext, t.value, true); });
    $('#einfachTexte').addEventListener('focusout', () => setTimeout(textFertig, 0));
    $('#einfachMotiv').addEventListener('click', e => { const a = e.target.closest('[data-oeffne]'); if (a) { e.preventDefault(); oeffne(a.dataset.oeffne); } });
    $('#btnFertig').addEventListener('click', async () => { textFertig(); if (!SKA.ungespeichert() || await sichern()) SKStart.zeige('galerie'); });
    $('#fotoDatei').addEventListener('change', e => { fotoDatei(e.target.files[0]); e.target.value = ''; });
    const hl = $('#hochladen');
    ['dragover', 'dragenter'].forEach(t => hl.addEventListener(t, e => { e.preventDefault(); hl.classList.add('ueber'); }));
    ['dragleave', 'drop'].forEach(t => hl.addEventListener(t, e => { e.preventDefault(); hl.classList.remove('ueber'); }));
    hl.addEventListener('drop', e => fotoDatei(e.dataTransfer.files[0]));
    /* Fehlerjagd 14.12.2026: ein Foto neben das Ablagefeld fallen gelassen öffnete der Browser selbst und das Werkzeug war weg */
    ['dragover', 'drop'].forEach(t => addEventListener(t, e => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files') && !(e.target.closest && e.target.closest('#hochladen'))) { e.preventDefault(); if (t === 'dragover') e.dataTransfer.dropEffect = 'none'; } }));
    $('#fotos').addEventListener('click', e => {
      const w = e.target.closest('[data-fotoweg]'); if (!w || ED.pipette) return;
      const l = SKA.A.arbeit.fotos || [], i = l.findIndex(x => x.b === w.dataset.fotoweg); if (i < 0) return; const f = l[i];
      const n = (SKA.A.arbeit.sticker || []).filter(s => (s.ebenen || []).some(x => x.typ === 'bild' && x.b === f.b)).length;
      SKA.aendere(a => { a.fotos = (a.fotos || []).filter(x => x.b !== f.b); }); zeigeFotos();
      melde(`Photo removed from your photos.${n ? ` ${n === 1 ? 'One sticker keeps it' : n + ' stickers keep it'}.` : ''}`, { knoepfe: [{ t: 'Undo', f: () => { SKA.aendere(a => { a.fotos = a.fotos || []; if (!a.fotos.some(x => x.b === f.b)) a.fotos.splice(i, 0, f); }); zeigeFotos(); } }] });
      e.stopImmediatePropagation();
    }, true);
    $('#fotos').addEventListener('click', e => { if (ED.pipette) return; const b = e.target.closest('[data-foto]'); if (!b) return; const f = (SKA.A.arbeit.fotos || []).find(x => x.b === b.dataset.foto); if (!f) return; const el = ED.sel && ebene(ED.sel); if (el && el.typ === 'bild') aendern(d => { const x = d.ebenen.find(y => y.id === el.id); x.src = f.adresse; x.b = f.b; x.px = [f.w, f.h]; x.name = f.name; }); else fotoEinsetzen(f); });
    $('#btnSichern').addEventListener('click', sichern);
    $('#btnVeroeff').addEventListener('click', veroeffentlichen);
    $('#btnVerlauf').addEventListener('click', verlauf);
    $('#btnVorher').addEventListener('click', vorherNachher);
    $('#dialogKarte').addEventListener('click', e => { const f = e.target.closest('[data-fassung]'); if (f) fassungHolen(f.dataset.fassung); });
    rechtsEreignisse();
    /* Verlassen ohne Rückfrage (Robert 06.12.2026, über den Oberchat: «Warum werde ich beim Sticker-Editor immer noch gefragt, ob ich die Seite wirklich
       verlassen will?»): kein beforeunload, keine Tafel. Vor dem Gehen nur die angefangene Eingabe in den Entwurf schreiben. */
    addEventListener('pagehide', entwurfHalten);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') entwurfHalten(); });
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href]')) entwurfHalten(); }, true);
    document.addEventListener('keydown', e => {
      const cmd = e.metaKey || e.ctrlKey, k = String(e.key || '').toLowerCase();   // sticker-F78: manche keydown (Autofill, Eingabemethoden) kommen ohne key
      if (cmd && k === 's') { e.preventDefault(); sichern(); return; }
      if (e.key === 'Escape') {
        if (ED.pipette) { pipetteAus(); return; }
        if (!$('#dialog').hidden) return;
        if (!$('#menueSpeichern').hidden) { $('#menueSpeichern').hidden = true; $('#btnSpeichern').focus({ preventScroll: true }); return; }
        if (ED.sel) { ED.sel = null; zeichneAuswahl(); zeichneRechts(); }
        return;
      }
      if (!$('#start').hidden || !ED.doc) return;
      if (!$('#dialog').hidden) return;   // Fehlerjagd 14.12.2026: Entf, Pfeile, ⌘D, ⌘Z wirkten hinter offenem Fenster auf die gewählte Ebene
      const imFeld = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (cmd && k === 'z' && !imFeld) { e.preventDefault(); e.shiftKey ? vor() : zurueck(); return; }
      if (cmd && k === 'y' && !imFeld) { e.preventDefault(); vor(); return; }
      if (imFeld) return;
      const el = ED.sel && ebene(ED.sel); if (!el) return;
      if ((e.key === 'Backspace' || e.key === 'Delete') && !el.grund) { e.preventDefault(); aendern(d => { d.ebenen = d.ebenen.filter(y => y.id !== el.id); }); ED.sel = null; zeichneAuswahl(); zeichneRechts(); return; }
      if (cmd && k === 'd' && !el.grund) { e.preventDefault(); const c = kopie(el); c.id = SK.neueId(); c.tx = (c.tx || 0) + 2; c.ty = (c.ty || 0) + 2; aendern(d => d.ebenen.push(c)); ED.sel = c.id; zeichneAuswahl(); zeichneRechts(); return; }
      const sch = e.shiftKey ? 5 : .5, mv = { ArrowLeft: [-sch, 0], ArrowRight: [sch, 0], ArrowUp: [0, -sch], ArrowDown: [0, sch] }[e.key];
      if (mv && !el.fest && !el.grund) { e.preventDefault(); aendern(d => { const x = d.ebenen.find(y => y.id === el.id); x.tx = r2((x.tx || 0) + mv[0]); x.ty = r2((x.ty || 0) + mv[1]); }, { leise: true }); }
    });
    let rT; addEventListener('resize', () => { flMass = null; clearTimeout(rT); rT = setTimeout(() => { if (ED.doc && $('#start').hidden) zeichneBlatt(); gleiter(); verteilen(); }, 120); });
    new MutationObserver(() => requestAnimationFrame(verteilen)).observe($('.studio'), { attributes: true, attributeFilter: ['data-nl-seite', 'class'] });
    if (window.ResizeObserver) { let fT; new ResizeObserver(() => { flMass = null; clearTimeout(fT); fT = setTimeout(() => { if (ED.doc && $('#start').hidden) skaliere(); }, 60); }).observe($('#flaeche')); }   // sticker-F65
    SKA.beiAenderung(art => { leiste(); if (art === 'geladen' || art === 'zurueckgeholt' || art === 'verworfen') { if (ED.doc) oeffneNeu(); } });
    modusSetzen(); gleiter(); leiste();
    setTimeout(() => SKDruck.abdeckungRuhig().then(() => { if (ED.doc) pruefBald(); }, () => { }), 2500);   // Zeichen der Schriften für die Druckprüfung, nach dem Start in Ruhe und in Schritten (sticker-F72)
  }
  /* Safari-Durchgang 05.12.2026: die Farbpunkte (Quick und Design) endeten in einer halb vollen Reihe (1440 px: 3 von 10, 1536 px: 1 von 11).
     Jetzt gleich viele Punkte je Reihe: so viele Reihen wie nötig, die Punkte darauf gleichmässig verteilt, jede Reihe über die ganze Breite. */
  function farbReihen() {
    document.querySelectorAll('.sk-farbwahl .farben').forEach(f => {
      const n = f.children.length, W = f.clientWidth; if (!n || !W) return;
      const M = Math.max(1, Math.floor((W + 8) / (26 + 8))), reihen = Math.ceil(n / M), je = Math.ceil(n / reihen);
      const wert = `repeat(${je},minmax(0,1fr))`; if (f.style.gridTemplateColumns !== wert) { f.style.display = 'grid'; f.style.gridTemplateColumns = wert; f.style.justifyItems = 'center'; }
    });
  }
  let farbUhr = 0; const farbBald = () => { if (farbUhr) return; farbUhr = requestAnimationFrame(() => { farbUhr = 0; farbReihen(); }); };
  /* sticker-F63 (Prüfung 07.12.2026): vorher weckte jedes innerHTML im ganzen Dokument (auch der Auswahlrahmen beim Ziehen) die Farbreihen. Farbreihen gibt es nur in den Platten
     und im Fenster; Änderungen im Blatt (#wirt) zählen nicht. */
  const nurBlatt = ms => ms.every(m => m.target.closest && m.target.closest('#wirt'));
  new MutationObserver(ms => { if (!nurBlatt(ms)) farbBald(); }).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', farbBald);
  window.SKEditor = { los, oeffne, merkeBesuch, doc: () => ED.doc, ED, melde, dialog, sichern, veroeffentlichen, loeschen, elementEinsetzen, fotoEinsetzen, ausgabe, zeichneAlles, zeigeTab, leiste, motivHinweis, palette, farbprofil, waehle: id => waehle(id), textFertig };
})();
