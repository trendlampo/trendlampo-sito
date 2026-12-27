/* Trend Lampo – Saldi invernali 2027: date per regione e prezzo scontato.
   Date: PMI.it (18/12/2026) e Confcommercio (10/12/2026), lette il 27/12/2026.
   Prezzo: art. 17-bis Codice del consumo, prezzo più basso dei 30 giorni prima. */
(function (g) {
  var G = '2027-01-05', M5 = '2027-03-05', M1 = '2027-03-01', F28 = '2027-02-28';
  var R = {
    'Abruzzo': [G, M5], 'Alto Adige': [G, '2027-02-02', 'Vale per la maggior parte dei comuni. Se il tuo è turistico (per esempio Ortisei, Selva, Corvara) scegli l\'altra voce nell\'elenco.'],
    'Alto Adige, comuni turistici': ['2027-02-13', '2027-03-13'],
    'Basilicata': [G, M1], 'Calabria': [G, M1], 'Campania': [G, M5], 'Emilia-Romagna': [G, M5], 'Friuli-Venezia Giulia': [G, '2027-03-31'],
    'Lazio': [G, M1, 'Il 1° marzo è la data annunciata dalla Regione. La legge regionale parla però di massimo 6 settimane: chiedi al negozio fino a quando vende in saldo.'],
    'Liguria': [G, '2027-02-18'], 'Lombardia': [G, M5], 'Marche': [G, M1], 'Molise': [G, M5],
    'Piemonte': [G, null, 'Durano 8 settimane e la chiusura la decide il Comune. A Torino finiscono il 2 marzo.'],
    'Puglia': [G, F28], 'Sardegna': [G, M5], 'Sicilia': [G, '2027-03-15'], 'Toscana': [G, M5],
    'Trentino': [null, null, 'In provincia di Trento ogni negozio sceglie quando fare i saldi, per massimo 60 giorni.'],
    'Umbria': [G, M5], 'Valle d\'Aosta': ['2027-01-02', '2027-03-31', 'Ogni negozio può fare saldi per massimo 60 giorni di fila in questo periodo.'], 'Veneto': [G, F28]
  };
  var MESI = ['gennaio', 'febbraio', 'marzo'], GG = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function giorni(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
  function dt(s, conGiorno) { var d = new Date(s + 'T00:00:00Z'), n = d.getUTCDate(); return (conGiorno ? GG[d.getUTCDay()] + ' ' : '') + (n === 1 ? '1°' : n) + ' ' + MESI[d.getUTCMonth()]; }
  function prezzo(p, s, b) {
    var paghi = r2(p * (1 - s / 100)), o = { paghi: paghi, risparmi: r2(p - paghi) };
    if (b > 0) { o.vero = Math.round((1 - paghi / b) * 1000) / 10; o.giusto = r2(b * (1 - s / 100)); o.gonfiato = b < p; o.inPiu = r2(Math.max(0, paghi - o.giusto)); }
    return o;
  }
  g.TLSaldi = { R: R, prezzo: prezzo, giorni: giorni, dt: dt };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function num(v) { v = String(v || '').replace(/\s|€|%/g, ''); if (/[.,]\d{1,2}$/.test(v)) v = v.replace(/[.,](?=\d{3})/g, '').replace(',', '.'); else v = v.replace(/[.,]/g, ''); var n = parseFloat(v); return isNaN(n) ? NaN : n; }
  function eur(x) { var s = x.toFixed(2).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s[0] + (s[1] === '00' ? '' : ',' + s[1]) + ' €'; }
  function pc(x) { return String(x).replace('.', ',') + '%'; }
  function r(c, b, h, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + h + '</div><div class="d">' + d + '</div></div>'; }
  function cell(l, v) { return '<div class="cell"><div class="l">' + l + '</div><div class="v">' + v + '</div></div>'; }
  function oggi() { try { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function gg(n) { return n === 1 ? '1 giorno' : n + ' giorni'; }
  Object.keys(R).forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; $('reg').appendChild(o); });
  function render() {
    var k = $('reg').value, p = num($('pieno').value), s = num($('sconto').value), b = num($('basso').value), o, h = '', d = R[k], t = oggi();
    if (!d) o = '<span class="hint">👆 Scegli la tua regione.</span>';
    else {
      if (!d[0]) o = '<div class="big">Decide il negozio</div><div class="sub">Trentino: nessuna data uguale per tutti.</div>';
      else {
        var m = giorni(t, d[0]), f = d[1] ? giorni(t, d[1]) : null, x;
        if (m > 0) x = '<div class="big">' + gg(m) + ' <small>all\'inizio dei saldi</small></div>';
        else if (f === null) x = '<div class="big">Già iniziati</div>';
        else if (f > 0) x = '<div class="big">' + gg(f) + ' <small>alla fine dei saldi</small></div>';
        else if (f === 0) x = '<div class="big">Ultimo giorno</div>';
        else x = '<div class="big">Saldi finiti</div>';
        o = x + '<div class="grid">' + cell('Iniziano', dt(d[0], true)) + cell('Finiscono', d[1] ? dt(d[1], true) : 'decide il Comune') + '</div>';
      }
      if (d[2]) o += '<div class="note">' + d[2] + '</div>';
    }
    if (p > 0 && s > 0 && s < 100) {
      var q = prezzo(p, s, b);
      h += r('si', 'PAGHI', eur(q.paghi), 'Prezzo ' + eur(p) + ' con lo sconto del ' + pc(s) + ': risparmi ' + eur(q.risparmi) + '.');
      if (b > 0) {
        if (!q.gonfiato) h += r('si', 'CONTROLLO', 'Il prezzo di partenza torna', 'Non è più alto di quello che hai visto tu (' + eur(b) + ').');
        else {
          h += q.vero > 0 ? r('no', 'ATTENZIONE', 'Lo sconto vero è ' + pc(q.vero) + ', non ' + pc(s), 'Rispetto ai ' + eur(b) + ' che hai visto tu, risparmi ' + eur(r2(b - q.paghi)) + '.')
            : r('no', 'ATTENZIONE', q.vero === 0 ? 'Paghi come prima' : 'Paghi più di prima', 'Lo avevi visto a ' + eur(b) + ' e in saldo costa ' + eur(q.paghi) + '.');
          h += r('forse', 'COSA FARE', 'Fai vedere la foto al negozio', 'Di regola lo sconto si calcola sul prezzo più basso dei 30 giorni prima dei saldi. Con il ' + pc(s) + ' su ' + eur(b) + ' pagheresti ' + eur(q.giusto) + ': ' + eur(q.inPiu) + ' in meno. Vale se lo hai visto nello stesso negozio e in quei 30 giorni. Se non ti rispondono, puoi segnalarlo alla Polizia locale o a un\'associazione di consumatori.');
        }
      } else h += r('forse', 'COSA FARE', 'Controlla il prezzo di partenza', 'Se lo hai visto a meno nell\'ultimo mese, scrivilo nell\'ultima casella: ti diciamo lo sconto vero.');
    } else if ($('sconto').value && !(s > 0 && s < 100)) h += r('forse', 'CONTROLLA', 'Lo sconto va da 1 a 99', 'Scrivi solo il numero, per esempio 30.');
    else if (d) h += r('si', 'COSA FARE', m > 0 ? 'Fai adesso una foto al cartellino' : 'Leggi i due prezzi sul cartellino', m > 0 ? 'Quando partono i saldi torna qui e metti i prezzi: vedi quanto paghi e se lo sconto è vero.' : 'Mettili qui sopra: vedi quanto paghi.');
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  ['reg', 'pieno', 'sconto', 'basso'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $('sconto').value = b.getAttribute('data-v'); render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/saldi-2027-date-della-tua-regione.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
