/* anleitung.js · Namen der Werkzeuge aus der einen Stelle (kleid/culinarium.js › WO_HAUS.namen), damit die Anleitung nie einen alten Namen trägt. */
(function () {
  var n = (window.WO_HAUS && WO_HAUS.namen) || {};
  /* TIDE 13.12.2026: in der Zentrale heisst das Werkzeug «Ihre Website»; das gemeinsame Kleid trägt noch «Edit website» (Wunsch an gemeinsame Teile) */
  n = Object.assign({}, n, { website: 'Your website' });
  document.querySelectorAll('[data-wo-name]').forEach(function (e) { var k = e.getAttribute('data-wo-name'); if (n[k]) e.textContent = n[k]; });
  if (n.website) document.title = 'Guide · ' + n.website + ' · ' + (WO_HAUS.name || '');
})();
