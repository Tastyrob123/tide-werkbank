/* Print & feed · Von null anfangen, Schritt für Schritt (Robert 05.12.2026: «Kann ich da auch so eins haben wie bei Sticker Editor, dass ich quasi von null
   starten kann, die Form auswählen kann, die Farbe, die Add-ons, die Schriftarten und so?»). Vorlage: Sticker editor baukasten.js (mac-ueb-sticker, nur gelesen).
   Grosse Vorschau links, vier Schritte rechts: 1 Kind and size, 2 Colours, 3 What goes on it (Rahmen, Zeichen, Muster, Worte), 4 Fonts.
   «Open in the editor» legt den Entwurf unter «My designs» an und öffnet ihn im Editor. Farben, Schriften, Zeichen und Muster aus dem Markenbuch; keine Inhalte
   dazuerfunden (die Worte schreibt Julie selbst, leer = nicht auf dem Blatt). */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SCHRITTE = [['art', 'Kind and size'], ['farbe', 'Colours'], ['merkmale', 'What goes on it'], ['schrift', 'Fonts']];
  const SCHRIFTEN = ['titel', 'kapitale', 'text', 'kursiv', 'mono'];
  let Z = null, schritt = 0, uhr = 0;

  const M = () => window.DS && DS.M;
  const arten = () => ((window.DSKATALOG && DSKATALOG.ARTEN) || []).filter(a => a.format && DS.FORMATE[a.format] && !a.leer);
  function palette() {
    const m = M(), fu = m && m.fundus;
    const l = fu ? fu.farben.filter(f => f.welt === 'druck') : Object.keys(m.farben).map(id => ({ id, name: (m.farbnamen || {})[id] || id }));
    const ids = new Set(); return l.filter(f => !ids.has(f.id) && ids.add(f.id) && /^#/.test(DS.farbe(m, f.id)));
  }
  const hell = id => { const c = DS.farbe(M(), id).replace('#', ''); const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255 > .6; };
  function neuerZustand() {
    const a = arten()[0] || { key: 'plakat', format: 'a3h', name: 'Poster' };
    return { art: a.key, fk: a.format, grund: 'navy', farbe: 'papier', rahmen: true, zeichen: true, muster: false, ueber: '', titel: '', text: '', schrift: 'titel' };
  }

  /* ---------- das Blatt aus dem Zustand ---------- */
  function seite() {
    const m = M(), f = DS.FORMATE[Z.fk], rund = !!f.rund, k = Math.pow(Math.sqrt(f.b * f.h / (105 * 148)), .8);
    const w = f.b * (rund ? .62 : .76), x = (f.b - w) / 2, el = [], st = DS.STIL || {};
    const text = (rolle, t, gr, extra) => { const e = Object.assign({ id: DS.neueId(), typ: 'text', rolle, text: t, gr, farbe: Z.farbe, ausr: 'c', x, y: 0, w, deck: 1 }, st[rolle] || {}, extra || {}); e.h = DS.mess(e).h; return e; };
    const stapel = [];
    if (Z.zeichen) { const zw = Math.min(f.b, f.h) * (rund ? .2 : .16); const e = { id: DS.neueId(), typ: 'zeichen', x: (f.b - zw) / 2, y: 0, w: zw, farbe: Z.farbe, deck: 1 }; e.h = DS.elHoehe(m, e) || zw * .84; stapel.push([e, 3.2 * k]); }
    if (Z.ueber.trim()) stapel.push([text('kapitale', Z.ueber.trim(), 2 * k, { gross: true, sperr: .18 }), 2.4 * k]);
    if (Z.titel.trim()) stapel.push([text(Z.schrift, Z.titel.trim(), (Z.schrift === 'titel' ? 8 : Z.schrift === 'mono' ? 5 : 6.4) * k, Z.schrift === 'kapitale' ? { gross: true } : null), 2.6 * k]);
    if (Z.text.trim()) stapel.push([text('text', Z.text.trim(), 2.8 * k), 0]);
    const hoehe = stapel.reduce((s, [e, g], i) => s + (e.h || 0) + (i < stapel.length - 1 ? g : 0), 0);
    let y = (f.h - hoehe) / 2;
    stapel.forEach(([e, g]) => { e.y = y; y += (e.h || 0) + g; el.push(e); });
    if (Z.rahmen) el.unshift({ id: DS.neueId(), typ: 'rahmen', x: 5 * k, y: 5 * k, w: f.b - 10 * k, h: f.h - 10 * k, staerke: .3, r: 2.2 * k, farbe: Z.farbe, deck: .85 });
    const s = { grund: Z.grund, tapete: Z.muster ? (hell(Z.grund) ? 'hell' : 'dunkel') : null, el };
    DS.rundeRahmen(f, s); DS.lesbar(m, s, ['text', 'rahmen', 'zeichen']);
    return s;
  }
  function dok() {
    const f = DS.FORMATE[Z.fk], a = arten().find(x => x.key === Z.art) || { name: 'Entwurf' };
    return { id: 'd' + Date.now().toString(36), name: (Z.titel.trim() ? Z.titel.trim() + ' · ' : '') + a.name, formatKey: Z.fk, format: { b: f.b, h: f.h }, seiten: [seite()], hinweise: [], geaendert: Date.now() };
  }
  function malen() {
    clearTimeout(uhr);
    uhr = setTimeout(() => {
      const ziel = $('#pfBauBild'); if (!ziel || !Z) return;
      try {
        const d = dok(), f = DS.FORMATE[Z.fk], B = DS.B || 0, S = Math.min(ziel.clientWidth * .86 / (f.b + 2 * B), ziel.clientHeight * .86 / (f.h + 2 * B));
        const p = DS.seiteDom(M(), d, 0, S); ziel.innerHTML = ''; ziel.appendChild(p);
        $('#pfBauMass').textContent = `${f.name} · ${f.rund ? 'Ø ' + f.b : f.b + ' × ' + f.h} mm`;
      } catch (e) { console.warn('Vorschau', e); }
    }, 30);
  }

  /* ---------- Schritte ---------- */
  function farbFeld(titel, schl) {
    const pal = palette(), a = Z[schl];
    return `<div class="pf-bau__gruppe"><label>${titel}</label><div class="pf-bau__farben">${pal.map(f => `<button type="button" data-bau-farbe="${schl}" data-f="${esc(f.id)}" class="${a === f.id ? 'an' : ''}" style="--bf:${esc(DS.farbe(M(), f.id))}" title="${esc(f.name || f.id)}" aria-label="${esc(f.name || f.id)}"></button>`).join('')}</div>
      <small class="pf-bau__name">${esc((pal.find(f => f.id === a) || {}).name || '')}</small></div>`;
  }
  function inhalt() {
    const w = SCHRITTE[schritt][0], m = M();
    if (w === 'art') {
      const a = arten().find(x => x.key === Z.art), fo = a && a.formate && a.formate.length > 1 ? a.formate.filter(k => DS.FORMATE[k]) : [];
      return `<h3>What do you want to make?</h3><p class="pf-bau__satz">The kind sets the size. The size can be changed later in the editor.</p>
        <div class="pf-bau__arten">${arten().map(x => { const f = DS.FORMATE[x.format], ar = f.b / f.h; return `<button type="button" class="pf-bau__art${x.key === Z.art ? ' an' : ''}" data-bau-art="${esc(x.key)}"><span class="pf-bau__form${f.rund ? ' rund' : ''}" style="--ar:${ar.toFixed(3)}"></span><b>${esc(x.name)}</b><small>${esc(f.rund ? 'Ø ' + f.b + ' mm' : f.b + ' × ' + f.h + ' mm')}</small></button>`; }).join('')}</div>
        ${fo.length ? `<div class="pf-bau__gruppe"><label>Size</label><div class="pf-bau__groessen">${fo.map(k => `<button type="button" data-bau-fk="${k}" class="${k === Z.fk ? 'an' : ''}">${esc(DS.FORMATE[k].name)}</button>`).join('')}</div></div>` : ''}`;
    }
    if (w === 'farbe') return `<h3>Which colours?</h3><p class="pf-bau__satz">Colours of the brand book. Words, frame and sign take the second colour.</p>${farbFeld('Ground', 'grund')}${farbFeld('Words and lines', 'farbe')}`;
    if (w === 'merkmale') return `<h3>What goes on it?</h3><p class="pf-bau__satz">Pick what the page should have. Everything can be moved and changed in the editor.</p>
      <div class="pf-bau__merkmale">
        <label class="pf-bau__mk"><input type="checkbox" data-bau-an="rahmen" ${Z.rahmen ? 'checked' : ''}><span><b>Frame along the edge</b><small>A thin line inside the cut.</small></span></label>
        <label class="pf-bau__mk"><input type="checkbox" data-bau-an="zeichen" ${Z.zeichen ? 'checked' : ''}><span><b>Sign of the house</b><small>The wave from the brand book.</small></span></label>
        <label class="pf-bau__mk"><input type="checkbox" data-bau-an="muster" ${Z.muster ? 'checked' : ''}><span><b>Pattern of the house</b><small>The pattern from the brand book on the ground.</small></span></label>
        <label class="pf-bau__mk pf-bau__mk--text"><span><b>Small line on top</b><small>In capitals. Leave empty for none.</small></span><input type="text" maxlength="60" data-bau-text="ueber" value="${esc(Z.ueber)}" placeholder="For example: Bar am Steg"></label>
        <label class="pf-bau__mk pf-bau__mk--text"><span><b>Title</b><small>Leave empty for none.</small></span><input type="text" maxlength="60" data-bau-text="titel" value="${esc(Z.titel)}" placeholder="For example: jetty"></label>
        <label class="pf-bau__mk pf-bau__mk--text"><span><b>Text below</b><small>Leave empty for none.</small></span><input type="text" maxlength="160" data-bau-text="text" value="${esc(Z.text)}" placeholder="For example: 16 Uhr bis Mitternacht"></label>
      </div>`;
    return `<h3>Which font for the title?</h3><p class="pf-bau__satz">The fonts of the brand book. The other words keep their font.</p>
      <div class="pf-bau__schriften">${SCHRIFTEN.filter(r => m.schriften[r]).map(r => `<button type="button" data-bau-schrift="${r}" class="${Z.schrift === r ? 'an' : ''}"><span class="pf-bau__aa" style="font-family:'DS-${r}',serif">Aa</span><b>${esc(m.schriften[r].familie)}</b><small>${esc(m.schriften[r].wofuer || '')}</small></button>`).join('')}</div>`;
  }
  function zeichne() {
    const k = $('#pfBau'); if (!k) return;
    k.querySelector('.pf-bau__schritte').innerHTML = SCHRITTE.map(([id, t], i) => `<button type="button" data-bau-schritt="${i}" class="${i === schritt ? 'an' : i < schritt ? 'fertig' : ''}"><i>${i + 1}</i><span>${t}</span></button>`).join('');
    k.querySelector('.pf-bau__inhalt').innerHTML = inhalt();
    k.querySelector('[data-bau-zurueck]').hidden = schritt === 0;
    k.querySelector('[data-bau-weiter]').hidden = schritt === SCHRITTE.length - 1;
    malen();
  }

  /* ---------- Öffnen, Bedienen, Anlegen ---------- */
  function oeffnen() {
    if (!M() || !window.DSStudio) return;
    Z = neuerZustand(); schritt = 0;
    let k = $('#pfBau'); if (k) k.remove();
    k = document.createElement('div'); k.id = 'pfBau'; k.className = 'pf-bau'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'Start from zero');
    k.innerHTML = `<div class="pf-bau__karte">
      <div class="pf-bau__kopf"><div><small class="pf-bau__kicker">Start from zero</small><h2>Step by step</h2></div><button type="button" class="pf-bau__zu" data-bau-zu aria-label="Close"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>
      <div class="pf-bau__schritte"></div>
      <div class="pf-bau__leib"><div class="pf-bau__vorschau"><div class="pf-bau__bild" id="pfBauBild"></div><small id="pfBauMass"></small></div><div class="pf-bau__inhalt"></div></div>
      <div class="pf-bau__fuss"><button type="button" class="pf-bau__kn pf-bau__kn--leicht" data-bau-zurueck>Back</button><span class="pf-bau__platz"></span>
        <button type="button" class="pf-bau__kn" data-bau-weiter>Next</button><button type="button" class="pf-bau__kn pf-bau__gold" data-bau-fertig>Open in the editor</button></div></div>`;
    document.body.appendChild(k); document.body.classList.add('pf-bau-offen');
    k.addEventListener('click', klick); k.addEventListener('input', eingabe); k.addEventListener('change', eingabe);
    document.addEventListener('keydown', taste, true);
    zeichne();
  }
  function schliessen() { const k = $('#pfBau'); if (k) k.remove(); document.body.classList.remove('pf-bau-offen'); document.removeEventListener('keydown', taste, true); Z = null; }
  function taste(e) { if (e.key === 'Escape' && $('#pfBau')) { e.stopPropagation(); e.preventDefault(); schliessen(); } }
  function klick(e) {
    const t = e.target;
    if (t === e.currentTarget || t.closest('[data-bau-zu]')) return schliessen();
    const ar = t.closest('[data-bau-art]'); if (ar) { const a = arten().find(x => x.key === ar.dataset.bauArt); if (a) { Z.art = a.key; Z.fk = a.format; } return zeichne(); }
    const fk = t.closest('[data-bau-fk]'); if (fk) { Z.fk = fk.dataset.bauFk; return zeichne(); }
    const fa = t.closest('[data-bau-farbe]'); if (fa) { Z[fa.dataset.bauFarbe] = fa.dataset.f; return zeichne(); }
    const sr = t.closest('[data-bau-schrift]'); if (sr) { Z.schrift = sr.dataset.bauSchrift; return zeichne(); }
    const sc = t.closest('[data-bau-schritt]'); if (sc) { schritt = +sc.dataset.bauSchritt; return zeichne(); }
    if (t.closest('[data-bau-weiter]')) { schritt = Math.min(SCHRITTE.length - 1, schritt + 1); return zeichne(); }
    if (t.closest('[data-bau-zurueck]')) { schritt = Math.max(0, schritt - 1); return zeichne(); }
    if (t.closest('[data-bau-fertig]')) return fertig();
  }
  function eingabe(e) {
    const t = e.target;
    if (t.matches('[data-bau-text]')) { Z[t.dataset.bauText] = t.value; malen(); }
    if (t.matches('[data-bau-an]')) { Z[t.dataset.bauAn] = t.checked; malen(); }
  }
  function fertig() {
    const d = dok(); schliessen();
    DSStudio.oeffne(d); const gespeichert = DSStudio.speichern();
    if (window.DSStart) DSStart.zu();
    if (gespeichert) DSStudio.melde('Your design is in the editor and in My designs. Change anything you like.');
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pf-eigen]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); oeffnen(); }, true);
  window.PFBau = { oeffnen, schliessen };
})();
