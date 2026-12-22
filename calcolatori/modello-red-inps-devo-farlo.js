/* Trend Lampo – Modello RED INPS: devo farlo? (22/12/2026)
   Regole: scheda INPS "La dichiarazione della situazione reddituale (RED)" (agg. 17/11/2026) e circolare INPS 195/2015:
   - chi ha solo la pensione e nessuna variazione rispetto all'anno prima non deve dichiarare nulla;
   - chi risiede in Italia e ha dichiarato TUTTI i redditi con 730 o Redditi PF non fa il RED, tranne lavoro autonomo,
     collaborazioni e pensioni estere, che vanno comunicati lo stesso;
   - interessi di banca/Poste, BOT, titoli e fondi non stanno nel 730: vanno dichiarati; lavoro dipendente all'estero: idem;
   - chi non fa il 730 ma ha altri redditi oltre pensione e casa di abitazione: RED.
   Scadenza 1/3/2027: poster INPS sollecito (redditi 2024) e messaggio INPS 3697/2026 (redditi 2025). */
(function (g) {
  function verifica(x) {
    // x: {prest:'si'|'no'|'boh', avviso:bool, red:{inter,auto,estero,altri}, fisco:bool, cambiato:bool}
    if (x.avviso) return { e: 'si', t: 'Sì, tocca a te', d: 'Se l\'INPS ti ha mandato il sollecito, rispondi sempre, anche se pensi di non avere niente da dichiarare.' };
    if (x.prest === 'no') return { e: 'no', t: 'No, non ti riguarda', d: 'Il RED serve solo a chi prende una prestazione legata al reddito. Se non ne prendi nessuna, non devi mandarlo.' };
    var m = [];
    if (x.red.inter) m.push('gli interessi di banca, Poste, BOT o altri titoli non sono nel 730');
    if (x.red.auto) m.push('il lavoro autonomo e le collaborazioni vanno comunicati all\'INPS anche se sono già nel 730');
    if (x.red.estero) m.push('il lavoro all\'estero e le pensioni estere vanno comunicati all\'INPS');
    if (x.red.altri && !x.fisco) m.push('hai altri redditi e non hai fatto il 730');
    var nessuno = !x.red.inter && !x.red.auto && !x.red.estero && !x.red.altri;
    if (nessuno && x.cambiato && !x.fisco) m.push('la tua situazione è cambiata rispetto all\'anno prima');
    if (m.length) {
      var p = m.join('; ');
      return { e: x.prest === 'boh' ? 'forse' : 'si', t: x.prest === 'boh' ? 'Sì, se prendi una prestazione legata al reddito' : 'Sì, devi farlo', d: 'Perché ' + p + '.' };
    }
    if (nessuno && !x.cambiato) return { e: 'no', t: 'No, non devi farlo', d: 'Hai solo la pensione e non è cambiato niente: non devi dichiarare nulla all\'INPS.' };
    return { e: 'no', t: 'No, non devi farlo', d: 'Hai già dichiarato tutti i redditi con il 730 o il modello Redditi: i dati l\'INPS li prende dall\'Agenzia delle Entrate.' };
  }
  function giorni(oggi) {
    var a = Date.UTC(oggi.getFullYear(), oggi.getMonth(), oggi.getDate()), b = Date.UTC(2027, 2, 1);
    return Math.round((b - a) / 86400000);
  }
  g.TLRed = { verifica: verifica, giorni: giorni };
  if (typeof document === 'undefined') return;

  var $ = function (id) { return document.getElementById(id); };
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  function scheda(c, b, t, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + t + '</div><div class="d">' + d + '</div></div>'; }
  function render(ev) {
    var red = { inter: $('inter').checked, auto: $('auto').checked, estero: $('estero').checked, altri: $('altri').checked };
    var uno = red.inter || red.auto || red.estero || red.altri;
    var avviso = radio('avviso') === 'si', prest = radio('prest');
    $('fprest').hidden = avviso;
    $('fred').hidden = $('ffisco').hidden = avviso || prest === 'no';
    $('fcamb').hidden = avviso || prest === 'no' || uno;
    var r = verifica({ prest: prest, avviso: avviso, red: red, fisco: radio('fisco') === 'si', cambiato: radio('camb') === 'si' });
    $('out').innerHTML = '<div class="big" style="font-size:clamp(30px,6.4vw,46px)">' + (r.e === 'no' ? '✅ ' : '📄 ') + r.t + '</div><div class="sub">' + r.d + '</div>';
    var n = giorni(new Date()), h = '';
    if (r.e !== 'no') {
      h += n >= 0
        ? scheda('no', 'SCADENZA', '1° marzo 2027: ' + (n === 0 ? 'è oggi' : n === 1 ? 'manca 1 giorno' : 'mancano ' + n + ' giorni'), 'Se non lo mandi, l\'INPS può sospendere la parte di pensione legata al reddito. Se continui a non rispondere, la toglie e chiede indietro i soldi.')
        : scheda('no', 'SCADUTO', 'Il termine era il 1° marzo 2027', 'Se non l\'hai mandato, vai subito a un CAF o a un patronato, o chiama l\'INPS.');
      h += scheda('si', 'COSA FARE ADESSO', 'Scegli una di queste strade', '1. Online su <a href="https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.la-dichiarazione-della-situazione-reddituale-red--50574.la-dichiarazione-della-situazione-reddituale-red-.html" target="_blank" rel="noopener">inps.it, servizio «RED precompilato»</a>, con SPID, CIE o CNS.<br>2. Un figlio o una persona di fiducia, con la delega dell\'identità digitale INPS.<br>3. Un CAF: porta documento, codice fiscale e le carte dei redditi (per gli interessi, il riepilogo della banca o delle Poste).');
    } else {
      h += scheda('si', 'COSA FARE ADESSO', 'Niente', 'Controlla solo se ti arriva un avviso dell\'INPS: lettera, app IO o area MyINPS. Se arriva, rispondi entro il 1° marzo 2027.');
    }
    h += scheda('forse', 'NEL DUBBIO', 'Chiedi a un CAF o a un patronato', 'I redditi che contano cambiano da una prestazione all\'altra. Questo strumento ti dà un\'indicazione: la risposta definitiva la dà l\'INPS.');
    $('res').innerHTML = h;
  }
  [].forEach.call(document.querySelectorAll('.calc input'), function (x) { x.addEventListener('change', render); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/modello-red-inps-devo-farlo.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
