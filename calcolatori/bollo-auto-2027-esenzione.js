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
  // Tariffe 2026 in euro per kW, fino a 100 kW, pagamento per 12 mesi. Ordine: Euro 0,1,2,3,4,5,6. Controllate il 26/12/2026.
  var TARIFFE = {
    'Abruzzo': [3.63, 3.51, 3.39, 3.27, 3.12, 3.12, 3.12],
    'Basilicata': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Bolzano (Provincia)': [2.70, 2.61, 2.52, 2.43, 2.32, 2.09, 1.96],
    'Calabria': [3.30, 3.19, 3.08, 2.97, 2.84, 2.84, 2.84],
    'Campania': [3.63, 3.51, 3.39, 3.27, 3.12, 3.12, 3.12],
    'Emilia-Romagna': [3.30, 3.19, 3.07, 2.97, 2.84, 2.84, 2.84],
    'Friuli-Venezia Giulia': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Lazio': [3.30, 3.19, 3.08, 2.97, 2.84, 2.84, 2.84],
    'Liguria': [3.30, 3.19, 3.08, 2.97, 2.84, 2.84, 2.84],
    'Lombardia': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Marche': [3.24, 3.13, 3.02, 2.92, 2.79, 2.79, 2.79],
    'Molise': [3.53, 3.38, 3.24, 3.09, 2.76, 2.76, 2.76],
    'Piemonte': [3.18, 3.07, 2.97, 2.86, 2.73, 2.73, 2.73],
    'Puglia': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Sardegna': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Sicilia': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Toscana': [3.47, 3.35, 3.23, 3.12, 2.71, 2.71, 2.71],
    'Trento (Provincia)': [3.00, 2.90, 2.80, 2.70, 2.58, 2.06, 1.96],
    'Umbria': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Valle d\'Aosta': [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58],
    'Veneto': [3.30, 3.19, 3.08, 2.97, 2.84, 2.84, 2.84]
  };
  // Piemonte: fino a 53 kW vale la tariffa base, da 54 a 100 kW quella della tabella qui sopra.
  var PIEMONTE53 = [3.00, 2.90, 2.80, 2.70, 2.58, 2.58, 2.58];
  var ACCORDO = ['Sicilia', 'Trento (Provincia)', 'Bolzano (Provincia)'];
  function costo(regione, kw, euro) {
    if (!TARIFFE[regione] || !(kw > 0) || kw > 100) return null;
    var t = regione === 'Piemonte' && kw <= 53 ? PIEMONTE53 : TARIFFE[regione];
    return Math.round(kw * t[euro] * 100) / 100;
  }
  function euroTxt(n) { return n.toFixed(2).replace('.', ',') + ' €'; }
  // d: { kw, alim: 'benzina'|'gasolio'|'ibrida'|'bifuel'|'elettrica'|'altro', persona: bool, assic: bool,
  //      veicoli: 'uno'|'minore'|'pari'|'altro', regione: nome, mese: 0-11, anno }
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
    } else if (ACCORDO.indexOf(d.regione) >= 0) {
      o.esito = 'verifica';
      o.titolo = 'MANCA L\'ACCORDO';
      o.testo = 'I requisiti ci sono, ma in ' + (d.regione === 'Sicilia' ? 'Sicilia' : 'provincia di ' + d.regione.split(' ')[0]) + ' l\'esenzione vale solo dopo un accordo con lo Stato. Al 26 dicembre 2026 non risulta firmato: chiedi prima di non pagare. Termine di pagamento: ' + fmt(t) + '.';
    } else if (d.regione === 'Valle d\'Aosta') {
      o.esito = 'verifica';
      o.titolo = 'CONTROLLA PRIMA';
      o.testo = 'I requisiti ci sono, ma le fonti non sono concordi sulla Valle d\'Aosta: chiedi alla Regione prima di non pagare. Termine di pagamento: ' + fmt(t) + '.';
    } else {
      o.esito = 'esente';
      o.titolo = 'NON LO PAGHI';
      o.testo = 'Il termine di pagamento (' + fmt(t) + ') cade nel 2027 e l\'auto ha i requisiti: il bollo 2027 non è dovuto. Non c\'è una domanda nazionale da presentare.';
      if (d.regione === 'Sardegna' || d.regione === 'Friuli-Venezia Giulia') o.note.push('In ' + d.regione + ' il bollo è gestito dall\'Agenzia delle Entrate e l\'accordo con lo Stato non risulta necessario.');
      if (d.veicoli === 'pari') o.note.push('Hai più veicoli con la stessa potenza: è esente quello con il bollo più basso.');
      if (!d.regione) o.note.push('In Sicilia, a Trento e a Bolzano manca ancora l\'accordo con lo Stato: scegli la tua Regione qui sopra.');
      o.note.push('Controlla comunque le indicazioni della tua Regione: l\'applicazione automatica non è garantita ovunque.');
      o.note.push('Attenzione alle truffe: SMS o email che chiedono di cliccare un link per "attivare" l\'esenzione sono falsi.');
    }
    return o;
  }
  // Addebito in banca (domiciliazione), pagine ufficiali delle Regioni ricontrollate il 27/12/2026.
  // Lombardia e Campania: revoca entro la fine del mese prima di quello del pagamento, cioè il mese in cui scade il bollo.
  function addebito(d, r) {
    var y = new Date(d.anno, d.mese + 2, 0).getFullYear(), g = d.regione;
    if (y !== 2027) return null;
    if (r.esito === 'paghi') return g === 'Lazio' ? { tipo: 'forse', testo: '<strong>Addebito in banca, Lazio:</strong> per il 2027 la Regione ha sospeso gli addebiti dei veicoli che potrebbero essere esenti. Se il tuo bollo va pagato, controlla che l\'addebito parta davvero.' } : null;
    if (r.esito !== 'esente') return { tipo: 'forse', testo: '<strong>Addebito in banca:</strong> prima di toglierlo chiedi alla Regione o alla Provincia se per te l\'esenzione vale.' };
    var altri = d.veicoli === 'uno' ? '' : ' Togli solo quello del veicolo esente, non quelli degli altri veicoli che pagano.';
    if (g === 'Lombardia' || g === 'Campania') {
      var e = new Date(d.anno, d.mese + 1, 0), tardi = d.oggi && d.oggi > e;
      return { tipo: 'no', testo: '<strong>Addebito in banca, ' + g + ': toglilo tu' + (tardi ? '.' : ' entro il ' + fmt(e) + '.') + '</strong> Se non revochi il mandato, il bollo ti viene addebitato lo stesso. Si fa in banca oppure ' +
        (g === 'Lombardia' ? 'dall\'Area Personale Tributi della Regione' : 'dal Portale delle Entrate della Regione') + ' (con SPID, CIE o CNS).' + altri +
        (tardi ? ' Il termine per la revoca era il ' + fmt(e) + ': senti subito la banca e la Regione.' : '') };
    }
    if (g === 'Piemonte') return { tipo: 'no', testo: '<strong>Addebito in banca, Piemonte: toglilo tu.</strong> Non si ferma da solo. La Regione dice che puoi revocarlo in qualsiasi momento, dal servizio "Domicilia il bollo" di Tassa Auto Piemonte o, se la tua banca lo permette, dall\'home banking. Fallo prima della scadenza.' + altri };
    if (g === 'Lazio') return { tipo: 'si', testo: '<strong>Addebito in banca, Lazio: lo ferma la Regione.</strong> Per il 2027 ha sospeso gli addebiti dei veicoli che potrebbero essere esenti. Non è però una conferma: i requisiti li devi controllare tu. Se poi non ti spetta, paghi il bollo senza sanzioni né interessi.' };
    return { tipo: 'forse', testo: g ? '<strong>Addebito in banca:</strong> non dare per scontato che si fermi da solo. Chiedi alla tua Regione o alla banca se devi revocarlo.' : '<strong>Addebito in banca:</strong> scegli la Regione qui sopra. In Lombardia, Campania e Piemonte devi toglierlo tu.' };
  }
  root.TLBOLLO = { verifica: verifica, addebito: addebito, costo: costo, TARIFFE: TARIFFE, termine: termine, fmt: fmt };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function render() {
    var kw = parseFloat(String($('kw').value).replace(',', '.'));
    if (isNaN(kw) || kw <= 0) { $('out').innerHTML = '<span class="hint">👆 Scrivi i kW dell\'auto: li trovi sul libretto alla voce P.2.</span>'; $('res').innerHTML = ''; return; }
    var sc = $('scad').value.split('-');
    var dati = { kw: kw, alim: $('alim').value, persona: radio('pf') === 's', assic: radio('as') === 's', veicoli: $('veic').value, regione: $('reg').value, mese: +sc[1], anno: +sc[0], oggi: new Date(new Date().setHours(0, 0, 0, 0)) };
    var r = verifica(dati), ad = $('add').value === 's' ? addebito(dati, r) : null;
    var ico = r.esito === 'esente' ? '✅ ' : r.esito === 'paghi' ? '💶 ' : '❓ ';
    var reg = $('reg').value, alim = $('alim').value;
    var c = alim === 'elettrica' || alim === 'altro' ? null : costo(reg, kw, +$('euro').value), q = '';
    if (c !== null) {
      q = '<div class="grid"><div class="cell"><div class="l">Bollo di oggi (tariffe 2026, 1 anno)</div><div class="v">' + euroTxt(c) + '</div></div><div class="cell"><div class="l">' +
        (r.esito === 'esente' ? 'Nel 2027 risparmi' : r.esito === 'paghi' ? 'Da pagare, circa' : 'Se l\'esenzione vale, risparmi') + '</div><div class="v">' + euroTxt(c) + '</div></div></div>';
    } else if (!reg) q = '<div class="note">👆 Scegli la Regione per vedere quanto costa il bollo e quanto risparmi.</div>';
    $('out').innerHTML = '<div class="big">' + ico + r.titolo + '</div><div class="sub">' + r.testo + '</div>' + q;
    var h = '';
    if (ad) h += '<div class="r ' + ad.tipo + '"><div class="d">' + ad.testo + '</div></div>';
    if (r.esito === 'paghi') h += '<div class="r no"><div class="h"><span class="badge">ENTRO</span>' + r.termineTxt + '</div><div class="d">La cifra esatta può cambiare per sconti e riduzioni regionali: controllala con la targa sul <a href="https://aci.gov.it/servizio/calcola-online-il-bollo-ed-il-superbollo/" target="_blank" rel="noopener">servizio ufficiale ACI</a>.</div></div>';
    r.note.forEach(function (n) { h += '<div class="r ' + (r.esito === 'esente' ? 'si' : 'forse') + '"><div class="d">' + n + '</div></div>'; });
    $('res').innerHTML = h;
  }
  Object.keys(TARIFFE).forEach(function (n) { var o = document.createElement('option'); o.value = o.textContent = n; $('reg').appendChild(o); });
  var s = $('scad'), oggi = new Date(2026, 11, 1);
  for (var i = -11; i < 14; i++) {
    var d = new Date(2026, 11 + i, 1), o = document.createElement('option');
    o.value = d.getFullYear() + '-' + d.getMonth();
    o.textContent = MESI[d.getMonth()].charAt(0).toUpperCase() + MESI[d.getMonth()].slice(1) + ' ' + d.getFullYear();
    if (d.getTime() === oggi.getTime()) o.selected = true;
    s.appendChild(o);
  }
  ['kw', 'alim', 'veic', 'add', 'reg', 'euro', 'scad'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function (x) { x.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/bollo-auto-2027-esenzione.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
