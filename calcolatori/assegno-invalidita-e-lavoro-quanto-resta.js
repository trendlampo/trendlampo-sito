/* Trend Lampo – Assegno ordinario di invalidità INPS e lavoro, 2027.
   Regole: L. 335/1995, art. 1 c. 42 e tabella G (con salvaguardia); D.Lgs. 503/1992 art. 10 e L. 388/2000 art. 72 (metà della parte sopra il minimo, solo dipendenti, meno di 40 anni di contributi). Messaggio INPS 4111 del 9/12/2026.
   Trattamento minimo 2027 provvisorio: 631,43 euro. */
(function (g) {
  var MIN = 631.43, S4 = 32834.36, S5 = 41042.95;
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function calcola(a, reddito, tipo, quaranta) {
    var y = a * 13, x = y, fascia = 0;
    var alLimite5 = Math.max(y * 0.75, S4 + y - S5);
    if (reddito > S5) { fascia = 50; x = Math.max(y * 0.5, S5 + alLimite5 - reddito); }
    else if (reddito > S4) { fascia = 25; x = Math.max(y * 0.75, S4 + y - reddito); }
    var resta = r2(x / 13), t = 0;
    if (tipo === 'dip' && !quaranta && reddito > 0) t = Math.floor(Math.min(Math.max(0, (resta - MIN) / 2), reddito / 13) * 100 + 1e-6) / 100; /* troncato come nell'esempio INPS: 39,45 */
    return { fascia: fascia, resta: resta, taglio: r2(a - resta), ridotto: fascia > 0 && x > y * (1 - fascia / 100) + 0.005, trattenuta: t, finale: r2(resta - t) };
  }
  function piuMesi(d, m) { var q = new Date(d.getFullYear(), d.getMonth() + m, 1), u = new Date(q.getFullYear(), q.getMonth() + 1, 0).getDate(); q.setDate(Math.min(d.getDate(), u)); return q; }
  function conferma(d) {
    var f = piuMesi(d, 36); f.setDate(f.getDate() - 1);
    var da = piuMesi(d, 30), a = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 120);
    return { fine: f, da: da, entro: a };
  }
  g.TLInv = { calcola: calcola, conferma: conferma };
  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  function num(v) { v = String(v || '').replace(/\s|€/g, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/[.,]/g, ''); var n = parseFloat(v); return isNaN(n) ? NaN : n; }
  function eur(x) { var s = x.toFixed(2).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s[0] + (s[1] === '00' ? '' : ',' + s[1]) + ' €'; }
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  function dt(d) { return (d.getDate() === 1 ? '1°' : d.getDate()) + ' ' + MESI[d.getMonth()] + ' ' + d.getFullYear(); }
  function r(c, b, h, d) { return '<div class="r ' + c + '"><div class="h"><span class="badge">' + b + '</span>' + h + '</div><div class="d">' + d + '</div></div>'; }
  function render() {
    var a = num($('ass').value), w = num($('red').value), tipo = $('tipo').value, q = $('anni').value === 'si', o, h = '';
    $('fanni').hidden = tipo !== 'dip';
    if (isNaN(a) || a <= 0 || isNaN(w) || w < 0) {
      o = '<span class="hint">👆 Scrivi l\'assegno e quanto guadagni in un anno.</span>';
    } else {
      var k = calcola(a, w, tipo, q);
      o = '<div class="big">' + eur(k.resta) + ' <small>lordi al mese</small></div>';
      o += '<div class="sub">' + (k.fascia === 0 ? 'Nessun taglio per il reddito.' : 'È quello che resta del tuo assegno da ' + eur(a) + '.') + '</div>';
      o += '<div class="grid"><div class="cell"><div class="l">Taglio per il reddito</div><div class="v">' + eur(k.taglio) + '</div></div><div class="cell"><div class="l">Trattenuta in busta paga</div><div class="v">' + (tipo === 'dip' ? (k.trattenuta > 0 ? 'circa ' : '') + eur(k.trattenuta) : 'altre regole') + '</div></div></div>';
      if (k.ridotto) h += r('si', 'BUONA NOTIZIA', 'Il taglio è più piccolo del ' + k.fascia + '%', 'Hai superato la soglia di poco: la legge evita che, guadagnando di più, ti resti meno in tutto.');
      if (tipo === 'dip' && k.trattenuta > 0) h += r('no', 'ATTENZIONE', 'C\'è anche la trattenuta in busta paga', 'Metà della parte sopra 631,43 € la toglie il datore di lavoro e la versa all\'INPS: circa ' + eur(k.trattenuta) + ' al mese. In tutto ti restano circa ' + eur(k.finale) + ' lordi. L\'importo preciso dipende dai giorni lavorati.');
      if (tipo === 'dip' && q && k.resta > MIN) h += r('si', '40 ANNI', 'Niente trattenuta in busta paga', 'Con almeno 40 anni di contributi quando l\'assegno è stato calcolato, vale solo il taglio per il reddito.');
      if (tipo === 'aut' && k.resta > MIN) h += r('forse', 'AUTONOMI', 'Sopra 631,43 € può esserci un\'altra trattenuta', 'Per chi lavora in proprio le regole sono diverse: fatti fare il conto da un patronato.');
      h += r('forse', 'COSA FARE', tipo === 'dip' ? 'Dillo al datore di lavoro' : 'Comunica il reddito all\'INPS', (tipo === 'dip' ? 'Devi scrivergli che prendi l\'assegno di invalidità INPS. ' : '') + 'Se il tuo reddito cambia, avvisa l\'INPS o un patronato: così eviti di dover restituire soldi.');
    }
    var v = $('data').value.split('-');
    if (v.length === 3 && +v[0] > 1984) {
      var c = conferma(new Date(+v[0], +v[1] - 1, +v[2])), oggi = new Date(); oggi.setHours(0, 0, 0, 0);
      var st = oggi > c.entro ? ['no', 'I termini risultano passati', 'Senti subito un patronato: può servire una domanda nuova.'] : oggi > c.fine ? ['no', 'Chiedila subito', 'L\'assegno è scaduto il ' + dt(c.fine) + ': hai tempo fino al ' + dt(c.entro) + '.'] : oggi >= c.da ? ['forse', 'Puoi chiederla adesso', 'Chiedila prima del ' + dt(c.fine) + ', quando scade l\'assegno.'] : ['si', 'La chiedi dal ' + dt(c.da), 'L\'assegno scade il ' + dt(c.fine) + '. Chiedila prima di quel giorno.'];
      h += r(st[0], 'CONFERMA', st[1], st[2] + ' Dopo 3 riconoscimenti di fila la conferma è automatica: non serve chiederla.');
    }
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  ['ass', 'red', 'tipo', 'anni', 'data'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $(b.getAttribute('data-c')).value = b.getAttribute('data-v'); render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/assegno-invalidita-e-lavoro-quanto-resta.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
