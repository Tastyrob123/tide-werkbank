/* Karten & Preise · TIDE (Weg wie KINILAW) — Bedienung (22.11.2026, Kopie aus der Pairing-Karte im Culinarium Hannover, dort aus der Tafel im Schäfli,
   Schlössli, Gasterntal, Ruedihus, Doldenhorn, Carlton-Europe und mc.js des Grand Beau-Rivage). Karten des Hauses wie gedruckt (_karte-aktuell/): Drinks, Coffee & juices, Kitchen
   (die Gruppen der Menüseite). Die Karte ist ein Baum aus dem Satz (satz/satz.js, gesetzt von satz_bau.py aus den Daten der Website, karten_lesen.py);
   Einträge, Rubriken und Texte erkennt SATZ.art(), die Felder eines Eintrags SATZ.felder(). Zwei Wege «Simple» (Liste und Fenster) und «Advanced»
   (direkt in der Karte schreiben), jede Änderung zuerst als Entwurf, Veröffentlichen druckt die PDF, prüft sie gegen die Daten und baut die Menüseite
   der Website. Rahmen (Kopf, Rand, Startbild, Leiste) aus der Werkzeug-Oberfläche (/tide-werkbank/werkzeuge/_werkzeuge/carte/_ob/, Rahmen «Die Bühne», Kleid catgun).
   «Der nächste Abend» der Vorlage entfällt (feste Karte). Die Karte im Laden ist auf Bretter gedruckt: nie behaupten, eine Änderung gehe dorthin.
   Oberfläche englisch. Server: carte.py über serve.py. Ohne Bibliothek. Kein Auswahlfeld des Betriebssystems. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kopie = x => JSON.parse(JSON.stringify(x));
const PF = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M4.5 3H11v6.5"/></svg>';
const SYM = {
  hoch: '<svg viewBox="0 0 14 14"><path d="m2.5 9 4.5-4.5L11.5 9"/></svg>', runter: '<svg viewBox="0 0 14 14"><path d="m2.5 5 4.5 4.5L11.5 5"/></svg>',
  zu: '<svg viewBox="0 0 16 16"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>', auge: '<svg viewBox="0 0 16 14"><path d="M1 7s2.6-4.5 7-4.5S15 7 15 7s-2.6 4.5-7 4.5S1 7 1 7Z"/><circle cx="8" cy="7" r="1.9"/></svg>',
  augezu: '<svg viewBox="0 0 16 14"><path d="M1 7s2.6-4.5 7-4.5S15 7 15 7s-2.6 4.5-7 4.5S1 7 1 7Z"/><path d="m3 1 10 12"/></svg>',
  korb: '<svg viewBox="0 0 14 14"><path d="M2.5 4h9M5.5 4V2.5h3V4M3.5 4l.6 7.5h5.8L10.5 4"/></svg>', stift: '<svg viewBox="0 0 14 14"><path d="M9.5 2.5 11.5 4.5 5 11H3V9z"/></svg>',
  plus: '<svg viewBox="0 0 14 14"><path d="M7 2.5v9M2.5 7h9"/></svg>', haken: '<svg viewBox="0 0 14 14"><path d="m2.5 7.5 3 3 6-7"/></svg>',
  links: '<svg viewBox="0 0 14 14"><path d="m9 2.5-4.500 4.500L9 11.500"/></svg>', rechts: '<svg viewBox="0 0 14 14"><path d="m5 2.5 4.500 4.500L5 11.500"/></svg>',
  kopie: '<svg viewBox="0 0 14 14"><rect x="4.500" y="4.500" width="7" height="7" rx="1.200"/><path d="M9.500 4.500V3a.8.8 0 0 0-.8-.8H3A.8.8 0 0 0 2.200 3v5.700a.8.8 0 0 0 .8.8h1.500"/></svg>',
};
/* Hauswerte TIDE (13.12.2026): Foto je Karte (Kachel im Rand und Startbild), je Rubrik und je Gericht aus den Fotos der TIDE-Website (website/assets/img/
   <name>-<breite>.webp, quer 640/1200/2000, hoch 600/1000/1500). Die Zuordnung und die Breiten schreibt einlesen.py nach bilder/fotos.json (eine Stelle). */
let FOTO = {};
const BREITEN_STD = [640, 1200, 2000];
const bildU = (n, w) => { const b = (FOTO.breiten || {})[n] || BREITEN_STD, x = b.find(v => v >= w) || b[b.length - 1]; return `/tide-werkbank/werkzeuge/assets/img/${n}-${x}.webp`; };   // nächste Breite der Website
const bildKlein = n => `/tide-werkbank/werkzeuge/_werkzeuge/carte/bilder/z/${n || 'k-gastraum'}.webp`;   // 112 px (einlesen.py vorschaubilder)
const fotoKlein = z => bildKlein(FOTO[z]);
const fotoGross = z => bildU(FOTO[z] || 'k-gastraum', 1200);
const gerichtFoto = (nr, name) => (FOTO.gerichte || {})[nr] || (FOTO.gerichte || {})[String(name || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().toUpperCase()] || '';   // TIDE: Nummer (K01) oder Name
const ROLLEN = { kueche: 'Kitchen', service: 'Service', direktion: 'Manager' };   // Sprachschicht: Küche, Service, Leitung
const werText = wer => wer === 'Read in' ? 'Beim Einlesen' : wer;
/* Namen der Werkzeuge nur aus kleid/catgun.js (WO_HAUS.namen, eine Stelle) */
const NAME = (window.WO && WO.name('karten')) || 'Menus & price lists', STUBE = (window.WO && WO.name('zentrale')) || 'Control panel', SCHREIBTISCH = (window.WO && WO.name('website')) || 'Edit website';
const klein = n => n.charAt(0).toLowerCase() + n.slice(1);   // Name mitten im Satz
/* Die Website: lokal liefert dieser Server ihre Seiten nur lesend aus (serve.py), online liegt sie auf derselben Adresse. Die anderen Werkzeuge je auf
   ihrem Port (WO_HAUS.ports), immer 127.0.0.1 (Fehlerbuch 10a). Eine Werkbank mit eigenem Server gibt es hier nicht. */
const PORTE = (window.WO_HAUS && WO_HAUS.ports) || { zentrale: 9802, marke: 9803, website: 9804, karten: 9801, gaeste: 9806, besuche: 9807, druck: 9809 };
const HAUS = '/';
const PORT_WERKZEUG = PORTE;
const API = '/tide-werkbank/werkzeuge/_werkzeuge/carte/api/';   // lokal (serve.py) und online derselbe Weg
/* Wo die Karten auf der Website stehen (TIDE): die Seite Restaurants (restaurants.html) mit den drei Restaurants, je mit «Die Karte.» und Preisen (web.py). */
const SEITE_DER_KARTE = {};
const ORT_DER_KARTE = { 'restaurants.html': 'Restaurants page' };
const WEBSEITEN = [['restaurants.html', 'Restaurants page']];
let WEBSEITE = 'restaurants.html';
/* Währung (TIDE): alle drei Karten in Euro. Die Preise sind Beispielpreise, bis TIDE seine Preise nennt (OFFEN-TIDE.md). */
const WAEHRUNG = { kinilaw: '€', marisma: '€', arve: '€' };
const waehrung = z => WAEHRUNG[z] || '';
const mitWaehrung = (z, p) => !p ? '' : p + '\u00a0€';
const preisZahl = t => { const m = String(t || '').match(/\d+(?:,\d{1,2})?/g) || []; return Math.max(0, ...m.map(x => parseFloat(x.replace(',', '.')))); };
const preiseAlle = t => (String(t || '').match(/\d{1,3}(?:[.'\u00a0\u202f]\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/g) || []).map(x => parseFloat(/^\d+\.\d{1,2}$/.test(x) ? x : x.replace(/[.'\u00a0\u202f]/g, '').replace(',', '.'))).filter(x => x > 0);   // «1.200» ist ein Preis   // KINILAW: jeder Preis eines Eintrags (280 / 380)
const preisWort = x => Number.isInteger(x) ? String(x) : x.toFixed(2).replace('.', ',');
/* 23.11.2026: die Website (website/) zeigt bis zum Online-Gang die frühere Karte; «Menu on the website» öffnet darum die Menüseite, die das Werkzeug aus der
   gedruckten Karte baut (web.py), wie sie nach dem Veröffentlichen online steht. */
const webAdresse = z => `${API}webseite/vorschau?z=${encodeURIComponent(z)}&seite=restaurants.html#${encodeURIComponent(z)}`;   // TIDE: Abschnitt des Restaurants (id kinilaw, marisma, arve)
/* Bildzeichen an Gerichten gibt es nicht (Marken V und R stehen als Text) */
const SYMBOLE = [];
/* Wege der Oberfläche: lokal liegen La Maison, Le Bureau und die anderen Werkzeuge je auf ihrem Prüfserver */
/* Mac-Prüfung 23.11.2026 (Punkt 19): lokal zeigt ein Knopf nur dann zu einem anderen Werkzeug, wenn es antwortet. Bis zur Antwort und für jedes Werkzeug,
   dessen Server nicht läuft, steht der Name ohne Link (oberflaeche.js: «wo-aus»). Online bleiben die Wege relativ (Unterbau). */
const WEGE_ROH = {};
const LOKAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
/* Tor (Oberchat 05.12.2026, Vorlage Guests wechsel/uebergang.js Teil 1): lokal, aber nicht auf einem der eigenen Ports, also 127.0.0.1:9800 mit allen neun Werkzeugen
   unter einer Adresse. Dann führen alle Wege relativ auf /tide-werkbank/werkzeuge/_werkzeuge/<werkzeug>/, damit der Browser den Wechsel als Seitenübergang zeigt. Ohne Tor wie bisher. */
const TOR = LOKAL && !window.SCH_DIREKT && !Object.keys(PORTE).some(k => String(PORTE[k]) === location.port);
const torWeg = u => TOR ? String(u || '').replace(/^https?:\/\/(127\.0\.0\.1|localhost):\d+/, '') : (u || '');
/* Oberchat 06.12.2026: bis die Wege geprüft sind, zeigt die Leiste dieselben Wege wie im ersten Bild (look/leiste-erst.js: letzter Besuch, sonst Kleid), nie einen
   Zwischenstand, in dem alle anderen Werkzeuge ohne Link dastehen */
const WEGE_ERST = {}; let WEGE_GEPRUEFT = !LOKAL;
if (window.WO && WO.haus && WO.haus.wege && LOKAL) { let m = null; try { m = JSON.parse(sessionStorage.getItem('carte-leiste') || 'null'); } catch (e) { m = null; }
  Object.keys(WO.haus.wege).forEach(k => { if (k !== 'karten') WEGE_ERST[k] = m && m.wege && k in m.wege ? torWeg(m.wege[k]) : torWeg(WO.haus.wege[k]); }); }
if (window.WO && WO.haus && WO.haus.wege && LOKAL) Object.keys(WO.haus.wege).forEach(k => { if (k === 'karten') return; WEGE_ROH[k] = (WO.haus.wege[k] || '').replace(/^https?:\/\/[^/]+/, ''); WO.haus.wege[k] = ''; });
async function wegePruefen() {
  if (!LOKAL || !Object.keys(WEGE_ROH).length) return;
  let da = null;
  try { da = await api('wege'); } catch (e) { da = null; }
  for (const k of Object.keys(WEGE_ROH)) {
    if (da) { WO.haus.wege[k] = torWeg(da[k]); continue; }
    /* ohne den Weg «wege» (anderer Server für das ganze Haus): liefert er das Werkzeug unter derselben Adresse? */
    try { const r = await fetch(WEGE_ROH[k], { cache: 'no-store' }); if (r.ok && !/\/_werkzeuge\/carte\//.test(r.url)) WO.haus.wege[k] = WEGE_ROH[k]; } catch (e) { /* bleibt ohne Link */ }
  }
  WEGE_GEPRUEFT = true; rand(); oben();
}

let NEU_KARTE = false, ANSICHT = 'karte';
let LISTE = [], Z = '', STAND = null, D = null, BASIS = '', MODUS = 'einfach', OFFEN = false, UNDO = [], BLITZ = null, ERWARTET = null, SCHRIFT = null;
/* Oberchat 06.12.2026 (Robert 10:49: «Warum werde ich … immer noch gefragt, ob ich die Seite wirklich verlassen will?»): kein Werkzeug fragt beim Verlassen.
   Ungespeicherte Eingaben liegen bei jeder Änderung und beim Verlassen (pagehide) im Browser, über ts-sicher.js (wirft nie, voll oder gesperrt läuft alles weiter),
   und stehen beim nächsten Öffnen dieser Karte wieder da, weiter als «Not saved yet». Save und Publish wie bisher; danach ist die Ablage leer.
   Wiederhergestellt wird nur auf denselben Entwurf (ERWARTET), auf dem die Eingaben gemacht wurden. */
const ABLAGE = window.TS_SICHER ? TS_SICHER.speicher('catgun-carte:') : null;
const ablageSchl = z => 'catgun-carte:offen:' + z;   // voller Schlüssel mit Vorsilbe (ts-sicher liest beim Start nur Schlüssel mit der Vorsilbe)
let ABLAGE_T = 0;
let SPEICHERT = null;
/* Codex-Gegenprüfung 17.12.2026: ein zweiter Tab ohne Eingaben löschte beim Verlassen die Eingaben des ersten aus dem gemeinsamen Speicher. Jede Ablage trägt
   die Kennung ihres Tabs; ein Tab räumt nur seine eigene weg (eine fremde bleibt für das nächste Öffnen). */
const NEUE_TAB = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const TAB_SS = window.TS_SICHER && TS_SICHER.sitzung ? TS_SICHER.sitzung() : null;
let TAB = (() => {   // bleibt beim Neuladen desselben Tabs gleich (Sitzungs-Speicher des Tabs), ein neuer Tab bekommt eine neue Kennung
  let t = null; try { t = TAB_SS && TAB_SS.getItem('catgun-carte-tab'); } catch (e) { t = null; }
  if (!t) { t = NEUE_TAB(); try { if (TAB_SS) TAB_SS.setItem('catgun-carte-tab', t); } catch (e) { /* nie aufhalten */ } }
  return t;
})();
/* Ein duplizierter Tab erbt den Sitzungs-Speicher und damit die Kennung: er fragt beim Start, ob ein anderer offener Tab sie schon hat, und nimmt dann eine neue */
let TAB_KANAL = null, TAB_FRAGE = TAB, TAB_BEREIT = Promise.resolve();
try { TAB_KANAL = new BroadcastChannel('catgun-carte-tab');
  let fertig = null; TAB_BEREIT = new Promise(r => { fertig = r; setTimeout(r, 250); });   // lade() wartet darauf, bevor es eine Fenster-Ablage liest
  TAB_KANAL.onmessage = ev => { const d = ev.data || {};
    if (d.frage === TAB) TAB_KANAL.postMessage({ belegt: TAB });
    else if (d.belegt && d.belegt === TAB_FRAGE && TAB === TAB_FRAGE) { TAB = NEUE_TAB(); try { if (TAB_SS) TAB_SS.setItem('catgun-carte-tab', TAB); } catch (e) { /* nie aufhalten */ } fertig(); } };
  TAB_KANAL.postMessage({ frage: TAB }); } catch (e) { TAB_KANAL = null; }
/* weg: der Tab wurde verlassen (pagehide). Nur die Fenster-Ablage eines verlassenen Tabs übernimmt ein anderer Tab, nie die eines noch offenen */
let TAB_WEG = false;
addEventListener('pageshow', ev => { if (ev.persisted && TAB_WEG) { TAB_WEG = false;   // zurück aus dem Seitenspeicher: nur neu ablegen, wenn kein anderer Tab die Ablage übernommen hat
  try { if (FENSTER_ABLAGE && ABLAGE) { const y = lsLies(fensterSchl(FENSTER_Z || Z)); if (y && y.zeit === FENSTER_ZEIT) fensterSchreiben(); else if (!$('#fenster').hidden) zu(true); } } catch (e) { /* nie aufhalten */ } } });   // übernommen oder inzwischen neuer abgelegt: das Fenster gilt dort
function eigeneWeg(schl) { try { const x = JSON.parse(ABLAGE.getItem(schl) || 'null'); if (!x || !x.tab || x.tab === TAB) ABLAGE.removeItem(schl); } catch (e) { /* nie aufhalten */ } }
/* carte-F24: kann der Browser die Eingaben nicht mehr dauerhaft ablegen (Speicher voll oder gesperrt), sagt Menus das einmal: sie liegen dann nur noch in diesem Tab */
let ABLAGE_GEWARNT = false;
function ablageDauerhaftPruefen() {
  if (ABLAGE_GEWARNT || !(OFFEN || FENSTER_ABLAGE) || !ABLAGE || !ABLAGE.dauerhaft || ABLAGE.dauerhaft()) return;
  ABLAGE_GEWARNT = true;
  sag('Please save now', 'The browser cannot keep your input any more (its storage is full). It stays only as long as this tab is open.', [{ t: 'Save', f: () => speichern('Saved in the draft') }], true, 20000);
}
let NEU_PFAD = null;   // Pfad des neuen oder kopierten Eintrags, solange sein Fenster offen ist
function ohneNeu() {
  if (!NEU_PFAD) return D;
  try { const k = NEU_PFAD.split('.'), i = +k.pop(), dd = { seiten: kopie(D.seiten), css: D.css }, arr = liesPfad(dd, k.join('.'));
    if (Array.isArray(arr) && i >= 0 && i < arr.length) { arr.splice(i, 1); return dd; } } catch (e) { /* nie aufhalten */ }
  return D;
}
function ablageSchreiben(ohneFenster) {
  clearTimeout(ABLAGE_T); if (!ABLAGE || !Z || !D) return;
  const vorgemerkt = SPEICHERT && inhalt(D) !== SPEICHERT;
  try { if (OFFEN || vorgemerkt) { let o = null; try { o = JSON.parse(vorgemerkt ? SPEICHERT : BASIS); } catch (e) { o = null; }
      /* carte-F07: dazu der Entwurf, auf dem getippt wurde (o, oc), damit die Eingaben nach einem Konflikt auf den neuen Entwurf gelegt werden können */
      const dd = ohneNeu();   // Codex-Gegenprüfung 17.12.2026: der neue Eintrag im offenen Fenster ist noch nicht gespeichert und gehört nur in die Fenster-Ablage dieses Tabs
      ABLAGE.setItem(ablageSchl(Z), JSON.stringify({ basis: ERWARTET || '', s: dd.seiten, c: dd.css, o: o ? o.s : null, oc: o ? o.c : null, tab: TAB })); }
    else eigeneWeg(ablageSchl(Z)); } catch (e) { /* nie aufhalten */ }
  if (!ohneFenster) fensterSchreiben();
  ablageDauerhaftPruefen();
}
/* carte-F12 (Korrekturliste alle-097): Eingaben im offenen Fenster «Edit item» liegen ebenfalls in der Ablage und stehen beim Zurückkommen wieder im Fenster, weiter als «Not saved yet» */
let FENSTER_ABLAGE = null, FENSTER_Z = '', FENSTER_ZEIT = 0;   // FENSTER_Z: die Karte, zu der das offene Fenster gehört
/* Codex-Gegenprüfung 17.12.2026: jeder Tab legt sein offenes Fenster unter einem eigenen Schlüssel ab (fenster:<Karte>:<Tab>), so überschreibt ein zweiter Tab nichts.
   Beim Neuladen holt der Tab seine eigene Ablage zurück, ein neuer Tab die jüngste eines verlassenen Tabs. Ein neuer Eintrag steht nur in dieser Ablage, nie in der gemeinsamen der Karte. */
const FENSTER_VOR = 'catgun-carte:fenster:';
const fensterSchl = z => FENSTER_VOR + z + ':' + TAB;
function fensterSchreiben() {
  if (!ABLAGE || !Z) return;
  try { const x = FENSTER_ABLAGE && FENSTER_ABLAGE();
    if (x) { FENSTER_ZEIT = Date.now(); ABLAGE.setItem(fensterSchl(FENSTER_Z || Z), JSON.stringify({ ...x, tab: TAB, zeit: FENSTER_ZEIT, weg: TAB_WEG })); } } catch (e) { /* nie aufhalten */ }
  ablageDauerhaftPruefen();
}
function fensterWeg() { const z = FENSTER_Z || Z; FENSTER_ABLAGE = null; NEU_PFAD = null; FENSTER_Z = ''; if (!ABLAGE || !z) return; try { ABLAGE.removeItem(fensterSchl(z)); } catch (e) { /* nie aufhalten */ } }
/* Ablagen direkt aus dem dauerhaften Speicher lesen: der Arbeitsspeicher von ts-sicher kann nach der Rückkehr aus dem Seitenspeicher veraltet sein */
function lsLies(k) { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { try { return JSON.parse(ABLAGE.getItem(k) || 'null'); } catch (f) { return null; } } }
function lsSchluessel() { try { return Object.keys(localStorage); } catch (e) { return ABLAGE && ABLAGE.alle ? ABLAGE.alle() : []; } }
function fensterWieder() {
  if (!ABLAGE || !Z || !D) return;
  /* zuerst die eigene Ablage dieses Tabs (Neuladen, auch nach einem Absturz); gibt es sie, kommen fremde nicht in Frage (sie würde sonst überschrieben).
     Sonst die verlassener Tabs, jüngste zuerst, unter einer Sperre über alle Tabs (zwei gleichzeitig geöffnete Tabs übernehmen nie dieselbe); die erste, die sich
     zurückholen lässt, kommt ins Fenster. Eine fremde wird erst gelöscht, wenn dieser Tab sie dauerhaft unter seinem Schlüssel abgelegt hat. Was sich nicht
     zurückholen lässt, bleibt liegen (nach 30 Tagen geht es weg). */
  const z = Z, eig = fensterSchl(Z);
  const holen = () => {
    if (z !== Z || !D || FENSTER_ABLAGE) return;
    const ei = lsLies(eig);
    if (ei) {
      if (fensterZurueck(ei)) return fensterSchreiben();
      if (ei.zeit && Date.now() - ei.zeit > 30 * 864e5) { try { ABLAGE.removeItem(eig); } catch (e) { /* nie aufhalten */ } return; }
      /* die eigene lässt sich nicht zurückholen: sie bleibt als verlassene Ablage liegen, damit ein späteres Fenster dieses Tabs sie nicht löscht */
      try { ABLAGE.setItem(FENSTER_VOR + z + ':liegt' + (ei.zeit || Date.now()), JSON.stringify({ ...ei, tab: 'liegt', weg: true, zeit: ei.zeit || Date.now() })); ABLAGE.removeItem(eig); } catch (e) { /* nie aufhalten */ }
      return;
    }
    const kand = lsSchluessel().filter(k => k.indexOf(FENSTER_VOR + z + ':') === 0 || k === FENSTER_VOR + z).map(k => ({ k, x: lsLies(k) }))
      .filter(o => o.k !== eig && o.x && (o.x.weg || !o.x.tab)).sort((a, b) => (b.x.zeit || 0) - (a.x.zeit || 0));
    for (const { k, x } of kand) {
      if (fensterZurueck(x)) {
        fensterSchreiben();   // ab jetzt offen in diesem Tab
        if (!ABLAGE.dauerhaft || ABLAGE.dauerhaft()) try { ABLAGE.removeItem(k); } catch (e) { /* nie aufhalten */ }
        return;
      }
      if (x.zeit && Date.now() - x.zeit > 30 * 864e5) try { ABLAGE.removeItem(k); } catch (e) { /* nie aufhalten */ }
    }
  };
  try { if (navigator.locks && navigator.locks.request) { navigator.locks.request('catgun-carte-fenster:' + z, holen).catch(() => {}); return; } } catch (e) { /* ohne Sperre weiter */ }
  holen();
}
function fensterZurueck(x) {
  if (typeof x.pfad !== 'string' || !x.pfad) return false;
  /* Codex-Gegenprüfung 17.12.2026: ein neuer oder kopierter Eintrag kommt mit seinen Eingaben an dieselbe Stelle zurück (vorher gingen Text und Preis beim Schliessen
     des Tabs verloren). */
  if (x.neu) {
    let v = null, k = null; try { v = vater(x.pfad); k = JSON.parse(x.n); } catch (e) { v = null; }
    if (!v || !Array.isArray(v.arr) || !v.arr.length || !(v.idx >= 1) || !istEl(k)) return false;
    /* Stelle: wo der Nachbar davor oder danach noch steht; sonst gleich hinter dem Nachbarn davor, wenn er genau einmal vorkommt; sonst die alte Stelle (hat sich ein
       Nachbar inzwischen geändert, etwa sein Preis, kommt der Eintrag trotzdem zurück, die Eingaben gehen nie verloren) */
    const J = i => JSON.stringify(v.arr[i]) || null, passt = i => i >= 1 && i <= v.arr.length && ((x.vor != null && J(i - 1) === x.vor) || (x.nach != null && J(i) === x.nach));
    let i = Math.min(v.idx, v.arr.length);
    if (!passt(i)) { const t = x.vor != null ? v.arr.map((_, j) => j).filter(j => J(j) === x.vor) : []; if (t.length === 1) i = t[0] + 1; }
    const pfad = v.arrPfad + '.' + i;
    v.arr.splice(i, 0, k); liste(); vorschau();
    eintragFenster(pfad, true, x); return true;
  }
  const n = liesPfad(D, x.pfad);
  if (istEl(n) && JSON.stringify(n) === x.n) { eintragFenster(x.pfad, false, x); return true; }
  /* an eine andere Stelle verschoben (z. B. in einem anderen Tab): steht derselbe Eintrag genau einmal auf der Karte, öffnet das Fenster dort */
  const treffer = [], suche = (o, p) => { if (!o || typeof o !== 'object' || treffer.length > 1) return;
    Object.keys(o).forEach(k => { const e = o[k], q = p + '.' + k; if (Array.isArray(o) && istEl(e) && JSON.stringify(e) === x.n) treffer.push(q); suche(e, q); }); };
  try { suche(D.seiten, 'seiten'); } catch (e) { return false; }
  if (!x.einmal || treffer.length !== 1) return false;   // der Eintrag hat sich inzwischen geändert (oder stand beim Ablegen mehrfach auf der Karte)
  eintragFenster(treffer[0], false, x); return true;
}
function ablageMerken() { clearTimeout(ABLAGE_T); ABLAGE_T = setTimeout(ablageSchreiben, 250); }
/* carte-F07: Eingaben auf einem älteren Entwurf (nach einem Konflikt, «Put in the draft», «Change everywhere») gehen nicht verloren: was auf einer Seite getippt wurde, kommt
   auf den neuen Entwurf (Seiten, die nur im anderen Fenster geändert wurden, bleiben wie im neuen Entwurf); x.alt sagt, dass inzwischen anderswo gespeichert wurde */
function ablageHolen(z) {
  if (!ABLAGE) return null;
  try { const x = JSON.parse(ABLAGE.getItem(ablageSchl(z)) || 'null'); if (!x || !Array.isArray(x.s)) return null;
    if (x.basis === (ERWARTET || '')) return x;
    const neu = D && D.seiten, o = x.o;
    let s = x.s, c = x.c; const beide = [];
    /* carte-F60: Feld für Feld zusammenführen (Grundlage o, eigene Eingabe x.s, neuer Stand neu). Überschrieben wird nur, was in diesem Fenster selbst geändert wurde;
       wurde dasselbe Feld in beiden Fenstern geändert, gilt die eigene Eingabe und die Meldung nennt den Wert aus dem anderen Fenster (beide). */
    if (Array.isArray(o) && Array.isArray(neu)) { s = zusammen(o, x.s, neu, beide); c = zusammen(x.oc, x.c, D.css, beide); }
    return { basis: ERWARTET || '', s, c, alt: true, beide };
  } catch (e) { return null; } }
function zusammen(o, m, t, beide) {
  const j = v => JSON.stringify(v);
  if (j(m) === j(o)) return t;
  if (j(t) === j(o) || j(t) === j(m)) return m;
  const art = v => Array.isArray(v) ? 'a' : (v && typeof v === 'object' ? 'o' : 'w');
  if (art(o) === art(m) && art(m) === art(t) && art(o) !== 'w' && (art(o) === 'o' || (o.length === m.length && m.length === t.length))) {
    if (art(o) === 'a') return m.map((x, i) => zusammen(o[i], x, t[i], beide));
    const r = {}; new Set([...Object.keys(o), ...Object.keys(m), ...Object.keys(t)]).forEach(k => { const v = zusammen(o[k], m[k], t[k], beide); if (v !== undefined) r[k] = v; });
    return r;
  }
  beide.push({ ihr: t, mein: m });
  return m;
}
function ablageWeg(z) { if (!ABLAGE) return; try { ABLAGE.removeItem(ablageSchl(z)); } catch (e) { /* nie aufhalten */ } }
addEventListener('pagehide', () => { TAB_WEG = true; try { ablageSchreiben(); } catch (e) { /* nie aufhalten */ } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') try { ablageSchreiben(); } catch (e) { /* nie aufhalten */ } });
const ZM_STD = { einfach: 1.3, frei: 1.3 };   // Robert 03.12.2026: Blatt grösser, «super klein alles … da könnt ihr echt nicht so viel» (vorher 0.62 / 0.8, dann 0.9)
   // Doldenhorn: ab dem ersten «+» darf die Vorschau breiter werden als ihr Platz (seitlich schieben)
let WER = 'Team TIDE', ROLLE = 'direktion',   /* Robert 20.10.2026: «Entfernen diese, wer arbeitet hier? Abfrage.» Fester Eintrag im Protokoll, volle Rechte; Anmeldung erst bei der Auslieferung */
    ZM = { einfach: 1.3, frei: 1.3 }, BEREIT = false, TEXTGEAENDERT = false, TIMER = null, BERICHT = null, GESCHRIEBEN = [], EINST = {}, RECHTE = {};
/* Robert 28.11.2026: «Am Handy nur Simple». Unter 768 px gibt es nur den einfachen Modus, der Schalter zu «Advanced» erscheint dort nicht (carte-look.css). */
const HANDY = () => innerWidth < 768;
const BERUEHREN = () => HANDY() || !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);   // carte-F37: am Handy gibt es keinen Doppelklick
/* Robert 01.12.2026: «dass sich das immer wieder alles zurücksetzt pro Seite. Auf die Grundeinstellungen, wenn es um solche Anzeigeeinstellungen geht.» Modus, Zoom und Ansicht starten immer auf der Grundeinstellung (Simple, Karte), auch beim Wechsel der Karte (lade). */
function grundAnzeige() { MODUS = 'einfach'; ZM.einfach = ZM_STD.einfach; ZM.frei = ZM_STD.frei; ANSICHT = 'karte'; }
grundAnzeige();
if (HANDY()) MODUS = 'einfach';

// ---------------------------------------------------------------- Verbindung
async function api(was, daten) {
  const kopf = { 'X-Carte-Wer': encodeURIComponent(WER), 'X-Carte-Rolle': ROLLE };
  const o = daten === undefined ? { cache: 'no-store', headers: kopf } : { method: 'POST', headers: { 'Content-Type': 'application/json', ...kopf }, body: JSON.stringify(daten) };
  let r;
  try { r = await fetch(API + was, o); } catch (e) { if (e && e.name === 'AbortError') throw e;   /* carte-F71: Seite geht (ts-sicher bricht ab), kein Rückfall-Abruf mehr */
    const f = new Error('No connection. Your input is still here. Please try again in a moment.'); f.stichwort = 'CONNECTION'; if (daten === undefined) return ausRueckfall(was, f); throw f; }
  const j = await r.json().catch(e => { if (e.name === 'AbortError') throw e; return null; });
  /* carte-F09: antwortet unter api/ kein Server von Menus (keine Antwort mit Stichwort, z. B. eine Seite ohne Server), gilt der Rückfall */
  if (!j || (!r.ok && !j.stichwort)) { const e = new Error(daten === undefined ? 'That did not work.' : 'No connection to the server. Your input is still here. Please try again in a moment.'); e.stichwort = daten === undefined ? '' : 'CONNECTION'; e.status = r.status; if (daten === undefined) return ausRueckfall(was, e); throw e; }
  if (!r.ok) {
    const e = new Error(j.fehler || 'Das Werkzeug konnte die Anfrage nicht ausführen.');
    e.stichwort = j.stichwort || ''; e.status = r.status;
    if (daten === undefined && r.status >= 500) return ausRueckfall(was, e);
    throw e;
  }
  if (was === 'status' && (!Array.isArray(j.karten) || !j.karten.length))
    return ausRueckfall(was, fehlerMit('Der Server hat keine Karte geliefert.', 'EMPTY'));
  if (daten === undefined) RUECKFALL_WEGE.delete(was);
  return j;
}
/* KINILAW (12.12.2026, Codex): Stand eines laufenden Veröffentlichens nur live vom Server, nie aus rueckfall.json, mit eigener Zeitgrenze je Abfrage */
async function statusLive(ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(API + 'status', { cache: 'no-store', headers: { 'X-Carte-Wer': encodeURIComponent(WER), 'X-Carte-Rolle': ROLLE }, signal: ac.signal });
    const j = await r.json(); if (!r.ok || !j || !j.bau) throw new Error('no state'); return j.bau;
  } finally { clearTimeout(t); }
}
/* carte-F28: online (Worker im Konto des Hauses) gibt es kein node, kein Playwright und kein Python. Dann macht der Browser, was sonst carte.py macht:
   das PDF aus derselben Druckseite wie drucke.js (pdf-browser.js), die Prüfung «jedes Wort der Karte steht im PDF», die Website-Seiten wie web.py (web-bau.js)
   und «Gerichte überall ändern» wie gerichte.py. Geschickt wird alles in einer Anfrage; der Worker legt Stand, PDF und Seiten in einem Zug ab. */
const ONLINE = () => !!(EINST && EINST.online);
const WEB_AN = () => !!(EINST && EINST.anschluss_pdf && !EINST.demo);   // KINILAW (12.12.2026): Website-Anschluss an und keine Demo
async function formularSenden(was, felder) {
  const f = new FormData();
  for (const [k, v] of Object.entries(felder)) { if (v === undefined || v === null) continue; if (v instanceof Blob) f.append(k, v, 'karte.pdf'); else f.append(k, typeof v === 'string' ? v : JSON.stringify(v)); }
  let r;
  try { r = await fetch(API + was, { method: 'POST', body: f, headers: { 'X-Carte-Wer': encodeURIComponent(WER), 'X-Carte-Rolle': ROLLE } }); }
  catch (e) { const x = new Error('No connection. Your input is still here. Please try again in a moment.'); x.stichwort = 'CONNECTION'; throw x; }
  const j = await r.json().catch(() => null);
  if (!j || !r.ok) { const e = new Error((j && j.fehler) || 'That did not work.'); e.stichwort = (j && j.stichwort) || ''; e.status = r.status; throw e; }
  return j;
}
const fehlerMit = (text, stichwort) => Object.assign(new Error(text), { stichwort });
async function pdfImBrowser(z, art, daten) {
  if (!window.CartePdf) throw fehlerMit('The PDF part of the tool did not load. Please reload the page.', 'PRINT');
  const p = await CartePdf.machen(z, art);
  const b = p.bericht || {};
  if (!p.seiten || p.bytes.length < 2000) throw fehlerMit('The PDF is empty.', 'PRINT');
  const v = daten ? CartePdf.vergleich(daten, p.texte) : null;
  return { blob: new Blob([p.bytes], { type: 'application/pdf' }), seiten: p.seiten, mass: b.mass || null, warn: b.warn || [], fehler: b.fehler || [], v };
}
async function seitenImBrowser(z, entwurf) {   // Website-Seiten mit der neuen Karte, wie web.py; geschickt werden nur die Seiten, die sich ändern
  const karten = {}, grund = {}, heute = {};
  await Promise.all(LISTE.map(async k => {
    const x = k.ziel;
    karten[x] = x === z ? entwurf : (await api('karte?z=' + encodeURIComponent(x))).stand;
    const g = await api('grundstand?z=' + encodeURIComponent(x)).catch(() => null); if (g) grund[x] = g;
  }));
  await Promise.all(CarteWeb.SEITEN.map(async s => { const r = await fetch('/' + s, { cache: 'no-store', credentials: 'same-origin' }); if (r.ok) heute[s] = await r.text(); }));
  const b = CarteWeb.bau(karten, grund, heute), seiten = {};
  CarteWeb.geaendert(heute, b.seiten).forEach(s => { seiten[s] = b.seiten[s]; });
  return { seiten, warn: b.warn };
}
async function probeOnline(z) {
  const k = await api('karte?z=' + encodeURIComponent(z)), art = k.entwurf ? 'entwurf' : 'stand';
  const p = await pdfImBrowser(z, art, null);
  return formularSenden('probe', { z, art, seiten: p.seiten, mass: p.mass, warn: p.warn, pdf: p.blob });
}
async function veroeffentlichenOnline(schritt, erwartet) {
  schritt(0);
  const k = await api('karte?z=' + encodeURIComponent(Z));
  if ((k.entwurf_zeit || k.stand.veroeffentlicht || '') !== erwartet) throw fehlerMit(KONFLIKT, 'CONFLICT');
  if (!k.entwurf) return { ok: true, geaendert: false };
  schritt(1);
  const p = await pdfImBrowser(Z, 'entwurf', k.entwurf);
  if (p.fehler.length) throw fehlerMit('Not everything fits on the pages: ' + p.fehler.slice(0, 3).join('; ') + '. Please move items to another page.', 'FIT');
  if (p.mass && p.mass.some(m => m < 60)) throw fehlerMit('Die Schrift wäre kleiner als 60 % der vorgesehenen Grösse. Kürzen Sie die Karte oder blenden Sie Einträge aus.', 'FIT');
  schritt(2);
  if (p.v.fehlt.length) throw fehlerMit('Texts of the menu are missing in the PDF: ' + p.v.fehlt.slice(0, 5).join(' | '), 'PDF');
  schritt(3);
  let w;
  try { w = await seitenImBrowser(Z, k.entwurf); } catch (e) { throw fehlerMit('The website page could not be built with this menu. Nothing was changed.', 'WEBSITE'); }
  schritt(4);
  return formularSenden('veroeffentlichen', { z: Z, erwartet, pdf: p.blob, seiten: w.seiten, web_warn: w.warn, woerter: p.v.woerter, mass: p.mass, warn: p.warn });
}
async function gerichtOnline(d) {   // wie gerichte.py aendern(): im Browser gerechnet, die Entwürfe gehen als ein Speichern an den Worker
  const karten = {}, erwartet = {};
  await Promise.all(LISTE.map(async x => { const r = await api('karte?z=' + encodeURIComponent(x.ziel)); karten[x.ziel] = r.entwurf || r.stand; erwartet[x.ziel] = r.entwurf_zeit || r.stand.veroeffentlicht || ''; }));
  const neue = CarteWeb.G.aendern(karten, d.name, d.neu, d.nur || null, d.ohne, d.preis == null || d.preis === '' ? null : d.preis), entwuerfe = {};
  Object.keys(neue).forEach(z => { entwuerfe[z] = { daten: neue[z], erwartet: erwartet[z] }; });
  return api('gericht', { name: d.name, preis: d.preis, neu: d.neu, ohne: d.ohne, was: d.was, entwuerfe });
}
/* carte-F09: Start ohne Server. Antworten die Wege api/… nicht, liest Menus rueckfall.json (der Server schreibt sie beim Start und nach jedem Speichern
   und Veröffentlichen) und zeigt die Karten so, wie sie zuletzt gespeichert waren. Speichern geht erst wieder, wenn der Server antwortet; ungespeicherte
   Eingaben bleiben in der Ablage (ts-sicher). */
let RUECKFALL = null, RUECKFALL_GESAGT = false;
const RUECKFALL_WEGE = new Set();
const imRueckfall = () => RUECKFALL_WEGE.has('status') || RUECKFALL_WEGE.has('karte?z=' + encodeURIComponent(Z));
async function ausRueckfall(was, fehler) {
  if (!RUECKFALL) RUECKFALL = fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/rueckfall.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw fehler; return r.json(); }).then(d => { if (!d || !d.status) throw fehler; return d; });
  let d; try { d = await RUECKFALL; } catch (e) { RUECKFALL = null; throw fehler; }
  const weg = was.split('?')[0], z = new URLSearchParams(was.split('?')[1] || '').get('z') || '';
  let aus;
  if (weg === 'status') aus = d.status;
  else if (weg === 'karte' && d.karten && d.karten[z]) aus = d.karten[z];
  else if (weg === 'grundstand' && d.grund && d.grund[z]) aus = d.grund[z];
  else if (weg === 'verlauf') aus = { liste: [] };
  else if (weg === 'gesund') aus = { ok: false };
  else throw fehler;
  if (!RUECKFALL_GESAGT) { RUECKFALL_GESAGT = true; setTimeout(() => { try { sag('No connection to the server', 'You see the menus as they were last saved. Saving works again when the server answers.', [], true, 30000); } catch (e) { /* ohne Meldungsleiste */ } }, 0); }
  if (weg === 'status' || weg === 'karte') RUECKFALL_WEGE.add(was);
  return JSON.parse(JSON.stringify(aus));
}
function sag(titel, text = '', knoepfe = [], fehl = false, dauer = 0) {
  const m = document.createElement('div');
  m.className = 'quit' + (fehl ? ' fehl' : '');
  m.innerHTML = `<div style="flex:1;min-width:0"><b>${h(titel)}</b>${text ? `<span>${h(text)}</span>` : ''}</div>` + knoepfe.map((k, i) => k.href ? `<a href="${h(k.href)}" target="_blank" rel="noopener">${h(k.t)}</a>` : `<button type="button" data-i="${i}">${h(k.t)}</button>`).join('');
  m.addEventListener('click', ev => { const b = ev.target.closest('button[data-i]'); if (b) { knoepfe[+b.dataset.i].f(); m.remove(); } });
  const ort = $('#meldung');
  [...ort.children].forEach(x => { if (x.textContent === m.textContent) x.remove(); });   // dieselbe Meldung nicht doppelt (Speichern und Verlassen des Feldes zugleich, 16.10.2026)
  ort.appendChild(m);
  /* carte-F68: war die Meldungsleiste nach dem Runterscrollen weggeglitten (gemeinsame Schicht, Entscheidung 08.12.), steht eine neue Meldung sonst unter dem Bildschirmrand
     (am Handy «Undo» nach «Hide» bei y 859–895). Eine neue Meldung kommt darum immer ganz ins Bild; beim nächsten Hochscrollen gleitet nichts mehr. */
  try { ort.getAnimations().forEach(a => a.cancel()); } catch (e) { /* alter Browser */ }
  while (ort.children.length > 2) ort.firstElementChild.remove();
  setTimeout(() => m.remove(), dauer || (fehl ? 12000 : 6000));
}
/* carte-F20: holt der Server eine beschädigte Datei aus einer Kopie oder fehlt eine Karte, sagt Menus es einmal je Fall (status().hinweise), statt still weiterzumachen */
const HINWEIS_GEZEIGT = new Set();
let HAUS_ANGABEN = null;   // carte-F32: Öffnungszeit und Telefon aus der veröffentlichten Karte (api/status haus)
function hinweiseZeigen(st) { if (st && st.haus) HAUS_ANGABEN = st.haus; const h0 = (st && st.hinweise) || {}; Object.keys(h0).forEach(z => { const x = h0[z], k = z + x.zeit; if (HINWEIS_GEZEIGT.has(k)) return; HINWEIS_GEZEIGT.add(k); sag('Please check this menu', x.text, [{ t: 'Open check', href: '/tide-werkbank/werkzeuge/_werkzeuge/carte/pruefung.html' }], true, 30000); }); }
/* carte-F65: beim Stichwort PUBLISHING wartet Menus, bis das Veröffentlichen fertig ist, lädt dann den neuen Stand und legt die Eingaben wieder darauf (Ablage, wie nach
   einem Konflikt). Danach geht Speichern ohne CONFLICT, so wie die Meldung es sagt. */
let NACH_BAU = null;
function nachBau() {
  if (NACH_BAU) return; const z = Z; ablageSchreiben();
  NACH_BAU = (async () => { for (let i = 0; i < 400; i++) { await new Promise(r => setTimeout(r, 1500)); let st = null; try { st = await api('status'); } catch (e) { continue; } if (!st.bau || !st.bau.laeuft) break; }
    NACH_BAU = null; if (Z === z && OFFEN) { ablageSchreiben(); await lade(z, true); } })();
}
const KONFLIKT = 'Die Karte wurde inzwischen in einem anderen Fenster geändert. Laden Sie die Seite neu.';
const fehlerSagen = (titel, e) => (e && e.stichwort === 'PUBLISHING' ? nachBau() : 0, sag(titel, (e.stichwort === 'CONFLICT' ? KONFLIKT : e.message) + (e.stichwort ? ` (${e.stichwort})` : ''), e.stichwort ? [{ t: 'What to do?', href: '/tide-werkbank/werkzeuge/_werkzeuge/carte/anleitung.html#' + e.stichwort }] : [], true));

// ---------------------------------------------------------------- Daten-Hilfen
const istKnoten = x => x && typeof x === 'object' && !Array.isArray(x) && x.fn;
const inhalt = d => JSON.stringify({ s: d.seiten, c: d.css });
const geaendert = () => inhalt(D) !== inhalt(STAND);
const liesPfad = (o, p) => p.split('.').reduce((x, k) => x == null ? x : x[/^\d+$/.test(k) ? +k : k], o);
function setzePfad(o, pfad, wert) {
  const kp = /^(.*)~kap(\d)$/.exec(pfad);   // Name oder Rubrik in Kapitälchen: ganzer Wortlaut, gesetzt wie die Werkbank (satz.js kapBau)
  if (kp) { const e = liesPfad(o, kp[1]); e.a = [e.a[0], e.a[1]].concat(SATZ.kapBau(String(wert), kp[2] === '1')).concat(e.a.slice(2).filter(y => y && y.fn === 'el' && /(^| )sb-mp( |$)/.test(SATZ.klasse(y)))); return; }
  const k = pfad.split('.'); let x = o;
  for (let i = 0; i < k.length - 1; i++) x = x[/^\d+$/.test(k[i]) ? +k[i] : k[i]];
  const l = k[k.length - 1]; x[/^\d+$/.test(l) ? +l : l] = wert;
}
function vater(pfad) { const k = pfad.split('.'), i = +k.pop(); return { arr: liesPfad(D, k.join('.')), idx: i, arrPfad: k.join('.') }; }
const istEl = x => istKnoten(x) && x.fn === 'el';
const nachbar = (arr, i, r) => { for (let j = i + r; j >= 0 && j < arr.length; j += r) if (istEl(arr[j]) && !arr[j].aus) return j; return -1; };
/* Preis in der Schreibweise der Karte (TIDE: «24» oder «11,50» in Euro, die Währung steht nicht im Feld):
   «260.00» → «260», «280/380» → «280 / 380»; Vorschlag aus den Nachbarpreisen (C03) */
function nachbarPreise() {
  const aus = [];
  (D.seiten || []).forEach((s, i) => zeilenSeite(i).forEach(r => SATZ.felder(r.n, r.art).forEach(f => { if (f.preis && /\d/.test(f.wert)) aus.push(f.wert.trim()); })));
  return aus.slice(0, 120);
}
function preisForm(v) {   // TIDE: «24», «11,50» (Komma), ohne Währung wie auf der Karte
  const t = String(v ?? '').trim().replace(/^\s*(?:₱|€|php|eur)\s*|\s*(?:php|₱|€|eur)\s*$/gi, '');
  const eins = x => { const m = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(x.trim()); if (!m) return null; return m[2] && +m[2] ? m[1] + ',' + m[2].padEnd(2, '0') : m[1]; };
  const teile = t.split('/').map(eins);
  if (teile.some(x => x === null)) return t;
  return teile.join(' / ');
}

/* Arten der Einträge (satz.js art): was die Liste zeigt und wie das Fenster heisst */
const FN = { eintrag: 'Item', rubrik: 'Section', zwischen: 'Subtitle', titel: 'Title', text: 'Text' };
const LANG = /^(Description|Add-ons|Explanation|Note|Text)/;
function artVon(pfad, d = D) { const k = pfad.split('.'), e = liesPfad(d, k.slice(0, -2).join('.')); return SATZ.art(liesPfad(d, pfad), istKnoten(e) ? e : null); }
function titelVon(n, art) {
  const f = SATZ.felder(n, art || SATZ.art(n));
  const w = f.find(x => /^(Name|Section|Title|Rubrik|Titel)/.test(x.name) && String(x.wert).trim()) || f.find(x => String(x.wert).trim() && !x.preis && !/^(Unit|Marks|Label)/.test(x.name));
  return w ? String(w.wert).replace(/\s+/g, ' ').trim() : (FN[art] || 'Item');
}
function unterVon(n, art) {
  const f = SATZ.felder(n, art || SATZ.art(n)), t = titelVon(n, art);
  return f.filter(x => /^(Description|Note|Add-ons|Explanation|Text)/.test(x.name) && String(x.wert).trim() && String(x.wert).trim() !== t).map(x => String(x.wert).trim()).join(' · ').slice(0, 160);
}
function markeVon(n, art) { const m = SATZ.felder(n, art || SATZ.art(n)).find(x => x.name === 'Marks'); return m ? String(m.wert).trim() : ''; }
function preisVon(n, art) { const f = SATZ.felder(n, art || SATZ.art(n)), p = f.filter(x => x.preis && String(x.wert).trim()).map(x => String(x.wert).trim()).join(' · '), u = f.find(x => x.name === 'Unit'); return p ? p + (u && String(u.wert).trim() ? ' ' + String(u.wert).trim() : '') : ''; }

/* Zeilen der Liste je Seite: Einträge, Rubriken und Texte; in Behälter wird hineingegangen, Rahmen (Fusszeile, Bilder) gehört nicht dazu */
function zeilenSeite(i, d = D) {
  const s = d.seiten[i], aus = [];
  if (!s) return aus;
  const geh = (x, pfad, eltern, tiefe) => {
    if (!istEl(x)) return;
    const a = SATZ.art(x, eltern);
    if (a === 'fest') return;
    if (a) { aus.push({ pfad, n: x, art: a, tiefe, arr: pfad.replace(/\.\d+$/, '') }); return; }
    x.a.slice(2).forEach((y, j) => geh(y, pfad + '.a.' + (j + 2), x, tiefe));
  };
  s.a.slice(1).forEach((y, j) => geh(y, 'seiten.' + i + '.a.' + (j + 1), s, 0));
  return aus;
}

// ---------------------------------------------------------------- Vergleich Stand ↔ Entwurf
function eintraege(d) {
  const aus = [];
  const T = x => String(x ?? '').replace(/\*\*|__|~/g, '');
  d.seiten.forEach((s, i) => {
    const ort = 'Page ' + (i + 1);
    zeilenSeite(i, d).forEach(r => {
      const x = r.n, t = titelVon(x, r.art), bi = bildVon(r);
      const ohne = JSON.parse(JSON.stringify(x)); delete ohne.lage;
      const preis = mitWaehrung(d.ziel, preisVon(x, r.art));
      aus.push({ n: x, pfad: r.pfad, seite: i, art: r.art, key: r.art + '|' + t, ort, text: `${bi ? `<span class="vgl__b" aria-hidden="true" style="background-image:${h(bi)}"></span>` : ''}<b>${h(T(t))}</b>${unterVon(x, r.art) ? `<span>${h(T(unterVon(x, r.art)))}</span>` : ''}${preis ? `<span class="mono">${h(preis)}</span>` : ''}${x.aus ? '<i class="chip grau">ausgeblendet</i>' : ''}`, json: JSON.stringify(ohne) });
    });
    if (s.aus) aus.push({ key: 'seite|' + i, ort, text: '<i class="chip grau">Seite ausgeblendet</i>' });
  });
  return aus;
}
function vergleich(a, b, A = eintraege(a), B = eintraege(b)) {   // A, B: Einträge schon gelesen (Seite Versions hält sie je Fassung)
  const n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i].key === B[j].key ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const aus = [], wegA = [], neuB = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i].key === B[j].key) { if ((A[i].json || A[i].text) !== (B[j].json || B[j].text)) aus.push({ art: 'anders', a: A[i], b: B[j] }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) wegA.push(A[i++]); else neuB.push(B[j++]);
  }
  while (i < n) wegA.push(A[i++]); while (j < m) neuB.push(B[j++]);
  wegA.slice().forEach(x => { const k = neuB.findIndex(y => y.key === x.key); if (k >= 0) { const y = neuB.splice(k, 1)[0]; wegA.splice(wegA.indexOf(x), 1); aus.push({ art: (x.json || x.text) === (y.json || y.text) ? 'verschoben' : 'anders', a: x, b: y }); } });
  wegA.forEach(x => aus.push({ art: 'weg', a: x })); neuB.forEach(y => aus.push({ art: 'neu', b: y }));
  const na = lageAnders(a, b); if (na) aus.push({ art: 'anordnung', n: na, b: { ort: 'On the pages' } });
  /* carte-F02 (07.12.2026): der Schalter «Dots» zählt als Änderung, sonst lässt sich ein Entwurf nur mit «Dots off» nicht veröffentlichen */
  const pAus = d => !!d && (d.seiten || []).length > 0 && d.seiten.every(s => s.punkte === false);
  if (pAus(a) !== pAus(b)) aus.push({ art: 'anordnung', punkte: true, aus: pAus(b), n: 1, b: { ort: 'Whole menu' } });
  return aus;
}
function zustand() {   // je Eintrag im Entwurf: neu / anders (Schlüssel: Titel)
  const st = {};
  if (!STAND) return st;
  vergleich(STAND, D).forEach(v => { if (v.b) st[v.b.key] = v.art; });
  return st;
}

// ---------------------------------------------------------------- Rahmen im Look des Control panels (Robert 26.11.2026)
/* Bausteine 1:1 aus dem Bereichs-Entwurf «Menus» (_entwurf-dashboard/menus-bereich, runde2/stil.css, runde3/zusatz.css, website-bereich): Seitenleiste
   «Lack und Gold» wie im Control panel (Werkzeuge 1–8, Öffnungszeit, Telefon, Guides), Kopfkarte mit geschwungenem Foto, Reiter, Übersicht, Leiste unten.
   Texte der Seitenleiste wie im Control panel (maison/index.html). Fotos der drei Karten wie im Entwurf (b22, b26, b23). */
const IC = {
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
  menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
  buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
  druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
  stift: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  preis: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  verbergen: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  verlauf: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  vergleich: '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M6 9h2M6 13h2M16 9h2M16 13h2"/>',
  speichern: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  senden: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  pfeilr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pfeill: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  oben: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  glas: '<path d="M6 3h12l-1.5 8a4.5 4.5 0 0 1-9 0z"/><path d="M12 15.5V21M8 21h8"/>',
  kaffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  teller: '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v6M21 4v6"/>',
  tafel: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21l2-4M16 21l-2-4"/>',
  lagen: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  log: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  schild: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  daten: '<path d="M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2"/>',
  menue: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
};
const ic = (n, k = 'ico') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.pfeilr}</svg>`;
const wk = (t, i, art = '', attr = '') => `<button type="button" class="wk ${art}" aria-label="${h(t)}" ${attr}>${i ? ic(i) : ''}<span>${t}</span></button>`;
/* TIDE: je Karte ein Foto ihres Restaurants (einlesen.py FOTOS: k-terrasse, m-barra, a-stube wie die Kacheln der Zentrale F&B) und die gedruckte Seite
   (look/kn-<karte>-1.webp, aus dem PDF gerendert). Kopf je Karte der Gastraum, Kopf der Übersicht k-gastraum (wie die Zentrale), Kopf von Versions
   steghaus-glas: kein Foto doppelt in einer Ansicht. Namen ohne Breite, die Breite wählt bildU(). */
const LOOK_FOTO = { kinilaw: 'k-terrasse', marisma: 'm-barra', arve: 'a-stube' };
const LOOK_GROSS = { kinilaw: 'k-gastraum-abend', marisma: 'm-gastraum', arve: 'a-saal' };
const LOOK_SYM = { kinilaw: 'teller', marisma: 'teller', arve: 'teller' };
const LOOK_BLATT = { kinilaw: ['kn-kinilaw-1'], marisma: ['kn-marisma-1'], arve: ['kn-arve-1'] };
const KOPF_UEBER = 'k-gastraum', KOPF_VERSIONEN = 'steghaus-glas';
const LOOK = '/tide-werkbank/werkzeuge/_werkzeuge/carte/look/';
let SICHT = 'ueber';   // 'ueber' (Overview) oder 'karte' (eine Karte bearbeiten)
function stand3() {   // Zustand aller drei Karten in einem Satz
  const n = LISTE.length, live = LISTE.filter(k => k.live || k.pdf_zeit).length, ent = LISTE.filter(k => k.entwurf || (k.ziel === Z && D && geaendert())).length;
  if (ent) return { t: `${ent} ${ent === 1 ? 'draft' : 'drafts'} waiting`, ok: false };
  if (live === n) return { t: `${n} menus, all published`, ok: true };
  if (!live) return { t: `${n} menus, not published yet`, ok: false };
  return { t: `${live} of ${n} menus published`, ok: false };
}
function zustandKarte(k) { return k.entwurf || (k.ziel === Z && D && geaendert()) ? 'Draft' : (k.live || k.pdf_zeit) ? 'Published' : 'Not published yet'; }
function weg(k) { const w = WEGE_GEPRUEFT ? (WO.haus.wege || {})[k] || '' : (WEGE_ERST[k] || ''); return k === 'zentrale' ? mitVon(w) : w; }
/* maison-F05 (alle-050): zwischen den Ports gibt der Browser keine Herkunft mit (Referrer-Policy same-origin). Jeder Weg ins Control panel (Wortmarke, Eintrag
   in der Seitenleiste, Kopf am Handy) trägt darum ?von=carte; maison.js zeigt damit «Back to Menus & price lists». */
function mitVon(w) { if (!w) return w; try { const u = new URL(w, location.href); u.searchParams.set('von', 'carte'); return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href; } catch (e) { return w; } }
function oben() {   // Handy: Kopfzeile mit Wortmarke, Weg zum Control panel und Knopf für die Seitenleiste
  const el = $('#oben'); if (!el) return;
  const z = weg('zentrale');
  /* carte-F37: am Handy steht der kurze Name («Menus») auf einer Zeile; der volle Name brach neben der Wortmarke in vier Zeilen */
  el.innerHTML = `<img class="cg-wm" src="${LOOK}wortmarke-weiss.svg" alt="TIDE"><span class="mono"><span class="cg-lang">${h(NAME)}</span><span class="cg-kurz">${h(NAME === 'Menus & price lists' ? 'Menu cards' : NAME.split(' & ')[0])}</span></span>`
    + (z ? `<a class="wk cg-zentrale" href="${h(z)}">${ic('pfeill')}<span>${h(STUBE)}</span></a>` : `<span class="wk cg-zentrale wo-aus" title="Not running on this computer">${ic('pfeill')}<span>${h(STUBE)}</span></span>`)
    + `<button class="wk cg-hoch cg-aus" type="button" data-hoch title="To the top" aria-label="To the top">${ic('oben')}<span>To the top</span></button>`
    + `<button class="wk wk--rund wo-kopf__ber" type="button" aria-expanded="${document.documentElement.classList.contains('wo-rand-auf')}" aria-label="Tools and links">${ic('menue')}</button>`;
  if (window.cgHochPruef) cgHochPruef();
}
let STATUS_ROT = false, SATZ_ZEICHEN = { ZEICHEN: '', WORTMARKE: '' };
function rand() {   // Seitenleiste wie bei Edit website: look/leiste.js (eine Stelle für Werkzeug, Anleitung und Prüfseite)
  const wege = {}; ['zentrale', 'website', 'gaeste', 'marke', 'editor', 'sticker', 'druck', 'besuche'].forEach(k => { wege[k] = weg(k); });
  const el = $('#rand');
  /* Robert 05.12.2026: die Punkte der Leiste im Kopf (Overview, Drinks …) stehen auch links unter «Menus», wie im Brand editor (markenbuch.js dk-unter) */
  const jetzt = SICHT === 'karte' ? 'z:' + Z : SICHT;
  /* Robert 06.12.2026: «Before / after» und «Earlier versions» sind ein Punkt, «Versions», mit eigener Seite (versionen.js) */
  const unter = [['ueber', 'Overview'], ...LISTE.map(x => ['z:' + x.ziel, x.name]), ['versionen', 'Versions']]
    .map(([a, n]) => ({ an: a === jetzt, attr: a.startsWith('z:') ? `data-z="${h(a.slice(2))}"` : `data-akt="${a}"`, text: n }));
  /* Oberchat 05.12.2026 (Vorlage Guests, Teil 3): dieselbe goldene Markierung bleibt stehen (CG_LEISTE.fuelle), sonst verliert der Seitenübergang sie. Wege, Untertitel
     und Unterpunkte werden für das erste Bild beim nächsten Öffnen gemerkt (look/leiste-erst.js), damit die Leiste dann sofort ganz dasteht. */
  if (window.CG_LEISTE) CG_LEISTE.fuelle(el, CG_LEISTE.html({ wege, menus: stand3().t, imWerkzeug: true, rot: STATUS_ROT, haus: HAUS_ANGABEN, name: NAME, stube: STUBE, unter }));
  if (window.cgHochPruef) cgHochPruef();
  try { sessionStorage.setItem('carte-leiste', JSON.stringify({ wege, menus: stand3().t, rot: STATUS_ROT, haus: HAUS_ANGABEN, unter: unter.map(u => [u.attr, u.text]) })); } catch (e) { /* ohne Speicher: erstes Bild ohne Zahlen */ }
  oben();
}
function kopf() {
  const k = LISTE.find(x => x.ziel === Z) || {}, s3 = stand3(), el = $('#kopf');
  /* FLUESSIG.md (06.12.2026, «Kopf-Rahmen und Foto blenden nie nach Schwarz»): das neue Foto blendet über das bisherige. Das bisherige steht als --ef-alt im neuen
     Rahmen (uebergang.css während des Wechsels, einflug.css während des Auftritts); der Hinweis «Short tour» (rundgang.js) bleibt im Kopf stehen. */
  const altW = el.querySelector(':scope > .wkb'), altB = altW ? altW.style.backgroundImage.replace(/"/g, "'") : '', schild = el.querySelector(':scope > .rdg-schild');
  const wkb = u => `<div class="wkb${altB ? ' mit-alt' : ''}" style="background-image:url('${u}')${altB ? `;--ef-alt:${altB}` : ''}"></div>`;
  ZURUECK_KN.remove();   // der Knopf überlebt den Neubau des Kopfs samt seinem Klick (zurueckEinsetzen)
  if (SICHT !== 'karte') {
    const t = [['ueber', 'Overview'], ...LISTE.map(x => ['z:' + x.ziel, x.name]), ['versionen', 'Versions']], vs = SICHT === 'versionen';
    const g = D && geaendert();
    el.className = 'wkopf p';
    el.innerHTML = `${wkb(bildU(vs ? KOPF_VERSIONEN : KOPF_UEBER, 1800))}
      <div class="wki"><div class="mono">${ic(vs ? 'verlauf' : 'menu', 'mi')}<span>${h(NAME)}</span> · <span data-sprache-nicht>TIDE</span></div><h2>${vs ? 'Versions' : 'Menus'}</h2><p>${vs ? 'What changed on each menu, cut out of the printed page, before and after. Below, every earlier version of the menu. Each version is kept when a menu is published.' : 'One menu for each restaurant. The same data makes the PDF for the printer and the restaurants page of the website.'}</p>
      <div class="wkst"><span class="stp"><i class="pt ${s3.ok ? 'gr' : 'au'}"></i>${h(s3.t)}</span>${vs ? '' : wk('Test PDF', 'pdf', '', 'data-akt="probe"')}${g && !vs ? wk('Before / after', 'vergleich', '', 'data-akt="vgl"') : ''}${g && !OFFEN && darfVeroeffentlichen() ? wk('Publish', 'senden', 'gold', 'data-akt="veroeffentlichen"') : ''}</div></div>
      <div class="tabs" role="tablist">${t.map(([a, n], i) => `<button type="button" class="tab${(vs ? a === 'versionen' : i === 0) ? ' an' : ''}" ${a.startsWith('z:') ? `data-z="${a.slice(2)}"` : `data-akt="${a}"`}>${h(n)}</button>`).join('')}</div>`;
    zurueckEinsetzen(); if (schild) el.appendChild(schild);
    titelPasst();
    return;
  }
  const nr = LISTE.findIndex(x => x.ziel === Z) + 1;
  const datum = k.pdf_zeit ? k.pdf_zeit.slice(0, 10) : (k.stand_zeit ? k.stand_zeit.slice(8, 10) + '.' + k.stand_zeit.slice(5, 7) + '.' + k.stand_zeit.slice(0, 4) : '');
  const fm = (D && D.format) || [210, 297], NORM = { '297x420': 'A3', '210x297': 'A4', '148x210': 'A5' }, kurz = [Math.min(fm[0], fm[1]), Math.max(fm[0], fm[1])].join('x'), format = NORM[kurz] ? NORM[kurz] + (fm[0] > fm[1] ? ' landscape' : '') : fm[0] + ' × ' + fm[1] + ' mm';   // KINILAW: Getränke und Coffee 120 × 297 mm wie gedruckt
  el.className = 'wkopf p klein';
  el.innerHTML = `${wkb(bildU(LOOK_GROSS[Z] || KOPF_UEBER, 1800))}
    <div class="wki"><a class="mono kopf__zurueck" href="#uebersicht" data-akt="ueber">${ic('pfeill', 'mi')}<span>${h(NAME)} · Menu ${nr} of ${LISTE.length}</span></a><h2>${h(k.name || '')}</h2>
    <p>${h(SATZ_KOPF[MODUS === 'frei' ? 'frei' : 'einfach'])}</p>
    <div class="meta kopf__zahlen"><span>${ic('pdf')}${k.seiten || 0} ${k.seiten === 1 ? 'page' : 'pages'} in the PDF</span><span>${ic('lagen')}${h(format)}</span><span>${ic('uhr')}${h(k.pdf_zeit ? 'PDF of ' + datum : 'Last change ' + (datum || '–'))}</span><span>${(k.live || k.pdf_zeit) && !k.entwurf ? ic('check', 'ck') : ''}${h(zustandKarte(k))}</span></div>
    <div class="wkst">${MODUS === 'frei' ? `<div class="seg modus wo-seg kopf__modus" role="group" aria-label="Way of editing"><button type="button" data-m="einfach" aria-pressed="false">Simple</button><button type="button" data-m="frei" aria-pressed="true">Advanced</button></div>${wk('Menu data', 'daten', '', 'data-akt="daten"')}` : ''}${wk('Versions', 'verlauf', '', 'data-akt="versionen"')}</div></div>`;
  zurueckEinsetzen(); if (schild) el.appendChild(schild);
  kopfGleich(); titelPasst();
}
/* KINILAW 11.12.2026: «Speisekarten» ist länger als «Menus» und lief bei 124 px über die Spalte des Kopfs (Prüfpunkt 22, alle Breiten). Passt der Titel
   nach dem Übersetzen nicht in seine Spalte, wird die Schrift genau so weit kleiner; kurze Titel (Siargao, Hamburg) bleiben gross. */
function titelPasst() {
  const breite = h2 => { const m = document.createElement('span'); m.setAttribute('data-sprache-nicht', ''); m.setAttribute('aria-hidden', 'true');
    /* TIDE Titelgrösse (Robert 15.12.2026): lange Titel dürfen auf zwei Zeilen laufen; massgebend ist die breiteste Zeile im Umbruch der Spalte, ohne Worttrennung. */
    m.style.cssText = 'position:absolute;left:0;top:0;display:block;width:' + h2.clientWidth + 'px;visibility:hidden;white-space:normal;hyphens:manual;font:inherit;letter-spacing:inherit;transform:none;animation:none';
    const txt = h2.textContent; m.textContent = txt; h2.appendChild(m);
    const r = document.createRange(), x0 = m.getBoundingClientRect().left; r.selectNodeContents(m); let t = 0;
    for (const q of r.getClientRects()) t = Math.max(t, q.right - x0);
    const w1 = document.createElement('span'); w1.style.cssText = 'white-space:nowrap'; m.textContent = ''; m.appendChild(w1);
    for (const wort of txt.trim().split(/\s+/)) { w1.textContent = wort; t = Math.max(t, w1.offsetWidth); }   // ein einzelnes Wort, das breiter als die Spalte ist, zählt ganz
    m.remove(); return t; };   // Breite des Textes im Satz, ohne Auftritt (transform) und ohne Rand
  /* TIDE (Fehlerjagd 13.12.2026): «Karten & Preise» und «Fassungen» passten in die Spalte, liefen aber in das runde Kopffoto (Maske radial-gradient, 1280 bis 1920).
     Massgebend ist darum auch der Rand des Fotos auf der Höhe des Titels; liegt das Foto über dem Text (Handy), zählt nur die Spalte. */
  const frei = h2 => {
    const k = document.querySelector('#kopf'), b = k && k.querySelector(':scope > .wkb'); if (!b) return Infinity;
    const cs = getComputedStyle(b), m = /radial-gradient\(\s*([\d.]+)%\s+([\d.]+)%\s+at\s+([\d.]+)%\s+([\d.]+)%/.exec(cs.webkitMaskImage || cs.maskImage || ''); if (!m) return Infinity;
    const pos = el => { let x = 0, y = 0; for (let e = el; e && e !== k; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; };
    const pb = pos(b), ph = pos(h2), bw = b.offsetWidth, bh = b.offsetHeight; if (!bw || !bh) return Infinity;
    const cx = pb.x + bw * m[3] / 100, cy = pb.y + bh * m[4] / 100, rx = bw * m[1] / 100, ry = bh * m[2] / 100;
    let r = Infinity; for (const y of [ph.y + h2.offsetHeight * .22, ph.y + h2.offsetHeight / 2, ph.y + h2.offsetHeight * .8]) { /* Höhe der Buchstaben, ohne den Zeilenraum darüber und darunter */ const q = (y - cy) / ry; if (Math.abs(q) < 1) r = Math.min(r, cx - rx * Math.sqrt(1 - q * q)); }
    const f = r - ph.x - 10; return f > h2.clientWidth * 0.5 ? f : Infinity; };
  const los = () => { const h2 = document.querySelector('#kopf .wki h2'); if (!h2) return; h2.style.fontSize = '';
    for (let i = 0; i < 4; i++) { const w = Math.min(h2.clientWidth, frei(h2)), t = breite(h2); if (!w || t <= w) break; h2.style.fontSize = (parseFloat(getComputedStyle(h2).fontSize) * w / t * 0.99).toFixed(1) + 'px'; } };
  los(); Promise.resolve().then(los); if (document.fonts && document.fonts.ready) document.fonts.ready.then(los); setTimeout(los, 1600);
}
addEventListener('resize', () => titelPasst());
/* Alle Karten haben einen gleich hohen Kopf (Oberchat 06.12.2026: «The tile row stays under the cursor and only the content below swaps»): «Coffee & juices» bricht
   in zwei Zeilen um, der Kopf war dort 131 px höher und die Kacheln sprangen. Gemessen wird mit jedem Kartennamen im echten Kopf, der höchste gilt für alle. */
function kopfGleich() {
  const el = $('#kopf'); if (!el) return; el.style.minHeight = '';
  const h2 = el.querySelector('.wki h2'); if (SICHT !== 'karte' || !h2 || LISTE.length < 2 || !el.offsetHeight) return;
  const alt = h2.textContent; let max = 0;
  LISTE.forEach(k => { h2.textContent = k.name || ''; max = Math.max(max, el.offsetHeight); });
  h2.textContent = alt; el.style.minHeight = max + 'px';
}
addEventListener('resize', () => { if (SICHT === 'karte') kopfGleich(); });
const SATZ_KOPF = {
  einfach: 'The preview shows the menu as it will be printed. Click an item and it shows in the list and in the menu at the same height. Every change waits as a draft until you press «Publish».',
  frei: 'Click to pick a part of the menu. Drag to move it, use the corners to make it bigger or smaller, double-click to write. On the right you set font, colour and alignment. ⌘Z takes it back. New items are added in «Simple».',
};
function reiter() {
  /* Robert 05.12.2026: «wenn ich jetzt aber auf Drinks gehe … habe ich keine Möglichkeit mehr, die anderen Sachen anzukreuzen. Oder zurück in die Overview zu kommen.»
     In der Kartenansicht stehen alle Punkte der Leiste der Übersicht: Overview, die drei Karten (Fotokacheln), Before / after, Earlier versions. */
  const klein = (akt, icon, text) => `<button type="button" class="rt rt--klein" role="tab" aria-selected="false" data-akt="${akt}">${ic(icon)}<span>${text}</span></button>`;
  $('#reiter').innerHTML = klein('ueber', 'lagen', 'Overview') + LISTE.map(k => `<button type="button" class="rt kw${k.ziel === Z ? ' an' : ''}" data-z="${k.ziel}" role="tab" aria-selected="${k.ziel === Z}" aria-current="${k.ziel === Z}"><img src="${bildU(LOOK_FOTO[k.ziel] || KOPF_UEBER, 800)}" alt="" decoding="async"><span>${h(k.name)}</span>${k.entwurf || (k.ziel === Z && D && geaendert()) ? '<em class="rt__m">Draft</em>' : ''}</button>`).join('') + klein('versionen', 'verlauf', 'Versions');
}
function listeKopf() {
  const k = LISTE.find(x => x.ziel === Z) || {};
  $('#liste-kopf').innerHTML = `<div><div class="mono">${ic(LOOK_SYM[Z] || 'menu', 'mi')}${h(k.name || '')} · ${k.seiten || 0} ${k.seiten === 1 ? 'page' : 'pages'}</div><h4>${BERUEHREN() ? 'Tap the pencil to change an item' : 'Double-click an item'}</h4></div>
    <div class="seg modus wo-seg" role="group" aria-label="Way of editing"><button type="button" data-m="einfach" aria-pressed="${MODUS === 'einfach'}">Simple</button><button type="button" data-m="frei" aria-pressed="${MODUS === 'frei'}">Advanced</button></div>`;
  const rub = [];
  (D.seiten || []).forEach((s, i) => zeilenSeite(i).forEach(r => { if (r.art === 'rubrik') rub.push([r.pfad, titelVon(r.n, 'rubrik')]); }));
  $('#sekt').innerHTML = rub.map(([p, t]) => `<button type="button" data-akt="spring" data-pfad="${h(p)}">${h(t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t)}</button>`).join('');
  $('#sekt').hidden = !rub.length;
}
function seitenWahl() {   // Page 1, Page 2 unter der Vorschau (nur bei mehr als einer Seite)
  /* KINILAW (12.12.2026, Codex): nur die sichtbaren Seiten, wie im Satz; eine ausgeblendete Seite bekommt keinen Knopf */
  const n = D ? D.seiten.filter(s => !s.aus).length : 0, el = $('#seitenw');
  el.innerHTML = n > 1 && ANSICHT !== 'website' ? Array.from({ length: n }, (_, i) => `<button type="button" data-seite="${i}" class="${i === 0 ? 'an' : ''}">Page ${i + 1}</button>`).join('') : '';
  const k = LISTE.find(x => x.ziel === Z) || {};
  /* KINILAW (12.12.2026, Codex): ohne Server (rueckfall.json) gibt es weder Vorschau noch PDF, die Wege fallen dann weg */
  $('#v-wege').innerHTML = imRueckfall() ? '' : (ANSICHT === 'website' ? `<a class="link" href="${h(webAdresse(Z))}" target="_blank" rel="noopener">Open website preview ${ic('pfeilr')}</a>` : '')
    + (k.live && ANSICHT !== 'website' ? `<a class="link" href="${API}pdf/datei?z=${Z}&q=live" target="_blank" rel="noopener">Published PDF ${ic('pfeilr')}</a>` : '');
}
function seiteZeigen(i) {
  const f = $('#vf'); let d = null; try { d = f.contentDocument; } catch (e) { return; }
  const b = d && d.querySelectorAll('#seiten > .blatt, #seiten .blatt')[i]; if (!b) return;
  const sc = d.scrollingElement || d.documentElement, top = b.getBoundingClientRect().top + sc.scrollTop - 16;
  sc.scrollTo({ top, behavior: 'smooth' });
  $$('#seitenw button').forEach(x => x.classList.toggle('an', +x.dataset.seite === i));
}
/* Übersicht (Overview): Often used, Two menus, Earlier versions, Draft-check-publish (Bereich «Menu and website» entfernt, Robert 05.12.2026: «gibt für mich … überhaupt keinen Sinn»). Zahlen und Rubriken aus den Daten der Karten. */
const UEBER_DATEN = {};
/* TIDE: Fotos der Kacheln wie «Schnelle Änderungen» der Zentrale F&B (calamansi, fruehstueck, strandterrasse, garten, eingang, lotsensuite) */
const OFT = [['preis', 'Change a price', 'Written like on the menu', 'calamansi', 'sicht'], ['verbergen', 'Hide an item', 'Hidden until you show it again', 'fruehstueck', 'sicht'],
  ['plus', 'New item', 'At the end of a section', 'strandterrasse', 'neu-sicht'], ['web', 'Menu or website', 'Switch above the preview', 'garten', 'web-sicht'],
  ['pdf', 'Test PDF', 'Print the draft to look at', 'eingang', 'probe'], ['verlauf', 'Versions', 'Before, after, earlier menus', 'lotsensuite', 'versionen']];
const stitel = (i, t, s) => `<div class="stitel"><span class="snr">${ic(i)}</span><div><h3>${t}</h3><span class="mono">${s}</span></div></div>`;
/* Robert 05.12.2026 («jetzt finde ich das so leer … Irgendwas Informatives?», gewählt a, b, d, g): unter «Two menus» der Block «At a glance» aus den Daten:
   Preise je Karte (d), Zeichen R und V mit ihren Gerichten (a), zuletzt geändert aus dem Protokoll (b), Liefer-Preise auf TravelGO (g, gesichert 19.11.2026). */
let UEBER_EXTRA = null, NAMEN_VERSUCHT = false;   // carte-F39: Versions holt die Schreibweise der Gerichte einmal
/* Probedaten (Oberchat 05.12.2026): Beispiele in Recently changed, Earlier versions und Before / after hängen an einer Schalterdatei, probedaten.json {"an": true}.
   Datei löschen oder "an": false → alle Probedaten sind weg, ohne Knopf im Werkzeug. Fehlt die Datei, gibt es keine Probedaten. */
let PROBE = false;
/* carte-F14 (Korrekturliste alle-045): alle Beispiele auf einmal weg (probedaten.json «an»: false); Julies eigene Einträge bleiben */
async function beispieleWeg() {
  try { await api('beispiele-weg', {}); } catch (e) { return fehlerSagen('Examples not removed', e); }
  PROBE = false; zu();
  if (SICHT === 'ueber') ueberblick(); else alles();
  /* carte-F66: lässt sich zurücknehmen («Undo» in der Meldung) */
  sag('Examples removed', 'Only your own entries show from now on.', [{ t: 'Undo', f: async () => {
    try { await api('beispiele-weg', { zurueck: true }); } catch (e) { return fehlerSagen('Examples not back', e); }
    PROBE = true; if (SICHT === 'ueber') ueberblick(); else alles(); sag('Examples back', 'The example data shows again, marked «Example data».'); } }], false, 15000);
}
async function ueberExtra() {
  try {
    const [g, p, l] = await Promise.all([api('gerichte'), api('protokoll'), api('lieferpreise')]);
    UEBER_EXTRA = { gerichte: g.gerichte || [], protokoll: (p.liste || []).filter(x => x.karte), liefer: l };
  } catch (e) { /* ohne den Block */ }
}
const titel3 = t => String(t || '') !== String(t || '').toUpperCase() ? String(t) : String(t || '').toLowerCase().replace(/(^|[\s&(])([a-z])/g, (m, a, b) => a + b.toUpperCase());
/* carte-F39: Name eines Gerichts in der Schreibweise der Website («The McBagel», api/gerichte anzeige), sonst wie auf der Karte mit grossem Anfang je Wort */
function schreibweise(t) {
  const k = NORM(t), g = UEBER_EXTRA && (UEBER_EXTRA.gerichte || []).find(x => NORM(x.name) === k);
  if (g && g.anzeige) return g.anzeige;
  return t === t.toUpperCase() ? titel3(t) : t;
}
const PT = { entwurf: 'Saved', verworfen: 'Draft discarded', probe: 'Test PDF printed', veroeffentlicht: 'Published', 'veroeffentlichen-abgebrochen': 'Publishing stopped', zurueckholen: 'Earlier version put in the draft', 'beispiele-weg': 'Example data removed', 'beispiele-zurueck': 'Example data back' };
const zahlen = t => (String(t || '').match(/\d+/g) || []).map(Number);
const kurzZeit = z => { const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(z || ''); return m ? `${+m[3]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1]}, ${m[4]}` : h(z || ''); };
/* carte-F62: Tag in Ortszeit (wie die Zeiten vom Server), nie in Weltzeit.
   TIDE (Fehlerjagd 13.12.2026): Ortszeit ist die Hamburger Zeit (Server mit TZ Europe/Berlin), nicht die Zeit des Rechners, auf dem der Browser läuft (sonst steht
   eine Änderung von eben unter «Gestern», sobald der Rechner in einer anderen Zone schon den nächsten Tag hat). Ohne Intl: Zeit des Rechners wie bisher. */
const HAUS_ZONE = 'Europe/Berlin';
const ortTeile = d => { try { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: HAUS_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(x => { p[x.type] = x.value; }); if (p.year && p.month && p.day) return p; } catch (e) { /* ohne Zeitzonen */ }
  return { year: String(d.getFullYear()), month: String(d.getMonth() + 1).padStart(2, '0'), day: String(d.getDate()).padStart(2, '0'), hour: String(d.getHours()).padStart(2, '0'), minute: String(d.getMinutes()).padStart(2, '0') }; };
const ortTag = d => { const p = ortTeile(d); return `${p.year}-${p.month}-${p.day}`; };
function blickHTML() {
  /* Robert 05.12.2026: «mit Miniaturbildern … kleinen Zeichnungen … Graphen oder Balkendiagrammen, dass es geil aussieht». Alles aus den Daten der Karten:
     je Karte Foto und alle Preise als Balken (aufsteigend), Zeichen mit Anteil als Ring und Fotos der Rubriken an den Gerichten, Änderungen der letzten 14 Tage
     als Balken, Preise auf TravelGO als zwei Balken je Gericht und der mittlere Unterschied. */
  if (!UEBER_EXTRA || !UEBER_EXTRA.gerichte.length) return '';
  /* Weg wie KINILAW: gezählt werden die Gerichte mit Preis */
  const X = Object.assign({}, UEBER_EXTRA, { gerichte: UEBER_EXTRA.gerichte.filter(x => x.preis_text) });   // ausgeblendete Gerichte liefert api/gerichte nicht (gerichte.py, _el)
  const nm = z => (LISTE.find(k => k.ziel === z) || {}).name || z;
  const rubFoto = g => imgUrl(gerichtFoto(g.nr, g.name) || (FOTO.rubriken || {})[g.rubrik] || FOTO[g.karte]);   // TIDE: Gericht mit eigenem Foto (Nummer oder Name) → sein Foto
  const nachName = {}; X.gerichte.forEach(g => { const k = NORM(g.name); if (!nachName[k]) nachName[k] = g; });
  const preise = LISTE.map(k => {
    const g = X.gerichte.filter(x => x.karte === k.ziel), p = g.flatMap(x => preiseAlle(x.preis_text)).sort((a, b) => a - b);
    const mx = p.length ? p[p.length - 1] : 1, mi = p.length ? p[0] : 0, mitte = p.length ? p[Math.floor(p.length / 2)] : 0;
    /* Robert 05.12.2026: «Nee, das sieht absolut scheiße aus»: die Balken-Reihe ist raus. Fassung 0 (bis Robert auf der Wahlseite wählt): Foto, Name, Anzahl, Preisspanne. */
    return `<div class="p ugk"><div class="ugkk"><span class="ugf" style="background-image:${imgUrl(FOTO[k.ziel])}"></span><div><div class="mono">${ic(LOOK_SYM[k.ziel] || 'menu', 'mi')}${h(k.name)}</div><b>${g.length} ${g.length === 1 ? 'dish with a price' : 'dishes with a price'}</b></div></div>
      <i class="ugspan">${p.length ? `${mitWaehrung(k.ziel, preisWort(mi))} – ${mitWaehrung(k.ziel, preisWort(mx))}` : ''}</i><span class="ugbspm">Example prices</span></div>`;
  }).join('');
  const alle = X.gerichte.length;
  /* «Signs on the menu» im Stil des Ateliers (Robert 05.12.2026: «übersichtlicher … mehr ateliermäßig»): je Zeichen ein ruhiger Kopf (Zeichen, Name, Satz, Zahl),
     darunter die Gerichte als Liste in Spalten mit grösserem Foto der Rubrik und dem Namen in der Schreibweise der Website. */
  const titel = titel3;   // KINILAW: Rubriken in gemischter Schreibweise («Die eigene Schale») bleiben, wie sie sind
  const fotoGross = g => `url('${bildU((FOTO.rubriken || {})[g.rubrik] || FOTO[g.karte] || KOPF_UEBER, 480)}')`;
  /* Robert 05.12.2026 («zu wenig aussagekräftig, die Gerichte mit einem R aufzuführen», gewählt «Nach Rubrik gruppiert»): je Rubrik eine Zeile mit einem Foto, Name,
     Anzahl und den Gerichten daneben. Kein Foto doppelt, und man sieht, in welchen Rubriken das Zeichen vorkommt. Zeilen untereinander, nie ungleich volle Tafeln nebeneinander. */
  const gruppen = l => { const r = []; l.forEach(x => { let y = r.find(z => z.rubrik === x.rubrik && z.karte === x.karte); if (!y) r.push(y = { rubrik: x.rubrik, karte: x.karte, g: [] }); y.g.push(x); }); return r; };
  /* Robert 05.12.2026, Wahlseite Signs Fassung 7 («Share of the menu as bars»): je Zeichen eine Zeile (Zeichen, Name, Anzahl, Satz), darunter der Anteil an der
     ganzen Karte als Balken, dann je Rubrik Name, Balken, Anzahl und die Gerichte. Alle Rubrik-Balken auf einem gemeinsamen Massstab (grösste Rubrik = voll). */
  /* KINILAW (11.12.2026): Zeichen wie R und V stehen auf den Karten nicht. An ihrer Stelle «Where the dishes are»: auf beiden Karten oder nur auf Siargao (Website,
     Abschnitt «Nur auf Siargao»), je Rubrik der Karte mit ihren Gerichten, gleicher Aufbau wie die Zeichen der Vorlage (Fassung 7). */
  /* «Recently changed» (Robert 05.12.2026: «Da bitte Probedaten eintragen … super unübersichtlich … mit diesen leeren Texten»): keine Balken, nur Zeilen, die
     Gericht und Änderung nennen, nach Tagen (Today, Yesterday, Datum), Uhrzeit vorn, Foto des Gerichts. Echte Einträge zuerst (nur mit Gericht oder «Published»),
     darunter Beispiele aus echten Gerichten mit heutigem Preis, als «Example data» markiert und nie gespeichert. */
  const gName = n => nachName[NORM(n)] || nachName[NORM(String(n).replace(/\s*\([^()]*\)\s*$/, ''))];
  const rolle = r => ROLLEN[r] || '';
  const echt = X.protokoll.map(x => {
    if (x.was === 'veroeffentlicht') return { zeit: x.zeit, foto: imgUrl(FOTO[x.karte]), titel: nm(x.karte), was: 'Published' + (x.seiten ? ` · ${x.seiten} ${x.seiten === 1 ? 'page' : 'pages'}` : ''), wer: [x.wer, rolle(x.rolle)].filter(Boolean).join(' · '), karte: x.karte };
    const m = /^(.*?) · «([^»]+)»/.exec(x.text || ''); if (x.was !== 'entwurf' || !m) return null;
    const g = gName(m[2]); return { zeit: x.zeit, foto: g ? rubFoto(g) : imgUrl(FOTO[x.karte]), titel: g ? (g.anzeige || g.name) : m[2], was: m[1], wer: [x.wer, rolle(x.rolle)].filter(Boolean).join(' · '), karte: x.karte };
  }).filter(Boolean);
  /* Robert 05.12.2026 («Da ist auch die Regel ein bisschen missachtet … auch mit Recently Changed»): nie dasselbe Foto in zwei Zeilen. Gezeigt werden nur Gerichte,
     deren Rubrik-Foto in der Liste noch nicht vorkommt (verschieden). */
  const verschieden = (l, foto, n) => { const da = new Set(), aus = []; for (const x of l) { const f = foto(x); if (da.has(f)) continue; da.add(f); aus.push(x); if (aus.length === n) break; } return aus; };
  const bspG = PROBE ? verschieden(X.gerichte.filter((g, i) => i % 4 === 3), rubFoto, 8) : [];
  /* carte-F13: Preisänderungen stehen als «Price 280 → 290» da; den alten Preis gibt es nur bei echten Einträgen (Protokoll), Beispiele erfinden keinen */
  const ARTEN = [() => 'Hidden', () => 'Back on the menu', () => 'Description changed', () => 'Hidden', () => 'Back on the menu', () => 'Description changed', () => 'Hidden', () => 'Back on the menu'];
  const TAGE = [0, 1, 1, 3, 5, 7, 10, 13], UHR = ['16:05', '11:40', '09:20', '14:35', '10:15', '17:50', '12:05', '08:45'], ROLLE = ['Kitchen', 'Service', 'Manager'];
  /* carte-F67: kein Beispiel mit einer Uhrzeit in der Zukunft und keins über einer echten Änderung. Grenze ist jetzt bzw. die älteste gezeigte echte Änderung;
     ein Beispiel, das nicht davor liegt, rückt um ganze Tage zurück (die Reihenfolge nach der Zeit bleibt). */
  const jetzt = (() => { const p = ortTeile(new Date()); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`; })();   // TIDE: Hamburger Zeit
  const grenze = echt.slice(0, 4).map(z => String(z.zeit || '').slice(0, 16)).filter(Boolean).reduce((m, z) => z < m ? z : m, jetzt);
  const bsp = bspG.map((g, i) => { const d = new Date(); d.setDate(d.getDate() - TAGE[i]); while (ortTag(d) + ' ' + UHR[i] >= grenze) d.setDate(d.getDate() - 1); return { zeit: ortTag(d) + ' ' + UHR[i], foto: rubFoto(g), titel: g.anzeige || g.name, was: ARTEN[i](g), wer: 'Team TIDE · ' + ROLLE[i % 3], bsp: true }; });
  /* carte-F64: echte Einträge fallen nie weg. Ist das Rubrik-Foto schon in einer Zeile, trägt die Zeile das Foto ihrer Karte, sonst das Et-Zeichen der Wortmarke
     (nie dasselbe Foto zweimal); nur die Beispiele werden nach Foto ausgewählt */
  const fotoDa = new Set(), echtZ = echt.slice(0, 4).map(z => { let f = z.foto; if (fotoDa.has(f)) f = imgUrl(FOTO[z.karte]); if (fotoDa.has(f)) f = ET_BILD; if (f !== ET_BILD) fotoDa.add(f); return Object.assign({}, z, { foto: f }); });
  const zeilen = [...echtZ, ...verschieden(bsp.filter(z => !fotoDa.has(z.foto)), z => z.foto, Math.max(0, 6 - echtZ.length))].sort((a, b) => String(b.zeit).localeCompare(String(a.zeit)));
  const heute = ortTag(new Date()), gestern = (() => { const d = new Date(Date.UTC(+heute.slice(0, 4), +heute.slice(5, 7) - 1, +heute.slice(8, 10) - 1)); return d.toISOString().slice(0, 10); })();   // TIDE: Kalendertag vor dem Hamburger Heute (Monats- und Jahreswechsel)
  const tagName = t => t === heute ? 'Today' : t === gestern ? 'Yesterday' : (() => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); return m ? `${+m[3]} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1]}` : t; })();
  /* carte-F13 (Korrekturliste carte-045): nach Tagen gruppiert (Today, Yesterday, Datum), je Zeile Uhrzeit vorn, Foto, Gericht und Änderung, wer; eine Spalte, keine halbe Reihe */
  let tagVor = '';
  const prot = zeilen.map(z => { const tg = tagName((z.zeit || '').slice(0, 10)), kopf = tg !== tagVor ? `<li class="ugday">${h(tg)}</li>` : ''; tagVor = tg;
    return kopf + `<li class="ugc${z.bsp ? ' ugbsp' : ''}"><span class="mono">${h((z.zeit || '').slice(11, 16))}</span><span class="ugcf" style="background-image:${z.foto}"></span><span class="ugct"><b data-sprache-nicht>${h(z.titel)}</b><em>${h(z.was)}</em></span><i>${z.bsp ? 'Example' : h(z.wer || '')}</i></li>`; }).join('');   /* KINILAW (12.12.2026, Codex): jede Beispielzeile sagt selbst «Beispiel» */
  return `${stitel('lagen', 'At a glance', 'From the data of the menus')}
    <div class="ug3">${preise}</div>
    ${''/* KINILAW (12.12.2026, Robert: «das geht so gar nicht»): «Signs on the menu» der Vorlage entfällt; die KINILAW-Karten tragen keine Zeichen, ein Ersatz wäre erfunden */}
    <div class="rr"><div class="p ugl"><div class="ugkopf"><div class="mono">${ic('verlauf', 'mi')}Recently changed</div>${bsp.length && zeilen.some(z => z.bsp) ? '<span class="ugbspm">Example data</span><button type="button" class="link ugbspweg" data-akt="beispiele-weg">Remove examples</button>' : ''}</div>
      <ul class="ugcl">${prot || '<li class="ugday">No changes yet</li><li class="ugc ugleer"><span class="mono">–</span><span class="ugcf" style="background-image:' + imgUrl(FOTO.kinilaw) + '"></span><span class="ugct"><b>The latest saved changes show here</b><em>With the item, the old and the new price, the time and who saved it.</em></span><i></i></li>'}</ul>
      <button type="button" class="link" data-akt="protokoll-alle">Full log <span class="pf">${ic('pfeilr')}</span></button></div></div>`;
}
async function protokollAlle() {
  let l = []; try { l = (await api('protokoll')).liste.filter(x => x.karte); } catch (e) { return fehlerSagen('Log cannot be read', e); }
  const nm = z => (LISTE.find(k => k.ziel === z) || {}).name || z;
  fenster(`<h2>Who did <em>what?</em></h2><p class="satz">The latest entries for all menus, newest first.</p><div class="prot">${l.map(x => `<div><span class="mono">${h(x.zeit)}</span><span><b data-sprache-nicht style="font-weight:600">${h(x.wer)}</b> · <span data-sprache-nicht>${h(nm(x.karte))}</span> · <span>${h(x.was === 'entwurf' && x.text ? x.text : (PT[x.was] || x.was))}</span></span></div>`).join('')}</div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button></div>`, true);
}
async function ueberDaten() {
  const extra = ueberExtra();
  await Promise.all([extra, ...LISTE.map(async k => {
    if (UEBER_DATEN[k.ziel] && UEBER_DATEN[k.ziel].zeit === (k.entwurf_zeit || k.stand_zeit)) return;
    try {
      const r = await api('karte?z=' + encodeURIComponent(k.ziel)), d = r.entwurf || r.stand, rub = [];
      d.seiten.forEach((s, i) => zeilenSeite(i, d).forEach(x => { if (x.art === 'rubrik') rub.push(titelVon(x.n, 'rubrik')); }));
      UEBER_DATEN[k.ziel] = { zeit: k.entwurf_zeit || k.stand_zeit, rub };
    } catch (e) { /* ohne Rubriken */ }
  })]);
}
let UEBER_ZAHL = 0;
function ueberblick(nurKarten) {
  const el = $('#ueber'), nr = nurKarten ? 9 : UEBER_ZAHL++;
  /* Robert 05.12.2026: «Kannst du da bitte 2 Karten draus machen und nicht 3? Also die linken beiden sind quasi die Vorder- und Rückseite der ersten.»
     Drinks (Vorderseite) und Coffee & juices (Rückseite) stehen als eine Karte mit zwei Seiten, wie Kitchen. Ein Klick öffnet Drinks. */
  const GRUPPEN_UE = [['kinilaw'], ['marisma'], ['arve']].map(g => g.map(z => LISTE.find(k => k.ziel === z)).filter(Boolean)).filter(g => g.length);
  const karten = GRUPPEN_UE.map(g => {
    const k = g[0], us = g.map(x => UEBER_DATEN[x.ziel] || { rub: [] }), bl = [].concat(...g.map(x => LOOK_BLATT[x.ziel] || []));
    const zs = g.map(zustandKarte).find(x => x !== 'Published') || 'Published', seiten = g.reduce((a, x) => a + (x.seiten || 0), 0), nrub = us.reduce((a, u) => a + u.rub.length, 0);
    const chips = g.length > 1 ? [...us[0].rub.slice(0, 2), ...us[1].rub.slice(0, 1)] : us[0].rub.slice(0, 3);
    return `<button type="button" class="mkarte p${g.length > 1 ? ' mk2' : ''}" data-z="${k.ziel}"><div class="mkfoto" style="background-image:url('${bildU(LOOK_FOTO[k.ziel] || KOPF_UEBER, 800)}')"></div>
      <div class="mkbl n${bl.length}">${bl.map((b, j) => `<img class="blatt b${j}" src="${LOOK}${b}.webp" alt="" decoding="async">`).join('')}</div>
      <div class="mkt"><div class="mkkopf"><span class="ski">${ic(LOOK_SYM[k.ziel] || 'menu')}</span><span class="pill2">${zs === 'Published' ? ic('check', 'ck') : ''}${h(zs)}</span></div>
      <b>${g.map(x => h(x.name)).join(' · ')}</b><i>${seiten} printed ${seiten === 1 ? 'page' : 'pages'}${g.length > 1 ? ' (front and back)' : ''}${nrub ? ` · ${nrub} ${nrub === 1 ? 'section' : 'sections'}` : ''}</i>
      <div class="mkchips">${chips.map(x => `<span>${h(x === x.toUpperCase() ? x.charAt(0) + x.slice(1).toLowerCase() : x)}</span>`).join('')}</div></div></button>`;
  }).join('');
  /* maison-F50 Runde 3: sind nur die Rubriken der Karten gekommen (ueberDaten), wird nur die Kartenreihe neu gebaut; Kopf, «Often used» und der Rest bleiben stehen */
  const mkAlt = nurKarten && el.querySelector(':scope > .mkarten'); if (mkAlt) { mkAlt.innerHTML = karten;
    /* Firefox-Durchgang 10.12.2026: waren die Daten (UEBER_EXTRA) beim ersten Zeichnen noch nicht da, baute rest() «At a glance» leer, und es kam nie nach
       (in Chromium bei jedem ersten Öffnen, in Firefox nur, weil er langsamer war). Fehlt der Block und sind die Daten jetzt da, kommt er hier dazu. */
    const r2 = el.querySelector(':scope > .rr.r2'); if (r2 && UEBER_EXTRA && !el.querySelector(':scope > .ug3')) { const b = blickHTML(); if (b) { r2.insertAdjacentHTML('beforebegin', b); el.__blick = b; } }
    /* KINILAW (12.12.2026, Codex): steht der Block schon, kommt er mit den frischen Daten neu (Preisspanne und Verlauf nach einer Änderung), nur wenn sich etwas geändert hat */
    else if (r2 && UEBER_EXTRA) { const ug = el.querySelector(':scope > .ug3'), b = blickHTML();
      if (ug && b && b !== el.__blick) { const alt = [ug.previousElementSibling, ug, ug.nextElementSibling].filter(x => x && x !== r2 && !x.classList.contains('mkarten'));
        alt.forEach(x => x.remove()); r2.insertAdjacentHTML('beforebegin', b); el.__blick = b; } }
    return; }
  const html = `${stitel('stift', 'Often used', 'The jobs that come up most often')}
    <div class="wof c6">${OFT.map(([i, t, s, f, a]) => `<button type="button" class="o2 p" data-akt="${a}"><div class="o2b" style="background-image:url('${bildU(f, 480)}')"></div><span class="o2i">${ic(i)}</span><b>${t}</b><i>${s}</i></button>`).join('')}</div>
    ${stitel('menu', 'Printed menus', `${LISTE.length} menus on ${GRUPPEN_UE.length} printed ${GRUPPEN_UE.length === 1 ? 'sheet' : 'sheets'}`)}<div class="mkarten">${karten}</div>
    <div class="ue-rest" hidden></div>`;
  el.innerHTML = html;
  /* FLUESSIG.md: «At a glance» und die Tafeln darunter (unter dem Bildschirmrand) baut beim Wechsel die nächste Aufgabe, vor dem Erscheinen (danach/nachbau) */
  const rest = () => { const r = el.querySelector(':scope > .ue-rest'); if (r) r.outerHTML = `${el.__blick = blickHTML()}
    <div class="rr r2"><div class="wve p"><div class="mono">${ic('verlauf', 'mi')}Earlier versions</div><h4>Every published menu is kept</h4>
      <div class="ver"><span class="dsym">${ic('lagen')}</span><div><b>Original menu</b><i>The menu as it was built</i></div>${wk('Versions', 'verlauf', '', 'data-akt="versionen"')}</div>
      <p>${WEB_AN() ? '«Put in the draft» brings a version back. It goes to PDF and website when you publish again.' : '«Put in the draft» brings a version back. It goes into the PDF when you publish again.'}</p></div>
    <div class="wab2 p"><div class="mono">${ic('senden', 'mi')}Draft, check, publish</div><h4>${WEB_AN() ? 'PDF and website change on «Publish»' : 'The PDF changes on «Publish»'}</h4>
      <div class="flow">${[['speichern', 'Save'], ['vergleich', 'Before / after'], ['pdf', 'Test PDF'], ['senden', 'Publish']].map(([i, x], n) => `${n ? `<span class="fl-p">${ic('pfeilr')}</span>` : ''}<span class="fl-s"><span class="fl-i">${ic(i)}</span>${x}</span>`).join('')}</div>
      <p>${WEB_AN() ? '«Publish» prints the PDF, compares it word for word with the data, builds the restaurants page of the website and only then replaces the old version.' : '«Publish» prints the PDF, compares it word for word with the data and only then replaces the old version. The restaurants page of the website is prepared and goes online with the website.'}</p></div></div>`; };
  /* maison-F50 Runde 3 (09.12.2026): beim ersten Zeichnen der Overview (Ankunft in Menus) steht im ersten Bild nur, was im Fenster ist (Titel und «Often used»),
     ganz und mit Bildern. Die Abschnitte darunter kommen in den Bildern danach, einer je Bild, dann «At a glance» und die Tafeln. Jedes spätere Zeichnen wie bisher. */
  if (nr < 2) { const spaet = [...el.children].filter((c, i) => !c.classList.contains('ue-rest') && i >= 2); spaet.forEach(c => { c.style.display = 'none'; });
    const weiter = () => { const c = spaet.shift(); if (c) c.style.display = ''; if (spaet.length) requestAnimationFrame(weiter); else setTimeout(rest, 0); };
    requestAnimationFrame(() => requestAnimationFrame(weiter)); return; }
  danach(rest);
}
function sichtFlags() { document.body.classList.toggle('sicht-ueber', SICHT === 'ueber'); document.body.classList.toggle('sicht-versionen', SICHT === 'versionen'); $('#ueber').hidden = SICHT !== 'ueber'; const vs = $('#versionen'); if (vs) vs.hidden = SICHT !== 'versionen'; $('#reiter').hidden = SICHT !== 'karte'; $('#arbeit').hidden = SICHT !== 'karte'; }
function randZu() { document.documentElement.classList.remove('wo-rand-auf'); const b = $('.wo-kopf__ber'); if (b) b.setAttribute('aria-expanded', 'false'); }
/* Auftritte in der Übersicht: einflug.js (Bewegungsvorgabe, Oberchat 06.12.2026) */
function ueberAuftritt() {}
/* Oberchat 06.12.2026 (Robert, Safari 00:05): «A tab tile click inside the tool must NEVER scroll the page.» BLEIB setzt reiterwechsel.js für Kachel, Reiter und Seitenleiste */
let BLEIB = false;
/* FLUESSIG.md (06.12.2026): beim Wechsel über Kachel, Reiter oder Seitenleiste (BLEIB) baut das erste Bild nur, was in der neuen Ansicht zu sehen ist (Kopf, Liste,
   Vorschau). Seitenleiste, Reiterzeile und Leiste unten folgen in der nächsten Aufgabe (reiterwechsel.js ruft cgCarte.nachbau), vor dem Erscheinen. Ergebnis gleich. */
const NACHBAU = new Set();
const danach = f => { if (BLEIB) NACHBAU.add(f); else f(); };
function nachbau() { const l = [...NACHBAU]; NACHBAU.clear(); l.forEach(f => f()); }
/* carte-F73 (alle-042): jeder Wechsel der Ansicht (Overview, eine Karte, Versions) legt einen Eintrag im Verlauf an, damit der Zurück-Knopf des Browsers in die vorige
   Ansicht führt (vorher replaceState: Zurück führte aus Menus hinaus). Der Rückweg kommt über hashchange (unten); steht die Adresse schon richtig, entsteht kein Eintrag.
   Während des Starts wird die Adresse nur ersetzt (#prices, Overview ohne Karte). */
let VERLAUF_AN = false;
function adresse(h) { if (location.hash === h) return; if (VERLAUF_AN) history.pushState(null, '', h); else history.replaceState(history.state, '', h); }
function sicht(s, still) {   // Overview ↔ eine Karte
  SICHT = s; sichtFlags();
  if (s === 'ueber') { adresse('#uebersicht'); ueberblick(); ueberDaten().then(() => { if (SICHT === 'ueber') { ueberblick(true); ueberAuftritt(); } }); }
  else if (s === 'versionen') { adresse('#versionen'); if (window.cgVersionen) cgVersionen.seite(); }
  else adresse('#' + Z);
  kopf(); danach(rand); danach(leiste);
  if (s === 'karte') { danach(reiter); if (!still) { if (ANSICHT === 'website') website(); else vorschau(); } }
  if (!still && !BLEIB) window.scrollTo({ top: 0, behavior: 'instant' });   // Kachel, Reiter, Seitenleiste (reiterwechsel.js): die Seite bleibt, wo sie ist
  ansichtMerken();
}
function buehneFoto() {}
/* Reiter-Leiste über dem Foto ab der Fotokante deckend (Robert 05.12.2026: «Ab dem Moment und erst ab dem Moment, wo diese Leiste in das Bild reinragt,
   möchte ich, dass die Leiste nicht mehr transparent ist … überall, bei allen Tools»; Muster Guests 0a34e961). Gemessen wird, wo das Foto des Kopfs (.wkb)
   beginnt; ab dort ist die Leiste deckend (--cg-deck, harte Grenze im Verlauf). Neu bei jeder Grösse, jedem Kopfwechsel und beim Ein- und Ausklappen der Seitenleiste. */
{
  /* Berichtigung (Robert 05.12.2026: «… mit der Rundung des Bildes durch die jeweilige Balkengeschichte gehen»): keine senkrechte Grenze mehr. Die deckende Fläche
     liegt IM Foto als eigene Ebene (.wkb::after) genau unter der Leiste, mit deren Rundung; die Maske des Fotos (Bogen) beschneidet sie, so folgt sie der Fotoform. */
  /* Neu (Oberchat 05.12.2026, Vorlage Sticker editor 63bbfb0c): keine deckende Fläche mehr. Das Foto steht ganz, hat unten eine runde Kante und endet 20 px
     (Handy 14 px) über der Oberkante der Reiterleiste. --cg-fb ist der Abstand von unten; die Klasse cg-foto-ab schaltet Kante und Höhe ein. */
  const decken = () => {
    const kp = $('#kopf'), f = $('#kopf .wkb'), l = $('#kopf .tabs');
    if (!kp || !f) return;
    f.style.setProperty('--cg-ld', 'none');
    const abs = getComputedStyle(f).position === 'absolute';
    const b = f.getBoundingClientRect(), a = l && l.offsetParent !== null ? l.getBoundingClientRect() : null, hk = kp.getBoundingClientRect();
    const luft = innerWidth > 900 ? 20 : 14;
    if (!abs || !a || !a.width || b.right <= a.left || b.left >= a.right) { kp.classList.remove('cg-foto-ab'); kp.style.removeProperty('--cg-fb'); return; }
    kp.style.setProperty('--cg-fb', Math.max(0, hk.bottom - (a.top - luft)).toFixed(1) + 'px'); kp.classList.add('cg-foto-ab');
  };
  let bald = 0; const spaeter = () => { cancelAnimationFrame(bald); bald = requestAnimationFrame(() => { decken(); zurueckRaum(); }); };
  addEventListener('resize', spaeter);
  const k = document.getElementById('kopf');
  /* FLUESSIG.md: das Zerlegen des Titels in Zeilen für seinen Auftritt (einflug.js) ändert am Kopf nichts */
  if (k) { new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('h2, .ef-z')))) spaeter(); }).observe(k, { childList: true, subtree: true }); if (window.ResizeObserver) new ResizeObserver(spaeter).observe(k); }
  /* FLUESSIG.md: die Klassen des Wechsels (reiterwechsel.js, einflug) ändern am Kopf nichts; gemessen wird nur bei anderen Klassen und bei Übergängen, die Lage oder Grösse ändern */
  const WECHSEL_KL = /^(cg-wechsel|cg-aus-kopf|cg-aus-leiste|cg-ruhig|cg-halt)$/, ohne = t => String(t || '').split(/\s+/).filter(c => c && !WECHSEL_KL.test(c)).sort().join(' ');
  new MutationObserver(ms => { if (ms.some(m => ohne(m.oldValue) !== ohne(document.documentElement.className))) spaeter(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  document.documentElement.addEventListener('transitionend', e => { if (!/^(opacity|color|background-color|border-color|box-shadow|filter|fill|stroke)$/.test(e.propertyName)) spaeter(); });
}
/* Robert 03.12.2026: «Muss auch einen schnelleren Weg geben, wenn ich ganz unten bin … wieder nach oben zu kommen.» Runder Knopf über der Leiste, ab 500 px nach unten */
/* Robert 05.12.2026 (zweiter Anlauf): «so einen Button …, der oben rechts erscheint am Bildschirm, der dann sagt to the top». Erscheint, sobald die Seite oder die Vorschau
   in der Mitte nach unten gescrollt ist (Übersicht und Karte); ein Klick bringt beide ganz nach oben. Oben rechts, damit nichts ihn verdeckt (unten rechts lag «Short tour»). */
/* Oberchat 05.12.2026 (Robert: «überall, wo sowas mit dem Scrollen ist»): auch für die Website-Vorschau und jede eigene Scroll-Fläche (Listen in Fenstern wie
   Earlier versions, Full log, All 49). Gemerkt wird die zuletzt gescrollte Fläche; liegt sie in einem Fenster, steht der Knopf über dem Fenster. Lage bleibt oben rechts. */
/* ZURUECK.md Regel 3 (06.12.2026): keine Pille mehr; ab 1200 px letzte Zeile der Leiste (look/leiste.js .r-hoch), darunter in der Kopfleiste neben dem Menüknopf (.cg-hoch). Erscheinen und Ziel wie bisher. */
{ const kn = () => document.querySelectorAll('[data-hoch]'); { let fl = null;
  const rahmen = () => ['#vf', '#web-f'].map(x => $(x)).filter(f => f && !f.hidden && f.offsetParent !== null);
  const fy = f => { try { return f.contentWindow.scrollY; } catch (e) { return 0; } };
  const pruef = () => { const flOk = !!fl && document.contains(fl) && fl.offsetParent !== null && fl.scrollTop >= Math.min(300, Math.max(120, (fl.scrollHeight - fl.clientHeight) * .6));
    const weg = window.scrollY < 400 && !rahmen().some(f => fy(f) >= 300) && !flOk; kn().forEach(k => { if (k.closest('#oben')) k.classList.toggle('cg-aus', weg); else if (k.hidden !== weg) k.hidden = weg; }); };
  document.addEventListener('scroll', ev => { const t = ev.target; if (t && t.nodeType === 1 && t !== document.documentElement && t !== document.body && !t.closest('#rand')) fl = t; pruef(); }, { capture: true, passive: true });
  addEventListener('hashchange', pruef);
  window.cgHochPruef = pruef;
  document.addEventListener('click', ev => { if (!ev.target.closest || !ev.target.closest('[data-hoch]')) return; window.scrollTo({ top: 0, behavior: 'smooth' }); rahmen().forEach(f => { try { f.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* fremd */ } });
    if (fl && document.contains(fl)) fl.scrollTo({ top: 0, behavior: 'smooth' }); });
  setInterval(pruef, 400); } }

/* Verschwindende Leisten (Oberchat 05.12.2026, alle Werkzeuge gleich): die untere Leiste (.leiste) und die stehende Chip-Leiste (.sekt) gleiten beim Runterscrollen
   in 250 ms aus dem Bild und kommen beim Hochscrollen zurück; ganz oben und ganz unten sind sie immer da, Bewegungen unter 8 px lösen nichts aus. Weg geht eine Leiste
   nur, solange sie steht (sticky), sonst läge sie mitten im Inhalt. */
{ const H = document.documentElement; let y0 = scrollY, weg = false;
  const setz = w => { weg = w; H.classList.toggle('cg-leisten-weg', w);
    const s = $('#sekt'), l = $('#leiste');
    if (s) s.classList.toggle('cg-weg', w && s.getBoundingClientRect().top <= 1);
    if (l) l.classList.toggle('cg-weg', w && l.getBoundingClientRect().bottom >= innerHeight - (innerWidth <= 900 ? 11 : 17)); };
  addEventListener('scroll', () => { const y = scrollY, max = H.scrollHeight - innerHeight;
    if (y < 12 || y > max - 12) { if (weg) setz(false); y0 = y; }
    else if (Date.now() - (window.cgRuhe || 0) < 1300) y0 = y;   // Sprung zu einer Rubrik (Chip): die Leisten bleiben stehen
    else { const d = y - y0; if (Math.abs(d) >= 8) { setz(d > 0); y0 = y; } } }, { passive: true });
}
/* «← Back to <Werkzeug>» (Oberchat 06.12.2026, Vorlage Brand book editor wechsel/ZURUECK.md): steht in der Kennzeile über dem Titel, rechtsbündig, in ihrer Schrift
   und Grösse, der Pfeil links; passt er nicht daneben, rückt er in die zweite Zeile, wieder rechtsbündig. Keine Pille, nichts Festes, nichts in der unteren Leiste.
   Er steht nur, wenn man aus einem anderen Werkzeug kam, und führt dorthin zurück (bei ungespeicherten Änderungen zuerst die Frage). */
const ZURUECK_KN = $('#cg-zurueck');
/* Oberchat 05.12.2026: zwischen den Ports gibt der Browser keine Herkunft mit. Jedes Werkzeug hängt beim Wechsel ?von=<eigener Schlüssel> an (hier: carte, gehen()),
   online zusätzlich sessionStorage «catgun-von». Beim Ankommen wird ?von gelesen und aus der Adresse genommen. Erkannt werden Ordner- und Kleid-Schlüssel. */
const VON_KEY = { maison: 'zentrale', zentrale: 'zentrale', bureau: 'website', website: 'website', reception: 'gaeste', gaeste: 'gaeste', livre: 'marke', marke: 'marke',
  'markenbuch-editor': 'editor', markeneditor: 'editor', editor: 'editor', sticker: 'sticker', imprimerie: 'druck', druck: 'druck', registre: 'besuche', besuche: 'besuche' };
const VON_NAME = { zentrale: STUBE, website: 'Website', gaeste: 'Guests', marke: 'Brand book', editor: 'Brand editor', sticker: 'Stickers', druck: 'Print & feed', besuche: 'Visitors' };
const VON_ORDNER = { zentrale: 'maison', website: 'bureau', gaeste: 'reception', marke: 'livre', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' };
const HERKUNFT = (() => {
  let v = null; try { const u = new URL(location.href); v = u.searchParams.get('von'); if (v !== null) { u.searchParams.delete('von'); const weg = () => history.replaceState(history.state, '', location.pathname + u.search + location.hash); if (window.cgNachZeigen) cgNachZeigen(weg); else weg(); } } catch (e) { v = null; }
  if (!v) { try { v = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von'); (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).removeItem('catgun-von'); } catch (e) { /* ohne Speicher */ } }
  if (!v && document.referrer) { try { v = (/\/_werkzeuge\/([^/]+)\//.exec(new URL(document.referrer).pathname) || [])[1]; } catch (e) { v = null; } }
  const k = VON_KEY[v]; if (!k) return null;
  const w = (window.WO && WO.haus && WO.haus.wege || {})[k === 'editor' ? 'markeneditor' : k] || '/tide-werkbank/werkzeuge/_werkzeuge/' + VON_ORDNER[k] + '/';
  return { url: w, name: VON_NAME[k] };
})();
function ansichtMerken() { zurueckKnopf(); }
function zurueckZiel() { return HERKUNFT ? { name: HERKUNFT.name, url: HERKUNFT.url } : null; }
function zurueckKnopf() {
  const b = ZURUECK_KN, z = zurueckZiel(); b.hidden = !z; if (!z) return;
  b.querySelector('span').textContent = 'Back to ' + z.name; b.setAttribute('aria-label', 'Back to ' + z.name); b.title = 'Back to ' + z.name;
}
function zurueckEinsetzen() {
  const kenn = $('#kopf .wki > .mono'); if (!kenn) return;
  const zeile = document.createElement('div'); zeile.className = 'cg-kenn'; kenn.replaceWith(zeile); zeile.append(kenn, ZURUECK_KN); zurueckKnopf(); zurueckRaum();
}
/* Am Rechner läuft rechts der Bogen des Kopffotos an die Kennzeile heran: die Zeile endet 20 px davor (Bogen aus der Maske in look/carte-look.css .cg-foto-ab:
   Ellipse 85 % × 75 % um die rechte Kante auf 25 % Höhe). Ohne Bogen endet sie vor dem Foto, wenn es neben ihr liegt. */
function zurueckRaum() {
  const z = $('#kopf .cg-kenn'), f = $('#kopf .wkb'), kp = $('#kopf'); if (!z) return;
  z.style.maxWidth = ''; if (!f || ZURUECK_KN.hidden) return;
  const r = z.getBoundingClientRect(), b = f.getBoundingClientRect(), zeile = parseFloat(getComputedStyle(ZURUECK_KN).lineHeight) || 20;
  const y0 = r.top, y1 = r.top + 2 * zeile + 6;
  if (b.top > y1 || b.bottom < y0 || b.left >= r.right) return;   // Foto über oder unter der Zeile (Handy) oder rechts daneben
  let x = b.left;
  if (kp.classList.contains('cg-foto-ab')) {
    const rx = .85 * b.width, ry = .75 * b.height, cy = b.top + .25 * b.height;
    x = Math.min.apply(null, [y0, y1].map(y => { const d = (y - cy) / ry; return Math.abs(d) >= 1 ? b.right : b.right - rx * Math.sqrt(1 - d * d); }));
  }
  if (x - 20 < r.right) z.style.maxWidth = Math.max(0, Math.floor(x - 20 - r.left)) + 'px';
}
ZURUECK_KN.addEventListener('click', () => { const z = zurueckZiel(); if (!z) return; gehen(z.url); });

/* Knopfleisten als Mulde (Robert 05.12.2026, alle neun Werkzeuge: «in so einer Mulde … in so einer richtigen 3D-Strukturmulde», Vorlage Backoffice .tagnacht/.schalter):
   die Leiste ist eingeprägt, der aktive Reiter sitzt erhaben darin (Gold, Kreuzschraffur). Gilt für die Reiter im Kopf (.tabs), die Rubriken (.sekt),
   Menu/Website (.umsch) und Simple/Advanced (.seg). Beim Wechsel fliesst der Knopf als zähe Goldmasse zum neuen Reiter: goldtropfen.js aus Visitors
   (0e8d9771, jetzt 640 ms wie die Vorlage; Oberchat 05.12.2026, Robert: «die Zwischenstufe mit dem Goldschleim … war gut», dann «noch ein kleines bisschen schneller»), unverändert eingebunden. Die Leisten werden neu
   gezeichnet; der Name der Leiste (dritter Wert) lässt die neue Leiste den Fluss der alten übernehmen. */
{ const LEISTEN = '.cgl .tabs, .cgl .sekt, .cgl .umsch, .cgl .seg, .cgl .seiten2', AN = ':scope > .an, :scope > [aria-pressed="true"], :scope > [aria-current="true"], :scope > [aria-selected="true"]', LETZT = {}; let rf = 0;
  /* Name je Art der Leiste: Simple/Advanced wird beim Umschalten an anderer Stelle neu gezeichnet, die neue Leiste übernimmt so den Fluss der alten */
  const schl = b => 'carte-' + ['tabs', 'sekt', 'umsch', 'seg', 'seiten2'].find(c => b.classList.contains(c));   // Page 1 / Page 2 unter der Vorschau eingeschlossen (Oberchat 05.12.2026: jede Knopfreihe)
  const setze = () => { rf = 0; document.querySelectorAll(LEISTEN).forEach(b => {
    if (b.offsetParent === null) return;
    if (!b.classList.contains('cg-mulde')) b.classList.add('cg-mulde');   // add schreibt die Klasse auch, wenn sie schon da ist; das weckte den Wächter unten in jedem Bild neu (Dauerschleife)
    /* Leiste innen neu geschrieben (Rubriken): den Knopf, mit dem goldtropfen.js rechnet, wieder vorn einsetzen, statt einen neuen anzulegen */
    const gt = b.__goldTropfen; if (gt && gt.k && !gt.k.isConnected) b.insertBefore(gt.k, b.firstChild);
    if (!b.querySelector(':scope > .cg-knopf')) { const kn = document.createElement('span'); kn.className = 'cg-knopf nl-knopf'; kn.setAttribute('aria-hidden', 'true'); kn.setAttribute('data-wo-bw-nie', ''); b.insertBefore(kn, b.firstChild);
      /* Goldtropfen (Oberchat 06.12.2026, 14:30): übernimmt die neue Leiste das Gold einer alten (Simple/Advanced), steht es im ersten Bild ganz da, ohne Einblenden */
      const vor = LETZT[schl(b)]; if (vor && vor !== b && vor.__goldTropfen && vor.__goldTropfen.gezeigt) { kn.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { kn.style.transition = ''; })); } }
    const an = b.querySelector(AN);
    b.classList.toggle('cg-mulde--bereit', !!(an && an.offsetWidth));
    if (window.goldTropfen) { goldTropfen(b, AN, schl(b)); LETZT[schl(b)] = b; }
  }); };
  const bald = () => { if (!rf) rf = requestAnimationFrame(setze); };
  /* FLUESSIG.md (06.12.2026): Klassen, die nur Bewegung tragen (Ausblenden beim Wechsel, Auftritte ef-*, Gold der Mulde, Aufblitzen), ändern keine Leiste;
     sie weckten das Nachmessen aller Leisten in vielen Bildern eines Wechsels (9 ms je Mal) */
  const NUR_BEWEGUNG = /^(cg-weg0?|ef-[\w-]+|cg-mulde(--bereit)?|blitz|gewaehlt|wk-da)$/, klassen = t => String(t || '').split(/\s+/).filter(c => c && !NUR_BEWEGUNG.test(c)).sort().join(' ');
  const egal = m => (m.type === 'childList' && [...m.addedNodes].every(n => n.classList && n.classList.contains('cg-knopf')) && !m.removedNodes.length)
    || (m.type === 'attributes' && m.attributeName === 'class' && klassen(m.oldValue) === klassen(m.target.getAttribute('class')))
    || (m.type === 'childList' && m.target.closest && m.target.closest('.ef-titel, .ef-z'));
  new MutationObserver(ms => { if (ms.every(egal)) return; bald(); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'aria-pressed', 'aria-current', 'aria-selected', 'hidden'] });
  addEventListener('resize', bald); if (document.fonts && document.fonts.ready) document.fonts.ready.then(bald); bald(); }

// ---------------------------------------------------------------- Liste (Einfach)
function reiheHTML(r, st, bild) {
  const n = r.n, a = r.art, t = titelVon(n, a), u = unterVon(n, a), p = mitWaehrung(Z, preisVon(n, a));
  const k0 = a + '|' + t;
  const chip = st[k0] === 'neu' ? '<i class="chip">New on the menu</i>' : st[k0] === 'anders' ? '<i class="chip">Changed</i>' : st[k0] === 'verschoben' ? '<i class="chip grau">Moved</i>' : '';
  const aus = n.aus ? '<i class="chip grau">Hidden</i>' : '';
  const k = `<div class="r__k">${a === 'rubrik' ? WO.knopf('Add item', 'plus', 'gold', { klein: true, attr: 'data-akt="neu-hier"' }) : ''}<button class="rund" type="button" data-akt="edit" title="Edit" aria-label="Edit">${SYM.stift}</button><button class="rund" type="button" data-akt="kopie" title="Copy" aria-label="Copy">${SYM.kopie}</button><button class="rund" type="button" data-akt="hoch" title="Move up" aria-label="Move up">${SYM.hoch}</button><button class="rund" type="button" data-akt="runter" title="Move down" aria-label="Move down">${SYM.runter}</button><button class="rund" type="button" data-akt="aus" title="${n.aus ? 'Show again' : 'Hide'}" aria-label="${n.aus ? 'Show again' : 'Hide'}">${n.aus ? SYM.augezu : SYM.auge}</button><button class="rund gefahr" type="button" data-akt="weg" title="Remove" aria-label="Remove">${SYM.korb}</button></div>`;
  const kl = ['r', n.aus ? 'aus' : '', a === 'rubrik' ? 'r--rubrik' : '', ['zwischen', 'titel'].includes(a) ? 'r--klein' : '', a === 'text' ? 'r--text' : ''].filter(Boolean).join(' ');
  return `<div class="${kl}${bild ? ' r--bild' : ''}" data-pfad="${h(r.pfad)}">${bild ? `<span class="r__b" aria-hidden="true" data-bild="${h(bild)}"></span>` : ''}<div class="r__t" data-akt="waehle"><b data-sprache-nicht>${h(t)}</b>${markeVon(n, a) ? markeVon(n, a).split(/[\s,]+/).filter(Boolean).map(x => `<i class="r__mk mark">${h(x)}</i>`).join('') : ''}${a !== 'eintrag' && a !== 'rubrik' ? `<small>${h(FN[a])}</small>` : ''}${chip}${aus}${a !== 'rubrik' && u ? `<span data-sprache-nicht>${h(u)}</span>` : ''}</div><span class="r__p">${h(p)}</span>${k}</div>`;
}
/* Bild je Zeile (Fehlerbuch 10a, Robert 19.10.2026: «in allen Tools Bilder dazu»): nur Fotos des Hauses von der Website. Ein Gericht zeigt nur ein Foto,
   das wirklich es zeigt; die Fotos des Hauses zeigen Rubriken, darum trägt die Rubrik ihr Bild, nie jede Zeile dasselbe.
   Rubriken ohne eigenes Foto tragen das Et-Zeichen der Wortmarke; der Titel der Karte ihr Foto. */
const imgUrl = n => `url('${bildKlein(n)}')`;
const ET_BILD = "url('/tide-werkbank/werkzeuge/_werkzeuge/carte/bilder/et.svg')";
function rubrikBild(t) { const f = (FOTO.rubriken || {})[t]; return imgUrl(f || FOTO[Z]); }   // Robert 05.12.2026: kein Platzhalter-Zeichen mehr; neue Rubrik ohne eigenes Foto: das Foto der Karte
/* TIDE: ein Gericht trägt das Foto, das die Website für dieses Gericht zeigt (FOTO.gerichte je Nummer K01–K06 oder Name, einlesen.py) */
function nrVon(n) {
  if (!n || typeof n !== 'object' || n.fn !== 'el') return '';
  if (/\sclass="[^"]*\bsb-nr\b/.test(n.a[1] || '')) return n.a.slice(2).filter(x => typeof x === 'string').join('').trim();
  for (const y of n.a.slice(2)) { const t = nrVon(y); if (t) return t; }
  return '';
}
function bildVon(r) {
  if (r.art === 'titel') return imgUrl(FOTO[Z]);
  if (r.art === 'rubrik') return rubrikBild(titelVon(r.n, 'rubrik'));
  if (r.art === 'eintrag') { const f = gerichtFoto(nrVon(r.n), titelVon(r.n, 'eintrag')); if (f) return imgUrl(f); }
  return '';
}
/* FLUESSIG.md (06.12.2026, kein Bild über 20 ms): beim Wechsel über Kachel, Reiter oder Seitenleiste (BLEIB) kommen erst die Zeilen, die man sieht (eine Bildschirmhöhe
   und etwas mehr), der Rest folgt in kleinen Stücken, je eines nach einem gezeichneten Bild. Zeilen, Reihenfolge und Inhalt sind dieselben wie in einem Stück. */
let LISTE_LAUF = 0;
function liste() {
  const el = $('#liste'), lauf = ++LISTE_LAUF;
  const st = zustand();
  const teile = D.seiten.map((s, i) => {
    const zl = zeilenSeite(i), rub = zl.some(r => r.art === 'rubrik'), ein = zl.some(r => r.art === 'eintrag');
    const fuss = `<div class="neu-zeile pzf">${ein ? wk('Item at the end', 'plus', '', `data-akt="neu-ende" data-i="${i}"`) : ''}${rub ? wk('New section', 'lagen', '', `data-akt="rubrik-neu" data-i="${i}"`) : ''}${zl.some(r => KL(r.n).includes('sb-hinweis')) ? wk('New note', 'stift', '', `data-akt="notiz-neu" data-i="${i}"`) : ''}</div></div>`;
    return { reihen: BLEIB ? zl : zl.map(r => reiheHTML(r, st, bildVon(r))), fuss, kopf: `<div class="teil${s.aus ? ' aus' : ''}" data-teil="${i}" style="--i:${Math.min(i, 6)}"><div class="teil__k"><b class="mono">Page ${i + 1}</b><span class="mono">${zl.filter(r => r.art === 'eintrag').length} ${zl.filter(r => r.art === 'eintrag').length === 1 ? 'item' : 'items'}</span><div style="display:flex;gap:6px"><button class="rund" type="button" data-akt="s-hoch" data-i="${i}" aria-label="Page forward">${SYM.hoch}</button><button class="rund" type="button" data-akt="s-runter" data-i="${i}" aria-label="Page back">${SYM.runter}</button><button class="rund" type="button" data-akt="s-aus" data-i="${i}" aria-label="Hide page">${s.aus ? SYM.augezu : SYM.auge}</button></div></div>` };
  });
  if (!BLEIB) el.innerHTML = teile.map(t => t.kopf + t.reihen.join('') + t.fuss).join('');
  else {
    const html = l => l.map(r => reiheHTML(r, st, bildVon(r))).join('');
    let platz = Math.max(16, Math.ceil((innerHeight + 400) / 70)); const rest = [];
    el.innerHTML = teile.map((t, i) => { const n = Math.min(t.reihen.length, platz); platz -= n; if (n < t.reihen.length) rest.push({ i, r: t.reihen.slice(n) }); return t.kopf + html(t.reihen.slice(0, n)) + t.fuss; }).join('');
    if (rest.length) {
      const weiter = () => requestAnimationFrame(() => setTimeout(stueck, 0));
      const stueck = () => {
        if (lauf !== LISTE_LAUF) return;
        const t0 = performance.now();
        while (rest.length && performance.now() - t0 < 4) {
          const x = rest[0], f = el.querySelector(`.teil[data-teil="${x.i}"] > .neu-zeile`);
          if (!f) { rest.length = 0; break; }
          f.insertAdjacentHTML('beforebegin', html(x.r.splice(0, 4))); if (!x.r.length) rest.shift();
        }
        bilderZeigen();
        if (rest.length) weiter();
      };
      weiter();
    }
  }
  if (BLITZ) { const r = $(`.r[data-pfad="${BLITZ}"]`); if (r) { r.classList.add('blitz', 'gewaehlt'); r.scrollIntoView({ block: 'nearest' }); } BLITZ = null; }   // Abnahme 28.11.2026: die geänderte oder verschobene Zeile bleibt gewählt, ihre Werkzeuge bleiben da (mehrmals verschieben ohne neu zu wählen)
  bilderZeigen(); listeKopf();
}
/* Zeilenbilder erst laden, wenn die Zeile ins Bild kommt (Weinkarte: 172 Flaschen; gedrosselt stand die Karte sonst erst nach 6,2 s) */
let BILD_BEOB = null;
function bilderZeigen() {
  const alle = $$('#liste .r__b[data-bild]');
  const zeig = el => { el.style.backgroundImage = el.dataset.bild; el.removeAttribute('data-bild'); };
  if (!('IntersectionObserver' in window)) return alle.forEach(zeig);
  if (BILD_BEOB) BILD_BEOB.disconnect();
  BILD_BEOB = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { zeig(e.target); BILD_BEOB.unobserve(e.target); } }), { rootMargin: '400px 0px' });
  alle.forEach(el => BILD_BEOB.observe(el));
  /* Hakeln beim Scrollen (Oberchat 06.12.2026, Robert «dass die Bilder alle so schnell laden, wie sie sollen»): beim schnellen Scrollen kamen Zeilen ohne Foto ins Bild
     (Kitchen b33, b01). Steht die Liste, holt der Browser die übrigen Fotos im Hintergrund nach, die nächsten zuerst, je vier zugleich; ein Foto kommt erst an seine
     Zeile, wenn es geladen und entpackt ist. Der erste Aufbau der Liste bleibt so schnell wie vorher. */
  const lauf = BILD_BEOB; clearTimeout(bilderZeigen.t);
  bilderZeigen.t = setTimeout(() => {
    if (lauf !== BILD_BEOB) return;
    const rest = alle.filter(el => el.dataset.bild).sort((a, b) => Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top));
    const naechstes = () => { if (lauf !== BILD_BEOB) return; const el = rest.shift(); if (!el) return; if (!el.dataset.bild || !el.isConnected) return naechstes();
      const m = /url\(["']?([^"')]+)/.exec(el.dataset.bild); if (!m) return naechstes();
      const im = new Image(); im.src = m[1];
      (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { if (el.dataset.bild && lauf === BILD_BEOB) { zeig(el); BILD_BEOB.unobserve(el); } naechstes(); }); };
    for (let i = 0; i < 4; i++) naechstes();
  }, 700);
}

// ---------------------------------------------------------------- Vorschau (Rahmen blatt.html)
/* Ansicht «Website» (wie GBR): die Menüseite mit allen Entwürfen (web.py);
   auf der Menüseite springt sie zum Abschnitt dieser Karte. */
function website() {
  /* KINILAW (12.12.2026, Codex): ohne Server gibt es keine Website-Vorschau; die Karte bleibt sichtbar, die Meldung sagt warum */
  if (ANSICHT === 'website' && imRueckfall()) { ANSICHT = 'karte'; sag('Website preview not available', 'There is no connection to the server. The printed menu stays visible.', [], true); }
  const an = ANSICHT === 'website';
  $('#vf').hidden = an; $('#web').hidden = !an; $('#webwahl').hidden = !an; $('.vorschau__z').hidden = an;   // Zoom gilt nur für die Karte
  $$('.ansicht button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ansicht === ANSICHT));
  $$('#webwahl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.webseite === WEBSEITE));
  if (!an) return vorschau();
  const seite = WEBSEITE, f = $('#web-f');
  $('#v-zahl').textContent = 'Website'; $('#v-warn').hidden = true; vTitel(); seitenWahl();
  f.onload = () => {
    try {
      const d = f.contentDocument; if (d.contentType && !/html/.test(d.contentType)) throw new Error('keine Seite');   // KINILAW (12.12.2026, Codex): Fehlerantwort statt Kartenseite
      d.documentElement.classList.add('offen'); d.querySelectorAll('[data-r]').forEach(x => x.classList.add('da'));
      WEB_ENTWURF = !!d.documentElement.dataset.carteEntwurf;
      f.contentWindow.scrollTo(0, 0);   // Robert 03.12.2026: die Menüseite beginnt ganz oben, nicht beim Abschnitt der Karte
      if (!d.__carteKlick) { d.__carteKlick = true; const st = d.createElement('style'); st.textContent = '.posten li{cursor:pointer}'; d.head.appendChild(st);
        st.textContent += '.kin2__liste li,.ck__l li{cursor:pointer}';
        d.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('.kin2__liste li, .ck__l li'); if (a) { ev.preventDefault(); return webKlickTide(a); }   // TIDE: Gerichte der Seite Restaurants
          const li = ev.target.closest && ev.target.closest('.posten li'); if (!li) return; ev.preventDefault(); webKlick(li); }); }
      $('#v-zahl').textContent = (ORT_DER_KARTE[seite] || 'Website') + (WEB_ENTWURF ? (geaendert() || LISTE.some(k => k.entwurf) ? ' · with your draft' : ' · as it will be after publishing') : ' · as it is today');
    } catch (e) {   /* KINILAW (12.12.2026, Codex): nicht lesbar = Fehlerseite des Browsers (Verbindung weg); zurück zur gedruckten Karte */
      f.dataset.z = ''; if (ANSICHT === 'website') { ANSICHT = 'karte'; website(); sag('Website preview not available', 'There is no connection to the server. The printed menu stays visible.', [], true); }
    }
  };
  const src = `${API}webseite/vorschau?z=${Z}&seite=${seite}&t=${Date.now()}`;
  /* KINILAW (12.12.2026, Codex): Kennung aus dem ganzen Inhalt und dem Stand beider Karten, nicht aus der Länge (380 → 390 hat dieselbe Länge) */
  const schl = webKennung(seite);
  if (f.dataset.z !== schl) { f.dataset.z = schl; f.src = src; } else f.onload();
}
let WEB_ENTWURF = false;
/* KINILAW (12.12.2026, Codex): Kennung der Website-Vorschau aus dem ganzen Inhalt und dem Stand beider Karten, nicht aus der Länge (380 → 390 hat dieselbe Länge) */
function webKennung(seite) { const s = inhalt(D); let x = 5381; for (let i = 0; i < s.length; i++) x = (x * 33 + s.charCodeAt(i)) | 0;
  return Z + seite + (x >>> 0).toString(36) + LISTE.map(k => k.entwurf_zeit || k.stand_zeit || '').join('|'); }
/* Robert 05.12.2026: «Eigentlich müsste ich ja theoretisch mich von überall jederzeit hinklicken können … wenn ich auf Reis klicke, müsste sich jetzt auch der Preis vom Reis öffnen.»
   Klick auf einen Posten der Menüseite (Ansicht «Website»): die Karte, zu der er gehört, öffnet sich (Abschnitt der Seite = stand.web der Karte), der Posten wird in der Liste
   gewählt und sein Fenster geht auf. Zugeordnet wird über Abschnitt und Name, wie sie auf der Seite stehen. */
const NORM = t => String(t || '').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().toUpperCase();
const OHNE_KL = t => String(t || '').replace(/\s*\([^()]*\)\s*$/, '');   // «Chicken Parmigiana (Bagel / Focaccia)» = «CHICKEN PARMIGIANA»
function findePosten(rub, name) {
  let ohneRub = null;
  for (let i = 0; i < D.seiten.length; i++) {
    if (D.seiten[i].aus) continue;
    let t = '';
    for (const z of zeilenSeite(i)) {
      if (z.art === 'rubrik') { t = titelVon(z.n, 'rubrik'); continue; }
      if (z.art !== 'eintrag' || z.n.aus) continue;
      const tn = titelVon(z.n, z.art); if (NORM(tn) !== NORM(name) && NORM(OHNE_KL(tn)) !== NORM(OHNE_KL(name))) continue;
      if (NORM(t) === NORM(rub)) return z.pfad;
      if (!ohneRub) ohneRub = z.pfad;
    }
  }
  return ohneRub;
}
/* TIDE (Weg wie KINILAW): die Seite Restaurants zeigt die Gerichte als Zeilen der Liste «Die Karte.» (KINILAW: ol.kin2__liste, MARISMA und ARVE: ol.ck__l).
   Ein Klick öffnet das Gericht auf der Karte des Restaurants, in dessen Abschnitt es steht (section#kinilaw, #marisma, #arve). */
async function webKlickTide(li) {
  const b = li.querySelector('b'), name = b ? [...b.childNodes].filter(x => !(x.nodeType === 1 && x.tagName === 'SMALL')).map(x => x.textContent).join('').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim() : ''; if (!name) return;
  const sec = li.closest('section[id]'), ziel = sec && LISTE.some(k => k.ziel === sec.id) ? sec.id : Z;
  if (ziel !== Z) { await wechsel(ziel); if (Z !== ziel) return; }
  const rubrik = li.closest('.ck__g')?.querySelector('.ck__h')?.textContent || '';
  const p = findePosten(rubrik, name); if (!p) return;
  markiere(p); eintragFenster(p);
}
async function webKlick(li) {
  const pn = li.querySelector('.pn'), name = pn ? [...pn.childNodes].filter(x => !(x.nodeType === 1 && x.tagName === 'ABBR')).map(x => x.textContent).join('').trim() : '', r = li.closest('.rubrik'), rub = r ? (r.querySelector('h3') || {}).textContent || '' : '', g = li.closest('section[id]'), grp = g ? g.id : '';
  let ziel = STAND && STAND.web === grp ? Z : null;
  for (const k of LISTE) { if (ziel) break; if (k.ziel === Z) continue; try { const x = await api('karte?z=' + encodeURIComponent(k.ziel)); if (x && x.stand && x.stand.web === grp) ziel = k.ziel; } catch (e) { /* nächste Karte */ } }
  if (!ziel) return;
  if (ziel !== Z) { await wechsel(ziel); if (Z !== ziel) return; }   // ungespeichert: wechsel() fragt erst, dann bleibt alles, wie es ist
  const p = findePosten(rub, name); if (!p) return;
  markiere(p); eintragFenster(p);
}
function vTitel() { const k = LISTE.find(x => x.ziel === Z) || {}; $('#v-titel').innerHTML = `${ic('auge', 'mi')}${h(k.name || '')} · ${ANSICHT === 'website' ? 'on the restaurants page' : 'as it will be printed'}`; }
/* Robert 05.12.2026: «die Punkte zwischen dem Gericht … und dem Preis … nicht entfernen … einen Button, wo man sagen kann, ohne die Punkte». Schalter «Dots» je Karte:
   aus = «punkte: false» an jeder Seite, blatt.js setzt dann die Klasse «ohne-punkte» (satz.css blendet die Punkte aus, Name links, Preis rechts, wie auf der gedruckten Karte im Café). Gilt für Vorschau und PDF. */
const punkteAus = () => !!D && D.seiten.length > 0 && D.seiten.every(s => s.punkte === false);
function punkteUmschalten() {
  const aus = !punkteAus();
  tun(() => { D.seiten.forEach(s => { if (aus) s.punkte = false; else delete s.punkte; }); },
    aus ? 'Dots off' : 'Dots on', aus ? 'Name and price without dots between them.' : 'Dots between name and price.');
}
function punkteZeigen() { const e = $('#v-punkte'); if (e) e.setAttribute('aria-checked', String(!punkteAus())); }
function vorschau() {
  punkteZeigen();
  if (ANSICHT === 'website') return;
  const f = $('#vf');
  /* Abnahme 28.11.2026: in der Overview ist die Vorschau unsichtbar und hat kein Mass. Dort gesetzt, rechnete sie das Schriftmass zu «NaN», und die
     zuletzt geöffnete Karte stand danach als leeres Blatt da (Schrift 0 px). Gesetzt wird erst, wenn die Karte offen ist (sicht('karte') ruft vorschau()). */
  if (!BEREIT || !f.contentWindow || !D || SICHT !== 'karte') return;
  f.contentWindow.postMessage({ carte: 'setze', daten: D, modus: MODUS, zoom: ZM[MODUS], eigen: ZM[MODUS] > ZM_STD[MODUS], geschrieben: GESCHRIEBEN, wahl: MODUS === 'frei' ? WAHLID : null, neu: NEU_KARTE }, location.origin);
  NEU_KARTE = false;
}
/* Schlössli 19.10.2026: unter Last schickte die Vorschau ihr «bereit», bevor dieses Skript zuhörte, und blieb grau. Darum fragt das Werkzeug nach,
   bis die Antwort da ist (beim Laden des Rahmens und alle 700 ms, höchstens 40 Mal). */
const halloVorschau = () => { const f = $('#vf'); try { if (f && f.contentWindow) f.contentWindow.postMessage({ carte: 'hallo' }, location.origin); } catch (e) { /* noch nicht da */ } };
{ const f = $('#vf'); if (f) f.addEventListener('load', () => { if (!BEREIT) halloVorschau(); }); let n = 0; const t = setInterval(() => { if (BEREIT || ++n > 40) return clearInterval(t); halloVorschau(); }, 700); }
window.addEventListener('message', ev => {
  if (ev.origin !== location.origin || !ev.data || !ev.data.carte) return;
  if ([...document.querySelectorAll('.stb iframe')].some(f => f.contentWindow === ev.source)) return;   // Ausschnitte in «Where it shows» melden nichts an die Vorschau
  const m = ev.data;
  if (m.carte === 'bereit') { BEREIT = true; vorschau(); }
  if (m.carte === 'gesetzt') {
    buehneFoto();
    BERICHT = m.bericht;
    const n = m.bericht.seiten;
    $('#v-zahl').textContent = `${n} ${n === 1 ? 'page' : 'pages'}, as in the PDF`; vTitel(); seitenWahl();
    const w = $('#v-warn'), t = m.bericht.fehler.concat(m.bericht.warn);
    w.hidden = !t.length; w.textContent = t.length ? '⚠ ' + t[0] : ''; w.title = t.join('\n');
  }
  if (m.carte === 'fehler') sag('Preview', m.text, [], true);
  if (m.carte === 'klick' && MODUS === 'einfach') waehleAusVorschau(m.pfad);
  if (m.carte === 'doppel' && MODUS === 'einfach') oeffneAusVorschau(m.pfad);
  if (m.carte === 'text' && MODUS === 'frei') { setzePfad(D, m.pfad, m.wert); GESCHRIEBEN.push(m.pfad); TEXTGEAENDERT = true; OFFEN = inhalt(D) !== BASIS; clearTimeout(TIMER); leiste(); oben(); }
  if (m.carte === 'speichern' && OFFEN) speichern('Saved in the draft');
  if (m.carte === 'wahl' && MODUS === 'frei') { WAHLINFO = m.info; WAHLID = m.info ? m.info.id : null; if (!m.still) GST_OFFEN = !!m.info; seitenleiste(); }
  if (m.carte === 'lage' && MODUS === 'frei') { merken(stand()); setz(m.id, m.v); geaendertAnzeigen(); if (m.id === WAHLID) seitenleiste(); }
  if (m.carte === 'entf' && MODUS === 'frei') entf(m.id);
  if (m.carte === 'taste' && MODUS === 'frei') { if (m.was === 'zurueck') zurueckNehmen(); else if (m.was === 'vor') wiederholen(); else if (m.was === 'esc') abwaehlen(); }
  if (m.carte === 'taste' && m.was === 'speichern') { if (OFFEN) speichern('Saved in the draft'); }
  if (m.carte === 'seite-zurueck' && MODUS === 'frei') { const vor = stand(); m.ids.forEach(id => setz(id, { x: 0, y: 0, s: 1 })); if (stand() !== vor) { merken(vor); WAHLID = null; neuSetzen(); sag('Layout reset', `Page ${m.seite} is back as set. ⌘Z brings it back.`); } }
  if (m.carte === 'schreibt') SCHREIB_VOR = stand();
  if (m.carte === 'fertig-geschrieben' && SCHREIB_VOR != null) { if (stand() !== SCHREIB_VOR) merken(SCHREIB_VOR); SCHREIB_VOR = null; }
  if (m.carte === 'fertig-geschrieben' && TEXTGEAENDERT) { clearTimeout(TIMER); TIMER = setTimeout(() => { TEXTGEAENDERT = false; vorschau(); }, 200); }
});
/* Klick links oder rechts: die andere Seite springt auf dieselbe Stelle und blinkt kurz (Robert 15.10.2026) */
function eintragPfad(pfad) {   // Pfad eines Textes in der Karte → Pfad des Eintrags, den die Liste zeigt
  const m = /^seiten\.(\d+)/.exec(pfad); if (!m) return null;
  const r = zeilenSeite(+m[1]).find(z => pfad === z.pfad || pfad.startsWith(z.pfad + '.'));
  return r ? r.pfad : null;
}
function markiere(pfad) {
  const r = $(`#liste .r[data-pfad="${pfad}"]`), vor = r ? r.getBoundingClientRect().top : 0;
  $$('#liste .r.gewaehlt').forEach(x => { if (x !== r) x.classList.remove('gewaehlt'); });
  if (!r) return null;
  /* Schlössli 20.10.2026: die Knöpfe stehen unter dem gewählten Eintrag; schliessen sie sich weiter oben, bleibt die angeklickte Zeile trotzdem an ihrem Platz
     (sonst springt die Liste und ein Doppelklick trifft die Nachbarzeile) */
  const nach = r.getBoundingClientRect().top; if (Math.abs(nach - vor) > 1) window.scrollBy(0, nach - vor);
  r.classList.add('gewaehlt'); r.classList.remove('blitz'); void r.offsetWidth; r.classList.add('blitz');
  stellenVorab(pfad);
  return r;
}
function blitzRechts(pfad, y) {   // y: Höhe im Fenster, auf der die Zeile links steht (oder stehen wird); die Karte zieht auf dieselbe Höhe
  if (ANSICHT === 'website') return;
  const f = $('#vf'); f.contentWindow.postMessage({ carte: 'blitz', pfad, y: y == null ? null : y - f.getBoundingClientRect().top }, location.origin);
}
function linksMitte(r) {           // Zeile links mittig ins Fenster; liefert die Höhe, auf der sie danach steht
  const rr = r.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
  const ziel = Math.min(max, Math.max(0, scrollY + rr.top + rr.height / 2 - innerHeight / 2));
  window.scrollTo({ top: ziel, behavior: 'smooth' });
  return rr.top + rr.height / 2 - (ziel - scrollY);
}
function waehle(pfad) {       // aus der Liste: Karte rechts springt auf dieselbe Höhe
  const r = markiere(pfad); if (!r) return;
  const rr = r.getBoundingClientRect(); blitzRechts(pfad, rr.top + rr.height / 2);
}
function waehleAusVorschau(pfad) {   // aus der Karte: Liste links springt hin, Karte zieht auf dieselbe Höhe nach
  const np = eintragPfad(pfad); if (!np) return;
  const r = markiere(np); if (!r) return;
  blitzRechts(np, linksMitte(r));
}
/* ---------------------------------------------------------------- Freie Anordnung und Gestalten (Fortgeschritten), 1:1 nach La Carte des Grand Beau-Rivage
   (anordnen.js, 15./16.10.2026). Gewählt, gezogen und gezeigt wird in der Vorschau (blatt.js, ANR); hier liegen die Daten, der Verlauf für ⌘Z / ⌘⇧Z
   und die Seitenleiste «Gestalten» rechts (öffnet beim Wählen, × oder Esc schliesst, nie über der Karte).
   Wo die lage steht: Eintrag (Pfad «seiten.…») → n.lage, seine Linie («…:lin») → n.lage.lin; Bankett-Zeile → u.lage; Teile der Seite
   «b:» Band, «l:» Logo, «k:» Kopfzeile, «z:» Zeichen, «f:» Fusszeile, «s:» Titel der Seite → seite.lage[…]. */
const HIST = [], ZUK = [];
let WAHLID = null, WAHLINFO = null, GST_OFFEN = false, SCHREIB_VOR = null;
const RUND = (x, n) => Math.round(x * n) / n;
const SEITENTEIL = { b: 'band', l: 'logo', k: 'kopf', z: 'zeichen', f: 'fuss', s: 'titel' };
function stand() { return JSON.stringify({ s: D.seiten, c: D.css }); }
function merken(vor) { HIST.push(vor); if (HIST.length > 200) HIST.shift(); ZUK.length = 0; }
function zurueckHolen(x) { const j = JSON.parse(x); D.seiten = j.s; D.css = j.c; OFFEN = inhalt(D) !== BASIS; leiste(); oben(); vorschau(); if (MODUS === 'einfach') liste(); }
function zurueckNehmen() { if (!HIST.length) return sag('Nothing to undo'); ZUK.push(stand()); zurueckHolen(HIST.pop()); }
function wiederholen() { if (!ZUK.length) return sag('Nothing to redo'); HIST.push(stand()); zurueckHolen(ZUK.pop()); }
function ort(id) {
  if (!id || !D) return null;
  const m = id.match(/^([blkzfs]):(\d+)$/);
  if (m) {
    const name = SEITENTEIL[m[1]];
    const s = D.seiten[+m[2]]; if (!s) return null;
    return { get: () => (s.lage || {})[name], set: v => { if (v) { s.lage = s.lage || {}; s.lage[name] = v; } else if (s.lage) { delete s.lage[name]; if (!Object.keys(s.lage).length) delete s.lage; } } };
  }
  const lin = /:lin$/.test(id), pf = id.replace(/:lin$/, '');
  const u = liesPfad(D, pf); if (!u || typeof u !== 'object') return null;
  if (lin) return { u, get: () => (u.lage || {}).lin, set: v => { if (v) { u.lage = u.lage || {}; u.lage.lin = v; } else if (u.lage) { delete u.lage.lin; if (!Object.keys(u.lage).length) delete u.lage; } } };
  return { u, get: () => { const x = Object.assign({}, u.lage || {}); delete x.lin; return x; }, set: v => { const l0 = (u.lage || {}).lin, x = Object.assign({}, v || {}); if (l0) x.lin = l0; if (Object.keys(x).length) u.lage = x; else delete u.lage; } };
}
function roh(id) { const o = ort(id); return Object.assign({}, (o && o.get()) || {}); }
function liesLage(id) { const v = roh(id); return Object.assign(v, { x: +v.x || 0, y: +v.y || 0, s: +v.s || 1 }); }
function setz(id, patch) {   // Felder ändern, alles Neutrale fällt weg (null/leer = wie in der Vorlage), wie GBR anordnen.js setz()
  const o = ort(id); if (!o) return;
  if (/^b:/.test(id)) { const n = Object.assign(roh(id), patch); if (n.h != null) n.h = RUND(+n.h, 10); Object.keys(n).forEach(k => { if (n[k] == null || n[k] === '') delete n[k]; }); return o.set(Object.keys(n).length ? n : null); }
  const n = Object.assign(roh(id), patch);
  if (n.x != null) n.x = RUND(+n.x, 10); if (n.y != null) n.y = RUND(+n.y, 10);
  if (n.s != null) n.s = RUND(+n.s, 100); if (n.t != null) n.t = RUND(+n.t, 1000);
  [['b', 10], ['d', 100], ['z', 100], ['mt', 10], ['mb', 10]].forEach(([f, r]) => { if (n[f] != null && n[f] !== '') n[f] = RUND(+n[f], r); });
  if (Math.abs(n.x || 0) < 0.05) delete n.x; if (Math.abs(n.y || 0) < 0.05) delete n.y;
  if (n.s != null && Math.abs(n.s - 1) < 0.005) delete n.s; if (n.t != null && Math.abs(n.t - 1) < 0.002) delete n.t;
  Object.keys(n).forEach(k => { if (n[k] == null || n[k] === '' || n[k] === false) delete n[k]; });
  o.set(Object.keys(n).length ? n : null);
}
function geaendertAnzeigen() { OFFEN = inhalt(D) !== BASIS; leiste(); oben(); }
function neuSetzen() { geaendertAnzeigen(); vorschau(); }
function entf(id) {   // Entf: Einträge gehen von der Karte (wie «Ausblenden» im Modus Einfach), Linien, Zeichen und Teile der Seite werden unsichtbar
  const o = ort(id); if (!o) return;
  merken(stand());
  const eintrag = !/:lin$/.test(id) && !/^[blkzfs]:/.test(id);
  if (eintrag && o.u) o.u.aus = true; else setz(id, { aus: true });
  WAHLID = null; GST_OFFEN = false; seitenleiste(); neuSetzen(); sag('Hidden', '⌘Z brings it back.');
}
function abwaehlen() { WAHLID = null; WAHLINFO = null; GST_OFFEN = false; seitenleiste(); const f = $('#vf'); if (f && f.contentWindow) f.contentWindow.postMessage({ carte: 'abwaehlen' }, location.origin); }

/* Seitenleiste «Gestalten» (GBR: «Schriftarten, Schriftgrösse und Textart ändern … so ein kleines Side-Menü»), Begriffe wie in L’Imprimerie */
const SCHRIFTEN = [['titel', 'Marcellus'], ['instrument', 'Jost']];   // TIDE: Anzeige-Name; die Dateien heissen Gloock-400.ttf (Marcellus) und Instrument-400.ttf (Jost), DMMono-400.ttf ist ebenfalls Jost und steht darum nicht doppelt in der Wahl
const TEXTART = [['normal', 'Normal'], ['versal', 'Capitals']];   // nie fett, nie kursiv (Kleid der Zentrale)
const AUSR = [['links', 'Left'], ['mitte', 'Centre'], ['rechts', 'Right']];
const FARBNAME = { tinte: 'Kiefer', text: 'Olivbaum', grau: 'Olivholz', holz: 'Olive', holzt: 'Stein', holzh: 'Sand', filz: 'Grund', putz: 'Kalk', weiss: 'White' };   // TIDE: Farben der Website (assets/tide.css), Schlüssel wie in der Vorlage
const segment = (feld, liste, an, kl = '') => `<div class="gst-seg ${kl}">${liste.map(([k, t]) => `<button type="button" data-feld="${feld}" data-wert="${k}" class="${an === k ? 'an' : ''}"${feld === 'f' ? ` style="font-family:${SATZ.SCHRIFT[k].replace(/"/g, "'")}"` : ''}>${t}</button>`).join('')}</div>`;
const groesse = (feld, wert, einheit) => `<div class="gst-gr"><button type="button" data-schritt="${feld}" data-r="-1" aria-label="Smaller">−</button><input type="text" inputmode="decimal" data-zahl="${feld}" value="${wert}"><span>${einheit}</span><button type="button" data-schritt="${feld}" data-r="1" aria-label="Bigger">+</button></div>`;
const farben = an => `<div class="gst-farben">${Object.entries(SATZ.FARBE).map(([k, v]) => `<button type="button" data-feld="c" data-wert="${k}" title="${FARBNAME[k] || k}" aria-label="${FARBNAME[k] || k}" style="background:${v}" class="${an === k ? 'an' : ''}"></button>`).join('')}</div>`;
const gruppe = (titel, html) => `<div class="gst-gruppe"><label>${titel}</label>${html}</div>`;
function seitenleiste() {
  let g = $('#gst');
  if (!g) {
    g = document.createElement('aside'); g.id = 'gst'; g.className = 'gst'; g.setAttribute('aria-label', 'Design'); document.body.appendChild(g);
    g.addEventListener('click', klickLeiste); g.addEventListener('change', zahlLeiste);
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('[data-zahl]')) { ev.preventDefault(); ev.target.blur(); } });
  }
  const an = MODUS === 'frei' && GST_OFFEN;
  document.body.classList.toggle('gst-offen', an);
  g.hidden = !an;
  if (!an) return;
  const kopf = `<div class="gst-kopf"><b>Design</b><button type="button" class="gst-zu" data-tu="zu" aria-label="Close panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button></div>`;
  const i = WAHLINFO;
  if (!i) { g.innerHTML = kopf + '<p class="gst-leer">Click a part of the menu: title, section, dish, price, description, logo or footer.</p>'; return; }
  const v = liesLage(WAHLID);
  let html = kopf + `<p class="gst-name">${h(i.name)}</p>`;
  if (i.art === 'linie') html += gruppe('Weight', groesse('d', i.dicke.toFixed(2), 'mm')) + gruppe('Length', groesse('b', i.laenge.toFixed(1), 'mm')) + gruppe('Colour', farben(v.c));
  else if (i.art === 'zeichen') html += gruppe('Size', groesse('s', Math.round(v.s * 100), '%')) + gruppe('Colour', farben(v.c));
  else if (i.art === 'band') html += gruppe('Height', groesse('h', (+roh(WAHLID).h || i.hoehe).toFixed(1), 'mm'));
  else {
    html += gruppe('Font', segment('f', SCHRIFTEN, v.f, 'gst-seg--schrift')) + gruppe('Font size', groesse('pt', i.pt.toFixed(1), 'pt'))
      + gruppe('Text style', segment('a', TEXTART, v.a)) + gruppe('Colour', farben(v.c)) + gruppe('Alignment', segment('al', AUSR, v.al))
      + gruppe('Line spacing', groesse('z', (v.z || i.lh).toFixed(2), '×'));
    if (i.art === 'eintrag') html += gruppe('Space before', groesse('mt', i.mt.toFixed(1), 'mm')) + gruppe('Space after', groesse('mb', i.mb.toFixed(1), 'mm'));
  }
  html += `<div class="gst-fuss">${i.art === 'band' ? '' : '<button type="button" class="gst-kn" data-tu="aus">Remove</button>'}<button type="button" class="gst-kn" data-tu="vorlage">Reset part</button></div><p class="gst-tipp">${i.art === 'band' ? 'Height with − and +, or type a number.' : `Drag to move, the corners change the size${i.art === 'linie' ? ', the ends the length' : ''}. Delete removes, Esc closes, ⌘Z takes it back.`}</p>`;
  g.innerHTML = html;
}
function aendern(patch, schrift) {   // eine Änderung aus der Leiste: merken, setzen, neu setzen (Schriftgrösse und Abstände verteilen die Seiten neu)
  if (!WAHLID) return;
  merken(stand()); setz(WAHLID, patch);
  if (schrift) document.fonts.load('16px ' + SATZ.SCHRIFT[schrift]).then(neuSetzen, neuSetzen); else neuSetzen();
}
function wertNeu(feld, zahl) {
  const i = WAHLINFO; if (!i || !isFinite(zahl)) return;
  const v = liesLage(WAHLID);
  if (feld === 'pt') { const alt = i.pt, nz = Math.max(4, Math.min(80, zahl)); if (Math.abs(nz - alt) < 0.05) return; return aendern(i.art === 'eintrag' ? { t: (+v.t || 1) * nz / alt } : { s: Math.max(0.4, Math.min(3, v.s * nz / alt)) }); }
  if (feld === 's') return aendern({ s: Math.max(0.4, Math.min(3, zahl / 100)) });
  if (feld === 'z') return aendern({ z: Math.max(0.8, Math.min(3, zahl)) });
  if (feld === 'mt' || feld === 'mb') return aendern({ [feld]: Math.max(-20, Math.min(60, zahl)) });
  if (feld === 'b') return aendern({ b: Math.max(2, Math.min(i.blattB, zahl)) });
  if (feld === 'd') return aendern({ d: Math.max(0.1, Math.min(3, zahl)) });
  if (feld === 'h') return aendern({ h: Math.max(4, Math.min(120, zahl)) });
}
const SCHRITT = { pt: 0.5, s: 10, z: 0.05, mt: 0.5, mb: 0.5, b: 1, d: 0.1, h: 1 };
function klickLeiste(ev) {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.tu === 'zu') return abwaehlen();
  if (b.dataset.tu === 'aus') return entf(WAHLID);
  if (b.dataset.tu === 'vorlage') { const o = WAHLID && ort(WAHLID); if (!o) return; merken(stand()); o.set(null); neuSetzen(); return sag('Back as set', '⌘Z brings the design back.'); }
  if (b.dataset.feld) { const f = b.dataset.feld, w = b.dataset.wert, an = liesLage(WAHLID)[f] === w; return aendern({ [f]: an ? null : w }, f === 'f' && !an ? w : ''); }
  if (b.dataset.schritt) { const f = b.dataset.schritt, i = $(`#gst [data-zahl="${f}"]`); return wertNeu(f, parseFloat(String(i.value).replace(',', '.')) + (+b.dataset.r) * SCHRITT[f]); }
}
function zahlLeiste(ev) { const i = ev.target.closest('[data-zahl]'); if (i) wertNeu(i.dataset.zahl, parseFloat(String(i.value).replace(',', '.'))); }
/* Tasten im Werkzeug (der Zeiger ist nicht in der Vorschau): Pfeile, Entf, Esc, ⌘Z wie in der Karte */
document.addEventListener('keydown', ev => {
  if (MODUS !== 'frei' || !D || !$('#fenster').hidden) return;
  if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  const cmd = ev.metaKey || ev.ctrlKey, k = ev.key.toLowerCase();
  if (cmd && k === 'z') { ev.preventDefault(); return ev.shiftKey ? wiederholen() : zurueckNehmen(); }
  if (cmd && k === 'y') { ev.preventDefault(); return wiederholen(); }
  if (!WAHLID) return;
  if (ev.key === 'Escape') return abwaehlen();
  if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); return entf(WAHLID); }
  if (/^Arrow/.test(ev.key)) { ev.preventDefault(); $('#vf').contentWindow.postMessage({ carte: 'pfeil', key: ev.key, shift: ev.shiftKey }, location.origin); }
});
/* Anordnung je Element, für «Vorher / nachher» (GBR lagen()): Schlüssel wie im Vergleich, gleiche Namen durchgezählt */
function lagen(d) {
  const m = {}, n = {};
  const nimm = (k, l) => { n[k] = (n[k] || 0) + 1; if (l && Object.keys(l).length) m[k + '#' + n[k]] = JSON.stringify(l); };
  (d.seiten || []).forEach((s, i) => {
    Object.entries(s.lage || {}).forEach(([k, l]) => nimm('seite' + i + '|' + k, l));
    const geh = (x, k) => { if (!istEl(x) && !(istKnoten(x) && x.fn === 'seite')) return; if (x.lage) nimm(k + '|' + SATZ.textVon(x).replace(/\s+/g, ' ').trim().slice(0, 60), x.lage); x.a.slice(x.fn === 'seite' ? 1 : 2).forEach((y, j) => geh(y, k + '.' + j)); };
    geh(s, 's' + i);
  });
  return m;
}
function lageAnders(a, b) { const A = lagen(a), B = lagen(b); return new Set([...Object.keys(A), ...Object.keys(B)].filter(k => A[k] !== B[k])).size; }

function oeffneAusVorschau(pfad) { const p = eintragPfad(pfad); if (p) eintragFenster(p); }

// ---------------------------------------------------------------- Leiste
function darfVeroeffentlichen() { return !!(RECHTE.veroeffentlichen && RECHTE.veroeffentlichen.includes(ROLLE)); }
function leiste() {
  ablageMerken();
  oben();
  const g = geaendert(), n = g ? vergleich(STAND, D).length : 0;
  const sp = OFFEN ? 'wartet' : (leiste.gruen ? 'fertig' : 'glas');
  const darf = darfVeroeffentlichen(), k = LISTE.find(x => x.ziel === Z) || {};
  /* Robert 20.10.2026: Zustand stimmt mit dem Kopf überein, der Satz ist kurz und ganz, und es stehen nur Knöpfe da, die gerade etwas tun (keine
     ausgegrauten). Speichern zeigt immer seinen Zustand (R09). Look: Leiste unten aus dem Bereichs-Entwurf (.wleist). */
  /* carte-F38: unterscheidet sich der Entwurf nur in etwas, das die Liste der Änderungen nicht als Eintrag zählt, steht «Draft waiting» statt «0 changes» */
  const titel = OFFEN ? 'Not saved yet' : g ? (n ? `Draft: ${n} ${n === 1 ? 'change' : 'changes'}` : 'Draft waiting') : (k.live || k.pdf_zeit) ? 'All published' : 'Not published yet';
  const satz = OFFEN ? 'Save puts your input in the draft.' : g ? 'Not in the PDF and website yet.' : (k.live || k.pdf_zeit) ? (WEB_AN() ? 'PDF and website are up to date.' : 'The PDF is up to date.') : 'The menu is ready for its first PDF.';
  const ok = !OFFEN && !g && (SICHT !== 'karte' ? stand3().ok : (k.live || k.pdf_zeit));
  const ueber = SICHT !== 'karte', s3 = stand3();
  const kn = (g ? wk('Discard', 'zurueck', '', 'data-akt="verwerfen" title="Discard draft"') : '')
    + (g ? wk('Before / after', 'vergleich', '', 'data-akt="vgl"') : '')
    + (ueber ? '' : wk('Test PDF', 'pdf', '', 'data-akt="probe"'))
    + (ueber && !OFFEN ? '' : wk(OFFEN ? 'Save' : sp === 'fertig' ? 'Saved' : 'All saved', OFFEN ? 'speichern' : 'check', sp === 'wartet' ? 'warten' : sp === 'fertig' ? 'fertig' : '', 'id="l-sp" data-akt="speichern"'))
    + (g && !OFFEN && darf ? wk('Publish', 'senden', 'gold', 'id="l-raus" data-akt="veroeffentlichen"') : '');
  $('#leiste').classList.toggle('entwurf', g && !OFFEN);
  $('#leiste').innerHTML = `<span class="stp wleist__t">${ok ? ic('check', 'ck') : `<i class="pt ${OFFEN ? 'rt' : 'au'}"></i>`}<span><b>${h(ueber && !g && !OFFEN ? s3.t : (k.name ? k.name + ' · ' + titel : titel))}</b><small>${h(ueber && !g && !OFFEN ? 'Open a menu to change it.' : satz)}</small></span></span>
    <span class="mono wleist__m">⌘S saves${MODUS === 'frei' ? ' · ⌘Z undoes' : ''}</span><span class="wr">${kn}</span>`;
  leistePasst(); Promise.resolve().then(leistePasst);   // KINILAW: noch einmal messen, wenn die Wortliste die Leiste übersetzt hat (deutsche Sätze sind länger)
}
/* Robert 20.10.2026, 01:24 (Bild: «Entwurf: 1 Änderung» läuft in «Verwerfen»): reicht der Platz nicht, zeigen die Knöpfe nur ihr Zeichen, dann fällt der Satz weg.
   Der Titel bleibt ganz und überdeckt nie einen Knopf. */
function leistePasst() {
  const l = $('#leiste'), t = l && l.querySelector('.wleist__t b'); if (!t) return;
  l.classList.remove('eng', 'enger');
  const zu = () => t.scrollWidth > t.parentElement.clientWidth + 1 || l.scrollWidth > l.clientWidth + 1
    || t.getBoundingClientRect().height > parseFloat(getComputedStyle(t).fontSize) * 1.9;   // KINILAW: der deutsche Titel bricht um statt überzulaufen; mehr als eine Zeile gilt auch als zu eng
  if (zu()) l.classList.add('eng');
  if (zu()) l.classList.add('enger');
}
window.addEventListener('resize', () => { leistePasst(); if (HANDY() && MODUS === 'frei' && !OFFEN && D) { MODUS = 'einfach'; alles(); } });
let ERST_GEBAUT = false, BAU_LAUF = 0;
function alles() {
  if (MODUS !== 'frei') { WAHLID = null; WAHLINFO = null; GST_OFFEN = false; }
  if (MODUS === 'frei' && ANSICHT === 'website') { ANSICHT = 'karte'; }   // gestaltet wird in der Karte (GBR: an() nur in der Ansicht Karte)
  $('#vf').hidden = ANSICHT === 'website'; $('#web').hidden = ANSICHT !== 'website'; $('#webwahl').hidden = ANSICHT !== 'website'; $('.vorschau__z').hidden = ANSICHT === 'website'; $$('.ansicht button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ansicht === ANSICHT));
  seitenleiste();
  document.body.classList.toggle('frei', MODUS === 'frei');
  /* maison-F50 (Ankunft in Menus, 09.12.2026): beim Start in der Overview lief der ganze Bau samt Liste und Vorschau, die dort gar nicht zu sehen sind, als eine
     Aufgabe von 108 ms (vierfach gedrosselt). Beim ersten Bau in der Overview kommen Titel, Liste und Vorschau darum je in einer eigenen Aufgabe gleich danach;
     zu sehen ist dasselbe. Jeder spätere Bau läuft wie bisher in einem Zug. */
  const spaeter = !ERST_GEBAUT && SICHT === 'ueber'; ERST_GEBAUT = true;
  danach(rand); kopf(); danach(reiter);
  if (spaeter) { const lauf = ++BAU_LAUF, je = f => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { if (lauf === BAU_LAUF) f(); }, 0)));   /* maison-F50 Runde 3: erst nach dem ersten Bild der Overview */
    je(() => { vTitel(); seitenWahl(); }); je(liste); je(() => { if (ANSICHT === 'website') website(); else vorschau(); }); }
  else { BAU_LAUF++; vTitel(); seitenWahl(); liste(); if (ANSICHT === 'website') website(); else vorschau(); }
  danach(leiste);
  if (SICHT === 'ueber') ueberblick();
  if (SICHT === 'versionen' && window.cgVersionen) cgVersionen.seite();
}

// ---------------------------------------------------------------- Speichern
let KETTE = Promise.resolve();   // Speichern nacheinander: zwei schnelle Eingaben dürfen sich nicht selbst in die Quere kommen (WebKit, 15.10.2026: Konflikt mit der eigenen Eingabe)
function speichern(was, text, ohneUndo) { const r = KETTE.then(() => speichernEcht(was, text, ohneUndo)); KETTE = r.catch(() => {}); return r; }
/* carte-F13: ändert ein Speichern genau ein Gericht, nennt das Protokoll die Änderung mit altem und neuem Preis («Price 280 → 290 · «The McBagel»») */
function protokollWas(was, text) {
  const sonst = text && /«/.test(text) ? was + ' · ' + text : was;
  try {
    const o = JSON.parse(BASIS), alt = { ...D, seiten: o.s, css: o.c }, v = vergleich(alt, D);
    if (v.length !== 1 || v[0].art !== 'anders' || !v[0].a || !v[0].b || v[0].a.art !== 'eintrag' || v[0].b.art !== 'eintrag') return sonst;
    const a = v[0].a.n, b = v[0].b.n, ga = gericht(a), gn = gericht(b), t = titelVon(b, 'eintrag');
    let d = '';
    if (!!a.aus !== !!b.aus) d = b.aus ? 'Hidden' : 'Back on the menu';
    else if (ga.preisText !== gn.preisText) d = `Price ${ga.preisText || '–'} → ${gn.preisText || '–'}`;
    else if (ga.name !== gn.name) d = 'Name changed';
    else if (ga.beschreibung !== gn.beschreibung) d = 'Description changed';
    return d && t ? `${d} · «${t}»` : sonst;
  } catch (e) { return sonst; }
}
async function speichernEcht(was, text, ohneUndo) {
  const vorher = BASIS, gesendet = inhalt(D);
  if (gesendet === vorher) return true;
  SPEICHERT = gesendet;
  OFFEN = true;
  ablageSchreiben();
  leiste();
  let r;
  try {
    r = await api('entwurf', { z: Z, daten: D, was: protokollWas(was, text), erwartet: ERWARTET || '' });
  } catch (e) {
    SPEICHERT = null;
    OFFEN = inhalt(D) !== BASIS;
    ablageSchreiben();
    fehlerSagen('Not saved', e);
    leiste();
    return false;
  }
  SPEICHERT = null;
  ERWARTET = r.zeit;
  if (r.geaendert && !ohneUndo) UNDO.push(vorher);
  BASIS = gesendet;
  OFFEN = inhalt(D) !== BASIS;
  if (!OFFEN) GESCHRIEBEN = [];
  ablageSchreiben();
  leiste.gruen = true; setTimeout(() => { leiste.gruen = false; if (!OFFEN) leiste(); }, 2600);
  const k = LISTE.find(x => x.ziel === Z); if (k) { k.entwurf = BASIS !== inhalt(STAND); k.entwurf_zeit = r.zeit; }   // KINILAW (12.12.2026): neue Entwurfszeit, damit Vorschau und Übersicht neu laden
  rand(); reiter(); kopf(); leiste();
  if (MODUS === 'einfach') liste();
  if (ANSICHT === 'website') website();   // KINILAW (12.12.2026, Codex): offene Website-Vorschau zeigt sofort den gespeicherten Stand
  if (!OFFEN && r.geaendert) sag(was || 'Saved in the draft', text || 'PDF and website change only when you publish.', [{ t: 'Undo', f: rueckgaengig }, { t: 'Before, after', f: vglFenster }]);
  return true;
}
async function rueckgaengig() {
  if (!UNDO.length) return sag('Nothing to undo.');
  if (OFFEN) return sag('Speichern Sie zuerst Ihre Eingaben.');
  const x = UNDO.pop(); const j = JSON.parse(x);
  D.seiten = j.s; D.css = j.c;
  if (await speichern('Undone', 'The draft is back as before the last change.', true)) alles();
}
async function tun(fn, was, text, blitz) {
  const alt = inhalt(D);
  fn();
  if (inhalt(D) === alt) return sag('Nothing changed, nothing saved.');
  OFFEN = inhalt(D) !== BASIS;
  BLITZ = blitz || null;
  if (MODUS === 'einfach') liste();
  vorschau();
  return speichern(was, text);
}

// ---------------------------------------------------------------- Fenster
function fenster(html, breit) {
  const f = $('#fenster');
  f.innerHTML = `<div class="fenster__k${breit ? ' breit' : ''}" role="dialog" aria-modal="true"><button class="rund fenster__zu" type="button" data-zu aria-label="Close">${SYM.zu}</button>${html}</div>`;
  f.hidden = false;
  hinterFensterRuhig(f);
  f.onclick = ev => { if (ev.target === f || ev.target.closest('[data-zu]')) zu(); };
  const erst = $('input:not([type=hidden]),textarea', f);
  if (erst) setTimeout(() => {
    if (erst.isConnected && !f.contains(document.activeElement)) erst.focus({ preventScroll: true });
  }, 30);
}
/* carte-F04: hinter dem Fenster liefen beim Öffnen noch Übergänge der Seite (Leisten blenden aus, Zeilen fliegen ein, die gewählte Zeile blitzt). Jedes ihrer
   Bilder liess die Unschärfe über den ganzen Bildschirm neu rechnen (gemessen: ohne diese Übergänge keine Bilder über 50 ms). Sie springen darum beim Öffnen
   und in den ersten 700 ms auf ihr Ende; Unschärfe, Abdunklung und die Bewegung des Fensters selbst bleiben, wie sie sind; die Unschärfe liegt dazu auf der Seite statt auf dem Fenster (carte-look.css). */
function hinterFensterRuhig(f) {
  const t0 = performance.now();
  const ruhig = () => {
    if (f.hidden) return;
    try { document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if (!t || a.playState !== 'running' || f.contains(t) || t === f || a.transitionProperty === 'filter') return;   /* die Unschärfe hinter dem Fenster blendet ein (carte-look.css) */ const it = a.effect.getTiming().iterations; if (it === Infinity) return; a.finish(); }); } catch (e) { /* alter Browser: Übergänge laufen wie bisher */ }
    if (performance.now() - t0 < 700) requestAnimationFrame(ruhig);
  };
  ruhig();
}
let BEIM_ZU = null;
function zu(ablageBleibt) { if (ablageBleibt) { FENSTER_ABLAGE = null; FENSTER_Z = ''; if (!NEU_PFAD) BEIM_ZU = null; NEU_PFAD = null; } else fensterWeg(); const f = $('#fenster'); f.hidden = true; f.innerHTML = ''; f.oninput = null; f.onclick = null; if (BEIM_ZU) { const b = BEIM_ZU; BEIM_ZU = null; b(); } }
/* carte-F10: «Put in the draft» ersetzt einen wartenden Entwurf nur nach einer Frage; ungespeicherte Eingaben werden vorher gespeichert, der Entwurf bleibt unter
   «Earlier versions» (der Server legt ihn dort ab) */
async function zurueckholenMitFrage(z, datei, danach) {
  const k = LISTE.find(x => x.ziel === z) || {};
  let erwartet = z === Z ? ERWARTET : (k.entwurf_zeit || k.stand_zeit);
  const los = async () => {
    if (z === Z && OFFEN) {
      if (!(await speichern('Saved in the draft', 'Saved before bringing a version back.')) || OFFEN) return;
      erwartet = ERWARTET;
    }
    try { await api('zurueckholen', { z, datei, erwartet: erwartet || '' }); } catch (e) { return fehlerSagen('Not brought back', e); }
    await danach();
  };
  const wartet = z === Z ? (OFFEN || geaendert()) : !!k.entwurf;
  if (!wartet) return los();
  const n = z === Z && !OFFEN ? vergleich(STAND, D).length : 0;
  frage('<em>Replace the draft?</em>', `${n ? `The draft has ${n} ${n === 1 ? 'change' : 'changes'}. ` : 'A draft is waiting. '}This version takes its place. The draft is kept under Earlier versions as «Discarded draft».`, 'Put in the draft', los);
}
function frage(titel, text, ja, f) {
  fenster(`<h2>${titel}</h2><p class="satz">${h(text)}</p><div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Cancel</button><button class="kn" type="button" id="ja">${h(ja)}<i>${PF}</i></button></div>`);
  $('#ja').addEventListener('click', () => { BEIM_ZU = null; zu(); f(); });
}
function chips(id, wahl, art) { return `<div class="chips" id="${id}">${wahl.map(([v, t]) => `<button type="button" data-v="${h(v)}" aria-pressed="${v === art}">${h(t)}</button>`).join('')}</div>`; }

/* Wer arbeitet hier? (kein Passwort, Master 7a und Robert 15.10.2026: vorerst keines; bei der Auslieferung kommt die Anmeldung davor) */

/* ---------- Eintrag bearbeiten: jedes Feld ist ein Text des Eintrags (SATZ.felder), dazu die Zeichen des Hauses ---------- */
const NB_AT = ' class="dh-nb"', BILD_AT = t => ` class="dh-z" src="${t}" alt=""`;
function symbole() { return (D.teile || []).map((t, i) => { const s = SYMBOLE.find(([k]) => String(t).slice(22, 22 + k.length) === k); return s ? [i, s[1]] : null; }).filter(Boolean); }
function eltern(pfad) { const k = pfad.split('.'); return liesPfad(D, k.slice(0, -2).join('.')); }
function kette(pfad, d = D) {   // Behälter zwischen Seite und Eintrag (für die Vorschau im Fenster und die Ausschnitte der Seite Versions)
  const k = pfad.split('.'), aus = [];
  for (let x = 4; x < k.length; x += 2) { const n = liesPfad(d, k.slice(0, x).join('.')); if (istEl(n)) aus.push({ tag: n.a[0], at: n.a[1] }); }
  return aus;
}
function ohneIds(x) { if (Array.isArray(x)) x.forEach(ohneIds); else if (x && typeof x === 'object') { delete x.id; Object.values(x).forEach(ohneIds); } return x; }
function eintragFenster(pfad, neu, wieder) {
  const n = liesPfad(D, pfad); if (!istEl(n)) return;
  const art = artVon(pfad), fe = SATZ.felder(n, art);
  const sy = symbole(), zeichenOk = sy.length && SATZ.hatZeichenOrt(n), zAlt = zeichenOk ? SATZ.zeichenVon(n) : [];
  let zWahl = zAlt.slice();
  const rub = (() => { const r = zeilenSeite(+pfad.split('.')[1]); let t = ''; for (const z of r) { if (z.pfad === pfad) break; if (z.art === 'rubrik') t = titelVon(z.n, 'rubrik'); } return t; })();
  const feld = (f, i) => { const lang = LANG.test(f.name) || String(f.wert).length > 64; return `<label class="feld"><span>${h(f.name)}</span>${lang ? `<textarea id="f-${i}" rows="${Math.min(6, Math.max(2, Math.ceil(String(f.wert).length / (innerWidth < 600 ? 32 : 70))))}">${h(f.wert)}</textarea>` : `<input id="f-${i}" value="${h(f.wert)}"${f.preis ? ' inputmode="decimal"' : ''}>`}</label>`; };
  const feldName = { eintrag: 'Eintrag', rubrik: 'Abschnitt', zwischen: 'Untertitel', titel: 'Titel', text: 'Text' }[art] || 'Eintrag';
  const neuTitel = art === 'rubrik' ? 'Neuer <em>Abschnitt</em>' : KL(n).includes('sb-hinweis') ? 'Neue <em>Notiz</em>' : 'Neuer <em>Eintrag</em>';
  fenster(`<h2 data-sprache-nicht>${neu ? neuTitel : `${feldName} <em>bearbeiten</em>`}</h2>
    <p class="satz">${rub ? `Section «${h(rub)}». ` : ''}${neu ? 'This item is a copy, so it has the same format as the others. Change what should be different.' : 'You see the item on the right as soon as you save.'} An empty field takes the line out of the item.</p>
    <div class="zwei"><div class="felder">${fe.map(feld).join('') || '<p class="satz">This item has no text.</p>'}${dazuHTML(n)}
    ${zeichenOk ? `<div class="feld"><span>Signs of the house</span><div class="chips" id="f-z">${sy.map(([t, nm]) => `<button type="button" data-t="${t}" aria-pressed="${zWahl.includes(t)}">${h(nm)}</button>`).join('')}</div></div>` : ''}
    ${neu ? '' : `<div class="feld"><span class="schalter" role="switch" tabindex="0" aria-checked="${!n.aus}" id="f-zeigen"><b></b>Show on the menu</span></div>`}</div>
    ${miniHTML()}</div>
    <p class="fehler" id="f-fehler" role="alert"></p>
    <div class="fenster__kn">${neu ? '' : '<button class="textknopf" type="button" id="f-weg" style="margin-right:auto">Take off the menu</button>'}<button class="kn kn--hell" type="button" data-zu>Cancel</button><button class="kn" type="button" id="f-ok">${neu ? 'Put on the menu' : 'Save'}<i>${PF}</i></button></div>`, true);
  if (neu) BEIM_ZU = () => { const v = vater(pfad); v.arr.splice(v.idx, 1); liste(); vorschau(); };
  const cz = $('#f-z'); if (cz) cz.addEventListener('click', ev => { const b = ev.target.closest('[data-t]'); if (!b) return; const t = +b.dataset.t; zWahl = zWahl.includes(t) ? zWahl.filter(x => x !== t) : sy.map(([x]) => x).filter(x => x === t || zWahl.includes(x)); b.setAttribute('aria-pressed', zWahl.includes(t)); miniNeu(); });
  const zs = $('#f-zeigen'); if (zs) { const umsch = () => zs.setAttribute('aria-checked', zs.getAttribute('aria-checked') !== 'true'); zs.addEventListener('click', umsch); zs.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); umsch(); } }); }
  const weg = $('#f-weg'); if (weg) weg.addEventListener('click', () => { BEIM_ZU = null; entfernen(pfad); });
  const bauen = (fertig) => {
    const x = kopie(n);
    fe.forEach((f, i) => { /* Schlössli 20.10.2026: geschützte Leerzeichen des Satzes (vor «–») bleiben */ let w = $('#f-' + i).value.replace(/[ \t\r\n]+/g, ' ').replace(/^ +| +$/g, ''); if (f.preis && fertig) w = preisForm(w); SATZ.setzeFeld(x, f, w); });
    if (zeichenOk && JSON.stringify(zWahl) !== JSON.stringify(zAlt)) SATZ.setzeZeichen(x, zWahl, BILD_AT, NB_AT);
    dazuBauen(x, fertig);
    delete x.aus;
    return x;
  };
  const sende = () => { try { miniSenden({ knoten: bauen(false), kette: kette(pfad), seite: D.seiten[+pfad.split('.')[1]].a[0] }); } catch (e) { /* unfertige Eingabe */ } };
  function miniNeu() { setTimeout(sende, 0); }
  miniLos(() => ({ knoten: bauen(false), kette: kette(pfad), seite: D.seiten[+pfad.split('.')[1]].a[0] }));
  if (!neu) stellenZeigen(n);
  $('#fenster').oninput = () => { sende(); clearTimeout(ABLAGE_T); ABLAGE_T = setTimeout(ablageSchreiben, 250); };
  {
    const nJ = JSON.stringify(n), felder = () => [...$('#fenster').querySelectorAll('.felder input[id], .felder textarea[id]')];
    let vorJ = null, nachJ = null; if (neu) { try { const v = vater(pfad); vorJ = JSON.stringify(v.arr[v.idx - 1]); nachJ = JSON.stringify(v.arr[v.idx + 1]) || null; } catch (e) { vorJ = null; } NEU_PFAD = pfad; }
    FENSTER_Z = Z;
    let einmal = false; if (!neu) { let z2 = 0; const zaehle = o => { if (!o || typeof o !== 'object' || z2 > 1) return; Object.keys(o).forEach(k => { if (Array.isArray(o) && istEl(o[k]) && JSON.stringify(o[k]) === nJ) z2++; zaehle(o[k]); }); };
      try { zaehle(D.seiten); einmal = z2 === 1; } catch (e) { einmal = false; } }
    FENSTER_ABLAGE = () => ({ pfad, n: nJ, einmal, neu: !!neu, vor: vorJ, nach: nachJ, werte: Object.fromEntries(felder().map(e => [e.id, e.value])), z: zWahl, zeigen: zs ? zs.getAttribute('aria-checked') : null });
    if (wieder) {
      felder().forEach(e => { if (wieder.werte && e.id in wieder.werte) e.value = wieder.werte[e.id]; });
      if (Array.isArray(wieder.z) && cz) { zWahl = wieder.z.slice(); cz.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', zWahl.includes(+b.dataset.t))); }
      if (zs && wieder.zeigen) zs.setAttribute('aria-checked', wieder.zeigen);
      const fh = $('#f-fehler'); if (fh) fh.textContent = 'Not saved yet. Your input from last time is back.';
      miniNeu();
    }
  }
  const sp = $('#f-ok');
  sp.addEventListener('click', async () => {
    const x = bauen(true);
    if (zs) { if (zs.getAttribute('aria-checked') !== 'true') x.aus = true; else delete x.aus; }
    const fn = SATZ.felder(x, art), nm = fn.find(f => /^Name/.test(f.name));
    if (art === 'eintrag' && fe.some(f => /^Name/.test(f.name)) && !(nm && String(nm.wert).trim())) { $('#f-fehler').textContent = 'Please enter a name.'; return; }
    if (art !== 'eintrag' && fe.length && !fn.some(f => String(f.wert).trim())) { $('#f-fehler').textContent = 'Please enter a text.'; return; }
    const t = titelVon(x, art);
    if (!neu && JSON.stringify(x) === JSON.stringify(n)) { BEIM_ZU = null; zu(); return sag('Nothing changed, nothing saved.'); }
    const v = vater(pfad);
    const ga = gericht(n), gn = gericht(x);
    /* Weg wie KINILAW: ein neuer Preis gilt nur auf dieser Karte; gefragt wird, wenn sich Name oder Beschreibung ändern */
    if (!neu && !x.aus && ga.name && (ga.name !== gn.name || ga.beschreibung !== gn.beschreibung)) {   // ausblenden gilt nur auf dieser Karte
      sp.disabled = true;
      let st = null;
      try { st = await api('stellen?name=' + encodeURIComponent(ga.name) + '&preis=' + encodeURIComponent(ga.preisText)); } catch (e) { st = null; }
      if (!sp.isConnected) return;
      if (st && st.n > 1) {
        const aendern = {}; if (gn.name !== ga.name) aendern.name = gn.name; if (gn.beschreibung !== ga.beschreibung) aendern.beschreibung = gn.beschreibung;
        const fremd = st.stellen.filter(s => s.art === 'pdf' && s.karte !== Z);
        /* Codex-Gegenprüfung 17.12.2026: wer bei «In … places» «Cancel» wählt, kommt in das ausgefüllte Fenster zurück; vorher war die Eingabe weg */
        const offen = FENSTER_ABLAGE ? FENSTER_ABLAGE() : null;
        BEIM_ZU = null; zu();
        if (offen) { FENSTER_ABLAGE = () => offen; FENSTER_Z = Z; fensterSchreiben(); }   // die Eingaben bleiben abgelegt, bis «Change everywhere» sie übernimmt (Neuladen während der Frage)
        if (offen) setTimeout(() => { BEIM_ZU = () => { eintragFenster(pfad, false, offen); const fh = $('#f-fehler'); if (fh) fh.textContent = ''; }; }, 0);
        return frage(`In ${st.n} <em>places.</em>`, `«${ga.name}» is in ${st.n} places: ${st.text}. Change it everywhere? The website pages change when you publish.`, 'Change everywhere', async () => {
          if (!(await tun(() => { v.arr[v.idx] = x; }, `${FN[art] || 'Item'} saved`, `«${titelVon(x, art)}»`, pfad))) return;
          if (fremd.length) {
            try { const gd = { name: ga.name, preis: ga.preisText, neu: aendern, ohne: Z, was: `«${ga.name}» changed everywhere` }; const r = ONLINE() ? await gerichtOnline(gd) : await api('gericht', gd);
              /* KINILAW (12.12.2026, Codex): Stand beider Karten neu holen, dann zeigt eine offene Website-Vorschau auch die andere Karte geändert */
              if (r.karten.length) { try { LISTE = (await api('status')).karten; } catch (e) { /* Liste bleibt */ } if (ANSICHT === 'website') website(); }
              if (r.karten.length) sag('Changed everywhere', `Also changed on ${r.karten.map(z => (LISTE.find(k => k.ziel === z) || {}).name || z).join(', ')}. It is in the drafts until you publish.`); }
            catch (e) { sag('Not changed on the other menus', String(e && e.message || e), [], true); }
          }
        });
      }
    }
    BEIM_ZU = null; zu();
    if (neu) { v.arr[v.idx] = x; OFFEN = inhalt(D) !== BASIS; await speichern(`${FN[art] || 'Item'} on the menu`, `«${t}» is now in the draft.`); BLITZ = pfad; liste(); vorschau(); }
    else await tun(() => { v.arr[v.idx] = x; }, `${FN[art] || 'Item'} saved`, `«${t}»`, pfad);
  });
}
/* Robert 05.12.2026 (Punkt A): «… an so und so vielen Stellen ist der Preis noch unterlegt, willst du das auch alles nochmal nachziehen.»
   Ein Gericht wie der Server es sieht (gerichte.py): Name, Preis (bei Varianten «280 / 380»), Beschreibung, Varianten. Vor dem Speichern einer Änderung an Name,
   Preis oder Beschreibung fragt Menus, an wie vielen Stellen das Gericht steht (api/stellen), und ändert auf Wunsch alle (api/gericht für die anderen Karten). */
function gericht(n) {
  const kl = x => ((/\sclass="([^"]*)"/.exec(x.a[1] || '') || [])[1] || '').split(/\s+/);
  const alle = (x, k, aus = []) => { if (!istEl(x) || x.aus) return aus; if (kl(x).includes(k)) { aus.push(x); return aus; } x.a.slice(2).forEach(y => alle(y, k, aus)); return aus; };
  const txt = x => typeof x === 'string' ? x : (istEl(x) && !x.aus ? x.a.slice(2).map(txt).join('') : '');
  const eins = (x, k) => { const r = alle(x, k); return r.length ? txt(r[0]).trim() : ''; };
  const zeile = alle(n, 'sb-zeile')[0] || n;
  const varianten = alle(n, 'sb-var').map(v => [eins(v, 'sb-vn'), eins(v, 'sb-preis')]).filter(v => v[0] || v[1]);
  const preis = eins(zeile, 'sb-preis');
  return { name: eins(zeile, 'sb-pn'), preis, varianten, beschreibung: eins(n, 'sb-t'), preisText: preis || varianten.map(v => v[1]).filter(Boolean).join(' / ') };
}
/* «So steht es auf der Karte» (GBR mini()): der Eintrag allein, gesetzt wie in der PDF, im kleinen Rahmen rechts im Fenster */
function miniHTML() { return `<div><p class="mono" style="margin:0 0 8px">How it looks on the menu</p><div class="mini"><iframe id="f-mini" title="Der Eintrag, wie er im PDF steht" src="/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/blatt.html?mini=1"></iframe></div><div class="stellen" id="f-stellen" hidden></div></div>`; }
/* Robert 05.12.2026: «wenn ich dann irgendwo so einen Preis ändere, dann will ich auch sehen, wo sich der Preis noch überall anpasst auf der Website, an wie viel Stellen».
   Im Fenster eines Gerichts unter der Vorschau: alle Stellen aus api/stellen (PDF-Seiten, Seiten der Website), mit Zahl. */
/* carte-F04: was das Fenster «Edit item» braucht, wird vorher geholt: die Stellen des Gerichts beim Wählen der Zeile, die beiden Vorschau-Rahmen im Leerlauf nach dem Start */
const STELLEN_VORAB = new Map();
const stellenFrage = g => 'stellen?name=' + encodeURIComponent(g.name) + '&preis=' + encodeURIComponent(g.preisText);
function stellenVorab(pfad) { try { const n = liesPfad(D, pfad); if (!istEl(n)) return; const g = gericht(n); if (!g.name) return; const q = stellenFrage(g);
  if (!STELLEN_VORAB.has(q)) { const p = api(q).catch(() => null); STELLEN_VORAB.set(q, p); setTimeout(() => { if (STELLEN_VORAB.get(q) === p) STELLEN_VORAB.delete(q); }, 20000); } } catch (e) { /* ohne Vorab */ } }
addEventListener('load', () => setTimeout(() => { const los = () => ['/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/blatt.html?mini=1', '/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/blatt.html?stelle=1'].forEach(u => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u; document.head.appendChild(l); });
  if (window.requestIdleCallback) requestIdleCallback(los, { timeout: 5000 }); else los(); }, 2500), { once: true });
async function stellenZeigen(n) {
  const el = $('#f-stellen'), g = gericht(n); if (!el || !g.name) return;
  const q = stellenFrage(g), vor = STELLEN_VORAB.get(q); STELLEN_VORAB.delete(q);
  let st = null; try { st = (vor && await vor) || await api(q); } catch (e) { return; }
  if (!st || !st.n || !document.body.contains(el)) return;
  const pdf = st.stellen.filter(x => x.art === 'pdf'), web = st.stellen.filter(x => x.art === 'website');
  el.innerHTML = `<p class="mono">${ic('web', 'mi')}Where it shows · ${st.n} ${st.n === 1 ? 'place' : 'places'}</p>
    <ul>${[...pdf, ...web].map((x, i) => `<li class="stz${i ? '' : ' stz--auf'}"><button type="button" class="stz__k" data-stelle="${i}" aria-expanded="${i ? 'false' : 'true'}">${x.art === 'pdf' ? `${ic('pdf', 'mi')}<b>${h(x.karte_name)} PDF</b><span>page ${x.seite}</span>` : `${ic('web', 'mi')}<b>Website</b><span>${h(x.titel)}</span>`}<svg class="stz__p" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="stz__s"><div class="stz__i"><div class="stb" aria-label="Where it is on ${x.art === 'pdf' ? h(x.karte_name) + ' PDF, page ' + x.seite : 'the website, ' + h(x.titel)}"></div></div></div></li>`).join('')}</ul>
    <p class="stellen__s">Name, description and price change on this menu and on the restaurants page of the website. The website preview shows the draft.</p>`;
  el.hidden = false;
  /* Robert 05.12.2026: «Bildausschnitte … von den Sachen, wo es gezeigt ist, … die ich so auf und zuklappen kann … dass ich verstehe, wo das überall angepasst wird».
     Je Stelle eine Schublade mit dem Ausschnitt: die Karte (gesetzt wie die Vorschau, vergrössert) bzw. die Website-Seite, der Posten golden umrandet. Die erste ist offen. */
  const liste = [...pdf, ...web];
  const auf = li => { const i = +li.querySelector('[data-stelle]').dataset.stelle, box = li.querySelector('.stb'); if (!box.dataset.da) { box.dataset.da = '1'; stelleBild(liste[i], box, g); } };
  el.addEventListener('click', ev => { const k = ev.target.closest('[data-stelle]'); if (!k) return; const li = k.closest('li'), o = !li.classList.contains('stz--auf'); li.classList.toggle('stz--auf', o); k.setAttribute('aria-expanded', String(o)); if (o) auf(li); });
  const erste = el.querySelector('li.stz--auf'); if (erste) auf(erste);
}
const STELLE_STIL = '.cg-hier{outline:3px solid #bd9a61!important;outline-offset:5px;border-radius:4px;background:rgba(214,172,104,.22)!important}';
function stelleTreffer(d, name, preis, art) {
  const n = NORM(name), o = NORM(OHNE_KL(name)), gl = t => { const x = NORM(t); return x === n || NORM(OHNE_KL(t)) === o; };
  const pn = el => [...el.childNodes].filter(x => !(x.nodeType === 1 && x.tagName === 'ABBR')).map(x => x.textContent).join('');
  if (art === 'pdf') {
    const l = [...d.querySelectorAll('.sb-pn')].filter(e => gl(e.textContent)).map(e => e.closest('.sb-g') || e.closest('.sb-zeile') || e);
    return l.find(e => NORM(e.textContent).includes(NORM(preis).split(/[\s/]+/)[0] || '')) || l[0] || null;
  }
  const l = [...d.querySelectorAll('.pn')].filter(e => gl(pn(e))).map(e => e.closest('li') || e);
  if (l.length) return l[0];
  const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = w.nextNode())) if (gl(t.textContent)) return t.parentElement.closest('li') || t.parentElement;
  return null;
}
async function stelleBild(x, box, g) {
  const f = document.createElement('iframe'); f.setAttribute('tabindex', '-1'); f.setAttribute('aria-hidden', 'true'); f.title = '';
  const zeig = (d, ziel, sx) => { if (!ziel) return; ziel.classList.add('cg-hier'); const r = ziel.getBoundingClientRect(), w = d.defaultView;
    w.scrollTo({ left: Math.max(0, w.scrollX + r.left + r.width / 2 - w.innerWidth / 2), top: Math.max(0, w.scrollY + r.top + r.height / 2 - w.innerHeight / 2), behavior: 'instant' }); box.classList.add('bereit'); };
  const stil = d => { const st = d.createElement('style'); st.textContent = STELLE_STIL + 'html,body{scrollbar-width:none}::-webkit-scrollbar{display:none}'; d.head.appendChild(st); };
  if (x.art === 'website') {
    const B = 1100, s = box.clientWidth / B; f.style.width = B + 'px'; f.style.height = Math.round(box.clientHeight / s) + 'px'; f.style.transform = `scale(${s})`;
    f.onload = () => { try { const d = f.contentDocument; stil(d); d.documentElement.classList.add('offen'); d.querySelectorAll('[data-r]').forEach(e => e.classList.add('da'));
      setTimeout(() => zeig(d, stelleTreffer(d, g.name, g.preisText, 'website')), 350); } catch (e) { /* gleiche Herkunft */ } };
    f.src = `${API}webseite/vorschau?z=${encodeURIComponent(Z)}&seite=${encodeURIComponent(x.seite)}`;
    return box.appendChild(f);
  }
  let daten = D; if (x.karte !== Z) { try { const r = await api('karte?z=' + encodeURIComponent(x.karte)); daten = r.entwurf || r.stand; } catch (e) { return; } }
  f.style.width = '100%'; f.style.height = '100%';
  f.onload = () => {
    const w = f.contentWindow; w.postMessage({ carte: 'setze', daten, modus: 'einfach', zoom: 1, eigen: false, geschrieben: [], wahl: null, neu: true }, location.origin);
    let n = 0; const such = () => { let d; try { d = f.contentDocument; } catch (e) { return; }
      const b = d && d.querySelector('.blatt'), ziel = b && stelleTreffer(d, g.name, x.preis, 'pdf');
      if (!ziel) { if (++n < 40) setTimeout(such, 150); return; }
      if (!d.__stil) { d.__stil = 1; stil(d); const cw = d.documentElement.clientWidth, px = parseFloat(b.dataset.b) * 96 / 25.4, bw = b.getBoundingClientRect().width, zw = ziel.getBoundingClientRect().width;
        /* TIDE: Karten mit einer Spalte haben breite Zeilen; der Ausschnitt zoomt nur so weit, dass die ganze Zeile sichtbar bleibt (wie in der Vorlage) */
        const z = Math.min(1.9 * cw / px, bw && zw ? 0.92 * cw / (zw / bw * px) : 9); w.postMessage({ carte: 'zoom', zoom: z, eigen: true }, location.origin); return setTimeout(such, 250); }
      /* carte-F40: Nachbarspalten im Ausschnitt ausblenden, sonst stehen am Rand halbe Buchstaben der nächsten Spalte */
      const sp = ziel.closest('.sb-spalten'); if (sp) [...sp.children].forEach(c => { if (!c.contains(ziel)) c.style.visibility = 'hidden'; });
      zeig(d, ziel); };
    setTimeout(such, 300);
  };
  f.src = '/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/blatt.html?stelle=1';
  box.appendChild(f);
}
let MINI_LETZT = null;
function miniSenden(x) {
  MINI_LETZT = x;
  const f = $('#f-mini'); if (!f || !f.contentWindow) return;
  f.contentWindow.postMessage(Object.assign({ carte: 'mini', karte: { art: D.art, format: D.format, teile: D.teile } }, x), location.origin);
}
function miniLos(f) { const fr = $('#f-mini'); if (!fr) return; fr.addEventListener('load', () => { try { miniSenden(f()); } catch (e) { /* egal */ } }); }
window.addEventListener('message', ev => { if (ev.origin === location.origin && ev.data && ev.data.carte === 'mini-hoehe') { const f = $('#f-mini'); if (f) f.style.height = Math.min(420, Math.max(60, ev.data.h)) + 'px'; } });
const istRub = (arr, j, el) => istEl(arr[j]) && SATZ.art(arr[j], el) === 'rubrik';
function entfernen(pfad) {
  const v = vater(pfad), el = eltern(pfad), n = v.arr[v.idx], t = titelVon(n, artVon(pfad));
  const rubrik = istRub(v.arr, v.idx, el);
  let bis = v.idx + 1;
  if (rubrik) while (bis < v.arr.length && !istRub(v.arr, bis, el)) bis++;
  const anz = rubrik ? v.arr.slice(v.idx + 1, bis).filter(istEl).length : 0;
  frage(rubrik ? '<em>Remove the section?</em>' : '<em>Take off the menu?</em>', rubrik && anz ? `«${t}» and the ${anz} items under it leave the menu. Until you publish, «Undo» or «Discard» brings everything back.` : `«${t}» leaves the menu. If it is only for a while, better hide it (eye). Until you publish, it can be brought back.`, 'Take off the menu',
    () => tun(() => { v.arr.splice(v.idx, rubrik ? bis - v.idx : 1); }, rubrik ? 'Section removed' : 'Taken off the menu', `«${t}» removed.`));
}
function schiebe(pfad, r) {
  const v = vater(pfad), el = eltern(pfad), n = v.arr[v.idx];
  if (istRub(v.arr, v.idx, el)) {   // ganze Rubrik mit ihren Einträgen gegen die Nachbar-Rubrik tauschen
    const st = []; v.arr.forEach((x, i) => { if (istRub(v.arr, i, el)) st.push(i); });
    const k = st.indexOf(v.idx), nach = st[k + r];
    if (nach === undefined && el && /(^| )sb-r( |$)/.test(SATZ.klasse(el))) {   // Schlössli 20.10.2026: Werkbank-Satz, jede Rubrik in ihrem Abschnitt (section.sb-r): den ganzen Abschnitt tauschen
      const kp = pfad.split('.'), ep = kp.slice(0, -2).join('.'), w = vater(ep);
      let j = w.idx + r; while (j >= 0 && j < w.arr.length && !(istEl(w.arr[j]) && /(^| )sb-r( |$)/.test(SATZ.klasse(w.arr[j])))) j += r;
      if (j >= 0 && j < w.arr.length) return tun(() => { [w.arr[w.idx], w.arr[j]] = [w.arr[j], w.arr[w.idx]]; }, 'Order saved', `«${titelVon(n, 'rubrik')}» is now further ${r < 0 ? 'up' : 'down'}`, w.arrPfad + '.' + j + '.' + kp.slice(-2).join('.'));
    }
    if (nach === undefined) return sag(r < 0 ? 'This section is already at the top.' : 'This section is already at the bottom.', 'Sections move within their page.');
    const ende = i => (st[st.indexOf(i) + 1] ?? v.arr.length);
    const [a, c] = r < 0 ? [nach, v.idx] : [v.idx, nach];
    return tun(() => { const vorn = v.arr.slice(a, ende(a)), hinten = v.arr.slice(c, ende(c)); v.arr.splice(a, ende(c) - a, ...hinten, ...vorn); }, 'Order saved', `«${titelVon(n, 'rubrik')}» is now further ${r < 0 ? 'up' : 'down'}`, v.arrPfad + '.' + (r < 0 ? a : a + (ende(c) - c)));
  }
  const j = nachbar(v.arr, v.idx, r); if (j < 0) return sag(r < 0 ? 'Already at the top.' : 'Already at the bottom.', 'An item stays on its page. To another page it goes with copy and remove.');
  /* Abnahme 28.11.2026: über die erste Rubrik hinaus geht es nicht weiter nach oben (der Posten stand sonst ohne Rubrik am Kopf der Seite) */
  if (r < 0 && istRub(v.arr, j, el) && !v.arr.slice(0, j).some((x, i) => istRub(v.arr, i, el))) return sag('Already at the top.', 'An item stays on its page. To another page it goes with copy and remove.');
  tun(() => { [v.arr[v.idx], v.arr[j]] = [v.arr[j], v.arr[v.idx]]; }, 'Order saved', `«${titelVon(n, artVon(pfad))}» is now further ${r < 0 ? 'up' : 'down'}`, v.arrPfad + '.' + j);
}
function kopieren(pfad) {
  const v = vater(pfad), n = ohneIds(kopie(v.arr[v.idx])); delete n.aus;
  v.arr.splice(v.idx + 1, 0, n);
  liste(); vorschau();
  eintragFenster(v.arrPfad + '.' + (v.idx + 1), true);
}
function neuAmEnde(i) {
  const zl = zeilenSeite(i).filter(r => r.art === 'eintrag');
  const letzte = zl[zl.length - 1];
  if (!letzte) return sag('This page has no item to copy from yet.', 'First copy an item from another page.', [], true);
  kopieren(letzte.pfad);
}
function rubrikBlock(pfad) {   // Rubrik → letzter Eintrag ihres Blocks (bis zur nächsten Rubrik, im selben Behälter; in Behälter darunter hinein)
  const v = vater(pfad), el = eltern(pfad); let letzt = null;
  const tiefster = (x, p) => { let r = null; (function geh(y, q, e) { if (!istEl(y)) return; const a = SATZ.art(y, e); if (a === 'eintrag') { r = q; return; } if (a === null) y.a.slice(2).forEach((z, k) => geh(z, q + '.a.' + (k + 2), y)); })(x, p, el); return r; };
  for (let j = v.idx + 1; j < v.arr.length; j++) {
    if (istRub(v.arr, j, el)) break;
    const x = v.arr[j]; if (!istEl(x)) continue;
    const a = SATZ.art(x, el);
    if (a === 'eintrag') letzt = v.arrPfad + '.' + j;
    else if (a === null) { const t = tiefster(x, v.arrPfad + '.' + j); if (t) letzt = t; }
  }
  return letzt;
}
function neuHier(pfad) {
  const l = rubrikBlock(pfad);
  if (!l) return sag('This section has no item to copy from yet.', 'Copy an item from another section and move it here.', [], true);
  kopieren(l);
}
function neuGlobal() {
  const opts = [];
  D.seiten.forEach((s, i) => zeilenSeite(i).forEach(r => { if (r.art === 'rubrik' && rubrikBlock(r.pfad)) opts.push([r.pfad, titelVon(r.n, 'rubrik')]); }));
  if (!opts.length) { const e = D.seiten.map((s, i) => zeilenSeite(i).filter(r => r.art === 'eintrag').pop()).filter(Boolean).pop(); return e ? kopieren(e.pfad) : sag('This menu has no item to copy from.', '', [], true); }
  fenster(`<h2 data-sprache-nicht>Neuer <em>Eintrag</em></h2><p class="satz">Where? The new item goes to the end of the section, as a copy of its last item, so it has the same format. You can move it with the arrows afterwards.</p>
    <div class="chips g-wahl" id="g-r" style="margin-bottom:6px">${opts.map(([p, t], k) => `<button type="button" data-k="${k}" aria-pressed="false"><span class="g-b" aria-hidden="true" style="background-image:${rubrikBild(t)}"></span>${h(t)}</button>`).join('')}</div>`);
  $('#g-r').addEventListener('click', ev => { const b = ev.target.closest('[data-k]'); if (!b) return; zu(); neuHier(opts[+b.dataset.k][0]); });
}
/* Robert 05.12.2026 (über den Oberchat: «wo man auch sowas noch irgendwie hinzufügen können muss»): Hinzufügen, wo es bisher fehlte.
   Im Fenster eines Eintrags: Beschreibung für ein Gericht ohne Beschreibung, weitere Preiszeile bei Gerichten mit Preiszeilen (Bagel / Focaccia),
   weitere Zeile in einem Add-on-Kasten. Entfernen geht wie bisher: ein leeres Feld nimmt die Zeile heraus. Dazu «New note» am Ende einer Seite. */
const KL = x => ((/\sclass="([^"]*)"/.exec((x && x.a && x.a[1]) || '') || [])[1] || '').split(/\s+/);
const SUCH = (x, k, aus = []) => { if (!istEl(x)) return aus; if (KL(x).includes(k)) aus.push(x); x.a.slice(2).forEach(y => SUCH(y, k, aus)); return aus; };
function textSetzen(el, t) {   // ersten Textträger unter el ersetzen (<span class="sb-preis"><b>40</b></span>), Aufbau bleibt
  const tr = x => { if (!istEl(x)) return null; if (x.a.slice(2).some(y => typeof y === 'string')) return x; for (const y of x.a.slice(2)) { const r = tr(y); if (r) return r; } return x.a.length === 2 ? x : null; };
  const e = tr(el); if (!e) return; e.a = [e.a[0], e.a[1], t, ...e.a.slice(2).filter(y => typeof y !== 'string')];
}
function dazuHTML(n) {
  const g = KL(n).includes('sb-g'), var_ = SUCH(n, 'sb-var').length, addon = KL(n).includes('sb-addon');
  const zwei = (id, t, a, b) => `<div class="feld"><span>${t}</span><div class="dazu2"><input id="${id}-n" placeholder="${a}"><input id="${id}-p" placeholder="${b}" inputmode="decimal"></div></div>`;
  return (g && !SUCH(n, 'sb-t').length ? `<label class="feld"><span>Description (new)</span><textarea id="f-neu-t" rows="2" placeholder="Leave empty for no description"></textarea></label>` : '')
    + (g && var_ ? zwei('f-neu-v', 'New price line', 'Name of the line', 'Price') : '')
    + (addon ? zwei('f-neu-a', 'New add-on', 'Name', 'Price') : '');
}
function dazuBauen(x, fertig) {
  const w = id => { const e = $('#' + id); return e ? e.value.replace(/\s+/g, ' ').trim() : ''; };
  const t = w('f-neu-t'); if (t) x.a.push({ fn: 'el', a: ['p', ' class="sb-t"', t] });
  const vn = w('f-neu-v-n'), vp = w('f-neu-v-p');
  if (vn || vp) { const i = x.a.map((y, k) => istEl(y) && KL(y).includes('sb-var') ? k : -1).filter(k => k >= 0).pop();
    if (i != null) { const c = ohneIds(kopie(x.a[i])); const vnE = SUCH(c, 'sb-vn')[0], vpE = SUCH(c, 'sb-preis')[0]; if (vnE) textSetzen(vnE, vn); if (vpE) textSetzen(vpE, fertig ? preisForm(vp) : vp); x.a.splice(i + 1, 0, c); } }
  const an = w('f-neu-a-n'), ap = w('f-neu-a-p');
  if (an || ap) { const ul = SUCH(x, 'sb-al')[0], lis = ul ? ul.a.slice(2).filter(istEl) : [];
    if (lis.length) { const c = ohneIds(kopie(lis[lis.length - 1])); const anE = SUCH(c, 'sb-an')[0], apE = SUCH(c, 'sb-ap')[0]; if (anE) textSetzen(anE, an); if (apE) textSetzen(apE, fertig ? preisForm(ap) : ap); ul.a.push(c); } }
}
function notizNeu(i) {
  const hs = zeilenSeite(i).filter(r => KL(r.n).includes('sb-hinweis')); if (!hs.length) return;
  const l = hs[hs.length - 1], v = vater(l.pfad), x = ohneIds(kopie(l.n)); delete x.aus;
  textSetzen(x, 'Neue Notiz');
  v.arr.splice(v.idx + 1, 0, x); liste(); vorschau();
  eintragFenster(v.arrPfad + '.' + (v.idx + 1), true);
}
function rubrikNeu(i) {
  const rr = zeilenSeite(i).filter(r => r.art === 'rubrik'); if (!rr.length) return;
  const letzte = rr[rr.length - 1], v = vater(letzte.pfad), x = ohneIds(kopie(letzte.n)); delete x.aus;
  const f = SATZ.felder(x, 'rubrik'); f.forEach((ff, k) => SATZ.setzeFeld(x, ff, k ? '' : 'Neuer Abschnitt'));
  v.arr.push(x); liste(); vorschau();
  eintragFenster(v.arrPfad + '.' + (v.arr.length - 1), true);
}

// ---------------------------------------------------------------- Vorher / nachher, Verlauf, Daten, Protokoll, Zustand, Anschluss
async function vglFenster() {
  if (PROBE && !UEBER_EXTRA) await ueberExtra();
  const v = vergleich(STAND, D), erwartet = ERWARTET;
  const W = { neu: 'New', weg: 'Removed', anders: 'Changed', verschoben: 'Moved', anordnung: 'Layout' };
  /* Probedaten: zwei Beispiele aus echten Gerichten dieser Karte mit heutigem Preis (ausgeblendet, wieder auf der Karte), als «Example» markiert, ohne Knopf */
  const bg = PROBE && UEBER_EXTRA ? UEBER_EXTRA.gerichte.filter(g => g.karte === Z && g.preis_text) : [];
  const bspZ = bg.length < 2 ? '' : [[bg[Math.floor(bg.length / 3)], 'Hidden'], [bg[Math.floor(2 * bg.length / 3)], 'Back on the menu']].map(([g, t]) => { const zl = `<b>${h(g.anzeige || g.name)}</b>${h(mitWaehrung(Z, g.preis_text))}`;
    return `<div class="vgl__z vgl__z--bsp"><span class="mono">${t}<small style="text-transform:none;letter-spacing:0;color:var(--leise)">Example · ${h(titel3(g.rubrik))}</small></span>${t === 'Hidden' ? `<div>${zl}</div><div class="leer">no longer on the menu</div>` : `<div class="leer">hidden</div><div>${zl}</div>`}</div>`; }).join('');
  const darf = darfVeroeffentlichen();
  const markiere = (a, b) => { const wa = new Set(a.replace(/<[^>]+>/g, ' ').split(/\s+/)); return b.replace(/>([^<]+)</g, (m, t) => '>' + t.split(/(\s+)/).map(w => w.trim() && !wa.has(w) ? `<mark>${w}</mark>` : w).join('') + '<'); };
  fenster(`<h2>Before <em>and after.</em></h2><p class="satz">${v.length ? `${v.length} ${v.length === 1 ? 'place' : 'places'} in the draft. On the left what is in the PDF today, on the right the draft. New words are marked. Publishing changes the PDF for the next printed menu and the website.` : 'The draft is the same as the PDF.'}${bspZ ? ' The rows marked «Example» show how changes look here.' : ''}</p>
    <div class="vgl__k"><span></span><span class="mono">In the PDF today</span><span class="mono">In the draft</span></div>
    <div class="vgl">${v.map(x => { if (x.art === 'anordnung' && x.punkte) return `<div class="vgl__z"><span class="mono">Changed<br><small style="text-transform:none;letter-spacing:0;color:var(--leise)">${h(x.b.ort)}</small></span><div>${x.aus ? 'Dots between name and price' : 'No dots between name and price'}</div><div>${x.aus ? 'No dots between name and price' : 'Dots between name and price'}</div></div>`; if (x.art === 'anordnung') return `<div class="vgl__z"><span class="mono">${W[x.art]}<br><small style="text-transform:none;letter-spacing:0;color:var(--leise)">${h(x.b.ort)}</small></span><div>As set</div><div>${x.n} ${x.n === 1 ? 'part moved, resized or restyled' : 'parts moved, resized or restyled'}</div></div>`; const a = x.a ? x.a.text : '', b = x.b ? x.b.text : ''; return `<div class="vgl__z"><span class="mono">${W[x.art]}<br><small style="text-transform:none;letter-spacing:0;color:var(--leise)">${h((x.b || x.a).ort || '')}</small></span><div class="${a ? '' : 'leer'}"${a ? ' data-sprache-nicht' : ''}>${a ? (x.art === 'weg' ? `<del>${a}</del>` : a) : 'was not there yet'}</div><div class="${b ? '' : 'leer'}"${b ? ' data-sprache-nicht' : ''}>${b ? (x.art === 'anders' ? markiere(a, b) : b) : 'no longer on the menu'}</div></div>`; }).join('')}${bspZ}</div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button>${geaendert() && !OFFEN && darf ? `<button class="kn kn--gold" type="button" id="v-ok">Publish<i>${PF}</i></button>` : ''}</div>`, true);
  const ok = $('#v-ok'); if (ok) ok.addEventListener('click', () => veroeffentlichen(erwartet));
}
async function verlaufFenster() {
  let l = [];
  try { l = (await api('verlauf?z=' + Z)).liste; } catch (e) { return fehlerSagen('Versions cannot be read', e); }
  fenster(`<h2>Earlier <em>versions.</em></h2><p class="satz">Every published version is kept, every discarded draft too, and the menu as the tool started with it. Bringing a version back puts it in the draft. PDF and website change only when you publish. The manager can bring versions back.</p>
    <div class="verlauf"><div class="verlauf__z"><span class="verlauf__b" aria-hidden="true" style="background-image:url('${fotoKlein(Z)}')"></span><div><b>Original menu</b><br><span class="mono">as the tool started with it</span></div><div>${WO.knopf('Put in the draft', 'pfeil', 'hell', { klein: true, attr: 'data-d="grundstand"' })}</div></div>
    ${l.map(x => `<div class="verlauf__z"><span class="verlauf__b" aria-hidden="true" style="background-image:url('${fotoKlein(Z)}')"></span><div><b>${x.art === 'verworfen' ? 'Discarded draft' : 'Published'}</b><br><span class="mono">${h(x.zeit)}${x.wer ? ' · ' + h(x.wer) : ''}</span></div><div>${WO.knopf('Put in the draft', 'pfeil', 'hell', { klein: true, attr: `data-d="${h(x.datei)}"` })}</div></div>`).join('')}${!PROBE ? '' : [   /* M27 (Robert 18.10.2026): nie leer, solange nichts veröffentlicht ist, stehen beschriftete Beispiele da */
      ['Published', '16.10.2026 17:20 · Manager'], ['Discarded draft', '12.10.2026 10:45 · Kitchen'], ['Published', '05.10.2026 09:10 · Manager']]
      .map(([t, z]) => `<div class="verlauf__z verlauf__z--bsp"><span class="verlauf__b" aria-hidden="true" style="background-image:url('${fotoKlein(Z)}')"></span><div><b>${t}</b><br><span class="mono">Example · ${z}</span></div><div><span class="kn kn--klein kn--hell" aria-disabled="true">Put in the draft</span></div></div>`).join('')
      + '<p class="verlauf__bsp">Example data, marked «Example». Real versions show here the same way. <button type="button" class="link" data-akt="beispiele-weg">Remove examples</button></p>'}</div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button></div>`);
  $('#fenster').addEventListener('click', async ev => {
    const b = ev.target.closest('[data-d]'); if (!b) return;
    zurueckholenMitFrage(Z, b.dataset.d, async () => { zu(); await lade(Z); sag('Version in the draft', 'Check before and after, then publish.', [{ t: 'Before, after', f: vglFenster }]); });
  });
}
function datenFenster() {
  fenster(`<h2><em>Menu data.</em></h2><p class="satz">For advanced use: the pages of the menu as text. Every item is a building block (fn) with its fields (a). «aus»: true hides an item. After «Apply» the menu shows on the right. Save with the button below. The server checks every input.</p>
    <textarea class="daten" id="j-t" spellcheck="false">${h(JSON.stringify(D.seiten, null, 1))}</textarea><p class="fehler" id="j-f"></p>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Cancel</button><button class="kn" type="button" id="j-ok">Apply<i>${PF}</i></button></div>`, true);
  $('#j-ok').addEventListener('click', () => {
    let x; try { x = JSON.parse($('#j-t').value); } catch (e) { const m = /line (\d+)/.exec(e.message || ''); $('#j-f').textContent = 'The text is not in a valid format' + (m ? ' (line ' + m[1] + ')' : '') + '. Check commas, quotes and brackets. Nothing was saved.'; return; }
    if (!Array.isArray(x) || !x.length) { $('#j-f').textContent = 'The pages of the menu are missing.'; return; }
    /* KINILAW (12.12.2026, Codex): jede Seite muss eine Seite sein (mit ihrer Zeilenliste), sonst bleibt das Fenster offen */
    /* Regeln wie carte.py (_knoten_ok): nur bekannte Felder, Bausteine el/roh, Seiten mit einem Kopf, den die Karte hat; den Rest prüft der Server beim Speichern */
    const SEITEN_OK = new Set(D.seiten.map(s => s && s.a && s.a[0])), FELDER = ['fn', 'a', 'aus', 'leer', 'lage', 'id'];
    const knotenOk = (n, tiefe) => typeof n === 'string' || (tiefe < 40 && n && typeof n === 'object' && !Array.isArray(n) && Array.isArray(n.a)
      && Object.keys(n).every(k => FELDER.includes(k) || (k === 'punkte' && n.fn === 'seite' && n.punkte === false))
      && (!('id' in n) || (typeof n.id === 'string' && /^[a-z]{1,4}\d{1,5}$/.test(n.id)))
      && (n.fn === 'roh' ? n.a.length === 1 && typeof n.a[0] === 'string'
        : n.fn === 'el' ? n.a.length >= 2 && typeof n.a[0] === 'string' && typeof n.a[1] === 'string' && n.a.slice(2).every(c => knotenOk(c, tiefe + 1))
        : n.fn === 'seite' && tiefe === 0 ? n.a.length >= 1 && SEITEN_OK.has(n.a[0]) && n.a.slice(1).every(c => knotenOk(c, tiefe + 1)) : false));
    const falsch = x.findIndex(s => !s || s.fn !== 'seite' || !knotenOk(s, 0));
    if (falsch >= 0) { $('#j-f').textContent = `Page ${falsch + 1} is not a page of the menu. Nothing was applied.`; return; }
    if (x.every(s => s.aus)) { $('#j-f').textContent = 'At least one page must be visible. Nothing was applied.'; return; }
    D.seiten = x; OFFEN = inhalt(D) !== BASIS; zu(); vorschau(); leiste();
    sag('Applied', 'Not saved yet. «Save» below puts it in the draft.');
  });
}
async function protokollFenster() {
  let l = [];
  try { l = (await api('protokoll?z=' + Z)).liste; } catch (e) { return fehlerSagen('Log cannot be read', e); }
  const T = { entwurf: 'saved', verworfen: 'discarded the draft', probe: 'printed a test PDF', veroeffentlicht: 'published', 'veroeffentlichen-abgebrochen': 'publishing stopped', einstellungen: 'changed the website link', 'aus-sicherung': 'file taken from the backup', zurueckholen: 'brought a version back' };
  fenster(`<h2>Who did <em>what?</em></h2><p class="satz">The latest entries for this menu, newest first.</p><div class="prot">${l.map(x => `<div><span class="mono">${h(x.zeit)}</span><span><b style="font-weight:600">${h(x.wer)}</b> ${h(ROLLEN[x.rolle] ? '(' + ROLLEN[x.rolle] + ')' : '')} ${h(T[x.was] || x.was)}${x.text ? `<small>${h(x.text)}</small>` : ''}${x.grund ? `<small>${h(x.grund)}</small>` : ''}</span></div>`).join('') || '<div><span></span><span>Nothing logged yet.</span></div>'}</div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button></div>`, true);
}
async function gesundFenster() {
  let g; try { g = await api('gesund'); } catch (e) { return fehlerSagen('State cannot be read', e); }
  STATUS_ROT = !g.ok; rand();
  const z = (t, ok) => `<div><span>${h(t)}</span><b class="${ok ? 'ja' : 'nein'}">${ok ? 'fine' : 'missing'}</b></div>`;
  const W = { node: 'Printing the PDF', playwright: 'Print program', pdftotext: 'Checking the PDF', speicher: 'Storage', druck: 'Printing the PDF', pdfpruefung: 'Checking the PDF' };
  const bf = (g.browserfehler || [])[0];
  fenster(`<h2>Is everything <em>fine?</em></h2><p class="satz">The state of the tool, read straight from the server.${g.vorfuehrung ? ' Demo mode: saved data does not last.' : ''}</p><div class="gesund">${Object.entries(g.karten).map(([k, ok]) => z('Data ' + ((LISTE.find(x => x.ziel === k) || {}).name || k), ok)).join('')}${Object.entries(g.werkzeug).map(([k, ok]) => z(W[k] || k, ok)).join('')}
    <div><span>Storage of the tool</span><b>${g.speicher_mb} MB</b></div><div><span>Running for</span><b>${Math.round(g.seit / 60)} min</b></div>${g.fehler.length ? `<div><span>Last error in the server</span><b class="nein">${h(g.fehler[g.fehler.length - 1].slice(0, 160))}</b></div>` : ''}${bf ? `<div><span>Last error in the browser</span><b class="nein">${h(bf.zeit + ' · ' + bf.text.slice(0, 120))}</b></div>` : ''}</div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button><button class="kn kn--hell" type="button" id="g-log">Log</button><a class="kn" href="/tide-werkbank/werkzeuge/_werkzeuge/carte/pruefung.html" target="_blank" rel="noopener">Open check<i>${PF}</i></a></div>`);
  $('#g-log').addEventListener('click', () => { zu(); protokollFenster(); });   // «Log» stand früher im Kopf; jetzt hier (Fussblock der Seitenleiste wie Edit website)
}
async function einstFenster() {
  const st = await api('status'), s = st.einstellungen; EINST = s;
  const bereit = (st.website || []).length ? `Ready to go online: ${st.website.map(h).join(', ')}.` : 'No website page differs from the website today.';
  if (s.demo) return fenster(`<h2>Website <em>link.</em></h2><p class="satz">The website is not online yet. «Publish» makes the PDF for the printer and builds the website pages with the new menu. They wait here until the website goes online. ${bereit}</p>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button><a class="kn" href="${HAUS}restaurants.html" target="_blank" rel="noopener">Restaurants page today<i>${PF}</i></a></div>`);   // Demo-Check 21.10.2026
  fenster(`<h2>Website <em>link.</em></h2><p class="satz">With the link on, «Publish» also puts the changed website pages in place. The old pages are kept first. ${bereit} Only the manager can change this.</p>
    <div class="felder" style="margin-top:20px"><div class="feld"><span class="schalter" role="switch" tabindex="0" aria-checked="${!!s.anschluss_pdf}" id="e-a"><b></b>Put published pages on the website</span></div></div>
    <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button><button class="kn" type="button" id="e-ok">Save<i>${PF}</i></button></div>`);
  const sw = $('#e-a'); const um = () => sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') !== 'true'); sw.addEventListener('click', um); sw.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); um(); } });
  $('#e-ok').addEventListener('click', async () => { try { await api('einstellungen', { anschluss_pdf: sw.getAttribute('aria-checked') === 'true' }); zu(); sag('Saved', sw.getAttribute('aria-checked') === 'true' ? 'Published pages now go on the website too.' : 'The website stays as it is.'); } catch (e) { fehlerSagen('Not saved', e); } });
}

// ---------------------------------------------------------------- Probe, Veröffentlichen, Verwerfen
let PROBE_LAEUFT = false;
async function probe() {
  if (PROBE_LAEUFT) return;
  PROBE_LAEUFT = true;
  const z = Z;
  /* Endprüfung 19.10.2026: die Probe öffnet sich im neuen Tab, sobald sie fertig ist (der Tab wird beim Klick geöffnet, sonst blockt Safari ihn);
     dazu bleibt die Meldung mit «Probe öffnen» 30 s stehen */
  let tab = null; try { tab = window.open('', '_blank'); if (tab) { tab.document.documentElement.lang = 'de'; tab.document.title = 'Test-PDF'; const p = tab.document.createElement('p'); p.style.cssText = 'font:16px system-ui;padding:40px;color:#16150e'; p.textContent = 'Das Test-PDF wird gedruckt …'; tab.document.body.appendChild(p); } } catch (x) { /* Die Meldung verlinkt das PDF auch im Hauptfenster. */ }
  try {
    await KETTE;
    if (z !== Z || (OFFEN && (!(await speichern('Saved in the draft', 'Saved before the test PDF.')) || OFFEN))) {
      if (tab && !tab.closed) tab.close();
      return;
    }
    sag('Printing the test PDF', 'One moment, it opens in a new tab.', [], false, 30000);
    const r = ONLINE() ? await probeOnline(z) : await api('probe', { z });
    const url = new URL(r.url, location.href).href;
    if (tab && !tab.closed) tab.location.href = url;
    sag('Test PDF ready', `${r.seiten} ${r.seiten === 1 ? 'page' : 'pages'}, ${r.art === 'entwurf' ? 'from the draft' : 'as published'}.${r.warn && r.warn.length ? ' ' + r.warn[0] : ''} The real PDF stays as it is.`, [{ t: 'Open test PDF', href: url }], false, 30000);
  } catch (e) { if (tab && !tab.closed) tab.close(); fehlerSagen('No test PDF', e); }
  finally { PROBE_LAEUFT = false; }
}
async function veroeffentlichen(erwartet) {
  if (OFFEN || erwartet !== ERWARTET) { zu(); return sag('Der Entwurf hat sich geändert.', 'Öffnen Sie den Vergleich erneut.', [], true); }
  if (!geaendert()) { zu(); return sag('Nothing changed, nothing published.'); }
  const SCHRITTE = ['Checking the draft', 'Setting and printing the menu', 'Comparing PDF and data', 'Building the restaurants page of the website', 'Switching to the new version'];
  fenster(`<div class="lade"><div class="lade__r"></div><h2>The menu <em>is being made.</em></h2><p class="satz" style="margin:0">The PDF is printed and checked word for word against the data, then the website pages are built. Only when everything is right does it replace the old version. Otherwise everything stays as it is. This takes about half a minute.</p><ol id="l-s">${SCHRITTE.map(s => `<li>${h(s)}</li>`).join('')}</ol></div>`);
  $('#fenster').onclick = null;
  { const x = $('#fenster .fenster__zu'); if (x) x.remove(); }   // Abnahme 28.11.2026: solange Publish läuft, schliesst auch Escape das Fenster nicht (der Pfeil oben rechts tat schon nichts)
  let lauf = '';
  try { const r0 = ONLINE() ? await veroeffentlichenOnline(i => $$('#l-s li').forEach((li, j) => { li.className = j < i ? 'fertig' : j === i ? 'jetzt' : ''; }), erwartet || '') : await api('veroeffentlichen', { z: Z, erwartet: erwartet || '' }); if (r0.geaendert === false) { zu(); await lade(Z, true, true); return sag('Nothing changed, nothing published.'); } lauf = r0.lauf || ''; } catch (e) { zu(); return fehlerSagen('Not published', e); }
  const t0 = Date.now();
  for (;;) {
    await new Promise(r => setTimeout(r, 700));
    let s; try { s = await statusLive(15000); } catch (e) {
      /* KINILAW (12.12.2026, Codex): antwortet der Server gar nicht mehr, gilt die Zeitgrenze auch hier */
      if (Date.now() - t0 > 300000) { zu(); return sag('No answer from the tool', 'Whether the menu was published is not known. Please reload the page, the state shows at the top.', [], true); }
      continue; }
    /* carte-F21: andere Kennung = der Server ist während Publish neu gestartet; ob umgeschaltet wurde, zeigt der Entwurf (liegt er noch da, ist nichts veröffentlicht) */
    if (lauf && s.lauf !== lauf) { zu(); await lade(Z, false, true); return geaendert() ? sag('Not published', 'The tool was restarted while publishing. The PDF is unchanged, your draft is still here. Please publish again.', [], true) : sag('Please check the menu', 'The tool was restarted while publishing. The draft is gone, so the new version is probably set. Please check «Earlier versions» and the PDF.', [], true); }
    const k = s.schritte.indexOf(s.schritt);
    $$('#l-s li').forEach((li, i) => { li.className = s.laeuft ? (i < k ? 'fertig' : i === k ? 'jetzt' : '') : (s.fehler ? '' : 'fertig'); });
    if (!s.laeuft) {
      if (s.fehler && s.umgeschaltet) { zu(); await lade(Z, false, true); return sag('Published, with an error at the end', 'The new version and the PDF are set. Afterwards something went wrong; it is in the error log. ' + s.fehler.slice(0, 160), [{ t: 'Open check', href: '/tide-werkbank/werkzeuge/_werkzeuge/carte/pruefung.html' }], true, 20000); }
      if (s.fehler) { zu(); await lade(Z, false, true); return sag('Nicht veröffentlicht', 'Der Entwurf wartet weiter auf die Veröffentlichung. ' + s.fehler.slice(0, 220), [], true); }
      await lade(Z, true, true);
      const b = s.bericht || {}, web = (/website: ([^·]*)/.exec(b.anschluss || '') || [])[1] || '';
      const webSatz = /^not copied/.test(b.anschluss || '') ? 'The website pages could not be copied to the website; it is in the error log. Publishing again does not change that, please open the check page.' : /not built/.test(b.anschluss || '') ? 'The website pages could not be built; it is in the error log.' : /no page changes/.test(web) ? 'No website page changes.' : `Website pages with the new menu: ${h(web.trim().replace(/\brestaurants\.html\b/g, 'Restaurants'))}. ${/^(demo|aus)/.test(b.anschluss || '') ? 'They are ready and go online with the website.' : 'They are now on the website.'}`;
      /* carte-F23: Listen auf den Seiten der Website, die nicht erneuert werden konnten, stehen im Fenster (vorher still) */
      const ww = (b.web_warn || []).map(x => x.replace(/^restaurants\.html/, 'Restaurants page'));
      const wwHTML = ww.length ? `<p class="satz" style="margin-top:10px"><b style="font-weight:600">Not updated on the website:</b> ${ww.map(x => h(x)).join('; ')}.</p>` : '';
      return fenster(`<h2>Published. <em>The new version is set.</em></h2><p class="satz"><span>${h(s.fertig)}.</span> ${b.mass ? `<span>${Math.min(...b.mass) === Math.max(...b.mass) ? `Type size ${b.mass[0]} %.` : `Type size ${Math.min(...b.mass)} to ${Math.max(...b.mass)} %.`}</span> ` : ''}<span>The PDF is ready for the next printed menu.</span> <span>${webSatz}</span> <span>The last version is under «Earlier versions».</span></p>${wwHTML}
        <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button><button class="kn kn--hell" type="button" data-ansicht="website" data-zu>View website</button><a class="kn kn--gold" href="${API}pdf/datei?z=${Z}&q=live" target="_blank" rel="noopener">Open PDF<i>${PF}</i></a></div>`);
    }
    if (Date.now() - t0 > 300000) { zu(); return sag('This takes unusually long', 'Please reload the page later.', [], true); }
  }
}
function verwerfen() {
  const z = Z, erwartet = ERWARTET || '';
  frage('<em>Discard the draft?</em>', 'All changes since the last PDF are dropped. The discarded draft is kept under «Earlier versions».', 'Discard', async () => {
    await KETTE;
    try { await api('verwerfen', { z, erwartet }); } catch (e) { return fehlerSagen('Nicht verworfen', e); }
    if (z !== Z) return;
    ablageWeg(z);
    OFFEN = false;
    await lade(z); sag('Draft discarded', 'The menu is back as in the PDF.');
  });
}

// ---------------------------------------------------------------- Laden
/* Daten einer Karte vorab (reiterwechsel.js): der Klick zeigt sofort sein Gold, der Inhalt wechselt, sobald die Daten da sind; nie wird auf Bilder gewartet */
const VORAB = {};
/* LEISTUNG.md (06.12.2026): das grosse Foto des Kopfs (1800 px) wurde erst beim Zeichnen entpackt, das kostete beim Wechsel ein Bild über 50 ms. Es wird jetzt
   während des Ausblendens geladen und entpackt; gewartet wird darauf nie (ist es nicht rechtzeitig fertig, zeichnet der Browser wie bisher). */
const FOTO_VORAB = {};
function fotoVorabU(u) { let i = FOTO_VORAB[u]; if (!i) { i = FOTO_VORAB[u] = new Image(); i.decoding = 'async'; i.src = u; } if (i.decode) i.decode().catch(() => {}); }
function fotoVorab(z) { const u = bildU((z && LOOK_GROSS[z]) || KOPF_UEBER, 1800); let i = FOTO_VORAB[u];
  if (!i) { i = FOTO_VORAB[u] = new Image(); i.decoding = 'async'; i.src = u; }
  if (i.decode) i.decode().catch(() => {}); }
/* die Fotos der drei Karten nach dem Laden in einer ruhigen Sekunde holen, damit auch der erste Wechsel nicht auf das Laden trifft */
/* carte-F05: dazu die kleinen Fotos aller Rubriken und Karten (bilder/z, je 112 px), damit beim Wechsel nichts mehr mitten in der Bewegung geholt wird */
const KLEIN_VORAB = {};
function kleineVorab() { const n = new Set([FOTO.kinilaw, FOTO.marisma, FOTO.arve, ...Object.values(FOTO.rubriken || {}), ...Object.values(FOTO.gerichte || {})].filter(Boolean));
  n.forEach(k => { if (KLEIN_VORAB[k]) return; const i = KLEIN_VORAB[k] = new Image(); i.decoding = 'async'; i.src = `/tide-werkbank/werkzeuge/_werkzeuge/carte/bilder/z/${k}.webp`; if (i.decode) i.decode().catch(() => {}); }); }
addEventListener('load', () => setTimeout(() => { const los = () => { Object.keys(LOOK_GROSS).forEach(fotoVorab); kleineVorab(); }; if (window.requestIdleCallback) requestIdleCallback(los, { timeout: 4000 }); else los(); }, 1500), { once: true });
function karteVorladen(z) { fotoVorab(z); kleineVorab(); if (!VORAB[z] || Date.now() - VORAB[z].t > 15000) { VORAB[z] = Promise.all([api('karte?z=' + encodeURIComponent(z)), api('status').catch(() => null)]); VORAB[z].t = Date.now(); } return VORAB[z]; }
/* carte-F39: «2026-12-07 22:25:27» als «on 7 December at 22:25» (heute: «today at 22:25») */
function zeitText(t) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(t || '');
  if (!m) return t || '';
  const tag = `${m[1]}-${m[2]}-${m[3]}` === ortTag(new Date()) ? 'heute' : `am ${m[3]}.${m[2]}.${m[1]}`;
  return `${tag} um ${m[4]}:${m[5]} Uhr`;
}
async function lade(z, still, ohneFenster) {
  /* carte-F63: vorab geholte Daten nur beim Wechsel auf eine andere Karte und nur frisch; nach Publish oder Verwerfen derselben Karte (z === Z) wird immer neu geladen
     (sonst kam nach einem Besuch von Versions der alte Entwurf zurück, die Leiste blieb auf «Draft») */
  const vb = z !== Z && VORAB[z] && Date.now() - VORAB[z].t < 15000 ? VORAB[z] : null; delete VORAB[z];
  let vst = null, r;
  if (vb) { try { [r, vst] = await vb; } catch (e) { r = null; } }
  if (!r) r = await api('karte?z=' + encodeURIComponent(z));
  await TAB_BEREIT;   // die Kennung dieses Tabs steht fest, bevor Ablagen gelesen werden (duplizierter Tab, Codex-Gegenprüfung 17.12.2026)
  if (z !== Z) { grundAnzeige(); WAHLID = null; WAHLINFO = null; GST_OFFEN = false; NEU_KARTE = true; WEBSEITE = SEITE_DER_KARTE[z] || 'restaurants.html'; }   // Demo-Check 21.10.2026: Ansicht «Website» zeigt die Seite dieser Karte, nicht die zuletzt gewählte
  HIST.length = 0; ZUK.length = 0;
  if (window.cgVersionen) cgVersionen.neu(z);
  /* Codex-Gegenprüfung 17.12.2026: ein offenes Bearbeitungsfenster gehört zum alten Stand. Es wird abgelegt und geschlossen, bevor der neue Stand kommt; fensterWieder()
     setzt es auf dem neuen Stand wieder ein (ein neuer Eintrag kommt dabei an seine Stelle zurück). */
  if (FENSTER_ABLAGE && !$('#fenster').hidden) { fensterSchreiben(); zu(true); }
  Z = z; STAND = r.stand; D = kopie(r.entwurf || r.stand); BASIS = inhalt(D); OFFEN = false; UNDO = []; GESCHRIEBEN = [];
  ERWARTET = r.entwurf_zeit || STAND.veroeffentlicht;   // auch ein Entwurf, der dem Stand gleicht (nach «Rückgängig»), hat seine eigene Zeit
  const ab = ablageHolen(z); if (ab && JSON.stringify({ s: ab.s, c: ab.c }) !== BASIS) { D.seiten = ab.s; D.css = ab.c; OFFEN = true; }   // Eingaben vom letzten Besuch
  if (ab) { if (OFFEN) ablageSchreiben(true); else ablageWeg(z); }   // Codex-Gegenprüfung 17.12.2026: die zurückgeholte Ablage gehört jetzt diesem Tab (oder geht weg, wenn nichts mehr offen ist)
  const kurz = v => typeof v === 'string' || typeof v === 'number' ? `«${String(v).replace(/<[^>]*>/g, '').slice(0, 40)}»` : 'a part of the menu';
  const beideT = ab && ab.beide && ab.beide.length ? ` Changed in both windows: ${ab.beide.slice(0, 3).map(b => `${kurz(b.ihr)} from the other window is now ${kurz(b.mein)}`).join(', ')}${ab.beide.length > 3 ? ` and ${ab.beide.length - 3} more` : ''}. Check this before you save.` : '';
  if (ab && ab.alt && OFFEN) setTimeout(() => sag('Your input is back', 'Not saved yet, marked yellow. The menu was saved in another window meanwhile; what was changed only there stays.' + beideT, [{ t: 'Discard my input', f: async () => { ablageWeg(Z); OFFEN = false; await lade(Z, true); } }], false, beideT ? 60000 : 15000), 400);
  try { const st = vst || await api('status'); LISTE = st.karten; RECHTE = st.rechte; EINST = st.einstellungen; hinweiseZeigen(st); } catch (e) { /* Liste bleibt */ }
  if (SICHT === 'karte') adresse('#' + z);
  alles(); ansichtMerken();
  if (!ohneFenster) fensterWieder();   // nach Publish nicht: das Fenster mit dem Ergebnis steht im Vordergrund, die Ablage kommt beim nächsten Laden (Codex-Gegenprüfung 17.12.2026)
  if (!still && r.entwurf) sag('Draft opened', `Gespeichert ${zeitText(r.entwurf_zeit)}${r.entwurf_wer ? ' von ' + r.entwurf_wer : ''}. Die Änderung wartet auf die Veröffentlichung.`);
}
async function wechsel(z) {
  document.documentElement.classList.remove('wo-rand-auf');   // R07: am Handy schliesst sich der Rand nach der Wahl (oberflaeche.js tut es auch)
  if (z === Z) return SICHT === 'karte' ? undefined : sicht('karte');
  if (SICHT !== 'karte' && !OFFEN) { await KETTE; await lade(z); return sicht('karte'); }
  await KETTE;   // läuft gerade ein Speichern, erst abwarten: dann ist nichts mehr offen
  if (OFFEN) return frage('Not <em>saved.</em>', 'This menu has changes that are not saved yet.', 'Discard and switch', async () => { ablageWeg(Z); await lade(z); if (SICHT !== 'karte') sicht('karte'); });
  await lade(z);
}
/* für reiterwechsel.js (weicher Reiterwechsel): ob etwas ungespeichert ist, der Kartenwechsel als Versprechen, Handy */
/* Menüseite für die Ansicht «Website» vorab laden (reiterwechsel.js): das Gold zeigt den Klick sofort, die Vorschau wechselt, wenn die Seite da ist (höchstens 1,5 s) */
function webVorladen() {
  const f = $('#web-f'), seite = ANSICHT === 'website' ? WEBSEITE : (WEBSEITE || 'restaurants.html'), schl = webKennung(seite);
  if (!f || f.dataset.z === schl) return Promise.resolve();
  f.onload = null; f.dataset.z = schl;
  return new Promise(ok => { const t = setTimeout(ok, 1500); f.addEventListener('load', () => { clearTimeout(t); ok(); }, { once: true }); f.src = `${API}webseite/vorschau?z=${Z}&seite=${seite}&t=${Date.now()}`; });
}
const mitBleib = async f => { BLEIB = true; try { return await f(); } finally { BLEIB = false; } };
window.cgCarte = { nachbau, offen: () => OFFEN, handy: HANDY, sicht: () => SICHT, karte: () => Z, vorladen: karteVorladen, webVorladen,
  ueberVorladen: () => { fotoVorab(null); return ueberDaten().catch(() => null); },
  wechsel: (z, bleib) => bleib ? mitBleib(() => wechsel(z)) : wechsel(z),
  ueber: bleib => { randZu(); return bleib ? mitBleib(() => sicht('ueber')) : sicht('ueber'); },
  versionenVorladen: () => { fotoVorab('kinilaw'); fotoVorabU(bildU(KOPF_VERSIONEN, 1800)); return window.cgVersionen ? cgVersionen.vorladen() : null; },
  versionen: bleib => { randZu(); return bleib ? mitBleib(() => sicht('versionen')) : sicht('versionen'); } };

// ---------------------------------------------------------------- Seite «Versions»
/* Karten & Preise · TIDE — Seite «Versions» (Robert 06.12.2026: «aus den beiden Punkten einen Punkt machen und eine richtige Seite … vorher,
   nachher … die Bilder im Vergleich … Momentum … nur die Ausschnitte, nicht die ganze Seite … bei früheren Versionen … schöner visualisiert mit Bildern.
   So eine kleine Ateliergalerie»). Ersetzt «Before / after» und «Earlier versions» in Seitenleiste, Kopf und Reiterzeile.

   Before and after: der Entwurf gegen die veröffentlichte Fassung, dann jede veröffentlichte Fassung gegen die vorige (verlauf/<karte>/, grundstand). Jede
   Fassung wird beim Veröffentlichen ohnehin aufbewahrt, darum bleibt jede Änderung später sichtbar. Gezeigt wird je Stelle nur der Eintrag, gesetzt wie in der
   PDF (satz.js im Shadow DOM, Zuschnitt wie das Mini-Bild in blatt.js), vorher und nachher nebeneinander. Beim Hereinscrollen zieht eine Goldkante über das
   neue Bild, danach werden die neuen Wörter mit einer Filzrot-Linie unterstrichen (nur transform, bei jedem Eintritt neu).
   Earlier versions: Seite 1 jeder Fassung als Druck im Rahmen an einer Wand; Klick zeigt alle Seiten, «Put in the draft» holt sie zurück.
   FLUESSIG.md: die Seite selbst ist reines HTML und steht sofort; die gesetzten Bilder entstehen danach in Stücken von höchstens 6 ms je Bild. */
(function () {
  const H = document.documentElement;
  const VD = {}, VF = {};          // Daten je Karte: Promise und fertiges Ergebnis
  let VZ = null, LAUF = 0, CSS = null, CSS_T = '';
  const MASS = {};                 // eingepasstes Schriftmass je Fassung und Seite
  const E = 'cubic-bezier(.16,1,.3,1)';

  /* ------------------------------------------------------------ Daten */
  const zeitText = t => {
    const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(t || ''); if (!m) return t || '';
    return `${+m[3]} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1]} ${m[1]}, ${m[4]}:${m[5]}`;
  };
  const tag = t => zeitText(t).replace(/,.*$/, '');
  function laden(z) {
    if (VD[z]) return VD[z];
    VD[z] = (async () => {
      const [k, g, l] = await Promise.all([z === Z && STAND ? null : api('karte?z=' + encodeURIComponent(z)), api('grundstand?z=' + encodeURIComponent(z)).catch(() => null), api('verlauf?z=' + encodeURIComponent(z)).then(x => x.liste).catch(() => [])]);
      const fass = await Promise.all(l.map(x => api('version?z=' + encodeURIComponent(z) + '&datei=' + encodeURIComponent(x.datei)).then(d => Object.assign({}, x, { d })).catch(() => null)));
      const r = { z, stand: k ? k.stand : null, entwurf: k ? k.entwurf : null, grund: g && g.seiten ? g : null, fass: fass.filter(Boolean) };
      await new Promise(ok => stellen((function* () { try { yield* kettePrep(r); } finally { ok(); } })(), false));
      return r;
    })();
    VD[z].then(r => { VF[z] = r; }, () => { delete VD[z]; });
    return VD[z];
  }
  function neu(z) { if (z) { delete VD[z]; delete VF[z]; } else Object.keys(VD).forEach(k => { delete VD[k]; delete VF[k]; }); }
  /* aktuelle Daten: für die offene Karte gelten Stand und Entwurf des Werkzeugs (auch Ungespeichertes) */
  function jetzt(r) {
    const offen = r.z === Z && STAND;
    const stand = offen ? STAND : r.stand, entwurf = offen ? (inhalt(D) !== inhalt(STAND) ? D : null) : r.entwurf;
    return { stand, entwurf };
  }
  /* Gruppen für «Before and after»: neueste zuerst */
  /* Einträge je Fassung einmal lesen (der Entwurf im Werkzeug ändert sich und wird jedes Mal gelesen) */
  const EIN = new WeakMap();
  const einVon = d => { if (d === D) return eintraege(d); let e = EIN.get(d); if (!e) { e = eintraege(d); EIN.set(d, e); } return e; };
  /* veröffentlichte Fassungen, jede gegen die vorige: einmal je Datenstand, in Stücken (FLUESSIG.md) */
  function* kettePrep(r) {
    const { stand } = jetzt(r), aus = [];
    const kette = r.fass.filter(x => x.art === 'stand').sort((a, b) => (a.zeit < b.zeit ? -1 : 1)).map(x => ({ d: x.d, zeit: x.zeit, wer: x.wer }));
    if (stand) kette.push({ d: stand, zeit: stand.veroeffentlicht || '', wer: stand.wer || '' });
    if (r.grund) kette.unshift({ d: r.grund, zeit: '', wer: '', grund: true });
    for (let i = kette.length - 1; i > 0; i--) {
      const a = kette[i - 1], b = kette[i];
      einVon(a.d); yield; einVon(b.d); yield;
      const v = vergleich(a.d, b.d, einVon(a.d), einVon(b.d)); yield;
      if (v.length) aus.push({ art: 'stand', vor: a.d, nach: b.d, v, titel: 'Published', zeit: b.zeit, wer: b.wer, lv: a.grund ? 'Original menu' : zeitText(a.zeit), ln: zeitText(b.zeit) });
    }
    r.kette = aus;
  }
  /* Gruppen für «Before and after»: der Entwurf (jedes Mal neu verglichen), dann die Veröffentlichungen, neueste zuerst */
  function gruppen(r) {
    const { stand, entwurf } = jetzt(r), aus = [];
    if (entwurf && stand) {
      const v = vergleich(stand, entwurf, einVon(stand), einVon(entwurf));
      if (v.length) aus.push({ art: 'entwurf', vor: stand, nach: entwurf, v, titel: 'Draft, not published yet', zeit: r.z === Z ? '' : (entwurf.gespeichert || ''), wer: entwurf.wer || '', lv: 'Published', ln: 'Draft' });
    }
    return aus.concat(r.kette || []);
  }
  /* Drucke an der Wand: die Fassung im Café, frühere Fassungen, verworfene Entwürfe, die Fassung vom Anfang */
  function drucke(r) {
    const { stand } = jetzt(r), aus = [];
    if (stand) aus.push({ d: stand, art: 'jetzt', t: 'On the menu now', zeit: stand.veroeffentlicht || '', wer: stand.wer || '' });
    r.fass.slice().sort((a, b) => (a.zeit < b.zeit ? 1 : -1)).forEach(x => aus.push({ d: x.d, art: x.art, t: x.art === 'verworfen' ? 'Discarded draft' : 'Published', zeit: x.zeit, wer: x.wer, datei: x.datei }));
    if (r.grund) aus.push({ d: r.grund, art: 'grund', t: 'Original menu', zeit: '', wer: '', datei: 'grundstand' });
    return aus;
  }

  /* ------------------------------------------------------------ Satz im Shadow DOM (satz.css mit eigenen Schriftnamen, damit nichts vom Werkzeug abfärbt) */
  const EIGEN = ':host{display:block;position:relative;overflow:hidden;contain:layout paint}'
    + '.vs-w{position:absolute;left:0;top:0;transform-origin:0 0}.blatt{margin:0!important}'
    /* Firefox-Durchgang 10.12.2026: Firefox liess verkleinert (Versions, Grossansicht und kleine Bilder, am Handy) die Linie unter den Rubriken weg
       (.25 mm, verkleinert unter einem Bildpunkt) und rasterte die Punktreihe lückenhaft. Nur in der Vorschau und nur in Firefox: Linie und Punkte
       nie dünner als ein Bildpunkt nach dem Verkleinern (--vs-z setzt der Bau nur beim Verkleinern; Firefox rundet Linien auf ganze Bildpunkte
       ab, darum als Fläche von 1 px / z statt als Rand, damit sich der Satz um keinen Bildpunkt verschiebt); das PDF und die anderen Browser bleiben, wie sie sind. */
    + '@supports (-moz-appearance:none){.vs-w .sb-h{border-bottom-color:transparent;background:linear-gradient(var(--tinte),var(--tinte)) left bottom/100% max(.25mm,calc(1px / var(--vs-z,1000))) no-repeat}'
    + '.vs-w .sb-punkte{height:max(.5mm,calc(1.6px / var(--vs-z,1000)));background:radial-gradient(circle,rgba(22,21,14,.55) 0 max(.14mm,calc(.55px / var(--vs-z,1000))),transparent max(.18mm,calc(.75px / var(--vs-z,1000)))) 0 50%/max(1mm,calc(2.6px / var(--vs-z,1000))) 100% repeat-x}}'
    + '.vs-m{position:relative}.vs-m::after{content:"";position:absolute;left:-.04em;right:-.04em;bottom:-.14em;height:.13em;border-radius:.1em;background:var(--filz);transform:scaleX(0);transform-origin:0 50%}'
    + ':host(.da) .vs-m::after{transform:scaleX(1);transition:transform 1s ' + E + ' calc(1.7s + var(--vs-d,0ms))}'
    + '@media (prefers-reduced-motion:reduce){.vs-m::after{transform:none!important;transition:none!important}}';
  function satzCss() {
    if (CSS) return CSS;
    CSS = fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/satz.css?v=adcdecd075').then(r => r.text()).then(t => {
      const fam = ['Gloock', 'Instrument Sans', 'DM Mono'], ff = [];
      t = t.replace(/@font-face\{[^}]*\}/g, m => { ff.push(m.replace(/url\('\.\.\/fonts\//g, "url('/tide-werkbank/werkzeuge/_werkzeuge/carte/fonts/")); return ''; });
      let fonts = ff.join('');
      fam.forEach(f => { const re = new RegExp("'" + f + "'", 'g'); t = t.replace(re, "'VS " + f + "'"); fonts = fonts.replace(re, "'VS " + f + "'"); });
      if (!document.getElementById('vs-schrift')) { const st = document.createElement('style'); st.id = 'vs-schrift'; st.textContent = fonts; document.head.appendChild(st); }
      CSS_T = t.replace(/:root\{/g, ':host{').replace(/html,body\{[^}]*\}/g, '') + EIGEN;
      return Promise.all(["16px 'VS Gloock'", "16px 'VS Instrument Sans'", "500 16px 'VS Instrument Sans'", "16px 'VS DM Mono'"].map(f => document.fonts.load(f))).catch(() => null);
    });
    return CSS;
  }
  function schatten(host, d, html, extra) {
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS_T}${SATZ.kopfCss(d)}${extra || ''}</style><div class="vs-w">${html}</div>`;
    return root;
  }
  /* ein Eintrag allein, in seinen Behältern (wie blatt.js › mini) */
  function eintragHTML(d, e) {
    let n = e.n; if (n.aus) { n = JSON.parse(JSON.stringify(n)); delete n.aus; }
    let innen = n;
    kette(e.pfad, d).slice().reverse().forEach(k => { innen = { fn: 'el', a: [k.tag, k.at, innen] }; });
    return SATZ.seiten({ art: 'satz', format: d.format, teile: d.teile, seiten: [{ fn: 'seite', a: [d.seiten[e.seite].a[0], innen] }] })[0] || '';
  }
  function umriss(b) {
    const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), B = b.getBoundingClientRect(); let R = null, t;
    while ((t = tw.nextNode())) {
      if (!/\S/.test(t.nodeValue)) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      [].forEach.call(rg.getClientRects(), q => { if (!q.width) return; R = R ? { left: Math.min(R.left, q.left), top: Math.min(R.top, q.top), right: Math.max(R.right, q.right), bottom: Math.max(R.bottom, q.bottom) } : { left: q.left, top: q.top, right: q.right, bottom: q.bottom }; });
    }
    if (!R) R = { left: B.left, top: B.top, right: B.right, bottom: B.bottom };
    /* in eigenen Massen des Blatts (ohne Skalierung): die Karte kann beim Messen noch mit .94 einfliegen, sonst wird der Zuschnitt zu klein und rechts (Preis) abgeschnitten */
    const k = b.offsetWidth ? B.width / b.offsetWidth : 1;
    return { left: (R.left - B.left) / k, top: (R.top - B.top) / k, width: (R.right - R.left) / k, height: (R.bottom - R.top) / k, B: { left: 0, top: 0, width: b.offsetWidth || B.width / k } };
  }
  /* neue Wörter im Bild «nachher» markieren (nur bei geänderten Einträgen) */
  function markiere(root, woerter) {
    const b = root.querySelector('.blatt'); if (!b) return;
    const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), liste = []; let t;
    while ((t = tw.nextNode())) if (/\S/.test(t.nodeValue)) liste.push(t);
    let k = 0;
    liste.forEach(t => {
      const teile = t.nodeValue.split(/(\s+)/); if (!teile.some(w => w.trim() && !woerter.has(w.trim()))) return;
      const f = document.createDocumentFragment();
      teile.forEach(w => { if (w.trim() && !woerter.has(w.trim())) { const s = document.createElement('span'); s.className = 'vs-m'; s.style.setProperty('--vs-d', Math.min(800, 110 * k++) + 'ms'); s.textContent = w; f.appendChild(s); } else f.appendChild(document.createTextNode(w)); });
      t.parentNode.replaceChild(f, t);
    });
  }
  const woerterVon = root => { const b = root && root.querySelector('.blatt'), w = new Set(); if (!b) return w; const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode())) t.nodeValue.split(/\s+/).forEach(x => { if (x) w.add(x); }); return w; };

  /* ------------------------------------------------------------ Bauen in Stücken (höchstens 6 ms je Bild, nie während eines Wechsels) */
  const SCHLANGE = []; let geht = false;
  function stellen(g, bild = true) { SCHLANGE.push({ g, bild }); if (!geht) { geht = true; setTimeout(takt, 0); } }
  function takt() {   // Bilder warten, solange ein Wechsel läuft; Vergleiche laufen auch dann (in Stücken, während die alte Ansicht ausblendet)
    const halt = H.classList.contains('cg-wechsel') || H.classList.contains('auftakt'), t0 = performance.now();
    while (performance.now() - t0 < 5) {
      const i = SCHLANGE.findIndex(x => !halt || !x.bild); if (i < 0) break;
      let r; try { r = SCHLANGE[i].g.next(); } catch (e) { r = { done: true }; }
      if (r.done) SCHLANGE.splice(i, 1);
    }
    if (SCHLANGE.length) requestAnimationFrame(() => setTimeout(takt, 0)); else geht = false;
  }

  /* Paar vorher/nachher: Zuschnitt auf den Text, beide gleich hoch, mittig */
  function* paarBauen(karte, g, x, lauf) {
    yield* [];
    const vor = karte.querySelector('.vs-vor .vs-bild'), nach = karte.querySelector('.vs-nach .vs-bild');
    const teile = [];
    if (vor && x.a) teile.push({ host: vor, d: g.vor, e: x.a });
    if (nach && x.b) teile.push({ host: nach, d: g.nach, e: x.b });
    const CSSX = '.blatt{height:auto!important;min-height:0!important}.blatt .inhalt{flex:none!important;height:auto!important}';
    for (const t of teile) { if (lauf !== LAUF) return; t.root = schatten(t.host, t.d, eintragHTML(t.d, t.e), CSSX); yield; }
    if (x.art === 'anders' && teile.length === 2) { markiere(teile[1].root, woerterVon(teile[0].root)); yield; }
    const PAD = 16, ZIEL = 1.35;
    for (const t of teile) {
      if (lauf !== LAUF) return;
      const b = t.root.querySelector('.blatt'); if (!b) continue;
      b.style.transform = 'none';
      const W = t.host.clientWidth || 300; let R = umriss(b);
      const soll = (W - 2 * PAD) / ZIEL;
      if (R.width > soll + 1) { b.style.setProperty('width', Math.max(120, R.B.width - (R.width - soll)).toFixed(1) + 'px', 'important'); R = umriss(b); }
      t.z = Math.min(ZIEL, (W - 2 * PAD) / R.width); t.R = R; t.W = W; t.b = b;
      yield;
    }
    const hoch = Math.max(70, ...teile.map(t => t.R ? t.R.height * t.z + 2 * PAD : 0));
    teile.forEach(t => {
      if (!t.R) return;
      const tx = (t.W - t.R.width * t.z) / 2 - (t.R.left - t.R.B.left) * t.z, ty = (hoch - t.R.height * t.z) / 2 - (t.R.top - t.R.B.top) * t.z;
      t.root.querySelector('.vs-w').style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${t.z.toFixed(4)})`;
      if (t.z < 1) t.root.querySelector('.vs-w').style.setProperty('--vs-z', t.z.toFixed(4)); else t.root.querySelector('.vs-w').style.removeProperty('--vs-z');
      t.host.style.height = hoch + 'px';
    });
    karte.querySelectorAll('.vs-papier').forEach(p => { p.style.minHeight = hoch + 'px'; });
    karte.classList.add('fertig'); bereit(karte);
  }
  /* ganze Seite als Druck (Wand, Seitenwechsel «Layout», Fenster mit allen Seiten); Schrift wie blatt.js eingepasst, damit nichts überläuft */
  function* druckBauen(host, d, i, schl, lauf) {
    yield* [];
    if (lauf !== LAUF && lauf !== -1) return;
    const sichtbar = (d.seiten || []).map((s, j) => [s, j]).filter(([s]) => !s.aus), nr = sichtbar.findIndex(([, j]) => j === i);
    const html = SATZ.seiten(d, {})[nr < 0 ? 0 : nr] || '';
    const root = schatten(host, d, html); yield;
    const bl = root.querySelector('.blatt'), inh = bl && bl.querySelector('.inhalt'); if (!bl) return;
    if (inh && !bl.dataset.fest) {
      const zuviel = () => { let r = inh.scrollHeight / Math.max(1, inh.clientHeight); bl.querySelectorAll('.sp').forEach(sp => { if (sp.clientHeight && sp.children.length > 1) r = Math.max(r, sp.scrollHeight / sp.clientHeight); }); return r; };
      let s = MASS[schl];
      if (s) bl.style.setProperty('--s', s);
      else {
        s = Math.max(1.4, +(bl.dataset.max || 0)); let zu = null; bl.style.setProperty('--s', s);
        for (let k = 0; k < 8; k++) { const r = zuviel(); yield; if (r <= 1.001) break; zu = s; s = s / r * 0.985; bl.style.setProperty('--s', s); }
        if (zu !== null && zuviel() <= 1.001) { let gut = s; for (let k = 0; k < 5; k++) { const m = (gut + zu) / 2; bl.style.setProperty('--s', m); if (zuviel() <= 1.001) gut = m; else zu = m; yield; } s = gut; bl.style.setProperty('--s', s); }
        MASS[schl] = s;
      }
    }
    const w = bl.offsetWidth, z = (host.clientWidth || 200) / w;
    root.querySelector('.vs-w').style.transform = `scale(${z.toFixed(4)})`;
    if (z < 1) root.querySelector('.vs-w').style.setProperty('--vs-z', z.toFixed(4)); else root.querySelector('.vs-w').style.removeProperty('--vs-z');
    host.classList.add('fertig');
    const k = host.closest('.vs-k'); if (k && [].every.call(k.querySelectorAll('.vs-druck'), x => x.classList.contains('fertig'))) { k.classList.add('fertig'); bereit(k); }
  }

  /* ------------------------------------------------------------ Bewegung: die Goldkante zieht über das neue Bild, wenn die Karte im Bild ist und fertig gebaut */
  const IO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const k = e.target;
    if (e.isIntersecting && e.intersectionRatio >= 0.25) { k.__sicht = true; bereit(k); }
    else if (!e.isIntersecting) { k.__sicht = false; k.classList.remove('da'); k.querySelectorAll('.vs-bild').forEach(b => b.classList.remove('da')); }
  }), { threshold: [0, 0.25] }) : null;
  function bereit(k) {
    if (!(k.__sicht || !IO) || !k.classList.contains('fertig') || k.classList.contains('da')) return;
    k.classList.add('da'); k.querySelectorAll('.vs-bild').forEach(b => b.classList.add('da'));
  }

  /* ------------------------------------------------------------ HTML */
  const ART = { neu: 'New', weg: 'Removed', anders: 'Changed', verschoben: 'Moved', anordnung: 'Layout' };
  const ZEIGE = 4;
  function karteHTML(g, x, gi, xi) {
    const e = x.b || x.a || {}, titel = e.n ? titelVon(e.n, e.art) : (x.punkte ? (x.aus ? 'Dots off' : 'Dots on') : x.art === 'anordnung' ? 'Parts moved on the page' : '');
    const ort = x.art === 'verschoben' && x.a && x.b && x.a.ort !== x.b.ort ? `${x.a.ort} → ${x.b.ort}` : (e.ort || '');
    const T = s => h(String(s || '').replace(/\*\*|__|~/g, ''));
    const kopfK = `<div class="vs-kk"><span class="vs-art vs-art--${x.art}">${ART[x.art]}</span><b data-sprache-nicht>${T(schreibweise(titel))}</b><i class="mono">${h(ort)}</i></div>`;
    if (x.art === 'anordnung') {
      return `<article class="vs-k vs-k--seite" data-g="${gi}" data-x="${xi}">${kopfK.replace('</b>', `</b><span class="vs-kt">${x.punkte ? (x.aus ? 'No dots between name and price' : 'Dots between name and price') : `${x.n} ${x.n === 1 ? 'part' : 'parts'} moved, resized or restyled`}</span>`)}
        <div class="vs-paar"><figure class="vs-a vs-vor"><figcaption class="mono">${h(g.lv)}</figcaption><div class="vs-papier vs-papier--seite"><div class="vs-bild vs-druck" style="aspect-ratio:${(g.vor.format || [210, 297]).join('/')}"></div></div></figure>
        <span class="vs-pfeil" aria-hidden="true">${ic('pfeilr')}</span>
        <figure class="vs-a vs-nach"><figcaption class="mono">${h(g.ln)}</figcaption><div class="vs-papier vs-papier--seite"><div class="vs-bild vs-druck" style="aspect-ratio:${(g.nach.format || [210, 297]).join('/')}"></div><i class="vs-vorhang" aria-hidden="true"></i><i class="vs-kante" aria-hidden="true"></i></div></figure></div></article>`;
    }
    const leer = t => `<div class="vs-leer"><span>${t}</span></div>`;
    return `<article class="vs-k" data-g="${gi}" data-x="${xi}">${kopfK}
      <div class="vs-paar"><figure class="vs-a vs-vor"><figcaption class="mono">${h(g.lv)}</figcaption><div class="vs-papier">${x.a ? '<div class="vs-bild"></div>' + (x.a.n && x.a.n.aus ? '<em class="vs-aus">Hidden</em>' : '') : leer('Not on the menu yet')}</div></figure>
      <span class="vs-pfeil" aria-hidden="true">${ic('pfeilr')}</span>
      <figure class="vs-a vs-nach"><figcaption class="mono">${h(g.ln)}</figcaption><div class="vs-papier">${x.b ? '<div class="vs-bild"></div>' + (x.b.n && x.b.n.aus ? '<em class="vs-aus">Hidden</em>' : '') : leer('Taken off the menu')}<i class="vs-vorhang" aria-hidden="true"></i><i class="vs-kante" aria-hidden="true"></i></div></figure></div></article>`;
  }
  function gruppeHTML(g, gi, r) {
    const n = g.v.length, mehr = n - ZEIGE;
    const knopf = g.art === 'entwurf' && r.z === Z && darfVeroeffentlichen() && !OFFEN ? wk('Publish', 'senden', 'gold', 'data-akt="veroeffentlichen"') : '';
    return `<section class="vs-g p" data-g="${gi}"><div class="vs-gk"><div><div class="mono">${ic(g.art === 'entwurf' ? 'stift' : 'senden', 'mi')}${h(g.titel)}${g.zeit ? ' · ' + h(zeitText(g.zeit)) : ''}${g.wer ? ' · ' + h(werText(g.wer)) : ''}</div>
      <h4>${n} ${n === 1 ? 'place' : 'places'} changed</h4></div>${knopf}</div>
      <div class="vs-karten">${g.v.slice(0, ZEIGE).map((x, xi) => karteHTML(g, x, gi, xi)).join('')}</div>
      ${mehr > 0 ? `<button type="button" class="wk vs-mehr" data-vs-mehr="${gi}">${ic('plus')}<span>Show ${mehr} more ${mehr === 1 ? 'place' : 'places'}</span></button>` : ''}</section>`;
  }
  function wandHTML(r, liste) {
    const n = liste.length;
    return `<div class="vs-wand p" style="--n:${Math.min(n, 5)}"><div class="vs-reihe${n > 5 ? ' viele' : ''}">${liste.map((x, i) => {
      const f = (x.d.format || [210, 297]), seiten = (x.d.seiten || []).filter(s => !s.aus).length;
      return `<figure class="vs-rahmen${x.art === 'jetzt' ? ' vs-rahmen--jetzt' : ''}" data-i="${i}" style="--r:${(f[0] / f[1]).toFixed(4)}"><button type="button" class="vs-druck-k" data-vs-gross="${i}" aria-label="Show all pages of this version">
        <span class="vs-holz${seiten > 1 ? ' mehr' : ''}"><span class="vs-pp"><span class="vs-bild vs-druck" style="aspect-ratio:${f[0]}/${f[1]}"></span></span></span></button>
        <figcaption class="vs-schild"><span class="mono">${h(x.t)}</span><b>${x.zeit ? h(zeitText(x.zeit)) : 'As the tool started with it'}</b><i data-sprache-nicht>${[werText(x.wer), seiten + (seiten === 1 ? ' Seite' : ' Seiten')].filter(Boolean).map(h).join(' · ')}</i>
        ${x.datei ? WO.knopf('Put in the draft', 'pfeil', 'hell', { klein: true, attr: `data-vs-zurueck="${h(x.datei)}"` }) : '<span class="vs-jetzt">' + ic('check', 'ck') + 'Current version' + '</span>'}</figcaption></figure>`;
    }).join('')}</div></div>`;
  }

  /* ------------------------------------------------------------ Seite */
  /* zuerst gezeigt: aus einer Karte diese Karte, sonst die Karte mit Entwurf oder mit der jüngsten Veröffentlichung */
  const ersteWahl = () => { const k = LISTE.find(x => x.entwurf) || LISTE.slice().sort((a, b) => ((b.stand_zeit || '') > (a.stand_zeit || '') ? 1 : -1))[0]; return k ? k.ziel : Z; };
  function wahlHTML() {
    return `<div class="vs-wahl" role="group" aria-label="Menu">${LISTE.map(k => `<button type="button" data-vz="${h(k.ziel)}" aria-pressed="${k.ziel === VZ}">${h(k.name)}</button>`).join('')}</div>`;
  }
  function innenHTML(r) {
    const k = LISTE.find(x => x.ziel === r.z) || {}, gs = gruppen(r), dr = drucke(r);
    r.gs = gs; r.dr = dr;
    return `${stitel('vergleich', 'Before and after', `${h(k.name || '')}: each change, cut out of the printed menu`)}
      ${gs.length ? gs.map((g, gi) => gruppeHTML(g, gi, r)).join('') : `<div class="vs-ohne p"><div class="mono">${ic('vergleich', 'mi')}${h(k.name || '')}</div><h4>No changes yet</h4><p>When this menu is published with a change, the change shows here as it is printed, before and after.</p></div>`}
      ${stitel('verlauf', 'Earlier versions', 'Every published menu is kept')}
      ${wandHTML(r, dr)}
      <p class="vs-fuss">«Put in the draft» brings a version back. PDF and website change only when you publish. The manager can bring versions back.</p>`;
  }
  function seite() {
    const el = $('#versionen'); if (!el) return;
    if (!VZ || !LISTE.some(k => k.ziel === VZ)) VZ = ersteWahl();
    const lauf = ++LAUF;
    if (!el.querySelector('.vs-wahl')) el.innerHTML = wahlHTML() + '<div class="vs-innen"></div>';
    else el.querySelectorAll('.vs-wahl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.vz === VZ));
    const innen = el.querySelector('.vs-innen'), r = VF[VZ];
    if (!r || !CSS_T || (!UEBER_EXTRA && !NAMEN_VERSUCHT)) {
      if (!r) innen.innerHTML = '';
      Promise.all([laden(VZ), satzCss(), UEBER_EXTRA || NAMEN_VERSUCHT ? null : ueberExtra().finally(() => { NAMEN_VERSUCHT = true; })]).then(() => { if (lauf === LAUF && SICHT === 'versionen') seite(); }, e => versionenFehler(innen, lauf, e));
      return;
    }
    innen.innerHTML = innenHTML(r);
    fuellen(innen, r, lauf);
  }
  function versionenFehler(innen, lauf, e) {
    if (!innen || lauf !== LAUF || SICHT !== 'versionen') return;
    if (e.name === 'AbortError') {
      innen.querySelectorAll('.cg-weg').forEach(c => c.classList.remove('cg-weg'));
      return;
    }
    innen.innerHTML = `<div class="vs-ohne p"><h4>Versions cannot be read</h4><p>${h(e.message || '')}</p></div>`;
  }
  function fuellen(innen, r, lauf) {
    innen.querySelectorAll('.vs-k:not(.gebaut)').forEach(k => {
      k.classList.add('gebaut'); if (IO) IO.observe(k);
      const g = r.gs[+k.dataset.g], x = g.v[+k.dataset.x];
      if (x.art === 'anordnung') {
        const p = ersteSeite(g.vor, g.nach);
        const [a, b] = k.querySelectorAll('.vs-druck');
        stellen(druckBauen(a, g.vor, p, 'g' + r.z + (g.vor.veroeffentlicht || 'grund') + p, lauf));
        stellen(druckBauen(b, g.nach, p, 'g' + r.z + (g.nach.veroeffentlicht || g.nach.gespeichert || 'jetzt') + p + inhalt(g.nach).length, lauf));
        k.querySelector('.vs-kk i').textContent = 'Page ' + (p + 1);
      } else stellen(paarBauen(k, g, x, lauf));
    });
    innen.querySelectorAll('.vs-rahmen:not(.gebaut)').forEach(f => {
      f.classList.add('gebaut');
      const x = r.dr[+f.dataset.i];
      stellen(druckBauen(f.querySelector('.vs-druck'), x.d, 0, 'w' + r.z + (x.datei || 'jetzt') + inhalt(x.d).length, lauf));
    });
  }
  function ersteSeite(a, b) { const n = Math.max(a.seiten.length, b.seiten.length); for (let i = 0; i < n; i++) if (JSON.stringify(a.seiten[i]) !== JSON.stringify(b.seiten[i])) return Math.min(i, a.seiten.length - 1, b.seiten.length - 1); return 0; }

  /* alle Seiten einer Fassung im Fenster */
  function gross(x) {
    const f = x.d.format || [210, 297], seiten = (x.d.seiten || []).map((s, j) => [s, j]).filter(([s]) => !s.aus);
    const stand = x.zeit ? `<span>${h(zeitText(x.zeit))}</span>${x.wer ? ` · <span data-sprache-nicht>${h(werText(x.wer))}</span>` : ''}. ` : '<span>The menu as the tool started with it.</span> ';
    fenster(`<h2>${h(x.t)} <em>${x.zeit ? h(tag(x.zeit)) : ''}</em></h2><p class="satz">${stand}<span>${seiten.length} ${seiten.length === 1 ? 'page' : 'pages'}, set as in the PDF.</span></p>
      <div class="vs-gross" style="--n:${seiten.length}">${seiten.map(() => `<div class="vs-gross__s"><span class="vs-bild vs-druck" style="aspect-ratio:${f[0]}/${f[1]}"></span></div>`).join('')}</div>
      <div class="fenster__kn"><button class="kn kn--hell" type="button" data-zu>Close</button>${x.datei ? `<button class="kn" type="button" data-vs-zurueck="${h(x.datei)}">Put in the draft<i>${PF}</i></button>` : ''}</div>`, true);
    const hosts = document.querySelectorAll('#fenster .vs-druck');
    seiten.forEach(([, j], k) => stellen(druckBauen(hosts[k], x.d, j, 'f' + VZ + (x.datei || 'jetzt') + j + inhalt(x.d).length, -1)));
  }
  async function zurueck(datei) {
    const z = VZ;
    zurueckholenMitFrage(z, datei, async () => {
      zu(); neu(z);
      if (z === Z) await lade(Z); else { try { const st = await api('status'); LISTE = st.karten; } catch (e) { /* Liste bleibt */ } }
      if (SICHT === 'versionen') seite();
      /* TIDE (Fehlerjagd 13.12.2026): Kopf, Seitenleiste und Leiste sagen gleich «1 Entwurf wartet», nicht weiter «alle veröffentlicht» */
      if (SICHT !== 'karte') { const s3 = stand3(), st = $('#kopf .wkst .stp'); if (st) st.innerHTML = `<i class="pt ${s3.ok ? 'gr' : 'au'}"></i>${h(s3.t)}`; rand(); leiste(); }
      sag('Version in the draft', 'Check before and after, then publish.');
    });
  }

  /* ------------------------------------------------------------ Ereignisse */
  document.addEventListener('click', ev => {
    const t = ev.target;
    const wahl = t.closest && t.closest('#versionen .vs-wahl button[data-vz]');
    if (wahl) {
      if (wahl.dataset.vz === VZ) return;
      VZ = wahl.dataset.vz; wahl.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === wahl));
      const innen = $('#versionen .vs-innen'); const lauf = ++LAUF;
      if (innen) { [].forEach.call(innen.children, c => c.classList.add('cg-weg')); }
      Promise.all([laden(VZ), satzCss(), new Promise(ok => setTimeout(ok, 170))]).then(() => { if (lauf === LAUF && SICHT === 'versionen') seite(); }, e => versionenFehler(innen, lauf, e));
      return;
    }
    const mehr = t.closest && t.closest('#versionen [data-vs-mehr]');
    if (mehr) {
      const r = VF[VZ], gi = +mehr.dataset.vsMehr, g = r && r.gs[gi]; if (!g) return;
      const box = mehr.parentNode.querySelector('.vs-karten');
      box.insertAdjacentHTML('beforeend', g.v.slice(ZEIGE).map((x, k) => karteHTML(g, x, gi, ZEIGE + k)).join(''));
      mehr.remove(); fuellen($('#versionen .vs-innen'), r, LAUF);
      return;
    }
    const gr = t.closest && t.closest('#versionen [data-vs-gross]');
    if (gr) { const r = VF[VZ]; if (r && r.dr[+gr.dataset.vsGross]) gross(r.dr[+gr.dataset.vsGross]); return; }
    const zb = t.closest && t.closest('[data-vs-zurueck]');
    if (zb && (zb.closest('#versionen') || zb.closest('#fenster'))) { ev.preventDefault(); zurueck(zb.dataset.vsZurueck); }
  });
  let rT = 0, rW = innerWidth;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (Math.abs(innerWidth - rW) < 2 || SICHT !== 'versionen') return; rW = innerWidth; seite(); }, 250); });

  window.cgVersionen = {
    seite,
    vorladen: () => { if (SICHT === 'karte') VZ = Z; else if (!VZ) VZ = ersteWahl(); return Promise.all([laden(VZ), satzCss()]).catch(() => null); },
    neu,
    karte: z => { VZ = z; },
  };
})();

// ---------------------------------------------------------------- Ereignisse
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-akt],[data-z],[data-m],[data-zoom],[data-ansicht],[data-webseite],[data-seite]');
  if (!b || (b.closest('#fenster') && !b.dataset.ansicht) || !D) return;
  if (b.dataset.ansicht) { if (b.closest('#fenster')) zu(); ANSICHT = b.dataset.ansicht; if (SICHT !== 'karte') sicht('karte', true); return website(); }
  if (b.dataset.seite) return seiteZeigen(+b.dataset.seite);
  if (b.dataset.webseite) { WEBSEITE = b.dataset.webseite; return website(); }
  if (b.dataset.z) return wechsel(b.dataset.z);
  if (b.dataset.m === 'frei' && HANDY()) return;
  if (b.dataset.m) { if (OFFEN && b.dataset.m === 'einfach') return frage('Not <em>saved.</em>', 'Save first, then switch?', 'Save', async () => { if (await speichern('Saved in the draft')) { MODUS = 'einfach'; alles(); } }); MODUS = b.dataset.m; return alles(); }
  if (b.dataset.zoom) { ZM[MODUS] = Math.min(2, Math.max(.35, +(ZM[MODUS] + (+b.dataset.zoom) * .1).toFixed(2))); return $('#vf').contentWindow.postMessage({ carte: 'zoom', zoom: ZM[MODUS], eigen: ZM[MODUS] > ZM_STD[MODUS], wahl: MODUS === 'frei' ? WAHLID : null }, location.origin); }
  const a = b.dataset.akt, r = b.closest('.r'), pfad = r ? r.dataset.pfad : '';
  if (b.tagName === 'A' && b.dataset.akt) ev.preventDefault();   // Links mit eigener Handlung (Overview, Short tour, Checks)
  if (a === 'ueber') { randZu(); return sicht('ueber'); }
  if (a === 'sicht') { if (b.closest('.umsch')) { ANSICHT = 'karte'; sicht('karte', true); return website(); } return sicht('karte'); }   // Abnahme 28.11.2026: der Schalter «Menu» der Overview öffnet die Karte, auch wenn zuletzt «Website» gewählt war
  if (a === 'web-sicht') { ANSICHT = 'website'; sicht('karte', true); return website(); }
  if (a === 'neu-sicht') { if (MODUS !== 'einfach') { MODUS = 'einfach'; alles(); } sicht('karte'); return neuGlobal(); }
  if (a === 'spring') { window.cgRuhe = Date.now(); const p2 = b.dataset.pfad, r2 = $(`#liste .r[data-pfad="${p2}"]`); if (r2) { r2.scrollIntoView({ block: 'center', behavior: 'smooth' }); markiere(p2); setTimeout(() => { const rr = r2.getBoundingClientRect(); blitzRechts(p2, rr.top + rr.height / 2); }, 450); } $$('#sekt button').forEach(x => x.classList.toggle('an', x === b)); return; }
  if (a === 'speichern') return OFFEN ? speichern('Saved in the draft') : sag(leiste.gruen ? 'Saved.' : 'Everything is saved.', 'There is no open input right now.');
  if (a === 'veroeffentlichen') return OFFEN || geaendert() ? (OFFEN ? speichern('Saved in the draft').then(ok => ok && !OFFEN && vglFenster()) : vglFenster()) : null;
  if (a === 'vgl') return vglFenster();
  if (a === 'probe') return probe();
  if (a === 'verwerfen') return verwerfen();
  if (a === 'verlauf' || a === 'versionen') { randZu(); return SICHT === 'versionen' ? null : sicht('versionen'); }
  if (a === 'daten') return datenFenster();
  if (a === 'protokoll') return protokollFenster();
  if (a === 'punkte') return punkteUmschalten();
  if (a === 'beispiele-weg') return beispieleWeg();
  if (a === 'protokoll-alle') return protokollAlle();
  if (a === 'gesund') return gesundFenster();
  if (a === 'einst') return einstFenster();
  if (a === 'rundgang') return window.rundgang && window.rundgang();
  if (a === 'neu') return neuGlobal();
  if (a === 'neu-hier') return neuHier(pfad);
  if (a === 'edit') return eintragFenster(pfad);
  if (a === 'waehle') return waehle(pfad);
  if (a === 'kopie') return kopieren(pfad);
  if (a === 'neu-ende') return neuAmEnde(+b.dataset.i);
  if (a === 'rubrik-neu') return rubrikNeu(+b.dataset.i);
  if (a === 'notiz-neu') return notizNeu(+b.dataset.i);
  if (a === 'hoch') return schiebe(pfad, -1);
  if (a === 'runter') return schiebe(pfad, 1);
  if (a === 'weg') return entfernen(pfad);
  if (a === 'aus') { const v = vater(pfad), u = v.arr[v.idx], wird = !u.aus; return tun(() => { if (wird) u.aus = true; else delete u.aus; }, wird ? 'Hidden' : 'Back on the menu', `«${istKnoten(u) ? titelVon(u) : u.text}»`, pfad); }
  const si = +b.dataset.i;
  if (a === 's-aus' && !D.seiten[si].aus && D.seiten.filter(x => !x.aus).length === 1) return sag('The only page stays.', 'Otherwise no page is left on the menu. Hide single items with the eye.');
  if (a === 's-aus') return tun(() => { const s = D.seiten[si]; if (s.aus) delete s.aus; else s.aus = true; }, D.seiten[si].aus ? 'Page back on the menu' : 'Page hidden', 'Page ' + (si + 1));   // Abnahme 28.11.2026: die beiden Meldungen waren vertauscht (der Text wird vor dem Umschalten gelesen)
  if (a === 's-hoch' || a === 's-runter') { const j = si + (a === 's-hoch' ? -1 : 1); if (j < 0 || j >= D.seiten.length) return sag(D.seiten.length === 1 ? 'This is the only page.' : j < 0 ? 'This page is already the first.' : 'This page is already the last.', 'Pages move within this menu.'); return tun(() => { [D.seiten[si], D.seiten[j]] = [D.seiten[j], D.seiten[si]]; }, 'Page moved', `Page ${si + 1} is now page ${j + 1}`); }   /* Wege-Prüfung 06.12.2026: am Anfang oder Ende tat der Knopf nichts und sagte nichts; jetzt eine Meldung wie bei den Rubriken */
});
document.addEventListener('keydown', ev => {
  if (/^[1-8]$/.test(ev.key) && !ev.metaKey && !ev.ctrlKey && !ev.altKey && $('#fenster').hidden && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && !(document.activeElement || {}).isContentEditable) {
    const t = $(`#rand [data-taste="${ev.key}"]`); if (t && t.tagName === 'A') { ev.preventDefault(); t.click(); } return;
  }
  if (ev.key === 'Escape' && document.documentElement.classList.contains('wo-rand-auf')) return randZu();
  if (ev.key === 'Escape' && !$('#fenster').hidden && $('#fenster [data-zu]')) zu();
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 's') {
    ev.preventDefault();
    if (!$('#fenster').hidden) { $('#fenster #f-ok')?.click(); return; }
    if (OFFEN) speichern('Saved in the draft');
  }
  const sw = ev.target.closest && ev.target.closest('.schalter[data-akt]'); if (sw && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); sw.click(); }
});
document.addEventListener('click', ev => {   // Handy: Seitenleiste als Schublade
  const b = ev.target.closest('.wo-kopf__ber');
  if (b) { const auf = document.documentElement.classList.toggle('wo-rand-auf'); b.setAttribute('aria-expanded', auf); return; }
  if (document.documentElement.classList.contains('wo-rand-auf') && !ev.target.closest('#rand')) randZu();
});
window.addEventListener('hashchange', () => {
  const hash = location.hash;
  let z = hash.slice(1);
  if (z === 'prices' && LISTE.length) {
    z = LISTE[0].ziel;
    if (MODUS !== 'einfach' && !OFFEN) { MODUS = 'einfach'; alles(); }
    if (z === Z && SICHT !== 'karte') return sicht('karte');
    if (z === Z) return history.replaceState(history.state, '', '#' + z);
  }
  if (z === 'uebersicht' && SICHT !== 'ueber') sicht('ueber');
  else if (z === 'versionen' && SICHT !== 'versionen') sicht('versionen');
  else if (LISTE.some(k => k.ziel === z) && (z !== Z || SICHT !== 'karte')) {
    wechsel(z).catch(e => {
      if (e.name !== 'AbortError' && location.hash === hash) fehlerSagen('Menu cannot be opened', e);
    });
  }
});
$('#liste').addEventListener('dblclick', ev => { const t = ev.target.closest('.r__t'); const r = t && t.closest('.r'); if (r && r.dataset.pfad && !/\.titel$/.test(r.dataset.pfad)) eintragFenster(r.dataset.pfad); });
/* Verlassen: keine Frage mehr (Oberchat 06.12.2026, siehe ABLAGE oben). Aus dem Zwischenspeicher des Browsers zurück: frisch am Anfang laden. */
/* gemeinsam-R3-N03 (08.12.2026): erst nach zwei Bildern neu laden. Sofort im pageshow hatte Chrome von der zurückgeholten Seite noch kein Bild und spielte keinen Übergang;
   dann stand die neue Seite mit leerer dunkler Fläche (61 -> 31 -> 62). So hält die Schicht das alte Bild, bis die neue Seite bereit ist (wechsel.js, gleiche Seite ersetzt). */
window.addEventListener('pageshow', ev => { if (ev.persisted) requestAnimationFrame(() => requestAnimationFrame(() => location.replace(location.pathname + location.search))); });
/* Weggehen in ein anderes Werkzeug: den Wechsel über Seitenleiste, Kacheln und Tasten macht die gemeinsame Schicht am Tor (/tide-werkbank/werkzeuge/_schicht/wechsel.js, Oberchat 06.12.2026).
   Hier bleibt gehen() für «Back to …». */
function gehen(ziel) {
  try { const u = new URL(ziel, location.href); if (/\/_werkzeuge\/(?!carte\/)[^/]+\//.test(u.pathname)) { u.searchParams.set('von', 'carte'); ziel = u.href; try { (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem('catgun-von', 'carte'); } catch (e) { /* ohne Speicher */ } } } catch (e) { /* Adresse bleibt */ }
  /* Oberchat 05.12.2026 («kein Schwarz, kein Dunkel»): kein eigenes Ausblenden mehr. Über das Tor zeigt der Browser den Seitenübergang (uebergang.css), sonst
     wechselt die Seite sofort; Hintergrund und Leiste stehen in der neuen Seite schon im ersten Bild. */
  ablageSchreiben(); location.href = ziel;
}

// ---------------------------------------------------------------- Start
let LANGSAM_T = 0;
(async () => {
  /* Langsame oder belegte Leitung (Robert 18.10.2026 23:54): der Start wird still bis zu dreimal versucht, erst danach steht die Meldung */
  for (let versuch = 0; ; versuch++) {
  try {
    /* carte-F80 (Robert 11.12.2026, online hakelig): Startdaten, Status und die erste Karte gleichzeitig holen statt nacheinander */
    const prP = fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/probedaten.json', { cache: 'no-store' }).then(async pr => pr.ok && (await pr.json()).an === true).catch(() => false);
    const zP = fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/satz/zeichen.json', { cache: versuch ? 'reload' : 'no-store' }).then(r => r.json());
    const fP = fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/bilder/fotos.json', { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
    const stP = api('status'); stP.catch(() => {});
    const h0 = location.hash.slice(1), vorZ = ['kinilaw', 'marisma', 'arve'].includes(h0) ? h0 : 'kinilaw';
    const kP = api('karte?z=' + encodeURIComponent(vorZ)); kP.catch(() => {});
    zP.catch(() => {});
    PROBE = await prP;
    const z0 = await zP;
    SATZ.zeichen(z0); SATZ_ZEICHEN = z0;
    FOTO = await fP;   // Fotos je Karte (einlesen.py)
    /* carte-F44: antwortet der Server beim Start nicht in drei Sekunden, steht ein Satz da, statt leerer Tafeln ohne Hinweis */
    clearTimeout(LANGSAM_T); LANGSAM_T = setTimeout(() => sag(NAME + ' is still loading', 'The server is answering slowly. Please wait a moment.', [], false, 30000), 3000);
    const st0 = await stP; clearTimeout(LANGSAM_T); [...document.querySelectorAll('#meldung .quit')].forEach(x => { if (/still loading/.test(x.textContent)) x.remove(); });
    LISTE = st0.karten; RECHTE = st0.rechte; EINST = st0.einstellungen; hinweiseZeigen(st0);
    try { rand(); } catch (e) { /* Seitenleiste kommt mit lade() */ }   // Oberchat 05.12.2026: Seitenleiste sofort da, vor der Karte
    /* Ohne Karte in der Adresse öffnet die Übersicht (Overview, wie im Entwurf); #kinilaw, #marisma, #arve öffnen die Karte */
    /* Control panel, Kachel «Change a price» (28.11.2026): #prices öffnet die zuletzt bearbeitete Karte (sonst Drinks) mit den Preisen zum Ändern, im Modus Simple */
    const preise = location.hash === '#prices';
    if (preise) MODUS = 'einfach';
    /* Robert 05.12.2026: «dann bin ich wieder ganz am Anfang … es verstellt sich immer wieder alles zurück». Nichts von der Ansicht wird gemerkt (vorher: zuletzt
       offene Karte in localStorage). Kommt man mit dem Zurück-Knopf wieder (Adresse mit #kitchen aus dem Verlauf), beginnt Menus trotzdem am Anfang (Overview). */
    const nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null, zurueck = !!nav && nav.type === 'back_forward';
    let z = zurueck ? '' : location.hash.slice(1); const direkt = !zurueck && (preise || LISTE.some(k => k.ziel === z));
    if (preise) z = LISTE[0].ziel;
    if (!LISTE.some(k => k.ziel === z)) z = LISTE[0].ziel;
    const vs = !zurueck && location.hash === '#versionen';
    SICHT = direkt ? 'karte' : vs ? 'versionen' : 'ueber'; sichtFlags();
    if (z === vorZ) { VORAB[z] = Promise.all([kP, st0]); VORAB[z].t = Date.now(); }   // carte-F80
    await lade(z);
    if (vs) { history.replaceState(history.state, '', '#versionen'); if (window.cgVersionen) cgVersionen.seite(); }
    if (SICHT === 'ueber') { history.replaceState(history.state, '', '#uebersicht'); ueberDaten().then(() => { if (SICHT === 'ueber') { ueberblick(true); ueberAuftritt(); } }); }
    api('gesund').then(g => { STATUS_ROT = !g.ok; rand(); }).catch(() => { STATUS_ROT = true; rand(); });
    wegePruefen();
    VERLAUF_AN = true;   // carte-F73: ab jetzt legt jeder Wechsel der Ansicht einen Eintrag im Verlauf an
    break;
  } catch (e) {
    if (versuch < 2) { await new Promise(z => setTimeout(z, versuch ? 3000 : 1200)); continue; }
    clearTimeout(LANGSAM_T);
    document.body.innerHTML = `<div data-ts-tuer style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#16150e;color:#f6efe5;font-family:system-ui,sans-serif;text-align:center"><div><p style="font-size:1.4rem;margin:0 0 10px">${h(NAME)} does not start.</p><p style="margin:0 0 22px;color:rgba(246,239,229,.7)">${h(e.message)}</p><a href="/tide-werkbank/werkzeuge/_werkzeuge/carte/pruefung.html" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#f6efe5;color:#16150e;text-decoration:none">Open check</a></div></div>`;
    if (window.carteMerk) window.carteMerk('Start: ' + e.message);
    /* carte-F30: der Startfehler geht auch an den Fehler-Kanal (Mail an Robert), auch ohne Server (GitHub Pages); carteMerk schreibt nur an api/fehler */
    try { if (window.TS_SICHER && TS_SICHER.melden) TS_SICHER.melden(NAME + ' does not start: ' + String(e && e.message || e).slice(0, 300)); } catch (e2) { /* nie aufhalten */ }
    break;
  }
  }
})();
})();
