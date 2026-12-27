/* Trend Lampo – Pignoramento pensione 2027.
   Regole: art. 545 c.p.c. (doppio dell'assegno sociale, minimo 1.000 euro; sul conto il triplo) e legge 153/1969, art. 69 (INPS).
   Assegno sociale 2027: 563,72 euro (rivalutazione provvisoria 3,2%). Trattamento minimo 2027: 631,43 euro. */
(function (g) {
  var S = 1127.44, C = 1691.16, MIN = 631.43;
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function calcola(net, chi) {
    if (chi === 'mant') return null;
    if (chi === 'inps') return r2(Math.max(0, Math.min(net / 5, net - MIN)));
    return r2(Math.max(0, (net - S) / 5));
  }
  function conto(x) { return r2(Math.max(0, x - C)); }
  g.TLPig = { calcola: calcola, conto: conto };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function num(v) { v = String(v || '').replace(/\s|€/g, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/[.,]/g, ''); var n = parseFloat(v); return isNaN(n) ? NaN : n; }
  function eur(x) { var s = x.toFixed(2).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s[0] + (s[1] === '00' ? '' : ',' + s[1]) + ' €'; }
  function r(c, b, h, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + h + '</div><div class="d">' + d + '</div></div>'; }
  function render() {
    var n = num($('net').value), chi = $('chi').value, k = num($('conto').value), o, h = '';
    var suConto = chi === 'banca' || chi === 'fisco';
    $('fconto').hidden = !suConto;
    if (chi === 'mant') {
      o = '<div class="big">Decide il giudice</div><div class="sub">Per il mantenimento non c\'è una cifra uguale per tutti: la misura la stabilisce il giudice.</div>';
      h = r('forse', 'COSA FARE', 'Porta le carte a un avvocato', 'Servono il cedolino della pensione e il provvedimento del giudice. Se non puoi pagarlo, chiedi del patrocinio gratuito.');
    } else if (isNaN(n) || n <= 0) {
      o = '<span class="hint">👆 Scrivi la tua pensione netta al mese.</span>';
    } else {
      var t = calcola(n, chi);
      o = '<div class="big">' + (t === 0 ? '✅ 0 €' : eur(t)) + ' <small>al mese, al massimo</small></div>';
      o += '<div class="sub">' + (t === 0 ? 'Con ' + eur(n) + ' netti non possono toglierti niente dalla pensione.' : 'È il massimo che possono toglierti da ' + eur(n) + ' netti.') + '</div>';
      o += '<div class="grid"><div class="cell"><div class="l">Ti restano almeno</div><div class="v">' + eur(r2(n - t)) + '</div></div><div class="cell"><div class="l">' + (chi === 'inps' ? 'L\'INPS deve lasciarti' : 'Parte protetta') + '</div><div class="v">' + eur(chi === 'inps' ? MIN : S) + '</div></div></div>';
      if (chi === 'inps') h += r('forse', 'INPS', 'Qui le regole sono diverse', 'Per somme ricevute per errore o contributi non versati l\'INPS può trattenere fino a un quinto di tutta la pensione, lasciando il trattamento minimo.');
      if (chi === 'fisco') h += r('forse', 'FISCO', 'Può essere anche meno', 'La parte protetta vale anche per le cartelle. Sulla quota sopra la soglia le fonti non dicono tutte la stessa cosa: questo è il massimo.');
      h += t === 0 ? r('si', 'COSA FARE', 'Controlla il cedolino', 'Se vedi una trattenuta per questo debito, chiedi subito spiegazioni a un patronato o a un avvocato.')
        : r('si', 'COSA FARE', 'Confronta con il cedolino', 'Se ti tolgono più di ' + eur(t) + ' e hai un solo pignoramento, fallo controllare da un patronato o da un avvocato.');
    }
    if (suConto && !isNaN(k) && k > 0) {
      var c = conto(k);
      h += r(c === 0 ? 'si' : 'no', 'SUL CONTO', c === 0 ? 'I tuoi ' + eur(k) + ' sono protetti' : 'Possono prendere al massimo ' + eur(c), 'Sono protetti 1.691,16 € se la pensione è arrivata prima del pignoramento. La protezione vale solo per i soldi della pensione, non per altri versamenti.');
    }
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  ['net', 'chi', 'conto'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $('net').value = b.getAttribute('data-v'); render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/pignoramento-pensione-2027-quanto-possono-togliere.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
