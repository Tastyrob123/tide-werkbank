/* Visitors · KINILAW: erstes Skript im Kopf (Robert 05.12.2026, Werkzeugwechsel ohne Sprung). Setzt den gemerkten Zustand der Seitenleiste
   (offen/eingeklappt, Speicher «cg-leiste», gemeinsam-F49: derselbe Name in allen neun Werkzeugen oder ?leiste=zu) am <html>, bevor die Seite das erste Mal gezeichnet wird. leiste.js übernimmt danach. */
(function () {
  var R = document.documentElement, zu = false;
  try { zu = localStorage.getItem('cg-leiste') === 'zu'; } catch (e) {}
  try { if (/[?&]leiste=zu(&|$)/.test(location.search)) zu = true; } catch (e) {}
  if (zu) { R.classList.add('leiste-zu'); R.classList.add('leiste-schmal'); }
})();
