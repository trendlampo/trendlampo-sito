/* Trend Lampo – Stipendio sul conto cointestato: devi cambiare? (Manovra 2027, emendamento approvato in
   commissione Bilancio della Camera il 19/12/2026, NON ancora legge al 22/12/2026). AGGIORNAMENTO 22/12/2026:
   dopo la fiducia alla Camera (21/12) fonti del ministero del Lavoro: la norma "verra' rivista nel primo
   provvedimento utile e comunque prima che dispieghi piena efficacia" (Adnkronos, QN, Il Fatto). La norma
   resta nel testo; la correzione e' annunciata, non scritta. Esclusi PA e lavoro
   domestico (legge 205/2017, comma 913). Bollo conto corrente 34,20 €/anno se giacenza media > 5.000 €.
   Conto di base gratuito e senza bollo con ISEE sotto 11.600 € (DM 70/2018, art. 4). */
(function (g) {
  function verifica(cosa, chi, conto) {
    if (cosa === 'pensione') return { e: 'ok', t: 'Per ora niente', d: 'La norma parla solo di stipendi e compensi pagati da datori di lavoro e committenti. La pensione può restare sul conto cointestato.' };
    if (cosa === 'altro') return { e: 'ok', t: 'Per ora niente', d: 'La norma riguarda solo stipendi e compensi da lavoro. Affitti, rimborsi e altri pagamenti non cambiano.' };
    if (cosa === 'stipendio' && chi === 'pa') return { e: 'ok', t: 'Per ora niente', d: 'I dipendenti pubblici sono esclusi: le regole sul pagamento dello stipendio della legge 205/2017 non valgono per le pubbliche amministrazioni (comma 913).' };
    if (cosa === 'stipendio' && chi === 'famiglia') return { e: 'ok', t: 'Per ora niente', d: 'Il lavoro domestico (colf, badanti, baby sitter assunte da una famiglia) è escluso dalle regole sul pagamento dello stipendio (legge 205/2017, comma 913).' };
    if (conto === 'solo') return { e: 'ok', t: 'Non cambia niente', d: (cosa === 'collab' ? 'Il compenso arriva' : 'Lo stipendio arriva') + ' già su un conto intestato solo a te: è proprio quello che chiede la norma.' };
    return { e: 'no', t: 'La norma riguarda te, ma oggi non devi fare niente', d: 'Il divieto partirebbe solo a luglio 2027 e il governo ha annunciato che la norma verrà corretta prima. Per ora ' + (cosa === 'collab' ? 'il compenso' : 'lo stipendio') + ' resta dove arriva adesso.' };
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
    $('out').innerHTML = '<div class="big">' + (r.e === 'ok' ? '✅ ' : '⏳ ') + r.t + '</div><div class="sub">' + r.d + '</div>';
    var h = '';
    if (r.e === 'no') {
      h += '<div class="r si"><div class="h"><span class="badge">COSA FARE OGGI</span>Niente: non cambiare conto adesso</div><div class="d">Il 21 dicembre, dopo la fiducia alla Camera, dal ministero del Lavoro hanno fatto sapere che la norma verrà rivista prima che parta, per lasciare a chi lavora la scelta di tenere il conto cointestato. La correzione è annunciata, non è ancora scritta.</div></div>';
      h += '<div class="r no"><div class="h"><span class="badge">SOLO SE</span>La correzione non arriva entro luglio 2027</div><div class="d">1. Apri un conto, un conto di base o una carta prepagata con IBAN a nome tuo.<br>2. Dai il nuovo IBAN al datore di lavoro e firma la dichiarazione che il conto è solo tuo (sotto c\'è una bozza).<br>3. Per mutuo e bollette imposta un bonifico automatico verso il conto cointestato.</div></div>';
      h += '<div class="r forse"><div class="h"><span class="badge">BUONO A SAPERSI</span>Se un giorno ti servirà un conto in più</div><div class="d">Hai l\'ISEE sotto 11.600 €? Il conto di base è gratis e senza bollo. Sotto puoi calcolare quanto costerebbe.</div></div>';
    } else {
      h += '<div class="r si"><div class="h"><span class="badge">COSA FARE OGGI</span>Niente</div><div class="d">Per te non cambia niente. In più il governo ha annunciato che la norma verrà corretta prima di luglio 2027.</div></div>';
    }
    h += '<div class="r forse"><div class="h"><span class="badge">ATTENZIONE</span>Non è ancora legge</div><div class="d">Voto finale della Camera il 22 dicembre, poi il Senato entro il 31 dicembre 2026. La norma resta nel testo: la correzione arriverà con un altro provvedimento. Aggiorneremo lo strumento.</div></div>';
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
