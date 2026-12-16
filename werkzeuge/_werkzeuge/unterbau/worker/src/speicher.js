/* Unterbau · Speicher des Hauses (ein Durable Object mit SQLite, kostenloser Plan von Cloudflare, ohne hinterlegte Karte).
   Vorlage: Culinarium Hannover, _Werkzeuge/unterbau/speicher.py («die einzige Stelle, die Daten der Werkzeuge liest und schreibt»).

   Was hier liegt (alles in einer Datenbank je Haus, stark gleichzeitig: jeder Aufruf sieht den letzten Stand, kein «gleich wieder alt» wie bei KV):
     eintrag   Werte der Werkzeuge unter einem Namen («carte:k:…», «sticker:entwurf», «speicher:<werkzeug>:live»), je Name ein Etag (Zahl)
     datei     Dateien unter ihrem Weg (Fotos, PDFs, Stände wie chat/antworten.json, Seiten der Website), je Weg ein Etag
     inhalt    der eigentliche Inhalt, abgelegt nach Prüfsumme: Gleiches liegt nur einmal da, ein unveränderter Inhalt wird nie neu geschrieben
     verlauf   jede Änderung mit dem Inhalt davor: jeder frühere Stand eines Namens oder Wegs lässt sich zurückholen
     webstand  jede Veröffentlichung der Website (Karte Weg → Prüfsumme), zurückholbar
     sitzung, zaehler   Anmeldung, Sperre nach Fehlversuchen, Grenzen je Absender

   Regeln wie in speicher.py:
     · Konflikt statt Überschreiben: wer schreibt, nennt den Etag, den er zuletzt gelesen hat. Weicht er ab, wird NICHTS geschrieben (409).
     · Alles einer Anfrage in einem Zug (transactionSync): ganz oder gar nicht.
     · Zurückholen legt den alten Inhalt als neuen Stand an (neuer Etag), der Verlauf bleibt.
*/
import { DurableObject } from 'cloudflare:workers';

const TEIL = 1_000_000;          // Bytes je Zeile (SQLite im Durable Object: höchstens 2 MB je Zeile)
const VERLAUF_JE_NAME = 100;     // so viele frühere Stände je Name/Weg bleiben
const WEBSTAENDE = 200;
/* gemeinsam-F42: Obergrenze für alles im Speicher (SQLite im Durable Object, kostenloser Plan: 5 GB je Konto). Über der Grenze nimmt der Speicher keine
   neuen Dateien mehr an (Antwort 507); Einträge, Löschen und Zurückholen gehen weiter. Mit SPEICHER_GRENZE_MB in wrangler.toml änderbar. */
const SPEICHER_GRENZE = 4000 * 1e6;
const FASSUNGEN_JE_WERKZEUG = 100;  // so viele frühere Fassungen je Werkzeug (Speicher der Vorlage)          // so viele Veröffentlichungen der Website bleiben zurückholbar
const enc = new TextEncoder(), dec = new TextDecoder();

export async function pruefsumme(daten) {
  const roh = typeof daten === 'string' ? enc.encode(daten) : daten;
  const d = await crypto.subtle.digest('SHA-256', roh);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
function sortiert(x) {
  if (Array.isArray(x)) return x.map(sortiert);
  if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = sortiert(x[k]); return o; }
  return x;
}
/* Kennung eines Stands wie speicher.py kennung(): sha256 der Daten mit sortierten Schlüsseln, 16 Zeichen */
export async function kennung(daten) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(sortiert(daten))));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
const jetzt = () => new Date().toISOString().slice(0, 19);
const fassungsZeit = () => jetzt().replace(/[-:]/g, '').replace('T', '-');

const EINSTELLUNGEN = ['passwort-hash'];

/* Konflikt über die Grenze des Durable Object: dort kommt nur die Meldung an, nicht die Klasse. Darum trägt jede Meldung die Marke
   «KONFLIKT · » vorn; istKonflikt() erkennt sie auf beiden Seiten, konfliktText() gibt den Satz ohne Marke (für Werkzeug-Module, wege/LIES.md). */
export const KONFLIKT_MARKE = 'KONFLIKT · ';
export class Konflikt extends Error { constructor(m) { super(KONFLIKT_MARKE + m); this.name = 'Konflikt'; } }
export const istKonflikt = e => !!e && (e instanceof Konflikt || String(e.message || '').includes(KONFLIKT_MARKE));
export const konfliktText = e => String(e && e.message || '').split(KONFLIKT_MARKE).pop();

const UMZUG_T = ['inhalt', 'teil', 'eintrag', 'datei', 'verlauf', 'webstand', 'sitzung', 'zaehler', 'einstellung', 'besucher', 'aufruf'];
export class Haus extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => { this.anlegen(); });
  }

  anlegen() {
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS inhalt (hash TEXT PRIMARY KEY, art TEXT, groesse INTEGER, teile INTEGER, zeit TEXT);
      CREATE TABLE IF NOT EXISTS teil (hash TEXT, nr INTEGER, daten BLOB, PRIMARY KEY (hash, nr));
      CREATE TABLE IF NOT EXISTS eintrag (name TEXT PRIMARY KEY, hash TEXT, etag INTEGER, zeit TEXT, wer TEXT);
      CREATE TABLE IF NOT EXISTS datei (pfad TEXT PRIMARY KEY, hash TEXT, art TEXT, groesse INTEGER, etag INTEGER, zeit TEXT, wer TEXT, website INTEGER);
      CREATE TABLE IF NOT EXISTS verlauf (nr INTEGER PRIMARY KEY AUTOINCREMENT, zeit TEXT, wer TEXT, werkzeug TEXT, weg TEXT, art TEXT, name TEXT, hash_vorher TEXT, hash_nachher TEXT, etag INTEGER);
      CREATE INDEX IF NOT EXISTS verlauf_name ON verlauf (name, nr);
      CREATE TABLE IF NOT EXISTS webstand (nr INTEGER PRIMARY KEY AUTOINCREMENT, zeit TEXT, wer TEXT, werkzeug TEXT, notiz TEXT, karte TEXT, geaendert TEXT, ziel TEXT);
      CREATE TABLE IF NOT EXISTS sitzung (token TEXT PRIMARY KEY, wer TEXT, ablauf INTEGER);
      CREATE TABLE IF NOT EXISTS zaehler (name TEXT PRIMARY KEY, anzahl INTEGER, bis INTEGER);
      CREATE TABLE IF NOT EXISTS einstellung (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS besucher (nr INTEGER PRIMARY KEY AUTOINCREMENT, tag TEXT, kz TEXT, l TEXT, o TEXT, r TEXT, g TEXT, h TEXT, UNIQUE (tag, kz));
      CREATE TABLE IF NOT EXISTS aufruf (nr INTEGER PRIMARY KEY AUTOINCREMENT, tag TEXT, kz TEXT, pv TEXT, z TEXT, s TEXT, sp TEXT, sek INTEGER, e TEXT, UNIQUE (tag, kz, pv));
      CREATE INDEX IF NOT EXISTS aufruf_tag ON aufruf (tag);
    `);
  }

  // ------------------------------------------------------------------ Inhalt (nach Prüfsumme, in Teilen zu 1 MB)
  inhaltAblegen(hash, roh, art) {
    if (this.sql.exec('SELECT 1 FROM inhalt WHERE hash = ?', hash).toArray().length) return false;   // liegt schon da: nichts schreiben
    const teile = Math.max(1, Math.ceil(roh.byteLength / TEIL));
    for (let i = 0; i < teile; i++) this.sql.exec('INSERT INTO teil (hash, nr, daten) VALUES (?, ?, ?)', hash, i, roh.slice(i * TEIL, (i + 1) * TEIL));
    this.sql.exec('INSERT INTO inhalt (hash, art, groesse, teile, zeit) VALUES (?, ?, ?, ?, ?)', hash, art || '', roh.byteLength, teile, jetzt());
    return true;
  }
  inhaltLesen(hash) {
    if (!hash) return null;
    const zeilen = this.sql.exec('SELECT daten FROM teil WHERE hash = ? ORDER BY nr', hash).toArray();
    if (!zeilen.length) return null;
    if (zeilen.length === 1) return new Uint8Array(zeilen[0].daten);
    const n = zeilen.reduce((s, z) => s + z.daten.byteLength, 0), aus = new Uint8Array(n);
    let o = 0; for (const z of zeilen) { aus.set(new Uint8Array(z.daten), o); o += z.daten.byteLength; }
    return aus;
  }
  textLesen(hash) { const r = this.inhaltLesen(hash); return r == null ? null : dec.decode(r); }

  // ------------------------------------------------------------------ Zustand für weg.js (alle Einträge, Liste der Dateien)
  /* Antwort als fertiger JSON-Text: die Werte gehen roh hinein (kein Lesen und neu Schreiben, spart Rechenzeit im kostenlosen Plan) */
  zustand() {
    const teile = [];
    for (const z of this.sql.exec('SELECT name, hash, etag FROM eintrag ORDER BY name')) {
      const t = this.textLesen(z.hash);
      if (t != null) teile.push(JSON.stringify(z.name) + ':{"etag":' + z.etag + ',"wert":' + t + '}');
    }
    const dateien = {};
    for (const d of this.sql.exec('SELECT pfad, hash, art, groesse, etag, website FROM datei')) dateien[d.pfad] = { etag: d.etag, hash: d.hash, art: d.art, groesse: d.groesse, website: !!d.website };
    const w = this.sql.exec('SELECT MAX(nr) AS nr FROM webstand').one().nr || 0;
    return '{"eintraege":{' + teile.join(',') + '},"dateien":' + JSON.stringify(dateien) + ',"webstand":' + w + '}';
  }

  eintrag(name) {
    const z = this.sql.exec('SELECT hash, etag, zeit FROM eintrag WHERE name = ?', name).toArray()[0];
    return z ? { wert: this.textLesen(z.hash), etag: z.etag, zeit: z.zeit } : null;
  }
  datei(pfad) {
    const d = this.sql.exec('SELECT hash, art, groesse, etag, website, zeit FROM datei WHERE pfad = ?', pfad).toArray()[0];
    if (!d) return null;
    const roh = this.inhaltLesen(d.hash);
    return roh == null ? null : { hash: d.hash, art: d.art, groesse: d.groesse, etag: d.etag, website: !!d.website, zeit: d.zeit, daten: roh };
  }
  /* Nur die Liste: ob ein Weg überlagert ist (für die Auslieferung, ohne den Inhalt zu lesen) */
  /* unterbau-F90 (Robert 10.12.2026): alle abgelegten Pfade in einer Antwort, damit der Worker nicht für jede gebaute Datei einzeln fragt
     (online war das Gratis-Kontingent der Durable Objects nach einem Prüftag aufgebraucht, alle Werkzeugseiten 500) */
  /* unterbau-F92 (Robert 11.12.2026, online hakelig): Umzug des Speichers in die Region aus HAUS_ORT (TIDE: weur, nahe Hamburg). Tabellen seitenweise lesen und schreiben. */
  umzugTabellen() { return UMZUG_T.map(t => [t, this.sql.exec('SELECT COUNT(*) AS n FROM ' + t).one().n]); }
  umzugLesen(t, ab, n) { if (!UMZUG_T.includes(t)) throw new Error('Tabelle'); return this.sql.exec(`SELECT rowid AS _r, * FROM ${t} WHERE rowid > ? ORDER BY rowid LIMIT ?`, ab, n).toArray(); }
  umzugSchreiben(t, zeilen) {
    if (!UMZUG_T.includes(t)) throw new Error('Tabelle');
    for (const z of zeilen) { const k = Object.keys(z).filter(x => x !== '_r'); this.sql.exec(`INSERT OR REPLACE INTO ${t} (${k.join(',')}) VALUES (${k.map(() => '?').join(',')})`, ...k.map(x => z[x])); }
    return zeilen.length;
  }
  dateiListe() { const l = {}; for (const d of this.sql.exec('SELECT pfad, website FROM datei')) l[d.pfad] = d.website ? 1 : 0; return l; }
  dateiKopf(pfad) {
    return this.sql.exec('SELECT hash, art, groesse, etag, website FROM datei WHERE pfad = ?', pfad).toArray()[0] || null;
  }

  // ------------------------------------------------------------------ Schreiben: alles einer Anfrage in einem Zug
  /* plan = { wer, werkzeug, weg, notiz,
               eintraege: [{ name, wert: <JSON-Text> | null (= löschen), erwartet: <etag> }],
               dateien:   [{ pfad, art, teil: <Index in roh>, erwartet, website: bool }],
               weg_dateien: [{ pfad, erwartet }] }
     roh = [ArrayBuffer …]
     Antwort: { ok: true, etags: {name: n}, dateien: {pfad: n}, webstand: nr|null, geaendert_website: [pfad] } oder { ok: false, konflikt: [namen] } */
  async schreiben(plan, roh = []) {
    const eintraege = plan.eintraege || [], dateien = plan.dateien || [], weg = plan.weg_dateien || [];
    // Prüfsummen vorher (asynchron), dann alles in einem Zug
    const hE = await Promise.all(eintraege.map(e => e.wert == null ? null : pruefsumme(e.wert)));
    const hD = await Promise.all(dateien.map(d => pruefsumme(new Uint8Array(roh[d.teil]))));
    const zeit = jetzt(), wer = plan.wer || '', werkzeug = plan.werkzeug || '', wegName = plan.weg || '';
    const neuBytes = dateien.reduce((n, d, i) => n + (this.sql.exec('SELECT 1 FROM inhalt WHERE hash = ?', hD[i]).toArray().length ? 0 : roh[d.teil].byteLength), 0);
    if (neuBytes > 0) {
      const grenze = Number(this.env && this.env.SPEICHER_GRENZE_MB) > 0 ? Number(this.env.SPEICHER_GRENZE_MB) * 1e6 : SPEICHER_GRENZE;
      const belegt = this.sql.exec('SELECT COALESCE(SUM(groesse), 0) AS b FROM inhalt').one().b;
      if (belegt + neuBytes > grenze) return { ok: false, voll: true, belegt, grenze };
    }
    return this.ctx.storage.transactionSync(() => {
      const konflikt = [];
      const etagE = n => (this.sql.exec('SELECT etag FROM eintrag WHERE name = ?', n).toArray()[0] || { etag: 0 }).etag;
      const etagD = p => (this.sql.exec('SELECT etag FROM datei WHERE pfad = ?', p).toArray()[0] || { etag: 0 }).etag;
      for (const e of eintraege) if (e.erwartet !== undefined && e.erwartet !== null && e.erwartet !== etagE(e.name)) konflikt.push(e.name);
      for (const d of dateien) if (d.erwartet !== undefined && d.erwartet !== null && d.erwartet !== etagD(d.pfad)) konflikt.push(d.pfad);
      for (const d of weg) if (d.erwartet !== undefined && d.erwartet !== null && d.erwartet !== etagD(d.pfad)) konflikt.push(d.pfad);
      if (konflikt.length) return { ok: false, konflikt };

      const aus = { ok: true, etags: {}, dateien: {}, webstand: null, geaendert_website: [] };
      const vermerk = (art, name, vorher, nachher, etag) => this.sql.exec(
        'INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        zeit, wer, werkzeug, wegName, art, name, vorher, nachher, etag);

      eintraege.forEach((e, i) => {
        const alt = this.sql.exec('SELECT hash, etag FROM eintrag WHERE name = ?', e.name).toArray()[0];
        if (e.wert == null) {
          if (!alt) { aus.etags[e.name] = 0; return; }
          this.sql.exec('DELETE FROM eintrag WHERE name = ?', e.name);
          vermerk('eintrag', e.name, alt.hash, null, alt.etag + 1);
          aus.etags[e.name] = 0; return;
        }
        if (alt && alt.hash === hE[i]) { aus.etags[e.name] = alt.etag; return; }   // unverändert: nichts schreiben
        this.inhaltAblegen(hE[i], enc.encode(e.wert), 'application/json');
        const etag = (alt ? alt.etag : 0) + 1;
        this.sql.exec('INSERT OR REPLACE INTO eintrag (name, hash, etag, zeit, wer) VALUES (?, ?, ?, ?, ?)', e.name, hE[i], etag, zeit, wer);
        vermerk('eintrag', e.name, alt ? alt.hash : null, hE[i], etag);
        aus.etags[e.name] = etag;
      });

      dateien.forEach((d, i) => {
        const alt = this.sql.exec('SELECT hash, etag FROM datei WHERE pfad = ?', d.pfad).toArray()[0];
        if (alt && alt.hash === hD[i]) { aus.dateien[d.pfad] = alt.etag; return; }   // gleiche Datei: nichts schreiben
        this.inhaltAblegen(hD[i], new Uint8Array(roh[d.teil]), d.art);
        const etag = (alt ? alt.etag : 0) + 1;
        this.sql.exec('INSERT OR REPLACE INTO datei (pfad, hash, art, groesse, etag, zeit, wer, website) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          d.pfad, hD[i], d.art || '', roh[d.teil].byteLength, etag, zeit, wer, d.website ? 1 : 0);
        vermerk('datei', d.pfad, alt ? alt.hash : null, hD[i], etag);
        aus.dateien[d.pfad] = etag;
        if (d.website) aus.geaendert_website.push(d.pfad);
      });

      for (const d of weg) {
        const alt = this.sql.exec('SELECT hash, etag, website FROM datei WHERE pfad = ?', d.pfad).toArray()[0];
        if (!alt) { aus.dateien[d.pfad] = 0; continue; }
        this.sql.exec('DELETE FROM datei WHERE pfad = ?', d.pfad);
        vermerk('datei', d.pfad, alt.hash, null, alt.etag + 1);
        aus.dateien[d.pfad] = 0;
        if (alt.website) aus.geaendert_website.push(d.pfad);
      }

      if (aus.geaendert_website.length) aus.webstand = this.webstandAnlegen(zeit, wer, werkzeug, plan.notiz || '', aus.geaendert_website);
      this.aufraeumen();
      return aus;
    });
  }

  // ------------------------------------------------------------------ Website: Stände (Karte Weg → Prüfsumme der überlagerten Dateien)
  webKarte() {
    const k = {};
    for (const d of this.sql.exec('SELECT pfad, hash, art FROM datei WHERE website = 1 ORDER BY pfad')) k[d.pfad] = { hash: d.hash, art: d.art };
    return k;
  }
  webstandAnlegen(zeit, wer, werkzeug, notiz, geaendert) {
    this.sql.exec('INSERT INTO webstand (zeit, wer, werkzeug, notiz, karte, geaendert, ziel) VALUES (?, ?, ?, ?, ?, ?, ?)',
      zeit, wer, werkzeug, notiz, JSON.stringify(this.webKarte()), JSON.stringify(geaendert), '');
    return this.sql.exec('SELECT MAX(nr) AS nr FROM webstand').one().nr;
  }
  webstandZiel(nr, ziel) { this.sql.exec('UPDATE webstand SET ziel = ? WHERE nr = ?', ziel, nr); }
  webstaende(n = 50) {
    return this.sql.exec('SELECT nr, zeit, wer, werkzeug, notiz, geaendert, ziel FROM webstand ORDER BY nr DESC LIMIT ?', n).toArray()
      .map(s => ({ ...s, geaendert: JSON.parse(s.geaendert || '[]') }));
  }
  webstand(nr) {
    const s = this.sql.exec('SELECT * FROM webstand WHERE nr = ?', nr).toArray()[0];
    return s ? { ...s, karte: JSON.parse(s.karte || '{}'), geaendert: JSON.parse(s.geaendert || '[]') } : null;
  }
  /* Zurückholen: die Website zeigt wieder genau die Dateien des Stands nr. Nur Abweichendes wird geändert; es entsteht ein neuer Stand. */
  webZurueck(nr, wer) {
    const s = nr === 0 ? { karte: {} } : this.webstand(nr);   // 0 = die gebaute Website ohne veröffentlichte Änderungen
    if (!s) return { ok: false, fehler: 'STAND · This version does not exist.', stichwort: 'unbekannt' };
    const zeit = jetzt();
    return this.ctx.storage.transactionSync(() => {
      const jetztK = this.webKarte(), geaendert = [];
      for (const pfad of Object.keys(jetztK)) if (!s.karte[pfad]) {
        const alt = this.sql.exec('SELECT hash, etag FROM datei WHERE pfad = ?', pfad).one();
        this.sql.exec('DELETE FROM datei WHERE pfad = ?', pfad);
        this.sql.exec('INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', zeit, wer, 'unterbau', 'website/zurueckholen', 'datei', pfad, alt.hash, null, alt.etag + 1);
        geaendert.push(pfad);
      }
      for (const [pfad, v] of Object.entries(s.karte)) {
        if (jetztK[pfad] && jetztK[pfad].hash === v.hash) continue;
        const da = this.sql.exec('SELECT groesse FROM inhalt WHERE hash = ?', v.hash).toArray()[0];
        if (!da) continue;   // Inhalt fehlt (darf nicht vorkommen: aufraeumen() behält alles, worauf ein Stand zeigt)
        const alt = this.sql.exec('SELECT hash, etag FROM datei WHERE pfad = ?', pfad).toArray()[0];
        const etag = (alt ? alt.etag : 0) + 1;
        this.sql.exec('INSERT OR REPLACE INTO datei (pfad, hash, art, groesse, etag, zeit, wer, website) VALUES (?, ?, ?, ?, ?, ?, ?, 1)', pfad, v.hash, v.art || '', da.groesse, etag, zeit, wer);
        this.sql.exec('INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', zeit, wer, 'unterbau', 'website/zurueckholen', 'datei', pfad, alt ? alt.hash : null, v.hash, etag);
        geaendert.push(pfad);
      }
      if (!geaendert.length) return { ok: false, fehler: 'NOTHING · Die Website zeigt diese Fassung schon.', stichwort: 'nichts-offen' };
      const neu = this.webstandAnlegen(zeit, wer, 'unterbau', 'Restored version ' + nr, geaendert);
      return { ok: true, webstand: neu, geaendert };
    });
  }

  // ------------------------------------------------------------------ Verlauf je Name / Weg (jeder frühere Stand)
  verlauf(name, n = 50) {
    const q = name
      ? this.sql.exec('SELECT nr, zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag FROM verlauf WHERE name = ? ORDER BY nr DESC LIMIT ?', name, n)
      : this.sql.exec('SELECT nr, zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag FROM verlauf ORDER BY nr DESC LIMIT ?', n);
    return q.toArray();
  }
  /* Den Stand VOR der Änderung nr zurückholen (wie speicher.zurueckholen: als neuer Stand, Verlauf bleibt) */
  verlaufZurueck(nr, wer) {
    const v = this.sql.exec('SELECT * FROM verlauf WHERE nr = ?', nr).toArray()[0];
    if (!v) return { ok: false, fehler: 'VERSION · This version does not exist.', stichwort: 'unbekannt' };
    const zeit = jetzt();
    return this.ctx.storage.transactionSync(() => {
      if (v.art === 'eintrag') {
        const alt = this.sql.exec('SELECT hash, etag FROM eintrag WHERE name = ?', v.name).toArray()[0];
        const etag = (alt ? alt.etag : 0) + 1;
        if (v.hash_vorher) this.sql.exec('INSERT OR REPLACE INTO eintrag (name, hash, etag, zeit, wer) VALUES (?, ?, ?, ?, ?)', v.name, v.hash_vorher, etag, zeit, wer);
        else this.sql.exec('DELETE FROM eintrag WHERE name = ?', v.name);
        this.sql.exec('INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', zeit, wer, 'unterbau', 'verlauf/zurueckholen', 'eintrag', v.name, alt ? alt.hash : null, v.hash_vorher, etag);
        return { ok: true, name: v.name, etag };
      }
      const alt = this.sql.exec('SELECT hash, etag, website, art FROM datei WHERE pfad = ?', v.name).toArray()[0];
      const etag = (alt ? alt.etag : 0) + 1;
      const website = alt ? alt.website : (this.sql.exec('SELECT website FROM datei WHERE pfad = ?', v.name).toArray()[0] || { website: 0 }).website;
      if (v.hash_vorher) {
        const i = this.sql.exec('SELECT art, groesse FROM inhalt WHERE hash = ?', v.hash_vorher).one();
        this.sql.exec('INSERT OR REPLACE INTO datei (pfad, hash, art, groesse, etag, zeit, wer, website) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', v.name, v.hash_vorher, i.art, i.groesse, etag, zeit, wer, website);
      } else this.sql.exec('DELETE FROM datei WHERE pfad = ?', v.name);
      this.sql.exec('INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', zeit, wer, 'unterbau', 'verlauf/zurueckholen', 'datei', v.name, alt ? alt.hash : null, v.hash_vorher, etag);
      const aus = { ok: true, name: v.name, etag };
      if (website) aus.webstand = this.webstandAnlegen(zeit, wer, 'unterbau', 'Restored ' + v.name, [v.name]);
      return aus;
    });
  }

  /* Grenzen halten: je Name die letzten 100 Stände, die letzten 200 Website-Stände; Inhalt, auf den nichts mehr zeigt, fällt weg */
  aufraeumen() {
    // Verlauf von Einträgen, die es nicht mehr gibt und die nie zurückgeholt werden (abgelöste Fassungen, gemeinsam-F42)
    this.sql.exec("DELETE FROM verlauf WHERE name LIKE 'speicher:%:fassung:%' AND name NOT IN (SELECT name FROM eintrag)");
    this.sql.exec(`DELETE FROM verlauf WHERE nr IN (SELECT nr FROM (SELECT nr, ROW_NUMBER() OVER (PARTITION BY name ORDER BY nr DESC) AS r FROM verlauf) WHERE r > ?)`, VERLAUF_JE_NAME);
    this.sql.exec('DELETE FROM webstand WHERE nr <= (SELECT MAX(nr) FROM webstand) - ?', WEBSTAENDE);
    const n = (this.sql.exec('SELECT COUNT(*) AS n FROM verlauf').one().n);
    if (n % 25 !== 0) return;   // das Suchen nach verwaistem Inhalt nur ab und zu
    const behalten = new Set();
    for (const t of ['SELECT hash FROM eintrag', 'SELECT hash FROM datei', 'SELECT hash_vorher AS hash FROM verlauf', 'SELECT hash_nachher AS hash FROM verlauf']) for (const z of this.sql.exec(t)) if (z.hash) behalten.add(z.hash);
    for (const s of this.sql.exec('SELECT karte FROM webstand')) for (const v of Object.values(JSON.parse(s.karte || '{}'))) behalten.add(v.hash);
    for (const z of this.sql.exec('SELECT hash FROM inhalt').toArray()) if (!behalten.has(z.hash)) {
      this.sql.exec('DELETE FROM teil WHERE hash = ?', z.hash);
      this.sql.exec('DELETE FROM inhalt WHERE hash = ?', z.hash);
    }
  }

  // ------------------------------------------------------------------ Speicher der Vorlage (Culinarium speicher.py): live, entwurf, verlauf je Werkzeug
  /* Gleiche Wege und Antworten wie unterbau/serve.py: /tide-werkbank/werkzeuge/api/stand|entwurf|veroeffentlichen|verlauf|fassung|zurueckholen|protokoll/<haus>/<werkzeug> */
  #wert(name) { const e = this.eintrag(name); return e ? { daten: JSON.parse(e.wert), etag: e.etag } : { daten: null, etag: 0 }; }
  async #setze(name, daten) {
    const t = JSON.stringify(daten), h = await pruefsumme(t), alt = this.sql.exec('SELECT etag, hash FROM eintrag WHERE name = ?', name).toArray()[0];
    this.inhaltAblegen(h, enc.encode(t), 'application/json');
    const etag = (alt ? alt.etag : 0) + 1;
    this.sql.exec('INSERT OR REPLACE INTO eintrag (name, hash, etag, zeit, wer) VALUES (?, ?, ?, ?, ?)', name, h, etag, jetzt(), '');
    this.sql.exec('INSERT INTO verlauf (zeit, wer, werkzeug, weg, art, name, hash_vorher, hash_nachher, etag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', jetzt(), '', name.split(':')[1], 'speicher', 'eintrag', name, alt ? alt.hash : null, h, etag);
  }
  #weg(name) { this.sql.exec('DELETE FROM eintrag WHERE name = ?', name); }
  /* Eintrag des Unterbaus direkt setzen (JSON-Text), z. B. unterbau:pages-grundkarte */
  async eintragSetzen(name, text) { JSON.parse(text); await this.#setze(name, JSON.parse(text)); return true; }
  async #vermerk(w, was, wer, mehr = {}) {
    const p = this.#wert(`speicher:${w}:protokoll`).daten || [];
    p.push({ zeit: jetzt(), was, wer: wer || '', ...mehr });
    await this.#setze(`speicher:${w}:protokoll`, p.slice(-500));
  }
  speicherDa(w) { return this.sql.exec("SELECT 1 FROM eintrag WHERE name IN (?, ?) LIMIT 1", `speicher:${w}:live`, `speicher:${w}:entwurf`).toArray().length > 0; }
  async speicherLesen(w) {
    const live = this.#wert(`speicher:${w}:live`).daten, entwurf = this.#wert(`speicher:${w}:entwurf`).daten;
    const kl = live != null ? await kennung(live) : null, ke = entwurf != null ? await kennung(entwurf) : null;
    return { live, entwurf, kennung_live: kl, kennung_entwurf: ke, offen: entwurf != null && (live == null || ke !== kl) };
  }
  async speicherGrundstand(w, daten, wer) {
    const s = await this.speicherLesen(w);
    if (s.live != null) throw new Konflikt('There is already a published version.');
    await this.#setze(`speicher:${w}:live`, daten); await this.#vermerk(w, 'grundstand', wer, { kennung: await kennung(daten) });
    return this.speicherLesen(w);
  }
  async speicherEntwurf(w, daten, erwartet, wer) {
    const s = await this.speicherLesen(w), ist = s.kennung_entwurf || s.kennung_live;
    if (ist != null && erwartet !== ist) throw new Konflikt('Someone else changed this in another window.');
    await this.#setze(`speicher:${w}:entwurf`, daten); await this.#vermerk(w, 'entwurf', wer, { kennung: await kennung(daten) });
    return this.speicherLesen(w);
  }
  async speicherVerwerfen(w, wer) { this.#weg(`speicher:${w}:entwurf`); await this.#vermerk(w, 'verworfen', wer); return this.speicherLesen(w); }
  async speicherVeroeffentlichen(w, wer, notiz) {
    const s = await this.speicherLesen(w);
    if (s.entwurf == null || !s.offen) throw new Konflikt('Nothing changed, nothing published.');
    if (s.live != null) {
      const fassung = fassungsZeit() + '-' + s.kennung_live;
      await this.#setze(`speicher:${w}:fassung:${fassung}`, { fassung, abgeloest: jetzt(), wer: wer || '', notiz: notiz || '', daten: s.live });
    }
    await this.#setze(`speicher:${w}:live`, s.entwurf); this.#weg(`speicher:${w}:entwurf`);
    await this.#vermerk(w, 'veroeffentlicht', wer, { kennung: s.kennung_entwurf, notiz: notiz || '' });
    // gemeinsam-F42: höchstens FASSUNGEN_JE_WERKZEUG frühere Fassungen je Werkzeug bleiben zurückholbar
    for (const z of this.sql.exec('SELECT name FROM eintrag WHERE name LIKE ? ORDER BY name DESC LIMIT -1 OFFSET ?', `speicher:${w}:fassung:%`, FASSUNGEN_JE_WERKZEUG).toArray()) this.#weg(z.name);
    this.aufraeumen();
    return this.speicherLesen(w);
  }
  speicherVerlauf(w) {
    return this.sql.exec("SELECT name FROM eintrag WHERE name LIKE ? ORDER BY name DESC", `speicher:${w}:fassung:%`).toArray()
      .map(z => { const f = this.#wert(z.name).daten; return { fassung: f.fassung, abgeloest: f.abgeloest, wer: f.wer, notiz: f.notiz }; });
  }
  speicherFassung(w, fassung) {
    if (!/^[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$/.test(fassung || '')) return null;
    return this.#wert(`speicher:${w}:fassung:${fassung}`).daten;
  }
  async speicherZurueckholen(w, fassung, wer) {
    const f = this.speicherFassung(w, fassung);
    if (!f) return null;
    await this.#setze(`speicher:${w}:entwurf`, f.daten); await this.#vermerk(w, 'zurueckgeholt', wer, { fassung });
    return this.speicherLesen(w);
  }
  speicherProtokoll(w) { return (this.#wert(`speicher:${w}:protokoll`).daten || []).slice().reverse(); }

  // ------------------------------------------------------------------ Anmeldung: Sitzungen, Zähler (Grenzen, Sperre nach Fehlversuchen)
  sitzungNeu(token, wer, dauerMs) {
    this.sql.exec('DELETE FROM sitzung WHERE ablauf < ?', Date.now());
    this.sql.exec('INSERT INTO sitzung (token, wer, ablauf) VALUES (?, ?, ?)', token, wer, Date.now() + dauerMs);
  }
  sitzung(token, dauerMs) {
    const s = this.sql.exec('SELECT wer, ablauf FROM sitzung WHERE token = ?', token).toArray()[0];
    if (!s || s.ablauf < Date.now()) return null;
    if (s.ablauf - Date.now() < dauerMs / 2) this.sql.exec('UPDATE sitzung SET ablauf = ? WHERE token = ?', Date.now() + dauerMs, token);   // gleitend verlängern
    return s.wer;
  }
  sitzungWeg(token) { this.sql.exec('DELETE FROM sitzung WHERE token = ?', token); }
  alleSitzungenWeg() { this.sql.exec('DELETE FROM sitzung'); }
  /* Zähler in einem festen Fenster: { ok, anzahl, rest } (rest = ms bis das Fenster endet) */
  zaehle(name, fensterMs, grenze, nurLesen = false) {
    const t = Date.now();
    let z = this.sql.exec('SELECT anzahl, bis FROM zaehler WHERE name = ?', name).toArray()[0];
    if (!z || z.bis < t) z = { anzahl: 0, bis: t + fensterMs };
    if (!nurLesen) { z.anzahl += 1; this.sql.exec('INSERT OR REPLACE INTO zaehler (name, anzahl, bis) VALUES (?, ?, ?)', name, z.anzahl, z.bis); }
    if (Math.random() < 0.01) this.sql.exec('DELETE FROM zaehler WHERE bis < ?', t);
    return { ok: z.anzahl <= grenze, anzahl: z.anzahl, rest: z.bis - t };
  }
  zaehlerWeg(name) { this.sql.exec('DELETE FROM zaehler WHERE name = ?', name); }

  // ------------------------------------------------------------------ Eingang der Gäste (Anfragen, Fragen aus dem Chat): an einen Eintrag anhängen
  /* In eine Sammlung {id: wert} legen (Form der Werkzeuge, z. B. reception:fragen) */
  /* gemeinsam-F42: höchstens «hoechstens» Werte; darüber gehen zuerst die ältesten erledigten (status nicht «neu»), dann die ältesten überhaupt.
     Die Schlüssel tragen Tag und Uhrzeit vorn (fragen/2026-12-09/…), darum ist die Sortierung nach Schlüssel die Zeitfolge. */
  async sammlungSetzen(name, id, wert, hoechstens = 0) {
    const e = this.eintrag(name), s = e ? JSON.parse(e.wert) : {};
    if (!s || typeof s !== 'object' || Array.isArray(s)) return { ok: false };
    s[id] = wert;
    if (hoechstens > 0) {
      const schluessel = Object.keys(s).sort();
      let zuviel = schluessel.length - hoechstens;
      for (const k of schluessel) { if (zuviel <= 0) break; if (k !== id && s[k] && s[k].status && s[k].status !== 'neu') { delete s[k]; zuviel--; } }
      for (const k of schluessel) { if (zuviel <= 0) break; if (k !== id && k in s) { delete s[k]; zuviel--; } }
    }
    await this.#setze(name, s);
    if (Math.random() < 0.05) this.aufraeumen();
    return { ok: true };
  }
  async anhaengen(name, eintrag, hoechstens = 2000) {
    const e = this.eintrag(name), liste = e ? JSON.parse(e.wert) : [];
    if (!Array.isArray(liste)) return { ok: false };
    liste.push(eintrag);
    await this.#setze(name, liste.slice(-hoechstens));
    if (Math.random() < 0.05) this.aufraeumen();
    return { ok: true, zahl: Math.min(liste.length, hoechstens) };
  }

  // ------------------------------------------------------------------ Zählung der Website (zaehlung.js): je Tag Besucher (Kürzel) und ihre Seitenaufrufe
  /* Geheimnis des Hauses für die Kürzel: einmal zufällig angelegt, verlässt den Speicher nie */
  zaehlGeheimnis() {
    const z = this.sql.exec("SELECT v FROM einstellung WHERE k = 'zaehl-geheimnis'").toArray()[0];
    if (z) return z.v;
    const v = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
    this.sql.exec("INSERT OR IGNORE INTO einstellung (k, v) VALUES ('zaehl-geheimnis', ?)", v);
    return this.sql.exec("SELECT v FROM einstellung WHERE k = 'zaehl-geheimnis'").one().v;
  }
  /* Eine geprüfte Zeile (zaehlung.js zeileLesen) ablegen, wie registre.py melde(): ein wiederholter Seitenaufruf nimmt die längere Zeit und alle Klicks.
     Höchstens 4000 Seitenaufrufe je Tag und 400 je Besucher; darüber wird nichts angenommen. */
  besuchMelden(x) {
    return this.ctx.storage.transactionSync(() => {
      const alt = this.sql.exec('SELECT sek, e FROM aufruf WHERE tag = ? AND kz = ? AND pv = ?', x.tag, x.kz, x.pv).toArray()[0];
      if (alt) {
        const e = [...new Set([...(alt.e ? alt.e.split(',') : []), ...x.e])].sort().join(',');
        this.sql.exec('UPDATE aufruf SET sek = ?, e = ? WHERE tag = ? AND kz = ? AND pv = ?', Math.max(alt.sek || 0, x.sek), e, x.tag, x.kz, x.pv);
        return true;
      }
      if (this.sql.exec('SELECT COUNT(*) AS n FROM aufruf WHERE tag = ?', x.tag).one().n >= 4000) return false;
      if (this.sql.exec('SELECT COUNT(*) AS n FROM aufruf WHERE tag = ? AND kz = ?', x.tag, x.kz).one().n >= 400) return false;
      this.sql.exec('INSERT OR IGNORE INTO besucher (tag, kz, l, o, r, g, h) VALUES (?, ?, ?, ?, ?, ?, ?)', x.tag, x.kz, x.land, x.ort, x.region, x.geraet, x.her);
      this.sql.exec('INSERT INTO aufruf (tag, kz, pv, z, s, sp, sek, e) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', x.tag, x.kz, x.pv, x.uhr, x.datei, x.sp, x.sek, x.e.join(','));
      if (Math.random() < 0.002) this.besuchAufraeumen(x.tag);
      return true;
    });
  }
  /* Tage von … bis (je einschliesslich) in der Form der Tagesdateien von registre.py: { tag: { b: { kuerzel: { l, o, r, g, h, a: [...] } } } } */
  besuchTage(von, bis) {
    const aus = {};
    for (const g of this.sql.exec('SELECT tag, kz, l, o, r, g, h FROM besucher WHERE tag >= ? AND tag <= ? ORDER BY nr', von, bis)) {
      ((aus[g.tag] = aus[g.tag] || { b: {} }).b)[g.kz] = { l: g.l, o: g.o, r: g.r, g: g.g, h: g.h, a: [] };
    }
    for (const a of this.sql.exec('SELECT tag, kz, pv, z, s, sp, sek, e FROM aufruf WHERE tag >= ? AND tag <= ? ORDER BY nr', von, bis)) {
      const g = aus[a.tag] && aus[a.tag].b[a.kz];
      if (g) g.a.push({ k: a.pv, z: a.z, s: a.s, sp: a.sp, sek: a.sek, e: a.e ? a.e.split(',') : [] });
    }
    return aus;
  }
  /* Älter als 400 Tage: weg (registre.py aufraeumen) */
  besuchAufraeumen(heute) {
    const d = new Date(heute + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 400);
    const grenze = d.toISOString().slice(0, 10);
    this.sql.exec('DELETE FROM aufruf WHERE tag < ?', grenze);
    this.sql.exec('DELETE FROM besucher WHERE tag < ?', grenze);
  }

  // ------------------------------------------------------------------ Einstellungen des Unterbaus (nur feste Schlüssel; Passwort nur als Hash)
  einstellung(k) {
    if (!EINSTELLUNGEN.includes(k)) return null;
    const z = this.sql.exec('SELECT v FROM einstellung WHERE k = ?', k).toArray()[0];
    return z ? z.v : null;
  }
  einstellungSetzen(k, v) {
    if (!EINSTELLUNGEN.includes(k)) throw new Error('unbekannte Einstellung');
    this.sql.exec('INSERT OR REPLACE INTO einstellung (k, v) VALUES (?, ?)', k, String(v));
    return true;
  }

  // ------------------------------------------------------------------ Stand für «Ist alles in Ordnung?»
  gesund() {
    const z = t => this.sql.exec(`SELECT COUNT(*) AS n FROM ${t}`).one().n;
    const b = this.sql.exec('SELECT COALESCE(SUM(groesse), 0) AS b FROM inhalt').one().b;
    return { eintraege: z('eintrag'), dateien: z('datei'), verlauf: z('verlauf'), webstaende: z('webstand'), bytes: b, seitenaufrufe: z('aufruf') };
  }
}
