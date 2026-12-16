/* «To the top» je langem Bereich (Oberchat 07.12.2026, Robert in Safari, Menus → Drinks: «… will ich einen Button haben, dass ich ganz oben rechts sagen kann,
   To-the-Top, und dann bin ich wieder ganz oben. Bei allen Sachen, überall in allen Tools, wo sowas ist.»). Kopie von Menus (carte/oben.js, Muster für alle Werkzeuge),
   angepasst sind nur die Bereiche von Edit website (bezug, Vorschau, Liste der Abschnitte).
   - Jeder lange Bereich zeigt oben rechts «To the top», sobald er mehr als 400 px gescrollt ist; ein Klick bringt genau diesen Bereich weich nach oben, wie der
     Eintrag unten links in der Seitenleiste (der bleibt, website.js › hochKnopf).
   - Eigener Platz, nie über Inhalt oder einem anderen Knopf (wechsel/ZURUECK.md Regel 1, Prüfpunkt 47):
     Seite (ab 901 px): Kopfleiste, die beim Scrollen oben stehen bleibt, über der Spalte rechts der Seitenleiste, links die Kennzeile der Ansicht. Solange sie steht,
       rücken die stehenden Tafeln (Vorschau, Liste der Abschnitte) um ihre Höhe nach unten (html.dx-hoch-da, oben.css), damit sie nie darunter liegen.
       Bis 900 px bleibt der Knopf der Seite in der Kopfleiste am Handy (#ws-oben, website.js).
     Vorschau (.ws-vorschau): in ihrer Kopfzeile zwischen Titel und Umschalter Computer/Phone.
     Liste der Abschnitte (.ws-stellen, scrollt in sich): rechts in ihrer Kopfzeile, die dafür stehen bleibt.
     Anleitung: in ihrer stehenden Kopfleiste links neben «Back to the tool».
   - Am Handy nur der Pfeil (oben.css). */
(function () {
  var D = document, H = D.documentElement, AB = 400;
  var PFEIL = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  function knopf(kl) { var b = D.createElement('button'); b.type = 'button'; b.className = 'cg-oben-kn cg-oben-aus' + (kl ? ' ' + kl : ''); b.title = 'To the top'; b.setAttribute('aria-label', 'To the top'); b.innerHTML = PFEIL + '<span>To the top</span>'; return b; }
  function zeig(b, an) { if (b.classList.contains('cg-oben-aus') === an) b.classList.toggle('cg-oben-aus', !an); }
  function sichtbar(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }

  /* ---- Seite ---- */
  var leiste = D.createElement('div'), titel = D.createElement('span'), lk = knopf();
  leiste.className = 'cg-hochleiste'; leiste.setAttribute('role', 'region'); leiste.setAttribute('aria-label', 'To the top');
  titel.className = 'cg-hochleiste__t'; leiste.appendChild(titel); leiste.appendChild(lk); zeig(lk, true);
  lk.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  function fensterOffen() { var f = D.getElementById('ws-fenster'); return !!(f && f.childElementCount && sichtbar(f)); }
  function seite() {
    if (!leiste.isConnected) { if (!D.body) return; D.body.appendChild(leiste); }
    var m = D.getElementById('ws-mitte'), oben = D.getElementById('ws-oben');
    var an = window.scrollY > AB && sichtbar(m) && !sichtbar(oben) && !H.classList.contains('wo-rand-auf') && !fensterOffen();
    if (an) { var r = m.getBoundingClientRect(), cs = getComputedStyle(m), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
      leiste.style.left = Math.round(r.left + pl) + 'px'; leiste.style.width = Math.round(r.width - pl - pr) + 'px';
      var k = [].filter.call(D.querySelectorAll('#ws-mitte .ws-kenn'), sichtbar)[0];
      var t = k ? k.textContent.replace(/\s+/g, ' ').trim() : 'Edit website'; if (titel.textContent !== t) titel.textContent = t; }
    if (leiste.classList.contains('da') !== an) { leiste.classList.toggle('da', an); H.classList.toggle('dx-hoch-da', an); }
  }

  /* ---- Vorschau (Rahmen) ---- */
  function fy(f) { try { return f.contentWindow.scrollY; } catch (e) { return 0; } }
  function vorschau() {
    D.querySelectorAll('.ws-vorschau').forEach(function (v) {
      var kopf = v.querySelector('.ws-vorschau__k'), f = v.querySelector('iframe'); if (!kopf) return;
      var b = kopf.querySelector(':scope > .vsk__oben');
      if (!b) { b = knopf('vsk__oben'); kopf.insertBefore(b, kopf.querySelector('.ws-wahl2') || null);
        b.addEventListener('click', function () { var r = v.querySelector('iframe'); if (r) try { r.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* fremd */ } }); }
      if (f) try { var w = f.contentWindow; if (w && !w.__cgOben) { w.__cgOben = 1; w.addEventListener('scroll', bald, { passive: true }); } } catch (e) { /* fremd */ }
      zeig(b, !!f && sichtbar(f) && fy(f) > AB);
    });
  }

  /* ---- Liste der Abschnitte (scrollt in sich) ---- */
  function stellen() {
    D.querySelectorAll('.ws-stellen').forEach(function (s) {
      var kopf = s.querySelector(':scope > .dx-kopf'); if (!kopf) return;
      var b = kopf.querySelector(':scope > .stk__oben');
      if (!b) { b = knopf('stk__oben'); kopf.appendChild(b); s.classList.add('mit-oben');
        b.addEventListener('click', function () { s.scrollTo({ top: 0, behavior: 'smooth' }); }); }
      zeig(b, s.scrollHeight - s.clientHeight > AB && s.scrollTop > AB);
    });
  }

  /* ---- Anleitung (Guide): in ihrer stehenden Kopfleiste links neben «Back to the tool» ---- */
  var ak = null;
  function anleitung() {
    var kopf = D.querySelector('.an-kopf__in'); if (!kopf) return;
    if (!ak || !kopf.contains(ak)) { ak = knopf('an-oben'); kopf.insertBefore(ak, kopf.querySelector('.an-zurueck') || null);
      ak.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }); }
    zeig(ak, window.scrollY > AB);
  }

  var rf = 0;
  function alles() { rf = 0; seite(); vorschau(); stellen(); anleitung(); }
  function bald() { if (!rf) rf = requestAnimationFrame(alles); }
  D.addEventListener('scroll', bald, { capture: true, passive: true });
  addEventListener('resize', bald);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bald); else bald();
  setInterval(alles, 400);   /* neu gezeichnete Ansichten, Vorschau und eingeklappte Seitenleiste ohne Scroll-Ereignis */
})();
