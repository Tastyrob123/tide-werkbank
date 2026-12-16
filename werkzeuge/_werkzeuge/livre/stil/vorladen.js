/* livre-F07 (09.12.2026): Die Fotos weiter unten im Style guide (loading="lazy") wurden erst beim Scrollen geladen und entschlüsselt; das gab in WebKit
   einzelne Bilder über 50 ms (Nachprüfung: b13, b05, b36, b21, b15, b23, b20, b10, b18 «nachgeladen»). Nach dem Laden der Seite holt dieses Skript sie in
   Ruhepausen einzeln und entschlüsselt sie vorab. Aussehen und Auftritte bleiben gleich. */
(function () {
  if (matchMedia('print').matches) return;
  const ruhe = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 600 }) : f => setTimeout(f, 120);
  function los() {
    const liste = [...document.querySelectorAll('img[loading="lazy"]')];
    (function naechstes() {
      const img = liste.shift(); if (!img) return;
      ruhe(() => {
        img.loading = 'eager';
        const weiter = () => setTimeout(naechstes, 30);
        (img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }))
          .then(() => (img.decode ? img.decode() : null)).catch(() => {}).then(weiter);
      });
    })();
  }
  if (document.readyState === 'complete') setTimeout(los, 400); else addEventListener('load', () => setTimeout(los, 400), { once: true });
})();
