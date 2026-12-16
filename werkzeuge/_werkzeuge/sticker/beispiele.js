/* Sticker editor · Probedaten zum Anschauen (Robert 05.12.2026: «Generell überall noch mehr Testdaten, dass man es besser versteht. Das ist jetzt für Sie
   zum Anschauen. Dann will ich die Probedaten rauslöschen und dann kann sie damit arbeiten.»)

   Was dazukommt, einmal, als Entwurf gespeichert: ein eigener Bereich «Example · Your own stickers» mit sechs eigenen Beispiel-Stickern, sechs Fotos des
   Hauses unter «Photos» (wie hochgeladen), zwei Beispiele unter den Favoriten. Jedes Stück trägt "beispiel": true und «Example» im Namen.
   Nur Belegtes (TIDE 13.12.2026): Bar am Steg, 16 Uhr bis Mitternacht, unter Reet, am Ende des Stegs, Steghaus, Sauna am Steg mit Glasfront zur Elbe,
   HADAG-Fähre 62 ab Landungsbrücken bis Neumühlen (Hausakte haus.py: BAR, ZIMMER, SPA, LAGE), Övelgönne · Hamburg (Fundus «ort»), das Zeichen mit der Welle,
   Farben aus dem Markenbuch, Fotos der Website. Namen auf Deutsch («Beispiel · …»), weil sie Daten sind und nicht durch die Oberfläche übersetzt werden.

   Einmal heisst: nur wenn der gespeicherte Stand noch kein Feld "beispiele" hat und in diesem Browser keine ungespeicherten Änderungen liegen.
   Entfernen: python3 beispiele_entfernen.py (setzt "beispiele": "entfernt", danach kommen sie nie wieder). */
(function () {
  'use strict';
  const FOTOS = [['b08', 'Beispiel · Foto des Hauses'], ['b09', 'Beispiel · Foto des Hauses'], ['b25', 'Beispiel · Foto des Hauses'],
    ['b31', 'Beispiel · Foto des Hauses'], ['b29', 'Beispiel · Foto des Hauses'], ['b36', 'Beispiel · Foto des Hauses']];   // TIDE: Haus, Bar am Steg, Steghaus, Strand am Morgen, Spa, Frühstück
  const BEREICH = { id: 'b-beispiel', name: 'Beispiel · Ihre eigenen Sticker', beispiel: true };

  function bogen(f, text, oben, farbe) {
    const r = Math.min(f.b, f.h) / 2 * .8, gr = r * .13;
    return { id: SK.neueId(), typ: 'bogen', name: oben ? 'Words on the edge' : 'Words on the bottom edge', text, cx: f.b / 2, cy: f.h / 2, r: Math.round((oben ? r : r + gr * .7) * 100) / 100,
      oben, start: 25, gr: Math.round(gr * 100) / 100, schrift: { rolle: 'lauf' }, schnitt: 500, sperr: .18, farbe };
  }
  async function zeichen(id, f, farbe, mitText) {
    const k = f.art === 'blase' ? f.h * .762 : f.h, probe = await SK.zeichenEbene(id, 0, 0, 10), verh = probe.bb[3] / probe.bb[2];
    const breite = mitText ? Math.min(f.b, k) * .2 : Math.min(f.b * .5, k * .5 / verh), y = mitText ? k * .2 : k / 2 - breite * verh / 2;
    const e = await SK.zeichenEbene(id, f.b / 2 - breite / 2, y, breite); e.teile = {}; (SK.teileVon(e.roh) || []).forEach(t => { e.teile[t.k] = farbe; }); return e;
  }
  function sticker(name, art, grund, schrift, titel, zeile) {
    const d = SK.vorlage(art, { grund: { f: grund }, schriftFarbe: { f: schrift }, titel, zeile, bereich: BEREICH.id, name: 'Beispiel · ' + name });
    d.ebenen = d.ebenen.filter(e => !(e.typ === 'text' && !String(e.text || '').trim()));
    d.beispiel = true; return d;
  }
  async function bauen() {
    /* Worte werden mit der Schrift des Hauses auf die Breite eingepasst (SK.einpassen), darum erst die Schriften laden (TIDE: Marcellus, Jost) */
    try { await Promise.race([Promise.all(['400 10px "Marcellus"', '400 10px "Jost"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
    const l = [];
    let d = sticker('Bar am Steg', 'kreis', 'kiefer', 'kalk', 'Bar am Steg', '16 Uhr bis Mitternacht'); d.ebenen.push(bogen(d.form, 'TIDE', true, { f: 'kalk' })); l.push(d);
    d = sticker('Fähre 62', 'oval', 'olive', 'kalk', 'Fähre 62', 'Landungsbrücken · Neumühlen'); l.push(d);
    d = sticker('Steghaus', 'kreis', 'stein', 'kiefer', 'Steghaus', 'Am Ende des Stegs'); d.ebenen.push(bogen(d.form, 'UNTER REET', false, { f: 'kiefer' })); l.push(d);
    d = sticker('Sauna am Steg', 'eckig', 'kalk', 'kiefer', 'Sauna am Steg', 'Glasfront zur Elbe'); l.push(d);
    d = sticker('Övelgönne · Hamburg', 'streifen', 'olivenholz', 'kalk', 'Övelgönne · Hamburg', ''); l.push(d);
    d = sticker('Zeichen Welle', 'kreis', 'kalk', 'kiefer', '', ''); try { d.ebenen.push(await zeichen('zeichen-welle', d.form, { f: 'kiefer' }, false)); } catch (e) { } l.push(d);
    const jetzt = Date.now(); l.forEach((x, i) => { x.herkunft = 'neu'; x.geaendert = jetzt - i * 3600e3; });
    const fotos = await Promise.all(FOTOS.map(([k, name]) => new Promise(ok => {
      const adresse = `/tide-werkbank/werkzeuge/assets/bild/${k}-1200.webp`, im = new Image();
      im.onload = () => ok({ b: 'beispiel-' + k, w: im.naturalWidth, h: im.naturalHeight, adresse, name, beispiel: true });
      im.onerror = () => ok(null); im.src = adresse;
    })));
    return { bereich: BEREICH, sticker: l, fotos: fotos.filter(Boolean) };
  }
  /* Einmal einsetzen und als Entwurf speichern */
  const WER = 'Sticker editor (examples)';
  async function einmal() {
    const A = SKA.A; if (!A || !A.basis || A.basis.beispiele || A.wiederhergestellt || SKA.ungespeichert()) return false;
    /* neu-2 (Nachprüfung 08.12.2026): «Original state» holt einen Stand ohne Feld "beispiele" zurück. Ohne diese Sperre setzte jedes Laden die Beispiele
       neu ein und speicherte einen Entwurf. Die Beispiele kommen nur, solange das Protokoll noch nichts von Julie und keine früheren Beispiele kennt. */
    try { const pr = await SKA.protokoll(); if (pr.some(x => x.wer === WER || (x.was === 'entwurf' && !/^Sticker editor/.test(x.wer || '')) || ['verworfen', 'zurueckgeholt', 'veroeffentlicht'].includes(x.was))) return false; }
    catch (e) { return false; }
    let b; try { b = await bauen(); } catch (e) { console.warn('Beispiele', e); return false; }
    SKA.aendere(a => {
      a.beispiele = 'gesetzt';
      a.bereiche = (a.bereiche || []).filter(x => x.id !== b.bereich.id).concat([b.bereich]);
      a.sticker = b.sticker.concat(a.sticker.filter(x => !x.beispiel));
      a.fotos = b.fotos.concat((a.fotos || []).filter(x => !x.beispiel));
      const g = a.galerie = a.galerie || { fav: [], hinten: [] }; g.fav = [b.sticker[0].id, b.sticker[2].id].concat((g.fav || []).filter(i => !String(i).startsWith('beispiel')));
    });
    try { await SKA.speichern(WER); } catch (e) { console.warn('Beispiele speichern', e); }
    return true;
  }
  window.SKBeispiele = { bauen, einmal };
})();
