// Menus & price lists · Druck einer Karte als PDF (wie _werkbank/satz_druck_datei.js, mit dem die PDFs der Website gedruckt sind): node drucke.js <karte> <stand|entwurf|…> <ziel.pdf>
// Öffnet satz/blatt.html auf dem eigenen Server (CARTE_PORT, Standard 9801), wartet, bis der Satz steht, und druckt. Letzte Zeile: Bericht als JSON.
const path = require('path'), fs = require('fs');
/* carte-F27: Playwright fest auf die Version aus package.json. Gesucht wird zuerst in CARTE_PLAYWRIGHT (Ordner node_modules), dann in node_modules neben
   diesem Skript («npm install» hier), zuletzt dort, wo node es sonst findet (NODE_PATH). Genommen wird die erste Fundstelle mit genau dieser Version, sonst
   die erste überhaupt (mit Hinweis im Fehlerbuch). «node drucke.js --pruefen» sagt, ob gedruckt werden kann: Version und Browser da (für die Prüfseite). */
const SOLL = require('./package.json').dependencies.playwright;
function finde() {
  const orte = [process.env.CARTE_PLAYWRIGHT, path.join(__dirname, 'node_modules')].filter(Boolean).map(o => [o]);
  orte.push(undefined);   // übliche Suche von node (NODE_PATH, Ordner darüber)
  const funde = [];
  for (const o of orte) {
    try { const pj = require.resolve('playwright/package.json', o ? { paths: o } : undefined); const v = JSON.parse(fs.readFileSync(pj, 'utf8')).version; if (!funde.some(f => f.pj === pj)) funde.push({ pj, v }); } catch (e) { /* nicht hier */ }
  }
  const f = funde.find(x => x.v === SOLL) || funde[0];
  if (!f) throw new Error('Playwright ' + SOLL + ' is not installed (npm install in ' + __dirname + ')');
  return { pw: require(path.dirname(f.pj)), v: f.v, ort: path.dirname(f.pj), gleich: f.v === SOLL };
}
const PW = finde();
if (!PW.gleich) console.error('Playwright ' + PW.v + ' statt ' + SOLL + ' aus ' + PW.ort);
const { chromium } = PW.pw;
if (process.argv[2] === '--pruefen') {
  const exe = (() => { try { return chromium.executablePath(); } catch (e) { return ''; } })();
  console.log(JSON.stringify({ version: PW.v, soll: SOLL, gleich: PW.gleich, ort: PW.ort, browser: !!exe && fs.existsSync(exe) }));
  process.exit(PW.gleich && exe && fs.existsSync(exe) ? 0 : 1);
}
const [z, art, aus] = process.argv.slice(2);
const PORT = process.env.CARTE_PORT || '9801';
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1300, height: 1400 }, deviceScaleFactor: 1.5 });
    await p.goto(`http://127.0.0.1:${PORT}/_werkzeuge/carte/satz/blatt.html?druck=1&z=${encodeURIComponent(z)}&q=${encodeURIComponent(art)}`, { waitUntil: 'load' });
    await p.waitForFunction(() => window.CARTE_FERTIG || window.CARTE_FEHLER, null, { timeout: 120000 });
    const f = await p.evaluate(() => window.CARTE_FEHLER);
    if (f) throw new Error(f);
    const bericht = await p.evaluate(() => window.CARTE_FERTIG);
    await p.emulateMedia({ media: 'print' });
    fs.mkdirSync(path.dirname(aus), { recursive: true });
    await p.pdf({ path: aus + '.teil', preferCSSPageSize: true, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    fs.renameSync(aus + '.teil', aus);
    console.log(JSON.stringify(bericht));
  } finally { await b.close(); }
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1); });
