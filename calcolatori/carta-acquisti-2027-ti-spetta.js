/* Trend Lampo – Carta acquisti 2027: ti spetta?
   Limiti dal 1° gennaio 2027 (MEF, 1/1/2027): ISEE sotto 8.494,20; redditi e pensioni in un anno sotto 8.494,20 (65-69 anni) o 11.325,60 (da 70 anni).
   Altri requisiti (pagina MEF "Requisiti"): 1 utenza luce domestica, nessuna non domestica, 1 gas, 1 auto, 1 casa (quote dal 25%), nessun immobile non abitativo (quote dal 10%), risparmi fino a 15.000. 80 euro ogni 2 mesi. */
(function (g) {
  var ISEE = 8494.20, R65 = 8494.20, R70 = 11325.60;
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  /* eta: 'm65' | '65' | '70'; isee: numero o null (non lo so); pens: lorda al mese; altri: in un anno; f: {risp, auto, casa, luce} true = fuori limite */
  function calcola(eta, isee, pens, altri, f) {
    f = f || {};
    var lim = eta === '70' ? R70 : R65, red = r2((pens || 0) * 13 + (altri || 0)), no = [];
    if (eta === 'm65') return { esito: 'no', motivi: ['eta'], reddito: red, limite: lim };
    if (red >= lim) no.push('reddito');
    if (isee !== null && isee >= ISEE) no.push('isee');
    if (f.risp) no.push('risp'); if (f.auto) no.push('auto'); if (f.casa) no.push('casa'); if (f.luce) no.push('luce');
    return { esito: no.length ? 'no' : isee === null ? 'forse' : 'si', motivi: no, reddito: red, limite: lim, oltreReddito: r2(Math.max(0, red - lim)), oltreIsee: isee === null ? 0 : r2(Math.max(0, isee - ISEE)), margine: r2(lim - red) };
  }
  g.TLCarta = { calcola: calcola, ISEE: ISEE, R65: R65, R70: R70 };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function num(v) { v = String(v || '').replace(/\s|€/g, ''); if (v === '') return NaN; if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/[.,]/g, ''); var n = parseFloat(v); return isNaN(n) ? NaN : n; }
  function eur(x) { var s = x.toFixed(2).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s[0] + (s[1] === '00' ? '' : ',' + s[1]) + ' €'; }
  function r(c, b, h, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + h + '</div><div class="d">' + d + '</div></div>'; }
  function render() {
    var eta = $('eta').value, nl = $('nonlo').checked, isee = nl ? null : num($('isee').value), pens = num($('pens').value), altri = num($('altri').value), o, h = '';
    $('isee').disabled = nl;
    if (isNaN(altri)) altri = 0;
    if (eta === '') { o = '<span class="hint">👆 Scegli la tua età.</span>'; }
    else if (eta === 'm65') {
      o = '<div class="big">NO <small>per ora</small></div><div class="sub">La carta acquisti per gli anziani parte da 65 anni.</div>';
      h = r('forse', 'DA SAPERE', 'C\'è anche per i bambini sotto i 3 anni', 'Ha altre regole: l\'ISEE della famiglia deve essere sotto 8.494,20 €. Chiedi alle Poste o a un CAF.');
    }
    else if (isNaN(pens) || pens < 0 || (!nl && (isNaN(isee) || isee < 0))) { o = '<span class="hint">👆 Scrivi la pensione al mese e l\'ISEE (oppure segna "Non lo so").</span>'; }
    else {
      var k = calcola(eta, isee, pens, altri, { risp: $('risp').checked, auto: $('auto').checked, casa: $('casa').checked, luce: $('luce').checked });
      if (k.esito === 'si') o = '<div class="big">SÌ <small>sembra spettarti</small></div><div class="sub">80 € ogni 2 mesi, per la spesa e le bollette. In un anno intero sono 480 €.</div>';
      else if (k.esito === 'forse') o = '<div class="big">FORSE <small>manca l\'ISEE</small></div><div class="sub">Per età e redditi ci sei. Adesso serve l\'ISEE: deve essere sotto 8.494,20 €.</div>';
      else o = '<div class="big">NO <small>con questi dati</small></div><div class="sub">Qui sotto vedi quale limite superi.</div>';
      o += '<div class="grid"><div class="cell"><div class="l">I tuoi redditi in un anno</div><div class="v">' + eur(k.reddito) + '</div></div><div class="cell"><div class="l">Limite per la tua età</div><div class="v">sotto ' + eur(k.limite) + '</div></div></div>';
      var m = k.motivi;
      if (m.indexOf('reddito') >= 0) h += r('no', 'REDDITI', k.oltreReddito > 0 ? 'Superi il limite di ' + eur(k.oltreReddito) : 'Sei proprio sul limite: non basta', 'Pensione e altri redditi in un anno devono stare sotto ' + eur(k.limite) + '.' + (eta === '65' ? ' Da 70 anni il limite sale a 11.325,60 €.' : ''));
      else h += r('si', 'REDDITI', 'Sei sotto il limite di ' + eur(k.margine), 'Abbiamo contato la pensione per 13 mesi, più gli altri redditi.');
      if (m.indexOf('isee') >= 0) h += r('no', 'ISEE', k.oltreIsee > 0 ? 'Superi il limite di ' + eur(k.oltreIsee) : 'Sei proprio sul limite: non basta', 'L\'ISEE deve essere sotto 8.494,20 €.');
      else if (isee === null) h += r('forse', 'ISEE', 'Fallo adesso: è gratis', 'Vai a un CAF o usa il sito INPS. Deve uscire sotto 8.494,20 €.');
      else h += r('si', 'ISEE', 'Va bene', 'È sotto 8.494,20 €. Deve essere quello del 2027, ancora valido.');
      if (m.indexOf('risp') >= 0) h += r('no', 'RISPARMI', 'Sopra 15.000 € la carta non spetta', 'Contano i risparmi tuoi e del coniuge, come sono scritti nell\'ISEE.');
      if (m.indexOf('auto') >= 0) h += r('no', 'AUTO', 'Al massimo una auto', 'Si contano insieme le tue e quelle del coniuge.');
      if (m.indexOf('casa') >= 0) h += r('no', 'CASE', 'Al massimo una casa', 'Vale una sola casa (quote dal 25% in su) e nessun negozio, garage o altro immobile non abitativo (quote dal 10% in su). Si contano anche quelli del coniuge.');
      if (m.indexOf('luce') >= 0) h += r('no', 'LUCE E GAS', 'Al massimo un contratto della luce e uno del gas', 'Si contano insieme i tuoi e quelli del coniuge. Nessun contratto della luce non di casa.');
      if ($('adi').checked && k.esito !== 'no') h += r('forse', 'ASSEGNO DI INCLUSIONE', 'Puoi averla, ma fatti fare il conto', 'La carta conta nel reddito e l\'Assegno di inclusione può diminuire: chiedi al CAF prima di fare domanda.');
      if ($('gia').checked) h += r(k.esito === 'no' ? 'no' : 'forse', 'HAI GIÀ LA CARTA', 'Rifai l\'ISEE a gennaio', 'Quello del 2026 è scaduto il 31 dicembre. Senza l\'ISEE nuovo la ricarica si ferma finché non arriva.' + (k.esito === 'no' ? ' Con questi dati, però, risulti fuori dai limiti del 2027.' : ' Se resti nei limiti, la domanda non va rifatta.'));
      else if (k.esito !== 'no') h += r('forse', 'COSA FARE ADESSO', 'Vai all\'ufficio postale', 'Chiedi il modulo 2027 della carta acquisti. Porta un documento e l\'ISEE valido. La data della prima ricarica del 2027 non è stata ancora comunicata.');
    }
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  ['eta', 'isee', 'nonlo', 'pens', 'altri', 'risp', 'auto', 'casa', 'luce', 'adi', 'gia'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $(b.getAttribute('data-c')).value = b.getAttribute('data-v'); render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/carta-acquisti-2027-ti-spetta.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { bt.textContent = u; });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
