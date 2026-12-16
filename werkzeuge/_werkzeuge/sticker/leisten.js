/* Sticker editor · Leisten beim Scrollen und Zurück-Knopf (Robert 05.12.2026 über den Oberchat: «… wenn ich scrolle, dass die obere und untere Leiste
   verschwinden und wenn ich zurückscrolle, kommen sie wieder … Und ich möchte bitte unten links immer noch so einen Button haben, der erscheint auch, wenn
   ich zurückscrolle, wo ich so einen Zurück-Button habe … Der begleitet mich immer»).
   - Schwebende Leisten: unten die Speicher-/Stand-Leiste (#leiste), oben die Suchleiste der Übersicht (#start .ms-kopf). Runterscrollen → in 250 ms aus dem
     Bild, hochscrollen → zurück; ganz oben und ganz unten immer da; Bewegungen unter 8 px lösen nichts aus; beim Ziehen auf der Fläche des Editors nichts.
   - Zurück-Knopf unten links: rund, Linienpfeil ←, Name des Ziels («Back to Areas» …), Stil des Einklapp-Knopfs der Zentrale (Weiss 7 %, darüber 14 %).
     Ziel: die vorherige Ansicht im Werkzeug (Verlauf aus start.js), sonst das vorherige Werkzeug (Herkunft der Seite), sonst kein Knopf. Handy: nur Pfeil. */
(function () {
  'use strict';
  const H = document.documentElement;
  const NAMEN = { start: 'Overview', bereiche: 'Areas', galerie: 'All stickers', neu: 'New sticker', druck: 'Print files', elemente: 'Brand elements', farben: 'Sticker colours & fonts' };
  /* Herkunft über alle Werkzeuge (Oberchat 05.12.2026): zwischen den Ports gibt der Browser keine Herkunft mit. Jedes Werkzeug hängt beim Wechsel ?von=<Schlüssel>
     an (hier: sticker, uebergang.js), online zusätzlich sessionStorage «catgun-von». Erkannt werden Ordner- und Kleid-Schlüssel wie in Menus (carte.js). */
  const VON_KEY = { maison: 'zentrale', zentrale: 'zentrale', bureau: 'website', website: 'website', carte: 'karten', karten: 'karten', reception: 'gaeste', gaeste: 'gaeste', livre: 'marke', marke: 'marke',
    'markenbuch-editor': 'markeneditor', markeneditor: 'markeneditor', editor: 'markeneditor', imprimerie: 'druck', druck: 'druck', registre: 'besuche', besuche: 'besuche' };
  const VON_NAME = { zentrale: 'Control panel', website: 'Website', karten: 'Menus', gaeste: 'Guests', marke: 'Brand book', markeneditor: 'Brand editor', druck: 'Print & feed', besuche: 'Visitors' };
  const VON_ORDNER = { zentrale: 'maison', website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', druck: 'imprimerie', besuche: 'registre' };

  /* ---------- Leisten ein- und ausblenden ---------- */
  let zieht = false;
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#wirt, .mitte')) zieht = true; }, true);
  addEventListener('pointerup', () => { zieht = false; }, true); addEventListener('pointercancel', () => { zieht = false; }, true);
  const letzt = new WeakMap();
  function weg(an) { H.classList.toggle('sk-leisten-weg', an); }
  function gerollt(el) {
    if (zieht || document.body.classList.contains('sk-bau-offen')) return;
    const y = el === document ? (scrollY || H.scrollTop) : el.scrollTop, max = el === document ? H.scrollHeight - innerHeight : el.scrollHeight - el.clientHeight;
    if (!letzt.has(el)) { letzt.set(el, 0); }   // Ausgangspunkt: oben
    /* neu-1 (Nachprüfung 08.12.2026): das Fenster scrollt beim Öffnen eines Stickers von selbst zum Blatt (sticker-F02/F03); das ist kein Scrollen von Julie, die Leisten bleiben */
    if (window.SKSelbstGerollt && performance.now() < window.SKSelbstGerollt) { weg(false); letzt.set(el, y); return; }
    const vor = letzt.get(el), d = y - vor;
    if (y <= 10 || y >= max - 10) { weg(false); letzt.set(el, y); return; }
    if (Math.abs(d) < 8) return;
    weg(d > 0); letzt.set(el, y);
  }
  /* sticker-F37 (Prüfung 07.12.2026, alle-114): drei Scroll-Horcher massen und schrieben bei jedem Scroll-Ereignis (oft mehrere je Bild). Jetzt sammeln sie nur
     das Ziel; gemessen und geschrieben wird einmal je Bild (bild()). */
  const imBild = (() => { const aufgaben = new Map(); let plan = 0; return (k, f) => { aufgaben.set(k, f); if (!plan) plan = requestAnimationFrame(() => { plan = 0; const l = [...aufgaben.values()]; aufgaben.clear(); l.forEach(x => { try { x(); } catch (e) { } }); }); }; })();
  /* sticker-F68 (Prüfung 07.12.2026): statt drei Fängern auf dem Dokument ein einziger (unten, nach edPruef); er merkt nur das Ziel, alles andere einmal je Bild */
  /* Höhe der Reihe der Suchleiste für den Abstand oben im Inhalt (sticker.css, keine leeren Streifen 06.12.2026) */
  function kopfMass() { const s = document.getElementById('start'); if (!s) return; const k = s.querySelector('.ms-kopf'); const r = parseFloat(getComputedStyle(s).gridTemplateRows) || 0; const alt = s.style.getPropertyValue('--sk-kopf'); const neu = (k && k.offsetParent !== null ? r : 0) + 'px'; if (alt !== neu) s.style.setProperty('--sk-kopf', neu); }
  addEventListener('resize', kopfMass); addEventListener('load', kopfMass);   /* gemeinsam-F04 Teil 2: kein setTimeout(kopfMass) mehr, der Beobachter unten meldet die erste Höhe nach dem Layout */
  (function beob() { const k = document.querySelector('#start .ms-kopf'); if (!k) return setTimeout(beob, 200); new ResizeObserver(kopfMass).observe(k); })();
  /* Nachprüfung 08.12.2026 (zu neu-1): beim Tippen im Editor kommt die untere Leiste zurück, damit «Save» und der Stand im Bild sind; Scrollen blendet sie weiter aus */
  document.addEventListener('input', e => { const st = document.getElementById('start'); if (st && st.hidden && !(e.target.closest && e.target.closest('#start, #dialog'))) weg(false); }, true);
  /* Wechsel der Ansicht oder Editor: Leisten wieder da */
  const wieder = () => weg(false);

  /* ---------- Zurück-Knopf ---------- */
  function herkunft() {
    let v = null;
    try { const u = new URL(location.href); v = u.searchParams.get('von'); if (v !== null) { u.searchParams['delete']('von'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } } catch (e) { v = null; }
    if (!v) { try { v = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von'); (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).removeItem('catgun-von'); } catch (e) { /* ohne Speicher */ } }
    if (!v && document.referrer) { try { const r = new URL(document.referrer); if (!(r.origin === location.origin && r.pathname === location.pathname)) v = (/\/_werkzeuge\/([^/]+)\//.exec(r.pathname) || [])[1]; } catch (e) { v = null; } }
    const k = VON_KEY[v]; if (!k) return null;
    const url = ((window.WO_HAUS && WO_HAUS.wege) || {})[k] || '/tide-werkbank/werkzeuge/_werkzeuge/' + VON_ORDNER[k] + '/';
    return { name: VON_NAME[k], url };
  }
  const HER = herkunft();
  /* 06.12.2026 (Oberchat, wechsel/ZURUECK.md): der Knopf erscheint nur, wenn man aus einem anderen Werkzeug kam, und führt dorthin zurück */
  function ziel() {
    /* Im Editor (Robert 06.12.2026 über den Oberchat): zurück in die Liste, aus der der Sticker geöffnet wurde («Back to Bottle caps», «Back to All stickers») */
    const s = document.getElementById('start'), l = s && s.hidden && window.SKStart && SKStart.liste ? SKStart.liste() : null;
    if (l) return { name: l.name, los: () => SKStart.zurListe() };
    if (HER) return { name: HER.name, los: () => (window.SKUebergang ? SKUebergang.gehe(HER.url) : (location.href = HER.url)) };
    return null;
  }
  let knopf = null;
  let zeichne = function () {
    if (!knopf) {
      knopf = document.createElement('button'); knopf.type = 'button'; knopf.className = 'sk-zurueck'; knopf.hidden = true;
      knopf.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span></span>';
      knopf.addEventListener('click', () => { const z = ziel(); if (z) z.los(); });
    }
    const z = ziel(); knopf.hidden = !z || document.body.classList.contains('sk-bau-offen') || !zeile();
    if (z) { const t = 'Back to ' + (window.HAUS_T ? window.HAUS_T(z.name) : z.name);   /* KINILAW 11.12.2026: Ziel erst übersetzen («Back to All stickers» → «Zurück zu Alle Sticker») */ knopf.querySelector('span').textContent = t; knopf.setAttribute('aria-label', t); knopf.title = t; }
  };
  /* Lage (06.12.2026, wechsel/ZURUECK.md): rechts in der Kennzeile über dem Titel der sichtbaren Ansicht («STICKER EDITOR · THE CAT & GUN»), im Editor in dessen
     Kennzeile. Steht im Fluss der Zeile, nie schwebend, deckt nichts zu. */
  function zeile() {
    const s = document.getElementById('start');
    const l = s && !s.hidden ? [...s.querySelectorAll('.nl-hi > .nl-mono')] : [...document.querySelectorAll('.nl-ed-kicker')];
    return l.find(e => e.getClientRects().length) || null;
  }
  function lage() {
    if (!knopf) return;
    /* Im Editor (Robert 06.12.2026: «sitzt das komisch schief und … sieht das ja niemals jemand»): eigener Knopf in der Art der Pillen (nl-wk) oben in der
       Kopfkarte, bündig mit der Textkante, über der Kennzeile. In der Übersicht bleibt er, wie er war. */
    const s = document.getElementById('start'), ed = !(s && !s.hidden);
    knopf.classList.toggle('nl-wk', ed); knopf.classList.toggle('sk-zurueck--pille', ed);
    if (ed) { const ki = zeile(); if (ki && knopf.nextElementSibling !== ki) ki.before(knopf); return; }
    const z = zeile(); if (z && knopf.parentElement !== z) z.appendChild(knopf);
  }
  /* Nur bei einem Wechsel, der den Ort des Knopfs ändern kann: das Ein- und Ausblenden der Leisten beim Scrollen (sk-leisten-weg) zählt nicht, sonst mass lage()
     mitten im Scrollen das Layout (12 ms in einem Bild, 06.12.2026) */
  let lageKlassen = '';
  addEventListener('resize', lage); new MutationObserver(() => { const k = H.className.replace(/\bsk-leisten-weg\b/, '').trim(); if (k === lageKlassen) return; lageKlassen = k; imBild('lage', lage); }).observe(H, { attributes: true, attributeFilter: ['class'] });
  const zeichneAlt = zeichne; zeichne = function () { zeichneAlt(); imBild('lage', lage); };   /* gemeinsam-F04 Teil 2: Lage des Knopfs einmal im nächsten Bild statt mitten im Aufbau */

  /* ---------- «To the top» (Robert 05.12.2026: «… so einen Button …, der oben rechts erscheint am Bildschirm, der dann sagt to the top»; Vorlage Menus cg-hoch) ----------
     Erscheint, sobald die Seite oder eine Scroll-Fläche gescrollt ist; ein Klick bringt sie weich nach oben. Verschwindet nicht mit den Leisten.
     In der Übersicht steht er unter der Suchleiste, damit er keinen ihrer Knöpfe verdeckt. */
  const hoch = document.createElement('button'); hoch.type = 'button'; hoch.className = 'sk-hoch'; hoch.hidden = true; hoch.title = 'To the top';
  hoch.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2.5 9 4.5-4.5L11.5 9"/></svg><span>To the top</span>';
  let fl = null;
  const flaeche = () => { const s = document.getElementById('start'); return s && !s.hidden ? s.querySelector('.ms-haupt') : null; };
  /* Zweiter Knopf oben rechts (Oberchat 06.12.2026, ZURUECK.md Regel 3 Nachtrag, Robert: «ganz oben rechts … To-the-Top»): rechts in der Kopfleiste der Übersicht,
     die dafür stehen bleibt. Platz ist immer eingeplant und wird ab 400 px sichtbar (wie Menus .cg-hoch), damit nichts in der Leiste springt. Am Handy nur der Pfeil. */
  const hochKopf = document.createElement('button'); hochKopf.type = 'button'; hochKopf.className = 'sk-hoch-kopf sk-aus'; hochKopf.title = 'To the top'; hochKopf.setAttribute('aria-label', 'To the top');
  hochKopf.innerHTML = hoch.innerHTML;
  /* sticker-F68: beim Scrollen nur noch Scrollweg lesen und Klassen umschalten, wenn sich etwas ändert; der Ort des Knopfs (hochOrt) wird nur bei Wechsel der
     Ansicht, Grösse oder Klasse neu bestimmt, nicht bei jedem Scroll-Ereignis */
  let flSicht = null;
  function hochPruef(nurScroll) {
    if (nurScroll !== true) { flSicht = null; hochOrt(); }
    const f = flaeche(), y = f ? f.scrollTop : (scrollY || H.scrollTop);
    if (fl && flSicht === null) flSicht = document.contains(fl) && fl.offsetParent !== null;
    const fy = fl && flSicht ? fl.scrollTop : 0;
    const weg = y < 400 && fy < 300 || document.body.classList.contains('sk-bau-offen');
    const hw = !hoch.parentElement || weg; if (hoch.hidden !== hw) hoch.hidden = hw; if (hoch.classList.contains('sk-aus')) hoch.classList.remove('sk-aus'); if (hoch.tabIndex !== 0) hoch.tabIndex = 0;
    if (nurScroll !== true) { const kopf = document.querySelector('#start:not([hidden]) .ms-kopf'); if (kopf && kopf.lastElementChild !== hochKopf) kopf.appendChild(hochKopf); }
    const ka = !f || weg; if (hochKopf.classList.contains('sk-aus') !== ka) { hochKopf.classList.toggle('sk-aus', ka); hochKopf.tabIndex = ka ? -1 : 0; }
  }
  /* Fester Platz (Oberchat 06.12.2026, wechsel/ZURUECK.md «Knöpfe liegen nie übereinander»): nie mehr als Pille über dem Inhalt.
     Steht die Seitenleiste (ab 901 px), ist er ihre letzte Zeile, in der Schrift der Einträge. Darunter in der Übersicht neben dem Menüknopf «Sections».
     Im Editor am Handy gibt es keine Kopfleiste mit Menüknopf: dort steht er nicht (offen, im Bericht genannt). */
  function hochOrt() {
    const s = document.getElementById('start'), offen = s && !s.hidden;
    let ziel = null, nach = null, rund = false;
    /* Seitenleiste: fest unter dem Rahmen (06.12.2026; vorher letzte Zeile im Rahmen, bei 1440 × 900 unter dem Fensterrand und nie zu sehen). Der Rahmen scrollt für sich (sticker.css).
       Unter 901 px steht nur der Knopf rechts in der Kopfleiste (hochKopf). */
    /* Nachprüfung 08.12.2026, sticker-F20 (alle-102): letzte Zeile im Rahmen, der für sich scrollt, unten angeheftet wie in Menus (.r-hoch); ohne Scrollen ist sie weg und die innere Tafel reicht bis an den Rand */
    if (innerWidth >= 901) { const r = offen ? s.querySelector('.ms-leiste') : document.querySelector('.nl-rail--ed'); const rr = r && r.querySelector('.dx-s6rahmen'); if (rr) ziel = rr; }
    hoch.classList.toggle('rund', rund); hoch.classList.toggle('ws-rund', rund);
    if (!ziel) { if (hoch.parentElement) hoch.remove(); return; }
    if (nach) { if (hoch.previousElementSibling !== nach) nach.after(hoch); }
    else if (hoch.parentElement !== ziel || ziel.lastElementChild !== hoch) ziel.appendChild(hoch);
  }
  function flMerk(t) { if (t && t.nodeType === 1 && t !== H && t !== document.body && t !== fl && !t.matches('#start .ms-haupt') && !t.closest('.nl-rail')) { fl = t; flSicht = null; } }   /* die Seitenleiste scrollt für sich: sie zählt nicht */
  const nachOben = () => { const f = flaeche(); (f || window).scrollTo({ top: 0, behavior: 'smooth' }); if (fl && document.contains(fl)) fl.scrollTo({ top: 0, behavior: 'smooth' }); };
  hoch.addEventListener('click', nachOben); hochKopf.addEventListener('click', nachOben);
  /* Editor am Handy (Oberchat 07.12.2026, Robert: der Knopf überall oben rechts): eine schmale Kopfleiste wie die der Übersicht am Handy (gleicher Grund, gleiche
     Höhe), rechts nur der goldene Pfeil. Sie erscheint erst ab 400 px Scrollweg und bleibt dann oben stehen; darüber ändert sich am Editor nichts. Bühne, Reiter und
     Zoom rutschen darunter durch wie in der Übersicht. Unter 901 px; darüber steht der Eintrag unten in der Seitenleiste. */
  const edKopf = document.createElement('div'); edKopf.className = 'sk-ed-kopf sk-aus'; edKopf.setAttribute('aria-hidden', 'true');
  const hochEd = document.createElement('button'); hochEd.type = 'button'; hochEd.className = 'sk-hoch-kopf'; hochEd.title = 'To the top'; hochEd.setAttribute('aria-label', 'To the top'); hochEd.tabIndex = -1;
  hochEd.innerHTML = hoch.innerHTML; edKopf.appendChild(hochEd);
  const studio = document.querySelector('.studio');
  function edPruef() {
    const s = document.getElementById('start'), ed = !!studio && !!s && s.hidden;
    const an = ed && innerWidth < 901 && (scrollY || H.scrollTop) >= 400 && !document.body.classList.contains('sk-bau-offen');
    if (!edKopf.parentElement && document.body) document.body.appendChild(edKopf);
    if (edKopf.classList.contains('sk-aus') === an) { edKopf.classList.toggle('sk-aus', !an); edKopf.setAttribute('aria-hidden', an ? 'false' : 'true'); hochEd.tabIndex = an ? 0 : -1; }
  }
  /* sticker-F68: der eine Scroll-Fänger. Übersicht und Fenster: Leisten (gerollt), «To the top», Kopf im Editor; in einer Platte nur «To the top» */
  document.addEventListener('scroll', e => {
    const t = e.target === document || e.target === H ? document : e.target;
    if (t === document || (t.matches && t.matches('#start .ms-haupt'))) { imBild('rollen', () => gerollt(t)); imBild('ed', edPruef); }
    else flMerk(t);
    imBild('hoch', () => hochPruef(true));
  }, { capture: true, passive: true });
  addEventListener('resize', edPruef); addEventListener('sk-verlauf', () => setTimeout(edPruef, 50)); addEventListener('popstate', () => setTimeout(edPruef, 50));
  /* gemeinsam-F34 (Runde 2, 09.12.2026): Klassenwechsel am Körper prüfen einmal je Bild (imBild), nicht bei jedem Wechsel sofort */
  new MutationObserver(() => imBild('ed', edPruef)).observe(document.body || H, { attributes: true, attributeFilter: ['class'] }); setTimeout(edPruef, 0);
  { const st = document.getElementById('start'); if (st) new MutationObserver(() => imBild('ed', edPruef)).observe(st, { attributes: true, attributeFilter: ['hidden'] }); }
  hochEd.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  addEventListener('load', hochPruef); addEventListener('resize', hochPruef); setTimeout(hochPruef, 0);
  new MutationObserver(() => imBild('hochM', hochPruef)).observe(document.body || H, { attributes: true, attributeFilter: ['class'] });
  addEventListener('popstate', () => setTimeout(hochPruef, 50)); addEventListener('sk-verlauf', () => setTimeout(hochPruef, 50));

  addEventListener('sk-verlauf', () => requestAnimationFrame(() => { wieder(); zeichne(); }));   // im nächsten Bild: misst die Seite nicht mitten im Kategoriewechsel aus (Robert 05.12.2026: «viel zu hakelig»)
  addEventListener('popstate', () => setTimeout(() => { wieder(); zeichne(); }, 0));
  addEventListener('load', zeichne); setTimeout(zeichne, 0);
  window.SKLeisten = { zeichne: () => zeichne(), weg, hochPruef };
})();
