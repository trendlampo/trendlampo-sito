/* Trend Lampo – Canone Rai 2027: lo paghi? (26/12/2026)
   Regole lette il 26/12/2026 sulle pagine dell'Agenzia delle Entrate (Canone TV):
   - 90 euro l'anno, 10 rate in bolletta da gennaio a ottobre;
   - over 75: reddito proprio + coniuge fino a 8.000 euro (anno prima), nessun altro convivente con reddito
     (tranne colf e badanti), TV nella casa di residenza; 75 anni entro il 31/1 = tutto l'anno,
     dal 1/2 al 31/7 = secondo semestre; il modulo non si ripete;
   - senza TV: dichiarazione dal 1/7 al 31/1 = anno intero, dal 1/2 al 30/6 = secondo semestre; vale 1 anno;
   - doppio addebito nella stessa famiglia: quadro B, in qualunque momento, non si ripete. */
(function (g) {
  var ANNO = 2027;
  function eta(mese, anno) {
    // 'anno' = 75 anni entro il 31 gennaio 2027; 'sem' = dal 1 febbraio al 31 luglio 2027; 'no' = dopo
    var a75 = anno + 75;
    if (a75 < ANNO || (a75 === ANNO && mese === 1)) return 'anno';
    if (a75 === ANNO && mese >= 2 && mese <= 7) return 'sem';
    return 'no';
  }
  function quando(mese, anno) {
    // primo periodo senza canone per chi oggi non ha ancora l'età
    var a75 = anno + 75;
    if (mese === 1) return { anno: a75, tutto: true };
    if (mese <= 7) return { anno: a75, tutto: false };
    return { anno: a75 + 1, tutto: true };
  }
  function verifica(x) {
    // x: {tv:bool, mese:1-12, anno:num, red:'ok'|'su'|'boh', altri:bool, doppia:bool}
    if (!x.tv) return { e: 'notv', paga: 0 };
    var et = eta(x.mese, x.anno), no = [];
    if (et === 'no') no.push('eta');
    if (x.red === 'su') no.push('reddito');
    if (x.altri) no.push('altri');
    if (no.length) return { e: 'paga', paga: 90, no: no, eta: et };
    if (x.red === 'boh') return { e: 'forse', paga: null, eta: et };
    return { e: et === 'anno' ? 'zero' : 'meta', paga: et === 'anno' ? 0 : null, eta: et };
  }
  g.TLCanone = { verifica: verifica, eta: eta, quando: quando };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  MESI.forEach(function (m, i) { $('mese').add(new Option(m, i + 1)); });
  for (var a = 1920; a <= 2008; a++) $('anno').add(new Option(a, a, a === 1950, a === 1950));
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  var DOVE = 'Raccomandata <b>senza busta</b>, con la copia di un documento, a: Agenzia delle Entrate – Direzione Provinciale I di Torino – Ufficio Canone TV – Casella postale 22 – 10121 Torino. Oppure a mano in un ufficio dell\'Agenzia delle Entrate, o con la PEC se hai la firma digitale.';
  var MOD75 = '<a href="https://www.agenziaentrate.gov.it/portale/Schede/Agevolazioni/Canone+TV/Casi+particolari+di+esonero+TV/Cittadini+ultrasettantacinquenni/" target="_blank" rel="noopener">Scarica il modulo dal sito dell\'Agenzia delle Entrate</a>';
  var MODTV = '<a href="https://www.agenziaentrate.gov.it/portale/web/guest/aree-tematiche/canone-tv/casi-di-esonero/cittadini-che-non-detengono-tv" target="_blank" rel="noopener">Modulo e invio online sul sito dell\'Agenzia delle Entrate</a>';
  function render() {
    var tv = radio('tv') === 'si';
    $('solotv').hidden = !tv;
    var x = { tv: tv, mese: +$('mese').value, anno: +$('anno').value, red: radio('red'), altri: radio('altri') === 'si', doppia: radio('doppia') === 'si' };
    var r = verifica(x), h = '', o = '';
    if (r.e === 'notv') {
      o = '<div class="big">0 € <small>se mandi la dichiarazione</small></div><div class="sub">✅ Senza TV il canone non si paga. Ma non è automatico: devi dirlo tu, <b>entro il 31 gennaio 2027</b>.</div>';
      h += scheda('si', 'COSA FARE ADESSO', 'Manda la dichiarazione entro il 31 gennaio', 'È la dichiarazione "di non detenzione" (quadro A). La manda chi ha la bolletta della luce intestata. Nessuno in famiglia deve avere una TV in casa. ' + MODTV + ', oppure vai a un CAF.');
      h += scheda('forse', 'OGNI ANNO', 'Vale solo per 1 anno', 'Va rifatta ogni anno. Se la mandi dal 1° febbraio al 30 giugno, non paghi solo la seconda metà dell\'anno.');
    } else if (r.e === 'zero') {
      o = '<div class="big">0 € <small>se mandi il modulo</small></div><div class="sub">✅ Hai i requisiti per non pagare il canone per tutto il 2027. Ma non è automatico: serve il modulo.</div>';
      h += scheda('si', 'COSA FARE ADESSO', 'Manda il modulo, 1 volta sola', MOD75 + '. Se i requisiti restano, non devi rifarlo negli anni dopo.');
      h += scheda('forse', 'DOVE', 'Come si manda', DOVE);
      h += scheda('forse', 'QUANDO', 'Prima lo mandi, prima si ferma la rata', 'Se lo mandi entro il 15 del mese, di norma la rata si ferma dal mese dopo. Dal 16 in poi, da quello dopo ancora. Esempio: modulo mandato entro il 15 gennaio, niente rata da febbraio.');
      h += scheda('si', 'GIÀ PAGATO?', 'Puoi chiedere il rimborso', 'Se hai pagato ma avevi già i requisiti, c\'è il modulo di rimborso nella stessa pagina dell\'Agenzia.');
    } else if (r.e === 'meta') {
      o = '<div class="big">Metà <small>anno</small></div><div class="sub">🟡 Compi 75 anni tra febbraio e luglio 2027: paghi la prima metà del 2027, la seconda no.</div>';
      h += scheda('si', 'COSA FARE ADESSO', 'Manda il modulo, 1 volta sola', MOD75 + '. Se i requisiti restano, non devi rifarlo.');
      h += scheda('forse', 'DOVE', 'Come si manda', DOVE);
    } else if (r.e === 'forse') {
      o = '<div class="big" style="font-size:clamp(28px,6vw,44px)">🟡 Dipende dal reddito</div><div class="sub">Per l\'età ci sei. Non paghi se nel 2026 tu e tuo marito o tua moglie, insieme, non avete superato <b>8.000 euro</b>.</div>';
      h += scheda('forse', 'COSA CONTA', 'Pensione, stipendio, affitti, interessi', 'Conta il reddito su cui si pagano le tasse (lo trovi nel 730 o nella Certificazione Unica), più gli interessi di banca, Poste, BOT e titoli di Stato.');
      h += scheda('si', 'COSA NON CONTA', 'Casa dove abiti, invalidità civile, liquidazione', 'Non contano la casa di abitazione, le pensioni di invalidità civile, le pensioni di guerra, le rendite INAIL, il TFR.');
      h += scheda('forse', 'COSA FARE ADESSO', 'Fatti fare il conto', 'Porta il 730 o la Certificazione Unica a un CAF o a un patronato. Se sei sotto 8.000 euro: ' + MOD75 + '.');
    } else {
      var q = quando(x.mese, x.anno), perche = [];
      if (r.no.indexOf('eta') >= 0) perche.push('non hai ancora 75 anni');
      if (r.no.indexOf('reddito') >= 0) perche.push('il reddito supera 8.000 euro');
      if (r.no.indexOf('altri') >= 0) perche.push('in casa c\'è un\'altra persona con un reddito');
      o = '<div class="big">90 € <small>l\'anno</small></div><div class="sub">❌ Il canone lo paghi: ' + perche.join(' e ') + '. Sono 9 euro al mese nella bolletta della luce, da gennaio a ottobre.</div>';
      h += scheda('forse', 'COSA FARE ADESSO', 'Niente', 'Arriva da solo in bolletta. Controlla solo che non ti arrivi 2 volte.');
      if (r.no.indexOf('eta') >= 0 && r.no.length === 1 && x.red !== 'su')
        h += scheda('si', 'PIÙ AVANTI', 'Potrai non pagarlo ' + (q.tutto ? 'dal ' + q.anno : 'dalla seconda metà del ' + q.anno), 'Quando compi 75 anni, se il reddito resta sotto 8.000 euro. Servirà il modulo.');
    }
    if (tv && x.doppia) h += scheda('si', '2 BOLLETTE', 'Nella stessa famiglia se ne paga 1 solo', 'Chi riceve il canone in più manda la dichiarazione (quadro B) con il codice fiscale di chi lo paga già. Si può fare in qualunque momento e non va ripetuta. ' + MODTV + '.');
    if (tv && r.e !== 'paga') h += scheda('forse', 'ATTENZIONE', 'Vale per la TV nella casa dove hai la residenza', 'Se la TV è in un\'altra casa, l\'esenzione per età non spetta.');
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  [].forEach.call(document.querySelectorAll('.calc input,.calc select'), function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/canone-rai-2027-lo-paghi.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
