#!/usr/bin/env node
/* Bildschirme der Werkzeuge für die Geräte der Säle · Control panel KINILAW (Robert 23.11.2026: «viel mehr geile Mockups … pro Abschnitt»).
   Liste in geraete.json. Chromium, @2x, ohne Bewegung; jede Anfrage ausser GET/HEAD wird abgewiesen (nichts wird geschrieben).
   node _werkzeuge/maison/geraete.js [name …]  → roh/<name>.png (nicht eingecheckt), danach python3 bau.py (webp in img/). */
const path = require('path'), fs = require('fs');
const pw = require(process.env.PLAYWRIGHT || '/Users/robertreff/Desktop/Website-Projekte/_Befund-Vorschlaege/node_modules/playwright');
const HIER = __dirname;
const G = { lap: [1440, 930], ipad: [1180, 885], tel: [390, 848] };   /* Seitenverhältnis wie das Loch im Gerät (Laptop 1,548, iPad 1,333, Handy 0,46) */
const A = JSON.parse(fs.readFileSync(path.join(HIER, 'geraete.json'), 'utf8'));
const nur = process.argv.slice(2);
(async () => {
  const unbekannt = nur.filter(name => name.startsWith('_') || !Object.hasOwn(A, name));
  if (unbekannt.length) throw new Error('Unbekannte Geräte: ' + unbekannt.join(', '));
  fs.mkdirSync(path.join(HIER, 'roh'), { recursive: true });
  const b = await pw.chromium.launch();
  let rot = 0;
  for (const [name, a] of Object.entries(A)) {
    if (name.startsWith('_') || (nur.length && !nur.includes(name))) continue;
    const [w, h] = G[a.g];
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'de-DE', hasTouch: a.g === 'tel', isMobile: a.g === 'tel', serviceWorkers: 'block' });
    await c.addInitScript(() => { try { Object.keys(localStorage).forEach(k => { if (/rundgang/.test(k)) localStorage.setItem(k, '1'); }); localStorage.setItem('rundgang-catgun-gesehen', '1'); } catch (e) {} });
    const p = await c.newPage(); const f = [];
    p.on('pageerror', e => f.push(String(e).slice(0, 120)));
    const ursprung = new URL(a.u).origin;
    await c.route('**/*', r => new URL(r.request().url()).origin === ursprung && ['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort());
    try {
      const antwort = await p.goto(a.u, { waitUntil: 'load', timeout: 45000 });
      if (!antwort?.ok()) f.push('Seite: HTTP ' + antwort?.status());
    } catch (e) { f.push('lädt nicht: ' + e.message.split('\n')[0]); }
    await p.waitForTimeout(1800);
    for (let n = 0; n < 2; n++) { const d = await p.$('dialog[open], [role="dialog"]:not([hidden])'); if (!d || !(await d.isVisible())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
    await p.evaluate(() => document.querySelectorAll('.rdg-kegel,.rdg-karte,.rdg-sperre').forEach(x => x.remove()));
    for (const s of a.s || []) {
      if (f.length) break;
      try {
        /* KINILAW (11.12.2026): über das Tor (9800) steht die Oberfläche deutsch; der Klicktext wird mit der Wortliste der Seite übersetzt (window.HAUS_SPRACHE) */
        if (s[0] === 'klick') { const t = await p.evaluate(x => ((window.HAUS_SPRACHE || {}).woerter || {})[x] || x, s[1]); await (s[3] ? p.locator(s[3]) : p).getByText(t, { exact: !!s[2] }).filter({ visible: true }).first().click({ timeout: 6000 }); }   /* s[3]: nur in diesem Bereich (z. B. aside) */
        if (s[0] === 'css') await p.locator(s[1]).filter({ visible: true }).first().click({ timeout: 6000 });
        if (s[0] === 'fokus') {
          await p.locator(s[1]).first().evaluate((el, oberkante) => {
            el.scrollIntoView({ block: 'center', behavior: 'instant' });
            if (oberkante != null) scrollBy(0, el.getBoundingClientRect().top - oberkante);
          }, s[2], { timeout: 6000 });
        }
        if (s[0] === 'roll') await p.evaluate(y => scrollBy(0, y), s[1]);
      } catch (e) { f.push(s.join(' ') + ': ' + e.message.split('\n')[0]); }
      await p.waitForTimeout(s[0] === 'roll' ? 700 : 1300);
    }
    if (!f.length && a.sichtbar) {
      try { await p.locator(a.sichtbar).first().waitFor({ state: 'visible', timeout: 6000 }); }
      catch (e) { f.push('Zielansicht fehlt: ' + a.sichtbar); }
    }
    await p.evaluate(() => document.querySelectorAll('.rdg-kegel,.rdg-karte,.rdg-sperre').forEach(x => x.remove()));
    if (!f.length) await p.screenshot({ path: path.join(HIER, 'roh', name + '.png') });
    if (f.length) rot++;
    console.log(name.padEnd(16), f.length ? f.join(' | ') : 'ok');
    await c.close();
  }
  await b.close();
  process.exit(rot ? 1 : 0);
})().catch(e => { console.error(String(e)); process.exit(1); });
