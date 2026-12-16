// Calcolatore stipendio netto 2027 - Trend Lampo
(function (root) {
  var INPS = 0.0919;
  function calcola(ral, anno, add, mens) {
    var s2 = anno === 2027 ? 55000 : 50000;
    var contr = ral * INPS, R = ral - contr, t = 0;
    [[0, 28000, .23], [28000, s2, .33], [s2, 1e12, .43]].forEach(function (s) { if (R > s[0]) t += (Math.min(R, s[1]) - s[0]) * s[2]; });
    var d = R <= 15000 ? 1955 : R <= 28000 ? 1910 + 1190 * (28000 - R) / 13000 : R <= 50000 ? 1910 * (50000 - R) / 22000 : 0;
    if (R > 25000 && R <= 35000) d += 65;
    var ult = R > 20000 && R <= 32000 ? 1000 : R > 32000 && R <= 40000 ? 1000 * (40000 - R) / 8000 : 0;
    var bonus = R <= 20000 ? R * (R <= 8500 ? .071 : R <= 15000 ? .053 : .048) : 0;
    var irpef = Math.max(0, t - d - ult);
    var ad = irpef > 0 ? R * add / 100 : 0;
    var netto = ral - contr - irpef - ad + bonus;
    return { ral: ral, contr: contr, irpef: irpef, add: ad, bonus: bonus, netto: netto, mese: netto / mens, lordoMese: ral / mens };
  }
  root.TLStip = { calcola: calcola };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function eur(n, dec) { var s = Math.abs(n).toFixed(dec).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + i + (dec ? ',' + s[1] : ''); }
  function num(v) { v = String(v).trim().replace(/\s|€/g, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); else v = v.replace(',', '.'); return parseFloat(v); }
  function val(n) { var r = document.querySelector('input[name=' + n + ']:checked'); return r ? +r.value : 0; }
  function render() {
    var p = num($('ral').value);
    if (!$('ral').value.trim()) { $('out').innerHTML = '<span class="hint">👆 Scrivi il lordo annuo (RAL) o tocca un esempio.</span>'; return; }
    if (!p || p < 5000 || p > 300000) { $('out').innerHTML = '<span class="hint">Scrivi una cifra tra 5.000 e 300.000 euro lordi l\'anno.</span>'; return; }
    var mens = val('mens') || 13, c = calcola(p, 2027, +$('add').value, mens), c6 = calcola(p, 2026, +$('add').value, mens);
    var diff = c.netto - c6.netto;
    $('out').innerHTML = '<div style="font-weight:700">Nel 2027 ti arrivano circa</div>' +
      '<div class="big">' + eur(c.mese, 0) + ' € <small>netti al mese</small></div>' +
      '<div class="sub">su ' + mens + ' mensilità · ' + eur(c.netto, 0) + ' € netti l\'anno · lordo ' + eur(c.lordoMese, 0) + ' € al mese</div>' +
      '<div class="grid">' +
      '<div class="cell"><div class="l">Contributi INPS (9,19%)</div><div class="v">−' + eur(c.contr, 0) + ' €</div></div>' +
      '<div class="cell"><div class="l">IRPEF netta</div><div class="v">−' + eur(c.irpef, 0) + ' €</div></div>' +
      '<div class="cell"><div class="l">Addizionali (stima)</div><div class="v">−' + eur(c.add, 0) + ' €</div></div>' +
      '<div class="cell"><div class="l">Somma esente taglio cuneo</div><div class="v">+' + eur(c.bonus, 0) + ' €</div></div>' +
      '</div><div class="note">' + (diff > 1 ? 'Rispetto al 2026 guadagni ' + eur(diff, 0) + ' € l\'anno grazie al taglio IRPEF (secondo scaglione fino a 55.000 €).' : 'Rispetto al 2026 non cambia: il taglio IRPEF 2027 conta solo sopra 50.000 € di reddito imponibile.') + ' Valori annui.</div>';
  }
  $('ral').addEventListener('input', render); $('add').addEventListener('change', render);
  [].forEach.call(document.querySelectorAll('input[name=mens]'), function (r) { r.addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $('ral').value = eur(+b.dataset.v, 0); render(); }); });
  $('cp').addEventListener('click', function () { var u = 'https://trendlampo.it/calcolatori/stipendio-netto-2027.html', b = this; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); }); });
})(typeof window !== 'undefined' ? window : globalThis);
