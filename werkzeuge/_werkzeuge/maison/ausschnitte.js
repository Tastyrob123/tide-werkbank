#!/usr/bin/env node
/* Ausschnitte der TIDE-Werkzeuge für die Säle. Liste in ausschnitte.json.
   Chromium, @2x, ohne Bewegung; jede Anfrage ausser GET/HEAD wird abgewiesen (nichts wird geschrieben).
   node _werkzeuge/maison/ausschnitte.js [name …]  → roh/aus-<name>.png (nicht eingecheckt), danach python3 bau.py. */
const path = require('path'), fs = require('fs');
const pw = require(process.env.PLAYWRIGHT || '/Users/robertreff/Desktop/Website-Projekte/_Befund-Vorschlaege/node_modules/playwright');
const HIER = __dirname, A = JSON.parse(fs.readFileSync(path.join(HIER, 'ausschnitte.json'), 'utf8')), nur = process.argv.slice(2);
(async () => {
  const unbekannt = nur.filter(name => name.startsWith('_') || !Object.hasOwn(A, name));
  if (unbekannt.length) throw new Error('Unbekannte Ausschnitte: ' + unbekannt.join(', '));
  fs.mkdirSync(path.join(HIER, 'roh'), { recursive: true });
  const b = await pw.chromium.launch(); let rot = 0;
  for (const [name, a] of Object.entries(A)) {
    if (name.startsWith('_') || (nur.length && !nur.includes(name))) continue;
    const c = await b.newContext({ viewport: { width: a.w || 1440, height: 930 }, deviceScaleFactor: 2, reducedMotion: a.bereit ? 'no-preference' : 'reduce', locale: 'de-DE', serviceWorkers: 'block' });
    await c.addInitScript(() => { try { Object.keys(localStorage).forEach(k => { if (/rundgang/.test(k)) localStorage.setItem(k, '1'); }); localStorage.setItem('rundgang-catgun-gesehen', '1'); } catch (e) {} });
    const p = await c.newPage(), f = [];
    const ursprung = new URL(a.u).origin;
    await c.route('**/*', r => new URL(r.request().url()).origin === ursprung && ['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort());
    p.on('pageerror', e => f.push(String(e).slice(0, 120)));
    try {
      const antwort = await p.goto(a.u, { waitUntil: 'load', timeout: 45000 });
      if (!antwort?.ok()) f.push('Seite: HTTP ' + antwort?.status());
    } catch (e) { f.push('lädt nicht'); }
    await p.waitForTimeout(1500); await p.keyboard.press('Escape');
    const de = x => p.evaluate(y => ((window.HAUS_SPRACHE || {}).woerter || {})[y] || y, x);   /* KINILAW: Klick- und Suchtexte deutsch über die Wortliste (Tor 9800) */
    for (const s of a.s || []) {
      if (f.length) break;
      try { await p.getByText(await de(s[0]), { exact: !!s[1] }).filter({ visible: true }).first().click({ timeout: 6000 }); }
      catch (e) { f.push('Klick ' + s[0]); }
      await p.waitForTimeout(1300);
    }
    await p.evaluate(() => document.querySelectorAll('.rdg-kegel,.rdg-karte,.rdg-sperre').forEach(x => x.remove()));
    const [css, text] = a.el;
    const el = p.locator(css, text ? { has: p.getByText(await de(text), { exact: true }) } : {}).filter({ visible: true }).first();
    if (!f.length) try {
      await el.scrollIntoViewIfNeeded({ timeout: 6000 });
      if (a.bereit) {
        await el.locator(a.bereit).waitFor({ state: 'visible', timeout: 6000 });
        await el.evaluate(e => Promise.allSettled(e.getAnimations({ subtree: true }).map(animation => animation.finished)));
      } else {
        await p.waitForTimeout(600);
      }
      const q = await el.boundingBox();
      const { x, y } = await p.evaluate(() => ({ x: scrollX, y: scrollY }));
      /* feste Leisten (Kopf, Fuss des Werkzeugs) aus dem Bild nehmen */
      await p.evaluate(() => document.querySelectorAll('body *').forEach(x => { const s = getComputedStyle(x); if (s.position === 'fixed' || s.position === 'sticky') x.style.visibility = 'hidden'; }));
      if (!f.length) await p.screenshot({ path: path.join(HIER, 'roh', 'aus-' + name + '.png'), fullPage: true, clip: { x: q.x + x, y: q.y + y, width: q.width, height: Math.min(q.height, a.h || q.height) } });
    } catch (e) { f.push('Block: ' + e.message.split('\n')[0]); }
    if (f.length) rot++;
    console.log(name.padEnd(18), f.length ? f.join(' | ') : 'ok');
    await c.close();
  }
  await b.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.error(String(e)); process.exit(1); });
