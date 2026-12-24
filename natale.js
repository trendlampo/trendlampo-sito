// Trend Lampo – vestito di Natale.
// Si accende da solo dal 1° dicembre al 6 gennaio compreso (Epifania), poi si spegne: non serve toglierlo.
// Cosa fa: luci sotto il menu, neve nella testata, alberello accanto al nome, fascia di auguri sotto la testata.
// Non copre i contenuti né la pubblicità: la neve sta solo nella testata e non riceve clic.
(function () {
  if (window.__tlNatale) return; window.__tlNatale = 1;
  var oggi = window.__tlNataleData || new Date(), m = oggi.getMonth(), g = oggi.getDate();
  if (!(m === 11 || (m === 0 && g <= 6))) return;

  function augurio() {
    if (m === 11 && g < 24) return 'Buone feste';
    if (m === 11 && g === 24) return 'Buona Vigilia';
    if (m === 11 && g <= 26) return 'Buon Natale';
    if (m === 11 && g === 31) return 'Buona fine anno';
    if (m === 0 && g === 1) return 'Buon anno';
    if (m === 0 && g === 6) return 'Buona Epifania';
    return 'Buone feste';
  }

  function luci(colori) { // colori: 4 lampadine, '' = spenta in questo strato
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="26" viewBox="0 0 240 26">';
    for (var i = 0; i < 4; i++) {
      if (!colori[i]) continue;
      var x = 30 + i * 60;
      s += '<circle cx="' + x + '" cy="15" r="10" fill="' + colori[i] + '" opacity=".28"/>'
        + '<rect x="' + (x - 2.5) + '" y="5" width="5" height="4" rx="1" fill="#2a2a2a"/>'
        + '<ellipse cx="' + x + '" cy="15" rx="4.6" ry="6.4" fill="' + colori[i] + '" stroke="#0b0b0b" stroke-opacity=".45" stroke-width="1"/>';
    }
    return 'url("data:image/svg+xml,' + encodeURIComponent(s + '</svg>') + '")';
  }
  var filo = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="26" viewBox="0 0 240 26"><path d="M0 2 Q30 12 60 2 T120 2 T180 2 T240 2" fill="none" stroke="#1d6b33" stroke-width="2"/></svg>') + '")';
  var R = '#e0141e', V = '#22b14c', B = '#ffffff', A = '#2f8bff';

  var css = ''
    + '.tln-luci{position:absolute;left:0;right:0;top:100%;height:26px;pointer-events:none;z-index:4;background:' + filo + ' repeat-x 0 0}'
    + '.tln-luci i{position:absolute;inset:0;background-repeat:repeat-x;animation:tln-a 1.8s ease-in-out infinite alternate}'
    + '.tln-luci i+i{animation-name:tln-b}'
    + '@keyframes tln-a{0%{opacity:1}100%{opacity:.35}}@keyframes tln-b{0%{opacity:.35}100%{opacity:1}}'
    + '.tln-neve{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}'
    + '.tln-albero{position:absolute;right:-15px;top:-8px;font-size:15px;line-height:1;transform:rotate(14deg);font-style:normal;pointer-events:none}'
    + '.tln-fascia{background:#b3121b;color:#fff;text-align:center;font:700 16px/1.35 Montserrat,system-ui,sans-serif;padding:10px max(5vw,16px);border-top:3px solid #FFD400;border-bottom:3px solid #FFD400}'
    + '.tln-fascia b{font-weight:900;font-style:italic;color:#FFD400;font-size:18px;margin-right:6px}'
    + '.tln-fascia span{white-space:nowrap}'
    + '@media(max-width:600px){.tln-fascia{font-size:14px}.tln-fascia b{display:block;margin:0 0 2px}}'
    + '@media(prefers-reduced-motion:reduce){.tln-luci i{animation:none;opacity:1}}';

  function avvia() {
    if (document.querySelector('.tln-luci')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var nav = document.querySelector('nav'), testa = document.querySelector('header');

    if (nav) {
      if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
      var l = document.createElement('div'); l.className = 'tln-luci'; l.setAttribute('aria-hidden', 'true');
      l.innerHTML = '<i style="background-image:' + luci([R, '', V, '']).replace(/"/g, '&quot;') + '"></i><i style="background-image:' + luci(['', B, '', A]).replace(/"/g, '&quot;') + '"></i>';
      nav.appendChild(l);
      var marca = nav.querySelector('.brand');
      if (marca) { if (getComputedStyle(marca).position === 'static') marca.style.position = 'relative'; var a = document.createElement('span'); a.className = 'tln-albero'; a.setAttribute('aria-hidden', 'true'); a.textContent = '🎄'; marca.appendChild(a); }
    }

    if (testa) {
      var f = document.createElement('div'); f.className = 'tln-fascia';
      f.innerHTML = '<b>🎄 ' + augurio() + ' da Trend Lampo</b><span>L\'informazione chiara</span> <span>è un bene di tutti</span>';
      testa.insertAdjacentElement('afterend', f);
      neve(testa);
    }
  }

  function neve(testa) {
    if (getComputedStyle(testa).position === 'static') testa.style.position = 'relative';
    var c = document.createElement('canvas'); c.className = 'tln-neve'; c.setAttribute('aria-hidden', 'true'); testa.appendChild(c);
    var x = c.getContext('2d'), W = 0, H = 0, fiocchi = [], attiva = true, visibile = true, ultimo = 0, inCorso = false;
    var fermo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function misura() {
      var r = testa.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; c.width = Math.round(W * d); c.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(14, Math.min(46, Math.round(W * H / 14000)));
      while (fiocchi.length < n) fiocchi.push({ x: Math.random() * W, y: Math.random() * H, r: 1.6 + Math.random() * 2.6, v: 14 + Math.random() * 26, f: Math.random() * 6.28 });
      fiocchi.length = n;
    }
    function disegna(t) {
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < fiocchi.length; i++) {
        var k = fiocchi[i], px = k.x + Math.sin(t / 1400 + k.f) * 12;
        x.beginPath(); x.arc(px, k.y, k.r, 0, 6.2832);
        x.fillStyle = 'rgba(255,255,255,.95)'; x.fill();
        x.lineWidth = 1; x.strokeStyle = 'rgba(11,11,11,.16)'; x.stroke();
      }
    }
    function giro(t) {
      if (!attiva || !visibile) { ultimo = 0; inCorso = false; return; }
      var dt = ultimo ? Math.min(60, t - ultimo) / 1000 : 0; ultimo = t;
      for (var i = 0; i < fiocchi.length; i++) { var k = fiocchi[i]; k.y += k.v * dt; if (k.y > H + 6) { k.y = -6; k.x = Math.random() * W; } }
      disegna(t); requestAnimationFrame(giro);
    }
    function riparti() { if (!fermo && attiva && visibile && !inCorso) { inCorso = true; requestAnimationFrame(giro); } }
    misura(); disegna(0);
    addEventListener('resize', function () { misura(); disegna(0); });
    document.addEventListener('visibilitychange', function () { attiva = !document.hidden; riparti(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visibile = e[0].isIntersecting; riparti(); }).observe(testa);
    riparti();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
