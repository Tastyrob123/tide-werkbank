/* Wahlseite Hero von Guests, zweite Runde (Robert 05.12.2026: «Die sind alle scheiße, weil mir das mit dem Telefon überhaupt nicht gefällt. Das kann man sicherlich
   noch viel geiler darstellen. Anders.»). Erste Runde: wahl-hero-alt.html. 15 Fassungen ohne Telefon, der Chat wird jedes Mal anders gezeigt.
   Leiste unten wie auf den Wahlseiten des Control panel (maison/wahl.js): ← → oder die Pfeile, ?f=<Nummer> merkt sich die Fassung, 0 = heute.
   Inhalt des Chats kommt aus dem Hero selbst (Blasen im Handy, die reception.js aus den Daten baut), nichts ist dazugeschrieben. */
(function () {
  'use strict';
  var NAMEN = ['Today (with the phone)', 'Bubbles on the photo', 'Bubbles appear one by one', 'The website chat, open', 'Conversation in big type', 'Messenger column',
    'Speech bubbles from the guest', 'The open question, big', 'Paper notes', 'Chat along the bottom', 'Guest asks · chat answers', 'Printed like a bar receipt',
    'Dark chat window', 'Chat over a second photo', 'Typed live', 'Chalkboard'];
  var bar = document.querySelector('.dx-wbar'), n = bar.querySelector('.dx-wbn'), H = document.documentElement;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var a = parseInt(new URLSearchParams(location.search).get('f') || '1', 10); if (isNaN(a)) a = 1;
  a = Math.max(0, Math.min(NAMEN.length - 1, a));

  /* Chat aus dem Handy des Heros lesen */
  function lies(h) {
    var s = h.querySelector('.nl-cph'); if (!s) return null;
    var msgs = [].map.call(s.querySelectorAll('.nl-bub'), function (b) {
      var k = b.querySelector('span'), t = b.cloneNode(true); if (t.querySelector('span')) t.querySelector('span').remove();
      return { gast: b.classList.contains('nl-bub--g'), text: t.textContent.trim(), knopf: k ? k.textContent.trim() : '' };
    });
    var felder = [].map.call(s.querySelectorAll('.nl-cphf span'), function (x) { return x.textContent.trim(); });
    var name = (s.querySelector('.nl-cphk b') || {}).textContent || '';
    return { msgs: msgs, felder: felder, name: name };
  }
  var LABEL = '<a class="nl-ghlabel hw-label" href="chat/probe.html" target="_blank" rel="noopener"><svg class="nl-ico nl-mi" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>The chat as a guest sees it</a>';
  var ZEICHEN = '<img src="neu/et-weiss.svg" alt="" width="22" height="22">';
  function blase(m, cls) { return '<div class="' + cls + (m.gast ? ' hw-g' : ' hw-h') + (m.knopf ? ' hw-offen' : '') + '"><p>' + esc(m.text) + '</p>' + (m.knopf ? '<span class="hw-send">' + esc(m.knopf) + '</span>' : '') + '</div>'; }
  function felder(d) { return '<div class="hw-felder">' + d.felder.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>'; }

  var BAU = {
    1: function (d) { return '<div class="hw-blasen">' + d.msgs.map(function (m) { return blase(m, 'hw-b'); }).join('') + '</div>' + LABEL; },
    2: function (d) { return '<div class="hw-blasen hw-nach">' + d.msgs.map(function (m, i) { return (m.gast ? '' : '<div class="hw-tippt" style="--i:' + i + '"><i></i><i></i><i></i></div>') + blase(m, 'hw-b').replace('class="', 'style="--i:' + i + '" class="'); }).join('') + '</div>' + LABEL; },
    3: function (d) {
      return '<div class="cc hw-cc"><header class="cc__kopf"><span class="cc__c" aria-hidden="true"></span><div><b>Ask us</b><span>' + esc(d.name) + '</span></div></header><div class="cc__log">' +
        d.msgs.map(function (m) { return m.gast ? '<div class="cc__b cc__b--gast"><p>' + esc(m.text) + '</p></div>' : '<div class="cc__b cc__b--haus"><div class="cc__a"><p>' + esc(m.text) + '</p>' + (m.knopf ? '<span class="cc__schritt hw-cc-send">' + esc(m.knopf) + '</span>' : '') + '</div></div>'; }).join('') +
        '</div>' + felder(d) + '</div><div class="hw-ccfuss"><span class="hw-ccknopf"><b>Ask us</b><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg></i></span>' + LABEL + '</div>';
    },
    4: function (d) { return '<div class="hw-dialog">' + d.msgs.map(function (m) { return '<div class="' + (m.gast ? 'hw-g' : 'hw-h') + '"><span class="nl-mono">' + (m.gast ? 'Guest' : 'Chat') + '</span><p>' + esc(m.text) + '</p>' + (m.knopf ? '<span class="hw-send">' + esc(m.knopf) + '</span>' : '') + '</div>'; }).join('') + '</div>' + LABEL; },
    5: function (d) { return '<div class="hw-spalte"><div class="hw-sk">' + ZEICHEN + '<b>' + esc(d.name) + '</b></div><div class="hw-blasen">' + d.msgs.map(function (m) { return blase(m, 'hw-b'); }).join('') + '</div>' + felder(d) + LABEL + '</div>'; },
    6: function (d) { return '<div class="hw-sprech">' + d.msgs.map(function (m, i) { return blase(m, 'hw-b hw-s' + i); }).join('') + '</div>' + LABEL; },
    7: function (d) {
      var i = -1; d.msgs.forEach(function (m, k) { if (m.knopf) i = k; }); var q = d.msgs[i - 1], h = d.msgs[i];
      return '<div class="hw-gross">' + (q ? blase(q, 'hw-b') : '') + (h ? blase(h, 'hw-b') : '') + felder(d) + '</div>' + LABEL;
    },
    8: function (d) { return '<div class="hw-zettel">' + d.msgs.map(function (m, i) { return blase(m, 'hw-b hw-z' + (i % 4)); }).join('') + '</div>' + LABEL; },
    9: function (d) { return '<div class="hw-reihe-chat">' + d.msgs.map(function (m) { return blase(m, 'hw-b'); }).join('') + '</div>'; },
    10: function (d) {
      var rows = []; for (var i = 0; i < d.msgs.length; i++) { if (d.msgs[i].gast) { var h = d.msgs[i + 1] && !d.msgs[i + 1].gast ? d.msgs[i + 1] : null; rows.push([d.msgs[i], h]); if (h) i++; } }
      return '<div class="hw-tafel2"><div class="hw-tk"><span class="nl-mono">Guest asks</span><span class="nl-mono">Chat answers</span></div>' +
        rows.map(function (r) { return '<div class="hw-tr"><p>' + esc(r[0].text) + '</p><div><p>' + (r[1] ? esc(r[1].text) : '') + '</p>' + (r[1] && r[1].knopf ? '<span class="hw-send">' + esc(r[1].knopf) + '</span>' : '') + '</div></div>'; }).join('') + '</div>' + LABEL;
    },
    11: function (d) { return '<div class="hw-bon"><div class="hw-bonk">' + esc(d.name) + '<br>Chat</div>' + d.msgs.map(function (m) { return '<div class="hw-bonz"><b>' + (m.gast ? 'Guest' : 'Chat') + '</b><p>' + esc(m.text) + '</p>' + (m.knopf ? '<span class="hw-send">' + esc(m.knopf) + '</span>' : '') + '</div>'; }).join('') + '</div>' + LABEL; },
    12: function (d) { return BAU[3](d).replace('class="cc hw-cc"', 'class="cc hw-cc hw-cc--dunkel"'); },
    13: function (d) { return '<div class="hw-story"><img src="/tide-werkbank/werkzeuge/assets/bild/b11-800.webp?w=800" alt="" width="800" height="1067" decoding="sync"><div class="hw-blasen">' + d.msgs.map(function (m) { return blase(m, 'hw-b'); }).join('') + '</div></div>' + LABEL; },
    14: function (d) { return '<div class="hw-live"><div class="hw-live__k">' + ZEICHEN + '<b>' + esc(d.name) + '</b></div><div class="hw-live__log"></div></div>' + LABEL; },
    15: function (d) { return '<div class="hw-kreide">' + d.msgs.map(function (m) { return '<div class="' + (m.gast ? 'hw-g' : 'hw-h') + '"><p>' + esc(m.text) + '</p>' + (m.knopf ? '<span class="hw-send">' + esc(m.knopf) + '</span>' : '') + '</div>'; }).join('') + '</div>' + LABEL; }
  };

  var tipp = 0;
  function live(h, d) {   /* 14: Nachricht für Nachricht, Buchstabe für Buchstabe, dann von vorn */
    clearTimeout(tipp); var log = h.querySelector('.hw-live__log'); if (!log) return; log.innerHTML = '';
    var i = 0, z = 0, el = null;
    (function schritt() {
      if (!log.isConnected) return;
      if (i >= d.msgs.length) { tipp = setTimeout(function () { log.innerHTML = ''; i = 0; z = 0; el = null; schritt(); }, 4000); return; }
      var m = d.msgs[i];
      if (!el) { log.insertAdjacentHTML('beforeend', blase({ gast: m.gast, text: '', knopf: '' }, 'hw-b')); el = log.lastElementChild.querySelector('p'); }
      if (z < m.text.length) { z++; el.textContent = m.text.slice(0, z); tipp = setTimeout(schritt, m.gast ? 38 : 22); return; }
      if (m.knopf) el.parentNode.insertAdjacentHTML('beforeend', '<span class="hw-send">' + esc(m.knopf) + '</span>'), el.parentNode.classList.add('hw-offen');
      i++; z = 0; el = null; tipp = setTimeout(schritt, 700);
    })();
  }
  function setze() {
    var h = document.querySelector('#ansicht .nl-held--start'); if (!h) return;
    var alt = h.querySelector('.hw-chat'); if (alt && +alt.dataset.f === a) return;
    if (alt) alt.remove(); clearTimeout(tipp);
    if (!a || !BAU[a]) return;
    var d = lies(h); if (!d) return;
    var c = document.createElement('div'); c.className = 'hw-chat'; c.dataset.f = a; c.innerHTML = BAU[a](d);
    var t = h.querySelector('.nl-tabr'); if (a === 9 && t) h.insertBefore(c, t); else h.insertBefore(c, h.querySelector('.nl-ghphone') || t);
    if (a === 14) live(c, d);
  }
  new MutationObserver(function () { setze(); }).observe(document.getElementById('ansicht'), { childList: true, subtree: true });
  function zeige(i) {
    a = (i + NAMEN.length) % NAMEN.length;
    H.setAttribute('data-held', a);
    n.innerHTML = '<b>' + a + '</b><span>' + esc(NAMEN[a]) + '</span><small>' + a + ' / ' + (NAMEN.length - 1) + '</small>';
    var u = new URL(location.href); u.searchParams.set('f', a); history.replaceState(history.state, '', u);
    setze(); dispatchEvent(new Event('resize'));
  }
  [].forEach.call(bar.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { zeige(a + (+b.getAttribute('data-d'))); }); });
  addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); zeige(a + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); zeige(a - 1); }
  });
  new Image().src = '/tide-werkbank/werkzeuge/assets/bild/b11-800.webp?w=800';
  zeige(a);
})();
