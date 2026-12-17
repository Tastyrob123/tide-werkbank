/* TIDE · Hintergrund-Fassungen zum Ansehen (Robert 15.12.2026). Nur der Grund hinter den Tafeln wechselt; Tafeln, Knöpfe,
   Schrift und Oliv bleiben. Das Tor (tor/tor.py) bindet diese Datei nur ein, wenn die Adresse ?wahl trägt (danach für die
   Sitzung über das Cookie tor-wahl, damit der Wechsel in ein anderes Werkzeug die Fassung behält). Nichts davon ist eingebaut:
   ohne ?wahl sieht jedes Werkzeug aus wie heute. Umschalten mit ← → oder den Pfeilen in der Zählertafel. */
(function () {
  if (window.__grundWahl) return; window.__grundWahl = 1;
  try { document.cookie = 'tor-wahl=1; path=/; SameSite=Strict'; } catch (e) {}

  /* je Fassung: Grund, Licht oben (weicher Schein wie heute), Tiefe unten. Ein heller Lindgrund fiel weg: Glastafeln und Abschnittstitel
     liegen hell direkt auf dem Grund und wären darauf nicht lesbar, ohne dass sich Tafeln oder Schrift ändern. */
  /* Robert 16.12.2026: zehn Farbwelten statt der vier Flächen vom 15.12. Alles bleibt dunkel genug für die helle Schrift, die direkt auf dem Grund
     steht (Abschnittstitel). Muster liegen fest im Grund (kein Weichzeichner, nichts bewegt sich). */
  const svg = (w, h, inhalt) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${inhalt}</svg>`)}")`;
  const WELLE = svg(220, 34, `<path d='M0 17 Q27.5 5 55 17 T110 17 T165 17 T220 17' fill='none' stroke='rgba(214,190,140,.075)' stroke-width='1'/>`);
  const F = [
    { name: 'Heute · Oliv mit Foto' },
    { name: 'Elbe bei Nacht · Nachtblau, Hafenlicht unten rechts', grund: '#07131f', licht: 'rgba(52,96,138,.38)', tief: '#020810',
      bild: f => `radial-gradient(55% 45% at 92% 100%, rgba(214,150,70,.22), transparent 70%), radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Dämmerung · Blau oben, warmes Licht am Boden', grund: '#0c1a2c', licht: 'rgba(60,84,128,.32)', tief: '#3b2716',
      bild: f => `radial-gradient(120% 60% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, #0a1626 0%, #141d31 40%, #2a2228 72%, #3d2a18 100%)` },
    { name: 'Moos · tiefes Grün, Olivlicht oben links', grund: '#0b1811', licht: 'rgba(120,128,62,.30)', tief: '#040a06',
      bild: f => `radial-gradient(70% 60% at 12% 0%, ${f.licht}, transparent 70%), radial-gradient(120% 80% at 50% 0%, rgba(40,72,52,.35), transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Petrol · dunkles Blaugrün', grund: '#05201f', licht: 'rgba(40,110,108,.36)', tief: '#020d0d' },
    { name: 'Ochsenblut · tiefes Rotbraun', grund: '#1d0b0c', licht: 'rgba(110,40,36,.34)', tief: '#0b0405' },
    { name: 'Tabak & Messing · warmes Braun, zwei Lichter', grund: '#1a120a', licht: 'rgba(200,150,80,.20)', tief: '#090603',
      bild: f => `radial-gradient(90% 60% at 50% 0%, ${f.licht}, transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(190,130,60,.14), transparent 70%), radial-gradient(50% 40% at 100% 100%, rgba(190,130,60,.14), transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Schiefer · Blaugrau mit feinem Leinen', grund: '#171e24', licht: 'rgba(110,128,146,.26)', tief: '#0a0e12',
      bild: f => `repeating-linear-gradient(45deg, rgba(255,255,255,.018) 0 1px, transparent 1px 5px), repeating-linear-gradient(-45deg, rgba(0,0,0,.10) 0 1px, transparent 1px 5px), radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Gezeiten · Wellenlinien auf Dunkeloliv', grund: '#11130c', licht: 'rgba(150,140,90,.22)', tief: '#060704',
      bild: f => `${WELLE}, radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Messing-Raster · Anthrazit mit feinem Goldgitter', grund: '#101112', licht: 'rgba(200,170,110,.16)', tief: '#060607',
      bild: f => `repeating-linear-gradient(0deg, rgba(214,190,140,.045) 0 1px, transparent 1px 56px), repeating-linear-gradient(90deg, rgba(214,190,140,.045) 0 1px, transparent 1px 56px), radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
    { name: 'Pflaume · Dunkelviolett, warmes Licht', grund: '#170f1b', licht: 'rgba(120,70,110,.30)', tief: '#08050a',
      bild: f => `radial-gradient(60% 45% at 85% 100%, rgba(200,140,90,.14), transparent 70%), radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})` },
  ];
  const stil = f => {
    const bild = f.bild ? f.bild(f) : `radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})`;
    const G = `background-color: ${f.grund} !important; background-image: ${bild} !important;`;
    /* hohe Gewichtung, weil einzelne Werkzeuge ihren Grund mit !important und langen Wählern setzen */
    return `
html:root, html:root body, html:root body.startoffen.startoffen, html:root body.vx.vx, html:root body.nl.nl { ${G} background-attachment: fixed !important; }
html:root body::before, html:root body.startoffen.startoffen::before { background: radial-gradient(110% 70% at 50% 0%, ${f.licht}, transparent 72%) !important; opacity: .55 !important; }
html:root body .bg.cg-gebacken.cg-gebacken, html:root body .nl-bg.nl-bg, html:root body .dx-bg.dx-bg, html:root body .vx-bg.vx-bg, html:root body .nl-grund.nl-grund { ${G} }
html:root body .bg.cg-gebacken *, html:root body .nl-bg *, html:root body .dx-bg *, html:root body .vx-bg *, html:root body .nl-grund * { visibility: hidden !important; }
html:root body .nl-grund.nl-grund::before, html:root body .nl-grund.nl-grund::after { display: none !important; }
html:root body #start.start.start.start { ${G} }
html:root body [data-gw-tafel] { background-color: #1c1911 !important; }
html:root body .dx-band > .dx-band__v.dx-band__v { background: radial-gradient(110% 70% at 50% 0%, transparent, rgba(0,0,0,.38) 80%) !important; }
html:root body #start.start.start.start::before { background: radial-gradient(110% 70% at 50% 0%, ${f.licht}, transparent 72%) !important; }`;
  };

  function los() {
    /* jede Fassung als <template data-wahl> in der Seite, der Grund trägt data-wahl="grund" */
    const vorhanden = document.querySelector('template[data-wahl-grund]');
    if (!vorhanden) F.forEach((f, i) => {
      const t = document.createElement('template'); t.dataset.wahlGrund = i; t.dataset.wahl = f.name;
      if (f.grund) t.innerHTML = `<style data-wahl-stil>${stil(f)}</style>`;
      document.body.appendChild(t);
    });
    document.documentElement.dataset.wahl = 'grund';
    const ort = document.createElement('style'); ort.id = 'grundWahlStil'; document.head.appendChild(ort);
    const tafel = document.createElement('div'); tafel.id = 'grundWahl';
    tafel.innerHTML = '<button type="button" data-r="-1" aria-label="Vorherige Fassung">←</button><span></span><button type="button" data-r="1" aria-label="Nächste Fassung">→</button>';
    const s = document.createElement('style');
    s.textContent = `#grundWahl{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(18,17,10,.92);box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 0 0 1px rgba(230,214,180,.18);font:500 13px/1 Jost,system-ui,sans-serif;letter-spacing:.04em;color:#efe6d2}
#grundWahl span{padding:0 12px;white-space:nowrap}
#grundWahl button{width:34px;height:34px;border-radius:50%;border:0;cursor:pointer;background:rgba(230,214,180,.14);color:#efe6d2;font:15px/1 system-ui,sans-serif}
#grundWahl button:hover{background:rgba(230,214,180,.28)}
@media (max-width:600px){#grundWahl{bottom:10px;font-size:13px}#grundWahl span{padding:0 6px}}`;
    document.head.appendChild(s); document.body.appendChild(tafel);

    let i = 0;
    try { const m = /[?&]wahl=(\d+)/.exec(location.search); i = m ? +m[1] - 1 : +(sessionStorage.getItem('tide-grund-wahl') || 0); } catch (e) {}
    if (!(i >= 0 && i < F.length)) i = 0;
    const zeige = n => {
      i = (n + F.length) % F.length;
      const t = document.querySelector(`template[data-wahl-grund="${i}"]`);
      ort.textContent = t && t.content.querySelector('style') ? t.content.querySelector('style').textContent : '';
      tafel.querySelector('span').textContent = `${F[i].name} · ${i + 1} / ${F.length} · ← →`;
      try { sessionStorage.setItem('tide-grund-wahl', String(i)); } catch (e) {}
    };
    tafel.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (b) zeige(i + +b.dataset.r); });
    addEventListener('keydown', e => {
      if (e.defaultPrevented || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;   // Pfeile, die ein Werkzeug schon nutzt (Rundgang, Vorschau blättern), bleiben beim Werkzeug
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const z = e.target; if (z && (z.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(z.tagName))) return;
      if (document.querySelector('#ueber .auswahl')) return;   // Druck & Instagram: Pfeile schieben das gewählte Teil
      if (z && z.closest && z.closest('[role="dialog"],dialog,[aria-modal="true"]')) return;
      e.preventDefault(); zeige(i + (e.key === 'ArrowRight' ? 1 : -1));
    });
    zeige(i);
    /* Robert 16.12.2026: «die Kacheln … sollen alle in der Farbe bleiben». Die Tafeln sind durchscheinendes Glas und nahmen bisher die Farbe des
       Grundes an; jede äusserste durchscheinende Tafel bekommt darum den olivfarbenen Grund von heute (#1c1911) als eigenen Boden. */
    const durch = c => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return m && +m[1] < .92; };
    const markiere = () => {
      for (const e of document.querySelectorAll('body *')) {
        if (e.hasAttribute('data-gw-tafel') || e.closest('#grundWahl')) continue;
        const c = getComputedStyle(e); if (parseFloat(c.borderTopLeftRadius) < 10 || c.position === 'fixed') continue;
        const R = e.getBoundingClientRect(); if (R.width < 100 || R.height < 50) continue;
        if (!(durch(c.backgroundColor) || (c.backgroundImage !== 'none' && durch(c.backgroundImage)) || c.backdropFilter !== 'none')) continue;
        if (e.parentElement && e.parentElement.closest('[data-gw-tafel]')) continue;
        e.setAttribute('data-gw-tafel', '');
      }
    };
    let warte = 0; const bald = () => { clearTimeout(warte); warte = setTimeout(markiere, 250); };
    markiere(); addEventListener('load', bald); new MutationObserver(bald).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) los(); else addEventListener('DOMContentLoaded', los);
})();
