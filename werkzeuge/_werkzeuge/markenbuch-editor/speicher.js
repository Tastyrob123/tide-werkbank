/* Brand book editor · Speicher nur über ts-sicher (R25, SICHER.md; Robert 02.12.2026: «… dass ein Tool beim Kunden nicht angezeigt wird … akzeptiere ich nicht»).
   Kopie von Edit website (bureau/speicher.js), Fächer dieses Werkzeugs. Gleich nach ts-sicher.js geladen (Prüfung 07.12.2026, F03 und F24).
   MB_LS wird bedient wie localStorage und wirft nie: Wahrheit im Arbeitsspeicher, der Browser-Speicher ist nur Ablage (voll, gesperrt, privates Fenster:
   der Editor startet trotzdem). MB_LS.dauerhaft(k) sagt, ob der Eintrag k wirklich im Browser liegt; markenbuch.js zeigt sonst in der Leiste, dass
   ungespeicherte Änderungen beim Weggehen verloren gehen (F27). Je Bereich ein Fach von ts-sicher:
   cg-markenbuch-editor: (ungespeicherte Änderungen, ausgeblendete Beispiele), cg-mb- (Fehlerliste, Meldungen), cg-leiste (Seitenleiste auf/zu),
   rundgang-catgun- (Short tour gesehen).
   Die Wache sieht nach, ob die Tür «Brand book editor does not start.» steht: dann Meldung an Robert, Ablage zurücksetzen, einmal neu laden. */
(function () {
  'use strict';
  var FAECHER = ['cg-markenbuch-editor:', 'cg-mb-', 'cg-leiste', 'rundgang-catgun-'], T = {};
  var TS = window.TS_SICHER && window.TS_SICHER.speicher ? window.TS_SICHER : null;
  function fach(k) {
    k = String(k);
    var p = k; for (var i = 0; i < FAECHER.length; i++) if (k.indexOf(FAECHER[i]) === 0) { p = FAECHER[i]; break; }
    if (!T[p]) {
      try { if (TS) T[p] = TS.speicher(p); } catch (e) { /* ohne Baustein */ }
      if (!T[p]) {   // Rückfall, falls ts-sicher fehlt: localStorage nur in try
        var ok = true;
        T[p] = {
          getItem: function (x) { try { return localStorage.getItem(x); } catch (e) { return null; } },
          setItem: function (x, v) { try { localStorage.setItem(x, v); ok = true; } catch (e) { ok = false; } },
          removeItem: function (x) { try { localStorage.removeItem(x); } catch (e) { /* gesperrt */ } },
          dauerhaft: function () { return ok; }
        };
      }
    }
    return T[p];
  }
  window.MB_LS = {
    getItem: function (k) { try { return fach(k).getItem(String(k)); } catch (e) { return null; } },
    setItem: function (k, v) { try { fach(k).setItem(String(k), String(v)); } catch (e) { /* nie blockieren */ } },
    removeItem: function (k) { try { fach(k).removeItem(String(k)); } catch (e) { /* nie blockieren */ } },
    dauerhaft: function (k) { try { var f = fach(k); return f.dauerhaft ? f.dauerhaft() : true; } catch (e) { return false; } },
    leeren: function (p) { try { var f = fach(p); if (f.leeren) f.leeren(); else f.removeItem(p); } catch (e) { /* */ } }
  };
  if (!TS || !TS.wache) return;
  try {
    TS.wache({
      tuer: function () {
        var d = document.querySelector('.li-tuer'); if (!d) return '';
        var r = d.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? 'Brand book editor: ' + (d.textContent || '').replace(/\s+/g, ' ').trim() : '';
      },
      zuruecksetzen: function () { ['cg-mb-', 'cg-leiste', 'rundgang-catgun-'].forEach(window.MB_LS.leeren); }
    });
  } catch (e) { /* */ }
})();
