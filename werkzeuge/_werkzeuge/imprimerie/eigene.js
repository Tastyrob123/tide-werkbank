/* Drucksachen-Studio · Eigene Fotos: hochladen, im Browser behalten (IndexedDB), wie Hausfotos verwenden.
   Jedes Foto wird beim Hochladen auf höchstens 3600 px Kantenlänge gebracht (genug für A3 mit über 200 dpi) und als JPEG gespeichert,
   dazu eine Miniatur für die Auswahl. Im Studio heissen sie «eigen-…» und stehen in M.bilder wie die Fotos des Hauses (Gruppe «Eigene Fotos»). */
(function () {
  const DS = window.DS;
  const HAUS = DS_HAUS.haus;   /* imprimerie-F55: haus.js */
  const DBNAME = 'ds-' + HAUS + '-fotos', GRUPPE = 'My photos';
  let dbp;
  /* imprimerie-F33 (Prüfung 07.12.2026): Öffnen der Foto-Datenbank mit Frist (4 s) und Antwort auf «blockiert» (zweites Fenster, Safari hält sie fest).
     Schlägt es fehl, wird beim nächsten Zugriff neu versucht. */
  const db = () => dbp || (dbp = new Promise((ok, nein) => {
    let fertig = false;
    const fehl = e => { fertig = true; clearTimeout(uhr); nein(e); };
    const uhr = setTimeout(() => fehl(new Error('The photo storage of this browser does not answer.')), 4000);
    let r; try { r = indexedDB.open(DBNAME, 1); } catch (e) { return fehl(e); }
    r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'key' });
    r.onblocked = () => fehl(new Error('The photo storage is held by another window of Print & feed.'));
    r.onsuccess = () => {
      clearTimeout(uhr);
      const d = r.result;
      if (fertig) { d.close(); return; }
      d.onversionchange = () => { d.close(); dbp = null; };
      ok(d);
    };
    r.onerror = () => fehl(r.error || new Error('This browser does not store photos here.'));
  }).catch(e => { dbp = null; throw e; }));
  const tx = async (art, fn) => { const d = await db(); return new Promise((ok, nein) => { const t = d.transaction('fotos', art); const s = t.objectStore('fotos'); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error || new Error('This browser does not store photos here.')); }); };
  // WebKit kann IndexedDB öffnen und trotzdem das Ablegen von Blobs verweigern.
  // Die Bytes lassen sich speichern. Bereits gespeicherte Blobs bleiben lesbar.
  const alsBlob = (f, k) => f[k] instanceof Blob ? f[k] : new Blob([f[k]], { type: f[k + 'Typ'] });
  async function ablegen(f) {
    const [blob, mini] = await Promise.all([f.blob.arrayBuffer(), f.mini.arrayBuffer()]);
    return tx('readwrite', s => s.put({ ...f, blob, mini, blobTyp: f.blob.type, miniTyp: f.mini.type }));
  }

  function eintragen(M, f) {
    const url = URL.createObjectURL(alsBlob(f, 'blob')), mini = URL.createObjectURL(alsBlob(f, 'mini'));
    const b = { key: f.key, alt: f.name, w: f.w, h: f.h, gruppe: GRUPPE, eigen: true, fluechtig: !!f.fluechtig, url, miniUrl: mini, datum: f.datum };
    M.bilder = M.bilder.filter(x => x.key !== f.key); M.bilder.unshift(b); M.bildIndex[f.key] = b;
    return b;
  }

  /* imprimerie-F57 (Prüfung 07.12.2026): jedes Foto wird einmal gelesen und daraus beide Grössen gezeichnet (vorher zweimal dekodiert) */
  async function lesen(datei) {
    try { return await createImageBitmap(datei, { imageOrientation: 'from-image' }); }
    catch (e) { return await new Promise((ok, nein) => { const i = new Image(), u = URL.createObjectURL(datei); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 0); }; i.onerror = () => { URL.revokeObjectURL(u); nein(new Error('The browser cannot read this image format. Please save it as JPG or PNG.')); }; i.src = u; }); }
  }
  async function verkleinern(bild, max, q) {
    const w0 = bild.width, h0 = bild.height, k = Math.min(1, max / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(bild, 0, 0, cv.width, cv.height);
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', q));
    cv.width = cv.height = 0;
    if (!blob) throw new Error('Das Foto konnte nicht verkleinert werden.');
    return { blob, w, h };
  }

  DS.eigene = {
    GRUPPE,
    async laden(M) {
      try {
        const alle = await tx('readonly', s => s.getAll());
        (alle || []).sort((a, b) => a.datum - b.datum).forEach(f => eintragen(M, f));
        return (alle || []).length;
      } catch (e) { console.warn('Eigene Fotos nicht lesbar', e); return 0; }
    },
    /* Dateien hochladen → Liste der neuen Schlüssel */
    async hinzu(M, dateien, melde) {
      const neu = [];
      const liste = [...dateien].filter(d => /^image\//.test(d.type) || /\.(jpe?g|png|webp|heic|heif|tiff?)$/i.test(d.name));
      for (let i = 0; i < liste.length; i++) {
        const d = liste[i];
        if (melde) melde(`Preparing photo ${i + 1} of ${liste.length} …`);
        /* imprimerie-F57: ein Foto, das der Browser nicht lesen kann (z. B. HEIC in Chrome), hält die anderen nicht auf; es wird am Ende genannt */
        let gross, klein;
        try { const bild = await lesen(d); gross = await verkleinern(bild, 3600, .9); klein = await verkleinern(bild, 520, .8); if (bild.close) bild.close(); }
        catch (e) { console.warn('Foto nicht lesbar', d.name, e); (neu.fehler = neu.fehler || []).push(d.name); continue; }
        await new Promise(r => setTimeout(r, 0));   // zwischen zwei Fotos atmet das Fenster
        const f = { key: 'eigen-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2), name: d.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), w: gross.w, h: gross.h, blob: gross.blob, mini: klein.blob, datum: Date.now() };
        /* Legt der Browser keine Fotos ab (Safari im privaten Fenster, Prüfung 16.10.2026: dort scheiterte jedes Hochladen ohne Meldung),
           ist das Foto trotzdem für diese Sitzung da; die Meldung sagt, dass es beim Schliessen weg ist. */
        try { await ablegen(f); } catch (e) { f.fluechtig = true; neu.fluechtig = true; console.warn('Foto nur für diese Sitzung', e); }
        eintragen(M, f); neu.push(f.key);
      }
      return neu;
    },
    async loeschen(M, key) {
      const b = M.bildIndex[key];
      if (!b) return;
      if (!b.fluechtig) await tx('readwrite', s => s.delete(key));
      URL.revokeObjectURL(b.url); URL.revokeObjectURL(b.miniUrl);
      delete M.bildIndex[key]; M.bilder = M.bilder.filter(x => x.key !== key);
    },
    /* Für die Arbeitsdatei: die in einem Dokument benutzten eigenen Fotos als Daten */
    async mitnehmen(M, doc) {
      const keys = new Set(); doc.seiten.forEach(s => s.el.forEach(e => { if (e.typ === 'bild' && /^eigen-/.test(e.bild)) keys.add(e.bild); }));
      const out = {};
      for (const k of keys) {
        let f = await tx('readonly', s => s.get(k)).catch(() => null);
        if (!f) { const b = M.bildIndex[k]; if (!b || !b.url) continue; f = { name: b.alt, w: b.w, h: b.h, datum: b.datum, blob: await (await fetch(b.url)).blob(), mini: await (await fetch(b.miniUrl)).blob() }; }   // Foto nur für diese Sitzung
        out[k] = { name: f.name, w: f.w, h: f.h, datum: f.datum, blob: await blobZuText(alsBlob(f, 'blob')), mini: await blobZuText(alsBlob(f, 'mini')) };
      }
      return out;
    },
    /* KINILAW-Fund 16.12.2026: zählt, was nicht ging (fehlt: Foto nicht lesbar; fluechtig: lesbar, aber im Browser nicht ablegbar), damit die Meldung keinen Erfolg vortäuscht */
    async einlesen(M, daten) {
      const r = { fehlt: 0, fluechtig: 0 };
      for (const [k, f] of Object.entries(daten || {})) {
        if (M.bildIndex[k]) continue;
        if (!/^eigen-[\w-]{1,60}$/.test(k) || !f || !/^data:image\/(jpeg|png|webp);base64,/.test(f.blob || '') || !/^data:image\/(jpeg|png|webp);base64,/.test(f.mini || '')) { r.fehlt++; continue; }   // imprimerie-F34: nur Fotos als Daten aus der Datei, nie eine Adresse
        let e;
        try {
          e = { key: k, name: f.name, w: f.w, h: f.h, datum: f.datum || Date.now(), blob: await (await fetch(f.blob)).blob(), mini: await (await fetch(f.mini)).blob() };
          if (window.createImageBitmap) (await createImageBitmap(e.blob)).close();   // lässt sich das Foto überhaupt zeigen?
        } catch (x) { r.fehlt++; continue; }
        try { await ablegen(e); } catch (x) { e.fluechtig = true; r.fluechtig++; }
        eintragen(M, e);
      }
      return r;
    },
  };
  const blobZuText = b => new Promise((ok, nein) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => nein(r.error);
    r.readAsDataURL(b);
  });

  // Bildadressen: eigene Fotos über ihre Objekt-Adresse
  const bildUrl = DS.bildUrl;
  DS.bildUrl = (M, key, mini) => { const b = M.bildIndex[key]; return b && b.eigen ? (mini ? b.miniUrl : b.url) : bildUrl(M, key, mini); };
})();
