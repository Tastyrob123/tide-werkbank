/* Sticker editor · Übersicht (#start): Aufbau wie start.js der Vorlage (Seitenleiste mit Gleiter, Kopf mit Suche ⌘K, Ansichten mit Bühne,
   Kacheln .wo, Karten .stueck). Ansichten für diesen Fall (AUFTRAG): Übersicht, Bereiche (Sticker-Arten des Hauses), Alle Sticker (Galerie:
   Favorit nach vorn, nach hinten stellen, suchen, nach Bereich filtern), Neu aus einer Form, Druckdateien, Elemente des Fundus, Farben & Schriften. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = SK.esc;
  const PFEIL = '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>', PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const IA = {
    fav: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    /* Robert 05.12.2026: «das mit den beiden Stickern mit dem Pfeil nach unten irgendwie nicht so gut gelöst». «To the back» hat jetzt ein eigenes Zeichen
       (Liste, der Punkt rutscht ans Ende), Herunterladen ist ein Knopf mit Auswahl: Bild (PNG) oder PDF für die Druckerei. */
    hinten: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 11h10M4 16h6"/><path d="M17 13v7m-3-3 3 3 3-3"/></svg>',
    kopie: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M12 4v11m-5-5 5 5 5-5"/><path d="M5 20h14"/></svg>',
    loeschen: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>'
  };
  /* Foto je Ansicht und Bereich: nur Fotos des Hauses (website/assets/bild, Register im Fundus) */
  const FOTO = { msStart: 'b24', msArten: 'b09', msGalerie: 'b08', msDruck: 'b29', msElemente: 'b31', msFarben: 'b27', msNeu: 'b36' };
  const BFOTO = { marke: 'b10', 'b-beispiel': 'b25' };   // je Bereich ein eigenes Foto (TIDE 13.12.2026: Empfang, Steghaus mit Glasboden)
  /* KINILAW 11.12.2026: Druckdateien der Bereiche liegen im Werkzeug (haus/pdf, Weg mit «/»), bei The Cat & Gun in den Drucksachen (drucksachen/sticker/pdf) */
  const pdfWeg = b => /^\//.test(b.pdf || '') ? b.pdf : '/tide-werkbank/werkzeuge/drucksachen/sticker/' + b.pdf;   // je Bereich ein eigenes Foto (26.11.2026: sechs Bereiche zeigten dasselbe b24)
  const foto = (k, w = 800) => `/tide-werkbank/werkzeuge/assets/bild/${k}-${w}.webp`;
  const ANSICHTEN = { start: '#msStart', bereiche: '#msArten', detail: '#msDetail', galerie: '#msGalerie', druck: '#msDruck', elemente: '#msElemente', farben: '#msFarben', neu: '#msNeu' };
  /* Robert 05.12.2026 (über den Oberchat): «sind noch mehr solcher … Sachen …, wo man auch sowas noch irgendwie hinzufügen können muss». Bereiche: zu den
     elf Bereichen des Hauses (bereiche.json, mit Druckdatei der Drucksachen) kann Julie eigene anlegen und leere eigene wieder entfernen. Eigene Bereiche
     liegen im Stand des Werkzeugs (arbeit.bereiche) und werden mit den Stickern gespeichert; sie haben keine Druckdatei des Hauses. */
  let HAUS_B = [];
  function auffrischen() { const e = (SKA.A && SKA.A.arbeit && SKA.A.arbeit.bereiche) || []; BEREICHE = HAUS_B.concat(e.map(x => ({ id: x.id, name: x.name, eigen: true, satz: 'An area of your own, without a print file of the house.', format: '', wozu: '' }))); }
  let BEREICHE = [], ansicht = 'start', detailVon = '', filter = 'alle', neuBereich = '';
  const gewaehlterBereich = () => neuBereich || (BEREICHE[0] || {}).id;

  const st = () => SKA.A.arbeit || { sticker: [], galerie: { fav: [], hinten: [] } };
  const bereichName = id => (BEREICHE.find(b => b.id === id) || {}).name || '';
  /* Fotos in kleinen Vorschauen (06.12.2026, Hakeln beim Scrollen): eine 60-px-Vorschau lud das Foto in voller Grösse (bis 1800 × 2400), jedes musste beim
     Hereinscrollen erst dekodiert werden und hielt die Bilder an. Die Vorschau nimmt jetzt die kleinste Fassung desselben Fotos (website/assets/bild: 480, 800,
     1200, 1800 px breit), die bei doppelter Pixeldichte noch scharf ist; gleiches Bild, gleicher Ausschnitt. Editor, Druck und Download behalten das Original.
     Liste: Name → [Breiten, Seitenverhältnis] */
  const FOTO_FASSUNG = {"b01":[[480,800,1200,1800],0.75],"b02":[[480],0.77],"b03":[[480,800],0.809],"b04":[[480],0.78],"b05":[[480],0.563],"b06":[[480],0.563],"b07":[[480,800,1200],0.563],"b08":[[480,800,1200,1800],0.75],"b09":[[480,800,1200],0.563],"b10":[[480,800,1200],0.563],"b11":[[480,800],0.952],"b12":[[480,800],0.563],"b13":[[480,800],1.333],"b14":[[480,800,1200,1800],0.75],"b15":[[480,800],1.159],"b16":[[480,800,1200,1800],0.75],"b17":[[480,800],0.8],"b18":[[480,800],0.563],"b19":[[480,800,1200,1800],0.75],"b20":[[480,800],0.8],"b21":[[480,800],1.224],"b22":[[480,800,1200,1800],0.75],"b23":[[480,800,1200,1800],0.75],"b24":[[480,800,1200,1800],1.5],"b25":[[480,800,1200,1800],0.842],"b26":[[480,800,1200],0.563],"b27":[[480,800,1200,1800],1.5],"b28":[[480,800,1200,1800],0.75],"b29":[[480,800,1200,1800],0.75],"b30":[[480,800],0.563],"b31":[[480,800,1200,1800],0.75],"b32":[[480,800,1200,1800],0.75],"b33":[[480,800,1200,1800],0.75],"b34":[[480,800,1200,1800],0.75],"b35":[[480,800,1200,1800],1.5],"b36":[[480,800,1200,1800],0.75]};
  function kleinesFoto(e, k) {
    const m = /^(.*\/assets\/bild\/)(b\d+)-(\d+)\.webp$/.exec(e.src || ''); if (!m || !FOTO_FASSUNG[m[2]]) return e.src;
    const [breiten, a] = FOTO_FASSUNG[m[2]], orig = +m[3], bb = e.bb || [0, 0, 20, 20], s = Math.max(Math.abs(e.sx ?? 1), Math.abs(e.sy ?? 1));
    const braucht = Math.max(bb[2], bb[3] * a) * k * s * Math.max(2, window.devicePixelRatio || 1);   // «slice» füllt die Fläche: die Breite des Fotos reicht über die Fläche hinaus
    const v = breiten.find(b => b >= braucht && b < orig);
    return v ? m[1] + m[2] + '-' + v + '.webp' : e.src;
  }
  function mini(d, max, idz) {
    const f = d.form, k = Math.min(max / f.b, max / f.h), w = Math.round(f.b * k), h = Math.round(f.h * k);
    return `<span class="sk-mini" style="width:${w}px;height:${h}px;--ar:${(f.b / f.h).toFixed(4)}">${SK.svg(d, { idz: idz || ('m' + d.id), bildSrc: e => kleinesFoto(e, k) })}</span>`;
  }
  const zeit = t => { if (!t) return 'from the house'; const s = (Date.now() - t) / 1000; return s < 90 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : SK.hamburgDatum(t, { day: 'numeric', month: 'short' }); };
  function karte(d, i, opt = {}) {
    const g = st().galerie || { fav: [], hinten: [] }, fav = g.fav.includes(d.id), hi = g.hinten.includes(d.id);
    const live = SKA.veroeffentlicht().find(x => x.id === d.id), stand = !live ? 'not published' : SKA.gleich(live, d) ? 'published' : 'changed';
    const groesse = opt.gross ? 150 : 118;
    return `<div class="stueck stueck--vorlage stueck--doc sk-karte${fav ? ' sk-fav' : ''}${hi ? ' sk-hinten' : ''}" data-doc="${esc(d.id)}" role="button" tabindex="0" style="--i:${Math.min(i, 8)};--r:${[-1.2, 1, -.6, 1.4, -1, .8][i % 6]}deg" aria-label="${esc(d.name)}">
      <span class="stueck__buehne" style="height:${groesse + 36}px"><span class="stueck__satz">${mini(d, groesse, 'k' + i + d.id)}</span>${fav ? `<span class="sk-stern" title="Favourite">${IA.fav}</span>` : ''}</span>
      <b class="zl__name">${esc(d.name || 'Sticker')}</b><em class="stueck__format">${esc(bereichName(d.bereich))} · ${esc(SK.FORMEN[d.form.art] ? SK.FORMEN[d.form.art].de : 'Form')} ${Math.round(d.form.b)}${d.form.art === 'kreis' ? ' mm' : ' × ' + Math.round(d.form.h) + ' mm'} · <span class="sk-stand sk-stand--${stand.replace(' ', '-')}">${stand}</span></em>
      ${opt.aktionen === false ? '' : `<span class="doc__aktionen sk-aktionen">${[['fav', fav ? 'Not a favourite' : 'Favourite: to the front'], ['hinten', hi ? 'Back to normal' : 'Less important: to the back'], ['kopie', 'Make a copy'], ['laden', 'Download'], ['loeschen', 'Delete']].map(([k, t]) => `<button data-akt="${k}" class="${(k === 'fav' && fav) || (k === 'hinten' && hi) ? 'an' : ''}" title="${t}" aria-label="${t}">${IA[k === 'laden' ? 'pdf' : k]}</button>`).join('')}</span>`}
    </div>`;
  }
  function neuKarte(i, bereich) {
    return `<button class="stueck stueck--vorlage sk-karte sk-neu" data-akt="neu"${bereich ? ` data-bereich="${esc(bereich)}"` : ''} style="--i:${Math.min(i, 8)}"><span class="stueck__buehne" style="height:154px"><span class="stueck__satz"><span class="papier papier--plus sk-plus"><span class="papier__plus">${PLUS}</span></span></span></span><b class="zl__name">New sticker</b><em class="stueck__format">Pick a shape or a template</em></button>`;
  }
  function kachel(b, i) {
    const l = st().sticker.filter(s => s.bereich === b.id);
    const art = BEREICHE.length === 1 ? 'wo--halb wo--voll' : BEREICHE.length % 3 === 2 && i < 2 ? 'wo--halb' : BEREICHE.length % 3 === 1 && i < 4 ? 'wo--halb' : 'wo--drittel';
    return `<div class="wo sk-wo ${art}" data-bereich-k="${esc(b.id)}" role="button" tabindex="0" style="--i:${i}" aria-label="${esc(b.name)}">
      <span class="wo__k"><span class="wo__bild" style="background-image:url('${foto(BFOTO[b.id] || 'b24')}')"></span><span class="wo__licht"></span><span class="sk-wo__sticker">${l.slice(0, 3).map((s, j) => mini(s, 64, 'w' + i + j)).join('')}</span></span>
      <span class="wo__n"><span><b>${esc(b.name)}</b><small>${l.length === 1 ? 'One sticker' : l.length + ' stickers'}</small></span><i>${PFEIL}</i></span></div>`;
  }

  /* ---------- Ansichten ---------- */
  function zeichneStart() {
    const l = SKA.reihe(), n = l.length, h = SK.hamburgStunde();
    $('#msGruss').textContent = h < 11 ? 'Guten Morgen.' : h < 18 ? 'Guten Tag.' : 'Guten Abend.';
    $('#msSatz').textContent = `${SK.hamburgDatum(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })} · Stickers of the house, ready to change and print.`;
    $('#msAlle').querySelector('span').textContent = `See all ${n} stickers in ${BEREICHE.length} areas`;
    $('#startBereiche').innerHTML = BEREICHE.map(kachel).join('');
    const zuletzt = l.slice(0, 7);
    $('#startZuletzt').innerHTML = zuletzt.map((d, i) => karte(d, i, { aktionen: true })).join('') + neuKarte(zuletzt.length);
  }
  /* Robert 05.12.2026: «ich muss da nicht in so einen extra Bereich reinklicken für 4 einzelne Sticker». Die Bereiche stehen jetzt untereinander auf einer Seite,
     jeder mit Titel, Format, Druckdatei und seinen Stickern (Bausteine wie die Seite eines Bereichs: ms-zeile, sk-format, ms-raster). */
  /* sticker-F10 (Prüfung 07.12.2026): jeder Abschnitt in «Areas» wurde vor dem ersten Zeichnen auf 800 px geschätzt (content-visibility), echt sind es 760 bis 1170 px
     (Handy 1250 bis 2240 px). Die Seite wuchs beim Scrollen um bis zu 1500 px (Handy 9500 px), der Rollbalken sprang. Jetzt bekommt jeder Abschnitt eine Schätzung
     aus der Zahl seiner Karten und der Spalten (gemessen 09.12.2026: Reihe 360 px bei 4 Spalten, 380 bei 3, 420 bei 2). */
  function bereichSchaetzung(n) {
    const w = innerWidth, sp = w >= 1100 ? 4 : w >= 700 ? 3 : 2, reihe = sp === 4 ? 360 : sp === 3 ? 380 : 420, kopf = sp === 2 ? 20 : 40;
    return Math.max(240, kopf + Math.ceil((n + 1) / sp) * reihe);
  }
  function zeichneBereiche() {
    const alle = SKA.reihe();
    $('#bereichListe').innerHTML = BEREICHE.map(b => { const l = alle.filter(s => s.bereich === b.id);
      return `<section class="sk-bereich" id="sk-b-${esc(b.id)}" data-bereich-abschnitt="${esc(b.id)}" style="contain-intrinsic-height:auto ${bereichSchaetzung(l.length)}px">
        <div class="ms-zeile"><h2>${esc(b.name)}</h2><span class="ms-leise">${l.length === 1 ? 'One sticker' : l.length + ' stickers'}</span>${b.eigen ? `<button type="button" class="ms-lnk sk-bereich-weg" data-bereich-weg="${esc(b.id)}"><span>Remove area</span></button>` : b.pdf ? `<a class="ms-lnk" href="${esc(pdfWeg(b))}" target="_blank" rel="noopener"><span>Print file as printed until now</span>${PFEIL}</a>` : ''}</div>
        <p class="ms-leise sk-format">${b.eigen ? esc(b.satz) : `${esc(b.format)} · ${esc(b.wozu)}`}</p>
        <div class="ms-raster">${l.map((d, i) => karte(d, i)).join('')}${neuKarte(l.length, b.id)}</div></section>`; }).join('')
      + `<section class="sk-bereich sk-bereich--neu" style="contain-intrinsic-height:auto ${innerWidth >= 700 ? 194 : 190}px"><div class="ms-zeile"><h2>Another area</h2></div><p class="ms-leise sk-format">For a new set of stickers, for example for a season or an event. An empty area of your own can be removed again.</p>
        <button type="button" class="sk-l-kn sk-bereich-neu" data-bereich-neu><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add an area</span></button></section>`;
  }
  function zumBereich(id) {
    waehleAnsicht('bereiche');
    const h = $('#start .ms-haupt'), ziel = () => { const z = document.getElementById('sk-b-' + id); return z && h ? Math.max(0, z.getBoundingClientRect().top - h.getBoundingClientRect().top + h.scrollTop - 24 - (parseFloat(getComputedStyle(h).getPropertyValue('--sk-kopf')) || 0)) : null; };   // Suchleiste liegt über dem Inhalt
    /* erst wenn die Kopfkarte der Ansicht steht (neu.js baut sie nach), dann einmal nachmessen */
    setTimeout(() => { const t = ziel(); if (t == null) return; h.scrollTo({ top: t, behavior: 'smooth' });
      setTimeout(() => { const t2 = ziel(); if (t2 != null && Math.abs(h.scrollTop - t2) > 8) h.scrollTo({ top: t2, behavior: 'smooth' }); }, 700); }, 120);
  }
  function zeichneDetail(id) {
    const b = BEREICHE.find(x => x.id === id); if (!b) return;
    const l = SKA.reihe().filter(s => s.bereich === id);
    $('#msDetail').innerHTML = `<div class="ms-titel"><h1>${esc(b.name)}</h1><span class="ms-leise">${esc(b.satz)}</span></div>
      <div class="ms-zeile"><button class="ms-lnk" data-ansicht="bereiche"><svg viewBox="0 0 24 24" style="transform:scaleX(-1)"><path d="M5 12h14m-6-6 6 6-6 6"/></svg><span>All areas</span></button>${b.pdf ? `<a class="ms-lnk" href="${esc(pdfWeg(b))}" target="_blank" rel="noopener"><span>Print file as printed until now</span>${PFEIL}</a>` : ''}</div>
      <p class="ms-leise sk-format">${b.eigen ? esc(b.satz) : `${esc(b.format)} · ${esc(b.wozu)}`}</p>
      <div class="ms-raster">${l.map((d, i) => karte(d, i)).join('')}${neuKarte(l.length, id)}</div>`;
  }
  function zeichneGalerie() {
    const l = SKA.reihe(), g = st().galerie;
    $('#galerieSatz').textContent = `${l.length} stickers. Favourites stand in front, less important ones at the back. Tap the star or the arrow on a sticker.`;
    /* Robert 05.12.2026: «die Bereiche auch mal so ein bisschen Atelier und eine bessere, übersichtlichere Auswahlleiste». Statt 14 Pillen in drei Reihen
       ein Raster aus kleinen Ateliers: All, Favourites und jeder Bereich mit seinen Stickern, vollem Namen und Anzahl. */
    const favL = l.filter(d => g.fav.includes(d.id));
    $('#galerieFilter').innerHTML = ateliers([{ id: 'alle', name: 'All', l, zahl: l.length, foto: 'b24' }, { id: 'fav', name: 'Favourites', l: favL, foto: 'b08' },
      ...BEREICHE.map(b => ({ id: b.id, name: b.name, l: l.filter(d => d.bereich === b.id) }))], filter, 'filter', 38);
    /* sticker-F34 / F67 (Prüfung 07.12.2026): die Galerie trägt immer alle Karten des gewählten Ateliers; die Suche blendet nur aus (sucheSetzen), statt bei
       jedem Buchstaben alle Karten neu zu bauen. GAL merkt, was gezeichnet ist (Teil-Tausch nach dem Editor, sticker-F09 / F33). */
    const sicht = l.filter(d => filter === 'alle' || (filter === 'fav' ? g.fav.includes(d.id) : d.bereich === filter));
    $('#galerie').innerHTML = sicht.map((d, i) => karte(d, i)).join('') + neuKarte(sicht.length, BEREICHE.some(b => b.id === filter) ? filter : '');
    GAL = { filter, stand: (SKA.A || {}).stand, ber: BEREICHE.length, objs: new Map(sicht.map(d => [d.id, d])), fav: g.fav.join(','), hinten: g.hinten.join(',') };
    sucheSetzen();
  }
  let GAL = null;
  function sucheSetzen() {
    const q = ($('#startSuche').value || '').trim().toLowerCase(), gal = $('#galerie'), m = new Map(st().sticker.map(d => [d.id, d]));
    let da = 0;
    gal.querySelectorAll(':scope > [data-doc]').forEach(k => { const d = m.get(k.dataset.doc), weg = !!q && !(d && suchText(d).includes(q)); if (k.classList.contains('sk-such-weg') !== weg) k.classList.toggle('sk-such-weg', weg); if (!weg) da++; });
    const n = gal.querySelector(':scope > .sk-neu'); if (n && n.classList.contains('sk-such-weg') !== !!q) n.classList.toggle('sk-such-weg', !!q);
    $('#startNichts').hidden = !!da || !q;
    if (window.SKReihen) SKReihen.suche();
  }
  /* sticker-F09 / F33 (Prüfung 07.12.2026, sticker-040, alle-066): zurück aus dem Editor wurde die ganze Galerie mit allen Karten neu gebaut; ihre Höhe änderte sich
     und die Liste stand 400 bis 500 px an anderer Stelle. Sind dieselben Sticker da (gleiches Atelier, gleicher Stand des Hauses), werden nur die geänderten
     Karten ersetzt; Reihenfolge und Lage bleiben. Die neue Reihenfolge (zuletzt geändert vorn) gilt beim nächsten Öffnen der Ansicht. */
  function galerieTeilweise() {
    if (!GAL || GAL.filter !== filter || GAL.stand !== (SKA.A || {}).stand || GAL.ber !== BEREICHE.length) return false;
    const g = st().galerie, l = st().sticker.filter(d => filter === 'alle' || (filter === 'fav' ? g.fav.includes(d.id) : d.bereich === filter));
    if (l.length !== GAL.objs.size || l.some(d => !GAL.objs.has(d.id))) return false;
    if (filter === 'fav' && g.fav.join(',') !== GAL.fav) return false;
    const gal = $('#galerie');
    l.forEach(d => {
      if (GAL.objs.get(d.id) === d) return;
      const k = gal.querySelector(`:scope > [data-doc="${CSS.escape(d.id)}"]`); if (!k) return;
      const i = +(k.style.getPropertyValue('--i') || 0), t = document.createElement('div'); t.innerHTML = karte(d, i);
      const n = t.firstElementChild; k.replaceWith(n); GAL.objs.set(d.id, d);
    });
    GAL.fav = g.fav.join(','); GAL.hinten = g.hinten.join(',');
    reihenAlt.add('galerie'); sucheSetzen(); return true;
  }
  const reihenAlt = new Set();
  /* sticker-F35 / F67: Stern und «nach hinten» setzen die Karte an Ort und Stelle um (vorher: alle Ansichten verworfen, die laufende neu gebaut) */
  function sternSetzen(id) {
    const g = st().galerie, fav = g.fav.includes(id), hi = g.hinten.includes(id);
    document.querySelectorAll(`[data-doc="${CSS.escape(id)}"]`).forEach(k => {
      k.classList.toggle('sk-fav', fav); k.classList.toggle('sk-hinten', hi);
      const bf = k.querySelector('[data-akt="fav"]'), bh = k.querySelector('[data-akt="hinten"]');
      if (bf) { bf.classList.toggle('an', fav); const t = fav ? 'Not a favourite' : 'Favourite: to the front'; bf.title = t; bf.setAttribute('aria-label', t); }
      if (bh) { bh.classList.toggle('an', hi); const t = hi ? 'Back to normal' : 'Less important: to the back'; bh.title = t; bh.setAttribute('aria-label', t); }
      const bu = k.querySelector('.stueck__buehne'), s = bu && bu.querySelector('.sk-stern');
      if (fav && bu && !s) bu.insertAdjacentHTML('beforeend', `<span class="sk-stern" title="Favourite">${IA.fav}</span>`); else if (!fav && s) s.remove();
    });
    Object.keys(GEZ).forEach(k => { if (k !== ansicht) delete GEZ[k]; });
    if (ansicht === 'galerie' && GAL && filter !== 'fav') { GAL.fav = g.fav.join(','); GAL.hinten = g.hinten.join(','); GEZ.galerie = datenStand('galerie'); reihenAlt.add('galerie'); return; }
    if (ansicht !== 'galerie' && ansicht !== 'start') { GEZ[ansicht] = datenStand(ansicht); reihenAlt.add(ansicht); return; }
    neuZeichnen();
  }
  const suchText = d => [d.name, bereichName(d.bereich), ...(d.ebenen || []).map(e => e.text || e.name || '')].join(' ').toLowerCase();
  async function zeichneDruck() {
    const live = SKA.veroeffentlicht();
    let dl, ladeFehler = false;
    try { dl = await SKA.druckListe(); } catch (e) { ladeFehler = true; }
    const idx = new Map((dl?.sticker || []).map(x => [x.id, x]));
    const mit = live.filter(s => idx.has(s.id));
    const arbeit = st().sticker, geaendert = id => { const a = arbeit.find(x => x.id === id), l = live.find(x => x.id === id); return !a || !SKA.gleich(a, l); };
    $('#druckListe').innerHTML = (mit.length ? `<div class="ms-zeile"><h2>Published from the Sticker editor</h2><span class="ms-leise">${mit.length} print files</span></div>
      <div class="sk-druckliste">${mit.map((s, i) => `<div class="sk-druck" style="--i:${Math.min(i, 8)}">${mini(s, 64, 'd' + i)}<span><b>${esc(s.name)}</b><small>${esc(bereichName(s.bereich))} · ${Math.round(s.form.b)}${s.form.art === 'kreis' ? ' mm' : ' × ' + Math.round(s.form.h) + ' mm'} + 3 mm Beschnitt${geaendert(s.id) ? ' · <em>Seit der Veröffentlichung geändert</em>' : ''}</small></span><a class="sk-l-kn sk-l-kn--leicht" href="/tide-werkbank/werkzeuge/drucksachen/sticker/editor/${esc(idx.get(s.id).pdf)}" download="${esc(SKDruck.dateiname(s))}.pdf">Download PDF</a></div>`).join('')}</div>`
      : ladeFehler ? '<p class="ms-leise sk-leerhinweis">Die Liste der Druckdateien konnte nicht geladen werden. Öffnen Sie die Ansicht erneut.</p>'
        : `<p class="ms-leise sk-leerhinweis">Nothing is published from the Sticker editor yet. After «Publish», every sticker is here as a PDF for the printer. Until then, these are the print files of the house:</p>`)
      + `<div class="ms-zeile"><h2>Print files of the house until now</h2></div><div class="sk-druckliste">${BEREICHE.filter(b => b.pdf).map((b, i) => { const s = arbeit.find(x => x.bereich === b.id); return `<div class="sk-druck" style="--i:${Math.min(i, 8)}">${s ? mini(s, 64, 'dh' + i) : ''}<span><b>${esc(b.name)}</b><small>${esc(b.format)}</small></span><a class="sk-l-kn sk-l-kn--leicht" href="${esc(pdfWeg(b))}" download>Download PDF</a></div>`; }).join('')}</div>`;
    $('#druckZahl').textContent = mit.length;
  }
  async function zeichneElemente(ziel, klein) {
    /* KINILAW 11.12.2026: das Muster K (muster-k, Fundus) steht in «Markenelemente» zum Ansehen. Es ist mit SVG-Mustern (pattern) gebaut, die der Druck (PDF)
       nicht kennt; darum kommt es nicht auf einen Sticker und steht nicht in der Auswahl im Editor. */
    /* TIDE 13.12.2026: Muster des Markenbuchs sind die Tapeten, die Linie mit der Welle und die Wellenlinien der Zentrale. Sie sind ohne SVG-Muster (pattern) gebaut
       und gehen ins PDF; darum lassen sie sich wie bei The Cat & Gun auf einen Sticker setzen. */
    const MUSTER = /^(muster|tapete|linie|wellenlinien)/;
    const l = Fundus.elemente({}).filter(e => e.art === 'zeichen' || MUSTER.test(e.id));   // wie The Cat & Gun (Zeichen und der Ball): in der Ansicht und im Editor dieselbe Liste
    const nurAnsehen = e => /^muster/.test(e.id);
    const svgs = await Promise.all(l.map(e => Fundus.element(e.id).catch(() => '')));
    const alle = st().sticker;
    ziel.innerHTML = l.map((e, i) => {
      const wo = SK.woSchon('el:' + e.id, alle), s = `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgs[i])}#zeichen.svg">`;   /* KINILAW: «#zeichen.svg» weist das Bild als Zeichen (SVG) aus; oberflaeche_pruefen.js Punkt 43 nimmt sonst das App-Logo (Fläche Tablea) in der verborgenen Ansicht für eine leere Aufnahme */
      return `<button class="${klein ? 'sk-element' : 'stueck stueck--vorlage sk-karte'}"${nurAnsehen(e) ? ' aria-disabled="true"' : ` data-element="${esc(e.id)}"`} style="--i:${Math.min(i, 8)}">${klein ? `<span class="sk-element__bild">${s}</span><b>${esc(e.name)}</b><small>${wo.length ? 'on ' + wo.length + ' sticker' + (wo.length > 1 ? 's' : '') : 'not used yet'}</small>`
        : `<span class="stueck__buehne" style="height:150px"><span class="stueck__satz"><span class="sk-mini sk-mini--el">${s}</span></span></span><b class="zl__name">${esc(e.name)}</b><em class="stueck__format">${nurAnsehen(e) ? 'Pattern from the brand book. It does not go on a sticker.' : wo.length ? 'Already on ' + wo.slice(0, 2).map(x => esc(x.name)).join(', ') + (wo.length > 2 ? ' and ' + (wo.length - 2) + ' more' : '') : 'Not on a sticker yet'}</em>`}</button>`;
    }).join('') + (klein || l.some(e => MUSTER.test(e.id)) ? '' : `<p class="ms-leise sk-leerhinweis">Patterns are not in the brand book yet. When they are added there, they appear here.</p>`);
    $('#elementZahl').textContent = l.length;
  }
  function farbFeld(f) { return `<button class="sk-farbfeld" data-kopier="${esc(f.wert)}" title="${esc(String(f.wert).toUpperCase())} kopieren"><span style="background:${esc(f.wert)}"></span><b>${esc(f.name)}</b><small>${esc(String(f.wert).toUpperCase())}</small></button>`; }
  async function farbeKopieren(knopf) {
    const wert = knopf.dataset.kopier;
    let kopiert = false;
    try {
      await navigator.clipboard.writeText(wert);
      kopiert = true;
    } catch (e) {
      const fokus = document.activeElement;
      const feld = document.createElement('textarea');
      feld.value = wert;
      feld.readOnly = true;
      feld.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(feld);
      feld.select();
      try { kopiert = document.execCommand('copy'); }
      catch (e) { /* Der Browser lässt Kopieren nicht zu. */ }
      finally { feld.remove(); fokus?.focus({ preventScroll: true }); }
    }
    if (kopiert) SKEditor.melde('Colour value copied: ' + wert.toUpperCase());
    else SKEditor.melde('Could not copy the colour value. Copy it by hand: ' + wert.toUpperCase(), { fehler: true });
  }
  function zeichneFarben(ziel, kurz) {
    const w = Fundus.welten().filter(x => kurz ? x.id !== 'website' : true);
    ziel.innerHTML = w.map(x => `<div class="sk-welt"><h3>${esc(x.name)}</h3>${kurz ? '' : `<p class="ms-leise">${esc(x.satz || '')}</p>`}<div class="sk-farbfelder">${Fundus.farben({ welt: x.id }).map(farbFeld).join('')}</div></div>`).join('')
      + (kurz ? '' : `<div class="sk-welt"><h3>Fonts</h3><div class="sk-schriftproben">${Fundus.schriften().map(s => `<div class="sk-probe"><span style="font-family:'${esc(s.familie || s.name)}'">${esc(s.probe || 'TIDE')}</span><small>${esc(s.name)} · ${esc(s.wo || '')}</small></div>`).join('')}</div>
        <p class="ms-leise">Farben und Schriften ändern Sie in <a href="${esc((window.WO_HAUS && WO_HAUS.wege.markeneditor) || '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/')}" target="_blank" rel="noopener">«Ihr Markenbuch»</a>. Die Sticker übernehmen die Änderungen.</p></div>`);
  }
  /* Atelier-Kacheln für jede Bereichswahl (New sticker, All stickers): Tisch mit bis zu drei Stickern, voller Name, Anzahl; gewählt = Goldkante und Haken.
     Raster aus 12 Teilen, 4 / 3 / 2 je Reihe, die letzte Reihe teilt sich die volle Breite. Leere Wahl: Foto des Hauses. */
  function ateliers(liste, aktiv, attr, gr) {
    const n = liste.length, teil = (i, c) => { const r = n % c; return r && i >= n - r ? 12 / r : 12 / c; }, LAGE = ['-7deg', '4deg', '-2deg'];
    return liste.map((b, i) => {
      const l = b.l || [];
      const tisch = l.length ? l.slice(0, 3).map((s, j) => `<span class="sk-atelier__st" style="--r:${LAGE[j]}">${mini(s, gr || 58, attr + i + '-' + j)}</span>`).join('') : `<span class="sk-atelier__foto" style="background-image:url('${foto(b.foto || BFOTO[b.id] || 'b24')}')"></span>`;
      const z = b.zahl != null ? b.zahl : l.length;
      return `<button type="button" class="sk-atelier${b.id === aktiv ? ' an' : ''}" data-${attr}="${esc(b.id)}" aria-pressed="${b.id === aktiv}" title="${esc(b.name)}" style="--s4:${teil(i, 4)};--s3:${teil(i, 3)};--s2:${teil(i, 2)};--i:${Math.min(i, 8)}">
        <span class="sk-atelier__tisch">${tisch}</span><span class="sk-atelier__txt"><b>${esc(b.name)}</b><small>${z === 1 ? 'One sticker' : z ? z + ' stickers' : 'No sticker yet'}</small></span>
        <i class="sk-atelier__haken" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg></i></button>`;
    }).join('');
  }
  function zeichneNeu() {
    const b0 = gewaehlterBereich();
    /* Robert 05.12.2026: «Können wir da bitte irgendwie so mit Miniaturstickern … arbeiten? So Mini-Atelier-Ansichten …, dass man das besser … visuell … trennen
       kann». Jeder Bereich ist eine kleine Kachel: Tisch mit bis zu drei Stickern des Bereichs, darunter Name und Anzahl; der gewählte golden gerahmt.
       Raster aus 12 Teilen: 4 je Reihe (ab 1280 px), 3 (bis 1279 px), 2 (Handy); die letzte Reihe teilt sich die volle Breite, nie eine halb leere Reihe. */
    $('#neuAteliers').innerHTML = `<div class="sk-ateliers__kopf"><span class="sk-chips-titel">Area of the new sticker</span></div>` + ateliers(BEREICHE.map(b => ({ id: b.id, name: b.name, l: st().sticker.filter(s => s.bereich === b.id) })), b0, 'neubereich');
    $('#arten').innerHTML = Object.entries(SK.FORMEN).map(([k, F], i) => { const d = SK.vorlage(k, { titel: 'Ihre Wörter', zeile: k === 'streifen' ? '' : 'Övelgönne · Hamburg' }); return `<button class="stueck stueck--vorlage sk-karte" data-form="${k}" style="--i:${i}"><span class="stueck__buehne" style="height:160px"><span class="stueck__satz">${mini(d, 124, 'n' + k)}</span></span><b class="zl__name">${esc(F.name)}</b><em class="stueck__format">${F.b}${k === 'kreis' ? ' mm' : ' × ' + F.h + ' mm'}</em><small class="stueck__satztext stueck__nimm">Start</small></button>`; }).join('');
    const haus = st().sticker.filter(s => s.herkunft === 'haus' && (!neuBereich || s.bereich === neuBereich));
    $('#neuVorlagen').innerHTML = haus.map((d, i) => `<button class="stueck stueck--vorlage sk-karte" data-vorlage="${esc(d.id)}" style="--i:${Math.min(i, 8)}"><span class="stueck__buehne" style="height:150px"><span class="stueck__satz">${mini(d, 112, 'nv' + i)}</span></span><b class="zl__name">${esc(d.name)}</b><em class="stueck__format">${esc(bereichName(d.bereich))}</em><small class="stueck__satztext stueck__nimm">Copy and change</small></button>`).join('');
  }
  /* Reiter im Editor: Vorlagen und Elemente */
  function zeichneVorlagenTab() {
    const sel = $('#vorlageBereich'), b0 = sel.dataset.gewaehlt ? sel.value : (sel.value || (SKEditor.doc() && SKEditor.doc().bereich) || '');   // Abnahme 28.11.2026: «All areas» bleibt gewählt (sprang auf den Bereich des Stickers zurück)
    sel.innerHTML = `<option value="">All areas</option>` + BEREICHE.map(b => `<option value="${esc(b.id)}" ${b.id === b0 ? 'selected' : ''}>${esc(b.name)}</option>`).join('');
    const haus = st().sticker.filter(s => s.herkunft === 'haus' && (!b0 || s.bereich === b0));
    $('#vorlagen').innerHTML = Object.entries(SK.FORMEN).map(([k, F]) => `<button class="sk-vorlage" data-form="${k}">${mini(SK.vorlage(k, { titel: 'Wörter', zeile: '' }), 70, 'tv' + k)}<span><b>${esc(F.name)}</b><small>Empty, ${F.b}${k === 'kreis' ? ' mm' : ' × ' + F.h + ' mm'}</small></span></button>`).join('')
      + haus.map((d, i) => `<button class="sk-vorlage" data-vorlage="${esc(d.id)}">${mini(d, 70, 'th' + i)}<span><b>${esc(d.name)}</b><small>${esc(bereichName(d.bereich))}</small></span></button>`).join('');
  }
  function zeichneElementeTab() { zeichneElemente($('#elemente'), true); zeichneFarben($('#elementeFarben'), true); }

  /* ---------- Neu anlegen ---------- */
  function anlegen(d, hinweis) {
    SKA.aendere(a => { a.sticker.unshift(d); });
    zu(); SKEditor.oeffne(d.id); SKEditor.zeigeTab('einfach');
    const m = SKEditor.motivHinweis(d);
    if (hinweis || m) SKEditor.melde(hinweis || 'Some parts of this sticker are already on other stickers. The list «Also on other stickers» on the left shows where.', { ms: 9000 });
  }
  /* Neue Sticker bekommen eindeutige Namen (sonst nennt die Motiv-Meldung «New round sticker, New round sticker, …») */
  function neuerName(grund) { const da = new Set(st().sticker.map(s => s.name)); if (!da.has(grund)) return grund; let i = 2; while (da.has(grund + ' ' + i)) i++; return grund + ' ' + i; }
  function neuAusForm(k, bereich) { const d = SK.vorlage(k, { bereich: bereich || gewaehlterBereich(), titel: '', zeile: '', name: neuerName('Neuer Sticker · ' + SK.FORMEN[k].de) }); anlegen(d); setTimeout(() => { const t = document.querySelector('[data-schnelltext]'); if (t) t.focus(); }, 80); }
  function neuAusVorlage(id, bereich) {
    const v = st().sticker.find(s => s.id === id); if (!v) return;
    const d = SKA.kopie(v); d.id = SK.neueId('s'); d.name = neuerName(v.name + ' (neu)'); d.herkunft = 'neu'; d.geaendert = Date.now(); delete d.vorbild; if (bereich) d.bereich = bereich;
    d.ebenen.forEach(e => e.id = SK.neueId());
    const wo = [v, ...SK.woSchon([...SK.motive(v)][0] || '', st().sticker, v.id)].filter(Boolean);
    anlegen(d, `Started from «${v.name}». Its words and signs are already on ${wo.length} sticker${wo.length > 1 ? 's' : ''}: change them so motifs do not repeat too often.`);
  }
  function kopieAnlegen(id) { const v = st().sticker.find(s => s.id === id); if (!v) return; const d = SKA.kopie(v); d.id = SK.neueId('s'); d.name = neuerName(v.name + ' (Kopie)');   /* KINILAW: Name ist Daten, darum deutsch */ d.herkunft = v.herkunft === 'haus' ? 'kopie' : v.herkunft; d.geaendert = Date.now(); d.ebenen.forEach(e => e.id = SK.neueId()); SKA.aendere(a => { const i = a.sticker.findIndex(s => s.id === id); a.sticker.splice(i + 1, 0, d); }); SKEditor.melde(`Copy made: «${d.name}». Save to keep it.`); neuZeichnen(); }
  /* Auswahl zum Herunterladen: kleine Tafel unter dem Knopf, schliesst bei Klick daneben, Esc oder Scrollen */
  function ladeWahlZu() { const m = document.getElementById('skLadeWahl'); if (m) m.remove(); document.removeEventListener('click', ladeWahlDaneben, true); document.removeEventListener('keydown', ladeWahlEsc, true); }
  function ladeWahlDaneben(e) { if (!e.target.closest('#skLadeWahl') && !e.target.closest('[data-akt="laden"]')) ladeWahlZu(); }
  function ladeWahlEsc(e) { if (e.key === 'Escape') { e.stopPropagation(); ladeWahlZu(); } }
  function ladeWahl(id, knopf) {
    const offen = document.getElementById('skLadeWahl'); if (offen) { const gleich = offen.dataset.doc === id; ladeWahlZu(); if (gleich) return; }
    /* sticker-F04 (Prüfung 07.12.2026): vorher wurde der erste Knopf mit dieser Kennung im Dokument genommen, oft eine Karte in einer verborgenen, vorgebauten
       Ansicht (Lage 0, 0); das Menü stand oben links. Jetzt der angeklickte Knopf, sonst der sichtbare. */
    const k = (knopf && knopf.getClientRects().length ? knopf : null) || [...document.querySelectorAll(`[data-doc="${CSS.escape(id)}"] [data-akt="laden"]`)].find(x => x.getClientRects().length); if (!k) return;
    const r = k.getBoundingClientRect(), m = document.createElement('div');
    m.id = 'skLadeWahl'; m.className = 'sk-ladewahl'; m.dataset.doc = id; m.setAttribute('role', 'menu');
    m.innerHTML = `<button type="button" role="menuitem" data-laden="png"><b>Image (PNG)</b><small>For a post, a message or the screen</small></button><button type="button" role="menuitem" data-laden="pdf"><b>PDF for the printer</b><small>3 mm bleed, cut line, fonts inside</small></button>`;
    document.body.appendChild(m);
    const w = m.offsetWidth, x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    m.style.left = x + 'px'; m.style.top = (r.bottom + 8) + 'px';
    m.addEventListener('click', e => { const b = e.target.closest('[data-laden]'); if (!b) return; e.stopPropagation(); ladeWahlZu(); galerieAktion(b.dataset.laden, id); });
    setTimeout(() => { document.addEventListener('click', ladeWahlDaneben, true); document.addEventListener('keydown', ladeWahlEsc, true); }, 0);
    const h = $('#start .ms-haupt'); if (h) h.addEventListener('scroll', ladeWahlZu, { once: true, passive: true }); addEventListener('scroll', ladeWahlZu, { once: true, passive: true });
    m.querySelector('button').focus({ preventScroll: true });
  }
  function galerieAktion(akt, id, knopf) {
    if (akt === 'fav' || akt === 'hinten') {
      SKA.aendere(a => { const g = a.galerie = a.galerie || { fav: [], hinten: [] }, l = g[akt], an = l.includes(id); g.fav = g.fav.filter(x => x !== id); g.hinten = g.hinten.filter(x => x !== id); if (!an) g[akt].unshift(id); });
      sternSetzen(id); return;
    }
    if (akt === 'kopie') return kopieAnlegen(id);
    if (akt === 'loeschen') return SKEditor.loeschen(id).then(() => neuZeichnen());
    if (akt === 'laden') return ladeWahl(id, knopf);
    if (akt === 'png' || akt === 'pdf') {
      const d = st().sticker.find(s => s.id === id); if (!d) return;
      if (akt === 'pdf') SKEditor.melde('The PDF is being made …', { ms: 20000 });
      SKDruck[akt](d).then(b => {
        SKDruck.herunterladen(akt === 'pdf' ? new Blob([b], { type: 'application/pdf' }) : b, SKDruck.dateiname(d) + '.' + akt);
        SKEditor.melde(akt === 'pdf' ? 'PDF saved: 3 mm bleed, cut line, fonts embedded.' : 'Image saved as PNG.');
      }, e => {
        SKEditor.melde(e instanceof SKDruck.FotoFehler ? SKDruck.fotoFehlerText(e) : 'Die Datei konnte nicht erstellt werden. Öffnen Sie die Druckprüfung.', { fehler: true });
      });
    }
  }

  /* ---------- Wechsel, Suche ---------- */
  /* Alter Schieber unter den Reitern: unter den Goldreitern unsichtbar (neu.css), maß aber bei jedem Wechsel die Seite neu aus. Gold kommt nur noch aus goldtropfen.js (EINBAU.md «Was weg muss»). */
  function gleite() { if ($('#msNav').classList.contains('nl-tabs')) return; const nav = $('#msNav'), an = nav.querySelector('button.an'), g = nav.querySelector('.ms-gleiter'); if (!an) { g.style.opacity = 0; return; } g.style.opacity = 1; g.style.height = an.offsetHeight + 'px'; g.style.transform = `translateY(${an.offsetTop}px)`; }
  /* Kategoriewechsel flüssig (Robert 05.12.2026: «viel zu wackelig … viel zu hakelig alles, wenn ich zwischen den Kategorien wechsle»): Eine Ansicht, die schon
     gezeichnet ist und deren Daten sich nicht geändert haben, wird nicht neu aufgebaut (vorher bei jedem Klick: bis 250 ms Stillstand, alle Bilder neu).
     Kurz nach dem Start werden alle Ansichten einmal im Voraus gezeichnet, je eine pro Schritt, damit auch der erste Besuch nichts aufbauen muss. */
  const GEZ = {};
  function datenStand(a) { const A = SKA.A || {}; return [A.arbeit, A.arbeit && A.arbeit.geaendert, A.stand, BEREICHE.length, filter, neuBereich, ($('#startSuche') || {}).value || '', a === 'detail' ? detailVon : '', a === 'start' ? SK.hamburgStunde() : 0]; }
  function schonGezeichnetOhneSuche(a) { const s = datenStand(a), g = GEZ[a]; return !!g && g.length === s.length && g.every((x, i) => i === 6 || x === s[i]); }
  function schonGezeichnet(a) { const s = datenStand(a), g = GEZ[a]; return !!g && g.length === s.length && g.every((x, i) => x === s[i]); }
  function zeichneAnsicht(a) {
    GEZ[a] = datenStand(a); reihenAlt.delete(a);
    if (a === 'start') zeichneStart(); if (a === 'bereiche') zeichneBereiche(); if (a === 'detail') zeichneDetail(detailVon); if (a === 'galerie') zeichneGalerie();
    if (a === 'druck') zeichneDruck(); if (a === 'elemente') zeichneElemente($('#elementRaster')); if (a === 'farben') zeichneFarben($('#farbSeite')); if (a === 'neu') zeichneNeu();
  }
  /* sticker-F66 / F40 (Prüfung 07.12.2026): das Vorbauen der sieben Ansichten lief im Abstand von 120 ms, auch während Julie das erste Mal scrollte (das Scrollen
     stockte). Jetzt nur in Ruhe: wird gescrollt, getippt oder geklickt, wartet der nächste Schritt, bis 400 ms nichts passiert ist; je Schritt eine Ansicht. */
  let unruhe = 0; const unruhig = () => { unruhe = performance.now(); };
  ['scroll', 'wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, unruhig, { capture: true, passive: true }));
  function vorausZeichnen() {
    const rest = ['galerie', 'bereiche', 'neu', 'druck', 'elemente', 'farben', 'start'];
    const weiter = () => {
      if (!rest.length) return fotosVorher();
      const still = performance.now() - unruhe; if (still < 400) return setTimeout(weiter, 420 - still);
      const a = rest.shift(); try { if (a !== ansicht && !schonGezeichnet(a)) zeichneAnsicht(a); } catch (e) { } setTimeout(weiter, 200);
    };
    setTimeout(weiter, 1400);
  }
  /* Fotos der Hero-Flächen aller Ansichten im Voraus entschlüsseln: sonst entschlüsselt Safari das Foto (decoding=sync) erst beim Wechsel, mitten im Gold */
  function fotosVorher() { $$('#startWahl img').forEach(i => { if (i.decode) i.decode().catch(() => { }); }); }
  /* Kachelwechsel ohne Springen (Robert 06.12.2026 in Safari: «… dann werde ich wieder hochgedrückt»): Ist die neue Ansicht lang genug, bleibt die Fläche, wo sie ist.
     06.12.2026 (Oberchat, LEISTE-FEST.md «Keine leeren Balken»): Das Polster unten ist weg, es liess bei kurzen Ansichten einen leeren Streifen stehen. Die
     Seitenleiste steht jetzt fest und bewegt sich beim Klick nicht; ist die neue Ansicht kürzer als die Stelle, an der man steht, beginnt sie oben
     («Rechts darf die neue Ansicht von oben beginnen»). */
  function bleibStehen(fl, y0) {
    if (!fl) return; const wahl = $('#startWahl'); if (wahl && wahl.style.paddingBottom) wahl.style.paddingBottom = '';
    const ziel = y0 + fl.clientHeight > fl.scrollHeight ? 0 : y0;
    if (Math.abs(fl.scrollTop - ziel) > 0.5) fl.scrollTop = ziel;
  }
  /* Klick auf eine Kachel oder einen Eintrag der Seitenleiste (Robert 06.12.2026: «die ganzen Buttons und alles reagiert auch super langsam»): Kachel und Gold
     stehen im nächsten Bild (unter 100 ms, ohne auf Bilder zu warten), die neue Ansicht wird im Bild danach getauscht. Schnelles Klicken: der letzte Klick gilt. */
  /* 60 Bilder je Sekunde (Oberchat 06.12.2026, FLUESSIG.md Punkt 1 und 2): Die alte Ansicht blendet in 160 ms aus. In dieser Zeit bereitet karten.js die neue
     unsichtbar vor (Teil für Teil, je Bild ein kleines Stück, dann die Karten im ersten Bild), damit kein Bild die ganze Ansicht auf einmal rechnen muss.
     Danach wird getauscht und die neue Ansicht kommt mit ihren Auftritten. Ein Unterpunkt der Seitenleiste öffnet die neue Ansicht oben (Sprung im Moment
     zwischen Ausblenden und Einkommen, man sieht ihn nicht); Kacheln und Links im Inhalt bleiben, wo man steht. */
  let weichNr = 0, bereit = null;
  /* Das neue Foto blendet über dem alten ein (kein dunkles Loch, FLUESSIG.md): der Fotokasten der neuen Kopfkarte trägt das alte Foto als Grund, bis das neue ganz da ist */
  function fotoUnter(alt, neu) {
    const ai = alt.querySelector(':scope > .nl-held > .nl-hfoto img'), nf = neu.querySelector(':scope > .nl-held > .nl-hfoto'); if (!ai || !nf) return;
    const nr = (nf.__skFoto || 0) + 1; nf.__skFoto = nr; neu.setAttribute('data-sk-weich', '');
    nf.style.background = 'center / cover no-repeat url("' + (ai.currentSrc || ai.src) + '")';
    setTimeout(() => { if (nf.__skFoto === nr) nf.style.background = ''; }, 2400);   // Foto-Auftritt 1,8 s ab dem Tausch
  }
  function bereitWeg(ziel) {
    if (!bereit) return; const b = bereit; bereit = null;
    if (b.neu !== $(ANSICHTEN[ziel])) { b.neu.removeAttribute('data-sk-bereit'); if (b.neu !== $(ANSICHTEN[ansicht])) b.neu.hidden = true; }
    if (ziel === ansicht) { b.alt.removeAttribute('data-sk-raus'); $('#startWahl').removeAttribute('data-sk-wechselt'); }
  }
  function waehleWeich(a, offen, oben) {
    const nr = ++weichNr, ziel = a === 'detail' ? 'bereiche' : a;
    if (!$('#start').hidden) $$('.ms-nav [data-ansicht]').forEach(b => b.classList.toggle('an', b.dataset.ansicht === ziel));
    bereitWeg(a);
    if (offen || $('#start').hidden || !window.SKKarten || !ANSICHTEN[a] || a === ansicht || a === 'detail') {
      requestAnimationFrame(() => setTimeout(() => { if (nr === weichNr) (offen ? zeige(a) : waehleAnsicht(a, undefined, oben)); }, 0));
      return;
    }
    leisteZu();
    const alt = $(ANSICHTEN[ansicht]), neu = $(ANSICHTEN[a]), fl = $('#start .ms-haupt'), t0 = performance.now();
    requestAnimationFrame(() => {   // Bild 1: Gold fliegt (goldtropfen.js), die alte Ansicht beginnt auszublenden
      if (nr !== weichNr) return;
      alt.setAttribute('data-sk-raus', ''); $('#startWahl').setAttribute('data-sk-wechselt', ''); bereit = { alt, neu }; fotoUnter(alt, neu);
      const H = document.documentElement, erst = SKStart.bereit && H.classList.contains('sk-ruhig');
      if (erst) requestAnimationFrame(() => { if (nr === weichNr) H.classList.remove('sk-ruhig'); });   // Bild 2 beim ersten Wechsel: Ankunftsruhe aufheben (eigenes Bild)
      const los = () => requestAnimationFrame(() => {   // danach: die neue Ansicht wird vorbereitet
        if (nr !== weichNr) return;
        auffrischen(); if (!schonGezeichnet(a)) zeichneAnsicht(a);
        const y0 = fl ? fl.scrollTop : 0;
        SKKarten.bereite(neu, alt, fl, oben ? 0 : y0, () => setTimeout(() => requestAnimationFrame(() => { if (nr === weichNr) { bereit = null; waehleAnsicht(a, undefined, oben, true); } }), Math.max(0, 150 - (performance.now() - t0))));   // Tausch am Anfang eines Bildes
      });
      if (erst) requestAnimationFrame(los); else los();
    });
  }
  function waehleAnsicht(a, arg, oben, weich) {
    auffrischen();
    if (!ANSICHTEN[a]) a = 'start';
    const fl = $('#start .ms-haupt'), y0 = fl ? fl.scrollTop : 0;
    const vorher = ansicht;
    ansicht = a; if (a === 'detail') detailVon = arg || detailVon;
    /* Ansicht wird nicht mehr gemerkt (Robert 05.12.2026: «es verstellt sich immer wieder alles zurück») */
    $$('.ms-nav [data-ansicht]').forEach(b => b.classList.toggle('an', b.dataset.ansicht === (a === 'detail' ? 'bereiche' : a)));
    requestAnimationFrame(gleite);
    Object.entries(ANSICHTEN).forEach(([k, s]) => { const v = $(s); if (v.hidden !== (k !== a)) v.hidden = k !== a; });   // nur die zwei, die sich ändern
    if (!$('#startNichts').hidden) $('#startNichts').hidden = true;
    $$('#startWahl > [data-sk-bereit]').forEach(v => v.removeAttribute('data-sk-bereit'));
    const wegAlt = $$('#startWahl > [data-sk-raus]').filter(v => v !== $(ANSICHTEN[a]));   // ausgeblendet: bleibt noch vier Bilder durchsichtig stehen, dann wird sie abgebaut
    $$('#startWahl > [data-sk-raus]').forEach(v => { if (wegAlt.indexOf(v) < 0) v.removeAttribute('data-sk-raus'); });
    if (wegAlt.length) { let n = 4; const weg = () => { if (--n > 0) return requestAnimationFrame(weg); wegAlt.forEach(v => { if (v.hidden) { v.removeAttribute('data-sk-raus'); if (window.SKKarten) SKKarten.ruhen(v); } }); if (!bereit) $('#startWahl').removeAttribute('data-sk-wechselt'); }; requestAnimationFrame(weg); }
    else $('#startWahl').removeAttribute('data-sk-wechselt');   // vorbereitet und ausgeblendet: jetzt getauscht
    if (vorher !== a && reihenAlt.has(a) && !vonEditor) delete GEZ[a];   // sticker-F35 / F09: neue Reihenfolge beim nächsten Öffnen der Ansicht, nicht beim Zurück aus dem Editor
    if (a === 'galerie' && vonEditor && !schonGezeichnet(a) && galerieTeilweise()) { GEZ.galerie = datenStand('galerie'); if (window.SKFeder) SKFeder.wieder($(ANSICHTEN[a])); if (window.SKAuftritt) SKAuftritt.wieder($(ANSICHTEN[a])); }
    else if (!schonGezeichnet(a)) zeichneAnsicht(a); else if (vorher !== a) { if (window.SKFeder) SKFeder.wieder($(ANSICHTEN[a])); if (window.SKAuftritt) SKAuftritt.wieder($(ANSICHTEN[a])); }   // gezeichnete Ansicht: Auftritt noch einmal
    if (window.SKKarten) SKKarten.wechsel($(ANSICHTEN[a]), fl, y0);   // Karten im Bild sofort wach, der Rest in Päckchen (karten.js, 06.12.2026)
    if (vorher !== a) { if (oben && fl) fl.scrollTo({ top: 0, behavior: 'instant' }); else if (!weich) bleibStehen(fl, y0); else { const w = $('#startWahl'); if (w.style.paddingBottom) w.style.paddingBottom = ''; }   /* weicher Wechsel: die alte Ansicht steht noch im selben Rasterfeld, die Lage bleibt von selbst (kein Messen im Tauschbild) */ if (SKStart.bereit && document.documentElement.classList.contains('sk-ruhig')) document.documentElement.classList.remove('sk-ruhig'); }   // ab dem ersten Wechsel spielen die Auftritte (nur entfernen, wenn gesetzt: sonst meldet jeder Beobachter der Seite eine Änderung)
    leisteZu();
    if (!$('#start').hidden) { const z = { w: a, arg: a === 'detail' ? detailVon : '' }; if (weich && !ausVerlauf) setTimeout(() => merk(z), 0); else merk(z); }
    if (weich) setTimeout(zaehler, 0); else zaehler();   // weicher Wechsel: nach dem Tauschbild
  }
  /* Zahl der Druckdateien im Rand (R06): gleich beim Start und nach jedem Veröffentlichen, nicht erst in der Ansicht */
  async function druckZaehlen() { const live = SKA.veroeffentlicht(); let dl = null; try { dl = await SKA.druckListe(); } catch (e) { } const ids = new Set(((dl && dl.sticker) || []).map(x => x.id)); $('#druckZahl').textContent = live.filter(s => ids.has(s.id)).length; }
  function leisteZu() { const s = $('#start'), b = $('#msBereiche'); if (s.classList.contains('leiste-auf')) s.classList.remove('leiste-auf'); if (b.getAttribute('aria-expanded') !== 'false') b.setAttribute('aria-expanded', 'false'); }   // nur schreiben, was sich ändert (eine gleichbleibende Klasse rechnet sonst die ganze Seite neu)
  function text(el, v) { v = String(v); if (el && el.textContent !== v) el.textContent = v; }
  function zaehler() { text($('#galerieZahl'), st().sticker.length); text($('#bereichZahl'), BEREICHE.length); try { text($('#elementZahl'), Fundus.elemente({}).filter(e => e.art === 'zeichen' || /^(muster|tapete|linie|wellenlinien)/.test(e.id)).length); } catch (e) { } }   // Zahl der Elemente gleich beim Start (Prüfung 22.11.2026, Punkt 3)
  function neuZeichnen() { Object.keys(GEZ).forEach(k => delete GEZ[k]); waehleAnsicht(ansicht, detailVon); }   // ausdrücklich neu zeichnen (Fundus, Bereiche): Merker leeren
  async function bereichAnlegen() {
    const name = await SKEditor.dialog(`<h2>Add an area</h2><p class="leise">The name shows above the area, on the overview and in every list of areas.</p><label class="sk-feld">Name of the area<input id="bNeuName" maxlength="60" placeholder="For example: Christmas"></label>`,
      [{ t: 'Cancel', v: null, abbruch: true }, { t: 'Add', v: () => $('#bNeuName').value, haupt: true }]);
    const n = String(name || '').trim().replace(/\s+/g, ' '); if (!n) return;
    auffrischen();
    if (BEREICHE.some(b => b.name.toLowerCase() === n.toLowerCase())) return SKEditor.melde(`There is already an area called «${n}».`, { fehler: true });
    const id = SK.neueId('b');
    SKA.aendere(a => { a.bereiche = a.bereiche || []; a.bereiche.push({ id, name: n }); });
    auffrischen(); zumBereich(id);
    SKEditor.melde(`Area «${n}» added. Add a sticker to it, then save.`);
  }
  function bereichEntfernen(id) {
    auffrischen(); const b = BEREICHE.find(x => x.id === id && x.eigen); if (!b) return;
    const n = st().sticker.filter(s => s.bereich === id).length;
    if (n) return SKEditor.melde(`«${b.name}» still has ${n === 1 ? 'one sticker' : n + ' stickers'}. Move ${n === 1 ? 'it' : 'them'} to another area first: open the sticker, then Design · Area.`, { ms: 9000 });
    const vorher = (st().bereiche || []).slice(), i = vorher.findIndex(x => x.id === id);
    SKA.aendere(a => { a.bereiche = (a.bereiche || []).filter(x => x.id !== id); });
    if (filter === id) filter = 'alle'; if (neuBereich === id) neuBereich = '';
    neuZeichnen();
    SKEditor.melde(`Area «${b.name}» removed.`, { knoepfe: [{ t: 'Undo', f: () => { SKA.aendere(a => { a.bereiche = a.bereiche || []; if (!a.bereiche.some(x => x.id === id)) a.bereiche.splice(Math.max(0, i), 0, vorher[i]); }); neuZeichnen(); } }] });
  }
  let vonEditor = false, ersteWahl = null, sucheBeimStart = false;
  function zeige(a, arg, y) {
    if (!SKA.A.arbeit) { ersteWahl = [a, arg, y]; return; }
    SKEditor.textFertig && SKEditor.textFertig();
    const s = $('#start'); vonEditor = s.hidden && y != null; s.hidden = false; document.body.classList.add('startoffen');
    if (y != null) { const fl = $('#start .ms-haupt'); if (fl && Math.abs(fl.scrollTop - y) > 0.5) fl.scrollTop = y; }   // zurück aus dem Editor: dieselbe Stelle der Liste (vor dem Wecken der Karten)
    $('#startZu').hidden = $('#startZuFach').hidden = !(SKEditor.doc() && gewaehlt);
    try { waehleAnsicht(a || ansicht, arg); } finally { vonEditor = false; }
    /* sticker-F09: auch die Lage des Fensters zurück (im Editor scrollt das Fenster; am Rechner blieb es verschoben und die Liste stand um so viel höher, am Handy
       scrollt die Übersicht selbst im Fenster) */
    if (y != null) { const wy = herListe && herListe.y === y ? (herListe.wy || 0) : 0; if (Math.abs((scrollY || 0) - wy) > 0.5) scrollTo({ top: wy, behavior: 'instant' }); }
    if (y != null) halte(y);
  }
  /* Nach dem Zeigen setzt WebKit die Karten der Liste neu (Höhen aus content-visibility) und schiebt die Fläche dabei von selbst um 70–110 px (gemessen 06.12.2026,
     ohne Skript). 600 ms lang wird jede Verschiebung, die nicht von Julie kommt, noch vor dem Malen auf dieselbe Stelle zurückgesetzt. */
  function halte(y) {
    const fl = $('#start .ms-haupt'); if (!fl) return;
    const bis = performance.now() + 600, hin = () => { if (Math.abs(fl.scrollTop - y) > 0.5) fl.scrollTop = y; };
    const ende = () => { aus = true; fl.removeEventListener('scroll', zieh); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => fl.removeEventListener(n, ende, true)); removeEventListener('keydown', ende, true); };
    const zieh = () => { if (performance.now() > bis) return ende(); hin(); };
    hin(); requestAnimationFrame(hin);
    /* sticker-F09 (Nachprüfung 08.12.2026): in Chrome ist die Liste beim ersten Setzen noch kürzer (Höhen aus content-visibility), der Wert wird gekappt und es kommt
       kein Scroll-Ereignis mehr; darum noch einige Male nachsetzen, solange Julie nicht selbst scrollt */
    let aus = false; [60, 140, 260, 420, 600].forEach(ms => setTimeout(() => { if (!aus) hin(); }, ms));
    fl.addEventListener('scroll', zieh, { passive: true }); ['wheel', 'touchstart', 'pointerdown'].forEach(n => fl.addEventListener(n, ende, { capture: true, passive: true })); addEventListener('keydown', ende, true);
    setTimeout(ende, 650);
  }
  /* Robert 06.12.2026 (über den Oberchat): «… wie komme ich dann wieder zurück in die Übersicht mit den Stickern?» Beim Öffnen eines Stickers aus einer Liste
     merkt sich das Werkzeug diese Liste und die Stelle darin. Im Editor führt «Back to <Liste>» (leisten.js) mit einem Klick dorthin zurück, der Zurück-Knopf
     des Browsers ebenso; der Unterpunkt der Seitenleiste bleibt markiert (neu.js). Die angefangene Änderung bleibt im Entwurf. */
  let herListe = null;
  /* Robert 06.12.2026 (über den Oberchat, «Es muss überall geprüft sein, dass solche Pfade auch Sinn machen»): Beim Start wird im Hintergrund ein Sticker
     geladen, damit der Editor bereit ist. «Back to the sticker», «Open draft», «Picture» und «Working file» führten dann zu diesem beliebigen Sticker, obwohl
     keiner geöffnet war. Sie gelten nur noch für den Sticker, der zuletzt wirklich offen war (in diesem Besuch oder beim letzten). */
  let gewaehlt = false;
  function zu() { gewaehlt = true; const s0 = $('#start'), warOffen = !s0.hidden; if (!s0.hidden) { const fl = $('#start .ms-haupt'); herListe = { w: ansicht, arg: ansicht === 'detail' ? detailVon : '', y: vorLage ? vorLage.y : fl ? fl.scrollTop : 0, wy: vorLage ? vorLage.wy : scrollY || 0, bereich: ansicht === 'bereiche' && SKEditor.doc() ? SKEditor.doc().bereich : '' }; }   // Areas: der Abschnitt, in dem die Karte stand («Back to Bottle caps»)
    if (SKStart.bereit) document.documentElement.classList.remove('sk-ruhig'); $('#start').hidden = true; document.body.classList.remove('startoffen'); document.documentElement.classList.remove('start-gleich'); merk({ w: 'ed', id: SKEditor.doc() ? SKEditor.doc().id : '' });
    /* sticker-F02 / F03 (Prüfung 07.12.2026): bei 1440 × 900 sah man vom geöffneten Sticker rund 70 px, am Handy nichts, weil die Kopfkarte das erste Bild füllt.
       Aus einer Liste geöffnet, steht der Editor jetzt mit der Reiterreihe (Quick · Design · More tools) oben im Fenster; Sticker und Platten sind im ersten Bild,
       die Kopfkarte liegt darüber und ist mit einem Zug nach oben da. */
    if (warOffen && herListe) {
      const r = document.querySelector('.nl-reiter3');
      if (r && r.getClientRects().length) {
        const abstand = parseFloat(getComputedStyle(r).scrollMarginTop) || 12;
        const y = r.getBoundingClientRect().top + (scrollY || 0) - abstand;
        if (y > 0) { window.SKSelbstGerollt = performance.now() + 400; scrollTo({ top: y, behavior: 'instant' }); }
      }
    }
  }
  /* Robert 05.12.2026 (über den Oberchat): «… wenn man sich durch die Gegend klickt, auch wieder dahin klicken können muss, wo man vorher gekommen ist».
     Jede Ansicht (Übersicht, Areas, All stickers, New, Print files, Brand elements, Colours & fonts, ein Bereich, der Editor) ist ein Schritt im Verlauf
     des Browsers; der Zurück-Knopf führt in die vorherige Ansicht statt aus dem Werkzeug. Die Adresse bleibt, wie sie ist (jeder Besuch beginnt am Anfang). */
  let ausVerlauf = false, stapel = [], tiefe = 0, erster = true;   // Stapel der Ansichten dieses Besuchs (für den Zurück-Knopf unten links, leisten.js)
  function merk(z) {
    if (ausVerlauf) return;
    const alt = history.state, neu = Object.assign({ sk: 1 }, z);
    if (!erster && alt && alt.sk && alt.w === neu.w && (alt.id || '') === (neu.id || '') && (alt.arg || '') === (neu.arg || '')) return;
    try {
      if (erster || !alt || !alt.sk) { neu.n = 0; tiefe = 0; stapel = [neu]; history.replaceState(neu, ''); erster = false; }
      else { neu.n = (alt.n || 0) + 1; tiefe = neu.n; stapel = stapel.slice(0, tiefe); stapel[tiefe] = neu; history.pushState(neu, ''); }
    } catch (e) { }
    dispatchEvent(new Event('sk-verlauf'));
  }
  function vorher() {
    const v = tiefe > 0 ? stapel[tiefe - 1] : null; if (!v) return null;
    const name = v.w === 'ed' ? ((st().sticker.find(s => s.id === v.id) || {}).name || '') : v.w === 'detail' ? bereichName(v.arg) : '';
    return Object.assign({}, v, { name });
  }
  let zurueckGewollt = -1e9;
  addEventListener('popstate', e => {
    const z = e.state; if (!z || !z.sk) return;
    tiefe = z.n || 0; if (!stapel[tiefe]) stapel[tiefe] = z;
    SKEditor.textFertig && SKEditor.textFertig();
    ausVerlauf = true;
    try {
      if (z.w === 'ed') { const d = SKEditor.doc(); if ((d && d.id === z.id) || (z.id && SKEditor.oeffne(z.id))) zu(); else zeige('start'); }
      else { const gewollt = performance.now() - zurueckGewollt < 1500; zurueckGewollt = -1e9; zeige(z.w, z.arg, ($('#start').hidden || gewollt) && gleicheListe(z) ? herListe.y : undefined); }
    } finally { ausVerlauf = false; }
  });
  const gleicheListe = z => !!(herListe && z && z.w === herListe.w && (z.arg || '') === (herListe.arg || ''));
  function liste() {
    if (!herListe) return null; const w = herListe.w;
    const b = $(`#msNav button[data-ansicht="${w}"] span`);
    const name = w === 'detail' ? bereichName(herListe.arg) || 'Areas' : w === 'bereiche' ? bereichName(herListe.bereich) || 'Areas' : (b ? b.textContent.trim() : 'Overview');
    return { w, unter: w === 'detail' ? 'bereiche' : w, name };
  }
  function zurListe() {
    if (!herListe) return; SKEditor.textFertig && SKEditor.textFertig();
    const z = history.state, v = tiefe > 0 ? stapel[tiefe - 1] : null;
    if (z && z.sk && z.w === 'ed' && gleicheListe(v)) { zurueckGewollt = performance.now(); history.back(); return; }   // sticker-F09: popstate kommt in Chrome später, die Übersicht kann dann schon sichtbar sein   // wie der Zurück-Knopf des Browsers
    zeige(herListe.w, herListe.arg, herListe.y);
  }
  /* sticker-F09 (Nachprüfung 08.12.2026): in Chrome wird die Liste beim Öffnen kürzer (content-visibility schätzt die Karten neu), die Lage wird still gekappt
     (am Handy 4200 → 3833) und zu() merkte sich die gekappte Lage. Die Lage wird darum vor dem Öffnen gemerkt. */
  let vorLage = null;
  function oeffneSticker(id) { const s0 = $('#start'), fl = $('#start .ms-haupt'); vorLage = s0 && !s0.hidden && fl ? { y: fl.scrollTop, wy: scrollY || 0 } : null; if (SKEditor.oeffne(id)) zu(); vorLage = null; }

  function los() {
    const s = $('#start');
    $('#kapitelZeichen').innerHTML = '<img src="/tide-werkbank/werkzeuge/_werkzeuge/sticker/_ob/kleid/catgun-zeichen.svg" alt="">';
    $('#msKopfZeichen').innerHTML = '<img src="/tide-werkbank/werkzeuge/_werkzeuge/sticker/_ob/kleid/catgun-zeichen.svg" alt="">';
    /* sticker-F43 (Prüfung 07.12.2026): in der Online-Vorführung (demo.js, Stand im Speicher dieses Browsers) sagt der Satz unter der Übersicht nicht mehr
       «Saved for the house», sondern wo der Stand wirklich liegt */
    if (window.HAUS_DEMO && HAUS_DEMO.aktiv) { const o = $('#startOrt'); if (o) o.textContent = 'Demo: saved only in this browser'; }
    if (window.WO_HAUS) { $('#zumMarkenbuch').href = WO_HAUS.wege.marke; $$('.ms-wege a[data-weg]').forEach(a => a.href = a.dataset.weg === 'website' ? (location.port ? '/website/' : '/') : (a.dataset.weg === 'zentrale' ? (function (w) { try { const u = new URL(w, location.href); u.searchParams.set('von', 'sticker'); return u.href; } catch (e) { return w; } })(WO_HAUS.wege.zentrale) : WO_HAUS.wege[a.dataset.weg])); }   /* maison-F05: ?von=sticker */
    s.addEventListener('click', e => {
      if (e.target.closest('a[href]') && !e.target.closest('[data-oeffne]')) return;
      const ak = e.target.closest('[data-akt]');
      if (ak && ak.dataset.akt !== 'neu') { e.stopPropagation(); const k = ak.closest('[data-doc]'); return k && galerieAktion(ak.dataset.akt, k.dataset.doc, ak); }
      if (ak) { if (ak.dataset.bereich) neuBereich = ak.dataset.bereich; return waehleAnsicht('neu'); }
      const an = e.target.closest('[data-ansicht]'); if (an) { $('#startSuche').value = ''; return waehleWeich(an.dataset.ansicht, false, !!an.closest('#msNav') && !$('#msNav').classList.contains('nl-tabs')); }   // #msNav in der ausklappbaren Leiste (Handy) = Unterpunkt der Seitenleiste: neue Ansicht oben; als Reiter im Kopf: bleibt stehen
      const bk = e.target.closest('[data-bereich-k]'); if (bk) return zumBereich(bk.dataset.bereichK);
      if (e.target.closest('[data-bereich-neu]')) return bereichAnlegen();
      const bw = e.target.closest('[data-bereich-weg]'); if (bw) return bereichEntfernen(bw.dataset.bereichWeg);
      const fi = e.target.closest('[data-filter]'); if (fi) { filter = fi.dataset.filter; return zeichneAnsicht('galerie'); }
      const nb = e.target.closest('[data-neubereich]'); if (nb) { neuBereich = nb.dataset.neubereich; return zeichneAnsicht('neu'); }
      const fo = e.target.closest('[data-form]'); if (fo) return neuAusForm(fo.dataset.form);
      const vo = e.target.closest('[data-vorlage]'); if (vo) return neuAusVorlage(vo.dataset.vorlage, neuBereich);
      const el = e.target.closest('[data-element]'); if (el) return elementWahl(el.dataset.element);
      const ko = e.target.closest('[data-kopier]'); if (ko) return farbeKopieren(ko);
      const d = e.target.closest('[data-doc]'); if (d) return oeffneSticker(d.dataset.doc);
      /* #startHilfe startete den Rundgang über den Knopf «Guide»; beide entfallen (Robert 06.12.2026) */
    });
    s.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-doc],[data-bereich-k]')) e.target.click(); });
    $('#startZu').addEventListener('click', zu);
    $('#startZuFach').addEventListener('click', e => { e.stopPropagation(); s.classList.remove('leiste-auf'); zu(); });
    /* Am Handy steht «Back to the sticker» im Fach (Knopf ☰), damit das Suchfeld im Kopf so breit bleibt wie in der Vorlage */
    const platz = matchMedia('(max-width:900px)'), sucheText = () => { $('#startSuche').placeholder = platz.matches ? 'Search' : 'Search stickers …'; };
    sucheText(); platz.addEventListener ? platz.addEventListener('change', sucheText) : platz.addListener(sucheText);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && s.classList.contains('leiste-auf') && $('#dialog').hidden) { leisteZu(); $('#msBereiche').focus({ preventScroll: true }); } });   // Fehlerjagd 14.12.2026: das Fach am Handy schloss nur per Klick
    $('#msBereiche').addEventListener('click', e => { e.stopPropagation(); const o = !s.classList.contains('leiste-auf'); s.classList.toggle('leiste-auf', o); $('#msBereiche').setAttribute('aria-expanded', o); });
    s.addEventListener('click', e => { if (s.classList.contains('leiste-auf') && !e.target.closest('.ms-leiste') && !e.target.closest('#msBereiche')) { s.classList.remove('leiste-auf'); $('#msBereiche').setAttribute('aria-expanded', 'false'); } }, true);
    /* sticker-F34: in der Galerie blendet die Suche nur aus (kein Neubau je Buchstabe) */
    $('#startSuche').addEventListener('input', () => { if (ansicht !== 'galerie') { filter = 'alle'; waehleAnsicht('galerie'); } else if (GAL && GAL.filter === filter && schonGezeichnetOhneSuche('galerie')) { sucheSetzen(); GEZ.galerie = datenStand('galerie'); } else zeichneAnsicht('galerie'); });
    document.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || String(e.key || '').toLowerCase() !== 'k') return;
      e.preventDefault();
      if (!SKStart.bereit) { sucheBeimStart = true; ersteWahl = ['galerie']; return; }
      if ($('#start').hidden) zeige('galerie');
      $('#startSuche').focus();
    });
    $('#vorlageBereich').addEventListener('change', e => { e.target.dataset.gewaehlt = '1'; zeichneVorlagenTab(); });
    $('#vorlagen').addEventListener('click', async e => {
      const b = e.target.closest('[data-form],[data-vorlage]'); if (!b) return;
      const ok = await SKEditor.dialog('<h2>Start a new sticker?</h2><p class="leise">Your open sticker stays as it is. The new one opens next to it in the gallery.</p>', [{ t: 'Not now', v: false, abbruch: true }, { t: 'Start', v: true, haupt: true }]);
      if (!ok) return;
      const ber = $('#vorlageBereich').value || (SKEditor.doc() && SKEditor.doc().bereich);
      if (b.dataset.form) neuAusForm(b.dataset.form, ber); else neuAusVorlage(b.dataset.vorlage, ber);
    });
    $('#elemente').addEventListener('click', e => { const b = e.target.closest('[data-element]'); if (b) SKEditor.elementEinsetzen(b.dataset.element); });
    /* Abnahme 28.11.2026: die Farbfelder im Reiter «Elements» heissen «Copy #…», taten aber nichts. Sie kopieren jetzt den Wert wie in «Colours & fonts». */
    $('#elementeFarben').addEventListener('click', e => { const ko = e.target.closest('[data-kopier]'); if (ko) farbeKopieren(ko); });
    SKA.beiAenderung(art => { if (art === 'veroeffentlicht' || art === 'zurueckgeholt' || art === 'verworfen' || art === 'geladen') druckZaehlen(); if (!$('#start').hidden && art !== 'arbeit') neuZeichnen(); else if (!$('#start').hidden) zaehler(); });
    addEventListener('resize', () => requestAnimationFrame(gleite));
  }
  async function elementWahl(id) {
    const e = Fundus.elemente({}).find(x => x.id === id);
    const a = await SKEditor.dialog(`<h2>${esc(e ? e.name : id)}</h2><p class="leise">Put it on a sticker.</p>`, [{ t: 'Not now', v: false, abbruch: true }, { t: 'On a new round sticker', v: 'neu', haupt: true }]);   // «On «<offener Sticker>»» entfällt (Robert 06.12.2026: das Element landete mitten auf einem fertigen Sticker)
    if (a === 'neu') { const d = SK.vorlage('kreis', { bereich: gewaehlterBereich(), titel: '', zeile: '', name: neuerName('Neuer Sticker mit ' + (e ? e.name : id)) }); d.ebenen = d.ebenen.filter(x => x.typ !== 'text'); anlegen(d); await SKEditor.elementEinsetzen(id); }
  }

  /* ---------- Start des Werkzeugs ---------- */
  async function start() {
    los(); SKEditor.los();
    const ersatz = [];
    try {
      const [bereiche] = await Promise.all([
        fetch('bereiche.json?v=7d17519538').then(async r => {
          if (!r.ok) throw new Error(String(r.status));
          const b = await r.json();
          if (!Array.isArray(b.bereiche)) throw new Error('Bereiche fehlen');
          return b.bereiche;
        }).catch(() => { ersatz.push('Bereiche'); return []; }),
        Fundus.laden({ ersatz: () => {
          ersatz.push('Markenbuch');
          return { farben: [], welten: [], schriften: [], elemente: [], fotos: [], texte: [] };
        } })
      ]);
      HAUS_B = bereiche; BEREICHE = HAUS_B.slice(); Fundus.schriftenLaden();
      SKA.A.markenbuchFehlt = ersatz.includes('Markenbuch');
      let ohne = false;
      /* sticker-F71: Ein abgebrochener Abruf heisst nur dann «Seite geht», wenn die Seite danach wirklich verschwindet (pagehide/pageswap). Sonst normal weiter. */
      if (!window.SK_GEHT_AN) { window.SK_GEHT_AN = true; window.SK_GEHT = false; ['pagehide', 'pageswap'].forEach(n => addEventListener(n, () => { window.SK_GEHT = true; })); addEventListener('pageshow', () => { window.SK_GEHT = false; }); }
      try { await SKA.laden(BEREICHE, !ersatz.length); } catch (e1) {
        await new Promise(r => setTimeout(r, 900));
        if (e1 && e1.name === 'AbortError' && window.SK_GEHT) return;
        try { await SKA.laden(BEREICHE, !ersatz.length); }
        catch (e2) {
          if (e2 && e2.name === 'AbortError' && window.SK_GEHT) return;
          await SKA.ohneServer(SKA.A.markenbuchFehlt ? [] : BEREICHE);
          ohne = true;
        }
      }
      if (ersatz.length) SKEditor.melde(ohne
        ? 'Die gespeicherten Sticker oder die Hausdaten sind gerade nicht erreichbar. Laden Sie die Seite erneut.'
        : 'Bereiche oder Markenbuch sind gerade nicht vollständig verfügbar. Die gespeicherten Sticker sind geöffnet. Laden Sie die Seite erneut.', { fehler: true, ms: 16000 });
      else if (ohne) SKEditor.melde('OFFLINE · No connection to the saved stickers. You see the stickers of the house and the examples. Changes stay in this browser; save when the connection is back.', { fehler: true, ms: 16000 });
      else if (window.SKBeispiele) await SKBeispiele.einmal();   // Probedaten einmal (beispiele.js), entfernen mit beispiele_entfernen.py
      await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
    } catch (e) {
      if (e && e.name === 'AbortError' && window.SK_GEHT) return;   // sticker-F71
      console.error(e);
      document.querySelector('#leisteText').textContent = 'Not loaded';
      SKEditor.melde((e.text || e.message || String(e)).replace(/^([A-Z]+) · /, '$1 · ') || 'START · The stickers did not load.', { fehler: true, ms: 60000 });
      SKStart.bereit = true; $('#start').classList.add('bereit'); window.SKUebergang && SKUebergang.ankommen(); return;
    }
    /* gemeinsam-F04, Entscheidung Robert 09.12.2026 («Beides umbauen»): der Start nach dem Laden der Sticker läuft in kleineren Schritten; die Startseite bleibt bis «bereit» verborgen wie vorher.
       Vorher lief alles nach ablage.js in einem Schritt (Chromium 4x gedrosselt 164 ms, WebKit Bilder bis 86 ms) */
    const schritt = () => new Promise(r => setTimeout(r, 0));
    await schritt();
    druckZaehlen();
    if (SKA.A.wiederhergestellt && !SKA.A.ohneVerbindung) SKEditor.melde(SKA.A.alteBasis ? 'Your unsaved changes from last time are back. Meanwhile the stickers were saved on another device; when you save, your changed stickers are kept as copies and nothing is overwritten.' : 'Your unsaved changes from last time are back. Save them, or undo with «Earlier versions».', { ms: 14000 });   /* sticker-F45 */
    Fundus.beiAenderung(() => { SKEditor.zeichneAlles(); if (!$('#start').hidden) neuZeichnen(); });
    const q = new URLSearchParams(location.search);
    let a = 'start';   // jeder Besuch beginnt am Anfang (Robert 05.12.2026)
    if (q.has('von') || q.get('ansicht') === 'start') a = 'start';
    if (q.get('ansicht') && ANSICHTEN[q.get('ansicht')]) a = q.get('ansicht');
    const offen = q.get('sticker');
    if (offen && SKEditor.oeffne(offen)) { zu(); }
    /* Von den Drucksachen hinüber (?stueck=sticker2, Robert 23.11.2026): die Sticker dieses Stücks zeigen, ein Klick öffnet den Editor */
    /* Mac 23.11.2026/24.11.2026 (bearbeiten.json, Drucksachen «Edit» je Sticker): ?stueck=<Stück>&teil=<Name> öffnet genau diesen Sticker im Editor.
       Ohne teil der erste Sticker des Stücks. Name unbekannt: der Bogen des Stücks mit allen Stickern zur Wahl. Läuft erst, wenn Stand und Fundus geladen sind,
       und fängt jeden Fehler ab (Robert 24.11.2026: «… die Seite ist abgestürzt»): im Zweifel der Bogen, nie eine leere Seite. */
    else if (q.get('stueck') && BEREICHE.some(b => b.gruppe === q.get('stueck'))) {
      const b = BEREICHE.find(x => x.gruppe === q.get('stueck'));
      try {
        const teil = String(q.get('teil') || '').trim().toLowerCase(), hid = x => 'h-' + (x.element ? x.element.replace(/^sticker-/, '') : x.id);
        const name = x => String(x.bild || '').replace(/^.*\//, '').replace(/\.webp$/, '').replace(new RegExp('^' + b.gruppe + '-'), '').toLowerCase();
        const da = id => (SKA.A.arbeit && SKA.A.arbeit.sticker || []).find(s => s.id === id);
        let ziel = null;
        if (teil) { const g = b.sticker.find(x => name(x) === teil || hid(x) === 'h-' + teil || (x.element || '') === 'sticker-' + teil); ziel = g ? da(hid(g)) : null; }
        else ziel = b.sticker.map(x => da(hid(x))).find(Boolean);
        if (ziel && SKEditor.oeffne(ziel.id)) zu();
        else { zeige('detail', b.id); if (teil) SKEditor.melde('This sticker was not found. Choose one of the stickers of «' + b.name + '».', { ms: 8000 }); }
      } catch (e) { console.warn('Sticker öffnen', e); try { zeige('detail', b.id); } catch (x) { zeige('start'); } }
    }
    else {
      const zuletzt = SK_SPEICHER.lies('catgun-sticker-offen');
      if (zuletzt && SKEditor.oeffne(zuletzt)) gewaehlt = true;
      else {
        const erst = SKA.reihe()[0];
        if (erst) { SKEditor.oeffne(erst.id); SK_SPEICHER.weg('catgun-sticker-offen'); }   // im Hintergrund geladen zählt nicht als geöffnet
      }
      if (!ersteWahl) zeige(a);
    }
    if (ersteWahl) zeige(...ersteWahl);
    await schritt();
    SKStart.bereit = true; SKEditor.merkeBesuch();
    vorausZeichnen();
    /* Abnahme 28.11.2026: Braucht der Start länger als 15 s (langsames Netz), stand die Tafel «The Sticker editor does not start» über dem fertig
       geladenen Werkzeug und ging nicht mehr weg. Ist der Start geschafft, wird sie ausgeblendet. */
    $$('.startfehler').forEach(x => { x.hidden = true; x.style.display = 'none'; });
    requestAnimationFrame(() => {
      $('#start').classList.add('bereit');
      document.documentElement.classList.remove('start-gleich');
      const sichtbar = window.SKUebergang && SKUebergang.ankommen();
      if (sucheBeimStart) Promise.resolve(sichtbar).then(() => {
        if (ansicht === 'galerie' && !$('#start').hidden) $('#startSuche').focus();
      });
    });
    SKEditor.leiste();
  }
  window.SKStart = { zeige, liste, zurListe, gewaehlt: () => gewaehlt, zeigeWeich: a => SKA.A.arbeit ? waehleWeich(a, $('#start').hidden, true) : zeige(a), zu, anlegen, neuerName, vorher, neuBereich: gewaehlterBereich, bereiche: () => (auffrischen(), BEREICHE), neuZeichnen, zeichneVorlagenTab, zeichneElementeTab, bereit: false };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Robert 05.12.2026: zurück zu den Stickers heisst wieder am Anfang. Holt der Browser die Seite beim Zurückgehen aus seinem Zwischenspeicher
   (Safari, Chrome), stünde sie noch so da wie verlassen («More tools» offen); dann frisch laden. */
/* sticker-F25 / F26 / F27 (Prüfung 07.12.2026, alle-046, alle-100, sticker-038): das Neuladen machte den Bildschirm beim Zurück 0,2 bis 0,4 s dunkel, danach kam die Seite
   stückweise. Jetzt bleibt die Seite aus dem Zwischenspeicher stehen (Hintergrund, Seitenleiste, Kopf sofort da) und wird an Ort und Stelle auf den Anfang
   gesetzt: «More tools» zu, Übersicht, oben. */
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  try {
    const ED = window.SKEditor && SKEditor.ED;
    if (ED && ED.erweitert) { const b = document.getElementById('btnModus'); if (b) b.click(); }
    const d = document.getElementById('dialog'); if (d && !d.hidden) d.hidden = true;
    if (window.SKStart && SKStart.zeige) SKStart.zeige('start');
    const fl = document.querySelector('#start .ms-haupt'); if (fl) fl.scrollTop = 0; scrollTo(0, 0);
  } catch (x) { location.reload(); }
});
