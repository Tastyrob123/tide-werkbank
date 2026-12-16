(function () {
  'use strict';
  var knopf = document.querySelector('[data-passwort]'), lade = document.getElementById('m-pw');
  if (!knopf || !lade) return;
  var form = lade.querySelector('form'), meld = lade.querySelector('.dx-m-pw-meld'), los = lade.querySelector('.dx-m-pw-los');
  var lokalHinweis = lade.querySelector('[data-pw-lokal]'), felder = lade.querySelector('[data-pw-felder]');
  var lokal = !!document.querySelector('#maison-ports[data-local-port]'), pruefung = false;
  function offen() { return knopf.getAttribute('aria-expanded') === 'true'; }
  function hoehe() { if (offen()) lade.style.height = form.offsetHeight + 'px'; }
  function zeige(t, gut) { meld.textContent = t; meld.classList.toggle('dx-m-pw-gut', !!gut); hoehe(); }
  function pruefeOnline() {
    if (lokal) { lokalHinweis.hidden = false; hoehe(); return; }
    if (pruefung || !felder.hidden) return;
    pruefung = true;
    zeige('Verbindung wird geprüft …');
    fetch('/_unterbau/api/gesund', { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) {
        if (r.status === 404) { lokal = true; lokalHinweis.hidden = false; zeige(''); return; }
        if (!r.ok) throw new Error(r.status);
        return r.json().then(function (j) {
          if (!j || j.ok !== true) throw new Error('Unterbau');
          felder.hidden = false; zeige('');
        });
      })
      .catch(function () { zeige('Die Verbindung konnte nicht geprüft werden. Öffnen Sie die Schublade erneut.'); })
      .finally(function () { pruefung = false; });
  }
  function klappe(auf) {
    knopf.setAttribute('aria-expanded', String(auf));
    lade.classList.toggle('dx-lade-offen', auf);
    lade.inert = !auf;
    if (auf) { hoehe(); pruefeOnline(); } else lade.style.height = '0px';
  }
  knopf.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    klappe(!offen());
  });
  knopf.addEventListener('keydown', function (e) {
    if (e.key === ' ') { e.preventDefault(); klappe(!offen()); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !offen() || document.querySelector('.rdg-karte')) return;
    e.preventDefault();
    e.stopPropagation();
    klappe(false);
    knopf.focus({ preventScroll: true });
  }, true);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!offen() || felder.hidden || los.disabled) return;
    var alt = form.elements.alt.value, neu = form.elements.neu.value, neu2 = form.elements.neu2.value;
    if (!alt) return zeige('Type the current password.');
    if (neu.length < 12) return zeige('The new password needs at least 12 characters.');
    if (neu !== neu2) return zeige('The two new passwords are not the same.');
    los.disabled = true; zeige('Changing …');
    fetch('/_unterbau/api/passwort', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alt: alt, neu: neu }) })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) { return { r: r, j: j || {} }; });
      })
      .then(function (x) {
        if (x.r.ok && x.j.ok === true) { form.reset(); zeige('Password changed. Other devices are signed out.', true); return; }
        if (x.r.status === 404) { form.reset(); lokal = true; lokalHinweis.hidden = false; felder.hidden = true; zeige(''); return; }
        if (x.r.status === 429) { zeige('Too many tries. Wait a few minutes, then try again.'); return; }
        if (x.j.stichwort === 'passwort-kurz') { zeige('The new password needs at least 12 characters.'); return; }
        if (x.r.status === 401) {
          var falsch = x.j.fehler === 'ANMELDUNG · Das aktuelle Passwort stimmt nicht.' || x.j.fehler === 'ANMELDUNG · The current password is wrong.';
          zeige(falsch ? 'Das aktuelle Passwort stimmt nicht.' : 'Bitte melden Sie sich erneut an.');
          return;
        }
        zeige('The password was not changed. Try again.');
      })
      .catch(function () { zeige('Keine Verbindung. Der Passwortwechsel konnte nicht bestätigt werden.'); })
      .finally(function () { los.disabled = false; });
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(hoehe).observe(form);
  else addEventListener('resize', hoehe);
})();
