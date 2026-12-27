/* Trend Lampo – Quando arriva la pensione nel 2027 (27/12/2026)
   Calendario INPS del 18/12/2026, riletto sul sito INPS il 27/12/2026.
   Gennaio: secondo giorno bancabile, salvo modifiche della legge di bilancio 2027. */
(function (g) {
  var POSTE = [4, 1, 1, 1, 3, 1, 1, 2, 1, 1, 2, 1], BANCA = [5, 1, 1, 1, 3, 1, 1, 2, 1, 1, 2, 1];
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var GG = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var PERCHE = {
    1: 'A gennaio, per legge, la pensione si paga il secondo giorno bancabile del mese. Il 1° gennaio è festa, il 2 è sabato e il 3 è domenica. Per le Poste il sabato conta, per le banche no: per questo la banca paga un giorno dopo.',
    5: 'Il 1° maggio è festa ed è sabato, il 2 è domenica: si paga lunedì 3.',
    8: 'Il 1° agosto è domenica: si paga lunedì 2.',
    11: 'Il 1° novembre è festa (Ognissanti): si paga martedì 2.'
  };
  function giorno(m, dove) { return (dove === 'banca' ? BANCA : POSTE)[m - 1]; }
  function utc(m, d) { return Date.UTC(2027, m - 1, d); }
  function mancano(oggi, m, dove) { return Math.round((utc(m, giorno(m, dove)) - oggi) / 864e5); }
  function prossimo(oggi, dove) { for (var m = 1; m <= 12; m++) if (mancano(oggi, m, dove) >= 0) return m; return 0; }
  function data(m, dove) { var d = giorno(m, dove); return GG[new Date(utc(m, d)).getUTCDay()] + ' ' + d + (d === 1 ? '°' : '') + ' ' + MESI[m - 1]; }
  g.TLPensione = { giorno: giorno, mancano: mancano, prossimo: prossimo, data: data };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function oggi() {
    // la data di oggi in Italia, qualunque sia il fuso del telefono
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-');
    return Date.UTC(+p[0], p[1] - 1, +p[2]);
  }
  function dove() { return document.querySelector('input[name=dove]:checked').value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  MESI.forEach(function (m, i) { $('mese').add(new Option(m.charAt(0).toUpperCase() + m.slice(1) + ' 2027', i + 1)); });
  $('mese').value = prossimo(oggi(), dove()) || 12;
  function render() {
    var t = oggi(), w = dove(), m = +$('mese').value, n = mancano(t, m, w), h = '', dv = w === 'banca' ? 'in banca' : 'alle Poste';
    var testa = n > 1 ? 'Mancano ' + n + ' giorni' : n === 1 ? 'Arriva domani' : n === 0 ? 'Arriva oggi' : 'Già pagata';
    $('out').innerHTML = '<div class="big" style="font-size:clamp(32px,7vw,52px)">' + testa + '</div><div class="sub">📅 La pensione di ' + MESI[m - 1] + ' 2027 ' + (n < 0 ? 'è stata pagata' : 'arriva') + ' <b>' + data(m, w) + '</b> ' + dv + '.</div>';
    if (n < 0) {
      var p = prossimo(t, w);
      h += p ? scheda('si', 'LA PROSSIMA', data(p, w), 'È la pensione di ' + MESI[p - 1] + '.') : scheda('forse', '2028', 'I pagamenti del 2027 sono finiti', 'Per il 2028 guarda il calendario sul sito dell\'INPS.');
      h += scheda('forse', 'COSA FARE ADESSO', 'Se non l\'hai ricevuta', 'Controlla il cedolino su MyINPS, poi chiama l\'INPS: 803.164 da telefono fisso, 06.164.164 da cellulare.');
    }
    if (PERCHE[m]) h += scheda('no', 'PERCHÉ NON IL 1°', 'Il giorno 1 non si paga', PERCHE[m]);
    if (m === 1 && n >= 0) h += scheda('forse', 'ATTENZIONE', 'La data di gennaio può ancora cambiare', 'L\'INPS scrive "salvo modifiche" della legge di bilancio 2027.');
    if (m === 12) h += scheda('si', 'TREDICESIMA', 'A dicembre arriva anche la tredicesima', 'Di norma si paga insieme alla pensione di dicembre.');
    if (n >= 0) h += scheda('si', 'COSA FARE ADESSO', 'Niente: arriva da sola', 'Se la ritiri in contanti: si può solo fino a 1.000 euro netti in tutto. Sopra questa cifra devi comunicare all\'INPS un conto o un libretto.');
    $('res').innerHTML = h;
  }
  [].forEach.call(document.querySelectorAll('.calc input,.calc select'), function (el) { el.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/quando-arriva-la-pensione-2027.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
