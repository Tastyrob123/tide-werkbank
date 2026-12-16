  /* Allgemein: Fehlermelder der Werkzeuge (api/fehler, /studio/api/fehler) nehmen an und verwerfen, wie ein Server, der nur mitschreibt. */
  D.route('POST', /^\/studio\/api\/fehler$/, function () { return D.antwort(null, 204); });
  D.route('POST', /^\/_werkzeuge\/[a-z-]+\/api\/(fehler|fehler_leeren)$/, function () { return { ok: true }; });
  D.route('POST', /^\/api\/fehler$/, function () { return { ok: true }; });
