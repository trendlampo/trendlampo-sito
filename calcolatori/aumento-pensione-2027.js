// Calcolatore aumento pensione gennaio 2027 - Trend Lampo
(function (root) {
  var MIN26 = 611.85;          // trattamento minimo 2026 (Circ. INPS 153/2025)
  var R = 0.032;               // rivalutazione provvisoria 2027
  // Fasce art. 55 ddl Bilancio 2027: [multiplo superiore, quota]
  var FASCE_T = [[4, 1], [5, .85], [6, .53], [8, .47], [10, .37], [Infinity, .32]]; // pagate dall'INPS a gennaio 2027 (circ. 134/2026)
  // Legge 242/2026: 90% tra 4 e 5 volte, 60% tra 5 e 6 volte il minimo
  var FASCE_E = [[4, 1], [5, .90], [6, .60], [8, .47], [10, .37], [Infinity, .32]];

  function nuovoManovra(p, FASCE) {
    FASCE = FASCE || FASCE_E;
    var lo = 0, i;
    for (i = 0; i < FASCE.length; i++) {
      var hi = FASCE[i][0] * MIN26;
      if (p <= hi + 1e-9) break;
      lo = hi;
    }
    var q = FASCE[i][1];
    var n = p * (1 + R * q);
    if (i > 0) { // clausola di salvaguardia: almeno la soglia rivalutata con la quota della fascia precedente
      var g = lo * (1 + R * FASCE[i - 1][1]);
      if (n < g) n = g;
    }
    return { nuovo: n, quota: q, fascia: i };
  }
  function nuovoAttuale(p) { // L. 388/2000 art. 69: per scaglioni
    var a = Math.min(p, 4 * MIN26) * 1
          + Math.max(0, Math.min(p, 5 * MIN26) - 4 * MIN26) * .9
          + Math.max(0, p - 5 * MIN26) * .75;
    return { nuovo: p + a * R, quota: (a / p), fascia: p <= 4 * MIN26 ? 0 : p <= 5 * MIN26 ? 1 : 2 };
  }
  function irpef(r, s2) { // s2 = tetto del secondo scaglione (50.000 nel 2026; 55.000 nel 2027 con la Manovra, art. 9 ddl)
    var t = 0; s2 = s2 || 50000;
    [[0, 28000, .23], [28000, s2, .33], [s2, 1e12, .43]].forEach(function (s) {
      if (r > s[0]) t += (Math.min(r, s[1]) - s[0]) * s[2];
    });
    return t;
  }
  function detrazione(r) {
    var d = r <= 8500 ? 1955 : r <= 28000 ? 700 + 1255 * (28000 - r) / 19500 : r <= 50000 ? 700 * (50000 - r) / 22000 : 0;
    if (r > 25000 && r <= 29000) d += 50;
    return d;
  }
  function nettoMensile(m, add, s2) {
    var r = m * 13, t = Math.max(0, irpef(r, s2) - detrazione(r));
    var ad = t > 0 ? r * add / 100 : 0; // addizionali: stima, non dovute se IRPEF netta = 0
    return (r - t - ad) / 13;
  }
  function calcola(p, reg, add) {
    var x = reg === 'a' ? nuovoAttuale(p) : nuovoManovra(p, reg === 'm' ? FASCE_T : FASCE_E);
    var n26 = nettoMensile(p, add, 50000), n27 = nettoMensile(x.nuovo, add, reg === 'a' ? 50000 : 55000);
    return { lordo26: p, lordo27: x.nuovo, aumLordo: x.nuovo - p, pct: (x.nuovo / p - 1) * 100,
             netto26: n26, netto27: n27, aumNetto: n27 - n26, quota: x.quota, fascia: x.fascia };
  }
  // Importi mensili da Circolare INPS 134/2026, Allegato 2 (provvisori): [2026, 2027]
  var PREST = {
    as:   { nome: 'Assegno sociale', o: 546.24, g: 563.72, nota: 'È l\'importo massimo: chi ha altri redditi prende meno.' },
    ic:   { nome: 'Invalidità civile, dal 74 al 99%', o: 340.71, g: 351.62, nota: 'Limite di reddito 2027: 6.039,54 € l\'anno.' },
    i100: { nome: 'Invalidità civile, 100%', o: 340.71, g: 351.62, nota: 'Limite di reddito 2027: 20.370,06 € l\'anno.' },
    acc:  { nome: 'Accompagnamento', o: 551.53, g: 556.76, nota: 'Nessun limite di reddito. Sale meno delle pensioni perché segue un altro indice.' }
  };
  root.TLPens = { prest: PREST, calcola: calcola, nettoMensile: nettoMensile, nuovoManovra: nuovoManovra, nuovoAttuale: nuovoAttuale };

  if (typeof document === 'undefined') return;
  var $ = function (id) { return document.getElementById(id); };
  var inp = $('lordo'), out = $('out'), add = $('add');
  function eur(n, dec) {
    var s = Math.abs(n).toFixed(dec).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-' : '') + i + (dec ? ',' + s[1] : '');
  }
  function num(v) {
    v = String(v).trim().replace(/\s|€/g, '');
    if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
    else v = v.replace(',', '.');
    return parseFloat(v);
  }
  function reg() { var r = document.querySelector('input[name=reg]:checked'); return r ? r.value : 'e'; }
  var tipo = $('tipo'), pensBox = $('pensBox');
  function renderPrest(x) {
    out.innerHTML =
      '<div style="font-weight:700">' + x.nome + ': da gennaio ti arrivano in più</div>' +
      '<div class="big">+' + eur(x.g - x.o, 2) + ' € <small>al mese</small></div>' +
      '<div class="sub">da ' + eur(x.o, 2) + ' a ' + eur(x.g, 2) + ' € al mese</div>' +
      '<div class="grid">' +
      '<div class="cell"><div class="l">Nel 2026</div><div class="v">' + eur(x.o, 2) + ' €</div></div>' +
      '<div class="cell"><div class="l">Da gennaio 2027</div><div class="v">' + eur(x.g, 2) + ' €</div></div>' +
      '</div>' +
      '<div class="note">' + x.nota + ' Importo provvisorio (circolare INPS 134 del 30 dicembre 2026). <b>Cosa fare adesso:</b> niente domanda, l\'aumento arriva da solo: lunedì 4 gennaio alle Poste, martedì 5 in banca.</div>';
  }
  function render() {
    var t = tipo ? tipo.value : 'p';
    if (pensBox) pensBox.style.display = t === 'p' ? '' : 'none';
    if (t !== 'p') { renderPrest(PREST[t]); return; }
    var p = num(inp.value);
    if (!inp.value.trim()) { out.innerHTML = '<span class="hint">👆 Scrivi la tua pensione lorda o tocca un esempio.</span>'; return; }
    if (!p || p < 100 || p > 30000) { out.innerHTML = '<span class="hint">Scrivi una cifra tra 100 e 30.000 euro lordi al mese.</span>'; return; }
    var c = calcola(p, reg(), +add.value);
    var fasciaTxt = c.lordo26 <= 4 * 611.85 + 1e-9 ? 'Aumento pieno: sei sotto i 2.447,40 € lordi.' :
      (reg() !== 'a' ? 'Sopra i 2.447,40 €: ' + (reg() === 'm' ? 'a gennaio l\'INPS ti paga ' : 'per legge ti spetta ') + ([85,80].indexOf(Math.round(c.quota*100))>=0?'l\'':'il ') + Math.round(c.quota * 100) + '% del 3,2% su tutta la pensione.' :
        'Sopra i 2.447,40 €: con le regole attuali l\'aumento è ridotto sulla parte alta.');
    var netNote = c.netto26 * 13 <= 8500 + 1e-6 && c.netto27 * 13 <= 8500 ? 'Sotto gli 8.500 € l\'anno non paghi IRPEF: l\'aumento ti arriva tutto.' : 'Il netto tiene conto di IRPEF e detrazione pensionati' + (+add.value ? ' e di una stima delle addizionali.' : ' (addizionali escluse).');
    if (c.lordo26 <= 611.85 + 1e-9) fasciaTxt = '<b>Attenzione, pensione minima:</b> oggi con l\'1,3% in più, che finisce il 31 dicembre, incassi un po\' di più di questa cifra. ' + (c.lordo26 > 611 ? 'Chi prende la minima passa da 619,80 a 631,43 €: l\'aumento vero è di circa 11,63 € al mese.' : 'L\'aumento vero è quindi più basso di quello scritto qui sopra.');
    if (c.lordo26 > 611 && c.lordo26 <= 611.85 + 1e-9) {
      out.innerHTML =
        '<div style="font-weight:700">Pensione minima: da gennaio ti arrivano in più circa</div>' +
        '<div class="big">+11,63 € <small>al mese</small></div>' +
        '<div class="sub">da 619,80 a 631,43 € lordi al mese</div>' +
        '<div class="grid">' +
        '<div class="cell"><div class="l">Nel 2026 (con l\'1,3% in più)</div><div class="v">619,80 €</div></div>' +
        '<div class="cell"><div class="l">Da gennaio 2027</div><div class="v">631,43 €</div></div>' +
        '</div>' +
        '<div class="note">La minima sale del 3,2% (da 611,85 a 631,43 €), ma l\'1,3% in più del 2026 è finito il 31 dicembre: per questo l\'aumento vero è di 11,63 € e non di 19,58. Importo provvisorio (circolare INPS 134 del 30 dicembre 2026). <b>Cosa fare adesso:</b> niente domanda, l\'aumento arriva da solo: lunedì 4 gennaio alle Poste, martedì 5 in banca.</div>';
      return;
    }
    out.innerHTML =
      '<div style="font-weight:700">' + (reg() !== 'm' && c.fascia > 0 ? 'Per legge ti spettano in più circa (a gennaio un po\' meno)' : 'Da gennaio ti arrivano in più circa') + '</div>' +
      '<div class="big">+' + eur(c.aumNetto, 2) + ' € <small>netti al mese</small></div>' +
      '<div class="sub">+' + eur(c.aumLordo, 2) + ' € lordi al mese (+' + eur(c.pct, 2) + '%) · +' + eur(c.aumNetto * 13, 0) + ' € netti in un anno</div>' +
      '<div class="grid">' +
      '<div class="cell"><div class="l">Pensione lorda 2027</div><div class="v">' + eur(c.lordo27, 2) + ' €</div></div>' +
      '<div class="cell"><div class="l">Netto al mese: oggi → gennaio</div><div class="v">' + eur(c.netto26, 0) + ' → ' + eur(c.netto27, 0) + ' €</div></div>' +
      '</div>' +
      '<div class="note">' + fasciaTxt + ' ' + netNote + '</div>';
  }
  inp.addEventListener('input', render);
  if (tipo) tipo.addEventListener('change', render);
  add.addEventListener('change', render);
  [].forEach.call(document.querySelectorAll('input[name=reg]'), function (r) { r.addEventListener('change', render); });
  [].forEach.call(document.querySelectorAll('.quick button'), function (b) {
    b.addEventListener('click', function () { inp.value = eur(+b.dataset.v, b.dataset.v.indexOf('.') > 0 ? 2 : 0); render(); });
  });
  $('cp').addEventListener('click', function () {
    var u = 'https://trendlampo.it/calcolatori/aumento-pensione-2027.html', b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✅ Link copiato'; }, function () { prompt('Copia il link:', u); });
  });
})(typeof window !== 'undefined' ? window : globalThis);
