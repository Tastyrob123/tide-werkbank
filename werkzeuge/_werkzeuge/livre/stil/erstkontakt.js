/* Markenbuch beim Erstkontakt · Skript (Tasty Studios, 03.12.2026)
   Texte rollen ein, Titel schreiben sich, Farben ändern, eigene Farben, Wahl-Tafeln, Fotos abwählen, Anmerkungen, Ihre Auswahl.
   Speicher nur über TS_SICHER (ts-sicher.js, Regel R25). Läuft nach marke.js. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MARKE = 'v1';
  var LS = window.TS_SICHER ? TS_SICHER.speicher('tide-markenbuch:') : { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };

  /* ---------- Stand ---------- */
  var leer = function () { return { marke: MARKE, farben: {}, eigene: [], notizen: {}, wahl: {}, bilder: {}, fotos: [], logo: null, wuensche: {}, kontakt: {}, gesendet: null }; };
  var S;
  try { S = JSON.parse(LS.getItem('tide-markenbuch:stand') || 'null'); } catch (e) { S = null; }
  if (!S || S.marke !== MARKE) S = leer();
  var grund = leer();
  Object.keys(grund).forEach(function (k) {
    var v = S[k];
    if (Array.isArray(grund[k])) S[k] = Array.isArray(v) ? v.filter(Boolean) : grund[k];
    else if (grund[k] && typeof grund[k] === 'object') {
      if (!v || typeof v !== 'object' || Array.isArray(v)) S[k] = grund[k];
      else Object.keys(v).forEach(function (id) { if (v[id] == null) delete v[id]; });
    }
  });
  if (S.gesendet && !Number.isFinite(new Date(S.gesendet).getTime())) S.gesendet = null;
  var hamburg = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' });
  var speichere = function (bestaetigt) {
    if (bestaetigt !== true) S.gesendet = null;
    try { LS.setItem('tide-markenbuch:stand', JSON.stringify(S)); } catch (e) {}
    zeichneAuswahl();
  };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hell = function (hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return true;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  };
  var normHex = function (v) {
    v = String(v || '').trim(); if (v[0] !== '#') v = '#' + v;
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : (/^#[0-9a-f]{3}$/i.test(v) ? ('#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3]).toLowerCase() : null);
  };

  /* ---------- Texte rollen ein (Wort für Wort), Titel schreiben sich (Buchstabe für Buchstabe) ---------- */
  var textknoten = function (el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, a = [];
    while ((n = w.nextNode())) if (n.nodeValue.trim()) a.push(n);
    return a;
  };
  var rollen = function (el) {
    if (el.__rollt) return; el.__rollt = true;
    var k = 0;
    textknoten(el).forEach(function (n) {
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
        var o = document.createElement('span'), i = document.createElement('span');
        o.className = 'wo'; i.textContent = t; i.style.setProperty('--k', Math.min(k++, 90));
        o.appendChild(i); f.appendChild(o);
      });
      n.parentNode.replaceChild(f, n);
    });
  };
  var schreiben = function (el) {
    if (el.__schreibt) return; el.__schreibt = true;
    var k = 0;
    textknoten(el).forEach(function (n) {
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.className = 'bw';
        Array.from(t).forEach(function (c) {
          var b = document.createElement('span'); b.className = 'bu'; b.textContent = c; b.style.setProperty('--k', Math.min(k++, 60)); w.appendChild(b);
        });
        f.appendChild(w);
      });
      n.parentNode.replaceChild(f, n);
    });
  };
  var bewegen = function (wurzel) {
    if (ruhig) return;
    $$('.mk__lead, .gr__s, .her__x, .regel p, .wahl__l, .sw__k p', wurzel).forEach(rollen);
    $$('.fz__n, .regel h3, .sw__k h3, .wahl__t, .zt__k b', wurzel).forEach(schreiben);
  };
  /* Elemente, die marke.js schon gezeigt hat, sollen nicht leer stehen bleiben */
  bewegen(document);

  /* Neue Elemente mit data-r / data-g bekommen ihren Auftritt (marke.js kennt sie nicht) */
  var zeige = function (el) { el.classList.add('da'); };
  var beobachte = function (wurzel) {
    var els = $$('[data-r], [data-g]', wurzel).filter(function (e) { return !e.__beob; });
    if (wurzel.hasAttribute && (wurzel.hasAttribute('data-r') || wurzel.hasAttribute('data-g')) && !wurzel.__beob) els.push(wurzel);
    if (ruhig || !('IntersectionObserver' in window)) { els.forEach(zeige); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); zeige(e.target); $$('[data-r]', e.target).forEach(zeige); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { e.__beob = true; io.observe(e); });
  };
  /* Kacheln in Gruppen: Farbleisten zeigen sich mit ihrer Gruppe */
  beobachte(document);

  /* ---------- Farben ändern ---------- */
  var tafel = document.createElement('div');
  tafel.className = 'ek'; tafel.setAttribute('role', 'dialog'); tafel.setAttribute('aria-modal', 'true'); tafel.setAttribute('aria-label', 'Farbe ändern');
  tafel.innerHTML =
    '<div class="ek__hg" data-zu></div><div class="ek__t papier">' +
    '<button class="ek__zu" type="button" data-zu aria-label="Schliessen"></button>' +
    '<p class="mk__kap"><b data-ek-kap>Farbe ändern</b></p>' +
    '<h3 class="ek__n" data-ek-n></h3><p class="ek__r" data-ek-r></p>' +
    '<label class="ek__name" data-ek-namefeld hidden><span>Name der Farbe</span><input type="text" data-ek-name placeholder="Zum Beispiel Salbei, Hausrot"></label>' +
    '<div class="ek__vg"><span data-ek-alt>Unser Vorschlag</span><span data-ek-neu>Ihr Ton</span></div>' +
    '<div class="ek__w"><span class="ek__farbe"><input type="color" data-ek-farbe aria-label="Farbe wählen"></span><label><span>Farbwert</span><input type="text" data-ek-hex maxlength="7" spellcheck="false"></label></div>' +
    '<label class="ek__notiz"><span>Anmerkung</span><textarea rows="3" data-ek-notiz placeholder="Wo kommt der Ton vor, was soll er tun?"></textarea></label>' +
    '<div class="ek__fuss"><button class="ek__kopie" type="button" data-ek-kopie>Wert kopieren</button><button class="ek__weg" type="button" data-ek-weg hidden>Vorschlag entfernen</button>' +
    '<div class="knr"><button class="kn kn--linie" type="button" data-ek-zurueck>Zurücksetzen</button><button class="kn" type="button" data-ek-ok>Übernehmen</button></div></div>' +
    '</div>';
  document.body.appendChild(tafel);
  var T = function (s) { return tafel.querySelector('[data-ek-' + s + ']'); };
  var offen = null; /* {art:'farbe', key, el} oder {art:'eigen', i} */
  var vorher = null;

  var setzeVorschau = function (alt, neu) {
    T('alt').style.background = alt; T('alt').style.color = hell(alt) ? 'var(--tinte)' : 'var(--weiss)';
    T('neu').style.background = neu || alt; T('neu').style.color = hell(neu || alt) ? 'var(--tinte)' : 'var(--weiss)';
  };
  var oeffne = function (o) {
    offen = o; vorher = document.activeElement;
    var alt, neu, notiz = '';
    if (o.art === 'farbe') {
      var el = o.el, f = S.farben[o.key] || {};
      alt = el.getAttribute('data-wert');
      neu = f.neu || (alt.indexOf('(') < 0 ? alt : '#948055');
      notiz = f.notiz || '';
      T('kap').textContent = 'Farbe ändern';
      T('n').textContent = el.getAttribute('data-name');
      T('r').textContent = $('.fz__r', el).textContent;
      T('namefeld').hidden = true; T('weg').hidden = true; T('zurueck').hidden = false;
      T('alt').textContent = alt.indexOf('(') < 0 ? 'Unser Vorschlag ' + alt.toUpperCase() : 'Unser Vorschlag';
    } else {
      var e = S.eigene[o.i] || { name: '', hex: '#63512f', notiz: '' };
      alt = e.hex; neu = e.hex; notiz = e.notiz || '';
      T('kap').textContent = o.i < S.eigene.length ? 'Ihre Farbe' : 'Farbe vorschlagen';
      T('n').textContent = e.name || 'Neue Farbe';
      T('r').textContent = 'Ein Ton, den TIDE verwenden soll.';
      T('namefeld').hidden = false; T('name').value = e.name || '';
      T('weg').hidden = !(o.i < S.eigene.length); T('zurueck').hidden = true;
      T('alt').textContent = 'Ihre Farbe';
    }
    T('farbe').value = normHex(neu) || '#948055';
    T('hex').value = (normHex(neu) || '#948055').toUpperCase();
    T('hex').setCustomValidity('');
    T('notiz').value = notiz;
    setzeVorschau(o.art === 'farbe' ? alt : neu, neu);
    tafel.classList.add('auf');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { if (offen === o) (o.art === 'eigen' && !T('name').value ? T('name') : T('farbe')).focus({ preventScroll: true }); }, 60);
  };
  var schliesse = function () {
    tafel.classList.remove('auf'); offen = null;
    document.documentElement.style.overflow = '';
    if (vorher && vorher.focus) vorher.focus({ preventScroll: true });
  };
  var wertAusTafel = function () { return normHex(T('hex').value) || T('farbe').value; };
  T('farbe').addEventListener('input', function () {
    T('hex').value = this.value.toUpperCase();
    T('hex').setCustomValidity('');
    setzeVorschau(offen && offen.art === 'farbe' ? offen.el.getAttribute('data-wert') : this.value, this.value);
  });
  T('hex').addEventListener('input', function () {
    this.setCustomValidity('');
    var v = normHex(this.value); if (!v) return;
    T('farbe').value = v;
    setzeVorschau(offen && offen.art === 'farbe' ? offen.el.getAttribute('data-wert') : v, v);
  });
  T('name').addEventListener('input', function () { T('n').textContent = this.value || 'Neue Farbe'; });
  T('kopie').addEventListener('click', function () {
    var v = wertAusTafel().toUpperCase();
    if (navigator.clipboard) navigator.clipboard.writeText(v).catch(function () {});
    this.textContent = 'Kopiert: ' + v; var b = this; setTimeout(function () { b.textContent = 'Wert kopieren'; }, 1600);
  });
  T('ok').addEventListener('click', function () {
    if (!offen) return;
    var v = normHex(T('hex').value), n = T('notiz').value.trim();
    if (!v) {
      T('hex').setCustomValidity('Geben Sie einen Farbwert ein, zum Beispiel #63512F.');
      T('hex').reportValidity();
      return;
    }
    if (offen.art === 'farbe') {
      var alt = offen.el.getAttribute('data-wert').toLowerCase();
      var geaendert = v.toLowerCase() !== alt;
      if (!geaendert && !n) delete S.farben[offen.key];
      else S.farben[offen.key] = { name: offen.el.getAttribute('data-name'), alt: alt, neu: geaendert ? v : null, notiz: n };
      zeichneFarbe(offen.el);
    } else {
      var e = { name: T('name').value.trim() || 'Ohne Namen', hex: v, notiz: n };
      if (offen.i < S.eigene.length) S.eigene[offen.i] = e; else S.eigene.push(e);
      zeichneEigene();
    }
    speichere(); schliesse();
  });
  T('zurueck').addEventListener('click', function () {
    if (!offen || offen.art !== 'farbe') return;
    delete S.farben[offen.key]; zeichneFarbe(offen.el); speichere(); schliesse();
  });
  T('weg').addEventListener('click', function () {
    if (!offen || offen.art !== 'eigen') return;
    S.eigene.splice(offen.i, 1); zeichneEigene(); speichere(); schliesse();
  });
  $$('[data-zu]', tafel).forEach(function (b) { b.addEventListener('click', schliesse); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && offen) schliesse(); });

  var zeichneFarbe = function (el) {
    var f = S.farben[el.getAttribute('data-farbe')], m = $('.fz__m', el);
    el.classList.toggle('neu', !!(f && f.neu));
    if (f && f.neu) { el.style.setProperty('--neu', f.neu); el.style.setProperty('--tneu', hell(f.neu) ? '#25210f' : '#fbf7ef'); }
    else { el.style.removeProperty('--neu'); el.style.removeProperty('--tneu'); }
    var w = $('.fz__w', el);
    if (!w.__orig) w.__orig = w.textContent;
    w.textContent = f && f.neu ? 'Ihr Ton ' + f.neu.toUpperCase() + ' · Vorschlag ' + el.getAttribute('data-wert').toUpperCase() : w.__orig;
    var h = $('.fz__h', el);
    if (h) { var hx = (f && f.neu ? f.neu : el.getAttribute('data-wert')).match(/#[0-9a-f]{6}/gi) || ['']; h.textContent = (hx.length > 1 ? hx[0] + ' · ' + hx[hx.length - 1] : hx[0]).toUpperCase(); }
    m.textContent = f ? (f.neu && f.notiz ? 'Geändert · Anmerkung' : f.neu ? 'Geändert' : 'Anmerkung') : '';
  };
  $$('.fz[data-farbe]').forEach(function (el) {
    zeichneFarbe(el);
    el.addEventListener('click', function () { oeffne({ art: 'farbe', key: el.getAttribute('data-farbe'), el: el }); });
  });

  var eigListe = $('[data-eigene-liste]');
  var zeichneEigene = function () {
    if (!eigListe) return;
    eigListe.style.setProperty('--n', Math.max(1, Math.min(S.eigene.length, 6)));
    eigListe.innerHTML = S.eigene.map(function (e, i) {
      return '<button class="fz da" type="button" data-eigen="' + i + '" style="--i:' + i + ';--c:' + esc(e.hex) + ';--t:' + (hell(e.hex) ? '#25210f' : '#fbf7ef') + '">' +
        '<span class="fz__f"><span class="fz__tun">Ändern</span><span class="fz__h">' + esc(e.hex.toUpperCase()) + '</span></span><span class="fz__n">' + esc(e.name) + '</span>' +
        '<span class="fz__r">' + esc(e.notiz || 'Ihr Vorschlag') + '</span><span class="fz__w">' + esc(e.hex.toUpperCase()) + '</span><span class="fz__m">Ihr Vorschlag</span></button>';
    }).join('');
    $$('[data-eigen]', eigListe).forEach(function (b) {
      b.addEventListener('click', function () { oeffne({ art: 'eigen', i: +b.getAttribute('data-eigen') }); });
    });
  };
  zeichneEigene();
  var neuKnopf = $('[data-eigene-neu]');
  if (neuKnopf) neuKnopf.addEventListener('click', function () { oeffne({ art: 'eigen', i: S.eigene.length }); });

  /* ---------- Bilder verkleinern (für den Speicher) ---------- */
  var verkleinere = function (datei, max, fertig) {
    var r = new FileReader();
    r.onload = function () {
      if (/svg/.test(datei.type) || /pdf/.test(datei.type)) { fertig(r.result.length < 400000 ? r.result : null, datei.name); return; }
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try { fertig(c.toDataURL(/png/.test(datei.type) ? 'image/png' : 'image/jpeg', .82), datei.name); } catch (e) { fertig(null, datei.name); }
      };
      im.onerror = function () { fertig(null, datei.name); };
      im.src = r.result;
    };
    r.readAsDataURL(datei);
  };

  /* ---------- Wahl-Tafeln: Logo, Schrift, Fotos ---------- */
  $$('[data-wahl]').forEach(function (w) {
    var id = w.getAttribute('data-wahl'), os = $$('.wahl__o', w), feld = $('[data-feld]', w), text = $('[data-text]', w),
      datei = $('[data-datei]', w), input = $('[data-input]', w), vor = $('[data-vorschau]', w), ok = $('[data-ok]', w);
    if (id === 'logo' && vor) vor.classList.add('wahl__vor--logo');
    var stand = function () { return S.wahl[id] || (S.wahl[id] = { wert: null, text: '' }); };
    var zeigeVorschau = function () {
      if (!vor) return;
      var bilder = id === 'logo' ? (S.logo ? [S.logo] : []) : S.fotos;
      vor.innerHTML = bilder.map(function (b, i) {
        var bild = /^data:application\/pdf/.test(b.url) ? '<span style="display:grid;place-items:center;height:100%;font-family:var(--mono);font-size:11px">PDF</span>' : '<img src="' + b.url + '" alt="' + esc(b.name) + '">';
        return '<figure>' + bild + '<button type="button" data-weg="' + i + '" aria-label="Entfernen">×</button></figure>';
      }).join('');
      $$('[data-weg]', vor).forEach(function (b) {
        b.addEventListener('click', function () {
          if (id === 'logo') S.logo = null; else S.fotos.splice(+b.getAttribute('data-weg'), 1);
          zeigeVorschau(); speichere();
        });
      });
    };
    var zeige = function () {
      var s = S.wahl[id] || {};
      os.forEach(function (o) { o.setAttribute('aria-checked', String(o.getAttribute('data-wert') === s.wert)); });
      var braucht = s.wert && s.wert !== 'ja';
      if (feld) feld.hidden = !braucht;
      if (datei) datei.hidden = !(s.wert === 'neu' || s.wert === 'ergaenzen');
      if (text) text.value = s.text || '';
      ok.textContent = s.wert ? 'Gespeichert' : '';
      zeigeVorschau();
    };
    os.forEach(function (o) {
      o.addEventListener('click', function () {
        var s = stand(); s.wert = s.wert === o.getAttribute('data-wert') ? null : o.getAttribute('data-wert');
        if (!s.wert && !s.text) delete S.wahl[id];
        zeige(); speichere();
      });
    });
    if (text) text.addEventListener('input', function () { stand().text = text.value; ok.textContent = 'Gespeichert'; speichere(); });
    if (input) input.addEventListener('change', function () {
      [].slice.call(input.files || []).slice(0, id === 'logo' ? 1 : 12).forEach(function (d) {
        verkleinere(d, id === 'logo' ? 900 : 700, function (url, name) {
          if (!url) { ok.textContent = name + ' ist zu gross für diese Seite'; return; }
          if (id === 'logo') S.logo = { url: url, name: name }; else S.fotos.push({ url: url, name: name });
          zeigeVorschau(); speichere(); ok.textContent = 'Gespeichert';
        });
      });
      input.value = '';
    });
    zeige();
  });

  /* ---------- Fotos abwählen ---------- */
  $$('.collage .bi').forEach(function (f) {
    var im = $('img', f); if (!im) return;
    var key = (im.getAttribute('src') || '').split('/').pop();
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'bi__aus'; f.appendChild(b);
    var zeige = function () {
      var aus = !!S.bilder[key];
      f.classList.toggle('aus', aus);
      b.innerHTML = '<i aria-hidden="true"></i>' + (aus ? 'Nicht verwenden' : 'Verwenden');
      b.setAttribute('aria-pressed', String(aus));
      b.setAttribute('aria-label', (aus ? 'Wieder verwenden: ' : 'Nicht verwenden: ') + (im.alt || key));
    };
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (S.bilder[key]) delete S.bilder[key]; else S.bilder[key] = im.alt || key;
      zeige(); speichere();
    });
    zeige();
  });

  /* ---------- Anmerkung zu jedem Kapitel ---------- */
  $$('main section[id] header.mk').forEach(function (kopf) {
    var sec = kopf.closest('section'), id = sec.id;
    if (id === 'auswahl' || id === 'ablauf' || id === 'mitnehmen') return;
    var name = ($('.mk__kap b', kopf) || {}).textContent || id;
    var n = document.createElement('div');
    n.className = 'notiz';
    n.innerHTML = '<button class="notiz__k" type="button" aria-expanded="false"><i aria-hidden="true"></i>Anmerkung zu diesem Kapitel <small data-st></small></button>' +
      '<div class="notiz__f"><div><textarea rows="3" placeholder="Was soll hier anders sein, was fehlt?" aria-label="Anmerkung zu ' + esc(name) + '"></textarea></div></div>';
    kopf.insertAdjacentElement('afterend', n);
    var k = $('.notiz__k', n), t = $('textarea', n), st = $('[data-st]', n);
    var zeige = function () {
      var v = (S.notizen[id] || {}).text || '';
      t.value = v; st.textContent = v && LS.dauerhaft && LS.dauerhaft() ? '· gespeichert' : '';
      if (v) { n.classList.add('auf'); k.setAttribute('aria-expanded', 'true'); }
    };
    k.addEventListener('click', function () {
      var auf = !n.classList.contains('auf');
      n.classList.toggle('auf', auf); k.setAttribute('aria-expanded', String(auf));
      if (auf) setTimeout(function () { t.focus({ preventScroll: true }); }, 250);
    });
    t.addEventListener('input', function () {
      if (t.value.trim()) S.notizen[id] = { kapitel: name, text: t.value }; else delete S.notizen[id];
      speichere(); st.textContent = t.value.trim() && LS.dauerhaft && LS.dauerhaft() ? '· gespeichert' : '';
    });
    zeige();
  });

  /* ---------- Wünsche und Kontakt ---------- */
  $$('[data-wunsch]').forEach(function (t) {
    var k = t.getAttribute('data-wunsch'); t.value = S.wuensche[k] || '';
    t.addEventListener('input', function () { if (t.value.trim()) S.wuensche[k] = t.value; else delete S.wuensche[k]; speichere(); });
  });
  $$('[data-kontakt]').forEach(function (t) {
    var k = t.getAttribute('data-kontakt'); t.value = S.kontakt[k] || '';
    t.addEventListener('input', function () { S.kontakt[k] = t.value; speichere(); });
  });

  /* ---------- Ihre Auswahl ---------- */
  var liste = $('[data-liste]');
  var WAHL_TEXT = {
    logo: { name: 'Logo', ja: 'So verwenden', anpassen: 'Bitte anpassen', neu: 'Anderes Logo' },
    schrift: { name: 'Schrift', ja: 'So verwenden', klassischer: 'Lieber klassischer', moderner: 'Lieber moderner', eigene: 'Eigene Schrift' },
    fotos: { name: 'Bilder', ja: 'So verwenden', ergaenzen: 'Eigene Fotos dazulegen' }
  };
  var ziel = { logo: '#zeichen', schrift: '#schrift', fotos: '#bilder' };
  function zeichneAuswahl() {
    var zeilen = [];
    Object.keys(S.farben).forEach(function (k) {
      var f = S.farben[k];
      zeilen.push('<li><span class="ue__wo">Farbe</span><span class="ue__was">' + esc(f.name) + (f.notiz ? '<small>' + esc(f.notiz) + '</small>' : '') + '</span>' +
        (f.neu ? '<span class="ue__vn"><i style="background:' + esc(f.alt) + '"></i>→<i style="background:' + esc(f.neu) + '"></i>' + esc(f.neu.toUpperCase()) + '</span>' : '<a class="ue__hin" href="#farben">Anmerkung</a>') + '</li>');
    });
    S.eigene.forEach(function (e) {
      zeilen.push('<li><span class="ue__wo">Ihre Farbe</span><span class="ue__was">' + esc(e.name) + (e.notiz ? '<small>' + esc(e.notiz) + '</small>' : '') + '</span><span class="ue__vn"><i style="background:' + esc(e.hex) + '"></i>' + esc(e.hex.toUpperCase()) + '</span></li>');
    });
    Object.keys(S.wahl).forEach(function (k) {
      var w = S.wahl[k], tx = WAHL_TEXT[k]; if (!tx || (!w.wert && !w.text)) return;
      var mehr = k === 'logo' && S.logo ? ' · Datei ' + esc(S.logo.name) : (k === 'fotos' && S.fotos.length ? ' · ' + S.fotos.length + ' eigene Fotos' : '');
      zeilen.push('<li><span class="ue__wo">' + tx.name + '</span><span class="ue__was">' + esc(tx[w.wert] || 'Anmerkung') + mehr + (w.text ? '<small>' + esc(w.text) + '</small>' : '') + '</span><a class="ue__hin" href="' + ziel[k] + '">Ansehen</a></li>');
    });
    var aus = Object.keys(S.bilder);
    if (aus.length) zeilen.push('<li><span class="ue__wo">Bilder</span><span class="ue__was">Nicht verwenden<small>' + aus.map(function (k) { return esc(S.bilder[k]); }).join(' · ') + '</small></span><a class="ue__hin" href="#bilder">Ansehen</a></li>');
    Object.keys(S.notizen).forEach(function (k) {
      var n = S.notizen[k];
      zeilen.push('<li><span class="ue__wo">Anmerkung</span><span class="ue__was">' + esc(n.kapitel) + '<small>' + esc(n.text) + '</small></span><a class="ue__hin" href="#' + esc(k) + '">Ansehen</a></li>');
    });
    if (liste) liste.innerHTML = zeilen.length ? zeilen.join('') : '<li class="ue__nichts">Noch keine Änderungen. Jede Farbe, das Logo, die Schrift und jedes Bild lassen sich weiter oben ändern.</li>';

    var nF = Object.keys(S.farben).filter(function (k) { return S.farben[k].neu; }).length;
    var nN = Object.keys(S.notizen).length + Object.keys(S.farben).filter(function (k) { return S.farben[k].notiz; }).length +
      Object.keys(S.wahl).filter(function (k) { return S.wahl[k].text; }).length;
    var setz = function (sel, v) { var el = $(sel); if (el) el.textContent = v; };
    setz('[data-zahl-farben]', nF); setz('[data-zahl-eigene]', S.eigene.length); setz('[data-zahl-notizen]', nN); setz('[data-zahl-bilder]', aus.length);
    var gesamt = nF + S.eigene.length + nN + aus.length + Object.keys(S.wahl).filter(function (k) { return S.wahl[k].wert; }).length + (S.logo ? 1 : 0) + S.fotos.length;
    var z = $('[data-zaehl]'); if (z) { z.textContent = gesamt; z.hidden = !gesamt; }
    var st = $('[data-sendestand]');
    if (st && LS.dauerhaft && !LS.dauerhaft()) {
      st.textContent = 'Der Browserspeicher ist voll oder gesperrt. Ihre Änderungen sind in diesem Fenster verfügbar.';
    } else if (st) st.textContent = S.gesendet ? (window.MB_SENDEN ? 'Gesendet am ' : 'Gespeichert am ') + hamburg.format(new Date(S.gesendet)) + '.' : (gesamt ? gesamt + ' Änderungen, noch nicht gespeichert.' : 'Noch nicht gespeichert.');
  }
  document.addEventListener('atelier-geaendert', speichere);
  var sendeKnopf = $('[data-senden]');
  if (sendeKnopf) sendeKnopf.addEventListener('click', function () {
    var st = $('[data-sendestand]');
    if (!window.MB_SENDEN) { S.gesendet = Date.now(); speichere(true); if (LS.dauerhaft && !LS.dauerhaft()) { S.gesendet = null; if (st) st.textContent = 'Nicht gespeichert. Dieser Browser kann gerade nichts ablegen (Speicher voll oder gesperrt). Die Auswahl bleibt nur, solange diese Seite offen ist.'; } return; }
    sendeKnopf.disabled = true; if (st) st.textContent = 'Wird gesendet …';
    window.MB_SENDEN(S, function (ok) {
      sendeKnopf.disabled = false;
      if (ok) { S.gesendet = Date.now(); speichere(true); }
      else if (st) st.textContent = 'Das Senden hat nicht geklappt. Bitte noch einmal versuchen.';
    });
  });
  var reset = $('[data-zuruecksetzen]');
  if (reset) reset.addEventListener('click', function () {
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
  });
  zeichneAuswahl();
})();
