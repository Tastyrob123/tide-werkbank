/* Karten & Preise · TIDE — Seite Restaurants und Gerichte ohne Server (carte-F28; Weg wie KINILAW, TIDE 13.12.2026).
   Zeile für Zeile wie web.py (menue, _restaurants_seite) und gerichte.py (liste, stellen, aendern, setze, preis_form),
   damit online dieselben fertigen Seiten entstehen wie am Rechner des Hauses. Reine Funktionen ohne DOM und ohne Netz: läuft im Browser (carte.js) und im
   Worker (unterbau/worker/src/wege/carte.js importiert diese Datei). Setzt globalThis.CarteWeb.
     CarteWeb.bau(karten, grundKarten, seiten) → { seiten: {datei: html}, warn: [text] }   karten/grundKarten: {kennung: Daten}, seiten: {datei: html von heute}
     CarteWeb.menue(karten), .geaendert(alt, neu), .G (Gerichte: liste, alle, stellen, aendern, setze, preis_form, preis_text, NORM, schreibweise) */
(function (wurzel) {
  'use strict';
  const KARTEN = ['kinilaw', 'marisma', 'arve'];
  const SEITEN = ['restaurants.html'];

  // ---------------------------------------------------------------- Python-Hilfen (html.escape, html.unescape, str.strip, str.split, re.escape)
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  const BENANNT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', eacute: 'é', egrave: 'è', agrave: 'à', ntilde: 'ñ', uuml: 'ü', ouml: 'ö', auml: 'ä', times: '×', deg: '°', copy: '©', reg: '®', trade: '™', bull: '•', rarr: '→', larr: '←', peso: '₱', shy: '\u00ad', euro: '€' };
  const unescape = s => String(s).replace(/&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);?/g, (m, n) => {
    if (n[0] === '#') { const c = n[1] === 'x' || n[1] === 'X' ? parseInt(n.slice(2), 16) : parseInt(n.slice(1), 10); try { return String.fromCodePoint(c); } catch (x) { return m; } }
    return Object.prototype.hasOwnProperty.call(BENANNT, n) ? BENANNT[n] : m;
  });
  const strip = s => String(s).replace(/^\s+|\s+$/g, '');
  const split = s => String(s).split(/\s+/).filter(Boolean);
  const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
  const istEl = x => !!x && typeof x === 'object' && x.fn === 'el' && !x.aus;
  function rfind(h, sub, start, end) { const i = h.lastIndexOf(sub, end - sub.length); return i >= start ? i : -1; }
  function index(h, sub, ab) { const i = h.indexOf(sub, ab); if (i < 0) throw new Error('substring not found'); return i; }

  // ---------------------------------------------------------------- Baum der Karte lesen (web.py _klasse, _text, _alle, _eins, karte, menue)
  function klasse(n) { const m = /\sclass="([^"]*)"/.exec(n.a[1] || ''); return m ? split(m[1]) : []; }
  function text(x) { if (typeof x === 'string') return x; if (istEl(x)) return x.a.slice(2).map(text).join(''); return ''; }
  function alle(n, kl) { const aus = []; (function geh(x) { if (!istEl(x)) return; if (klasse(x).includes(kl)) { aus.push(x); return; } x.a.slice(2).forEach(geh); })(n); return aus; }
  function eins(n, kl) { const r = alle(n, kl); return r.length ? strip(text(r[0])) : ''; }
  function karte(d) {
    const rub = [];
    const geh = x => {
      if (!istEl(x)) return;
      const kl = klasse(x);
      if (kl.includes('sb-h')) { rub.push({ name: strip(text(x)), eintraege: [] }); return; }
      if (kl.includes('sb-g')) {
        const art = kl.includes('sb-schritt') ? 'schritt' : kl.includes('sb-saeure') ? 'saeure' : 'p', zeile = alle(x, 'sb-zeile')[0] || x;
        const g = { art, nr: eins(zeile, 'sb-nr'), name: eins(zeile, 'sb-pn'), preis: eins(zeile, 'sb-preis'), sorte: eins(x, 'sb-sorte'), beschreibung: eins(x, 'sb-t'), herkunft: eins(zeile, 'sb-herk') };
        if ((g.name || g.nr) && rub.length) rub[rub.length - 1].eintraege.push(g);
        return;
      }
      x.a.slice(2).forEach(geh);
    };
    (d.seiten || []).forEach(s => { if (!s.aus) s.a.slice(1).forEach(geh); });
    return { rubriken: rub };
  }
  function menue(karten) {
    return { name: 'TIDE', quelle: 'Karten & Preise (TIDE), Karten KINILAW, MARISMA und ARVE',
      karten: KARTEN.filter(z => karten[z]).map(z => Object.assign({ kennung: z, name: karten[z].name || z }, karte(karten[z]))) };
  }

  // ---------------------------------------------------------------- Seite Restaurants (web.py _restaurants_seite, Zeile für Zeile)
  const n = t => strip(unescape(String(t == null ? '' : t)).replace(/\u00ad/g, '').replace(/\s+/g, ' ')).toUpperCase();
  const preis = p => p ? p + '\u00a0€' : '';   // TIDE: alle drei Karten in Euro (Beispielpreise)
  function gerichteKarte(m, z) {
    const k = m.karten.find(x => x.kennung === z);
    return ((k || {}).rubriken || []).map(r => [r.name, r.eintraege.filter(g => g.art === 'p')]);
  }
  const LI_RE = /<li class="sw" style="--i:\d+"><b>(.*?)<\/b><span>(.*?)<\/span><\/li>/g;
  const STIL = '<style id="carte-karte">.kin2__liste b,.kin2__liste span,.ck__h,.ck__l b,.ck__l span{overflow-wrap:anywhere}' +
    '.kin2__liste span,.ck__l span{max-width:50%;text-align:right}' +
    '.kin2__karte:has(.kin2__liste:empty){display:none}.kin2__oben:has(.kin2__liste:empty) .kin2__tresen{grid-column:1/-1}' +
    '.ck{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:clamp(20px,2vw,32px);margin:clamp(48px,5vw,88px) 0 clamp(40px,4vw,64px)}' +
    '.ck>h3{grid-column:1/5;margin:0;position:sticky;top:120px;align-self:start}.ck__r{grid-column:6/13;display:flex;flex-direction:column;gap:clamp(28px,3vw,44px)}' +
    '.ck__h{margin:0 0 8px;font:500 13px/1.3 var(--text);letter-spacing:.18em;text-transform:uppercase;opacity:.78}' +
    '.ck__l{list-style:none;margin:0;padding:0;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent)}' +
    '.ck__l li{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:13px 0;border-top:1px solid color-mix(in srgb,currentColor 18%,transparent)}' +
    '.ck__l b{min-width:0;font:400 clamp(18px,1.4vw,22px)/1.2 var(--titel);letter-spacing:.02em}' +
    '.ck__l small{display:block;margin-top:5px;font:400 16px/1.45 var(--text);letter-spacing:0;opacity:.74}' +
    '.ck__l span{flex:none;font:400 clamp(18px,1.4vw,22px)/1.2 var(--titel)}' +
    '@media (max-width:900px){.ck>h3,.ck__r{grid-column:1/-1}.ck>h3{position:static}.ck__r{margin-top:22px}}</style>';
  function abschnitt(h, kl) {
    const m = new RegExp('<section class="[^"]*\\b' + reEsc(kl) + '\\b[^"]*"').exec(h);
    if (!m) return null;
    return [m.index, index(h, '</section>', m.index) + '</section>'.length];
  }
  function inAbschnitt(h, kl, f) {
    const ab = abschnitt(h, kl);
    if (!ab) throw new Error('section ' + kl + ' not found');
    return h.slice(0, ab[0]) + f(h.slice(ab[0], ab[1])) + h.slice(ab[1]);
  }
  function kinilaw(m, g0, h) {
    const neu = gerichteKarte(m, 'kinilaw'), alt = gerichteKarte(g0, 'kinilaw'), nachNr = {};
    alt.forEach(([, gs]) => gs.forEach(g => { if (g.nr) nachNr[g.nr] = g; }));
    return inAbschnitt(h, 'kin2', b => {
      const o = /<ol class="kin2__liste">([\s\S]*?)<\/ol>/.exec(b);
      if (!o) throw new Error('list «Die Karte.» of KINILAW not found');
      const a0 = o.index + '<ol class="kin2__liste">'.length, seite = {};
      let x; LI_RE.lastIndex = 0; while ((x = LI_RE.exec(o[1]))) seite[n(x[1])] = x[1];
      const li = [];
      neu.forEach(([, gs]) => gs.forEach(g => {
        const g0_ = nachNr[g.nr], name = g0_ && n(g0_.name) === n(g.name) && Object.prototype.hasOwnProperty.call(seite, n(g0_.name)) ? seite[n(g0_.name)] : null;
        const rechts = [e(g.sorte), e(preis(g.preis))].filter(Boolean).join(' · ');
        li.push('<li class="sw" style="--i:' + (li.length + 1) + '"><b>' + (name !== null ? name : e(g.name)) + '</b><span>' + rechts + '</span></li>');
      }));
      return b.slice(0, a0) + li.join('') + b.slice(a0 + o[1].length);
    });
  }
  function block(rubriken) {
    let r = '', i = 0;
    for (const [name, gs] of rubriken) {
      if (!gs.length) continue;
      let zeilen = '';
      for (const g of gs) { i++; const d = g.beschreibung ? '<small>' + e(g.beschreibung) + '</small>' : ''; zeilen += '<li class="sw" style="--i:' + i + '"><b>' + e(g.name) + d + '</b><span>' + e(preis(g.preis)) + '</span></li>'; }
      r += '<div class="ck__g"><h4 class="ck__h sw">' + e(name) + '</h4><ol class="ck__l">' + zeilen + '</ol></div>';
    }
    return r ? '<div class="ck"><h3 class="t3 sw">Die Karte.</h3><div class="ck__r">' + r + '</div></div>' : '';
  }
  function restaurant(z, m, h) {
    const a = new RegExp('<section class="[^"]*" id="' + z + '"').exec(h);
    if (!a) throw new Error('section ' + z + ' not found');
    const ende = index(h, '</section>', a.index), knopf = rfind(h, '<div class="mitte">', a.index, ende);
    if (knopf < 0) throw new Error(z + ': «Tisch anfragen» not found');
    return h.slice(0, knopf) + block(gerichteKarte(m, z)) + h.slice(knopf);
  }
  function restaurantsSeite(m, g0, h) {
    h = kinilaw(m, g0, h);
    for (const z of ['marisma', 'arve']) h = restaurant(z, m, h);
    const k = index(h, '</head>', 0);
    return h.slice(0, k) + STIL + h.slice(k);
  }
  const BAUER = { 'restaurants.html': restaurantsSeite };

  // ---------------------------------------------------------------- Grundseite der Menüseite (carte-F70, 10.12.2026; web.py _grundseite, _mit_grund)
  // Die Menüseite ändert nur, was sich seit dem Grundstand an einem Gericht geändert hat, und braucht dafür die Seite der Website. Online ist die «Seite von heute»
  // nach einem Veröffentlichen die gebaute Seite: Wurde danach eine frühere Fassung zurückgeholt (gleich dem Grundstand), blieb die Änderung auf menu.html stehen.
  // Darum trägt jede gebaute Menüseite, die von der Seite der Website abweicht, deren ursprüngliche Stellen als Kommentar vor </body>; vor jedem Bau wird daraus
  // die Seite der Website zurückgesetzt. Passt der Kommentar nicht mehr zur Seite (z. B. in Edit website geändert), gilt die Seite, wie sie ist.
  const GRUND_RE = /<!--carte-grund ([^<>]*)-->\n?/;
  const stuecke = h => h.split(/(?=<li |<\/ol>|<div class="ck">|<div class="mitte">|<style id="carte-karte">|<\/head>|<\/section>)/).filter(Boolean);
  function fnv(s) { const b = new TextEncoder().encode(s); let x = 0x811c9dc5; for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; } return x; }
  const GE = { '%': '%25', '-': '%2D', '<': '%3C', '>': '%3E' }, GU = { '25': '%', '2D': '-', '3C': '<', '3E': '>' };
  function grundseite(h) {
    const x = GRUND_RE.exec(h);
    if (!x) return h;
    const ohne = h.slice(0, x.index) + h.slice(x.index + x[0].length);
    let d; try { d = JSON.parse(x[1].replace(/%(25|2D|3C|3E)/g, (y, c) => GU[c])); } catch (er) { return ohne; }
    const t = stuecke(ohne);
    if (!d || !Array.isArray(d.h) || t.length !== d.n) return ohne;
    for (const [i, k, f] of d.h) if (fnv(t.slice(i, i + k).join('')) !== f) return ohne;
    for (let j = d.h.length - 1; j >= 0; j--) { const [i, k, , alt] = d.h[j]; t.splice(i, k, alt); }
    return t.join('');
  }
  function mitGrund(grund, neu) {
    if (grund === neu) return neu;
    const a = stuecke(grund), b = stuecke(neu);
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
    const A = a.slice(p, a.length - s), B = b.slice(p, b.length - s), N = A.length, M = B.length, Z = M + 1, L = new Int32Array((N + 1) * Z);
    for (let i = N - 1; i >= 0; i--) for (let j = M - 1; j >= 0; j--) L[i * Z + j] = A[i] === B[j] ? L[(i + 1) * Z + j + 1] + 1 : Math.max(L[(i + 1) * Z + j], L[i * Z + j + 1]);
    const st = []; let i = 0, j = 0;
    while (i < N || j < M) {
      if (i < N && j < M && A[i] === B[j]) { i++; j++; continue; }
      const i0 = i, j0 = j;
      while ((i < N || j < M) && !(i < N && j < M && A[i] === B[j])) { if (j < M && (i === N || L[i * Z + j + 1] >= L[(i + 1) * Z + j])) j++; else i++; }
      st.push([p + j0, j - j0, fnv(B.slice(j0, j).join('')), A.slice(i0, i).join('')]);
    }
    const marke = '<!--carte-grund ' + JSON.stringify({ n: b.length, h: st }).replace(/[%<>-]/g, c => GE[c]) + '-->\n', k = neu.lastIndexOf('</body>');
    return k < 0 ? neu + marke : neu.slice(0, k) + marke + neu.slice(k);
  }

  function bau(karten, grundKarten, seiten) {
    const m = menue(karten), g0 = menue(grundKarten || {}), aus = {}, warn = [];
    for (const datei of SEITEN) {
      if (seiten[datei] == null) { if (datei === 'restaurants.html') throw new Error('website build stopped: the restaurants page of the website has changed its layout'); continue; }
      const h = grundseite(seiten[datei]);
      try { const neu = BAUER[datei](m, g0, h); aus[datei] = mitGrund(h, neu); }
      catch (x) {
        if (datei === 'restaurants.html') throw new Error('website build stopped: the restaurants page of the website has changed its layout');
        aus[datei] = h; warn.push(datei + ': the page has a different layout, its lists stay as they are');
      }
    }
    return { seiten: aus, warn: [...new Set(warn)], menue: m };
  }
  const geaendert = (alt, neu) => SEITEN.filter(s => neu[s] != null && alt[s] !== neu[s]);

  // ---------------------------------------------------------------- Gerichte (gerichte.py)
  const NORM = t => strip(String(t == null ? '' : t).replace(/\s+/g, ' ')).toUpperCase();
  function gericht(nn) {
    const zeile = alle(nn, 'sb-zeile')[0] || nn;
    const vari = alle(nn, 'sb-var').map(v => [eins(v, 'sb-vn'), eins(v, 'sb-preis')]);
    return { name: eins(zeile, 'sb-pn'), nr: eins(zeile, 'sb-nr'), marken: split(eins(zeile, 'sb-k')), preis: eins(zeile, 'sb-preis'), varianten: vari.filter(x => x[0] || x[1]), beschreibung: eins(nn, 'sb-t') };
  }
  function liste(z, d) {
    const aus = [], st = { rubrik: '', unter: '' };
    (d.seiten || []).forEach((s, i) => {
      if (s.aus) return;
      const geh = (x, pfad, seite) => {
        if (!istEl(x)) return;
        const kl = klasse(x);
        if (kl.includes('sb-h')) { st.rubrik = strip(text(x)); st.unter = ''; return; }
        if (kl.includes('sb-zw')) { st.unter = strip(text(x)); return; }
        if (kl.includes('sb-g')) { const g = gericht(x); if (g.name || g.preis || g.varianten.length) aus.push(Object.assign({ id: z + '|' + pfad, karte: z, karte_name: d.name || z, seite, pfad, rubrik: st.rubrik, unter: st.unter }, g)); return; }
        x.a.slice(2).forEach((y, j) => geh(y, pfad + '.a.' + (j + 2), seite));
      };
      s.a.slice(1).forEach((y, j) => geh(y, 'seiten.' + i + '.a.' + (j + 1), i + 1));
    });
    return aus;
  }
  const alleG = karten => Object.keys(karten).flatMap(z => liste(z, karten[z]));
  function knoten(d, pfad) { let x = d; for (const t of pfad.split('.')) x = /^\d+$/.test(t) ? x[+t] : x[t]; return x; }
  function setzeText(el, t) {
    const traeger = x => {
      if (!x || typeof x !== 'object' || x.fn !== 'el') return null;
      if (x.a.slice(2).some(y => typeof y === 'string')) return x;
      for (const y of x.a.slice(2)) { const r = traeger(y); if (r) return r; }
      return x.a.length === 2 ? x : null;
    };
    const tr = traeger(el); if (!tr) return false;
    const rest = tr.a.slice(2).filter(y => typeof y !== 'string');
    tr.a.splice(2, tr.a.length - 2, t, ...rest);
    return true;
  }
  function preisForm(v) {
    const t = strip(String(v == null ? '' : v)).replace(/^\s*(?:₱|€|php|eur)\s*|\s*(?:php|₱|€|eur)\s*$/gi, '');
    const einsP = x => { const mm = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(strip(x)); if (!mm) return null; return mm[2] && parseInt(mm[2], 10) ? mm[1] + ',' + mm[2].padEnd(2, '0') : mm[1]; };
    const tl = t.split('/').map(einsP);
    return tl.some(x => x === null) ? t : tl.join(' / ');
  }
  function setze(d, pfad, neu) {
    const nn = knoten(d, pfad), zeile = alle(nn, 'sb-zeile')[0] || nn, fertig = [];
    if (neu.name != null) { const el = alle(zeile, 'sb-pn'); if (el.length && setzeText(el[0], strip(String(neu.name)))) fertig.push('name'); }
    if (neu.preis != null) { const el = alle(zeile, 'sb-preis'); if (el.length && setzeText(el[0], preisForm(neu.preis))) fertig.push('preis'); }
    if (neu.beschreibung != null) { const el = alle(nn, 'sb-t'); if (el.length && setzeText(el[0], strip(String(neu.beschreibung)))) fertig.push('beschreibung'); }
    if (neu.varianten && neu.varianten.length) {
      alle(nn, 'sb-var').forEach((v, i) => {
        const x = neu.varianten[i]; if (!x) return;
        if (x[0] != null && alle(v, 'sb-vn').length) setzeText(alle(v, 'sb-vn')[0], strip(String(x[0])));
        if (x[1] != null && alle(v, 'sb-preis').length) setzeText(alle(v, 'sb-preis')[0], preisForm(x[1]));
      });
      fertig.push('varianten');
    }
    return fertig;
  }
  const WEBSEITEN = [['restaurants.html', 'Restaurants']];
  const preisText = g => g.preis || g.varianten.filter(v => v[1]).map(v => v[1]).join(' / ');
  const gleich = (g, k) => NORM(g.name) === k;   // Weg wie KINILAW: gleich ist, was gleich heisst; der Preis zählt nicht
  function stehtAuf(h, name) {
    const w = NORM(name).replace(/\s*\/\s*/g, '/'), w2 = w.replace(/\s*\(\s*[\d.]+%\s*\)$/, '');
    const re = />([^<>]+)</g; let x;
    while ((x = re.exec(h))) {
      const t = NORM(unescape(x[1]).replace(/\u00ad/g, '')).replace(/\s*\/\s*/g, '/'), t2 = t.replace(/\s*\([^()]*\)$/, '');
      if (t === w || t === w2 || t2 === w || t2 === w2 || [w, w2].some(y => new RegExp('(^|, )' + reEsc(y) + '(, | AND |$)').test(t))) return true;
    }
    return false;
  }
  function stellen(karten, name, seiten, preis) {
    const k = NORM(name), ag = alleG(karten);
    const treffer = k ? ag.filter(g => gleich(g, k, preis)) : [];
    const andere = ag.filter(g => k && NORM(g.name) === k && !treffer.includes(g)).map(g => ({ karte: g.karte, karte_name: g.karte_name, seite: g.seite, rubrik: g.rubrik, preis: preisText(g), id: g.id }));
    const st = treffer.map(g => ({ art: 'pdf', karte: g.karte, karte_name: g.karte_name, seite: g.seite, rubrik: g.rubrik, preis: preisText(g), varianten: g.varianten, id: g.id, text: g.karte_name + '-PDF, Seite ' + g.seite }));
    if (treffer.length && seiten) for (const [datei, tt] of WEBSEITEN) { const h = seiten[datei]; if (h && stehtAuf(h, name)) st.push({ art: 'website', seite: datei, titel: tt, text: 'Website: ' + tt }); }
    return { name, n: st.length, stellen: st, andere, text: st.map(s => s.text).join(', ') };
  }
  function aendern(karten, name, neu, nur, ohne, preis) {
    const k = NORM(name), aus = {};
    for (const z of Object.keys(karten)) {
      if (z === ohne) continue;
      let nd = null;
      for (const g of liste(z, karten[z])) {
        if (!gleich(g, k, preis) || (nur && nur.length && !nur.includes(g.id))) continue;
        if (!nd) nd = JSON.parse(JSON.stringify(karten[z]));
        const ohneP = Object.assign({}, neu); delete ohneP.preis;
        setze(nd, g.pfad, preis == null || NORM(preisText(g)) === NORM(preis) ? neu : ohneP);
      }
      if (nd) aus[z] = nd;
    }
    return aus;
  }
  function schreibweise(h) {   // carte.py _web_schreibweise(): Schreibweise der Gerichte auf restaurants.html (Liste «Die Karte.» von KINILAW)
    const aus = {}, re = /<li class="sw"[^>]*><b>(.*?)<\/b>/g; let x;
    while ((x = re.exec(h || ''))) { const t = strip(unescape(x[1].replace(/<[^>]+>/g, '')).replace(/\u00ad/g, '')); if (t) { const s = NORM(t).replace(/\s*\/\s*/g, '/'); if (!(s in aus)) aus[s] = t; } }
    return aus;
  }
  function gerichteListe(karten, menuHtml) {
    const w = schreibweise(menuHtml);
    return { gerichte: alleG(karten).map(g => Object.assign({}, g, { preis_text: preisText(g), anzeige: w[NORM(g.name).replace(/\s*\/\s*/g, '/')] || g.name })) };
  }

  wurzel.CarteWeb = { KARTEN, SEITEN, menue, bau, geaendert, G: { liste, alle: alleG, stellen, aendern, setze, preis_form: preisForm, preis_text: preisText, NORM, schreibweise, gerichteListe } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
