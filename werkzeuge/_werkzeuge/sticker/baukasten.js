/* Sticker editor · Eigener Sticker Schritt für Schritt (Robert 05.12.2026: «… eine Auswahloption …, wo ich sage, ich will jetzt wirklich von 0 starten.
   Und vielleicht dann öffnet sich so ein Editor, dass ich sage, erst die Form, dann die Farbe, dann kann ich auswählen, ob besondere Merkmale da drin
   sein sollen. Also dass man das so Stück für Stück aufbaut»).
   Fläche mit grosser Vorschau links und drei Schritten rechts: 1 Shape, 2 Colours, 3 Details (Ring, Worte, kleine Zeile, Worte am Rand, Zeichen des Hauses).
   «Open in the editor» legt den Sticker im gewählten Bereich an und öffnet ihn im Editor. Gebaut aus den Bausteinen von kern.js (SK.vorlage, SK.zeichenEbene),
   Farben aus dem Markenbuch (Fundus, Welt «druck» = «Olive und Stein», TIDE 13.12.2026; die Welt «saft» gibt es nicht mehr), keine neuen Inhalte. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), esc = s => (window.SK ? SK.esc(s) : String(s));
  const SCHRITTE = [['form', 'Shape'], ['farbe', 'Colours'], ['merkmale', 'Details']];
  const ZEICHEN_IDS = () => { try { return (Fundus.elemente({}) || []).filter(e => (e.art === 'zeichen' && e.id !== 'app-logo')).slice(0, 4); /* KINILAW: das App-Logo ist eine Fläche, kein Zeichen für den Sticker */ } catch (e) { return []; } };
  let Z = null, schritt = 0, zeichenCache = {}, malUhr = 0;

  function palette() {
    const ids = new Set(), l = [];
    [...(Fundus.farben({ welt: 'druck' }) || [])].forEach(f => { if (f && !ids.has(f.id)) { ids.add(f.id); l.push(f); } });
    return l;
  }
  function neuerZustand() { return { art: 'kreis', grund: { f: SK.DUNKEL }, schrift: { f: SK.HELL }, ring: true, titel: '', zeile: '', bogen: '', bogenUnten: '', zeichen: '' }; }

  /* ---------- Sticker aus dem Zustand bauen ---------- */
  /* Lage des Zeichens: ohne Worte gross in der Mitte; mit Worten klein im Band zwischen Rand (bzw. Worten am Rand) und Oberkante der Worte, nie darüber hinaus */
  async function zeichenLage(id, b, h, k, mitText, gr, mitBogen) {
    const schl = [id, b, h, mitText ? 1 : 0, mitBogen ? 1 : 0].join('|');
    if (zeichenCache[schl]) return zeichenCache[schl];
    const probe = await SK.zeichenEbene(id, 0, 0, 10), verh = probe.bb[3] / probe.bb[2];
    let breite, y;
    if (!mitText) { breite = Math.min(b * .5, k * .5 / verh); y = k / 2 - breite * verh / 2; }
    else {
      const oben = k * (mitBogen ? .27 : .14), unten = k / 2 + gr * .1 - gr * .8 - .8, band = Math.max(2, unten - oben);
      breite = Math.min(Math.min(b, k) * .24, band / verh); y = unten - breite * verh;
    }
    return (zeichenCache[schl] = await SK.zeichenEbene(id, b / 2 - breite / 2, y, breite));
  }
  async function bau(ohneZeichen) {
    const z = Z, d = SK.vorlage(z.art, { grund: z.grund, schriftFarbe: z.schrift, titel: z.titel.trim(), zeile: z.zeile.trim(), bereich: (window.SKStart && SKStart.neuBereich && SKStart.neuBereich()) || 'haus' });
    const f = d.form, k = z.art === 'blase' ? f.h * .762 : f.h;
    d.ebenen = d.ebenen.filter(e => !(e.typ === 'text' && !String(e.text || '').trim()));            // leere Zeilen gehören nicht auf den Sticker (Druckprüfung)
    if (!z.ring) d.ebenen = d.ebenen.filter(e => e.name !== 'Ring');
    if (z.bogen.trim() && z.art === 'kreis') {
      const r = Math.min(f.b, f.h) / 2 * .8;
      d.ebenen.push({ id: SK.neueId(), typ: 'bogen', name: 'Words on the edge', text: z.bogen.trim(), cx: f.b / 2, cy: f.h / 2, r: Math.round(r * 100) / 100, oben: true, start: 25, gr: Math.round(r * .13 * 100) / 100, schrift: { rolle: 'lauf' }, schnitt: 500, sperr: .18, farbe: z.schrift });
    }
    /* Worte am unteren Rand (Robert 05.12.2026: «… dass ich auch noch Text unten rund reinschreiben kann»): Bogen gegen den Uhrzeigersinn, die Schrift steht
       aufrecht nach innen; Grundlinie so weit aussen, dass die Worte im selben Ring liegen wie oben (wie «THE CAT & GUN» auf «3 years of good times»). */
    if (z.bogenUnten.trim() && z.art === 'kreis') {
      const r = Math.min(f.b, f.h) / 2 * .8, gr = r * .13;
      d.ebenen.push({ id: SK.neueId(), typ: 'bogen', name: 'Words on the bottom edge', text: z.bogenUnten.trim(), cx: f.b / 2, cy: f.h / 2, r: Math.round((r + gr * .7) * 100) / 100, oben: false, start: 25, gr: Math.round(gr * 100) / 100, schrift: { rolle: 'lauf' }, schnitt: 500, sperr: .18, farbe: z.schrift });
    }
    if (z.zeichen && !ohneZeichen) {
      const t = d.ebenen.find(e => e.name === 'Title'), gr = t ? t.gr : 0;
      try { const e = await zeichenLage(z.zeichen, f.b, f.h, k, !!t, gr, !!(z.bogen.trim() && z.art === 'kreis')), x = JSON.parse(JSON.stringify(Object.assign({}, e, { id: SK.neueId() })));
        x.teile = {}; (SK.teileVon(x.roh) || []).forEach(tl => { x.teile[tl.k] = z.schrift; });   // Zeichen in der Farbe der Worte, wie Ring und Schrift
        d.ebenen.push(x); } catch (x) { console.warn('Zeichen', x); }
    }
    d.name = z.titel.trim() || ('Neuer Sticker · ' + SK.FORMEN[z.art].de);   /* KINILAW: Name ist Daten, deutsch */
    return d;
  }
  function malen() {
    clearTimeout(malUhr);
    malUhr = setTimeout(async () => {
      const ziel = $('#skBauBild'); if (!ziel || !Z) return;
      const d = await bau(); if (!Z) return;
      const f = d.form, ar = f.b / f.h;
      ziel.innerHTML = `<span class="sk-bau__mini" style="--ar:${ar.toFixed(4)}">${SK.svg(d, { idz: 'bau' })}</span>`;
      $('#skBauMass').textContent = `${SK.FORMEN[Z.art].name} · ${Math.round(f.b)}${Z.art === 'kreis' ? ' mm' : ' × ' + Math.round(f.h) + ' mm'}`;
    }, 40);
  }

  /* ---------- Schritte ---------- */
  function feldFarben(titel, schl) {
    const pal = palette(), a = Z[schl];
    return `<div class="sk-bau__gruppe sk-farbwahl"><label>${titel}</label><div class="farben">${pal.map(f => `<button type="button" data-bau-farbe="${schl}" data-f="${esc(f.id)}" class="${a && a.f === f.id ? 'an' : ''}" style="--bau-f:${esc(f.wert)}" title="${esc(f.name)}" aria-label="${esc(f.name)}"></button>`).join('')}</div>
      <small class="sk-bau__name">${esc((pal.find(f => a && f.id === a.f) || {}).name || '')}</small></div>`;
  }
  function inhalt() {
    const w = SCHRITTE[schritt][0];
    if (w === 'form') {
      return `<h3>Which shape?</h3><p class="sk-bau__satz">The outline is the cut line. Size and shape can be changed later in the editor.</p>
        <div class="sk-bau__formen">${Object.entries(SK.FORMEN).map(([k, F]) => { const d = SK.vorlage(k, { grund: Z.grund, schriftFarbe: Z.schrift, titel: '', zeile: '' }); d.ebenen = d.ebenen.filter(e => e.typ !== 'text');
          return `<button type="button" class="sk-bau__form${Z.art === k ? ' an' : ''}" data-bau-form="${k}"><span class="sk-bau__fbild"><span class="sk-bau__mini" style="--ar:${(F.b / F.h).toFixed(4)}">${SK.svg(d, { idz: 'bf' + k })}</span></span><b>${esc(F.name)}</b><small>${F.b}${k === 'kreis' ? ' mm' : ' × ' + F.h + ' mm'}</small></button>`; }).join('')}</div>`;
    }
    if (w === 'farbe') return `<h3>Which colours?</h3><p class="sk-bau__satz">Colours of the brand book. Words and the ring take the second colour.</p>${feldFarben('Sticker', 'grund')}${feldFarben('Words and lines', 'schrift')}`;
    const rund = Z.art === 'kreis', zl = ZEICHEN_IDS();
    return `<h3>What goes on it?</h3><p class="sk-bau__satz">Pick what the sticker should have. Everything can be moved and changed in the editor.</p>
      <div class="sk-bau__merkmale">
        <label class="sk-bau__mk${Z.art === 'blase' ? ' aus' : ''}"><input type="checkbox" data-bau-ring ${Z.ring && Z.art !== 'blase' ? 'checked' : ''} ${Z.art === 'blase' ? 'disabled' : ''}><span><b>Ring along the edge</b><small>${Z.art === 'blase' ? 'Not on a bubble.' : 'A thin line inside the cut line.'}</small></span></label>
        <label class="sk-bau__mk sk-bau__mk--text"><span><b>Words in the middle</b><small>Leave empty for none.</small></span><input type="text" maxlength="40" data-bau-text="titel" value="${esc(Z.titel)}" placeholder="For example: Bar am Steg"></label>
        ${Z.art === 'streifen' ? '' : `<label class="sk-bau__mk sk-bau__mk--text"><span><b>Small line below</b><small>Leave empty for none.</small></span><input type="text" maxlength="40" data-bau-text="zeile" value="${esc(Z.zeile)}" placeholder="For example: 16 Uhr bis Mitternacht"></label>`}
        <label class="sk-bau__mk sk-bau__mk--text${rund ? '' : ' aus'}"><span><b>Words along the top edge</b><small>${rund ? 'Runs along the top of the ring.' : 'Only on a round sticker.'}</small></span><input type="text" maxlength="40" data-bau-text="bogen" value="${esc(Z.bogen)}" placeholder="For example: TIDE" ${rund ? '' : 'disabled'}></label>
        <label class="sk-bau__mk sk-bau__mk--text${rund ? '' : ' aus'}"><span><b>Words along the bottom edge</b><small>${rund ? 'Runs along the bottom of the ring.' : 'Only on a round sticker.'}</small></span><input type="text" maxlength="40" data-bau-text="bogenUnten" value="${esc(Z.bogenUnten)}" placeholder="For example: Övelgönne · Hamburg" ${rund ? '' : 'disabled'}></label>
        <div class="sk-bau__mk sk-bau__mk--zeichen"><span><b>Sign of the house</b><small>From the brand book.</small></span>
          <div class="sk-bau__zeichen" style="--n:${zl.length + 1 === 4 ? 2 : zl.length + 1}"><button type="button" data-bau-zeichen="" class="${!Z.zeichen ? 'an' : ''}">None</button>${zl.map(e => `<button type="button" data-bau-zeichen="${esc(e.id)}" class="${Z.zeichen === e.id ? 'an' : ''}">${esc(e.name)}</button>`).join('')}</div></div>
      </div>`;
  }
  function zeichne() {
    const k = $('#skBau'); if (!k) return;
    k.querySelector('.sk-bau__schritte').innerHTML = SCHRITTE.map(([id, t], i) => `<button type="button" data-bau-schritt="${i}" class="${i === schritt ? 'an' : i < schritt ? 'fertig' : ''}"><i>${i + 1}</i><span>${t}</span></button>`).join('');
    k.querySelector('.sk-bau__inhalt').innerHTML = inhalt();
    k.querySelector('[data-bau-zurueck]').hidden = schritt === 0;
    k.querySelector('[data-bau-weiter]').hidden = schritt === SCHRITTE.length - 1;
    k.querySelector('[data-bau-fertig]').hidden = schritt !== SCHRITTE.length - 1;
    malen();
  }

  /* ---------- Öffnen, Bedienen, Anlegen ---------- */
  function oeffnen() {
    if (!window.SK || !window.Fundus) return;
    Z = neuerZustand(); schritt = 0;
    let k = $('#skBau'); if (k) k.remove();
    k = document.createElement('div'); k.id = 'skBau'; k.className = 'sk-bau'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'Make your own sticker');
    k.innerHTML = `<div class="sk-bau__karte">
      <div class="sk-bau__kopf"><div><small class="sk-bau__kicker">Make your own sticker</small><h2>Step by step</h2></div><button type="button" class="sk-bau__zu" data-bau-zu aria-label="Close"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>
      <div class="sk-bau__schritte"></div>
      <div class="sk-bau__leib"><div class="sk-bau__vorschau"><div class="sk-bau__bild" id="skBauBild"></div><small id="skBauMass"></small></div><div class="sk-bau__inhalt"></div></div>
      <div class="sk-bau__fuss"><button type="button" class="sk-l-kn sk-l-kn--leicht" data-bau-zurueck><span>Back</span></button><span class="sk-bau__platz"></span>
        <button type="button" class="sk-l-kn" data-bau-weiter><span>Next</span></button><button type="button" class="sk-l-kn sk-bau__gold" data-bau-fertig><span>Open in the editor</span></button></div></div>`;
    document.body.appendChild(k); document.body.classList.add('sk-bau-offen');
    k.addEventListener('click', klick); k.addEventListener('input', eingabe); k.addEventListener('change', eingabe);
    document.addEventListener('keydown', taste, true);
    zeichne();
    setTimeout(() => { const b = k.querySelector('.sk-bau__form.an'); b && b.focus({ preventScroll: true }); }, 60);
  }
  function schliessen() { const k = $('#skBau'); if (k) k.remove(); document.body.classList.remove('sk-bau-offen'); document.removeEventListener('keydown', taste, true); Z = null; }
  function taste(e) { if (e.key === 'Escape' && $('#skBau')) { e.stopPropagation(); e.preventDefault(); schliessen(); } }
  function klick(e) {
    const t = e.target;
    if (t === e.currentTarget || t.closest('[data-bau-zu]')) return schliessen();
    const fo = t.closest('[data-bau-form]'); if (fo) { Z.art = fo.dataset.bauForm; if (Z.art !== 'kreis') Z.bogen = Z.bogen; return zeichne(); }
    const fa = t.closest('[data-bau-farbe]'); if (fa) { Z[fa.dataset.bauFarbe] = { f: fa.dataset.f }; return zeichne(); }
    const zc = t.closest('[data-bau-zeichen]'); if (zc) { Z.zeichen = zc.dataset.bauZeichen; return zeichne(); }
    const sc = t.closest('[data-bau-schritt]'); if (sc) { schritt = +sc.dataset.bauSchritt; return zeichne(); }
    if (t.closest('[data-bau-weiter]')) { schritt = Math.min(SCHRITTE.length - 1, schritt + 1); return zeichne(); }
    if (t.closest('[data-bau-zurueck]')) { schritt = Math.max(0, schritt - 1); return zeichne(); }
    const abschluss = t.closest('[data-bau-fertig]');
    if (abschluss) return fertig(abschluss);
  }
  function eingabe(e) {
    const t = e.target;
    if (t.matches('[data-bau-text]')) { Z[t.dataset.bauText] = t.value; malen(); }
    if (t.matches('[data-bau-ring]')) { Z.ring = t.checked; malen(); }
  }
  async function fertig(knopf) {
    if (knopf.disabled) return;
    knopf.disabled = true;
    const d = await bau();
    if (!knopf.isConnected) return;
    d.name = window.SKStart && SKStart.neuerName ? SKStart.neuerName(d.name) : d.name;
    schliessen();
    if (window.SKStart && SKStart.anlegen) SKStart.anlegen(d, 'Your sticker is in the editor. Change anything, then save.');
  }

  document.addEventListener('click', e => { const b = e.target.closest('[data-eigen]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); oeffnen(); }, true);
  window.SKBau = { oeffnen, schliessen };
})();
