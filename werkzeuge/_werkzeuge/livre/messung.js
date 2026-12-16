/* Farbmessung des Colour check · Brand book · TIDE («Logo & Farben», vorher KINILAW).
   Prüfung 07.12.2026, livre-F01 und livre-F34: die Messung (360 000 Bildpunkte, Median-Schnitt, Lab, ΔE 2000) lief im Hauptprogramm und hielt die Seite rund
   eine Sekunde an, auch ungefragt für das Beispiel. Sie läuft jetzt in einem Worker (diese Datei, new Worker('messung.js')); das Hauptprogramm liest nur das
   Bild auf 600 px ein und zeigt das Ergebnis. Rechnung unverändert aus livre.js messe() (Umbau von livre.py farben() der Vorlage).
   Dieselbe Datei geht auch als gewöhnliches Skript (window.LiMessung), falls ein Browser keinen Worker starten kann. */
(function (g) {
  'use strict';
  function lab(r, gg, b) {
    const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
    const R = lin(r), G = lin(gg), B = lin(b);
    const X = (R * .4124 + G * .3576 + B * .1805) / .95047, Y = R * .2126 + G * .7152 + B * .0722, Z = (R * .0193 + G * .1192 + B * .9505) / 1.08883;
    const f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
    return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
  }
  function de2000([L1, a1, b1], [L2, a2, b2]) {
    const rad = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2, G = .5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
    const a1p = (1 + G) * a1, a2p = (1 + G) * a2, C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
    const h1p = (Math.atan2(b1, a1p) / rad + 360) % 360, h2p = (Math.atan2(b2, a2p) / rad + 360) % 360;
    const dL = L2 - L1, dC = C2p - C1p;
    const dh = C1p * C2p === 0 ? 0 : Math.abs(h2p - h1p) <= 180 ? h2p - h1p : h2p > h1p ? h2p - h1p - 360 : h2p - h1p + 360;
    const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin(dh / 2 * rad), Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2;
    const hm = C1p * C2p === 0 ? h1p + h2p : Math.abs(h1p - h2p) <= 180 ? (h1p + h2p) / 2 : h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2;
    const T2 = 1 - .17 * Math.cos((hm - 30) * rad) + .24 * Math.cos(2 * hm * rad) + .32 * Math.cos((3 * hm + 6) * rad) - .2 * Math.cos((4 * hm - 63) * rad);
    const SL = 1 + .015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + .045 * Cmp, SH = 1 + .015 * Cmp * T2;
    const RT = -2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
    return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
  }
  function medianSchnitt(px, n) {
    let kisten = [px];
    while (kisten.length < n) {
      let bi = -1, bw = 0, bk = 0;
      kisten.forEach((k, i) => { if (k.length < 2) return; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of k) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } if ((hi - lo) * Math.sqrt(k.length) > bw) { bw = (hi - lo) * Math.sqrt(k.length); bi = i; bk = c; } } });
      if (bi < 0) break;
      const k = kisten[bi].sort((a, b) => a[bk] - b[bk]), m = k.length >> 1;
      kisten.splice(bi, 1, k.slice(0, m), k.slice(m));
    }
    return kisten.map(k => { const s = [0, 0, 0]; k.forEach(p => { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return { rgb: s.map(v => Math.round(v / k.length)), n: k.length }; });
  }
  /* px: RGBA-Bildpunkte (600 px lange Seite), farben: [{k, n, h, rgb}] des Hauses. Gibt { toene, im_rahmen, schwarz } wie bisher messung in livre.js. */
  function auswerten(px, W, H, farben) {
    const flach = [], alle = [];
    const at = (a, b) => (b * W + a) * 4;
    for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
      const o = at(a, b), p = [px[o], px[o + 1], px[o + 2]]; alle.push(p);
      let lo = 255, hi = 0;
      for (let yy = Math.max(0, b - 1); yy <= Math.min(H - 1, b + 1); yy++) for (let xx = Math.max(0, a - 1); xx <= Math.min(W - 1, a + 1); xx++) { const q = at(xx, yy), v = (px[q] + px[q + 1] + px[q + 2]) / 3; if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi - lo <= 26) flach.push(p);
    }
    const basis = flach.length > alle.length * .05 ? flach : alle;
    const PAL = farben.map(f => { const l = lab(...f.rgb); return { k: f.k, n: f.n, h: f.h, lab: l, C: Math.hypot(l[1], l[2]) }; });
    const BUNT = PAL.filter(p => p.C >= 15);
    if (!PAL.length) throw new Error('The brand book has no visible colours to compare with.');   /* Prüfung 07.12.2026, livre-F49: sonst best.k auf undefined */
    /* Abnahme 28.11.2026: die Grenze für «reines Schwarz» liegt höchstens auf halber Helligkeit der dunkelsten Hausfarbe */
    const SW_L = Math.min(7, Math.min(...PAL.map(p => p.lab[0])) / 2);
    const ges = basis.length || 1;
    let toene = medianSchnitt(basis.slice(), 28).map(k => {
      const l = lab(...k.rgb); let best = PAL[0], dbest = 1e9;
      PAL.forEach(p => { const dd = de2000(l, p.lab); if (dd < dbest) { dbest = dd; best = p; } });
      /* Prüfung 07.12.2026, livre-F12: eine kräftige fremde Farbe (Buntheit ab 20) bekommt als Ersatz die nächste kräftige Hausfarbe, nie ein Grau oder Weiss,
         nur weil das in der Rechnung näher liegt (Blau #bc8e3f → «Grey»). Das Urteil (fremd) bleibt beim Abstand zur nächsten Hausfarbe überhaupt. */
      let vor = best;
      if (dbest >= 12 && Math.hypot(l[1], l[2]) >= 20 && best.C < 10 && BUNT.length) { let d2 = 1e9; BUNT.forEach(p => { const dd = de2000(l, p.lab); if (dd < d2) { d2 = dd; vor = p; } }); }
      return { hex: '#' + k.rgb.map(v => v.toString(16).padStart(2, '0')).join(''), anteil: k.n / ges, naechste: vor.k, name: vor.n, palette: vor.h, de: Math.round(dbest * 10) / 10, urteil: dbest < 5 ? 'gleich' : dbest < 12 ? 'nah' : 'fremd', _lab: l };
    }).sort((a, b) => b.anteil - a.anteil);
    const zus = [];
    toene.forEach(tt => { const z = zus.find(z2 => (tt.urteil === 'gleich' && z2.urteil === 'gleich' && z2.naechste === tt.naechste) || (tt.urteil !== 'gleich' && z2.urteil === tt.urteil && de2000(tt._lab, z2._lab) < 6)); if (z) z.anteil += tt.anteil; else zus.push({ ...tt }); });
    /* Fehlerbuch 10a 21.10.2026: reines Schwarz zählt nicht als Hausfarbe; grelle fremde Töne (Buntheit über 85, ab 6 %) heissen fremd */
    zus.forEach(z => { const C = Math.hypot(z._lab[1], z._lab[2]); if ((z._lab[0] < SW_L && C < 6) || (C > 85 && z.anteil >= .06 && z.de >= 5)) z.urteil = 'fremd'; });
    toene = zus.filter(z => z.anteil >= .004).sort((a, b) => b.anteil - a.anteil).map(({ _lab, ...r }) => ({ ...r, anteil: Math.round(r.anteil * 1e4) / 1e4 }));
    let schwarz = 0; alle.forEach(p => { const [L, a, b] = lab(...p); if (L < SW_L && Math.hypot(a, b) < 6) schwarz++; });
    const im_rahmen = toene.reduce((s, z) => s + (z.urteil !== 'fremd' ? z.anteil : 0), 0);
    return { toene, im_rahmen: Math.round(im_rahmen * 1000) / 1000, schwarz: Math.round(schwarz / (alle.length || 1) * 1000) / 1000 };
  }
  if (typeof document === 'undefined' && typeof g.postMessage === 'function') {
    g.onmessage = e => { const d = e.data || {}; try { g.postMessage({ id: d.id, messung: auswerten(new Uint8ClampedArray(d.px), d.W, d.H, d.farben) }); } catch (x) { g.postMessage({ id: d.id, fehler: String(x && x.message || x) }); } };
  } else g.LiMessung = { auswerten };
})(typeof self !== 'undefined' ? self : this);
