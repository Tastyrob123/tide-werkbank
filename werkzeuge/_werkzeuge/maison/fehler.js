document.documentElement.classList.add('js', 'ts-an');
(function(){var zahl=0;function kanal(t){try{if(window.TS_SICHER)TS_SICHER.melden('Control panel · '+t)}catch(e){}}
function merk(t,raus){t=String(t);window.MAISON_FEHLER=t;if(++zahl>20||/Load failed|access control|abort|NetworkError|Failed to fetch/i.test(t))return;
try{var a=JSON.parse(localStorage.getItem('catgun_werkzeuge_fehler')||'[]');a.unshift({zeit:new Date().toISOString(),art:'maison',text:('Control panel: '+t).slice(0,400),ort:location.pathname});localStorage.setItem('catgun_werkzeuge_fehler',JSON.stringify(a.slice(0,30)))}catch(e){}
if(raus)kanal(t)}
window.addEventListener('error',function(e){var el=e.target;if(el&&el.tagName==='SCRIPT'){var t='The file '+String(el.getAttribute('src')||'').split('?')[0]+' could not be loaded.';window.MAISON_FEHLER=t;kanal(t);return}
if(el&&el!==window&&el.tagName){var u=String(el.currentSrc||el.src||el.href||'').split('?')[0].split('/').pop();if(u)merk('The file '+u+' could not be loaded.',false);return}
if(!e.message&&!e.filename)return;merk((e.message||'Error')+' · '+(e.filename||'').split('/').pop()+':'+(e.lineno||''),false)},true);
function bereit(){return !!(window.MAISON_ENDE&&window.DASH_BEREIT)}
function zu(){var t=document.getElementById('tuer');if(t&&!t.hidden&&bereit())t.hidden=true;else if(t&&!t.hidden)setTimeout(zu,400)}
function tuer(){if(bereit())return;var t=document.getElementById('tuer');if(!t||!t.hidden)return;
document.documentElement.classList.remove('js');document.getElementById('tuer-t').textContent=window.MAISON_FEHLER||'The program of the page did not finish.';t.hidden=false;
kanal('Tür beim Start: '+(window.MAISON_FEHLER||'nicht durchgelaufen'));setTimeout(zu,400)}
window.addEventListener('load',function(){if(!window.MAISON_ENDE)tuer()});setTimeout(tuer,12000);})();
