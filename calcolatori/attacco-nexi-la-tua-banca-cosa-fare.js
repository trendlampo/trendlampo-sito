/* Trend Lampo – Attacco hacker a Nexi: la tua banca è nell'elenco? Cosa fare (25/12/2026)
   Fatti: informativa Nexi del 21/12/2026 (accesso non autorizzato rilevato il 10/12; sottratti dati di transazioni e carte,
   CVV in un numero limitato di casi, dati di contatto in un numero ancora più ridotto; con l'autenticazione forte la sola
   conoscenza dei dati non basta per le transazioni soggette a quei protocolli; Nexi NON dice quali carte né quante).
   Soglia 30 euro: La tua Europa (UE), "Pagamenti online sicuri".
   Elenco banche: solo banche con un documento 2025-2026 che parla di carte di credito Nexi. NON è completo.
   Una banca fuori elenco NON è "al sicuro": la risposta è sempre "non risulta nel nostro elenco". */
(function (g) {
  var BANCHE = [
    { n: 'Crédit Agricole Italia', k: ['credit agricole', 'agricole', 'cariparma', 'friuladria', 'carispezia', 'creval', 'credito valtellinese'], nota: '', f: 'https://www.nexigroup.com/content/dam/corp/downloads/media/press-release/2025/2025-07-25-cs-nexi-ca.pdf', ft: 'comunicato Nexi del 25/7/2025' },
    { n: 'Banca Mediolanum', k: ['mediolanum'], nota: '', f: 'https://www.bancamediolanum.it/static-assets/documenti/file/it/2026/06/17//FI_Monofunzione_Nexi.pdf', ft: 'foglio informativo del 19/6/2026' },
    { n: 'Banca Popolare di Sondrio', k: ['sondrio', 'popso', 'bps'], nota: '', f: 'https://nexi.it/content/dam/nexinew/download/trasparenza/privati-aziende/piano_di_sostituzione_indici_benchmark_nexi.pdf', ft: 'documento Nexi sulle carte collocate dalla banca' },
    { n: 'Banco BPM', k: ['banco bpm', 'bpm', 'banco popolare', 'popolare di milano', 'webank'], nota: 'Vale per le carte di credito avute fino a marzo 2026, diventate carte Nexi dal 15 marzo 2026. Le carte nuove possono avere un altro emittente: guarda cosa c\'è scritto sulla tua.', f: 'https://www.nexi.it/content/dam/nexinew/download/normative/concorsi/2026/nexi.nexitipremia2026.comunicazione%20.pdf', ft: 'regolamento Nexi 2026' },
    { n: 'Gruppo Cassa Centrale (BCC e Casse Rurali del gruppo)', k: ['cassa centrale', 'cassa rurale', 'casse rurali', 'banco marchigiano', 'bcc san marzano'], nota: 'Vale per le banche del Gruppo Cassa Centrale. Le BCC del gruppo Iccrea non sono in questo elenco.', f: 'https://www.bancomarchigiano.it/umbraco/surface/transparency/ShowFile/53759', ft: 'documento carte Nexi di maggio 2025' },
    { n: 'Casse Raiffeisen dell\'Alto Adige', k: ['raiffeisen'], nota: '', f: 'https://cdn.raiffeisen.it/8133/transparenz/Bank/Transpar.Nsf/48941a61bfd70507c1256c3f003b4600/63ea045729a40c98c1258560002c010a/$FILE/FI_A00015_individuale.pdf', ft: 'foglio informativo di maggio 2025' },
    { n: 'CiviBank', k: ['civibank', 'cividale'], nota: '', f: 'https://www.civibank.it/api/transparency-documents/file/332?culture=it', ft: 'foglio informativo di giugno 2026' },
    { n: 'illimity', k: ['illimity'], nota: '', f: 'https://a.storyblok.com/f/186519/x/eae539ccff/foglio-informativo-carta-di-credito_agosto_2026.pdf', ft: 'foglio informativo di agosto 2026' },
    { n: 'ViViBanca', k: ['vivibanca', 'vivi banca'], nota: '', f: 'https://vivibanca.it/public/upload/Foglio_Informativo_Carte_di_Credito_Privati.pdf', ft: 'foglio informativo di maggio 2025' },
    { n: 'Banca Agricola Popolare di Sicilia (ex Popolare di Ragusa)', k: ['agricola popolare', 'ragusa', 'baps', 'bapr'], nota: '', f: 'https://www.baps.it/trasparenza/fogli-informativi-per-servizi-di-partner-bapr-nexi-cartasi/attachment/fi_149', ft: 'foglio informativo di maggio 2025' }
  ];
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function trova(testo) {
    var t = norm(testo);
    if (t.length < 3) return null;
    for (var i = 0; i < BANCHE.length; i++) {
      var b = BANCHE[i];
      if (norm(b.n).indexOf(t) >= 0) return b;
      for (var j = 0; j < b.k.length; j++) {
        var k = b.k[j];
        if (t === k || (' ' + t + ' ').indexOf(' ' + k + ' ') >= 0 || (k.length >= 5 && t.length >= 5 && k.indexOf(t) === 0)) return b;
      }
    }
    return null;
  }
  function verifica(x) {
    // x: {banca: testo, scritta:'si'|'no'|'boh', spesa:'si'|'no'|'boh', contatto:'no'|'si'|'dato'}
    var b = trova(x.banca), scritto = norm(x.banca).length >= 3;
    var liv; // 'si' = usa Nexi, 'forse' = non si sa, 'no' = non risulta
    if (b || x.scritta === 'si') liv = 'si';
    else if (x.scritta === 'no' && scritto) liv = 'no';
    else liv = 'forse';
    var urgente = x.spesa === 'si' || x.contatto === 'dato';
    return { banca: b, liv: liv, urgente: urgente, scritto: scritto };
  }
  g.TLNexi = { verifica: verifica, trova: trova, BANCHE: BANCHE };
  if (typeof document === 'undefined') return;

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  var TEL = '<a href="tel:800151616">800 15 16 16</a>';
  function render() {
    var x = { banca: $('banca').value, scritta: radio('scritta'), spesa: radio('spesa'), contatto: radio('contatto') };
    var r = verifica(x), t, d;
    if (r.urgente) { t = '🚨 Blocca la carta adesso'; d = 'Non aspettare: fai subito i passi qui sotto, in ordine.'; }
    else if (r.liv === 'si') { t = '⚠️ La tua carta può essere tra quelle coinvolte'; d = (r.banca ? esc(r.banca.n) + ' dà carte di credito Nexi. ' : 'Se c\'è scritto Nexi, è una carta Nexi. ') + 'Nexi non ha detto quali carte sono state prese: non è una certezza, ma comportati come se lo fosse.'; }
    else if (r.liv === 'no') { t = '🔎 Non risulta una carta Nexi'; d = 'Questa banca non è nel nostro elenco e sulla carta non c\'è scritto Nexi. Il nostro elenco non è completo: controllare i movimenti è comunque una buona abitudine.'; }
    else { t = '❓ Non possiamo dirlo'; d = (r.scritto ? 'Questa banca non è nel nostro elenco, che non è completo. ' : 'Scrivi il nome della tua banca qui sopra. ') + 'Guarda la carta, l\'app e l\'estratto conto: se trovi la scritta Nexi, è una carta Nexi.'; }
    $('out').innerHTML = '<div class="big" style="font-size:clamp(28px,6vw,42px)">' + t + '</div><div class="sub">' + d + '</div>';
    var h = '';
    if (r.banca && r.banca.nota) h += scheda('forse', 'ATTENZIONE', esc(r.banca.n), esc(r.banca.nota));
    if (x.contatto === 'dato') h += scheda('no', 'SUBITO', 'Hai dato un codice o cliccato un link', '1. Blocca la carta: ' + TEL + ' (numero verde Nexi) oppure dall\'app.<br>2. Chiama la tua banca al numero scritto dietro la carta e racconta cosa è successo.<br>3. Cambia la password dell\'app e dell\'home banking.<br>4. Fai denuncia alla Polizia Postale o ai Carabinieri: la banca può chiedertela per contestare le spese.');
    if (x.spesa === 'si') h += scheda('no', 'SUBITO', 'C\'è una spesa che non hai fatto', '1. Blocca la carta: ' + TEL + ' (numero verde Nexi) oppure dall\'app.<br>2. Chiama la banca al numero scritto dietro la carta e di\' che non riconosci la spesa.<br>3. Chiedi come contestarla per riavere i soldi (si chiama «disconoscimento»).');
    if (x.contatto === 'si') h += scheda('forse', 'HAI FATTO BENE', 'Ti hanno cercato e non hai dato niente', 'Continua così. Non richiamare il numero che ti ha cercato e non aprire il link. Se vuoi essere sicuro, chiama tu il numero scritto dietro la carta.');
    if (x.spesa === 'boh') h += scheda('forse', 'PRIMA COSA', 'Guarda i movimenti della carta', 'Aprili dall\'app o dall\'home banking e torna qui. Guarda anche le spese piccole, sotto i 30 euro: sono quelle che possono passare senza la tua conferma.');
    if (!r.urgente && r.liv !== 'no') {
      h += scheda('si', 'COSA FARE', '3 cose, da oggi', '1. Guarda i movimenti della carta ogni pochi giorni, anche le spese piccole.<br>2. Se vedi una spesa non tua, chiama subito il numero scritto dietro la carta.<br>3. Se ti chiedono un codice per telefono, SMS o e-mail, non darlo: è il ladro che cerca la tua conferma.');
      h += scheda('si', 'NON SERVE', 'Bloccare la carta per precauzione', 'Nexi non ha chiesto ai clienti di bloccare le carte. Si blocca se c\'è una spesa strana o se hai dato un codice a qualcuno.');
    }
    if (r.banca) h += scheda('forse', 'DA DOVE LO SAPPIAMO', esc(r.banca.n), 'Fonte: <a href="' + esc(r.banca.f) + '" target="_blank" rel="noopener">' + esc(r.banca.ft) + '</a>.');
    $('res').innerHTML = h;
  }
  $('lb').innerHTML = BANCHE.map(function (b) { return '<option value="' + esc(b.n) + '">'; }).join('');
  $('elenco').innerHTML = BANCHE.map(function (b) { return '<li><strong>' + esc(b.n) + '</strong><br><a href="' + esc(b.f) + '" target="_blank" rel="noopener">' + esc(b.ft) + '</a></li>'; }).join('');
  [].forEach.call(document.querySelectorAll('.calc input'), function (i) { i.addEventListener('change', render); i.addEventListener('input', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/attacco-nexi-la-tua-banca-cosa-fare.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
