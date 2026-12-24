// Bollo auto 2027: lo paghi o no, e entro quando - Trend Lampo
// Regole: art. 2 del decreto-legge 162/2026, convertito dalla legge 209/2026 (sintesi ACI).
(function (root) {
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  // Il bollo che scade nel mese indicato si paga entro l'ultimo giorno del mese successivo.
  // Se cade di sabato, domenica o festivo passa al primo giorno feriale (ACI: dicembre 2026 -> 1 febbraio 2027).
  function termine(mese, anno) { // mese: 0-11
    var t = new Date(anno, mese + 2, 0);
    while (t.getDay() === 0 || t.getDay() === 6 || (t.getMonth() === 10 && t.getDate() === 1) || (t.getMonth() === 0 && t.getDate() === 1) || (t.getMonth() === 4 && t.getDate() === 1)) t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
    return t;
  }
  function fmt(d) { return (d.getDate() === 1 ? '1°' : d.getDate()) + ' ' + MESI[d.getMonth()] + ' ' + d.getFullYear(); }
  // d: { kw, alim: 'benzina'|'gasolio'|'ibrida'|'bifuel'|'elettrica'|'altro', persona: bool, assic: bool,
  //      veicoli: 'uno'|'minore'|'pari'|'altro', speciale: bool, mese: 0-11, anno }
  function verifica(d) {
    // Per l'esenzione conta l'anno del termine ordinario (fine del mese dopo), non l'eventuale slittamento.
    var t = termine(d.mese, d.anno), y = new Date(d.anno, d.mese + 2, 0).getFullYear();
    var manca = [];
    if (!d.persona) manca.push('l\'auto non è intestata a una persona fisica');
    if (!(d.kw <= 80)) manca.push('la potenza supera gli 80 kW');
    if (d.alim === 'elettrica') manca.push('le auto solo elettriche non rientrano in questa esenzione (possono averne altre, regionali)');
    if (d.alim === 'altro') manca.push('la legge parla di auto a benzina o gasolio, anche abbinati a un\'altra alimentazione');
    if (!d.assic) manca.push('l\'auto deve essere regolarmente assicurata');
    if (d.veicoli === 'altro') manca.push('l\'esenzione vale per un solo veicolo a persona: quello con la potenza più bassa');
    var requisiti = manca.length === 0;
    var o = { termine: t, termineTxt: fmt(t), requisiti: requisiti, manca: manca, note: [] };
    if (y <= 2026) {
      o.esito = 'paghi';
      o.titolo = 'LO PAGHI';
      o.testo = 'Il termine di pagamento è il ' + fmt(t) + ': cade nel 2026, quindi il bollo va pagato intero, anche se copre quasi tutto il 2027.';
      if (d.oggi && d.oggi > t) o.note.push('Il termine è già passato: al bollo si aggiungono sanzione e interessi. Se paghi da solo, prima che arrivi l\'avviso, la sanzione è ridotta.');
      o.note.push(requisiti
        ? 'Buona notizia per il bollo successivo: se le regole restano queste, con i requisiti che hai indicato rientri nell\'esenzione per i termini di pagamento del 2027.'
        : 'Pagare a gennaio non cambia nulla: il bollo resta dovuto, con le sanzioni per il ritardo.');
    } else if (y >= 2028) {
      o.esito = 'verifica';
      o.titolo = 'DA VEDERE';
      o.testo = 'Il termine di pagamento è il ' + fmt(t) + '. L\'esenzione già in vigore vale solo per i termini che cadono nel 2027. La Manovra che la prolunga è stata approvata dalla Camera il 22 dicembre 2026: manca il voto del Senato.';
    } else if (manca.length === 1 && d.alim === 'elettrica') {
      o.esito = 'verifica';
      o.titolo = 'DA VERIFICARE';
      o.testo = 'Termine di pagamento: ' + fmt(t) + '. Le auto solo elettriche non rientrano in questa esenzione, ma molte Regioni ne prevedono di proprie: controlla la guida ACI della tua Regione.';
    } else if (!requisiti) {
      o.esito = 'paghi';
      o.titolo = 'LO PAGHI';
      o.testo = 'Termine di pagamento: ' + fmt(t) + '. Non rientri nell\'esenzione 2027 perché ' + manca.join('; ') + '.';
    } else if (d.speciale) {
      o.esito = 'verifica';
      o.titolo = 'DA VERIFICARE';
      o.testo = 'I requisiti ci sono, ma nelle Regioni a statuto speciale e nelle Province autonome valgono accordi propri con lo Stato: controlla le comunicazioni della tua Regione o Provincia.';
    } else {
      o.esito = 'esente';
      o.titolo = 'NON LO PAGHI';
      o.testo = 'Il termine di pagamento (' + fmt(t) + ') cade nel 2027 e l\'auto ha i requisiti: il bollo 2027 non è dovuto. Non c\'è una domanda nazionale da presentare.';
      if (d.veicoli === 'pari') o.note.push('Hai più veicoli con la stessa potenza: è esente quello con il bollo più basso.');
      o.note.push('Controlla comunque le indicazioni della tua Regione: l\'applicazione automatica non è garantita ovunque.');
      o.note.push('Attenzione alle truffe: SMS o email che chiedono di cliccare un link per "attivare" l\'esenzione sono falsi.');
    }
    return o;
  }
  root.TLBOLLO = { verifica: verifica, termine: termine, fmt: fmt };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function render() {
    var kw = parseFloat(String($('kw').value).replace(',', '.'));
    if (isNaN(kw) || kw <= 0) { $('out').innerHTML = '<span class="hint">👆 Scrivi i kW dell\'auto: li trovi sul libretto alla voce P.2.</span>'; $('res').innerHTML = ''; return; }
    var sc = $('scad').value.split('-');
    var r = verifica({ kw: kw, alim: $('alim').value, persona: radio('pf') === 's', assic: radio('as') === 's', veicoli: $('veic').value, speciale: $('spec').checked, mese: +sc[1], anno: +sc[0], oggi: new Date(new Date().setHours(0, 0, 0, 0)) });
    var ico = r.esito === 'esente' ? '✅ ' : r.esito === 'paghi' ? '💶 ' : '❓ ';
    $('out').innerHTML = '<div class="big">' + ico + r.titolo + '</div><div class="sub">' + r.testo + '</div>';
    var h = '';
    if (r.esito === 'paghi') h += '<div class="r no"><div class="h"><span class="badge">ENTRO</span>' + r.termineTxt + '</div><div class="d">Quanto paghi dipende da kW, classe Euro e Regione: calcola la cifra esatta con la targa sul <a href="https://aci.gov.it/servizio/calcola-online-il-bollo-ed-il-superbollo/" target="_blank" rel="noopener">servizio ufficiale ACI</a>.</div></div>';
    r.note.forEach(function (n) { h += '<div class="r ' + (r.esito === 'esente' ? 'si' : 'forse') + '"><div class="d">' + n + '</div></div>'; });
    $('res').innerHTML = h;
  }
  var s = $('scad'), oggi = new Date(2026, 11, 1);
  for (var i = -11; i < 14; i++) {
    var d = new Date(2026, 11 + i, 1), o = document.createElement('option');
    o.value = d.getFullYear() + '-' + d.getMonth();
    o.textContent = MESI[d.getMonth()].charAt(0).toUpperCase() + MESI[d.getMonth()].slice(1) + ' ' + d.getFullYear();
    if (d.getTime() === oggi.getTime()) o.selected = true;
    s.appendChild(o);
  }
  ['kw', 'alim', 'veic', 'spec', 'scad'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function (x) { x.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/bollo-auto-2027-esenzione.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
