// Trend Lampo – registrazione web app e pulsante "Installa l'app"
(function(){
  // vestito di Natale, dal 1° dicembre al 6 gennaio: vedi /natale.js (si spegne da solo)
  (function(){ var d = new Date(), m = d.getMonth(); if (m === 11 || (m === 0 && d.getDate() <= 6)) { var s = document.createElement('script'); s.src = '/natale.js'; document.head.appendChild(s); } })();
  if ('serviceWorker' in navigator) { addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); }); }
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  var chiuso = false; try { chiuso = localStorage.getItem('tl-install-chiuso') === '1'; } catch(e) {}
  if (chiuso) return;
  var css = '#tl-inst{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;display:flex;align-items:center;gap:12px;background:#0b0b0b;color:#fff;border:3px solid #FFD400;border-radius:14px;padding:10px 12px;font:600 15px/1.35 Montserrat,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:520px;margin:0 auto}'
    + '#tl-inst img{width:44px;height:44px;border-radius:10px;flex:none}#tl-inst p{margin:0;flex:1}#tl-inst button{font:inherit;border:0;border-radius:8px;padding:10px 14px;cursor:pointer}'
    + '#tl-inst .si{background:#FFD400;color:#0b0b0b;font-weight:900}#tl-inst .no{background:transparent;color:#bbb;padding:10px 6px}';
  function banner(testo, azione) {
    if (document.getElementById('tl-inst')) return;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    var d = document.createElement('div'); d.id = 'tl-inst'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', "Installa l'app Trend Lampo");
    d.innerHTML = '<img src="/icone/icona-192.png" alt=""><p>' + testo + '</p>' + (azione ? '<button class="si">Installa</button>' : '') + '<button class="no" aria-label="Chiudi">✕</button>';
    document.body.appendChild(d);
    d.querySelector('.no').onclick = function(){ d.remove(); try { localStorage.setItem('tl-install-chiuso', '1'); } catch(e) {} };
    if (azione) d.querySelector('.si').onclick = function(){ azione(); d.remove(); };
  }
  addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); var ev = e;
    setTimeout(function(){ banner("<b>Trend Lampo</b> sul telefono: le notizie utili a un tocco.", function(){ ev.prompt(); }); }, 4000);
  });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && /safari/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  if (ios) setTimeout(function(){ banner("Installa <b>Trend Lampo</b>: tocca <b>Condividi</b> ⬆️ e poi <b>Aggiungi alla schermata Home</b>."); }, 4000);
})();
