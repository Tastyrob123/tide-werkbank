/* Le Bureau · Culinarium: Kopie von schweben.js aus Le Bureau des Schäfli (28.10.2026; dort aus dem Schlössli, dort aus La Carte des Hauses, ursprünglich studio/schweben.js des Vorbilds). */
/* Schweben für die Werkzeuge (Gefühl der Carlton-Seiten, wie in Le Registre). Gehört zu schweben.css.
   Einbinden am Ende der Seite: <script src="../studio/schweben.js" data-wurzel="#ansicht" data-blaetter="…" data-kacheln="…" data-zeilen="…" data-zahlen="…"></script>
   blaetter: einzelne Blätter, kacheln: Reihen von Kacheln (Staffel), zeilen: viele gleiche Zeilen (nur einblenden), zahlen: grosse Zahlen (Zoom).
   Tut etwas nur kurz nach dem Laden und nach einem Klick (Ansichtswechsel); alles, was beim Tippen oder Neuzeichnen später dazukommt, steht sofort ruhig da. */
(function () {
  'use strict';
  var me = document.currentScript, d = me ? me.dataset : {};
  var wurzel = d.wurzel || 'body';
  var B = d.blaetter || '', K = d.kacheln || '', Z = d.zeilen || '', N = d.zahlen || '';
  window.__swSel = [B, K, Z, N].filter(Boolean).join(',');   // buehne.js lässt diese Teile in Ruhe, damit nichts doppelt und verspätet federt (16.10.2026)
  var ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, hat = 'IntersectionObserver' in window;
  var offen = performance.now() + 2500, io = null, plan = 0, erst = false;
  function arm() { offen = performance.now() + 1500; }
  ['click', 'keydown', 'hashchange', 'popstate'].forEach(function (e) { addEventListener(e, function (ev) { if (e !== 'keydown' || ev.key === 'Enter') arm(); }, true); });
  function tag(el, art, i) {
    if (el.hasAttribute('data-sw') || el.hasAttribute('data-swz')) return null;
    el.setAttribute(art === 'n' ? 'data-swz' : 'data-sw', art === 'z' ? 'z' : '1');
    el.style.setProperty('--i', i || 0);
    return el;
  }
  function lauf() {
    plan = 0;
    var wz = document.querySelector(wurzel), jetzt = (performance.now() <= offen || !erst) && !(wz && wz.getAttribute('data-ws-erst') === '0'), neu = [];   /* Edit website 05.12.2026: schon gezeigte Ansicht steht still */
    var nimm = function (sel, art, reihe) {
      if (!sel) return;
      document.querySelectorAll(sel).forEach(function (x) {
        if (x.hasAttribute('data-sw') || x.hasAttribute('data-swz')) return;
        var t = tag(x, art, reihe ? Math.min(Array.prototype.indexOf.call(x.parentNode.children, x), 8) : 0);
        if (t) neu.push(t);
      });
    };
    nimm(B, '1', false); nimm(K, '1', true); nimm(Z, 'z', true); nimm(N, 'n', true);
    if (!neu.length) return;
    if (!erst) { erst = true; offen = performance.now() + 1500; }
    if (ruhig || !hat || !window.Wiederkehr) { neu.forEach(function (x) { x.classList.add('sw-da'); if (!ruhig) x.classList.add('sw-ruhig'); }); return; }
    /* später dazugekommen (Eingabe, Neuzeichnen): steht sofort ruhig an seinem Platz, spielt aber wieder, sobald es das Bild verlassen hat und wiederkommt */
    if (!jetzt) neu.forEach(function (x) { x.classList.add('sw-da', 'sw-ruhig'); x._swRuhe = performance.now(); });
    if (!wk) wk = Wiederkehr({ an: an, aus: aus });
    beob = beob.filter(function (x) { if (x.isConnected) return true; wk.lass(x); return false; });   /* entfernte Stücke nicht weiter beobachten */
    neu.forEach(function (x) { beob.push(x); wk.beobachte(x); });
  }
  /* Robert 06.12.2026 (Wiederkehr): jedes Stück spielt bei jedem Eintritt ins Bild, nach unten und nach oben; ganz aus dem Bild (160 px jenseits des Rands) geht es
     ohne Übergang auf den Anfang zurück. Wann und aus welcher Richtung sagt die Vorlage wiederkehr.js. Staffel Reihe für Reihe (gleiche Höhe = gleiche Nummer,
     70 ms je Reihe, höchstens 7). Unschärfe höchstens an zwölf Stücken, die zugleich kommen. Nach einem Ansichtswechsel (website.js › __wsWechsel) kommt alles von unten. */
  var wk = null, beob = [], stapel = [], plan2 = 0;
  /* LEISTUNG.md Regel 12 (Oberchat 06.12.2026, flüssig machen): Unschärfe als Auftritt nur auf kleinen Karten, nie auf grossen Fotos oder ganzen Tafeln
     (Fläche über 60 000 px², z. B. die Seitenkarten unter «Pages»), höchstens 8 zugleich. Die übrigen kommen mit demselben Weg ohne Unschärfe. */
  function unscharf(el) {
    if (el && el.offsetWidth * el.offsetHeight > 60000) return false;
    if (!window.__wsUnTakt) { window.__wsUnTakt = 1; window.__wsUnscharf = 0; requestAnimationFrame(function () { window.__wsUnTakt = 0; }); }
    return (window.__wsUnscharf = (window.__wsUnscharf || 0) + 1) <= 8;
  }
  function an(el, dir, i, sofort) {
    /* Oberchat 17.12.2026 (schnelles Scrollen): liegt beim Laden ausserhalb des Bilds, steht ruhig fertig da und spielt nicht beim Hereinscrollen */
    if (sofort) { el._swRuhe = 0; el.classList.add('sw-da', 'sw-ruhig'); return; }
    if (el._swRuhe && performance.now() - el._swRuhe < 600) { el._swRuhe = 0; return; }
    el._swRuhe = 0;
    if (performance.now() - (window.__wsWechsel || -1e9) < 1500) dir = 1;
    stapel.push({ el: el, dir: dir }); if (!plan2) { plan2 = 1; Promise.resolve().then(spiele); }
  }
  /* FLUESSIG.md (Robert 06.12.2026, 60 Bilder pro Sekunde): erst alle Lagen lesen, dann alle Stücke in einem Zug auf den Anfang (ein einziges Neusetzen
     statt eines je Stück), danach beginnen höchstens 8 Stücke im selben Bild, der Rest im nächsten. */
  function spiele() {
    plan2 = 0;
    var reihe = -1, oben = null, b = stapel; stapel = [];
    var plan = b.map(function (x) {
      var t = x.el.getBoundingClientRect().top;
      if (oben === null || Math.abs(t - oben) > 8) { reihe++; oben = t; }
      return { el: x.el, dir: x.dir, n: Math.min(reihe, 7), scharf: !unscharf(x.el) };
    });
    var zurueck = plan.filter(function (x) { return x.el.classList.contains('sw-da') || x.el.classList.contains('sw-weg'); });   /* stand ruhig da oder war weg: ohne Übergang auf den Anfang */
    zurueck.forEach(function (x) { x.el.style.transition = 'none'; x.el.classList.remove('sw-da', 'sw-fertig', 'sw-ruhig', 'sw-scharf', 'sw-weg'); });
    if (zurueck.length) void document.body.offsetWidth;
    zurueck.forEach(function (x) { x.el.style.transition = ''; });
    (function schreibe(ab) {
      plan.slice(ab, ab + 8).forEach(function (x) {
        var el = x.el;
        el.style.setProperty('--i', x.n); el.style.setProperty('--wk-dir', x.dir);
        el.classList.toggle('sw-scharf', x.scharf);
        if (!el._swEnde) { el._swEnde = function (ev) { if (ev.target === el) el.classList.add('sw-fertig'); }; el.addEventListener('animationend', el._swEnde); }
        el.classList.add('sw-da');
      });
      if (ab + 8 < plan.length) requestAnimationFrame(function () { schreibe(ab + 8); });
    })(0);
  }
  function aus(el) {
    /* ohne Übergang auf den Anfang (Zeilen laufen über Übergänge: die werden dafür kurz abgeschaltet) */
    el.style.transition = 'none';
    /* Fotokarten (Oberchat 07.12.2026, Fotos nie aus dem Nichts): sie warten deckend in ihrer Startlage, darum schon jetzt die Seite, von der sie wiederkommen
       (oben hinaus = kommt beim Scrollen nach oben von oben zurück). Für alle anderen Stücke ändert das nichts, sie warten unsichtbar an ihrem Platz. */
    var r = el.getBoundingClientRect(); el.style.setProperty('--wk-dir', r.top + r.height / 2 < innerHeight / 2 ? -1 : 1);
    el.classList.remove('sw-da', 'sw-fertig', 'sw-ruhig', 'sw-scharf'); el.classList.add('sw-weg');
    void el.offsetWidth;
    el.style.transition = '';
  }
  function plane() { if (!plan) plan = requestAnimationFrame(lauf); }
  /* Robert 06.12.2026 («da flackert das Bild und dann ist wieder dunkel»): neue Stücke werden markiert, bevor der Browser sie zum ersten Mal zeichnet.
     Vorher geschah das erst im nächsten Bild (requestAnimationFrame): kam der Inhalt nach dem Bildaufbau dazu, stand z. B. die Fotokarte unter «Times»
     ein Bild lang ganz da, verschwand für ihren Auftritt und blendete neu ein. Der Beobachter läuft gleich nach der Änderung, noch vor dem Zeichnen. */
  function sofort() { if (plan) { cancelAnimationFrame(plan); plan = 0; } lauf(); }
  function los() {
    var w = document.querySelector(wurzel) || document.body;
    new MutationObserver(sofort).observe(w, { childList: true, subtree: true });
    lauf();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
