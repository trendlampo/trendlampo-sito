/* Trend Lampo – Pieno di benzina, diesel o GPL: quanto spendi nella tua regione.
   I prezzi stanno in pieno-benzina-diesel-prezzi.js (window.TL_PREZZI). */
(function (g) {
  var NOMI = ['benzina', 'diesel', 'GPL'];
  function r2(x) { return Math.round(x * 100) / 100; }
  // P = dati prezzi, reg = regione, c = 0 benzina / 1 diesel / 2 GPL, litri, pieni al mese
  function calcola(P, reg, c, litri, pieni) {
    var p = P.regioni[reg][c], costo = r2(p * litri);
    var min = null, max = null;
    Object.keys(P.regioni).forEach(function (k) {
      var v = P.regioni[k][c];
      if (!min || v < min.p) min = { r: k, p: v };
      if (!max || v > max.p) max = { r: k, p: v };
    });
    var out = {
      prezzo: p, costo: costo,
      auto: r2(P.autostrada[c] * litri), piuAuto: r2(P.autostrada[c] * litri - costo),
      italia: r2(P.italia[c] * litri), vsItalia: r2(costo - P.italia[c] * litri),
      min: min, max: max, vsMin: r2(costo - min.p * litri),
      prima: P.prima.prezzi[c] == null ? null : r2(P.prima.prezzi[c] * litri),
      mese: pieni > 0 ? r2(costo * pieni) : null,
      anno: pieni > 0 ? r2(costo * pieni * 12) : null
    };
    out.vsPrima = out.prima == null ? null : r2(out.prima - P.italia[c] * litri); // risparmio medio Italia
    return out;
  }
  g.TLPieno = { calcola: calcola };
  if (typeof document === 'undefined') return;

  var P = g.TL_PREZZI, $ = function (id) { return document.getElementById(id); };
  function num(v) { var n = parseFloat(String(v || '').replace(/\s|€/g, '').replace(',', '.')); return isNaN(n) || n < 0 ? 0 : n; }
  function eur(x) { var n = Math.abs(x), s = n.toFixed(2).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (x < 0 ? '-' : '') + s.join(',') + ' €'; }
  function lit(x) { return x.toFixed(3).replace('.', ',') + ' €/l'; }
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }

  var sel = $('reg');
  Object.keys(P.regioni).forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; sel.appendChild(o); });
  try { var s = localStorage.getItem('tl_pieno_reg'); if (s && P.regioni[s]) sel.value = s; } catch (e) {}
  [].forEach.call(document.querySelectorAll('.quando'), function (x) { x.textContent = P.data + ', ore ' + P.ora; });

  function render() {
    var reg = sel.value, c = +radio('carb'), modo = radio('modo');
    try { localStorage.setItem('tl_pieno_reg', reg); } catch (e) {}
    var p = P.regioni[reg][c], litri;
    if (modo === 'euro') { litri = num($('euro').value) / p; $('fl').hidden = true; $('fe').hidden = false; }
    else { litri = num($('litri').value); $('fl').hidden = false; $('fe').hidden = true; }
    var pieni = Math.max(0, Math.round(num($('pieni').value)));
    if (!(litri > 0)) { $('out').innerHTML = '<div class="hint">Scrivi quanti litri metti (di solito 40-50 per un pieno).</div>'; $('res').innerHTML = ''; return; }
    var r = calcola(P, reg, c, litri, pieni), nome = NOMI[c], art = ['La benzina', 'Il diesel', 'Il GPL'][c];
    var h;
    if (modo === 'euro') h = '<div class="big">' + litri.toFixed(1).replace('.', ',') + ' <small>litri</small></div><div class="sub">Con ' + eur(num($('euro').value)) + ' di ' + nome + ' in ' + reg + ' metti ' + litri.toFixed(1).replace('.', ',') + ' litri (' + lit(r.prezzo) + ').</div>';
    else h = '<div class="big">' + eur(r.costo) + '</div><div class="sub">' + litri.toFixed(0) + ' litri di ' + nome + ' in ' + reg + ', al prezzo medio di oggi: ' + lit(r.prezzo) + (c === 2 ? ' (servito)' : ' (self)') + '.</div>';
    h += '<div class="grid">';
    h += '<div class="cell"><div class="l">Stesso pieno in autostrada (media Italia)</div><div class="v">' + eur(r.auto) + '</div></div>';
    h += '<div class="cell"><div class="l">Stesso pieno con la media Italia</div><div class="v">' + eur(r.italia) + '</div></div>';
    if (r.vsPrima != null) h += '<div class="cell"><div class="l">Rispetto al ' + P.prima.data + ' (media Italia)</div><div class="v">' + (r.vsPrima >= 0 ? eur(r.vsPrima) + ' in meno' : eur(-r.vsPrima) + ' in più') + '</div></div>';
    if (r.mese != null) h += '<div class="cell"><div class="l">' + pieni + (pieni === 1 ? ' pieno' : ' pieni') + ' al mese</div><div class="v">' + eur(r.mese) + ' <small style="font-size:14px">(' + eur(r.anno) + ' l\'anno)</small></div></div>';
    h += '</div>';
    $('out').innerHTML = h;

    var t = '';
    if (r.vsMin > 0.005) t += '<div class="r forse"><div class="h"><span class="badge">CONFRONTO</span>' + eur(r.vsMin) + ' in più che nella regione meno cara</div><div class="d">' + art + ' costa meno in ' + r.min.r + ' (' + lit(r.min.p) + '), di più in ' + r.max.r + ' (' + lit(r.max.p) + ').</div></div>';
    else t += '<div class="r si"><div class="h"><span class="badge">TOP</span>La tua è la regione più conveniente</div><div class="d">Oggi ' + ['la benzina', 'il diesel', 'il GPL'][c] + ' costa meno proprio in ' + reg + ' (' + lit(r.prezzo) + ').</div></div>';
    t += '<div class="r si"><div class="h"><span class="badge">COSA FARE</span>Fai il pieno prima dell\'autostrada</div><div class="d">In autostrada lo stesso pieno costa in media ' + eur(r.piuAuto) + ' in più. Prima di partire cerca il distributore più economico vicino a te su <a href="https://carburanti.mise.gov.it/ospzSearch/home" target="_blank" rel="noopener">Osservaprezzi carburanti del Ministero</a>.</div></div>';
    t += '<div class="r forse"><div class="h"><span class="badge">ATTENZIONE</span>Sono prezzi medi</div><div class="d">Ogni distributore ha il suo prezzo e cambia ogni giorno: questi sono i prezzi medi rilevati dal Ministero il ' + P.data + ' alle ' + P.ora + '.</div></div>';
    $('res').innerHTML = t;
  }
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function (x) { x.addEventListener('change', render); });
  ['reg', 'litri', 'euro', 'pieni'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.addEventListener('click', function () { $('litri').value = b.getAttribute('data-l'); render(); }); });
  [].forEach.call(document.querySelectorAll('[data-e]'), function (b) { b.addEventListener('click', function () { $('euro').value = b.getAttribute('data-e'); render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/pieno-benzina-diesel-quanto-spendi.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
