/* Sticker editor · Reihen gleichmässig verteilen (Fehlerbuch 10a, 20.10.2026: «gleich viele je Reihe, die letzte Reihe mittig: keine Reihe
   mit grosser Lücke»; CLAUDE.md «keine halb leeren Reihen»). Die Raster der Vorlage füllen von links auf; hier wird je Raster die Zahl der
   Spalten wie in der Vorlage bestimmt (Mindestbreite, höchstens so viele wie dort), dann auf die nötigen Reihen gleichmässig verteilt
   (26 → 4·6 + 2 wird 4 je Reihe mit der letzten mittig, 15 Farben → 5 · 5 · 5, 5 Formen → 3 + 2 mittig). */
(function () {
  'use strict';
  const schmal = () => innerWidth <= 900;
  /* Spalten wie in der Vorlage: [Mindestbreite, höchstens] oder feste Zahl je Breite */
  const REGELN = [
    /* Abnahme 28.11.2026: «Brand elements» am Handy. Drei Karten nebeneinander waren je 111 px breit, die Wortmarke war angeschnitten und der Text
       lief über sechs Zeilen mit ein, zwei Wörtern. Dort stehen die Karten untereinander, jede über die ganze Breite. */
    ['#elementRaster', () => schmal() ? { min: 300, max: 1 } : { min: 210, max: 4 }],
    ['#start .ms-raster', () => schmal() ? 2 : { min: 210, max: 4 }],
    ['#arten', () => innerWidth <= 640 ? 1 : innerWidth <= 1100 ? 2 : 3],
    ['#farbSeite .sk-farbfelder', () => ({ min: 130, max: 6 })],
    ['.links .sk-farbfelder', () => 2],
    ['.sk-elemente', () => 2],
    ['.sk-fotos', () => 3]
  ];
  const beob = window.ResizeObserver ? new ResizeObserver(e => requestAnimationFrame(() => e.forEach(x => verteile(x.target)))) : null, gesehen = new WeakSet();
  function regel(el) { for (const [s, f] of REGELN) if (el.matches(s)) return f(); return null; }
  /* Spaltenzahl wählen (Prüfung 22.11.2026, Punkt 4: «die letzte Reihe eines Rasters ist immer voll», «keine Karte allein»):
     Kandidaten c (wie die Vorlage), c+1 (wenn die Karten dann noch mindestens 70 % der Mindestbreite haben) und c−1 (nur ab 3 Spalten).
     Gut ist eine Aufteilung, die aufgeht, oder deren kurze Reihen höchstens eine Karte weniger haben und zu mindestens drei Vierteln voll sind.
     Geht die Spaltenzahl der Vorlage gut auf, bleibt sie; sonst gewinnt unter den guten die mit den wenigsten leeren Plätzen. */
  /* Robert 23.11.2026 (Fehlerbuch 10a, «nie eine halb leere Reihe», 1280/1440/1728/1920/390): feste Spaltenzahl nach Anzahl, jede Reihe voll.
     Kandidaten nahe an der Spaltenzahl der Vorlage (c, c+1, c−1, c+2 …), solange die Karten breit genug bleiben; geht keine auf, alle in einer Reihe
     (wenige Stücke) oder untereinander. Keine kurzen, mittigen Reihen mehr. */
  function wahl(n, c, W, g, r) {
    const breit = k => k === 1 || (typeof r === 'number' ? (W - (k - 1) * g) / k >= 100 : (W - (k - 1) * g) / k >= r.min * 0.7);
    const kand = [c, c + 1, c - 1, c + 2, c - 2, c + 3].filter((k, i, a) => k >= 2 && a.indexOf(k) === i && breit(k));
    for (const k of kand) if (n % k === 0 && n >= k) return { je: k, reihen: n / k, leer: 0 };
    if (n > 1 && n <= c + 3 && breit(n)) return { je: n, reihen: 1, leer: 0 };
    /* Robert 05.12.2026 («wieder eiskalt die Leerraumregel missachtet», Colours & fonts: 17 Farben standen einzeln je Reihe über die ganze Breite):
       geht keine Spaltenzahl auf, bleibt es bei der Spaltenzahl nahe der Vorlage mit der vollsten letzten Reihe, und deren Stücke werden breiter,
       bis die Reihe voll ist (Klasse sk-dehn). Nie mehr eines je Reihe, wenn mehrere nebeneinander passen. */
    if (n > 1 && c > 1) {
      let best = null;
      for (const k of [c, c - 1, c + 1].filter(k => k >= 2 && (k === c || (typeof r === 'number' ? breit(k) : (W - (k - 1) * g) / k >= r.min)))) { const rest = n % k, voll = rest / k; if (!best || voll > best.voll) best = { k, voll }; }   // nahe an der Vorlage, sonst wird es eng
      return { je: best.k, reihen: Math.ceil(n / best.k), leer: 0, dehnen: n % best.k };
    }
    return { je: 1, reihen: n, leer: 0 };
  }
  /* Kategoriewechsel flüssig (Robert 05.12.2026): ein Raster, dessen Breite und Kartenzahl gleich geblieben sind, wird nicht neu verteilt (vorher nach
     jeder kleinen Änderung der Übersicht jedes Raster, abwechselnd messen und schreiben, bis 250 ms Stillstand) */
  const zuletzt = new WeakMap();
  function verteile(el, breite) {
    const r = regel(el); if (r == null) return;
    const W = breite != null ? breite : el.clientWidth; if (!W) return;
    let karten = [...el.children].filter(k => !k.hidden && !k.matches('p,.sk-leerhinweis,.sk-such-weg'));   // sticker-F34: von der Suche ausgeblendete zählen nicht
    const sig = W + '|' + karten.length + '|' + karten.map(k => k.dataset.id || k.dataset.form || k.dataset.vorlage || k.dataset.element || '').join(',') + '|' + JSON.stringify(r);
    if (zuletzt.get(el) === sig && el.classList.contains('sk-vert')) return;
    zuletzt.set(el, sig);
    if (!el.classList.contains('sk-vert')) {   // Abstand der Vorlage übernehmen, bevor das Raster zur Reihe wird
      const cs = getComputedStyle(el); el.style.setProperty('--sk-gap', (parseFloat(cs.columnGap) || 0) + 'px'); el.classList.add('sk-vert');
    }
    const g = parseFloat(el.style.getPropertyValue('--sk-gap')) || 0;
    let c = typeof r === 'number' ? r : Math.max(1, Math.min(r.max, Math.floor((W + g) / (r.min + g))));
    /* Robert 05.12.2026: «bei 2 bis 3 ist dann Add New Sticker, aber bei den Rest dann nicht». Die Karte «New sticker» steht jetzt in jedem Raster
       (vorher fiel sie weg, wenn die Reihe ohne sie aufging). Spaltenzahl nahe der Vorlage; geht sie mit der Karte nicht auf, füllt die Karte den Rest
       der letzten Reihe (eine bis zwei Spalten breit), nie eine halb leere Reihe. */
    const neu = karten.find(k => k.classList.contains('sk-neu'));
    /* Sticker bleiben von links nach rechts gleich gross. Ist die letzte Reihe höchstens halb voll, füllt «New sticker» den übrigen Platz.
       Raster ohne diese Karte werden wie die übrigen Listen nach ihrer Kartenzahl verteilt. */
    /* Areas (10.12.2026, Leerraum-Regel): feste Spaltenzahl nach Anzahl, alle Karten gleich gross von links nach rechts, keine gestreckt, kein leerer Platz.
       Gewählt wird die Spaltenzahl nahe der Vorlage, die mit «New sticker» aufgeht; geht keine auf, steht die Karte in diesem Raster nicht
       (neue Sticker gibt es weiter über «New» im Kopf und «New from a shape»), dann geht die Zahl der Sticker auf (eine der beiden Zahlen ist gerade). */
    if (el.matches('#start .ms-raster') && neu) {
      neu.style.removeProperty('--sk-span');
      const tot = karten.length, breitK = k => (W - (k - 1) * g) / k >= (typeof r === 'number' ? 100 : r.min * 0.7);
      const nah = typeof r === 'number' ? [c] : [c, c - 1, c + 1, c + 2, c - 2, c + 3].filter((k, i, a) => k >= 3 && a.indexOf(k) === i && (k === c || breitK(k)));
      const geht = (n, l) => l.find(k => n >= k && n % k === 0);
      let sp = geht(tot, nah), weg = false;
      if (!sp) { sp = geht(tot - 1, nah); weg = !!sp; }
      if (!sp && c > 2) { sp = geht(tot, [2]); if (!sp) { sp = geht(tot - 1, [2]); weg = !!sp; } }
      if (!sp) sp = tot <= c ? tot : Math.max(1, c);
      neu.classList.toggle('sk-fueller-weg', weg);
      c = sp;
      if (el.style.getPropertyValue('--sk-sp') !== String(c)) el.style.setProperty('--sk-sp', c);
      karten.forEach(k => k.classList.remove('sk-kurz-a', 'sk-kurz-z', 'sk-dehn'));
      return;
    }
    if (neu) {
      neu.classList.remove('sk-fueller-weg'); neu.style.removeProperty('--sk-span');
      const breitK = k => (typeof r === 'number' ? (W - (k - 1) * g) / k >= 100 : (W - (k - 1) * g) / k >= r.min * 0.7);
      /* sticker-F13 (Prüfung 07.12.2026): eine feste Spaltenzahl (am Handy 2) gilt auch mit der Karte «New sticker»; vorher wählte die Rechnung bei 390 px drei Spalten
         zu 105 px, Name und Zeile darunter brachen Wort für Wort um */
      const tot = karten.length, kand = (typeof r === 'number' ? [c] : [c, c + 1, c - 1]).filter((k, i, a) => k >= 2 && a.indexOf(k) === i && (k === c || breitK(k)));
      let best = null;
      for (const k of kand) { const rest = tot % k, span = rest ? k - rest + 1 : 1; if (!best || span < best.span || (span === best.span && Math.abs(k - c) < Math.abs(best.k - c))) best = { k, span }; }
      if (!best) best = { k: Math.max(1, c), span: 1 };
      if (el.style.getPropertyValue('--sk-sp') !== String(best.k)) el.style.setProperty('--sk-sp', best.k);
      if (best.span > 1) neu.style.setProperty('--sk-span', best.span);
      karten.forEach(k => k.classList.remove('sk-kurz-a', 'sk-kurz-z'));
      return;
    }
    const n = karten.length || 1, { je, reihen, leer, dehnen } = wahl(n, c, W, g, r);
    if (el.style.getPropertyValue('--sk-sp') !== String(je)) el.style.setProperty('--sk-sp', je);
    karten.forEach((k, i) => k.classList.toggle('sk-dehn', !!dehnen && i >= n - dehnen));
    /* kurze Reihen ans Ende, mittig: erste und letzte Karte je eine halbe Spalte Rand, dann bricht die Reihe genau dort um */
    karten.forEach(k => k.classList.remove('sk-kurz-a', 'sk-kurz-z'));
    if (leer > 0 && je > 1) {
      const voll = reihen - leer;
      for (let i = 0; i < leer; i++) { const a = voll * je + i * (je - 1), z = a + je - 2; if (karten[a]) karten[a].classList.add('sk-kurz-a'); if (karten[z]) karten[z].classList.add('sk-kurz-z'); }
    }
  }
  function suche() {
    /* nur sichtbare Raster, erst alle messen, dann schreiben (kein Messen nach jedem Schreiben) */
    const l = [];
    REGELN.forEach(([s]) => document.querySelectorAll(s).forEach(el => { if (beob && !gesehen.has(el)) { gesehen.add(el); beob.observe(el); } if (!el.closest('[hidden]') && l.indexOf(el) < 0) l.push(el); }));
    const w = l.map(el => el.clientWidth);
    l.forEach((el, i) => verteile(el, w[i]));
  }
  let uhr = 0;
  const bald = () => { if (uhr) return; uhr = requestAnimationFrame(() => { uhr = 0; suche(); }); };
  function los() { suche(); const mo = new MutationObserver(bald); ['#start', '.links'].forEach(s => { const e = document.querySelector(s); if (e) mo.observe(e, { childList: true, subtree: true }); }); addEventListener('resize', bald); }   // nur Übersicht und linke Platte beobachten, nicht das Blatt beim Ziehen
  window.SKReihen = { verteile, suche };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
