/* Trend Lampo – Bonus anziani 2027: quali ti spettano? (28/12/2026, limiti carta acquisti e aumento aggiornati il 2/1/2027; età dell'aumento secondo i contributi, circolare INPS 44/2002)
   Limiti 2026 dove quelli 2027 non sono ancora usciti:
   - quattordicesima: 64 anni, reddito personale fino a 11.931,08 (437-655 €) o 15.908,10 (336-504 €);
   - ticket visite ed esami (E01): oltre 65 anni, reddito del nucleo fiscale fino a 36.151,98;
   - carta acquisti (limiti 2027, MEF 1/1/2027): 65 anni, ISEE sotto 8.494,20; redditi sotto 8.494,20 (65-69) o 11.325,60 (da 70);
   - incremento al milione: 70 anni; 69 con almeno 2 anni e mezzo di contributi, 68 con 7 e mezzo, 67 con 12 e mezzo, 66 con 17 e mezzo, 65 con 22 e mezzo; limiti 2027 provvisori 10.242,31 da soli, 17.570,67 in coppia; totale 2027 787,87 (circolare INPS 134/2026, allegato 2);
   - canone Rai: 75 anni, 8.000 con il coniuge, nessun altro convivente con reddito;
   - 300 € per la salute: nati entro il 1951, pensioni 2025 fino a 28.000. Legge 242/2026, art. 1, commi 226-231. */
(function (g) {
  var SENATO = true;
  var L = { q1: 11931.08, q2: 15908.10, tk: 36151.98, isee: 8494.20, ca70: 11325.60, solo: 10242.31, coppia: 17570.67, solo27: 10242.31, coppia27: 17570.67, mil: 787.87, rai: 8000, sal: 28000 };
  function verifica(x) {
    // x: {anno, contr (0-5: anni di età in meno per i contributi), coppia, pens (al mese), altri (l'anno), con (l'anno), isee (num o null), conv}
    var eta = 2027 - x.anno, etaMil = 70 - Math.max(0, Math.min(5, x.contr || 0)), p = x.pens * 13, mio = p + x.altri, due = mio + (x.coppia ? x.con : 0), r = {};
    r.quat = eta < 64 ? 'eta' : !x.pens ? 'nopens' : mio <= L.q1 ? 'si1' : mio <= L.q2 ? 'si2' : mio <= L.q2 * 1.05 ? 'forse' : 'red';
    r.ticket = eta < 65 ? 'eta' : due <= L.tk ? 'si' : 'red';
    r.carta = eta < 65 ? 'eta' : mio >= (eta >= 70 ? L.ca70 : L.isee) ? 'red' : x.isee === null ? 'forse' : x.isee < L.isee ? 'si' : 'isee';
    r.mil = !x.pens ? 'nopens' : (x.pens >= L.mil || mio >= L.solo27 || (x.coppia && due >= L.coppia27)) ? 'red'
      : eta < etaMil ? 'eta' : (mio <= L.solo && (!x.coppia || due <= L.coppia)) ? 'si' : 'forse';
    r.rai = eta < 75 ? 'eta' : due > L.rai ? 'red' : x.conv ? 'conv' : eta === 75 ? 'mese' : 'si';
    r.sal = x.anno > 1951 ? 'eta' : !x.pens ? 'nopens' : p <= L.sal ? 'si' : 'red';
    r.eta = eta; r.etaMil = etaMil; r.mio = mio; r.due = due;
    return r;
  }
  function num(s) {
    s = String(s || '').replace(/[€\s]/g, '');
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    var n = parseFloat(s); return isFinite(n) && n > 0 ? n : 0;
  }
  g.TLAnziani = { verifica: verifica, num: num };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  for (var a = 1925; a <= 1970; a++) $('anno').add(new Option(a, a, a === 1950, a === 1950));
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function eur(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.') + ' €'; }
  function link(u, t) { return '<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>'; }
  function scheda(c, t, d) {
    var b = { si: 'SEMBRA DI SÌ', no: 'NO', forse: 'DA CONTROLLARE', voto: 'MANCA IL VOTO' }[c];
    return '<div class="r ' + (c === 'voto' ? 'forse' : c) + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>';
  }
  function render() {
    var coppia = radio('cop') === 'si', boh = $('boh').checked;
    $('fcon').hidden = !coppia; $('isee').disabled = boh;
    var iseeV = $('isee').value.trim();
    if (!$('pens').value.trim()) { $('out').innerHTML = '<div class="hint">👆 Scrivi la tua pensione al mese: ti diciamo quali aiuti ti spettano.</div>'; $('res').innerHTML = ''; return; }
    var x = { anno: +$('anno').value, contr: +$('contr').value, coppia: coppia, pens: num($('pens').value), altri: num($('altri').value), con: num($('con').value), isee: boh || !iseeV ? null : num(iseeV), conv: radio('conv') === 'si' };
    var r = verifica(x), S = [], cambio = ' Limiti del 2026: quelli del 2027 devono ancora uscire.';
    var np = 'Serve una pensione.';
    // quattordicesima
    var t = 'Quattordicesima';
    if (r.quat === 'si1') S.push(['si', t + ': da 437 a 655 €', 'Arriva a luglio con la pensione. La cifra dipende dagli anni di contributi. Di solito non serve la domanda; se non la vedi, vai al patronato. Se compi 64 anni nel 2027 può essere più bassa. Non vale con il solo assegno sociale o di invalidità civile.' + cambio]);
    else if (r.quat === 'si2') S.push(['si', t + ': da 336 a 504 €', 'Arriva a luglio con la pensione. La cifra dipende dagli anni di contributi. Di solito non serve la domanda; se non la vedi, vai al patronato. Se compi 64 anni nel 2027 può essere più bassa. Non vale con il solo assegno sociale o di invalidità civile.' + cambio]);
    else if (r.quat === 'forse') S.push(['forse', t, 'Sei poco sopra il limite del 2026 (15.908 €). Quello del 2027 sarà un po\' più alto: chiedi al patronato.']);
    else S.push(['no', t, r.quat === 'eta' ? 'Parte da 64 anni: per te dal ' + (x.anno + 64) + '.' : r.quat === 'nopens' ? np : 'Il tuo reddito supera 15.908 € l\'anno.']);
    // ticket
    t = 'Visite ed esami senza ticket';
    S.push(r.ticket === 'si' ? ['si', t, 'Quando hai superato i 65 anni. Codice E01: controlla che ci sia sulla ricetta. Se manca, chiedi alla tua ASL. Conta il reddito della famiglia, non l\'ISEE. Per i farmaci le regole sono diverse.']
      : ['no', t, r.ticket === 'eta' ? 'Vale oltre i 65 anni: per te dal ' + (x.anno + 65) + '.' : 'Il reddito della famiglia supera 36.151,98 €. Restano le esenzioni per malattia o invalidità.']);
    // carta acquisti
    t = 'Carta acquisti: 80 € ogni 2 mesi';
    var alt = ' Ci sono altri limiti: risparmi fino a 15.000 €, una sola auto, una sola bolletta della luce. Se prendi l\'Assegno di inclusione, la carta conta nel reddito e l\'ADI può diminuire: fatti fare il conto dal CAF. <a href="/calcolatori/carta-acquisti-2027-ti-spetta.html">Controlla tutti i limiti qui</a>.';
    S.push(r.carta === 'si' ? ['si', t, 'Devi avere già compiuto 65 anni. La domanda si fa all\'ufficio postale.' + alt + cambio]
      : r.carta === 'forse' ? ['forse', t, 'Per età e reddito ci sei. Serve un ISEE sotto 8.494,20 €: fallo gratis al CAF. Poi domanda all\'ufficio postale.' + alt + cambio]
      : ['no', t, r.carta === 'eta' ? 'Parte da 65 anni: per te dal ' + (x.anno + 65) + '.' : r.carta === 'isee' ? 'L\'ISEE deve essere sotto 8.494,20 €.' : 'Il tuo reddito deve stare sotto ' + (r.eta >= 70 ? '11.325,60' : '8.494,20') + ' € l\'anno.']);
    // incremento al milione
    t = 'Aumento della pensione bassa';
    var c96 = ' <b>Contributi solo dal 1996?</b> Il totale può essere più basso.';
    var quando = r.eta === r.etaMil ? 'Nel 2027 compi ' + r.etaMil + ' anni: parte dal mese dopo il compleanno.' : 'Con i contributi che hai indicato spetta da ' + r.etaMil + ' anni: tu ci sei già.';
    S.push(r.mil === 'si' ? ['si', t + ': fino a 787,87 € al mese in tutto', '787,87 € è il totale, non l\'aumento (valore provvisorio INPS). ' + quando + ' Se non la vedi sul cedolino, vai al patronato e chiedi la "ricostituzione".' + c96]
      : r.mil === 'forse' ? ['forse', t, 'Sei vicino ai limiti del 2027 (10.242,31 € da solo, 17.570,67 € in coppia, valori provvisori): chiedi al patronato.']
      : ['no', t, r.mil === 'eta' ? 'Con i contributi che hai indicato parte da ' + r.etaMil + ' anni: per te dal ' + (x.anno + r.etaMil) + '.' + (r.etaMil > 65 ? ' Con più contributi si scende, fino a 65 anni.' : '') + ' Se hai un\'invalidità totale o una pensione di inabilità parte da 60 anni: chiedi al patronato.' : r.mil === 'nopens' ? 'Serve una pensione o l\'assegno sociale.' : 'La pensione o i redditi superano il limite (787,87 € al mese; 10.242,31 € l\'anno da solo, 17.570,67 € in coppia).']);
    // canone
    t = 'Canone Rai: 0 € invece di 90';
    var tool = ' ' + link('/calcolatori/canone-rai-2027-lo-paghi.html', 'Come fare, passo per passo');
    S.push(r.rai === 'si' ? ['si', t, 'Non è automatico: serve il modulo, 1 volta sola.' + tool]
      : r.rai === 'mese' ? ['forse', t, 'Compi 75 anni nel 2027: dipende dal mese.' + tool]
      : ['no', 'Canone Rai gratis', r.rai === 'eta' ? 'Parte da 75 anni: per te dal ' + (x.anno + 75) + '.' : r.rai === 'conv' ? 'In casa c\'è un\'altra persona con un reddito.' : 'Il reddito' + (coppia ? ' tuo e del coniuge' : '') + ' supera 8.000 € l\'anno.']);
    // 300 euro
    t = '300 € per curarti';
    S.push(r.sal === 'si' ? [SENATO ? 'si' : 'voto', t, (SENATO ? '' : '<b>Non è ancora legge:</b> il Senato vota il 29 dicembre. Se passa, i requisiti li hai. ') + 'Domanda all\'INPS entro il 31 maggio 2027, quando escono le istruzioni dell\'INPS. Si usano per spese sanitarie fatte dopo l\'accredito ed entro il 31 dicembre 2027. Quello che non spendi si restituisce. Contano le pensioni del 2025. I soldi stanziati possono finire.']
      : ['no', t, r.sal === 'eta' ? 'È per chi è nato entro il 1951.' : r.sal === 'nopens' ? np : 'Le pensioni superano 28.000 € l\'anno.']);
    var ns = S.filter(function (s) { return s[0] === 'si'; }).length, nf = S.filter(function (s) { return s[0] === 'forse'; }).length, nv = S.filter(function (s) { return s[0] === 'voto'; }).length;
    var o = '<div class="big">' + ns + ' <small>' + (ns === 1 ? 'aiuto che sembra spettarti' : 'aiuti che sembrano spettarti') + '</small></div>', e = [];
    if (nf) e.push(nf + ' da controllare'); if (nv) e.push('1 aspetta il voto del Senato');
    if (e.length) o += '<div class="sub">E ' + e.join(', ') + '.</div>';
    o += '<div class="note">Reddito usato per il conto: ' + eur(r.mio) + ' l\'anno' + (coppia ? ' tuo, ' + eur(r.due) + ' in due' : '') + ' (pensione per 13 mesi, più gli altri redditi).</div>';
    o += '<div class="sub">👉 Cosa fare adesso: ' + (ns + nf ? 'fai vedere questa pagina a un patronato o a un CAF, con il cedolino della pensione.' : 'per questi 6 aiuti niente. Se il reddito scende, ricontrolla.') + '</div>';
    var ord = { si: 0, voto: 1, forse: 2, no: 3 };
    $('out').innerHTML = o;
    $('res').innerHTML = S.map(function (s, i) { return [s, i]; }).sort(function (m, n) { return ord[m[0][0]] - ord[n[0][0]] || m[1] - n[1]; }).map(function (m) { return scheda.apply(null, m[0]); }).join('');
  }
  [].forEach.call(document.querySelectorAll('.calc input,.calc select'), function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/bonus-anziani-2027-quali-ti-spettano.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
