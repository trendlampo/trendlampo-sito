/* Trend Lampo – Bonus caregiver 2027: ti spetta? (23/12/2026)
   Legge approvata in via definitiva dal Senato il 23/12/2026 (AS 2063). Dossier Camera, artt. 2 e 14:
   convivente, almeno 91 ore a settimana, assistito non autosufficiente, lavoro fino a 3.000 euro lordi, ISEE fino a 25.000;
   massimo 1.200 euro a trimestre; sopra 15.000 di ISEE: importo x (25.000 - ISEE) / 10.000; se <= 30 euro a trimestre non si paga. */
(function (g) {
  function trimestre(isee) {
    if (isee > 25000) return 0;
    var q = isee <= 15000 ? 1200 : 1200 * (25000 - isee) / 10000;
    return q <= 30 ? 0 : q;
  }
  function verifica(x) {
    // x: {ins:bool, ore:num a settimana, cert:'si'|'no'|'boh', lav:bool, isee:num|null}
    var no = [];
    if (!x.ins) no.push('non vivi con la persona che assisti');
    if (x.ore < 91) no.push('servono almeno 91 ore a settimana, tu ne fai circa ' + x.ore);
    if (x.cert === 'no') no.push('la persona deve essere riconosciuta non autosufficiente');
    if (x.lav) no.push('guadagni più di 3.000 euro lordi l\'anno lavorando');
    if (x.isee !== null && x.isee > 25000) no.push('il tuo ISEE supera 25.000 euro');
    if (no.length) return { e: 'no', no: no, m: 0 };
    if (x.isee === null) return { e: 'forse', no: [], m: 400 };
    var q = trimestre(x.isee);
    if (!q) return { e: 'no', no: ['con il tuo ISEE l\'importo scende a zero o quasi, e sotto 30 euro a trimestre non viene pagato'], m: 0 };
    return { e: x.cert === 'boh' ? 'forse' : 'si', no: [], m: q / 3 };
  }
  function leggi(t) {
    t = String(t).replace(/[€\s]/g, '').replace(/,\d{0,2}$/, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(/\.\d{1,2}$/, '');
    return /^\d+$/.test(t) ? parseInt(t, 10) : null;
  }
  g.TLCare = { verifica: verifica, trimestre: trimestre, leggi: leggi };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  for (var i = 1; i <= 24; i++) $('ore').add(new Option(i + (i === 1 ? ' ora' : ' ore') + ' al giorno (' + i * 7 + ' a settimana)', i, i === 13, i === 13));
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  function eur(n) { return Math.floor(n).toLocaleString('it-IT') + ' €'; }
  function render() {
    var testo = $('isee').value.trim(), isee = leggi(testo), ore = $('ore').value * 7, ins = radio('ins') === 'si', cert = radio('cert');
    if (testo && isee === null) { $('out').innerHTML = '<div class="hint">Scrivi l\'ISEE solo con i numeri, per esempio 18000.</div>'; $('res').innerHTML = ''; return; }
    var r = verifica({ ins: ins, ore: ore, cert: cert, lav: radio('lav') === 'si', isee: isee }), h = '';
    if (r.e === 'no') $('out').innerHTML = '<div class="big" style="font-size:clamp(28px,6vw,44px)">❌ L\'assegno non ti spetta</div><div class="sub">Perché ' + r.no.join('; ') + '.</div>';
    else $('out').innerHTML = '<div class="big">fino a ' + eur(r.m) + ' <small>al mese</small></div><div class="sub">' +
      (r.e === 'si' ? '✅ Hai i requisiti.' : isee === null ? '🟡 Dipende dal tuo ISEE: massimo intero fino a 15.000 €, poi scende. Da 25.000 € non spetta.' : '🟡 Solo se la persona è riconosciuta non autosufficiente.') +
      ' È il massimo: l\'importo vero lo fissa un decreto ogni tre mesi.</div>';
    if (r.e !== 'no') {
      h += scheda('si', 'COSA FARE ADESSO', 'Preparate i documenti', 'La domanda la fa <b>la persona assistita</b> sul sito INPS (o il suo tutore o amministratore di sostegno). Tenete pronti: certificato di non autosufficienza, ISEE e SPID o CIE. Un patronato può dirvi come fare.');
      h += scheda('forse', 'QUANDO', 'La piattaforma INPS deve aprire entro il 2 gennaio 2027', 'L\'INPS risponde in 30 giorni. Il diritto parte dal giorno della domanda. I primi soldi sono attesi da giugno 2027.');
    }
    if (cert !== 'si') h += scheda('forse', 'CERTIFICATO', 'Senza riconoscimento non si parte', 'Chiedi al medico di famiglia o a un patronato come avviare l\'accertamento.');
    if (r.e === 'no') {
      if (ins && ore >= 30) h += scheda('si', 'ALTRI AIUTI', 'Puoi essere riconosciuto caregiver', 'Se lavori: precedenza per il part-time e possibilità di chiedere un orario diverso o il lavoro da casa. E una sostituzione d\'emergenza entro 24 ore.');
      else if (ore >= 10) h += scheda('forse', 'ALTRI AIUTI', 'Puoi essere riconosciuto caregiver', 'Niente assegno, ma puoi partecipare alle decisioni sulla cura e ricevere le informazioni dai servizi.');
      h += scheda('forse', 'CONTROLLA', 'La tua Regione può avere altri contributi', 'Chiedi ai servizi sociali del Comune o a un patronato.');
    }
    h += scheda('forse', 'NEL DUBBIO', 'La risposta definitiva la dà l\'INPS', 'Un decreto dirà come si contano le ore. L\'assegno non spetta se sei pagato per assistere quella persona.');
    $('res').innerHTML = h;
  }
  [].forEach.call(document.querySelectorAll('.calc input,.calc select'), function (x) { x.addEventListener('input', render); x.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/bonus-caregiver-2027-ti-spetta.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
