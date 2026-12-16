/* Sticker editor · Karten ruhen in verborgenen Ansichten (Oberchat 06.12.2026, LEISTUNG.md: jeder Wechsel unter 50 ms je Bild).
   Gemessen in WebKit: Beim Wechsel in «Areas» oder «All stickers» rechnete der Browser die Gestaltung aller rund 2900 Teile der Karten neu, auch der Karten
   weit unter dem Bild (etwa 32 ms von 50). Jetzt ruht der Inhalt jeder Karte, solange ihre Ansicht verborgen ist.
   - Jede Karte merkt sich ihre Höhe, wenn ihre Ansicht ganz zu sehen war; ruhend behält sie diese Höhe, das Raster steht also wie vorher.
   - Beim Wechsel werden noch vor dem ersten Bild der neuen Ansicht die Karten im Bild und 240 px darum geweckt (gleicher erster Blick wie bisher).
     Kennt eine Karte ihre Höhe noch nicht (erster Besuch), wird von oben her in Vierergruppen geweckt, bis das Bild und der Rand darunter gefüllt sind.
   - Auch die Kacheln der Übersicht (.ms-wochen, Oberchat 06.12.2026): der Block reicht weit unter das Bild; beim ersten Rückweg malte der Auftritt ihn
     zum ersten Mal ganz, mit rund 60 Sticker-Vorschauen (73–81 ms). Ihre Grösse gibt das Raster fest vor.
   - Die übrigen folgen, wenn die Auftritte der Ansicht fertig sind, in Päckchen zu 6 je Bild, die nächsten zuerst; dabei verschiebt sich nichts, was schon zu
     sehen ist. Scrollt man vorher, weckt ab dem ersten Scrollen ein Beobachter jede Karte eine Bildhöhe vor ihrem Eintritt. */
(function () {
  'use strict';
  const SEL = '.ms-raster > *, .ms-wochen > .wo', PAKET = 4, NACH = 6, RAND = 240;
  const SCHICHT = '[data-sk-halt], [data-fd], [data-fd-a], [data-fd-k], [data-fd-z] img, [data-fd] .wo__bild, [data-fd] > .ms-bue__foto img, [data-fd] .fg-abt__foto', SCHICHT_JE = 4;
  let lauf = 0;
  const kennt = el => el.__skH && el.__skW === innerWidth;
  function ruhe(el) { el.classList.add('sk-ruht'); if (kennt(el)) el.style.height = el.__skH + 'px'; }
  function wach(el) { el.classList.remove('sk-ruht'); if (el.style.height) el.style.height = ''; if (io) io.unobserve(el); }
  let io = null;
  function beobachter(fl) { if (!io && 'IntersectionObserver' in window) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.classList.contains('sk-ruht')) wach(e.target); }), { root: fl || null, rootMargin: '100% 0px' }); }
  function ruhen(wurzel) { wurzel.querySelectorAll(SEL + ':not(.sk-ruht)').forEach(ruhe); }
  /* neu Gezeichnetes in einer verborgenen Ansicht ruht gleich (läuft vor dem nächsten Bild) */
  function beobachte() {
    const w = document.getElementById('startWahl'); if (!w) return;
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1 || !n.closest('[hidden]')) continue; if (n.matches(SEL)) ruhe(n); else ruhen(n); } })
      .observe(w, { childList: true, subtree: true });
    w.querySelectorAll(':scope > [hidden]:not([data-sk-raus])').forEach(ruhen);   // die eben ausgeblendete Ansicht wird erst nach dem Abbau zur Ruhe gelegt (start.js)
  }
  /* Höhen merken, sobald die Ansicht ganz wach ist (Layout-Höhe ohne die Bewegung der Auftritte) */
  function merke(ansicht, nr) { requestAnimationFrame(() => { if (nr !== lauf || ansicht.hidden) return; const W = innerWidth; ansicht.querySelectorAll(SEL).forEach(el => { const h = el.offsetHeight; if (h) { el.__skH = h; el.__skW = W; } }); }); }
  /* start.js ruft das gleich nach dem Tausch der Ansicht, vor dem Setzen der Scroll-Lage (fl = Scrollkasten, y0 = Lage vor dem Wechsel) */
  function wechsel(neu, fl, y0) {
    const w = document.getElementById('startWahl'); if (!w || !neu) return;
    const vor = neu.__skBereit;
    if (!vor) w.querySelectorAll(':scope > [hidden]:not([data-sk-raus])').forEach(ruhen);   // die eben ausgeblendete Ansicht wird erst nach dem Abbau zur Ruhe gelegt (start.js)
    neu.__skBereit = 0; neu.querySelectorAll(':scope > [data-sk-zu]').forEach(c => c.removeAttribute('data-sk-zu'));
    neu.querySelectorAll(':scope > [data-sk-halt], :scope > .nl-held > [data-sk-halt]').forEach(c => c.removeAttribute('data-sk-halt'));   // Auftritt der Teile beginnt jetzt
    if (vor) setTimeout(() => neu.querySelectorAll('[data-sk-schicht]').forEach(el => el.removeAttribute('data-sk-schicht')), 400);
    else neu.querySelectorAll('[data-sk-schicht]').forEach(el => el.removeAttribute('data-sk-schicht'));   // abgebrochenes Vorbereiten: keine Ebenen-Hinweise stehen lassen
    const nr = ++lauf, alle = [...neu.querySelectorAll(SEL)], l = alle.filter(el => el.classList.contains('sk-ruht'));
    if (!l.length) { merke(neu, nr); return; }
    let rest, H, von, bis;
    if (vor) rest = l;   // vorbereitet (bereite): das erste Bild ist schon wach
    else if ((H = fl ? fl.clientHeight : innerHeight, von = (y0 || 0) - RAND, bis = (y0 || 0) + H + RAND, l.every(kennt))) {   // Höhen bekannt: nur die Karten im Ausschnitt wecken (erst alles lesen, dann schreiben)
      const oben = fl ? fl.getBoundingClientRect().top : 0, rs = l.map(el => el.getBoundingClientRect());
      const jetzt = []; rest = [];
      l.forEach((el, k) => { const t = rs[k].top - oben + (y0 || 0), b = rs[k].bottom - oben + (y0 || 0); if (b > von && t < bis) jetzt.push(el); else rest.push([t >= bis ? t - bis : von - b, el]); });
      jetzt.forEach(wach);
      rest = rest.sort((a, b) => a[0] - b[0]).map(x => x[1]);
    } else {   // erster Besuch: von oben her, je 4, bis das Bild und der Rand darunter gefüllt sind
      const oben = fl ? fl.getBoundingClientRect().top - fl.scrollTop : 0;
      let i = 0;
      while (i < l.length) { const ende = Math.min(i + PAKET, l.length); for (; i < ende; i++) wach(l[i]); if (l[i - 1].getBoundingClientRect().top - oben > bis) break; }
      rest = l.slice(i);
    }
    /* der Rest: wenn die Auftritte der Ansicht fertig sind (frühestens 950 ms, höchstens 4 s; währenddessen malt der Browser jede geweckte Karte sofort mit,
       gemessen 58–89 ms für 6 Kacheln, danach 1 ms je Karte), dann je Bild ein kleines
       Päckchen. Scrollt man vorher, weckt ab dem ersten Scrollen der Beobachter jede Karte eine Bildhöhe vor ihrem Eintritt (vorher nicht: er weckte sonst
       sofort alles in der nächsten Bildhöhe, mitten im Auftritt). */
    let beob = false;
    const beobachte = () => { if (beob || nr !== lauf) return; beob = true; beobachter(fl); rest.forEach(el => { if (io && el.classList.contains('sk-ruht')) io.observe(el); }); };
    (fl || window).addEventListener('scroll', beobachte, { once: true, passive: true });
    let i = 0;
    const schritt = () => { if (nr !== lauf) return; for (let k = 0; k < NACH && i < rest.length; i++) if (rest[i].classList.contains('sk-ruht')) { wach(rest[i]); k++; } if (i < rest.length) requestAnimationFrame(schritt); else merke(neu, nr); };
    const t0 = performance.now();
    const warte = () => { if (nr !== lauf) return; let laeuft = false; try { laeuft = neu.getAnimations({ subtree: true }).some(x => x.playState === 'running'); } catch (e) { }
      if (laeuft && performance.now() - t0 < 4000) return setTimeout(warte, 200); beobachte(); requestAnimationFrame(schritt); };
    setTimeout(warte, 950);
  }
  /* Vorbereiten (Oberchat 06.12.2026, FLUESSIG.md: kein Bild über 20 ms): Während die alte Ansicht ausblendet, wird die neue unsichtbar eingesetzt
     (im selben Rasterfeld wie die alte, durchsichtig, Auftritte angehalten) und Teil für Teil geweckt, je Bild ein grosser Teil, dann die Karten im ersten Bild in Vierergruppen. Karten mit
     bekannter Höhe ausserhalb des ersten Bilds ruhen weiter. Danach ruft fertig() den Tausch auf; der Rest folgt wie bei wechsel() nach den Auftritten. */
  function bereite(neu, alt, fl, ziel, fertig) {
    const w = document.getElementById('startWahl'); if (!w || !neu) return fertig();
    const nr = ++lauf;
    w.querySelectorAll(':scope > [hidden]:not([data-sk-raus])').forEach(ruhen);   // die eben ausgeblendete Ansicht wird erst nach dem Abbau zur Ruhe gelegt (start.js)
    const teile = [...neu.children].filter(c => c.getElementsByTagName('*').length > 40);
    neu.querySelectorAll(':scope > *, :scope > .nl-held > *').forEach(c => c.setAttribute('data-sk-halt', ''));
    teile.forEach(c => c.setAttribute('data-sk-zu', ''));
    neu.setAttribute('data-sk-bereit', ''); neu.hidden = false; neu.__skBereit = nr;
    const H = fl ? fl.clientHeight : innerHeight, von = ziel - RAND, bis = ziel + H + RAND;
    const platz = () => { const a = alt.getBoundingClientRect(), f = fl ? fl.getBoundingClientRect().top - fl.scrollTop : 0; return a.top - f; };   // Lage der Ansicht im Scrollkasten
    let k = 0, l = null, i = 0;
    const schritt = () => {
      if (nr !== lauf) return;
      if (k < teile.length) { teile[k++].removeAttribute('data-sk-zu'); return requestAnimationFrame(schritt); }
      if (!l) l = [...neu.querySelectorAll(SEL)].filter(el => el.classList.contains('sk-ruht'));
      const p = platz(), oben = neu.getBoundingClientRect().top; let n = 0;
      while (i < l.length && n < PAKET) {
        const el = l[i++], r = el.getBoundingClientRect(), t = r.top - oben + p, b = r.bottom - oben + p;
        if (t >= bis) { i = l.length; break; }
        if (kennt(el) && b <= von) continue;   // Höhe bekannt und über dem Bild: ruht weiter
        wach(el); n++;
      }
      if (i < l.length) return requestAnimationFrame(schritt);
      if (!s) {   // Ebenen der Auftritte im ersten Bild vorher anlegen und malen lassen (sonst malt das Bild nach dem Tausch alle auf einmal)
        if (window.SK_OHNE_SCHICHT) return fertig();
        const o = neu.getBoundingClientRect().top;
        s = [...neu.querySelectorAll(SCHICHT)].filter(el => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const t = r.top - o + p, b = r.bottom - o + p; return b > ziel && t < ziel + H; });
      }
      for (let n2 = 0; n2 < SCHICHT_JE && j < s.length; n2++) s[j++].setAttribute('data-sk-schicht', '');
      if (j < s.length) return requestAnimationFrame(schritt);
      fertig();
    };
    let s = null, j = 0;
    requestAnimationFrame(schritt);
  }
  /* Vorwärmen der Übersicht (Oberchat 06.12.2026, erster Rückweg unter 50 ms): Der Browser malt jede Sticker-Vorschau beim ersten Mal langsam (Schrift, Fotos),
     danach aus dem Speicher. Die Kacheln, Karten und der Schlussteil unter dem Bild wurden beim Laden nie gemalt; kam man gescrollt zurück, malte der erste Rückweg sie alle
     auf einmal (80–99 ms, danach 34–40 ms). Darum werden sie nach dem Laden in Ruhezeiten einzeln, je zwei, einmal gemalt: als Kopie unter der Übersicht
     (die Übersicht liegt mit deckendem Grund darüber, man sieht nichts davon; Bildvergleich gleich), danach ist die Kopie wieder weg. */
  function vorwaermen() {
    const st = document.getElementById('start'), v = document.getElementById('msStart'); if (!st || !v) return;
    let l = null, i = 0, versuche = 0;
    const k = document.createElement('div'); k.setAttribute('aria-hidden', 'true'); k.inert = true;
    k.style.cssText = 'position:fixed;left:0;top:0;width:1200px;z-index:0;pointer-events:none;contain:layout paint;display:grid;grid-template-columns:repeat(4,280px)';
    const ruhig = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 150);
    const schritt = () => {
      if (!l) { const x = [...v.querySelectorAll(SEL + ', :scope > .nl-start-ende')]; if (!x.length) return ++versuche < 20 && setTimeout(() => ruhig(schritt), 500); l = x; }   // Übersicht noch nicht gezeichnet: später
      k.textContent = ''; if (i >= l.length) { k.remove(); return; }
      if (st.hidden || st.classList.contains('leiste-auf') || !document.documentElement.classList.contains('sk-da')) { k.remove(); return setTimeout(() => ruhig(schritt), 1000); }   // nur wenn die Übersicht offen und ruhig ist
      const neu = []; for (let n = 0; n < 2 && i < l.length; n++, i++) neu.push(l[i]);
      /* Fotos in den Vorschauen erst im Hintergrund entschlüsseln (sonst geschieht das beim Malen im Bild, gemessen 59–88 ms je Foto-Sticker) */
      const fotos = []; neu.forEach(el => el.querySelectorAll('image, img').forEach(b => { const u = b.getAttribute('href') || b.getAttribute('xlink:href') || b.getAttribute('src'); if (u && fotos.indexOf(u) < 0) fotos.push(u); }));
      Promise.all(fotos.map(u => { const b = new Image(); b.src = u; return b.decode ? b.decode().catch(() => { }) : null; })).then(() => {
        if (st.hidden) return ruhig(schritt);
        neu.forEach(el => { const c = el.cloneNode(true); c.classList.remove('sk-ruht'); c.removeAttribute('style'); c.style.height = (el.__skH || 300) + 'px'; c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.removeAttribute('id'); k.appendChild(c); });
        if (!k.isConnected) document.body.appendChild(k);
        requestAnimationFrame(() => requestAnimationFrame(() => ruhig(schritt)));
      });
    };
    setTimeout(() => ruhig(schritt), 3000);   // nach dem Ankommen (um 2,5 s läuft dort noch eigene Arbeit der Seite, gemessen 48 ms)
  }
  if (document.readyState === 'complete') vorwaermen(); else addEventListener('load', vorwaermen, { once: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beobachte); else beobachte();
  window.SKKarten = { wechsel, bereite, ruhen };
})();
