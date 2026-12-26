/* Trend Lampo - Meteo Capodanno 2027: la tua citta'. I numeri stanno nel file -dati.js */
(function (g) {
  function stato(p) { return p >= 60 ? 'probabile' : p >= 40 ? 'incerta' : 'poco probabile'; }
  g.TLMeteo = { stato: stato };
  if (typeof document === 'undefined') return;
  var P = g.TL_METEO, $ = function (id) { return document.getElementById(id); };
  function esc(s) { return s.replace(/'/g, '&#39;'); }
  function radio(n) { return document.querySelector('input[name=' + n + ']:checked').value; }
  function gradi(t) { return t.replace('-', '–') + ' gradi'; }
  var nomi = Object.keys(P.citta).sort(function (a, b) { return a.localeCompare(b, 'it'); });
  nomi.forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; $('citta').appendChild(o); });
  $('citta').value = 'Napoli';
  try { var s = localStorage.getItem('tl_meteo_citta'); if (s && P.citta[s]) $('citta').value = s; } catch (e) {}
  [].forEach.call(document.querySelectorAll('.quando'), function (x) { x.textContent = P.data + ', ore ' + P.ora; });
  $('righe').innerHTML = nomi.map(function (k) { var c = P.citta[k]; return '<tr><td><strong>' + esc(k) + '</strong></td><td>' + stato(c[0]) + ' (' + c[0] + '%)</td><td>' + c[1].replace('-', '–') + '°</td><td>' + stato(c[2]) + ' (' + c[2] + '%)</td></tr>'; }).join('');
  function render() {
    var k = $('citta').value, c = P.citta[k], fuori = radio('dove') === 'fuori', s = stato(c[0]);
    try { localStorage.setItem('tl_meteo_citta', k); } catch (e) {}
    $('out').innerHTML = '<div class="big">Pioggia ' + s + '</div><div class="sub">' + esc(k) + ', giovedì 31 dicembre: piove in ' + c[0] + ' scenari su 100.</div>' +
      '<div class="grid"><div class="cell"><div class="l">Massima del 31 dicembre</div><div class="v">' + gradi(c[1]) + '</div></div>' +
      '<div class="cell"><div class="l">1° gennaio: pioggia ' + stato(c[2]) + '</div><div class="v">' + c[2] + '%</div></div>' +
      '<div class="cell"><div class="l">Massima del 1° gennaio</div><div class="v">' + gradi(c[3]) + '</div></div></div>';
    var cls = s === 'probabile' ? 'no' : s === 'incerta' ? 'forse' : 'si', h, d;
    if (fuori) {
      if (s === 'probabile') { h = 'Porta l\'ombrello e prepara un posto al coperto'; d = 'La pioggia nella giornata è probabile. Può cadere anche di giorno e fermarsi prima di mezzanotte: l\'orario si capirà meglio dal 29 dicembre.'; }
      else if (s === 'incerta') { h = 'Decidi più avanti'; d = 'Oggi la pioggia può esserci come non esserci. Tieni l\'ombrello pronto e ricontrolla dal 29 dicembre.'; }
      else { h = 'Per ora è una buona notizia'; d = 'La pioggia è poco probabile, ma non esclusa. Vestiti caldo: di notte fa più freddo della massima scritta qui sopra.'; }
    } else { h = 'Festeggi al chiuso: pensa solo al viaggio'; d = s === 'poco probabile' ? 'La pioggia è poco probabile. Se torni tardi in auto, attento al freddo e alla nebbia.' : 'Se ti sposti in auto, la strada può essere bagnata: parti prima e vai piano.'; }
    $('res').innerHTML = '<div class="r ' + cls + '"><div class="h"><span class="badge">COSA FARE</span>' + h + '</div><div class="d">' + d + '</div></div>' +
      '<div class="r forse"><div class="h"><span class="badge">ATTENZIONE</span>È una previsione: può cambiare</div><div class="d">Dati del ' + P.data + ', ore ' + P.ora + '. Per le allerte guarda solo il <a href="https://www.protezionecivile.gov.it/" target="_blank" rel="noopener">sito della Protezione Civile</a>.</div></div>';
  }
  $('citta').addEventListener('change', render);
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function (x) { x.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/meteo-capodanno-2027-la-tua-citta.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { bt.textContent = 'trendlampo.it/calcolatori/'; });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
