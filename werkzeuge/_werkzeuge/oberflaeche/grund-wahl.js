/* TIDE · Hintergrund-Fassungen zum Ansehen (Robert 15.12.2026). Nur der Grund hinter den Tafeln wechselt; Tafeln, Knöpfe,
   Schrift und Oliv bleiben. Das Tor (tor/tor.py) bindet diese Datei nur ein, wenn die Adresse ?wahl trägt (danach für die
   Sitzung über das Cookie tor-wahl, damit der Wechsel in ein anderes Werkzeug die Fassung behält). Nichts davon ist eingebaut:
   ohne ?wahl sieht jedes Werkzeug aus wie heute. Umschalten mit ← → oder den Pfeilen in der Zählertafel. */
(function () {
  if (window.__grundWahl) return; window.__grundWahl = 1;
  try { document.cookie = 'tor-wahl=1; path=/; SameSite=Strict'; } catch (e) {}

  /* je Fassung: Grund, Licht oben (weicher Schein wie heute), Tiefe unten. Ein heller Lindgrund fiel weg: Glastafeln und Abschnittstitel
     liegen hell direkt auf dem Grund und wären darauf nicht lesbar, ohne dass sich Tafeln oder Schrift ändern. */
  const F = [
    { name: 'Heute · Oliv' },
    { name: 'Dunkles Elbblau', grund: '#021c2c', licht: 'rgba(40,98,132,.42)', tief: '#000e19' },
    { name: 'Nachtblau wie die Agenturseite', grund: '#131426', licht: 'rgba(66,70,118,.42)', tief: '#080915' },
    { name: 'Fast Schwarz · Kiefer', grund: '#050a07', licht: 'rgba(36,54,44,.5)', tief: '#020403' },
    { name: 'Kühles Graugrün', grund: '#273732', licht: 'rgba(84,112,104,.45)', tief: '#16221f' },
  ];
  const stil = f => {
    const bild = `radial-gradient(120% 80% at 50% 0%, ${f.licht}, transparent 70%), linear-gradient(180deg, ${f.grund} 35%, ${f.tief})`;
    const G = `background-color: ${f.grund} !important; background-image: ${bild} !important;`;
    /* hohe Gewichtung, weil einzelne Werkzeuge ihren Grund mit !important und langen Wählern setzen */
    return `
html:root, html:root body, html:root body.startoffen.startoffen, html:root body.vx.vx, html:root body.nl.nl { ${G} background-attachment: fixed !important; }
html:root body::before, html:root body.startoffen.startoffen::before { background: radial-gradient(110% 70% at 50% 0%, ${f.licht}, transparent 72%) !important; opacity: .55 !important; }
html:root body .bg.cg-gebacken.cg-gebacken, html:root body .nl-bg.nl-bg, html:root body .dx-bg.dx-bg, html:root body .vx-bg.vx-bg, html:root body .nl-grund.nl-grund { ${G} }
html:root body .bg.cg-gebacken *, html:root body .nl-bg *, html:root body .dx-bg *, html:root body .vx-bg *, html:root body .nl-grund * { visibility: hidden !important; }
html:root body .nl-grund.nl-grund::before, html:root body .nl-grund.nl-grund::after { display: none !important; }
html:root body #start.start.start.start { ${G} }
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
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const z = e.target; if (z && (z.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(z.tagName))) return;
      if (document.querySelector('#ueber .auswahl')) return;   // Druck & Instagram: Pfeile schieben das gewählte Teil
      e.preventDefault(); e.stopPropagation(); zeige(i + (e.key === 'ArrowRight' ? 1 : -1));
    }, true);
    zeige(i);
  }
  if (document.body) los(); else addEventListener('DOMContentLoaded', los);
})();
