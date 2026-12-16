/* bedienen-tide.js · TIDE · Ihre Website (13.12.2026), Kopie von kinilaw/bedienen-kinilaw.js, umgestellt auf TIDE (sieben Seiten, ein Ort, leere Felder für Telefon, Adresse, E-Mail).
   Jede Art einmal BEDIENT: Text, Foto, Zeiten, Hinweis. Je Art: Bearbeiten → Speichern → neu laden → Veröffentlichen → Website (Probe-Kopie «online»)
   zeigt die Änderung → frühere Fassung zurückholen → veröffentlichen → alle Seiten Byte für Byte wie vorher.
   Die Sprachschicht des Hauses (TIDE/_schicht/sprache.js, sonst vom Tor eingesetzt) wird wie beim Tor als erstes Skript geladen:
   jede Ansicht und jedes Fenster wird auf fehlende Übersetzungen (HAUS_SPRACHE_FEHLT) und englische Wörter geprüft.
     NODE_PATH=~/Cloud-Haeuser/_pruef-node/node_modules node bedienen-tide.js [chromium|webkit] [1440|390]
   Eigener Server (freier Port) mit Wegwerf-Daten und Wegwerf-Kopie der Seiten, am Ende gelöscht. Echte Daten und die Website des Hauses werden nie angefasst. */
const fs = require('fs'), path = require('path'), os = require('os'), net = require('net'), crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const pw = require(process.env.PLAYWRIGHT_PFAD || path.join(os.homedir(), 'Cloud-Haeuser/_pruef-node/node_modules/playwright'));
const MOTOR = process.argv[2] || 'chromium', BREITE = Number(process.argv[3] || 1440), HOEHE = BREITE < 700 ? 844 : 900;
const HIER = __dirname, BUREAU = path.resolve(HIER, '..');
const STAMM = path.join(BUREAU, 'stamm'), WS = path.join(STAMM, 'werkzeuge/website');
const DATEN = fs.mkdtempSync(path.join(os.tmpdir(), 'bureau-tide-')), PROBE = path.join(WS, `_probe-bureau-${process.pid}`);
const SPRACHE = fs.readFileSync(path.resolve(BUREAU, '../../_schicht/sprache.js'), 'utf8');
const BILDER = process.env.BUREAU_OHNE_BILDER ? null : path.join(HIER, 'bilder');
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
const H = 'catgun', TEL = '+49 40 555 014 20';   // Prüfwert, nur in der Wegwerf-Kopie
let n = 0; const rot = [], fehltAlle = {};
function pruef(ok, was, mehr) { n++; console.log((ok ? 'gut    ' : 'FEHLT  ') + was + (!ok && mehr ? '  → ' + String(mehr).slice(0, 300) : '')); if (!ok) rot.push(was); return ok; }
const warte = ms => new Promise(r => setTimeout(r, ms));
async function bis(fn, ms = 8000) { for (const e = Date.now() + ms; Date.now() < e; await warte(120)) { try { if (await fn()) return true; } catch (x) { } } return false; }
const freierPort = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
// Englische Wörter, die in der TIDE-Oberfläche nicht stehen dürfen (sichtbarer Text, ohne Eingabefelder)
const ENGLISCH = /\b(the|and|Save|Saved|Publish|Published|page|pages|Opening|hours|Phone|Address|Notice|Draft|Restore|Overview|Earlier|versions|Click|Change|changes|section|sections|photo|photos|Edit website|Guests see|Example|Note|saves|nothing|becomes|Until|Undo|Close|Show|Hide|spots?|draft|newest|Replaced|waiting|you|your|with|from)\b/;
const VERBOTEN = /Cat & Gun|Julie|Catangnan|Siargao|Gänsemarkt|Super Juices|Playground|by Tastyrob|Brekky|Pool & Bar|Geschichte/;

(async () => {
  const PORT = await freierPort(), B = `http://127.0.0.1:${PORT}`;
  execFileSync('python3', [path.join(WS, 'probe.py'), 'catgun'], { env: Object.assign({}, process.env, { WEBSITE_PROBE: PROBE }) });
  const srv = spawn('python3', [path.join(BUREAU, 'serve.py'), String(PORT)], { env: Object.assign({}, process.env, { WERKZEUGE_DATEN: DATEN, WEBSITE_PROBE: PROBE, BUREAU_PRUEFLAUF: '1' }), stdio: ['ignore', 'pipe', 'pipe'] });
  const weg = () => { try { srv.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(PROBE, { recursive: true, force: true }); fs.rmSync(DATEN, { recursive: true, force: true }); } catch (e) {} };
  process.on('exit', weg); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));
  process.on('unhandledRejection', e => { console.log('FEHLT  Lauf ohne Abbruch  → ' + (e && e.stack || e)); process.exit(1); });
  let serverText = ''; srv.stdout.on('data', d => serverText += d); srv.stderr.on('data', d => serverText += d);
  await bis(async () => (await fetch(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/')).ok, 15000);
  const ONLINE = path.join(PROBE, 'catgun/online'), GRUND = path.join(PROBE, 'catgun/grundlage');
  const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const seiten = fs.readdirSync(GRUND).filter(f => f.endsWith('.html'));
  const vorher = Object.fromEntries(seiten.map(f => [f, sha(path.join(ONLINE, f))]));
  const WEB = path.resolve(BUREAU, '../../website');
  const webSumme = () => crypto.createHash('sha256').update(fs.readdirSync(WEB).filter(f => f.endsWith('.html')).sort().map(f => f + ':' + sha(path.join(WEB, f))).join('|')).digest('hex');
  const webVorher = webSumme();
  const WEBTEXT = fs.readdirSync(WEB).filter(f => f.endsWith('.html')).map(f => fs.readFileSync(path.join(WEB, f), 'utf8').replace(/<[^>]+>/g, ' ')).join(' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  const br = await pw[MOTOR].launch({ headless: true });
  const ctx = await br.newContext({ viewport: { width: BREITE, height: HOEHE }, deviceScaleFactor: 1 });
  // wie das Tor (tor.py einbauen): Sprachschicht direkt nach ts-sicher.js, vor allen Skripten des Werkzeugs
  await ctx.route(u => /\/_schicht\/sprache\.js$/.test(u.pathname), r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: SPRACHE }));
  await ctx.route(u => u.pathname.startsWith('/tide-werkbank/werkzeuge/_werkzeuge/bureau/') && (/\/$|\.html$/.test(u.pathname)), async r => {
    const a = await r.fetch(); let t = await a.text();
    if ((a.headers()['content-type'] || '').includes('html') && !t.includes('/tide-werkbank/werkzeuge/_schicht/sprache.js')) {
      const t2 = t.replace(/(<script\b[^>]*ts-sicher\.js[^>]*>\s*<\/script>)/, '$1<script src="/tide-werkbank/werkzeuge/_schicht/sprache.js"></script>');
      t = t2 !== t ? t2 : t.replace(/(<head\b[^>]*>)/i, '$1<script src="/tide-werkbank/werkzeuge/_schicht/sprache.js"></script>');
    }
    r.fulfill({ response: a, body: t });
  });
  await ctx.addInitScript(() => addEventListener('unhandledrejection', e => console.error('UNBEHANDELT ' + location.search + ' ' + JSON.stringify(e.reason) + ' ' + String(e.reason && e.reason.stack || ''))));
  const p = await ctx.newPage(); const konsole = [];
  p.on('console', m => { if (m.type() === 'error' && !/409 \(Conflict\)|status of 4(09|13|22|23)|Failed to load resource/.test(m.text())) konsole.push(m.text()); });
  /* WebKit meldet eine beim Wegnavigieren abgebrochene Anfrage als «due to access control checks» (Lauf 11.12.2026): kein Fehler des Werkzeugs */
  p.on('pageerror', e => /due to access control checks/.test(e.message) || konsole.push('SEITE: ' + e.message + ' @ ' + p.url().replace(/^https?:\/\/[^/]+/, '') + ' ' + String(e.stack || '').slice(0, 300)));
  p.on('dialog', d => d.accept());
  const bild = async name => BILDER && p.screenshot({ path: path.join(BILDER, `bedienen-${MOTOR}-${BREITE}-${name}.png`) });
  const ueberlauf = async was => pruef(await p.evaluate(b => document.documentElement.scrollWidth <= b + 1, BREITE), `${was}: kein seitliches Verrutschen bei ${BREITE}`);
  const sprache = async was => {   // fehlende Übersetzungen und englische oder fremde Wörter im sichtbaren Text
    const r = await p.evaluate(rx => {
      const RX = new RegExp(rx), en = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let k;
      while ((k = w.nextNode())) { const e = k.parentElement; if (!e || !RX.test(k.nodeValue) || e.closest('script,style,textarea,[hidden]')) continue; const b = e.getBoundingClientRect(); if (b.width && b.height && getComputedStyle(e).visibility !== 'hidden') en.push(k.nodeValue.trim().slice(0, 90)); }
      return { f: Object.keys(window.HAUS_SPRACHE_FEHLT || {}), t: document.body.innerText, en };
    }, ENGLISCH.source);
    r.f.forEach(t => { fehltAlle[t] = was; });
    const en = r.en.filter(t => !WEBTEXT.includes(t.replace(/\s+/g, ' ')));   // Texte der Website selbst (z. B. «Build your own» auf der Karte) zählen nicht
    pruef(!r.f.length, `${was}: keine fehlende Übersetzung`, r.f.slice(0, 6).join(' | '));
    pruef(!en.length, `${was}: kein Englisch sichtbar`, [...new Set(en)].slice(0, 6).join(' | '));
    const fremd = r.t.split('\n').map(z => z.replace(/\s+/g, ' ').trim()).filter(z => VERBOTEN.test(z) && !WEBTEXT.includes(z));   // Texte der TIDE-Website («Palmwein, wie er auf Siargao getrunken wird») zählen nicht
    pruef(!fremd.length, `${was}: nichts von Cat & Gun oder KINILAW-Orten sichtbar`, fremd.slice(0, 3).join(' | '));
  };
  const geh = async (ansicht, q = '') => {
    await p.goto(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/?ansicht=' + encodeURIComponent(ansicht) + q, { waitUntil: 'load', timeout: 30000 });
    await bis(() => p.evaluate(a => document.querySelector('#ws-mitte') && document.querySelector('#ws-mitte').getAttribute('data-ws-bereit') === a, ansicht.startsWith('b:') ? ansicht : ansicht), 15000);
    await p.waitForLoadState('networkidle').catch(() => {}); await warte(900);
  };
  const speichern = async () => { await p.locator('#ws-speichern').click(); await bis(() => p.locator('[data-ws-quittung], [data-ws-meldung]').count(), 10000); };
  const stand = async () => (await fetch(B + '/tide-werkbank/werkzeuge/api/x/website/stand/' + H)).json();
  const post = (weg, body) => fetch(B + weg, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: B }, body: JSON.stringify(body) });
  const vs = async seite => (await (await fetch(B + '/tide-werkbank/werkzeuge/api/x/website/vorschau/' + H + '/entwurf/de/' + seite)).json()).html || '';
  const online = f => fs.readFileSync(path.join(ONLINE, f), 'utf8');
  const sichtbar = html => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<meta[^>]*>/g, '');
  let vergleichGeprueft = false;
  const veroeffentlichen = async notiz => {
    await geh('entwurf');
    if (!vergleichGeprueft) {
      vergleichGeprueft = true;
      const vorher = p.locator('#ws-mitte [data-ws-spalte="vorher"]'), nachher = p.locator('#ws-mitte [data-ws-spalte="nachher"]');
      if (BREITE < 1180) {
        const wahl = p.locator('#ws-mitte [data-ws-wahl="Before or after"]');
        await wahl.getByRole('button', { name: 'Vorher', exact: true }).click();
        pruef(await vorher.isVisible() && !await nachher.isVisible(), 'Vorher/Nachher: Umschalter zeigt die veröffentlichte Seite');
        await wahl.getByRole('button', { name: 'Nachher', exact: true }).click();
        pruef(await nachher.isVisible() && !await vorher.isVisible(), 'Vorher/Nachher: Umschalter zeigt den Entwurf');
        await p.evaluate(() => window.scrollTo(0, 0));   // Beim Zurückscrollen erscheint die Leiste wieder wie in der Vorlage.
      } else {
        pruef(await vorher.isVisible() && await nachher.isVisible(), 'Vorher/Nachher: veröffentlichte Seite und Entwurf nebeneinander');
      }
    }
    await p.locator('#ws-raus').click(); await bis(() => p.locator('[data-ws-fenster="veroeffentlichen"]').count());
    await sprache('Fenster Veröffentlichen');
    if (notiz) await p.locator('#ws-notiz').fill(notiz);
    await p.locator('[data-ws-fenster="veroeffentlichen"] .kn--d').click();
    return bis(() => p.locator('[data-ws-veroeffentlicht]').count(), 30000);
  };
  const zurueckZumUrsprung = async was => {
    await geh('verlauf'); await sprache('Frühere Fassungen nach ' + was);
    const fass = p.locator('[data-ws-fassung]');
    pruef(await fass.count() >= 1, was + ': Frühere Fassungen stehen da', await fass.count());
    pruef(/Wie gebaut|Ursprung|Original/i.test(await fass.last().textContent()), was + ': «Wie gebaut» steht unten', (await fass.last().textContent()).slice(0, 120));
    await fass.last().locator('button').filter({ hasText: /Zurückholen/ }).first().click();
    await bis(() => p.locator('.ws-fenster__blatt').count());
    await sprache('Fenster Zurückholen');
    await p.locator('.ws-fenster__blatt .kn--d').click();
    await bis(async () => (await stand()).offen, 8000);
    await bis(() => p.evaluate(() => document.querySelector('#ws-mitte').getAttribute('data-ws-bereit') === 'entwurf'), 8000);   // das Werkzeug wechselt selbst in den Entwurf
    const st = await stand();
    pruef(st.offen && st.aenderungen.length > 0, was + ': Zurückholen legt die Fassung in den Entwurf, nicht direkt online');
    pruef(await veroeffentlichen('Zurück wie gebaut'), was + ': zurückgeholte Fassung veröffentlicht');
    const nach = Object.fromEntries(seiten.map(f => [f, sha(path.join(ONLINE, f))]));
    const anders = seiten.filter(f => nach[f] !== vorher[f]);
    pruef(!anders.length, was + ': nach dem Zurückholen alle ' + seiten.length + ' Seiten Byte für Byte wie gebaut', anders.join(','));
  };
  try {
    // ---------------- Übersicht
    await geh('start');
    const kacheln = await p.evaluate(() => [...document.querySelectorAll('.dx-wsk .dx-sk')].map(k => [k.querySelector('b').textContent, k.getBoundingClientRect().width > 100]));
    pruef(kacheln.map(k => k[0]).join(',') === 'Startseite,Zimmer,Restaurants,Bar,Spa,Anreise,Kontakt', 'Übersicht: sieben Seiten Startseite bis Kontakt', JSON.stringify(kacheln));
    const reihen = await p.evaluate(() => { const ys = [...document.querySelectorAll('.dx-wsk .dx-sk')].map(k => Math.round(k.getBoundingClientRect().top)); const z = {}; ys.forEach(y => z[y] = (z[y] || 0) + 1); return Object.values(z); });
    const breite = await p.evaluate(() => { const g = document.querySelector('.dx-wsk').getBoundingClientRect(); const z = {}; [...document.querySelectorAll('.dx-wsk .dx-sk')].forEach(k => { const r = k.getBoundingClientRect(), y = Math.round(r.top); z[y] = z[y] || [1e9, -1e9]; z[y][0] = Math.min(z[y][0], r.left); z[y][1] = Math.max(z[y][1], r.right); }); return Object.values(z).map(([l, r]) => Math.abs(l - g.left) < 16 && Math.abs(r - g.right) < 16); });
    pruef(breite.every(Boolean), 'Übersicht: Seiten-Karten füllen jede Reihe bis an beide Ränder (keine halbe Reihe), Reihen ' + reihen.join('+'), JSON.stringify(breite));
    pruef(/Sieben Seiten: Startseite, Zimmer, Restaurants, Bar, Spa, Anreise und Kontakt/.test(await p.evaluate(() => document.body.innerText)), 'Übersicht: Satz nennt die sieben TIDE-Seiten');
    const oft = await p.evaluate(() => [...document.querySelectorAll('.dx-wof img')].map(i => i.getAttribute('src')));
    const alleFotos = await p.evaluate(() => [...document.querySelectorAll('#ws-mitte img')].map(i => (i.getAttribute('src') || '').replace(/-\d+\.webp$/, '').replace(/\?.*$/, '')));
    pruef(oft.length === 6 && oft.every(s => /assets\/bild\/b\d\d-480\.webp/.test(s)), 'Oft genutzt: sechs Kacheln mit Fotos von TIDE', oft.join(','));
    const doppelt = alleFotos.filter((s, i) => s && alleFotos.indexOf(s) !== i);
    pruef(!doppelt.length, 'Übersicht: kein Foto doppelt', doppelt.join(','));
    pruef(/Bar am Steg · 16 Uhr bis Mitternacht/.test(await p.locator('#ws-rand').textContent()), 'Seitenleiste: Zeiten der Bar am Steg', (await p.locator('#ws-rand').textContent()).slice(0, 200));
    await sprache('Übersicht'); await ueberlauf('Übersicht'); await bild('uebersicht');
    // ---------------- Zeiten der Bar, Telefon (leeres Feld, erscheint auf Kontakt)
    await geh('angaben');
    pruef(await p.locator('[data-ws-angabe="auf"]').inputValue() === '16' && await p.locator('[data-ws-angabe="zu"]').inputValue() === 'Mitternacht', 'Bar am Steg: 16 und Mitternacht aus der Website');
    for (const k of ['telefon', 'adresse', 'mail', 'empfang']) pruef(await p.locator(`[data-ws-angabe="${k}"]`).inputValue() === '', k + ': leeres Feld (nicht belegt, nichts erfunden)');
    await p.evaluate(() => document.querySelectorAll('details:not([open])').forEach(d => { d.open = true; })); await warte(500);
    await sprache('Telefon, Adresse & Zeiten'); await ueberlauf('Telefon, Adresse & Zeiten'); await bild('angaben');
    pruef(!/Telefon folgt/.test(sichtbar(await vs('kontakt.html')).replace(/<div data-ws-leer[^>]*hidden>[\s\S]*?<\/div>/g, '')), 'Kontakt: Platzhalter-Zeilen stehen nicht sichtbar auf der Seite');
    await p.locator('[data-ws-angabe="zu"]').fill('23');
    await p.locator('[data-ws-angabe="telefon"]').fill(TEL);
    await speichern(); await warte(600);
    pruef(await p.locator('[data-ws-quittung]').count() === 1, 'Zeiten: Quittung nach dem Speichern');
    await sprache('Quittung Zeiten');
    const vBar = await vs('bar.html'), vKo = await vs('kontakt.html'), vIx = await vs('index.html');
    pruef(/16 Uhr bis 23 Uhr/.test(vBar) && /16 Uhr bis 23 Uhr/.test(vKo) && !/bis Mitternacht/.test(sichtbar(vBar)), 'Entwurf: Bar und Kontakt 16 Uhr bis 23 Uhr');
    pruef(/16–23/.test(sichtbar(vIx)) && /bis 23 Uhr/.test(sichtbar(vIx)), 'Entwurf: Startseite Kachel 16–23 und «bis 23 Uhr»');
    pruef(/tel:\+494055501420/.test(vKo) && /data-ws-leer="telefon"(?![^>]*hidden)/.test(vKo) && vKo.includes(TEL), 'Entwurf: Telefon erscheint auf Kontakt als eigene Zeile mit Link zum Anrufen');
    await geh('angaben');
    pruef(await p.locator('[data-ws-angabe="zu"]').inputValue() === '23 Uhr' && await p.locator('[data-ws-angabe="telefon"]').inputValue() === TEL, 'Zeiten und Telefon: Speichern → neu laden → noch da');
    pruef(await veroeffentlichen('Prüflauf Zeiten'), 'Zeiten: veröffentlicht');
    pruef(/16 Uhr bis 23 Uhr/.test(online('kontakt.html')) && /tel:\+494055501420/.test(online('kontakt.html')), 'Zeiten: Website (Probe-Kopie) zeigt 23 Uhr und das Telefon');
    await zurueckZumUrsprung('Zeiten');
    pruef(/<div data-ws-leer="telefon"[^>]*hidden>/.test(online('kontakt.html')) && !online('kontakt.html').includes(TEL), 'Zeiten: nach dem Zurückholen ist die Telefonzeile wieder ausgeblendet');
    await geh('angaben');
    for (const [key, wert] of [['zu', '16'], ['auf', '17'], ['auf', '16:30']]) {
      await p.locator('[data-ws-angabe="' + key + '"]').fill(wert);
      await speichern();
      await bis(async () => (await stand()).daten.angaben[key] === (key === 'zu' ? '16 Uhr' : wert));
    }
    pruef((await vs('kontakt.html')).includes('Geöffnet von 16:30 Uhr bis 16 Uhr') && (await vs('index.html')).includes('16:30–16'),
      'Zeiten: wiederholte Bearbeitung hält Minuten und die beiden Werte getrennt');
    pruef(await veroeffentlichen('Prüflauf Zeiten mit Minuten'), 'Zeiten mit Minuten: veröffentlicht');
    await zurueckZumUrsprung('Zeiten mit Minuten');
    // ---------------- Zeiten je Wochentag
    await geh('angaben');
    await p.locator('details.ws-wo').evaluateAll(ds => ds.forEach(d => d.open = true)); await warte(300);
    const woche = p.locator('details.ws-wo').first();
    await woche.locator('.ws-wo__z').first().locator('[data-wert="zu"]').click(); await warte(300);
    pruef(/Montag geschlossen/.test(await woche.locator('.ws-wo__satz').textContent()), 'Wochentag: «Montag geschlossen» steht als Satz', await woche.locator('.ws-wo__satz').textContent());
    await speichern(); await warte(500);
    pruef(/Montag geschlossen/.test(await vs('kontakt.html')), 'Wochentag: «Montag geschlossen» steht auf Kontakt');
    await p.locator('[data-ws-quittung] button').filter({ hasText: 'Rückgängig' }).click();
    pruef(await bis(async () => !(await vs('kontakt.html')).includes('Montag geschlossen')), 'Rückgängig verwirft die Wochentagsänderung');
    // ---------------- Text direkt in der Seite ändern (Start)
    await geh('b:start');
    const stelle = p.locator('#ws-mitte .ws-st:not([disabled])').filter({ hasText: /Elbe|Strand|Steg|Övelgönne/ }).first();
    await stelle.waitFor({ timeout: 10000 }); await stelle.scrollIntoViewIfNeeded(); await stelle.click();
    pruef(await bis(() => p.locator('.ws-ed [data-ws-feld="de"]').count()), 'Text: Stelle öffnet ein Feld zum Tippen');
    await sprache('Text offen');
    const sh = await stelle.getAttribute('data-h'), sn = await stelle.getAttribute('data-n');
    const feld = p.locator('.ws-ed [data-ws-feld="de"]');
    await feld.click(); await p.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A'); await p.keyboard.type('Probetext aus dem Prüflauf');
    pruef(await bis(() => p.evaluate(() => { const r = document.querySelector('iframe[data-ws-frame]'); try { return r.contentDocument.body.textContent.includes('Probetext aus dem Prüflauf'); } catch (e) { return false; } }), 6000), 'Text: erscheint sofort in der Seite daneben');
    await speichern(); await warte(500);
    await sprache('Quittung Text');
    await geh('b:start');
    pruef(await bis(() => p.locator(`#ws-mitte .ws-st[data-h="${sh}"][data-n="${sn}"]`).textContent().then(t => /Probetext aus dem Prüflauf/.test(t))), 'Text: Speichern → neu laden → noch da');
    await sprache('Seite Start'); await ueberlauf('Seite Start'); await bild('seite-start');
    pruef(await veroeffentlichen('Prüflauf Text'), 'Text: veröffentlicht');
    pruef(/Probetext aus dem Prüflauf/.test(online('index.html')), 'Text: Website (Probe-Kopie) zeigt den neuen Text');
    await zurueckZumUrsprung('Text');
    // ---------------- Restaurants: Gerichte von KINILAW gesperrt (gehören «Karten & Preise»)
    await geh('b:restaurants');
    await bis(() => p.evaluate(() => { try { return !!document.querySelector('iframe[data-ws-frame]').contentDocument.querySelector('[data-ws-zu="karten"]'); } catch (e) { return false; } }), 10000);
    const zuSt = await p.evaluate(() => { const e = document.querySelector('iframe[data-ws-frame]').contentDocument.querySelector('[data-ws-e][data-ws-zu="karten"]'); return e ? { h: e.getAttribute('data-ws-e'), n: +e.getAttribute('data-ws-n') } : null; });
    pruef(!!zuSt, 'Restaurants: Gerichte stehen in der Seite, als gesperrt markiert');
    const r423 = zuSt ? await post('/tide-werkbank/werkzeuge/api/x/website/aendern/' + H, { ops: [{ art: 'text', seite: 'restaurants.html', h: zuSt.h, n: zuSt.n, neu: 'x' }], erwartet: (await stand()).kennung }) : { status: 0 };
    pruef(r423.status === 423, 'Restaurants: Server weist Änderung an einem Gericht ab (423, gehört Karten & Preise)', r423.status);
    await sprache('Seite Restaurants'); await ueberlauf('Seite Restaurants'); await bild('seite-restaurants');
    for (const s of ['zimmer', 'bar', 'spa', 'anreise', 'kontakt']) { await geh('b:' + s); await sprache('Seite ' + s); await ueberlauf('Seite ' + s); }
    // ---------------- Foto tauschen (Wahl aus den Fotos der Website)
    await geh('b:start');
    await p.evaluate(() => document.querySelectorAll('#ws-gruppen details:not([open])').forEach(d => { d.open = true; })); await warte(400);
    const fk = p.locator('#ws-mitte .ws-foto:not([disabled])').first(); await fk.waitFor({ timeout: 10000 }); await fk.scrollIntoViewIfNeeded(); await fk.click();
    await bis(() => p.locator('[data-ws-fenster="bild"]').count());
    pruef(await p.locator('[data-ws-fenster="bild"] .ws-fwahl').count() > 20, 'Foto: Fotos des Hauses zur Wahl', await p.locator('[data-ws-fenster="bild"] .ws-fwahl').count());
    await sprache('Fenster Foto'); await bild('foto-fenster');
    const altB = await fk.getAttribute('data-ws-foto-st');
    await p.locator('[data-ws-fenster="bild"] .ws-fwahl').nth(5).click(); await warte(300);
    await p.locator('[data-ws-fenster="bild"] .kn--d').click();
    await bis(() => p.locator('[data-ws-quittung]').count(), 8000);
    let st = await stand();
    pruef(st.aenderungen.some(a => a.art === 'bild'), 'Foto: getauschtes Foto im Entwurf', JSON.stringify(st.aenderungen.map(a => a.art)));
    await geh('b:start');
    st = await stand();
    pruef(st.aenderungen.some(a => a.art === 'bild'), 'Foto: Speichern → neu laden → noch da');
    const neuFoto = (st.aenderungen.find(a => a.art === 'bild') || {}).nachher || '';
    pruef(await veroeffentlichen('Prüflauf Foto'), 'Foto: veröffentlicht');
    pruef(neuFoto && online('index.html').includes(neuFoto.replace(/\.[a-z]+$/, '')), 'Foto: Website (Probe-Kopie) zeigt das neue Foto', neuFoto + ' ' + altB);
    await zurueckZumUrsprung('Foto');
    // ---------------- Hinweis für Gäste: fertiger Hinweis, ein, veröffentlichen, zurück
    await geh('hinweis');
    await sprache('Hinweis für Gäste'); await ueberlauf('Hinweis für Gäste'); await bild('hinweis');
    pruef(await p.locator('[data-ws-vorlage]').count() === 8, 'Hinweis: acht fertige Hinweise, deutsch', await p.locator('[data-ws-vorlage]').count());
    await p.locator('[data-ws-vorlage="Heute früher zu"]').click(); await warte(300);
    await p.locator('#ws-h-text').fill('Heute schliessen wir früher, um 20 Uhr.');   // Prüftext, nur in der Wegwerf-Kopie
    const ein = p.locator('[data-ws-wahl="Notice on or off"] [data-wert="an"]').first(); if (await ein.count() && (await ein.getAttribute('aria-pressed')) !== 'true') await ein.click();
    await p.locator('#ws-h-von').fill('31.02.2026');
    pruef(await p.locator('#ws-h-von').getAttribute('aria-invalid') === 'true', 'Hinweis: ungültiges deutsches Datum wird am Feld markiert');
    await p.locator('#ws-h-von').fill('01.01.2020');
    await p.locator('#ws-h-bis').fill('31.12.2099');
    await speichern(); await warte(500);
    await sprache('Quittung Hinweis');
    pruef(/ws-hinweis[\s\S]{0,900}Heute schliessen wir früher, um 20 Uhr\./.test(await vs('spa.html')), 'Hinweis: steht im Entwurf oben auf jeder Seite (Spa)');
    await geh('hinweis');
    pruef(await p.locator('#ws-h-text').inputValue() === 'Heute schliessen wir früher, um 20 Uhr.', 'Hinweis: Speichern → neu laden → noch da');
    pruef(await p.locator('#ws-h-von').inputValue() === '01.01.2020' && await p.locator('#ws-h-bis').inputValue() === '31.12.2099',
      'Hinweis: gespeicherte Daten stehen nach dem Neuladen im deutschen Format');
    pruef(await veroeffentlichen('Prüflauf Hinweis'), 'Hinweis: veröffentlicht');
    pruef(seiten.every(f => /ws-hinweis[\s\S]{0,900}Heute schliessen wir früher/.test(online(f))), 'Hinweis: Website (Probe-Kopie) zeigt ihn auf allen sieben Seiten');
    pruef(/background:var\(--olivbaum,#474020\)/.test(online('index.html')), 'Hinweis: Band in den Farben von TIDE');
    await zurueckZumUrsprung('Hinweis');
    // ---------------- Entwurf & Vergleich, Frühere Fassungen, Prüfung
    await geh('verlauf'); await p.evaluate(() => document.querySelectorAll('details:not([open])').forEach(d => { d.open = true; })); await warte(400);
    await sprache('Frühere Fassungen'); await ueberlauf('Frühere Fassungen'); await bild('verlauf');
    await geh('entwurf'); await sprache('Entwurf & Vergleich'); await ueberlauf('Entwurf & Vergleich'); await bild('entwurf');
    await p.goto(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/pruefung.html', { waitUntil: 'networkidle' }); await warte(2500);
    pruef(await p.locator('#wsp-server').getAttribute('data-fertig') === '0', 'Prüfung: Fassung und Serverprüfungen stimmen auch ohne Hausparameter');
    await sprache('Prüfung'); await ueberlauf('Prüfung'); await bild('pruefung');
    for (const [aktion, text] of [
      ['ausgeben', 'Alle Seiten waren bereits aktuell.'],
      ['ohne-platz', 'Alle Änderungen sind einer Stelle zugeordnet.'],
      ['entwurf', 'Der Entwurf wurde verworfen.'],
      ['notizen', 'Die Liste wurde geleert.'],
    ]) {
      const knopf = p.locator('[data-reparatur="' + aktion + '"]');
      await knopf.click();
      pruef(await knopf.getAttribute('data-scharf') === '1', 'Prüfung wartet auf Bestätigung: ' + aktion);
      await knopf.click();
      pruef(await bis(async () => (await p.locator('#wsp-meldung').textContent()).trim() === text), 'Prüfung meldet Erfolg auf Deutsch: ' + aktion);
    }
    await sprache('Prüfung nach Reparaturen');
    await p.goto(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/anleitung.html', { waitUntil: 'networkidle' }); await warte(1500);
    await sprache('Anleitung'); await ueberlauf('Anleitung');
    // ---------------- Rundgang
    await p.goto(B + '/tide-werkbank/werkzeuge/_werkzeuge/bureau/?ansicht=start&rundgang', { waitUntil: 'networkidle' });
    pruef(await bis(() => p.locator('.rdg-karte').count(), 25000), 'Rundgang startet mit ?rundgang');
    let schritte = 0;
    while (await p.locator('.rdg-karte').count() && schritte < 8) { schritte++; await sprache('Rundgang Schritt ' + schritte); await p.locator('.rdg-karte .rdg-los').click(); await warte(500); }
    pruef(schritte >= 4 && schritte <= 5, 'Rundgang: vier bis fünf Schritte', schritte);
    pruef(webSumme() === webVorher, 'Echte Website unverändert (Prüfsumme aller Seiten vor und nach allen Schreibwegen)');
    pruef(!konsole.length, 'keine Fehler in der Konsole', konsole.join(' | '));
  } catch (e) {
    console.error(e.stack || e);
    pruef(false, 'Lauf ohne Abbruch', e.message);
  }
  await br.close();
  srv.kill();
  fs.rmSync(PROBE, { recursive: true, force: true }); fs.rmSync(DATEN, { recursive: true, force: true });
  if (Object.keys(fehltAlle).length) console.log('FEHLENDE ÜBERSETZUNGEN:\n' + Object.entries(fehltAlle).map(([t, w]) => '  ' + t + '\t(' + w + ')').join('\n'));
  if (rot.length && process.env.LAUT) console.log(serverText.slice(-3000));
  console.log((rot.length ? 'NICHT BESTANDEN · ' + rot.length + ' von ' : 'BESTANDEN · ') + n + ' Prüfungen · ' + MOTOR + ' ' + BREITE);
  process.exit(rot.length ? 1 : 0);
})();
