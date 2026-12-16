/* anleitung_bilder-tide.js · TIDE (13.12.2026), Kopie von kinilaw/anleitung_bilder-kinilaw.js: echte Bildschirme für anleitung.html, deutsch über die Sprachschicht wie beim Tor, 1440 × 900, mit eigenem Wegwerf-Server und Wegwerf-Daten
   (ein Beispiel-Entwurf: Schliesszeit und Hinweis für Gäste), am Ende gelöscht.
   NODE_PATH=~/Cloud-Haeuser/_pruef-node/node_modules node anleitung_bilder-tide.js → ../anleitung/*.webp */
const fs = require('fs'), path = require('path'), os = require('os'), net = require('net');
const { spawn, execFileSync } = require('child_process');
const pw = require(process.env.PLAYWRIGHT_PFAD || path.join(os.homedir(), 'Cloud-Haeuser/_pruef-node/node_modules/playwright'));
const BUREAU = path.resolve(__dirname, '..'), SPRACHE = fs.readFileSync(path.resolve(__dirname, '../../../_schicht/sprache.js'), 'utf8'), WS = path.join(BUREAU, 'stamm/werkzeuge/website');
const DATEN = fs.mkdtempSync(path.join(os.tmpdir(), 'bureau-anl-')), PROBE = path.join(WS, `_probe-anl-${process.pid}`), ZIEL = path.join(BUREAU, 'anleitung');
const warte = ms => new Promise(r => setTimeout(r, ms));
const frei = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
(async () => {
  const PORT = await frei(), B = `http://127.0.0.1:${PORT}`;
  execFileSync('python3', [path.join(WS, 'probe.py'), 'catgun'], { env: Object.assign({}, process.env, { WEBSITE_PROBE: PROBE }) });
  const srv = spawn('python3', [path.join(BUREAU, 'serve.py'), String(PORT)], { env: Object.assign({}, process.env, { WERKZEUGE_DATEN: DATEN, WEBSITE_PROBE: PROBE, BUREAU_PRUEFLAUF: '1' }), stdio: 'ignore' });
  /* Aufräumen auch bei Abbruch (Fund 28.10.2026: in einer Schleife im Hintergrund blieben Prüfserver und Wegwerf-Kopien liegen) */
  const weg = () => { try { srv.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(PROBE, { recursive: true, force: true }); fs.rmSync(DATEN, { recursive: true, force: true }); } catch (e) {} };
  process.on('exit', weg); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143)); process.on('unhandledRejection', e => { console.log('FEHLT  Lauf ohne Abbruch  → ' + (e && e.stack || e)); process.exit(1); });
  for (let i = 0; i < 60; i++) { try { if ((await fetch(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/')).ok) break; } catch (e) {} await warte(250); }
  const br = await pw.chromium.launch({ headless: true });
  const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('rundgang-catgun-bureau', '1'); } catch (e) {} });
  await ctx.route(u => /\/_schicht\/sprache\.js$/.test(u.pathname), r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: SPRACHE }));
  await ctx.route(u => u.pathname.startsWith('/tide-werkbank/werkzeuge/_werkzeuge/bureau/') && /\/$|\.html$/.test(u.pathname), async r => {
    const a = await r.fetch(); let t = await a.text();
    if ((a.headers()['content-type'] || '').includes('html') && !t.includes('/tide-werkbank/werkzeuge/_schicht/sprache.js')) { const t2 = t.replace(/(<script\b[^>]*ts-sicher\.js[^>]*>\s*<\/script>)/, '$1<script src="/tide-werkbank/werkzeuge/_schicht/sprache.js"></script>'); t = t2 !== t ? t2 : t.replace(/(<head\b[^>]*>)/i, '$1<script src="/tide-werkbank/werkzeuge/_schicht/sprache.js"></script>'); }
    r.fulfill({ response: a, body: t });
  });
  const p = await ctx.newPage();
  const geh = async a => { await p.goto(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/?ansicht=' + encodeURIComponent(a), { waitUntil: 'load' }); await p.waitForFunction(x => { const m = document.querySelector('#ws-mitte'); return m && m.getAttribute('data-ws-bereit') === x; }, a, { timeout: 20000 }); await p.waitForLoadState('networkidle').catch(() => {}); await warte(1400); };
  const bild = async n => { const f = path.join(DATEN, n + '.png'); await p.screenshot({ path: f }); return f; };
  const fertig = [];
  await geh('start'); fertig.push(['uebersicht', await bild('uebersicht')]);
  await geh('b:start'); await warte(1500); await p.waitForFunction(() => { const r = document.querySelector('#ws-mitte iframe'); try { return r && r.contentDocument.body.children.length > 2; } catch (e) { return false; } }, null, { timeout: 20000 }).catch(() => {}); await warte(800); fertig.push(['bereich', await bild('bereich')]);
  await p.evaluate(() => document.querySelectorAll('#ws-gruppen details:not([open])').forEach(d => { d.open = true; })); await warte(400);   // das erste Foto liegt in einem zugeklappten Abschnitt
  const fk = p.locator('#ws-mitte .ws-foto:not([disabled])').first(); await fk.scrollIntoViewIfNeeded(); await fk.click(); await p.waitForSelector('[data-ws-fenster="bild"]'); await warte(1500); fertig.push(['foto', await bild('foto')]);
  await geh('angaben'); await p.locator('[data-ws-angabe="zu"]').fill('23'); /* Beispiel-Entwurf, nur in der Wegwerf-Kopie */ await p.locator('#ws-speichern').click(); await p.waitForSelector('[data-ws-quittung], [data-ws-meldung]', { timeout: 10000 }); await warte(800);
  await geh('angaben'); fertig.push(['angaben', await bild('angaben')]);
  await geh('hinweis'); await p.locator('[data-ws-wahl="Notice on or off"] [data-wert="an"]').first().click();
  await p.locator('#ws-h-text').fill('Am 24. Dezember ist die Bar am Steg geschlossen. Ab dem 25. Dezember sind wir wieder für Sie da.'); /* aus der fertigen Vorlage «An einem Tag geschlossen» */ await p.locator('#ws-speichern').click(); await p.waitForSelector('[data-ws-quittung], [data-ws-meldung]', { timeout: 10000 }); await warte(800);
  await geh('hinweis'); fertig.push(['hinweis', await bild('hinweis')]);
  await geh('entwurf'); fertig.push(['entwurf', await bild('entwurf')]);
  await p.locator('#ws-raus').click(); await p.waitForSelector('[data-ws-fenster="veroeffentlichen"]'); await p.locator('#ws-notiz').fill('Hinweis Weihnachten'); await p.locator('[data-ws-fenster="veroeffentlichen"] .kn--d').click(); await p.waitForSelector('[data-ws-veroeffentlicht]', { timeout: 30000 });
  await geh('verlauf'); fertig.push(['verlauf', await bild('verlauf')]);
  await br.close(); srv.kill();
  fs.mkdirSync(ZIEL, { recursive: true });
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor a,b in zip(sys.argv[1::2],sys.argv[2::2]): Image.open(a).convert("RGB").save(b,"WEBP",quality=82)', ...fertig.flatMap(([n, f]) => [f, path.join(ZIEL, n + '.webp')])]);
  fs.rmSync(PROBE, { recursive: true, force: true }); fs.rmSync(DATEN, { recursive: true, force: true });
  console.log('Anleitung: ' + fertig.length + ' Bilder in ' + ZIEL);
})();
