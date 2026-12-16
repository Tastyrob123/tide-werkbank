/* Edit website · Speicher nur über ts-sicher (R25, SICHER.md; Robert 02.12.2026: «… dass ein Tool beim Kunden nicht angezeigt wird … akzeptiere ich nicht»).
   Gleich nach ts-sicher.js geladen. CG_LS wird bedient wie localStorage und wirft nie: Wahrheit im Arbeitsspeicher, der Browser-Speicher ist nur Ablage
   (voll, gesperrt, privates Fenster: das Werkzeug startet trotzdem, nur ohne Merken über das Neuladen hinaus). Je Bereich ein Fach von ts-sicher:
   catgun-bureau: (ungespeicherte Eingaben), cg- (Seitenleiste auf/zu), ws- (Fehlerliste, Name im Verlauf), rundgang-catgun-bureau, werkzeuge-welt.
   Die Wache sieht nach, ob die Tür «The tool does not start» steht: dann Meldung an Robert, Ablage der Ansicht zurücksetzen, einmal neu laden.
   Die ungespeicherten Eingaben bleiben dabei liegen (ein unlesbarer Entwurf wird schon beim Zurückholen verworfen). */
(function () {
  'use strict';
  var FAECHER = ['catgun-bureau:', 'rundgang-catgun-bureau', 'werkzeuge-welt', 'cg-', 'ws-'], T = {};
  var TS = window.TS_SICHER && window.TS_SICHER.speicher ? window.TS_SICHER : null;
  function fach(k) {
    k = String(k);
    var p = k; for (var i = 0; i < FAECHER.length; i++) if (k.indexOf(FAECHER[i]) === 0) { p = FAECHER[i]; break; }
    if (!T[p]) {
      try { if (TS) T[p] = TS.speicher(p); } catch (e) { /* ohne Baustein */ }
      if (!T[p]) T[p] = {   // Rückfall, falls ts-sicher fehlt: localStorage nur in try
        getItem: function (x) { try { return localStorage.getItem(x); } catch (e) { return null; } },
        setItem: function (x, v) { try { localStorage.setItem(x, v); } catch (e) { /* voll oder gesperrt */ } },
        removeItem: function (x) { try { localStorage.removeItem(x); } catch (e) { /* gesperrt */ } }
      };
    }
    return T[p];
  }
  window.CG_LS = {
    getItem: function (k) { try { return fach(k).getItem(String(k)); } catch (e) { return null; } },
    setItem: function (k, v) { try { fach(k).setItem(String(k), String(v)); } catch (e) { /* nie blockieren */ } },
    removeItem: function (k) { try { fach(k).removeItem(String(k)); } catch (e) { /* nie blockieren */ } },
    leeren: function (p) { try { var f = fach(p); if (f.leeren) f.leeren(); else f.removeItem(p); } catch (e) { /* */ } },
    // bureau-F21: alle Schlüssel eines Fachs (Eingaben je Tab: catgun-bureau:entwurf:<haus>:<tab>)
    alle: function (p) { try { var f = fach(p); if (f.alle) return f.alle(); var o = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(p) === 0) o.push(k); } return o; } catch (e) { return []; } }
  };
  if (!TS || !TS.wache) return;
  try {
    TS.wache({
      tuer: function () {
        var d = document.querySelector('[data-ws-startfehler]'); if (!d) return '';
        var r = d.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? 'Edit website: ' + (d.textContent || '').replace(/\s+/g, ' ').trim() : '';
      },
      zuruecksetzen: function () { ['cg-', 'ws-', 'rundgang-catgun-bureau', 'werkzeuge-welt'].forEach(window.CG_LS.leeren); }
    });
  } catch (e) { /* */ }
})();
