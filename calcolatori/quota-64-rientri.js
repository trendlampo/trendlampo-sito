// Verifica Quota 64 e altre strade per la pensione 2027 - Trend Lampo
(function (root) {
  var MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  function addMonths(d, m) { var x = new Date(d.getFullYear(), d.getMonth() + m, d.getDate()); return x; }
  function fmt(d) { return MESI[d.getMonth()] + ' ' + d.getFullYear(); }
  function fmtG(d) { return d.getDate() + ' ' + MESI[d.getMonth()] + ' ' + d.getFullYear(); }
  function anniMesi(m) { var a = Math.floor(m / 12), r = Math.round(m - a * 12); if (r === 12) { a++; r = 0; } return a + (a === 1 ? ' anno' : ' anni') + (r ? ' e ' + r + (r === 1 ? ' mese' : ' mesi') : ''); }

  function verifica(nascita, sesso, contr) {
    var fine26 = new Date(2026, 11, 31), inizio27 = new Date(2027, 0, 1);
    var c = contr * 12; // mesi al 31/12/2026
    var compie64 = addMonths(nascita, 64 * 12);
    var eta64 = compie64 <= fine26;
    var reqQ = sesso === 'd' ? 38 : 39;
    var out = [];
    // Quota 64
    if (eta64 && contr >= reqQ) {
      out.push({ k: 'si', h: 'Quota 64: SÌ, rientri', d: 'Hai 64 anni e almeno ' + reqQ + ' anni di contributi entro il 31/12/2026. Domanda entro il 30 aprile 2027, uscita dal 1° maggio 2027. Attenzione alle 3 trappole: assegno tutto contributivo, tetto di circa 2.525 € lordi fino alla vecchiaia, limiti al lavoro.' });
    } else {
      var why = [];
      if (!eta64) why.push('compi 64 anni il ' + fmtG(compie64) + ', dopo il 31/12/2026');
      if (contr < reqQ) why.push(((reqQ * 12 - c) < 24 && Math.round(reqQ*12-c)%12===0 || (reqQ*12-c)===1 ? 'ti manca ' : 'ti mancano ') + anniMesi(reqQ * 12 - c) + ' di contributi (ne servono ' + reqQ + ' entro il 31/12/2026)');
      out.push({ k: 'no', h: 'Quota 64: NO', d: 'Non rientri perché ' + why.join(' e ') + '.' });
    }
    // Anticipata ordinaria (requisiti 2027)
    var reqA = sesso === 'd' ? 41 * 12 + 11 : 42 * 12 + 11;
    if (c >= reqA) {
      out.push({ k: 'si', h: 'Pensione anticipata: hai già i requisiti', d: 'Con ' + anniMesi(c) + ' di contributi superi i ' + anniMesi(reqA) + ' richiesti nel 2027, a qualsiasi età (più la finestra di attesa). Di solito conviene più di Quota 64: niente ricalcolo contributivo e niente tetto.' });
    } else {
      var quando = addMonths(inizio27, Math.ceil(reqA - c));
      out.push({ k: c >= reqA - 36 ? 'forse' : 'no', h: 'Pensione anticipata: ' + ((reqA - c) === 12 || (reqA - c) === 1 ? 'ti manca ' : 'ti mancano ') + anniMesi(reqA - c), d: 'Servono ' + anniMesi(reqA) + ' di contributi a qualsiasi età. Se continui a lavorare senza interruzioni li raggiungi verso ' + fmt(quando) + ' (con i requisiti del 2027, che possono cambiare negli anni successivi).' });
    }
    // Vecchiaia
    var vec = addMonths(nascita, 67 * 12 + 1);
    out.push({ k: vec <= new Date(2027, 11, 31) ? 'si' : 'forse', h: 'Pensione di vecchiaia: ' + (vec <= inizio27 ? 'età già raggiunta' : 'da ' + fmt(vec)), d: 'Servono 67 anni e 1 mese di età e almeno 20 anni di contributi (requisiti 2027; per gli anni dopo possono salire con la speranza di vita).' });
    // Ape sociale
    var ape = addMonths(nascita, 63 * 12 + 6);
    if (ape <= new Date(2027, 11, 31) && contr >= 30) {
      out.push({ k: 'forse', h: 'Ape sociale: forse', d: 'Nel 2027 hai almeno 63 anni e 6 mesi e 30 anni di contributi. Rientri solo se sei disoccupato, caregiver o invalido almeno al 74% (30 anni), oppure fai un lavoro gravoso (36 anni). Verifica con il patronato.' });
    }
    return out;
  }
  root.TLQ64 = { verifica: verifica };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function render() {
    var n = $('nasc').value, c = parseFloat(String($('contr').value).replace(',', '.'));
    var sx = (document.querySelector('input[name=sx]:checked') || {}).value || 'u';
    if (!n || isNaN(c)) { $('out').innerHTML = '<span class="hint">👆 Inserisci data di nascita e anni di contributi.</span>'; $('res').innerHTML = ''; return; }
    var p = n.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (c < 0 || c > 50) { $('out').innerHTML = '<span class="hint">Scrivi un numero di anni tra 0 e 50.</span>'; $('res').innerHTML = ''; return; }
    var r = verifica(d, sx, c);
    var q = r[0];
    $('out').innerHTML = '<div class="big">' + (q.k === 'si' ? '✅ RIENTRI' : '❌ NON RIENTRI') + '</div><div class="sub">in Quota 64 (se l\'emendamento diventa legge così)</div>';
    $('res').innerHTML = r.map(function (x) {
      var b = x.k === 'si' ? 'SÌ' : x.k === 'no' ? 'NO' : 'DA VERIFICARE';
      return '<div class="r ' + x.k + '"><div class="h"><span class="badge">' + b + '</span>' + x.h + '</div><div class="d">' + x.d + '</div></div>';
    }).join('');
  }
  ['nasc', 'contr'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('input[name=sx]'), function (r) { r.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/quota-64-rientri.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
})(typeof window !== 'undefined' ? window : globalThis);
