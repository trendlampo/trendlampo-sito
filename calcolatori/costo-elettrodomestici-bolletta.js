// Bolletta della luce: quanto costa ogni elettrodomestico al mese - Trend Lampo
// Consumi tipici indicativi, gli stessi dello Short del 15 dicembre 2026. Mese di 30 giorni e 4 settimane.
(function (root) {
  var PREZZO = 0.434; // €/kWh, prezzo di riferimento ARERA ott-dic 2026 (43,43 centesimi, tasse incluse)
  // kwh: consumo per unità; u: unità di misura dell'uso; q: uso di partenza; m: quante unità in un mese per ogni unità d'uso
  var E = [
    { id: 'frigo', n: 'Frigorifero', g: 'Sempre accesi', kwh: 21, u: 'sempre acceso', q: 1, m: 1, fisso: true, on: true },
    { id: 'scalda', n: 'Scaldabagno elettrico', g: 'Sempre accesi', kwh: 120, u: 'sempre collegato', q: 1, m: 1, fisso: true, on: false },
    { id: 'lavatrice', n: 'Lavatrice', g: 'Casa', kwh: 0.8, u: 'lavaggi a settimana', q: 3, m: 4, on: true },
    { id: 'lavast', n: 'Lavastoviglie', g: 'Casa', kwh: 2 / 3, u: 'cicli al giorno', q: 1, m: 30, on: true },
    { id: 'asciuga', n: 'Asciugatrice', g: 'Casa', kwh: 4, u: 'cicli al mese', q: 5, m: 1, on: false },
    { id: 'tv', n: 'TV', g: 'Casa', kwh: 0.1, u: 'ore al giorno', q: 5, m: 30, on: true },
    { id: 'phon', n: 'Phon', g: 'Casa', kwh: 2 / 60, u: 'minuti al giorno', q: 10, m: 30, on: true },
    { id: 'forno', n: 'Forno elettrico', g: 'Cucina', kwh: 1, u: 'ore al giorno', q: 1, m: 30, on: true },
    { id: 'micro', n: 'Microonde', g: 'Cucina', kwh: 1 / 60, u: 'minuti al giorno', q: 10, m: 30, on: true },
    { id: 'frigg', n: 'Friggitrice ad aria', g: 'Cucina', kwh: 0.46875, u: 'volte a settimana', q: 4, m: 4, on: false },
    { id: 'caffe', n: 'Macchina del caffè', g: 'Cucina', kwh: 0.06, u: 'caffè al giorno', q: 3, m: 30, on: true },
    { id: 'boll', n: 'Bollitore elettrico', g: 'Cucina', kwh: 0.1, u: 'volte al giorno', q: 2, m: 30, on: false },
    { id: 'stufa', n: 'Stufetta elettrica 2000 W', g: 'Inverno e Natale', kwh: 2, u: 'ore al giorno', q: 3, m: 30, on: false },
    { id: 'coperta', n: 'Coperta elettrica', g: 'Inverno e Natale', kwh: 0.06, u: 'ore a notte', q: 8, m: 30, on: false },
    { id: 'led', n: 'Luci di Natale LED', g: 'Inverno e Natale', kwh: 0.01, u: 'ore al giorno', q: 8, m: 30, on: false },
    { id: 'inc', n: 'Luci di Natale a incandescenza', g: 'Inverno e Natale', kwh: 0.1, u: 'ore al giorno', q: 8, m: 30, on: false },
    { id: 'presepe', n: 'Presepe con luci e motorini', g: 'Inverno e Natale', kwh: 0.015, u: 'ore al giorno', q: 8, m: 30, on: false }
  ];
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function kwhMese(e, q) { return e.fisso ? e.kwh : e.kwh * q * e.m; }
  function costo(e, q, prezzo) { return r2(kwhMese(e, q) * prezzo); }
  function euro(x) { return r2(x).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
  root.TLLUCE = { E: E, PREZZO: PREZZO, kwhMese: kwhMese, costo: costo, euro: euro };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function num(v) { var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) || x < 0 ? 0 : x; }
  var html = '', gruppo = '';
  E.forEach(function (e) {
    if (e.g !== gruppo) { gruppo = e.g; html += '<div class="grp">' + gruppo + '</div>'; }
    html += '<div class="el" id="row-' + e.id + '"><label class="nome"><input type="checkbox" id="on-' + e.id + '"' + (e.on ? ' checked' : '') + '> ' + e.n + '</label>' +
      (e.fisso ? '<span class="uso fisso">' + e.u + '</span>'
        : '<span class="uso"><input type="number" inputmode="decimal" min="0" step="any" id="q-' + e.id + '" value="' + e.q + '" aria-label="' + e.n + ': ' + e.u + '"> <span>' + e.u + '</span></span>') +
      '<span class="costo" id="c-' + e.id + '"></span></div>';
  });
  $('lista').innerHTML = html;
  function render() {
    var p = num($('prezzo').value);
    if (!(p > 0)) { $('out').innerHTML = '<span class="hint">👆 Scrivi quanto paghi la luce al kWh (lo trovi in bolletta).</span>'; return; }
    var tot = 0, kwh = 0, top = null;
    E.forEach(function (e) {
      var on = $('on-' + e.id).checked, q = e.fisso ? 1 : num($('q-' + e.id).value), c = costo(e, q, p);
      $('row-' + e.id).className = 'el' + (on ? '' : ' off');
      $('c-' + e.id).textContent = euro(c);
      if (on) { tot += c; kwh += kwhMese(e, q); if (!top || c > top.c) top = { n: e.n, c: c }; }
    });
    tot = r2(tot);
    if (!top) { $('out').innerHTML = '<span class="hint">👆 Metti la spunta sugli elettrodomestici che usi.</span>'; return; }
    $('out').innerHTML = '<div class="big">' + euro(tot) + ' <small>al mese</small></div><div class="sub">circa ' + euro(tot * 12) + ' in un anno, per ' + Math.round(kwh) + ' kWh al mese. Il più caro: <strong>' + top.n + '</strong> (' + euro(top.c) + ' al mese).</div>';
  }
  $('prezzo').addEventListener('input', render);
  $('lista').addEventListener('input', render);
  $('lista').addEventListener('change', render);
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/costo-elettrodomestici-bolletta.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
