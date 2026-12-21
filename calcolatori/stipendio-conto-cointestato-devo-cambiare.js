/* Trend Lampo – Stipendio sul conto cointestato: devi cambiare? (Manovra 2027, emendamento approvato in
   commissione Bilancio della Camera il 19/12/2026, NON ancora legge al 21/12/2026). Esclusi PA e lavoro
   domestico (legge 205/2017, comma 913). Bollo conto corrente 34,20 €/anno se giacenza media > 5.000 €.
   Conto di base gratuito e senza bollo con ISEE sotto 11.600 € (DM 70/2018, art. 4). */
(function (g) {
  function verifica(cosa, chi, conto) {
    if (cosa === 'pensione') return { e: 'ok', t: 'Per ora niente', d: 'La norma parla solo di stipendi e compensi pagati da datori di lavoro e committenti. La pensione può restare sul conto cointestato.' };
    if (cosa === 'altro') return { e: 'ok', t: 'Per ora niente', d: 'La norma riguarda solo stipendi e compensi da lavoro. Affitti, rimborsi e altri pagamenti non cambiano.' };
    if (cosa === 'stipendio' && chi === 'pa') return { e: 'ok', t: 'Per ora niente', d: 'I dipendenti pubblici sono esclusi: le regole sul pagamento dello stipendio della legge 205/2017 non valgono per le pubbliche amministrazioni (comma 913).' };
    if (cosa === 'stipendio' && chi === 'famiglia') return { e: 'ok', t: 'Per ora niente', d: 'Il lavoro domestico (colf, badanti, baby sitter assunte da una famiglia) è escluso dalle regole sul pagamento dello stipendio (legge 205/2017, comma 913).' };
    if (conto === 'solo') return { e: 'ok', t: 'Non cambia niente', d: (cosa === 'collab' ? 'Il compenso arriva' : 'Lo stipendio arriva') + ' già su un conto intestato solo a te: è proprio quello che chiede la norma.' };
    return { e: 'no', t: 'Da luglio 2027 devi cambiare', d: (cosa === 'collab' ? 'Il compenso da collaboratore' : 'Lo stipendio') + ' dovrà arrivare su un conto o una carta con IBAN intestati solo a te. Il conto cointestato puoi tenerlo per le spese di casa.' };
  }
  function costo(canone, bollo, bonif, volte, isee) {
    var anno, note = '';
    if (isee) { var extra = Math.max(0, volte * 12 - 12); anno = extra * bonif; note = 'Conto di base: niente canone e niente bollo, 12 bonifici ricorrenti l\'anno inclusi.'; }
    else anno = canone * 12 + (bollo ? 34.2 : 0) + bonif * volte * 12;
    return { anno: Math.round(anno * 100) / 100, mese: Math.round(anno / 12 * 100) / 100, note: note };
  }
  g.TLCoint = { verifica: verifica, costo: costo };
  if (typeof document === 'undefined') return;

  var $ = function (id) { return document.getElementById(id); };
  function num(v) { var n = parseFloat(String(v || '').replace(/\s|€/g, '').replace(',', '.')); return isNaN(n) || n < 0 ? 0 : n; }
  function eur(x) { var n = Math.abs(x), s = (true ? n.toFixed(2) : String(Math.round(n))).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (x < 0 ? '-' : '') + s.join(',') + ' €'; }
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function render() {
    var cosa = radio('cosa'), chi = radio('chi'), conto = radio('conto');
    $('fchi').hidden = cosa !== 'stipendio';
    $('fconto').hidden = cosa === 'pensione' || cosa === 'altro' || (cosa === 'stipendio' && (chi === 'pa' || chi === 'famiglia'));
    var r = verifica(cosa, chi, conto);
    $('out').innerHTML = '<div class="big">' + (r.e === 'ok' ? '✅ ' : '🔁 ') + r.t + '</div><div class="sub">' + r.d + '</div>';
    var h = '';
    if (r.e === 'no') {
      h += '<div class="r no"><div class="h"><span class="badge">COSA FARE</span>Quando sarà legge</div><div class="d">1. Apri un conto, un conto di base o una carta prepagata con IBAN a nome tuo.<br>2. Dai il nuovo IBAN al datore di lavoro e firma la dichiarazione che il conto è solo tuo (sotto c\'è una bozza).<br>3. Per mutuo e bollette imposta un bonifico automatico verso il conto cointestato.</div></div>';
      h += '<div class="r forse"><div class="h"><span class="badge">CONSIGLIO</span>Non correre in banca adesso</div><div class="d">Fino a luglio 2027 non cambia niente, e la norma può ancora essere modificata. Hai l\'ISEE sotto 11.600 €? Il conto di base è gratis e senza bollo.</div></div>';
    }
    h += '<div class="r forse"><div class="h"><span class="badge">ATTENZIONE</span>Non è ancora legge</div><div class="d">Manca il voto finale di Camera e Senato, entro il 31 dicembre 2026. Aggiorneremo lo strumento dopo il voto.</div></div>';
    $('res').innerHTML = h;
    var c = costo(num($('canone').value), $('bollo').checked, num($('bonif').value), Math.max(0, Math.round(num($('volte').value))), $('isee').checked);
    $('canone').disabled = $('bollo').disabled = $('isee').checked;
    $('cout').innerHTML = '<div class="big">' + eur(c.anno) + ' <small>all\'anno</small></div><div class="sub">' + eur(c.mese) + ' al mese per il conto in più.' + (c.note ? ' ' + c.note : '') + '</div>';
  }
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function (x) { x.addEventListener('change', render); });
  ['canone', 'bonif', 'volte', 'bollo', 'isee'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  $('cpt').addEventListener('click', function () {
    var t = $('bozza').innerText, bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { bt.textContent = '✅ Testo copiato'; }, function () { prompt('Copia il testo:', t); });
  });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/stipendio-conto-cointestato-devo-cambiare.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
