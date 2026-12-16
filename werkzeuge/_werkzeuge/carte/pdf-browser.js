/* Menus & price lists · PDF im Browser (carte-F28, 09.12.2026): online gibt es kein node und kein Playwright. Diese Datei setzt die Karte genau wie
   drucke.js in satz/blatt.html?druck=1 (unsichtbarer Rahmen, dieselben Schriften, dasselbe Einpassen durch blatt.js) und schreibt die gesetzten Seiten
   mit pdf-lib und fontkit (dieselbe Bibliothek wie Sticker editor und Print & feed, Kopie in lib/) als PDF: Text als Text mit eingebetteten Schriften
   (Teilsatz), Linien, Kästen, Punkte und Zeichen als Vektoren, an den Stellen, die der Browser gesetzt hat. Keine Rastergrafik, kein Dienst.
   CartePdf.machen(z, q) → { bytes: Uint8Array, seiten, bericht (wie CARTE_FERTIG), texte: [gezeichnete Zeilen] } */
(function () {
  'use strict';
  const PT = 0.75;   // 1 CSS-Pixel = 0.75 pt
  const SCHRIFT = { 'gloock': { 400: 'Gloock-400.ttf' }, 'instrument sans': { 400: 'Instrument-400.ttf', 500: 'Instrument-500.ttf' }, 'dm mono': { 400: 'DMMono-400.ttf' } };
  const BASIS = '/tide-werkbank/werkzeuge/_werkzeuge/carte/';
  let libs = null;
  function skript(src) { return new Promise((ok, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => nein(new Error('PDF · ' + src + ' did not load.')); document.head.appendChild(s); }); }
  function ladeLibs() { return libs || (libs = Promise.all([window.PDFLib ? 0 : skript(BASIS + 'lib/pdf-lib.min.js?v=0fe9d555'), window.fontkit ? 0 : skript(BASIS + 'lib/fontkit.umd.min.js?v=9f93523947')]).catch(e => { libs = null; throw e; })); }
  const ttf = {};
  function holeTtf(d) { return ttf[d] || (ttf[d] = fetch(BASIS + 'fonts/' + d, { cache: 'force-cache' }).then(r => { if (!r.ok) throw new Error('PDF · Font ' + d + ' missing.'); return r.arrayBuffer(); }).catch(e => { delete ttf[d]; throw e; })); }

  function farbe(t) {   // «rgb(1, 2, 3)» / «rgba(3,2,1, .5)» → {r,g,b,a} oder null (durchsichtig)
    const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(t || '');
    if (!m) return null;
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    if (!(a > 0.001)) return null;
    return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255, a };
  }

  /* Rahmen mit blatt.html?druck=1, so gross wie das Fenster von drucke.js (1300 × 1400) */
  function rahmen(z, q) {
    return new Promise((ok, nein) => {
      const f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-20000px;top:0;width:1300px;height:1400px;border:0;visibility:visible;pointer-events:none;opacity:1';
      let fertig = false;
      const uhr = setTimeout(() => { if (!fertig) { fertig = true; f.remove(); nein(new Error('PDF · Setting the menu took too long.')); } }, 120000);
      f.onload = () => {
        const w = f.contentWindow;
        (function warte() {
          if (fertig) return;
          try {
            if (w.CARTE_FEHLER) { fertig = true; clearTimeout(uhr); f.remove(); return nein(new Error('PDF · ' + String(w.CARTE_FEHLER).split('\n')[0])); }
            if (w.CARTE_FERTIG) { fertig = true; clearTimeout(uhr); return w.document.fonts.ready.then(() => ok(f)); }
          } catch (e) { fertig = true; clearTimeout(uhr); f.remove(); return nein(e); }
          setTimeout(warte, 60);
        })();
      };
      f.src = BASIS + 'satz/blatt.html?druck=1&z=' + encodeURIComponent(z) + '&q=' + encodeURIComponent(q) + '&pdf=browser';
      document.body.appendChild(f);
    });
  }

  async function machen(z, q) {
    await ladeLibs();
    const f = await rahmen(z, q);
    try { return await schreiben(f); } finally { f.remove(); }
  }

  async function schreiben(f) {
    const { PDFDocument, rgb, pushGraphicsState, popGraphicsState, concatTransformationMatrix } = window.PDFLib;
    const w = f.contentWindow, doc = w.document;
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(window.fontkit);
    pdf.setTitle(doc.title || 'Karte');
    pdf.setCreator('Karten & Preise · TIDE');
    pdf.setProducer('Karten & Preise · TIDE');
    const fonts = {}, metrik = {};
    async function schrift(datei) {
      if (!fonts[datei]) fonts[datei] = holeTtf(datei).then(b => { metrik[datei] = window.fontkit.create(new Uint8Array(b)); return pdf.embedFont(b, { subset: true }); });
      return fonts[datei];
    }
    for (const fam of Object.values(SCHRIFT)) for (const d of Object.values(fam)) await schrift(d);
    function dateiFuer(cs) {
      const fams = cs.fontFamily.split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '').toLowerCase());
      const fam = SCHRIFT[fams.find(x => SCHRIFT[x])] || SCHRIFT['instrument sans'];
      const wt = parseInt(cs.fontWeight, 10) || 400, ks = Object.keys(fam).map(Number);
      const k = ks.reduce((a, b) => Math.abs(b - wt) < Math.abs(a - wt) ? b : a, ks[0]);
      return fam[k];
    }
    const alleDateien = [...new Set(Object.values(SCHRIFT).flatMap(x => Object.values(x)))];
    const texte = [];
    const blaetter = [...doc.querySelectorAll('.blatt')].filter(b => b.getClientRects().length && w.getComputedStyle(b).display !== 'none');
    for (const b of blaetter) {
      const P = b.getBoundingClientRect(), cs0 = w.getComputedStyle(b);
      const breite = parseFloat(cs0.width) || P.width, hoehe = parseFloat(cs0.height) || P.height;
      const k = breite / P.width;   // falls das Blatt selbst skaliert ist
      const W = breite * PT, Hh = hoehe * PT;
      const page = pdf.addPage([W, Hh]);
      const X = x => (x - P.left) * k * PT, Y = y => Hh - (y - P.top) * k * PT, L = v => v * k * PT;
      const innen = (r) => r.right > P.left - 1 && r.left < P.right + 1 && r.bottom > P.top - 1 && r.top < P.bottom + 1;
      const fuell = (x, y, ww, hh, c) => { if (c && ww > 0 && hh > 0) page.drawRectangle({ x: X(x), y: Y(y + hh), width: L(ww), height: L(hh), color: rgb(c.r, c.g, c.b), opacity: c.a }); };
      const rahmenLinie = (r, bw, c) => {   // innerer Rand der Breite bw (inset box-shadow)
        if (!c || !(bw > 0)) return;
        fuell(r.left, r.top, r.width, bw, c); fuell(r.left, r.bottom - bw, r.width, bw, c);
        fuell(r.left, r.top + bw, bw, r.height - 2 * bw, c); fuell(r.right - bw, r.top + bw, bw, r.height - 2 * bw, c);
      };
      // Seite: Fläche
      fuell(P.left, P.top, P.width, P.height, farbe(cs0.backgroundColor));
      const pseudo = (el, cs, wo) => {
        const p = w.getComputedStyle(el, wo);
        if (!p || p.content === 'none' || p.display === 'none') return;
        const c = farbe(p.backgroundColor); if (!c) return;
        const r = el.getBoundingClientRect(), kk = r.width / (el.offsetWidth || r.width || 1);
        const px = v => parseFloat(v);
        if (p.position !== 'absolute') return;
        const bl = px(cs.borderLeftWidth) || 0, bt = px(cs.borderTopWidth) || 0, br = px(cs.borderRightWidth) || 0;
        const iw = el.offsetWidth - bl - br;
        const l = isNaN(px(p.left)) ? 0 : px(p.left), rr = isNaN(px(p.right)) ? 0 : px(p.right), t = isNaN(px(p.top)) ? 0 : px(p.top);
        const ww = !isNaN(px(p.width)) && p.width !== 'auto' ? px(p.width) : iw - l - rr, hh = px(p.height) || 0;
        fuell(r.left + (bl + l) * kk, r.top + (bt + t) * kk, ww * kk, hh * kk, c);
      };
      const svgZeichnen = (svg) => {
        const farbeSvg = farbe(w.getComputedStyle(svg).color);
        svg.querySelectorAll('path').forEach(p => {
          const cs = w.getComputedStyle(p);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          let c = farbe(cs.fill === 'currentcolor' || cs.fill === 'currentColor' ? cs.color : cs.fill) || (cs.fill === 'none' ? null : farbeSvg);
          if (!c) return;
          const m = p.getScreenCTM(); if (!m) return;
          const d = p.getAttribute('d'); if (!d) return;
          // Pfad-Koordinaten → CSS-Pixel des Rahmens (m) → PDF; drawSvgPath spiegelt selbst um y, darum vorher (1,0,0,-1)
          const a = m.a * k * PT, bb = -m.b * k * PT, cc = m.c * k * PT, dd = -m.d * k * PT, e = X(m.e), ff = Y(m.f);
          page.pushOperators(pushGraphicsState(), concatTransformationMatrix(a, bb, cc, dd, e, ff), concatTransformationMatrix(1, 0, 0, -1, 0, 0));
          page.drawSvgPath(d, { x: 0, y: 0, scale: 1, color: rgb(c.r, c.g, c.b), opacity: c.a * (parseFloat(cs.fillOpacity) || 1), borderWidth: 0 });
          page.pushOperators(popGraphicsState());
        });
      };
      function skala(el) {   // Massstab aller transform: scale bis zum Blatt
        let s = 1;
        for (let a = el; a && a !== b; a = a.parentElement) { const t = w.getComputedStyle(a).transform; if (t && t !== 'none') { try { const M = new w.DOMMatrix(t); s *= Math.hypot(M.a, M.b); } catch (e) { /* egal */ } } }
        return s;
      }
      function textZeichnen(node, el, cs) {
        const s = node.nodeValue; if (!s || !s.trim()) return;
        const c = farbe(cs.color); if (!c) return;
        const datei = dateiFuer(cs), fk = metrik[datei];
        const groesse = parseFloat(cs.fontSize) * skala(el);
        const tt = cs.textTransform;
        const r = doc.createRange();
        let zeile = null;
        const zeichen = Array.from(s);
        let pos = 0;
        for (const ch0 of zeichen) {
          const len = ch0.length; r.setStart(node, pos); r.setEnd(node, pos + len); pos += len;
          if (/\s/.test(ch0) || ch0 === '­') { if (zeile) zeile.t += ' '; continue; }
          const rects = r.getClientRects(); if (!rects.length) continue;
          const q = rects[0]; if (!q.width && !q.height) continue;
          if (!innen(q)) continue;
          let ch = tt === 'uppercase' ? ch0.toUpperCase() : tt === 'lowercase' ? ch0.toLowerCase() : ch0;
          let d = datei, f = fk;
          if (!f.hasGlyphForCodePoint(ch.codePointAt(0))) { d = alleDateien.find(x => metrik[x].hasGlyphForCodePoint(ch.codePointAt(0))); if (!d) continue; f = metrik[d]; }
          // Grundlinie: die Zeichenbox des Browsers reicht von der Oberlänge bis zur Unterlänge der Schrift (Chromium rundet beide auf ganze Pixel)
          const upm = fk.unitsPerEm, asc = fk.ascent / upm, desc = -fk.descent / upm, sk = q.height / ((Math.round(asc * parseFloat(cs.fontSize)) + Math.round(desc * parseFloat(cs.fontSize))) || 1);
          const grund = q.top + Math.round(asc * parseFloat(cs.fontSize)) * sk;
          // jede Glyphe an ihrer Stelle im Satz des Browsers (Sperrung und Ausgleich stimmen so von selbst)
          page.drawText(ch, { x: X(q.left), y: Y(grund), size: L(groesse), font: fonts[d].__f || null, color: rgb(c.r, c.g, c.b), opacity: c.a });
          if (!zeile || Math.abs(zeile.y - grund) > 1) { zeile = { y: grund, t: '' }; texte.push(zeile); }
          zeile.t += ch;
        }
        r.detach && r.detach();
      }
      // Schriften für drawText (embedFont ist ein Promise)
      for (const d of alleDateien) fonts[d].__f = await fonts[d];
      pseudo(b, cs0, '::before');
      (function geh(el) {
        for (const n of el.childNodes) {
          if (n.nodeType === 3) { textZeichnen(n, el, w.getComputedStyle(el)); continue; }
          if (n.nodeType !== 1) continue;
          const cs = w.getComputedStyle(n);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
          if (n.namespaceURI === 'http://www.w3.org/2000/svg') { if (n.tagName.toLowerCase() === 'svg') svgZeichnen(n); continue; }
          const r = n.getBoundingClientRect();
          if (r.width && r.height && innen(r)) {
            const kk = r.width / (n.offsetWidth || r.width);
            fuell(r.left, r.top, r.width, r.height, farbe(cs.backgroundColor));
            // Punkte zwischen Name und Preis (radial-gradient, Kachel 1 × .5 mm, Punkt Ø .32 mm)
            if (n.classList.contains('sb-punkte') && /radial-gradient/.test(cs.backgroundImage)) {
              const mm = 96 / 25.4 * kk, c = farbe((/rgba?\([^)]*\)/.exec(cs.backgroundImage) || [''])[0]);
              if (c) for (let x = r.left + 0.5 * mm; x - 0.12 * mm < r.right; x += mm) page.drawCircle({ x: X(x), y: Y(r.top + r.height / 2), size: L(0.16 * mm), color: rgb(c.r, c.g, c.b), opacity: c.a });
            }
            // Ränder
            const seiten = [['Top', (bw, c) => fuell(r.left, r.top, r.width, bw, c)], ['Bottom', (bw, c) => fuell(r.left, r.bottom - bw, r.width, bw, c)],
              ['Left', (bw, c) => fuell(r.left, r.top, bw, r.height, c)], ['Right', (bw, c) => fuell(r.right - bw, r.top, bw, r.height, c)]];
            const rad = parseFloat(cs.borderTopLeftRadius) || 0;
            if (rad > 0 && cs.borderTopStyle === 'solid' && parseFloat(cs.borderTopWidth) > 0) {
              const bw = parseFloat(cs.borderTopWidth) * kk, c = farbe(cs.borderTopColor), rr = Math.min(rad * kk, r.height / 2, r.width / 2);
              if (c) {
                const x = X(r.left + bw / 2), y = Y(r.top + bw / 2), ww = L(r.width - bw), hh = L(r.height - bw), ra = L(rr - bw / 2);
                const pfad = `M ${ra} 0 L ${ww - ra} 0 A ${ra} ${ra} 0 0 1 ${ww} ${ra} L ${ww} ${hh - ra} A ${ra} ${ra} 0 0 1 ${ww - ra} ${hh} L ${ra} ${hh} A ${ra} ${ra} 0 0 1 0 ${hh - ra} L 0 ${ra} A ${ra} ${ra} 0 0 1 ${ra} 0 Z`;
                page.drawSvgPath(pfad, { x, y, borderColor: rgb(c.r, c.g, c.b), borderWidth: L(bw), borderOpacity: c.a });
              }
            } else {
              for (const [s, zeichne] of seiten) {
                const bw = parseFloat(cs['border' + s + 'Width']) || 0;
                if (bw > 0 && cs['border' + s + 'Style'] !== 'none' && cs['border' + s + 'Style'] !== 'hidden') zeichne(bw * kk, farbe(cs['border' + s + 'Color']));
              }
            }
            // innerer Rand als Schatten (box-shadow: inset 0 0 0 w farbe)
            if (cs.boxShadow && cs.boxShadow !== 'none') {
              cs.boxShadow.split(/,(?![^(]*\))/).forEach(sh => {
                if (!/inset/.test(sh)) return;
                const c = farbe((/rgba?\([^)]*\)/.exec(sh) || [''])[0]);
                const z = (sh.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
                if (z.length >= 4 && !z[0] && !z[1] && !z[2]) rahmenLinie(r, z[3] * kk, c);
              });
            }
            pseudo(n, cs, '::before'); pseudo(n, cs, '::after');
          }
          if (n.tagName === 'IMG') continue;
          geh(n);
        }
      })(b);
    }
    const bytes = await pdf.save({ useObjectStreams: true });
    return { bytes, seiten: blaetter.length, bericht: JSON.parse(JSON.stringify(w.CARTE_FERTIG || {})), texte: texte.map(x => x.t) };
  }

  /* «PDF = Daten» wie carte.py pdf_gleich_text(): jedes Wort jedes Textes der Karte steht in der PDF (gezählt, Reihenfolge egal) */
  const LEISE = /^[\s·*|–\-]*$/;
  function entities(t) { const x = document.createElement('textarea'); x.innerHTML = t; return x.value; }
  function datenTexte(d) {
    const aus = [];
    (function geh(x) {
      if (typeof x === 'string') { if (x.trim() && !LEISE.test(x)) aus.push(x); return; }
      if (!x || typeof x !== 'object' || x.aus) return;
      if (x.fn === 'roh') { const t = entities(String(x.a[0]).replace(/<svg\b[\s\S]*?<\/svg>|<[^>]+>|\d+/g, ' ')); if (t.trim() && !LEISE.test(t)) aus.push(t); return; }
      if (x.fn === 'el' && (x.a[0] === 'img' || x.a[0] === 'svg')) return;
      (x.fn === 'el' ? x.a.slice(2) : x.a.slice(1)).forEach(geh);
    })({ fn: 'seite', a: [null].concat(d.seiten || []) });
    return aus;
  }
  function woerter(t) {
    t = String(t).replace(/[-]\d*[-]?/g, ' ').replace(/\xad/g, '').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/ﬃ/g, 'ffi').replace(/œ/g, 'oe').replace(/Œ/g, 'OE');
    return t.toLowerCase().match(/[0-9a-zäöüéèêëàâîïôùûçœß]+/g) || [];
  }
  function vergleich(d, gezeichnet) {
    const ist = {}, strom = gezeichnet.map(x => woerter(x).join('')).join('');
    gezeichnet.forEach(x => woerter(x).forEach(wd => { ist[wd] = (ist[wd] || 0) + 1; }));
    const einheiten = datenTexte(d).filter(x => woerter(x).length), soll = {};
    einheiten.forEach(x => woerter(x).forEach(wd => { soll[wd] = (soll[wd] || 0) + 1; }));
    const zuviel = {}; Object.keys(soll).forEach(wd => { if (soll[wd] > (ist[wd] || 0)) zuviel[wd] = soll[wd] - (ist[wd] || 0); });
    const fehlt = einheiten.filter(x => woerter(x).some(wd => zuviel[wd]) && !strom.includes(woerter(x).join('')));
    return { woerter: Object.values(soll).reduce((a, b) => a + b, 0), einheiten: einheiten.length, fehlt: fehlt.map(x => x.slice(0, 60)) };
  }

  window.CartePdf = { machen, vergleich, ladeLibs };
})();
