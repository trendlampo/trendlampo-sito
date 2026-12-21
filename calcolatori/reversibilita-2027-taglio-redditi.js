/* Trend Lampo – Pensione di reversibilità 2027: taglio per i redditi del superstite.
   Regole: legge 335/1995, art. 1, comma 41 e tabella F (fasce 3, 4, 5 volte il trattamento minimo annuo,
   taglio 25%, 40%, 50% su tutta la pensione); salvaguardia (quarto periodo del comma 41);
   Corte costituzionale 162/2022 e circolare INPS 108/2023 (il taglio non supera i redditi del beneficiario).
   Trattamento minimo: 2026 611,85 €; 2027 631,43 € (rivalutazione provvisoria 3,2%). */
(function (g) {
  var C = [0, 0.25, 0.40, 0.50];
  function soglie(min) { var a = Math.round(min * 13 * 100) / 100; return [a * 3, a * 4, a * 5].map(function (x) { return Math.round(x * 100) / 100; }); }
  var L27 = soglie(631.43), L26 = soglie(611.85);
  function fascia(r, L) { var i = 0; while (i < 3 && r > L[i]) i++; return i; }
  function taglioAnno(r, rev, L) {
    var i = fascia(r, L); if (i === 0) return 0;
    var t = Math.min(rev * C[i], r - L[i - 1] + taglioAnno(L[i - 1], rev, L));
    return Math.max(0, t);
  }
  function calcola(r, rev, L, figli) {
    if (figli) return { fascia: 0, taglio: 0, salv: false, tetto: false };
    var i = fascia(r, L), nominale = rev * C[i], t = taglioAnno(r, rev, L), tetto = false;
    if (t > r) { t = r; tetto = true; }
    return { fascia: i, taglio: t, salv: i > 0 && t < nominale - 0.005 && !tetto, tetto: tetto };
  }
  g.TLRev = { L27: L27, L26: L26, C: C, fascia: fascia, calcola: calcola };
  if (typeof document === 'undefined') return;

  var $ = function (id) { return document.getElementById(id); };
  function num(v) { v = String(v || '').replace(/\s|€/g, ''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/[.,]/g, ''); var n = parseFloat(v); return isNaN(n) ? NaN : n; }
  function eur(x, dec) { var n = Math.abs(x), s = (dec ? n.toFixed(2) : String(Math.round(n))).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (x < 0 ? '-' : '') + s.join(',') + ' €'; }
  function radio(n) { return (document.querySelector('input[name=' + n + ']:checked') || {}).value; }
  var NOMI = ['nessun taglio', 'taglio del 25%', 'taglio del 40%', 'taglio del 50%'];
  var FASCE = ['fino a ' + eur(L27[0], 1), 'da ' + eur(L27[0], 1) + ' a ' + eur(L27[1], 1), 'da ' + eur(L27[1], 1) + ' a ' + eur(L27[2], 1), 'oltre ' + eur(L27[2], 1)];
  function render() {
    var rv = num($('red').value), figli = $('figli').checked;
    var r = radio('per') === 'mese' ? rv * 13 : rv;
    var mv = num($('imp').value), tipo = $('tipo').value;
    var revM = isNaN(mv) || mv <= 0 ? NaN : (tipo === 'defunto' ? mv * 0.6 : mv);
    $('impsm').textContent = tipo === 'defunto' ? 'Al coniuge da solo spetta il 60% della pensione di chi è mancato.' : 'Scrivi la reversibilità intera, prima di qualsiasi taglio.';
    if (isNaN(rv) || rv < 0) { $('out').innerHTML = '<span class="hint">👆 Scrivi i tuoi redditi lordi: la tua pensione, lo stipendio, gli affitti. Senza la reversibilità.</span>'; $('res').innerHTML = ''; return; }
    var h = '', o = '';
    if (figli) {
      o = '<div class="big">✅ Nessun taglio</div><div class="sub">Con figli minorenni, studenti o inabili nel nucleo i limiti di reddito non si applicano: la reversibilità è intera, qualunque sia il reddito.</div>';
      if (!isNaN(revM)) o += '<div class="grid"><div class="cell"><div class="l">Reversibilità al mese (lorda)</div><div class="v">' + eur(revM, 1) + '</div></div></div><div class="note">Con figli la quota cambia: coniuge e 1 figlio 80% della pensione di chi è mancato, coniuge e 2 o più figli 100%, divisa tra voi.</div>';
      $('out').innerHTML = o; $('res').innerHTML = ''; return;
    }
    var revA = isNaN(revM) ? 1 : revM * 13;
    var a = calcola(r, revA, L27, false), b = calcola(r, revA, L26, false);
    var ico = a.fascia === 0 ? '✅ ' : '✂️ ';
    if (isNaN(revM)) {
      o = '<div class="big">' + ico + (a.fascia === 0 ? 'Nessun taglio' : 'Taglio del ' + (C[a.fascia] * 100) + '%') + '</div>';
      o += '<div class="sub">' + (a.fascia === 0 ? 'Con ' + eur(r) + ' l\'anno sei sotto ' + eur(L27[0], 1) + ': nel 2027 la reversibilità la prendi intera.' : 'Con ' + eur(r) + ' l\'anno sei nella fascia ' + FASCE[a.fascia] + ': prendi il ' + (100 - C[a.fascia] * 100) + '% della reversibilità.') + '</div>';
      if (a.fascia > 0) o += '<div class="note">Se sei appena sopra la soglia, il taglio vero può essere più basso: scrivi qui sotto l\'importo e lo calcoliamo in euro.</div>';
    } else {
      var netM = revM - a.taglio / 13;
      o = '<div class="big">' + ico + eur(netM) + ' <small>al mese, lordi</small></div>';
      o += '<div class="sub">' + (a.fascia === 0 ? 'Nessun taglio: la reversibilità è intera.' : 'Fascia ' + FASCE[a.fascia] + ': ' + NOMI[a.fascia] + (a.salv ? ', ridotto dalla salvaguardia' : '') + '.') + '</div>';
      o += '<div class="grid"><div class="cell"><div class="l">Reversibilità intera</div><div class="v">' + eur(revM, 1) + '</div></div>';
      o += '<div class="cell"><div class="l">Ti tolgono al mese</div><div class="v">' + eur(a.taglio / 13, 1) + '</div></div>';
      o += '<div class="cell"><div class="l">Ti tolgono all\'anno (13 mesi)</div><div class="v">' + eur(a.taglio, 1) + '</div></div>';
      o += '<div class="cell"><div class="l">Taglio vero</div><div class="v">' + (a.taglio / revA * 100).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + '%</div></div></div>';
      if (a.salv) h += '<div class="r si"><div class="h"><span class="badge">SALVAGUARDIA</span>Sei appena sopra la soglia</div><div class="d">Per legge, reddito più reversibilità non possono scendere sotto quello che avresti con il reddito al limite della fascia prima. Per questo il taglio è di ' + eur(a.taglio / 13, 1) + ' al mese e non del ' + (C[a.fascia] * 100) + '% pieno (' + eur(revM * C[a.fascia], 1) + ').</div></div>';
      if (a.tetto) h += '<div class="r si"><div class="h"><span class="badge">SENTENZA 162/2022</span>Il taglio non supera i tuoi redditi</div><div class="d">La Corte costituzionale ha stabilito che la riduzione non può essere più alta dei tuoi redditi: il taglio si ferma a ' + eur(r, 1) + ' l\'anno.</div></div>';
    }
    var cmp = b.fascia === a.fascia ? 'Con le soglie del 2026 eri nella stessa fascia (' + NOMI[b.fascia] + ').' : 'Con le soglie del 2026 avevi ' + NOMI[b.fascia] + ': nel 2027 passi a ' + NOMI[a.fascia] + '.';
    if (!isNaN(revM) && b.fascia === a.fascia && a.fascia > 0 && Math.abs(b.taglio - a.taglio) > 1) cmp += ' Con le soglie più alte il taglio scende di ' + eur((b.taglio - a.taglio) / 13, 1) + ' al mese.';
    h += '<div class="r ' + (b.fascia > a.fascia ? 'si' : 'forse') + '"><div class="h"><span class="badge">2026 → 2027</span>' + (b.fascia > a.fascia ? 'Con il 2027 ci guadagni' : 'Confronto con il 2026') + '</div><div class="d">' + cmp + ' Il primo limite sale da ' + eur(L26[0], 1) + ' a ' + eur(L27[0], 1) + '.</div></div>';
    $('out').innerHTML = o; $('res').innerHTML = h;
  }
  ['red', 'imp', 'tipo', 'figli'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('input[name=per]'), function (x) { x.addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) { b.addEventListener('click', function () { $('red').value = b.getAttribute('data-v'); document.querySelector('input[name=per][value=anno]').checked = true; render(); }); });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/reversibilita-2027-taglio-redditi.html', bt = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bt.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
  render();
})(typeof window !== 'undefined' ? window : globalThis);
