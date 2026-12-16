/* «To the top» je langem Bereich (Oberchat 06.12.2026, Robert in Safari, Menus → Drinks: «Und da ist auch kein To-the-Top-Button … will ich einen Button haben,
   dass ich ganz oben rechts sagen kann, To-the-Top … Bei allen Sachen, überall in allen Tools, wo sowas ist.»). Menus ist das Muster für die anderen Werkzeuge.
   - Jeder lange Bereich zeigt oben rechts «To the top», sobald er mehr als 400 px gescrollt ist; ein Klick bringt genau diesen Bereich nach oben, weich wie der
     Eintrag unten links in der Seitenleiste (der bleibt, wie er ist).
   - Eigener Platz, nie über Inhalt oder einem anderen Knopf (wechsel/ZURUECK.md Regel 1, Prüfpunkt 47):
     Seite: Kopfleiste, die beim Scrollen oben stehen bleibt, über der Spalte rechts neben einer stehenden Vorschau (Drinks, Coffee & juices, Kitchen), sonst über dem
     ganzen Inhalt; links die Kennzeile des Bereichs. Wo es die Kopfleiste am Handy gibt (#oben, bis 900 px), bleibt der Knopf der Seite dort (carte.js).
     Vorschau (#vf, #web-f): in ihrer stehenden Kopfzeile zwischen Titel und Umschalter. Listen in Fenstern («All 49»): in der Kopfzeile links neben «Close».
   - Am Handy nur der Pfeil (look/oben.css). */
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
  function bezug() {
    var l = D.getElementById('liste-k'), v = D.querySelector('.vorschau');
    if (sichtbar(l) && sichtbar(v) && getComputedStyle(v).position === 'sticky' && l.getBoundingClientRect().left >= v.getBoundingClientRect().right - 1) return { el: l, t: D.querySelector('#liste-kopf .mono') };
    var m = D.getElementById('haupt') || D.querySelector('main');
    return { el: m, t: D.querySelector('#kopf .cg-kenn .mono') || (m && m.querySelector('h1')) };
  }
  function seite() {
    if (!leiste.isConnected) { if (!D.body) return; D.body.appendChild(leiste); }
    var oben = D.getElementById('oben'), b = bezug(), an = window.scrollY > AB && !!b.el && !sichtbar(oben) && !H.classList.contains('wo-rand-auf') && !sichtbar(D.getElementById('fenster'));   /* offenes Fenster: dort gilt dessen Knopf */
    if (an) { var r = b.el.getBoundingClientRect(); leiste.style.left = Math.round(r.left) + 'px'; leiste.style.width = Math.round(r.width) + 'px';
      var t = b.t ? b.t.textContent.replace(/\s+/g, ' ').trim() : ''; if (titel.textContent !== t) titel.textContent = t; }
    if (leiste.classList.contains('da') !== an) leiste.classList.toggle('da', an);
  }

  /* ---- Vorschau (Rahmen) ---- */
  var vk = null;
  function rahmen() { var f = ['vf', 'web-f'].map(function (x) { return D.getElementById(x); }).filter(sichtbar); return f[0] || null; }
  function fy(f) { try { return f.contentWindow.scrollY; } catch (e) { return 0; } }
  function vorschau() {
    var kopf = D.querySelector('.vorschau__k'); if (!kopf) return;
    if (!vk || !kopf.contains(vk)) { vk = knopf('vsk__oben'); var u = kopf.querySelector('.umsch'); kopf.insertBefore(vk, u || null);
      vk.addEventListener('click', function () { var f = rahmen(); if (f) try { f.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* fremd */ } }); }
    var f = rahmen(); if (f) try { var w = f.contentWindow; if (!w.__cgOben) { w.__cgOben = 1; w.addEventListener('scroll', vorschau, { passive: true }); } } catch (e) { /* fremd */ }
    zeig(vk, !!f && fy(f) > AB);
  }

  /* ---- Listen in Fenstern ---- */
  function fenster() {
    D.querySelectorAll('.fenster__k').forEach(function (k) {
      var b = k.querySelector(':scope > .fenster__oben'), s = b && b.__bereich;
      if (!s || !k.contains(s)) { s = null;
        k.querySelectorAll('*').forEach(function (e) { if (s || e === b) return; var st = getComputedStyle(e); if (/(auto|scroll)/.test(st.overflowY) && e.scrollHeight - e.clientHeight > AB) s = e; });
        if (!s) { if (b) { b.remove(); k.classList.remove('mit-oben'); } return; }
        if (!b) { b = knopf('fenster__oben'); k.appendChild(b); k.classList.add('mit-oben');
          b.addEventListener('click', function () { if (b.__bereich) b.__bereich.scrollTo({ top: 0, behavior: 'smooth' }); }); }
        b.__bereich = s; }
      zeig(b, s.scrollTop > AB);
    });
  }

  /* ---- Gleiten (carte-F70, Entscheidung Robert 08.12.2026, Ankreuz-Karte 1: schwebende Leisten gleiten beim Runterscrollen weg, beim Hochscrollen kommen sie wieder) ----
     Die gemeinsame Schicht bewegt nur den Knopf (.cg-oben-kn); die dunkle Kopfleiste mit der Kennzeile blieb stehen und deckte die oberste Zeile der Liste, am Handy
     blieb der Kopf #oben stehen. Hier gleitet die ganze Leiste (am Handy der ganze Kopf) mit demselben Weg, derselben Dauer und Kurve; ihr Knopf geht mit ihr
     (look/oben.css hält seine eigene Verschiebung an). Bei offener Schublade oder Fokus in der Leiste bleibt sie da. */
  var weg = false, gy = null, gani = new WeakMap();
  function gleit(el, an) {
    if (!el || !el.isConnected) return;
    var alt = gani.get(el), von = '0 0';
    if (alt) { try { von = getComputedStyle(el).translate; if (!von || von === 'none') von = '0 0'; alt.cancel(); } catch (x) {} }
    if (!an && von === '0 0' && !alt) return;
    try { gani.set(el, el.animate([{ translate: von }, { translate: an ? '0 calc(-100% - 64px)' : '0 0' }], { duration: an ? 320 : 380, easing: an ? 'cubic-bezier(.4,0,1,1)' : 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' })); } catch (x) {}
  }
  function setzeWeg(an) { if (weg === an) return; weg = an; gleit(leiste, an); gleit(D.getElementById('oben'), an); }
  function gleiten() {
    var y = window.scrollY, max = H.scrollHeight - innerHeight;
    if (gy === null) { gy = y; return; }
    if (H.classList.contains('wo-rand-auf') || y < 80 || y >= max - 4) { gy = y; setzeWeg(false); return; }
    var d = y - gy;
    if (d > 8) { gy = y; setzeWeg(true); } else if (d < -8) { gy = y; setzeWeg(false); }
  }
  addEventListener('scroll', gleiten, { passive: true });
  D.addEventListener('focusin', function (e) { if (weg && e.target.closest && e.target.closest('.cg-hochleiste, #oben')) { gy = window.scrollY; setzeWeg(false); } });

  var rf = 0;
  function alles() { rf = 0; seite(); vorschau(); fenster(); }
  function bald() { if (!rf) rf = requestAnimationFrame(alles); }
  D.addEventListener('scroll', bald, { capture: true, passive: true });
  addEventListener('resize', bald); addEventListener('hashchange', bald);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bald); else bald();
  setInterval(alles, 400);   /* neu gebaute Fenster, Vorschau und eingeklappte Seitenleiste ohne Scroll-Ereignis */
})();
