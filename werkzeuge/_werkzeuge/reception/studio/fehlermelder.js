/* Fehler von La Réception mitschreiben, bevor irgendetwas anderes läuft (Master R03, Vorlage Le Bureau des Rivage): liest pruefung.html */
/* Prüfung 07.12.2026 reception-F78: nicht mehr direkt in localStorage, sondern über den Speicher von ts-sicher (Präfix des Werkzeugs, wirft nie), höchstens 10 Einträge; der alte Schlüssel «reception-fehler» wird geräumt */
(function(){var zahl=0,P='tide-reception:',K=P+'fehler',L0;function ablage(){if(L0===undefined){L0=null;try{if(window.TS_SICHER&&TS_SICHER.speicher)L0=TS_SICHER.speicher(P)}catch(e){}}return L0}
try{localStorage.removeItem('reception-fehler')}catch(e){}
function merk(t){t=String(t);if(/ResizeObserver loop|Load failed|access control|abort|NetworkError|Failed to fetch/i.test(t)||++zahl>20)return;/* Nur Fehler protokollieren, höchstens 20 je Seite */
try{var L=ablage();if(L){var a=JSON.parse(L.getItem(K)||'[]');a.push({zeit:new Date().toISOString(),text:t.slice(0,300)});L.setItem(K,JSON.stringify(a.slice(-10)))}}catch(e){}
try{fetch('api/fehler',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t.slice(0,600)}),keepalive:true}).catch(function(){})}catch(e){}}
window.addEventListener('error',function(e){merk((e.message||'Fehler')+' · '+(e.filename||'').split('/').pop()+':'+(e.lineno||''))});
window.addEventListener('unhandledrejection',function(e){merk('Versprechen: '+((e.reason&&e.reason.message)||e.reason))});window.receptionMerk=merk})();
