/* Melde-Weiterleiter von KINILAW (Sicherheitsprüfung 07.12.2026, Funde 1 und 2; Mengengrenze und Prüfung 09.12.2026: gemeinsam-F05, F22, maison-F34).
   Läuft auf dem Cloudflare-Konto des Hauses (TheCatandGun, Gratis-Plan, harte Grenze 100.000 Anfragen am Tag).
   POST /b  Besuch (besuch.js)          → ntfy-Kanal aus dem Geheimnis BESUCH
   POST /f  Startfehler (ts-sicher.js)  → ntfy-Kanal aus dem Geheimnis FEHLER (der Mac schickt daraus eine Mail an Robert)
   Die Kanalnamen stehen nur hier als Geheimnis und am Mac in _Melder, nie im öffentlichen Code.

   Die Adresse dieses Weiterleiters steht zwangsläufig im Skript jeder Seite (sonst kann nichts gemeldet werden, maison-F34). Darum prüft er selbst:
   · Herkunft: nur die Adressen des Hauses, die Entwürfe unter tastyrob123.github.io/the-cat-and-gun/ und die Prüfung am Mac auf den Ports von
     KINILAW (9800–9810, 9800–9809). Bei tastyrob123.github.io zählt zusätzlich die Seite in der Meldung, weil sich dort alle Demos eine Herkunft teilen.
   · Inhalt: nur JSON mit den Feldern, die besuch.js und ts-sicher.js schicken, jedes mit Art und Länge; weitergereicht wird nur das neu gebaute Objekt.
   · Menge: Zähler im Durable Object (SQLite, kostenloser Plan), je Absender und für den ganzen Tag. Über der Grenze: 429, nichts geht an ntfy.
       Besuche   je Absender 120 in 10 Minuten, im ganzen 3000 am Tag
       Fehler    je Absender 6 in der Stunde, im ganzen 40 am Tag, derselbe Text nur einmal am Tag
     Damit gehen höchstens 40 Mails am Tag an Robert, und ntfy sperrt den Kanal nicht (Tagesmenge von ntfy ohne Konto: 250 Nachrichten je Absender).
   · Antwort von ntfy wird gelesen: schlägt sie fehl, steht es im Protokoll des Workers (wrangler tail) und die Seite bekommt 502.
   Was diese Grenzen nicht verhindern: ein Skript, das den Worker selbst mit Anfragen flutet, verbraucht weiter Anfragen des Kontos. Dagegen hilft nur
   die Regel «Rate limiting» im Cloudflare-Dashboard (ANLEITUNG.md, Melder); sie greift erst, wenn der Melder unter thecatandgun.com liegt. */
import { DurableObject } from 'cloudflare:workers';

const HAUS = /^https:\/\/((www\.)?thecatandgun\.com|[a-z0-9-]+\.thecatandgun\.com|catgun-notes\.robert-87f\.workers\.dev)$/;
const LOKAL = /^http:\/\/(127\.0\.0\.1|localhost|[a-z0-9-]+\.localhost):(97(29|3\d|40|9\d))$/;
const ENTWURF_HERKUNFT = 'https://tastyrob123.github.io';
const ENTWURF_PFAD = /^https:\/\/tastyrob123\.github\.io\/the-cat-and-gun(\/|$)/;

const GRENZE = {
  b: { je: 120, jeFenster: 10 * 60e3, tag: 3000 },
  f: { je: 6, jeFenster: 60 * 60e3, tag: 40 }
};

/* Felder je Weg: Name → [Art, höchste Länge]. Andere Felder fallen weg. */
const S = 's', N = 'n';
const FELDER = {
  b: { art: [S, 10], b: [S, 16], s: [S, 16], a: [S, 16], p: [S, 300], pr: [N], ti: [S, 160], g: [S, 20], br: [S, 30], sy: [S, 30], tz: [S, 60], sp: [S, 40],
    bi: [S, 20], ref: [S, 200], st: [S, 80], re: [S, 80], la: [S, 80], lc: [S, 4], an: [S, 120], as: [S, 20], sek: [N], td: [N] },
  f: { art: [S, 10], text: [S, 600], seite: [S, 300], titel: [S, 120], zeit: [S, 30], browser: [S, 200], tz: [S, 60], bi: [S, 20], ablage: [S, 80],
    rahmen: [N], pr: [N], grund: [S, 200], wo: [S, 300] }
};
const ARTEN = { b: ['auf', 'zu', 'mensch'], f: ['fehler'] };
const KENNUNG = /^[a-z0-9]{1,16}$/;

const KOPF = o => ({ 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' });
const antwort = (status, o) => new Response(null, { status, headers: o ? KOPF(o) : {} });

export function herkunftOk(o) { return HAUS.test(o) || LOKAL.test(o) || o === ENTWURF_HERKUNFT; }

/* Prüft und baut die Meldung neu. Gibt { text, merkmal } oder null (unbrauchbar). */
export function pruefen(weg, roh, origin) {
  if (roh.length > 4000) return null;
  let d;
  try { d = JSON.parse(roh); } catch (e) { return null; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  if (!ARTEN[weg].includes(d.art)) return null;
  const aus = {};
  for (const [k, [art, laenge]] of Object.entries(FELDER[weg])) {
    const v = d[k];
    if (v === undefined || v === null || v === '') continue;
    if (art === N) { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n <= 1e7) aus[k] = Math.round(n); continue; }
    if (typeof v !== 'string' && typeof v !== 'number') continue;
    aus[k] = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, laenge);
  }
  if (weg === 'b') {
    if (!KENNUNG.test(aus.b || '') || !KENNUNG.test(aus.s || '') || !KENNUNG.test(aus.a || '')) return null;
    if (aus.p && aus.p.charAt(0) !== '/') return null;
    if (aus.ref && !/^https?:\/\//.test(aus.ref)) delete aus.ref;
    // Entwürfe unter tastyrob123.github.io: nur Seiten von KINILAW (besuch.js nennt den Titel; der Weg ist dort schon gekürzt)
    if (origin === ENTWURF_HERKUNFT && aus.art === 'auf' && !/cat\s*&\s*gun/i.test(aus.ti || '')) return null;
  } else {
    if (!aus.text) return null;
    // Die gemeldete Seite muss zur Herkunft gehören (kein fremder Link in Roberts Mail)
    if (aus.seite && !(aus.seite === origin || aus.seite.startsWith(origin + '/'))) return null;
    if (origin === ENTWURF_HERKUNFT && !ENTWURF_PFAD.test(aus.seite || '')) return null;
  }
  return { text: JSON.stringify(aus), merkmal: weg === 'f' ? aus.text : '' };
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '';
    const ok = herkunftOk(o);
    if (req.method === 'OPTIONS') return antwort(ok ? 204 : 403, ok ? o : '');
    const weg = new URL(req.url).pathname.slice(1);
    const kanal = weg === 'b' ? env.BESUCH : weg === 'f' ? env.FEHLER : '';
    if (req.method !== 'POST' || !kanal || !ok) return antwort(404);
    const laenge = Number(req.headers.get('Content-Length') || 0);
    if (laenge > 4000) return antwort(413, o);
    const roh = await req.text();
    if (roh.length > 4000) return antwort(413, o);
    const m = pruefen(weg, roh, o);
    if (!m) return antwort(422, o);
    const absender = req.headers.get('CF-Connecting-IP') || '127.0.0.1';
    const zaehler = env.ZAEHLER.get(env.ZAEHLER.idFromName('melder'));
    const frei = await zaehler.darf(weg, absender, m.merkmal);
    if (!frei) return antwort(429, o);
    try {
      const r = await fetch((env.NTFY || 'https://ntfy.sh/') + kanal, { method: 'POST', body: m.text, headers: { 'Content-Type': 'text/plain' } });
      if (!r.ok) { console.error('ntfy', weg, r.status, (await r.text()).slice(0, 200)); return antwort(502, o); }
    } catch (e) { console.error('ntfy', weg, String(e && e.message || e)); return antwort(502, o); }
    return antwort(204, o);
  }
};

/* Zähler (ein Durable Object mit SQLite): feste Fenster je Absender, Tag in UTC für die Gesamtmenge, Fehlertexte je Tag */
export class Zaehler extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS z (name TEXT PRIMARY KEY, anzahl INTEGER, bis INTEGER)');
  }
  #zaehle(name, fensterMs, grenze, t) {
    let z = this.sql.exec('SELECT anzahl, bis FROM z WHERE name = ?', name).toArray()[0];
    if (!z || z.bis < t) z = { anzahl: 0, bis: t + fensterMs };
    if (z.anzahl >= grenze) return false;
    this.sql.exec('INSERT OR REPLACE INTO z (name, anzahl, bis) VALUES (?, ?, ?)', name, z.anzahl + 1, z.bis);
    return true;
  }
  async darf(weg, absender, merkmal) {
    const g = GRENZE[weg], t = Date.now();
    const tagEnde = Math.ceil((t + 1) / 864e5) * 864e5;
    return this.ctx.storage.transactionSync(() => {
      if (Math.random() < 0.02) this.sql.exec('DELETE FROM z WHERE bis < ?', t);
      if (merkmal) {   // derselbe Fehlertext nur einmal am Tag
        const name = 'text:' + merkmal.slice(0, 200);
        const z = this.sql.exec('SELECT bis FROM z WHERE name = ?', name).toArray()[0];
        if (z && z.bis >= t) return false;
      }
      const tag = this.sql.exec('SELECT anzahl, bis FROM z WHERE name = ?', 'tag:' + weg).toArray()[0];
      if (tag && tag.bis >= t && tag.anzahl >= g.tag) return false;
      if (!this.#zaehle('je:' + weg + ':' + absender, g.jeFenster, g.je, t)) return false;
      this.#zaehle('tag:' + weg, tagEnde - t, g.tag, t);
      if (merkmal) this.sql.exec('INSERT OR REPLACE INTO z (name, anzahl, bis) VALUES (?, 1, ?)', 'text:' + merkmal.slice(0, 200), tagEnde);
      return true;
    });
  }
}
