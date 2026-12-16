    /* Prüfung 07.12.2026, livre-F26: Frage als Tafel im Stil der Farbtafel des Buchs statt des Browser-Fensters (eingesetzt von stil_bau.py) */
    var f = document.createElement('div'); f.className = 'ek'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', 'Alles zurücksetzen');
    f.innerHTML = '<div class="ek__hg" data-nein></div><div class="ek__t papier"><button class="ek__zu" type="button" data-nein aria-label="Schliessen"></button>' +
      '<p class="mk__kap"><b>Ihre Änderungen</b></p><h3 class="ek__n">Alle Änderungen auf dieser Seite zurücksetzen?</h3>' +
      '<div class="ek__fuss"><span></span><div class="knr"><button class="kn kn--linie" type="button" data-nein>Abbrechen</button><button class="kn" type="button" data-ja>Zurücksetzen</button></div></div></div>';
    var vor = document.activeElement;
    var esc = function (e) { if (e.key === 'Escape') zu(); };
    var zu = function () {
      f.classList.remove('auf'); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', esc);
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 500);
      if (vor && vor.focus) vor.focus({ preventScroll: true });
    };
    document.body.appendChild(f); document.addEventListener('keydown', esc);
    $$('[data-nein]', f).forEach(function (b) { b.addEventListener('click', zu); });
    f.querySelector('[data-ja]').addEventListener('click', function () {
      /* KINILAW, TIDE: «Alles zurücksetzen» nimmt auch Schriften und eigene Fotos aus bearbeiten.js zurück (dort hing das am Browser-Fenster confirm) */
      try { LS.removeItem('tide-markenbuch:atelier'); LS.removeItem('tide-markenbuch:texte');   /* TIDE: Speicherschlüssel des Markenbuchs TIDE (data-key) */ } catch (x) {}
      S = leer(); speichere(); location.reload(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add('auf'); document.documentElement.style.overflow = 'hidden'; f.querySelector('.kn--linie').focus({ preventScroll: true }); }); });
